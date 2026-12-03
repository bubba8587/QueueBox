// The board server: serves the UI, the board and the log, and streams every new event to open
// pages over server-sent events. It tails the log file, so events written by the CLI or the hooks
// (with no server involved) still reach the page within a second. Zero dependencies.
//
// Each streamed batch carries the log's byte offset after it as its event id, so a page that reconnects
// (the browser sends the last id it saw) gets exactly what it missed, in the log's order.

import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { recordServer, forgetServer } from './core/daemon.js';
import { openStore, findBoardDir, parseLines } from './core/store.js';
import { makeEvent, checkEvent, HUMAN, SYSTEM, worktreeAgentId, presence, autoApplyEvents, MAX_ARRAY_LEN } from './core/model.js';
import { worktreeSnapshot, landed, changedBetween } from './core/worktrees.js';
import { agentsInWorktree, branchBlocks } from './core/merges.js';
import { startSession, listSessions, planWakes, wakePrompt, wakeSession, typeInto, memoryFromLog } from './core/launch.js';
import { sessionAgentId } from './core/identity.js';
import { blockForPath } from './core/glob.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
};
const STATIC_ROOTS = ['ui', 'core', 'adapters'];
const STATIC_ROOT_DIRS = new Map(
  STATIC_ROOTS.map((name) => {
    const p = path.resolve(HERE, name);
    try {
      return [name, fs.realpathSync(p)];
    } catch {
      return [name, p];
    }
  }),
);
const MAX_BODY_BYTES = 1024 * 1024;
// How long the rest of an oversized upload is read and dropped before it is refused anyway (see readBody).
const LINGER_MS = 2000;
const MARK = 64;
const SECURITY_HEADERS = {
  'x-content-type-options': 'nosniff',
  'x-frame-options': 'DENY',
  'referrer-policy': 'no-referrer',
  'content-security-policy':
    "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'",
};

// ui/index.html is a whole document; the server marks it as served (ui/source.js reads the mark), which a snapshot's
// copy of the same file is not.
export function pageHtml(html) {
  return html.replace(/<head>/i, '<head>\n<meta name="queuebox" content="server">');
}

// Without a token the board answers only to this machine: it binds a loopback address, and a request whose Host
// names anything else (another site's page reaching it through DNS rebinding) is turned away.
export function isLoopbackBind(host) {
  return ['localhost', '::1', '[::1]'].includes(String(host).toLowerCase()) || /^127\.\d+\.\d+\.\d+$/.test(host);
}
export function isLoopbackHostHeader(header) {
  const m = /^(\[[^\]]*\]|[^:\[\]]+)(?::\d+)?$/.exec(String(header || ''));
  return !!m && (['localhost', '[::1]'].includes(m[1].toLowerCase()) || /^127\.\d+\.\d+\.\d+$/.test(m[1]));
}

function isLoopbackRemote(addr) {
  const s = String(addr || '');
  return s === '127.0.0.1' || s === '::1' || s === '::ffff:127.0.0.1' || /^127\.\d+\.\d+\.\d+$/.test(s) || /^::ffff:127\.\d+\.\d+\.\d+$/.test(s);
}

function tokenMatches(candidate, expected) {
  if (typeof candidate !== 'string' || !expected) return false;
  const a = Buffer.from(candidate, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) {
    crypto.timingSafeEqual(b, b);
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

function hasValidToken(req, url, expected) {
  const auth = typeof req.headers.authorization === 'string' ? req.headers.authorization : '';
  const bearer = auth.startsWith('Bearer ') ? auth.slice(7) : '';
  const queryToken = url.searchParams.get('token') || '';
  return tokenMatches(bearer, expected) || tokenMatches(queryToken, expected);
}

function readMark(fd, offset) {
  const start = Math.max(0, offset - MARK);
  const buf = Buffer.alloc(offset - start);
  if (buf.length) fs.readSync(fd, buf, 0, buf.length, start);
  return buf.toString('latin1');
}

export async function serve({ port = 4477, host = '127.0.0.1', open = false, quiet = false } = {}) {
  const token = process.env.QUEUEBOX_TOKEN || '';
  if (!isLoopbackBind(host) && !token) {
    throw new Error(`Serving on ${host} would let anyone who can reach it change the board. Set QUEUEBOX_TOKEN, or serve on 127.0.0.1.`);
  }
  const store = openStore(findBoardDir());
  let board = store.board({ items: true, files: true, samples: 14 });
  // The log as the page sees it: the events, and the byte offset just past each one's line.
  let events = [];
  let ends = [];
  let lineEnd = 0;
  let lineMark = '';
  const clients = new Set();
  const maxSseClients = Math.max(1, Number(process.env.QUEUEBOX_MAX_SSE) || 100);
  const timers = [];
  const closers = [];
  const every = (fn, ms) => {
    const t = setInterval(fn, ms);
    t.unref();
    timers.push(t);
  };

  const dropClient = (res) => {
    clients.delete(res);
    if (!res.destroyed) res.destroy();
  };
  const send = (res, type, data, id) => {
    if (res.writableEnded || res.destroyed) {
      clients.delete(res);
      return false;
    }
    try {
      res.write(`${id === undefined ? '' : `id: ${id}\n`}event: ${type}\ndata: ${JSON.stringify(data)}\n\n`);
      return true;
    } catch {
      dropClient(res);
      return false;
    }
  };
  const broadcast = (type, data, id) => {
    for (const res of [...clients]) send(res, type, data, id);
  };

  // Reads the log from byte `from` to its last whole line: the events, each one's end offset, and where it stopped.
  function readFrom(from) {
    let fd;
    try {
      fd = fs.openSync(store.eventsPath, 'r');
    } catch {
      return { list: [], at: [], end: from, mark: from === 0 ? '' : lineMark };
    }
    try {
      const total = fs.fstatSync(fd).size;
      if (total <= from) return { list: [], at: [], end: from, mark: readMark(fd, from) };
      const buf = Buffer.alloc(total - from);
      fs.readSync(fd, buf, 0, buf.length, from);
      const stop = buf.lastIndexOf(10) + 1;
      const list = [];
      const at = [];
      for (let pos = 0; pos < stop; ) {
        const nl = buf.indexOf(10, pos);
        const [e] = parseLines(buf, pos, nl);
        if (e) {
          list.push(e);
          at.push(from + nl + 1);
        }
        pos = nl + 1;
      }
      const end = from + stop;
      return { list, at, end, mark: readMark(fd, end) };
    } finally {
      fs.closeSync(fd);
    }
  }

  function reload() {
    const r = readFrom(0);
    events = r.list;
    ends = r.at;
    lineEnd = r.end;
    lineMark = r.mark;
  }
  reload();

  function poll() {
    let fd;
    try {
      fd = fs.openSync(store.eventsPath, 'r');
    } catch {
      if (lineEnd > 0) {
        events = [];
        ends = [];
        lineEnd = 0;
        lineMark = '';
        broadcast('reset', { events }, 0);
      }
      return;
    }
    let resetNeeded = false;
    let appended = null;
    try {
      const total = fs.fstatSync(fd).size;
      if (total < lineEnd || (lineEnd > 0 && readMark(fd, lineEnd) !== lineMark)) {
        resetNeeded = true;
      } else if (total > lineEnd) {
        const buf = Buffer.alloc(total - lineEnd);
        fs.readSync(fd, buf, 0, buf.length, lineEnd);
        const stop = buf.lastIndexOf(10) + 1;
        if (stop > 0) {
          const list = [];
          const at = [];
          for (let pos = 0; pos < stop; ) {
            const nl = buf.indexOf(10, pos);
            const [e] = parseLines(buf, pos, nl);
            if (e) {
              list.push(e);
              at.push(lineEnd + nl + 1);
            }
            pos = nl + 1;
          }
          lineEnd += stop;
          lineMark = readMark(fd, lineEnd);
          appended = { list, at };
        }
      }
    } finally {
      fs.closeSync(fd);
    }
    if (resetNeeded) {
      reload();
      broadcast('reset', { events }, lineEnd);
      return;
    }
    if (appended?.list.length) {
      events.push(...appended.list);
      ends.push(...appended.at);
      broadcast('events', appended.list, lineEnd);
    }
  }

  // The events after a byte offset a page last saw, or null when the offset is past this log's end (it was
  // cut short or replaced since).
  function since(offset) {
    if (offset > lineEnd) return null;
    let lo = 0;
    let hi = ends.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (ends[mid] <= offset) lo = mid + 1;
      else hi = mid;
    }
    return events.slice(lo);
  }

  fs.mkdirSync(store.live, { recursive: true });
  let pending = null;
  const kick = () => {
    clearTimeout(pending);
    pending = setTimeout(poll, 40);
    pending.unref();
  };
  try {
    const w = fs.watch(store.live, kick);
    w.unref();
    closers.push(() => w.close());
  } catch {
    // Polling below covers file systems without watch.
  }
  every(poll, 1000);

  const watched = [store.boardPath, ...board.sources.filter((s) => s.file).map((s) => path.join(store.home, s.file))];
  const reloadBoard = () => {
    try {
      board = store.board({ items: true, files: true, samples: 14 });
      broadcast('board', board);
    } catch (err) {
      broadcast('problem', { message: `The board config didn't load: ${err.message}` });
    }
  };
  for (const f of watched) {
    try {
      fs.watchFile(f, { interval: 1500 }, reloadBoard).unref();
      closers.push(() => fs.unwatchFile(f, reloadBoard));
    } catch {
      // A missing source just never reloads.
    }
  }
  every(() => broadcast('ping', { ts: Date.now() }), 20_000);

  // The board manages idle agents (B1, on the person's word): every few seconds it asks Claude Code which
  // background sessions are idle, and wakes one that something on the board is waiting for: a message or answer,
  // an item or block the person gave it, queued work (reserved for it first, under the store lock, so one agent
  // per block), or the once-per-idle-stretch planning nudge. Each wake is logged. The Nudge switch
  // (board.nudgeIdle) turns it off; so does QUEUEBOX=off or QUEUEBOX_WAKE=off for the server.
  // Rebuilt from the log, so a restart doesn't nudge every idle agent again (B29).
  const wakeMemory = memoryFromLog(events);
  // Appends pre-checked events directly while the caller already holds `store.withLockAsync`.
  function appendEventsUnderLock(evs, fresh, now) {
    for (const e of evs) {
      const why = checkEvent(fresh, e, now);
      if (why) throw Object.assign(new Error(why), { refused: true });
    }
    if (!evs.length) return;
    let needsNl = false;
    try {
      const fd = fs.openSync(store.eventsPath, 'r');
      try {
        const total = fs.fstatSync(fd).size;
        if (total > 0) {
          const b = Buffer.alloc(1);
          fs.readSync(fd, b, 0, 1, total - 1);
          needsNl = b[0] !== 10;
        }
      } finally {
        fs.closeSync(fd);
      }
    } catch {
      needsNl = false;
    }
    const text = (needsNl ? '\n' : '') + evs.map((e) => JSON.stringify(e)).join('\n') + '\n';
    fs.appendFileSync(store.eventsPath, text);
  }
  // One wake: reserve its queued block first (under the lock; someone faster means it wakes only for the rest),
  // wake the session, log it. Returns the note's text, or null when nothing was left to wake it for.
  async function runWake(plan) {
    if (plan.claim) {
      try {
        // An item with no block (B31) is given, not reserved with a block.
        if (!plan.claim.block) {
          await store.withLockAsync(() => {
            const fresh = store.state();
            const gone = plan.claim.take.find((item) => !fresh.items[item]?.queued);
            if (gone) throw Object.assign(new Error(`${gone} was taken meanwhile`), { refused: true });
            const now = Date.now();
            const evs = plan.claim.take.map((item) =>
              makeEvent(fresh, 'item.update', HUMAN, { item, assignee: plan.agent, status: 'doing', note: 'taken from the queue' }, now),
            );
            appendEventsUnderLock(evs, fresh, now);
          });
        } else {
          await store.commitAsync([
            makeEvent(store.state(), 'block.reserve', HUMAN, { block: plan.claim.block, agent: plan.agent, intent: plan.claim.intent, take: plan.claim.take || [] }),
          ]);
        }
      } catch (err) {
        if (!err.refused) throw err;
        plan.reasons = plan.reasons.filter((r) => r.kind !== 'queue');
        if (!plan.reasons.length) return null;
      }
    }
    wakeMemory.woken.set(plan.agent, Date.now());
    if (plan.reasons.some((r) => r.kind === 'nudge')) wakeMemory.nudged.add(plan.agent);
    let failed = '';
    try {
      if (plan.session.kind === 'pty') await typeInto(plan.session.sock, wakePrompt(plan));
      else await wakeSession(plan.session, wakePrompt(plan));
    } catch (err) {
      failed = err.message;
    }
    const name = store.state().agents[plan.agent]?.name || plan.agent;
    const why = plan.reasons.map((r) => ({ inbox: 'messages', given: 'items given', lined: 'its lined-up work', blocks: 'blocks given', queue: `queued ${plan.claim?.take?.[0] || plan.claim?.block}`, nudge: 'planning', person: 'the person asked' })[r.kind]).join(', ');
    const text = failed ? `Couldn't wake ${name} (${why}): ${failed}` : `Woke ${name}: ${why}.`;
    await store.commitAsync([makeEvent(store.state(), 'note', HUMAN, { text, wake: { agent: plan.agent, session: plan.session.id, why: plan.reasons.map((r) => r.kind), ok: !failed } })]);
    poll();
    return { text, ok: !failed };
  }
  // Agents `qb run` put in a terminal QueueBox owns: the board types into them (any agent CLI). Only sockets in this
  // board's own ptys folder that still exist count; whether one is idle is the board's own presence check.
  const ptyDir = path.join(store.live, 'ptys');
  function ptySessions() {
    return Object.values(store.state().agents)
      .filter((a) => a.pty && !a.leftAt && path.dirname(a.pty) === ptyDir && fs.existsSync(a.pty))
      .map((a) => ({ kind: 'pty', status: 'idle', agent: a.id, sock: a.pty, id: `pty:${a.id}`, cwd: a.worktree || store.root }));
  }
  let waking = false;
  // Which agents run as background sessions, and idle or busy, for the page (a message to an idle background agent
  // wakes it; to one in a terminal it waits for its next prompt): sent on change and to each new page (T28).
  let sessionsSeen = '{}';
  async function manageIdle() {
    if (waking || process.env.QUEUEBOX === 'off' || process.env.QUEUEBOX_WAKE === 'off') return;
    waking = true;
    try {
      const ptys = ptySessions();
      const all = [...(await listSessions()), ...ptys];
      const byAgent = Object.fromEntries(all.map((x) => [x.agent || sessionAgentId(x.sessionId), { kind: x.kind, status: x.status || '' }]));
      const seen = JSON.stringify(byAgent);
      if (seen !== sessionsSeen) {
        sessionsSeen = seen;
        broadcast('sessions', byAgent);
      }
      if (board.nudgeIdle === false) return;
      const sessions = all.filter((s) => s.kind === 'background' || s.kind === 'pty');
      if (!sessions.length) return;
      const cli = path.join(HERE, 'qb');
      const st = store.state();
      const branches = worktrees ? branchBlocks(st, worktrees) : null;
      for (const plan of planWakes(st, sessions, Date.now(), wakeMemory, { cli, branches })) await runWake(plan);
    } catch (err) {
      broadcast('problem', { message: `Waking idle agents failed: ${err.message}` });
    } finally {
      waking = false;
    }
  }
  every(manageIdle, Number(process.env.QUEUEBOX_WAKE_MS) || 5000);

  // Auto-Apply (T59): with the person's standing yes (board.autoApply), each open suggestion is applied as it lands,
  // within the model's guards, as the person, one suggestion per commit so a later one sees what an earlier one
  // moved. The agents given work are woken like any assignment.
  const applyRefused = new Set();
  let applying = false;
  let lastAutoApplyEnd = -1;
  let lastAutoApplyMark = '';
  let lastAutoApplyBoard = null;
  async function autoApply() {
    if (applying || board.autoApply !== true) return;
    if (lineEnd === lastAutoApplyEnd && lineMark === lastAutoApplyMark && board === lastAutoApplyBoard) return;
    applying = true;
    try {
      for (;;) {
        const st = store.state();
        const now = Date.now();
        let sug = null;
        let evs = null;
        for (const it of Object.values(st.items)) {
          if (it.kind !== 'suggestion' || it.status !== 'open' || applyRefused.has(it.id)) continue;
          const planned = autoApplyEvents(st, it.id, now);
          if (planned) {
            sug = it;
            evs = planned;
            break;
          }
        }
        if (!sug) {
          lastAutoApplyEnd = lineEnd;
          lastAutoApplyMark = lineMark;
          lastAutoApplyBoard = board;
          return;
        }
        try {
          await store.commitAsync(evs.map(({ type, ...payload }) => makeEvent(st, type, HUMAN, payload, now)), now);
          poll();
        } catch (err) {
          // Refused (a block taken meanwhile, say): it stays a suggestion for the person, and the board says why once.
          applyRefused.add(sug.id);
          broadcast('problem', { message: `Couldn't apply ${sug.id}: ${err.message}. It stays a suggestion for you.` });
        }
      }
    } finally {
      applying = false;
    }
  }
  every(autoApply, 2000);

  // The page's own code: the QueueBox install's committed version (its git HEAD, else package.json's version), sent to
  // each page as 'version' when it connects and again when it changes, so an open page reloads itself onto new code
  // (T33). Saving a file changes nothing: only a commit does, so pages never flash on every save or load half-saved
  // code (T83).
  const codeStamp = () => codeStampOf(HERE);
  let version = codeStamp();
  let versionSeen = version;
  let versionTimer = null;
  every(() => {
    const now = codeStamp();
    if (now === versionSeen) return;
    versionSeen = now;
    clearTimeout(versionTimer);
    versionTimer = setTimeout(() => {
      version = versionSeen;
      broadcast('version', { v: version });
    }, Number(process.env.QUEUEBOX_VERSION_SETTLE_MS) || 500);
    versionTimer.unref?.();
  }, Number(process.env.QUEUEBOX_VERSION_MS) || 1000);

  const server = http.createServer(async (req, res) => {
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) res.setHeader(k, v);
    try {
      let url;
      try {
        url = new URL(req.url, 'http://localhost');
      } catch {
        return json(res, 400, { error: 'Malformed URL.' });
      }
      if (!token && !isLoopbackHostHeader(req.headers.host)) {
        res.writeHead(403, { 'content-type': 'text/plain' });
        return res.end('This board answers only on localhost. Set QUEUEBOX_TOKEN to serve it to other machines.');
      }
      if (url.pathname.startsWith('/api/')) {
        const isHealth = req.method === 'GET' && url.pathname === '/api/health';
        if (isHealth && (!token || isLoopbackRemote(req.socket?.remoteAddress) || hasValidToken(req, url, token))) {
          return json(res, 200, { ok: true, board: board.name, boardDir: store.boardDir });
        }
        if (token && !hasValidToken(req, url, token)) return json(res, 401, { error: 'This board needs its token.' });
        return await api(req, res, url);
      }
      return serveStatic(res, url.pathname);
    } catch (err) {
      if (res.headersSent) {
        if (!res.writableEnded) res.end();
        return undefined;
      }
      return json(res, 500, { error: err.message });
    }
  });

  async function api(req, res, url) {
    if (req.method === 'GET' && url.pathname === '/api/board') return json(res, 200, board);
    if (req.method === 'GET' && url.pathname === '/api/events') {
      poll();
      const after = Number(url.searchParams.get('since') || 0);
      return json(res, 200, after ? events.filter((e) => e.ts > after) : events, { 'x-queuebox-offset': String(lineEnd) });
    }
    if (req.method === 'GET' && url.pathname === '/api/worktrees') return json(res, 200, worktrees || { base: '', at: 0, list: [] });
    if (req.method === 'GET' && url.pathname === '/api/stream') {
      if (clients.size >= maxSseClients) return json(res, 503, { error: 'Too many event streams.' });
      poll();
      res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache', connection: 'keep-alive' });
      send(res, 'hello', { count: events.length });
      // The stamp as it is on disk now, not the settled one: a page loaded while a change is settling already runs
      // the new code, and the settled stamp would arrive a moment later and reload it for nothing (B27).
      send(res, 'version', { v: codeStamp() });
      send(res, 'sessions', JSON.parse(sessionsSeen));
      // Resume where the page left off: the last id the browser saw, else the offset its first read ended at.
      const from = req.headers['last-event-id'] ?? url.searchParams.get('from');
      if (from !== undefined && from !== null && from !== '') {
        const missed = /^\d+$/.test(from) ? since(Number(from)) : null;
        if (missed === null) send(res, 'reset', { events }, lineEnd);
        else if (missed.length) send(res, 'events', missed, lineEnd);
      }
      if (worktrees) send(res, 'worktrees', worktrees);
      clients.add(res);
      res.on('error', () => dropClient(res));
      res.on('close', () => clients.delete(res));
      req.on('close', () => clients.delete(res));
      return undefined;
    }
    if (req.method === 'POST' && url.pathname === '/api/commit') {
      // A custom header keeps other sites' pages from posting here: a cross-origin request
      // carrying it needs a preflight this server never answers.
      if (req.headers['x-queuebox'] !== '1') return json(res, 403, { error: 'Send the x-queuebox: 1 header.' });
      const parsed = await readJsonBody(req, res, { error: 'The body is not JSON.' });
      if (!parsed.ok) return undefined;
      const body = parsed.value;
      if (!Array.isArray(body?.events)) return json(res, 400, { error: 'Send { "events": [...] }.' });
      const state = store.state();
      const now = Date.now();
      // The server stamps every event's id and time itself; `by` is kept, and checked as an id like the rest.
      const prepared = body.events.map((raw) => {
        const { id, ts, type, by, ...rest } = raw && typeof raw === 'object' ? raw : {};
        const e = makeEvent(state, type, by || HUMAN, rest, now);
        if (e.type === 'merge.ready' && e.ahead === undefined) {
          const wt = worktrees?.list.find((w) => w.name === e.worktree);
          if (wt) e.ahead = wt.ahead;
        }
        return e;
      });
      try {
        const { events: accepted } = await store.commitAsync(prepared, now);
        poll();
        return json(res, 200, { accepted });
      } catch (err) {
        return json(res, err.refused ? 409 : 500, { error: err.message });
      }
    }
    // Reshaping the board is the human's act (agents use `qb board`, which checks the same rules): { op, ...args }
    // as core/board-ops.js takes it. The new board goes out on the stream at once rather than on the file poll.
    if (req.method === 'POST' && url.pathname === '/api/board') {
      if (req.headers['x-queuebox'] !== '1') return json(res, 403, { error: 'Send the x-queuebox: 1 header.' });
      const parsed = await readJsonBody(req, res, { ok: false, code: 'invalid', message: 'The body is not JSON.' });
      if (!parsed.ok) return undefined;
      const op = parsed.value;
      if (!op || typeof op !== 'object' || Array.isArray(op)) return json(res, 400, { ok: false, code: 'invalid', message: 'Send { "op": "...", ... }.' });
      const { by, ...change } = op;
      if (by !== undefined && by !== HUMAN) return json(res, 403, { ok: false, code: 'human', message: 'Only the human reshapes the board from the page; agents use `qb board`.' });
      try {
        await store.writeBoardAsync(change, HUMAN);
      } catch (err) {
        if (!err.refused) throw err;
        return json(res, err.code === 'invalid' || err.code === 'unknown' ? 400 : 409, { ok: false, code: err.code, message: err.message });
      }
      reloadBoard();
      poll();
      return json(res, 200, { ok: true, board });
    }
    // The person's Wake on an agent (B12): a background session that has ended its turn is woken with what waits for
    // it (its messages, its next queued work), else asked to look at the board. A session in a terminal can't be.
    if (req.method === 'POST' && url.pathname === '/api/wake') {
      if (req.headers['x-queuebox'] !== '1') return json(res, 403, { error: 'Send the x-queuebox: 1 header.' });
      const parsed = await readJsonBody(req, res, { ok: false, message: 'The body is not JSON.' });
      if (!parsed.ok) return undefined;
      const body = parsed.value;
      if (body?.by !== undefined && body.by !== HUMAN) return json(res, 403, { ok: false, message: 'Only the person wakes agents.' });
      const st = store.state();
      const agent = st.agents[body?.agent];
      if (!agent || body.agent === HUMAN) return json(res, 400, { ok: false, message: `No agent "${String(body?.agent).slice(0, 60)}".` });
      const session = ptySessions().find((x) => x.agent === agent.id) || (await listSessions()).find((x) => sessionAgentId(x.sessionId) === agent.id);
      if (!session) return json(res, 409, { ok: false, message: `${agent.name} has no session the board can reach. Start it with \`qb run -- claude\` (any agent CLI works), or Start an agent here.` });
      if (session.kind !== 'background' && session.kind !== 'pty') return json(res, 409, { ok: false, message: `${agent.name} is in a plain terminal, which the board can't type into. Restart it under \`qb run -- claude\` and the board can wake it.` });
      const p = presence(st, agent.id, Date.now());
      if (session.kind === 'pty' ? p === 'working' : session.status !== 'idle') return json(res, 409, { ok: false, message: `${agent.name} is working already.` });
      const [plan] = planWakes(st, [session], Date.now(), { woken: new Map(), nudged: new Set(wakeMemory.nudged) }, { cli: path.join(HERE, 'qb'), settleMs: 0, force: true });
      if (!plan) return json(res, 409, { ok: false, message: `${agent.name} cannot be woken right now.` });
      const done = await runWake(plan);
      if (!done) return json(res, 409, { ok: false, message: `Someone took ${agent.name}'s queued work first; nothing to wake it for.` });
      return json(res, done.ok ? 200 : 502, { ok: done.ok, message: done.text });
    }
    // The person's click to start an agent (B1): a Claude Code session in a checkout the server listed, with a fixed
    // prompt to take the next queued work. Nothing from the body reaches the command but the worktree's name, which
    // must be one of this repository's. Each start is logged on the board.
    if (req.method === 'POST' && url.pathname === '/api/launch') {
      if (req.headers['x-queuebox'] !== '1') return json(res, 403, { error: 'Send the x-queuebox: 1 header.' });
      const parsed = await readJsonBody(req, res, { ok: false, message: 'The body is not JSON.' });
      if (!parsed.ok) return undefined;
      const body = parsed.value;
      if (body?.by !== undefined && body.by !== HUMAN) return json(res, 403, { ok: false, message: 'Only the person starts agents.' });
      if (body?.op !== 'start') return json(res, 400, { ok: false, message: 'Launches are { op: "start", worktree }.' });
      const snap = worktrees || (await worktreeSnapshot(store.root, { base: board.base }));
      const wt = snap.list.find((w) => w.name === body.worktree) || (body.worktree ? null : snap.list.find((w) => w.main));
      if (!wt) return json(res, 400, { ok: false, message: `No worktree "${String(body.worktree).slice(0, 60)}" in this repository.` });
      const name = `${board.name}-${wt.name}`.replace(/[^\w.-]+/g, '-').slice(0, 60);
      let started;
      try {
        started = await startSession({ cwd: wt.path, name, cli: path.join(HERE, 'qb') });
      } catch (err) {
        return json(res, 502, { ok: false, message: err.message });
      }
      const text = `Started an agent in ${wt.name} to take the next queued work${started.id ? ` (\`claude attach ${started.id}\` opens it)` : ''}.`;
      await store.commitAsync([makeEvent(store.state(), 'note', HUMAN, { text, launch: { how: 'start', worktree: wt.name, id: started.id, name } })]);
      poll();
      return json(res, 200, { ok: true, id: started.id, name, worktree: wt.name, message: text });
    }
    return json(res, 404, { error: 'No such route.' });
  }

  function serveStatic(res, pathname) {
    if (pathname === '/' || pathname === '/index.html') {
      const html = fs.readFileSync(path.join(HERE, 'ui', 'index.html'), 'utf8');
      res.writeHead(200, { 'content-type': MIME['.html'], 'cache-control': 'no-store' });
      return res.end(pageHtml(html));
    }
    let decoded;
    try {
      decoded = decodeURIComponent(pathname);
    } catch {
      res.writeHead(400, { 'content-type': 'text/plain' });
      return res.end('Bad request');
    }
    if (decoded.includes('\0')) {
      res.writeHead(400, { 'content-type': 'text/plain' });
      return res.end('Bad request');
    }
    const rel = decoded.replace(/^\/+/, '');
    const segments = rel.split(/[\\/]/);
    const top = segments[0];
    if (!STATIC_ROOTS.includes(top) || segments.includes('..') || rel.includes('\\')) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      return res.end('Not found');
    }
    const rootDir = STATIC_ROOT_DIRS.get(top) || path.resolve(HERE, top);
    const candidate = path.resolve(HERE, rel);
    if (!candidate.startsWith(rootDir + path.sep)) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      return res.end('Not found');
    }
    let real;
    let st;
    try {
      real = fs.realpathSync(candidate);
      st = fs.statSync(real);
    } catch {
      res.writeHead(404, { 'content-type': 'text/plain' });
      return res.end('Not found');
    }
    if (!real.startsWith(rootDir + path.sep) || !st.isFile()) {
      res.writeHead(404, { 'content-type': 'text/plain' });
      return res.end('Not found');
    }
    const stream = fs.createReadStream(real);
    stream.on('error', () => {
      if (!res.headersSent) {
        res.writeHead(500, { 'content-type': 'text/plain' });
        res.end('Internal server error');
      } else {
        res.destroy();
      }
    });
    res.on('close', () => stream.destroy());
    res.writeHead(200, { 'content-type': MIME[path.extname(real)] || 'application/octet-stream', 'cache-control': 'no-store' });
    stream.pipe(res);
    return undefined;
  }

  // Worktrees, read from git every few seconds. Edits in a worktree whose agent never talks to the board
  // are recorded for it all the same (a stand-in agent named after the worktree), so any agent on any
  // model shows up; a queued branch is marked landed once its commit is in the base.
  let worktrees = null;
  let seen = new Map();
  let polling = false;
  async function pollWorktrees() {
    if (polling) return;
    polling = true;
    try {
      const state = store.state();
      const snap = await worktreeSnapshot(store.root, { base: board.base });
      const now = Date.now();
      const fresh = [];
      for (const wt of snap.list) wt.agents = agentsInWorktree(state, wt, now);
      const { next, changes } = await gitEdits(seen, snap.list, { mtime: mtimeOf, headDiff: changedBetween });
      for (const { wt, files: changed } of changes) {
        if (!wt.agents.length) {
          const standIn = worktreeAgentId(wt.name);
          fresh.push(makeEvent(state, 'agent.join', standIn, { agent: { id: standIn, name: wt.name, kind: 'worktree', worktree: wt.path } }, now));
          wt.agents = [standIn];
        }
        // Edits any agent here already reported in the last half minute aren't counted twice. The rest go to
        // the agent here who last edited that file, else the one seen most recently.
        const recent = new Set(wt.agents.flatMap((id) => state.agents[id]?.touches || []).filter((t) => now - t.ts < 30_000).map((t) => t.file));
        const byAgent = new Map();
        for (const f of changed) {
          if (recent.has(f)) continue;
          const owner = wt.agents.length === 1 ? wt.agents[0] : lastEditor(state, wt.agents, f) || wt.agents[0];
          if (!byAgent.has(owner)) byAgent.set(owner, []);
          byAgent.get(owner).push(f);
        }
        // A big change (a codemod, a formatter run) goes in several events: one event holds at most MAX_ARRAY_LEN files.
        for (const [agent, files] of byAgent) {
          for (let i = 0; i < files.length; i += MAX_ARRAY_LEN) fresh.push(makeEvent(state, 'touch', agent, { files: files.slice(i, i + MAX_ARRAY_LEN), op: 'edit', src: 'git' }, now));
        }
      }
      for (const m of Object.values(state.merges)) {
        // A branch marked ready with nothing ahead of the base is already "in" it; only real work lands.
        // Readied with nothing ahead, it was in the base already; an entry from before `ahead` was recorded can still land.
        if (m.status !== 'ready' || !m.commit || m.ahead === 0) continue;
        if (await landed(store.root, m.commit, board.base)) fresh.push(makeEvent(state, 'merge.landed', SYSTEM, { worktree: m.worktree, commit: m.commit }, now));
      }
      // The file times move forward only once what they showed is in the log; a write that fails is seen again.
      if (await commitEach(fresh, now)) seen = next;
      else seen = new Map([...next].map(([k, v]) => [k, changes.some((c) => c.wt.path === k) ? seen.get(k) : v]).filter(([, v]) => v));
      // Each changed file's agent (T61): alone in its worktree it is that agent's. In a shared checkout, the one here
      // who last edited it (its own recent edits, then the block's), else the one here who has its block reserved,
      // else nobody known.
      const after = store.state();
      for (const wt of snap.list) {
        for (const c of wt.changes || []) c.agent = wt.agents.length === 1 ? wt.agents[0] : changeOwner(after, wt.agents, c.file);
      }
      worktrees = snap;
      broadcast('worktrees', snap);
    } catch (err) {
      broadcast('problem', { message: `Reading the worktrees failed: ${err.message}` });
    } finally {
      polling = false;
    }
  }
  // Commits the batch, or, if the rules refuse part of it, each event the rules accept. False when the log
  // couldn't be written at all.
  async function commitEach(list, now) {
    if (!list.length) return true;
    try {
      await store.commitAsync(list, now);
    } catch (err) {
      if (!err.refused) return false;
      for (const e of list) {
        try {
          await store.commitAsync([e], now);
        } catch (one) {
          if (!one.refused) return false;
          // Refused for good (no retry would pass): said in the server's log, so it is never lost without a word.
          console.error(`queuebox: refused a ${e.type} the server wrote: ${one.message}`);
        }
      }
    }
    poll();
    return true;
  }
  pollWorktrees();
  every(pollWorktrees, Number(process.env.QUEUEBOX_WORKTREE_MS || 4000));

  // Closing stops the polls and watchers and ends the open streams, so the process can exit.
  const close = server.close.bind(server);
  server.wakeMemory = wakeMemory;
  server.version = () => version;
  server.close = (cb) => {
    for (const t of timers) clearInterval(t);
    clearTimeout(pending);
    clearTimeout(versionTimer);
    for (const c of closers) c();
    for (const res of [...clients]) {
      try {
        res.end();
      } catch {
        // Ignore errors while closing client streams.
      }
    }
    clients.clear();
    try {
      forgetServer(store.boardDir, process.pid);
    } catch {
      // Nothing recorded.
    }
    return close(cb);
  };
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, resolve);
  });
  // Where it serves is recorded, so a restart (`qb down`, `qb up`) keeps the board on this port (B15).
  if (isLoopbackBind(host)) {
    try {
      recordServer(store.boardDir, { pid: process.pid, port: server.address().port });
    } catch {
      // The record is a convenience; serving goes on without it.
    }
  }
  const where = `http://${isLoopbackBind(host) ? host.replace(/^::1$/, '[::1]') : 'localhost'}:${server.address().port}`;
  if (!quiet) {
    console.log(`QueueBox: ${board.name} board at ${where}`);
    console.log(`Log: ${store.eventsPath}`);
  }
  if (open) openBrowser(where);
  return server;
}

function mtimeOf(dir, file) {
  try {
    return fs.statSync(path.join(dir, file)).mtimeMs;
  } catch {
    return -1;
  }
}

// The files git shows changed in each linked worktree since the last recorded poll. `seen` maps a worktree's
// path to the HEAD and file times that poll saw; the result's `next` is what to remember once the edits are in
// the log. A worktree seen for the first time is only remembered (its existing changes aren't edits happening
// now), and when HEAD moved (a commit, checkout, rebase or reset) a file that differs between the two HEADs
// changed because git rewrote it, so it isn't reported either.
export async function gitEdits(seen, list, { mtime = mtimeOf, headDiff = changedBetween } = {}) {
  const next = new Map();
  const changes = [];
  for (const wt of list) {
    if (wt.main) continue;
    const files = new Map(wt.files.map((f) => [f, mtime(wt.path, f)]));
    next.set(wt.path, { head: wt.head, files });
    const prev = seen.get(wt.path);
    if (!prev) continue;
    const moved = prev.head === wt.head ? new Set() : await headDiff(wt.path, prev.head, wt.head);
    const changed = [];
    for (const [f, m] of files) {
      if (prev.files.get(f) === m) continue;
      if (!moved || moved.has(f)) continue;
      changed.push(f);
    }
    if (changed.length) changes.push({ wt, files: changed });
  }
  return { next, changes };
}

function json(res, status, body, headers = {}) {
  if (res.headersSent) {
    if (!res.writableEnded) res.end();
    return;
  }
  res.writeHead(status, { 'content-type': MIME['.json'], 'cache-control': 'no-store', ...headers });
  res.end(JSON.stringify(body));
}

// A body over the limit is refused with 413, but only once the client has finished sending it (read and dropped):
// closing a socket with the client's upload still unread sends a TCP reset, which can wipe the 413 out of the
// client's buffer before it reads it. An upload still going after LINGER_MS is refused there and then.
function readBody(req, limit = MAX_BODY_BYTES) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let bytes = 0;
    let settled = false;
    let linger = null;
    const fail = (err) => {
      if (settled) return;
      settled = true;
      clearTimeout(linger);
      reject(err);
    };
    const tooLarge = () => Object.assign(new Error('Body too large.'), { status: 413 });
    const refuse = () => {
      if (linger) return;
      chunks.length = 0;
      linger = setTimeout(() => fail(tooLarge()), LINGER_MS);
    };
    const declared = Number(req.headers['content-length']);
    if (Number.isFinite(declared) && declared > limit) refuse();
    req.on('data', (chunk) => {
      if (settled || linger) return;
      const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
      bytes += buf.length;
      if (bytes > limit) return refuse();
      chunks.push(buf);
    });
    req.on('end', () => {
      if (linger) return fail(tooLarge());
      if (settled) return;
      settled = true;
      resolve(Buffer.concat(chunks, bytes).toString('utf8'));
    });
    req.on('error', fail);
    req.on('aborted', () => fail(Object.assign(new Error('Request aborted.'), { status: 400 })));
  });
}

async function readJsonBody(req, res, invalidBody) {
  let raw;
  try {
    raw = await readBody(req);
  } catch (err) {
    if (err.status === 413) {
      if (!res.headersSent) {
        res.writeHead(413, { 'content-type': MIME['.json'], 'cache-control': 'no-store', connection: 'close' });
        res.end(JSON.stringify({ error: 'Body too large.' }), () => req.destroy());
      } else {
        req.destroy();
      }
      return { ok: false };
    }
    json(res, err.status || 400, invalidBody);
    return { ok: false };
  }
  try {
    return { ok: true, value: JSON.parse(raw || '{}') };
  } catch {
    json(res, 400, invalidBody);
    return { ok: false };
  }
}

export function openBrowser(url) {
  const cmd = process.platform === 'darwin' ? 'open' : process.platform === 'win32' ? 'cmd' : 'xdg-open';
  const args = process.platform === 'win32' ? ['/c', 'start', '', url] : [url];
  try {
    spawn(cmd, args, { detached: true, stdio: 'ignore' }).on('error', () => {}).unref();
  } catch {
    // No browser to open; the URL is printed above.
  }
}

// Of several agents sharing a worktree, the one whose own edits touched a file last.
// A QueueBox install's committed version: its git HEAD, read from the .git files (no git process, no index lock;
// a linked worktree and packed refs included), else package.json's version.
export function codeStampOf(dir) {
  try {
    let gitDir = path.join(dir, '.git');
    if (fs.statSync(gitDir).isFile()) gitDir = path.resolve(dir, /gitdir:\s*(.+)/.exec(fs.readFileSync(gitDir, 'utf8'))[1].trim());
    const head = fs.readFileSync(path.join(gitDir, 'HEAD'), 'utf8').trim();
    if (!head.startsWith('ref:')) return head;
    const ref = head.slice(4).trim();
    let common = gitDir;
    try {
      common = path.resolve(gitDir, fs.readFileSync(path.join(gitDir, 'commondir'), 'utf8').trim());
    } catch {
      // Not a linked worktree: refs are here.
    }
    for (const base of [gitDir, common]) {
      try {
        return fs.readFileSync(path.join(base, ref), 'utf8').trim();
      } catch {
        // Not a loose ref here.
      }
    }
    const line = fs.readFileSync(path.join(common, 'packed-refs'), 'utf8').split('\n').find((l) => l.endsWith(` ${ref}`));
    if (line) return line.split(' ')[0];
  } catch {
    // Not a git checkout: the package's version.
  }
  try {
    return `v${JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8')).version}`;
  } catch {
    return 'v0';
  }
}

export function changeOwner(state, ids, file) {
  const last = lastEditor(state, ids, file);
  if (last) return last;
  const b = state.blocks[blockForPath(state.index, file)];
  const t = (b?.touches || []).findLast((x) => x.file === file && x.op !== 'read' && ids.includes(x.agent));
  if (t) return t.agent;
  return b?.holder && ids.includes(b.holder) ? b.holder : null;
}

export function lastEditor(state, ids, file) {
  let best = null;
  for (const id of ids) {
    const t = (state.agents[id]?.touches || []).findLast((x) => x.file === file && x.op !== 'read');
    if (t && (!best || t.ts > best.ts)) best = { id, ts: t.ts };
  }
  return best?.id || null;
}
