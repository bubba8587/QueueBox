// The local store: the board config (`.queuebox/board.json`, committed) and the live log
// (`.queuebox/live/events.jsonl`, ignored by git). Node only.
//
// Every write goes through `commit`, which takes a lock, brings the fold up to the end of the log, checks
// each event against that state and appends, so two agents racing for one block can't both win.
// Worktrees of one repository share the main checkout's board and live log.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import lockfile from 'proper-lockfile';
import { createState, apply, reduce, checkEvent, makeEvent, HUMAN } from './model.js';
import { planBoardOp } from './board-ops.js';
import { gitFiles } from './files.js';
import { resolveBoard } from './resolve.js';

// Where a directory sits in git, read from the files git keeps rather than by running git: the checkout's top,
// the repository's common git dir, and whether the checkout is a linked worktree.
export function gitLayout(start = process.cwd()) {
  let dir = path.resolve(start);
  for (;;) {
    const dotgit = path.join(dir, '.git');
    let st = null;
    try {
      st = fs.statSync(dotgit);
    } catch {
      // Not here; look further up.
    }
    if (st?.isDirectory()) return { top: dir, common: dotgit, linked: false };
    if (st?.isFile()) {
      const m = /^gitdir:\s*(.+?)\s*$/m.exec(readOr(dotgit, ''));
      if (!m) return null;
      const gitDir = path.resolve(dir, m[1]);
      const commondir = readOr(path.join(gitDir, 'commondir'), '').trim();
      // A worktree's git dir names the common one; a submodule's has none and is its own repository.
      const common = commondir ? path.resolve(gitDir, commondir) : gitDir;
      return { top: dir, common, linked: !!commondir };
    }
    const up = path.dirname(dir);
    if (up === dir) return null;
    dir = up;
  }
}

function readOr(file, fallback) {
  try {
    return fs.readFileSync(file, 'utf8');
  } catch {
    return fallback;
  }
}

// The main checkout's board, for a directory inside a linked worktree of that repository.
function mainBoardOf(dir) {
  const g = gitLayout(dir);
  if (!g || path.basename(g.common) !== '.git') return null;
  const board = path.join(path.dirname(g.common), '.queuebox');
  return fs.existsSync(path.join(board, 'board.json')) ? { board, checkout: g.top, linked: g.linked } : null;
}

export function findBoardDir(start = process.cwd()) {
  if (process.env.QUEUEBOX_DIR) return path.resolve(process.env.QUEUEBOX_DIR);
  // A linked worktree folds the shared log over the main checkout's board, not its own branch's copy: a block
  // that exists on one branch only would otherwise be invisible from the others.
  const main = mainBoardOf(start);
  if (main?.linked) return main.board;
  let dir = path.resolve(start);
  for (;;) {
    if (fs.existsSync(path.join(dir, '.queuebox', 'board.json'))) return path.join(dir, '.queuebox');
    const up = path.dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  return main?.board || null;
}

function liveDirFor(boardDir) {
  if (process.env.QUEUEBOX_LIVE) return path.resolve(process.env.QUEUEBOX_LIVE);
  // A worktree's own copy of the board still writes to the main checkout's log.
  const main = mainBoardOf(path.dirname(boardDir));
  return path.join(main ? main.board : boardDir, 'live');
}

const pause = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

// A lock whose holder is still running is never broken unless it is this old (a stopped or hung process).
const LOCK_MAX_MS = 60_000;
// The tail of the log a fold remembers, to tell an appended log from one rewritten under it.
const MARK = 64;

export function openStore(boardDir = findBoardDir(), { cwd = process.cwd(), lockWaitMs = 8000 } = {}) {
  if (!boardDir) throw new Error('No .queuebox/board.json here or in any folder above. `qb up` sets one up.');
  // `home` holds the board and its item sources; `root` is the checkout paths are relative to, which in a linked
  // worktree of the same repository is that worktree.
  const home = path.dirname(boardDir);
  const here = mainBoardOf(cwd);
  const root = here?.linked && path.dirname(here.board) === home ? here.checkout : home;
  const live = liveDirFor(boardDir);
  const eventsPath = path.join(live, 'events.jsonl');
  const boardPath = path.join(boardDir, 'board.json');
  const lockPath = path.join(live, '.lock');

  function readConfig() {
    return JSON.parse(fs.readFileSync(boardPath, 'utf8'));
  }

  // Every whole line of the log. A line still being written (no newline yet) isn't an event yet, and a torn
  // line from a crashed writer is skipped.
  function readEvents() {
    let buf;
    try {
      buf = fs.readFileSync(eventsPath);
    } catch {
      return [];
    }
    return parseLines(buf, 0, buf.lastIndexOf(10) + 1);
  }

  const lockOpts = () => ({ lockfilePath: lockPath, stale: LOCK_MAX_MS, realpath: false });

  function withLock(fn) {
    fs.mkdirSync(live, { recursive: true });
    const deadline = Date.now() + lockWaitMs;
    let release;
    for (;;) {
      try {
        release = lockfile.lockSync(live, lockOpts());
        break;
      } catch (err) {
        if (err.code !== 'ELOCKED') throw err;
        if (Date.now() > deadline) throw new Error(`The board is locked (${lockPath}) by a process that is still running. If no qb command or hook is, delete that file.`);
        pause(10);
      }
    }
    try {
      return fn();
    } finally {
      try {
        release();
      } catch {
        // Already released or removed.
      }
    }
  }

  // Non-blocking lock for the HTTP server: backs off with setTimeout instead of Atomics.wait so the event loop stays free.
  async function withLockAsync(fn) {
    fs.mkdirSync(live, { recursive: true });
    const deadline = Date.now() + lockWaitMs;
    let release;
    for (;;) {
      try {
        release = await lockfile.lock(live, lockOpts());
        break;
      } catch (err) {
        if (err.code !== 'ELOCKED') throw err;
        if (Date.now() > deadline) throw new Error(`The board is locked (${lockPath}) by a process that is still running. If no qb command or hook is, delete that file.`);
        await new Promise((r) => setTimeout(r, 10));
      }
    }
    try {
      return await fn();
    } finally {
      await release().catch(() => {});
    }
  }

  // The resolved board, rebuilt when the config or an item source changes on disk.
  let boardCache = null;
  let boardKey = '';
  let boardStatKey = '';
  let cachedSourceFiles = [];
  function board(opts) {
    if (opts) return resolveBoard({ root: home, readConfig }, opts);
    const key = sourceStamp();
    if (!boardCache || key !== boardKey) {
      boardCache = resolveBoard({ root: home, readConfig }, { items: true, files: false });
      boardKey = key;
    }
    return boardCache;
  }
  function sourceStamp() {
    let bStatKey = '0:0:0:0';
    try {
      const st = fs.statSync(boardPath, { bigint: true });
      bStatKey = `${st.ino}:${st.mtimeNs}:${st.ctimeNs}:${st.size}`;
    } catch {
      boardStatKey = '';
      cachedSourceFiles = [];
    }
    if (bStatKey !== '0:0:0:0' && bStatKey !== boardStatKey) {
      try {
        const cfg = readConfig();
        cachedSourceFiles = (cfg.sources || []).filter((s) => s.file).map((s) => path.join(home, s.file));
        boardStatKey = bStatKey;
      } catch {
        // A config that doesn't parse throws in readConfig below, with its own message.
        boardStatKey = '';
        cachedSourceFiles = [];
      }
    }
    const parts = [bStatKey];
    for (const f of cachedSourceFiles) {
      try {
        const st = fs.statSync(f, { bigint: true });
        parts.push(`${st.ino}:${st.mtimeNs}:${st.ctimeNs}:${st.size}`);
      } catch {
        parts.push('0:0:0:0');
      }
    }
    return parts.join('|');
  }

  // The fold, kept current: the state at a byte offset of the log, moved forward by reading only what was
  // appended since. A new board, or a log that shrank or changed below that offset, folds from the start.
  let fold = null;
  function current() {
    const b = board();
    let fd;
    try {
      fd = fs.openSync(eventsPath, 'r');
    } catch {
      fold = { board: b, state: createState(b), offset: 0, mark: '' };
      return fold.state;
    }
    try {
      const size = fs.fstatSync(fd).size;
      if (!fold || fold.board !== b || size < fold.offset || readMark(fd, fold.offset) !== fold.mark) {
        fold = { board: b, state: createState(b), offset: 0, mark: '' };
      }
      if (size > fold.offset) {
        const buf = Buffer.alloc(size - fold.offset);
        fs.readSync(fd, buf, 0, buf.length, fold.offset);
        const end = buf.lastIndexOf(10) + 1;
        for (const e of parseLines(buf, 0, end)) apply(fold.state, e);
        fold.offset += end;
        fold.mark = readMark(fd, fold.offset);
      }
      return fold.state;
    } finally {
      fs.closeSync(fd);
    }
  }

  function endsInNewline() {
    let fd;
    try {
      fd = fs.openSync(eventsPath, 'r');
    } catch {
      return true;
    }
    try {
      const size = fs.fstatSync(fd).size;
      if (!size) return true;
      const b = Buffer.alloc(1);
      fs.readSync(fd, b, 0, 1, size - 1);
      return b[0] === 10;
    } finally {
      fs.closeSync(fd);
    }
  }

  function writeBoardLocked(op, actor, now) {
    const before = current();
    // A split drafts its parts from the files, and any split is checked against them.
    const files = op?.op === 'split' ? gitFiles(home) : null;
    let plan;
    try {
      plan = planBoardOp(readConfig(), op, { state: before, actor, files });
    } catch (err) {
      if (err && typeof err === 'object' && 'code' in err && !(err instanceof Error)) throw Object.assign(new Error(err.message), { code: err.code, refused: true });
      throw err;
    }
    let prevBytes = null;
    try {
      prevBytes = fs.readFileSync(boardPath);
    } catch {
      prevBytes = null;
    }
    const tmp = `${boardPath}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    let renamed = false;
    try {
      const fd = fs.openSync(tmp, 'w');
      try {
        fs.writeSync(fd, `${JSON.stringify(plan.board, null, 2)}\n`);
        fs.fsyncSync(fd);
      } finally {
        fs.closeSync(fd);
      }
      fs.renameSync(tmp, boardPath);
      renamed = true;
    } finally {
      if (!renamed) {
        try {
          fs.rmSync(tmp, { force: true });
        } catch {
          // Best-effort cleanup of temp file.
        }
      }
    }
    // The fold starts over on the new board.
    boardCache = null;
    boardStatKey = '';
    cachedSourceFiles = [];
    fold = null;
    try {
      const e = makeEvent(current(), 'board.change', actor, { change: { ...op }, remap: plan.remap, summary: plan.summary }, now);
      const res = appendLocked([e], now);
      return { board: plan.board, event: res.events[0], state: res.state, summary: plan.summary };
    } catch (err) {
      if (prevBytes !== null) {
        const rollbackTmp = `${boardPath}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.rollback.tmp`;
        try {
          fs.writeFileSync(rollbackTmp, prevBytes);
          fs.renameSync(rollbackTmp, boardPath);
        } catch {
          try {
            fs.rmSync(rollbackTmp, { force: true });
          } catch {
            // Best-effort cleanup.
          }
        }
      }
      boardCache = null;
      boardStatKey = '';
      cachedSourceFiles = [];
      fold = null;
      throw err;
    }
  }

  return {
    kind: 'local',
    boardDir,
    home,
    root,
    live,
    eventsPath,
    boardPath,
    lockPath,
    readConfig,
    readEvents,
    board,
    withLock,
    withLockAsync,
    load() {
      const b = board();
      return { board: b, events: readEvents() };
    },
    // The state at the end of the log. It is shared and kept current by later calls: read it, don't change it.
    state() {
      return current();
    },
    // Check and append events atomically. Throws with the first refusal's reason.
    commit(events, now = Date.now()) {
      return withLock(() => appendLocked(events, now));
    },
    commitAsync(events, now = Date.now()) {
      return withLockAsync(() => appendLocked(events, now));
    },
    // Reshape the board (core/board-ops.js): under the lock, read board.json, apply the change to the state as it
    // stands, validate, write it whole (a temporary file renamed over it), then log a board.change event. Throws a
    // refusal ({ code, message, refused: true }) and writes nothing when the change isn't allowed.
    writeBoard(op, actor = HUMAN, now = Date.now()) {
      return withLock(() => writeBoardLocked(op, actor, now));
    },
    writeBoardAsync(op, actor = HUMAN, now = Date.now()) {
      return withLockAsync(() => writeBoardLocked(op, actor, now));
    },
  };

  // The body of commit, for a caller that already holds the lock.
  function appendLocked(events, now) {
    fs.mkdirSync(live, { recursive: true });
    // A crashed writer can leave half a line; ending it here keeps the next event on a line of its own.
    if (!endsInNewline()) fs.appendFileSync(eventsPath, '\n');
    const fresh = current();
    const deleted = new Set(fresh.deleted || []);
    const ok = [];
    try {
      for (let e of events) {
        if (e.type === 'item.add' && e.item?.id && (fresh.items[e.item.id] || deleted.has(e.item.id))) {
          e = makeEvent(fresh, e.type, e.by, { ...e, item: { ...e.item, id: undefined } }, e.ts);
        }
        const why = checkEvent(fresh, e, now);
        if (why) {
          const err = new Error(why);
          err.refused = true;
          throw err;
        }
        apply(fresh, e);
        if (e.type === 'item.delete' && e.item) deleted.add(e.item);
        ok.push(e);
      }
      if (ok.length) {
        const text = ok.map((e) => JSON.stringify(e)).join('\n') + '\n';
        fs.appendFileSync(eventsPath, text);
        try {
          fold.offset += Buffer.byteLength(text);
          fold.mark = markOf(fold.offset);
        } catch {
          fold = null;
        }
      }
    } catch (err) {
      // Events of this batch were applied to the shared fold but never written: fold again next time.
      if (ok.length || !err.refused) fold = null;
      throw err;
    }
    return { state: fresh, events: ok };
  }

  function markOf(offset) {
    const fd = fs.openSync(eventsPath, 'r');
    try {
      return readMark(fd, offset);
    } finally {
      fs.closeSync(fd);
    }
  }
}

function readMark(fd, offset) {
  const start = Math.max(0, offset - MARK);
  const buf = Buffer.alloc(offset - start);
  if (buf.length) fs.readSync(fd, buf, 0, buf.length, start);
  return buf.toString('latin1');
}

// The events on the whole lines of buf[from, to).
export function parseLines(buf, from, to) {
  const out = [];
  let pos = from;
  while (pos < to) {
    let nl = buf.indexOf(10, pos);
    if (nl < 0 || nl >= to) nl = to;
    if (nl > pos) {
      const line = buf.toString('utf8', pos, nl);
      if (line.trim()) {
        try {
          out.push(JSON.parse(line));
        } catch {
          // A torn line from a crashed writer: skip it, keep the rest.
        }
      }
    }
    pos = nl + 1;
  }
  return out;
}

// The same surface over HTTP, for agents on another machine (`QUEUEBOX_URL`).
export function remoteStore(url, token = process.env.QUEUEBOX_TOKEN, { timeoutMs = 15_000 } = {}) {
  const base = url.replace(/\/$/, '');
  const headers = { 'content-type': 'application/json', 'x-queuebox': '1', ...(token ? { authorization: `Bearer ${token}` } : {}) };
  let cached = null;

  async function parseResponse(res) {
    const text = await res.text();
    let body = null;
    if (text) {
      try {
        body = JSON.parse(text);
      } catch {
        body = null;
      }
    }
    if (!res.ok) {
      const snippet = !body && text ? text.trim().slice(0, 200) : '';
      const msg = body?.error || `The board answered HTTP ${res.status}${snippet ? `: ${snippet}` : ''}.`;
      const err = new Error(msg);
      err.status = res.status;
      err.refused = res.status === 409;
      throw err;
    }
    if (body === null) {
      const err = new Error(`The board answered HTTP ${res.status} with non-JSON body.`);
      err.status = res.status;
      throw err;
    }
    return body;
  }

  return {
    kind: 'remote',
    root: process.cwd(),
    async load({ refresh = false } = {}) {
      if (cached && !refresh) return cached;
      const [boardRes, eventsRes] = await Promise.all([
        fetch(`${base}/api/board`, { headers, signal: AbortSignal.timeout(timeoutMs) }),
        fetch(`${base}/api/events`, { headers, signal: AbortSignal.timeout(timeoutMs) }),
      ]);
      const [board, events] = await Promise.all([parseResponse(boardRes), parseResponse(eventsRes)]);
      cached = { board, events };
      return cached;
    },
    async state(opts) {
      const { board, events } = await this.load(opts);
      return reduce(board, events);
    },
    async commit(events) {
      const res = await fetch(`${base}/api/commit`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ events }),
        signal: AbortSignal.timeout(timeoutMs),
      });
      const body = await parseResponse(res);
      const hadCache = !!cached;
      const { board, events: before } = await this.load();
      if (hadCache) cached.events = [...before, ...body.accepted];
      return { state: reduce(board, cached.events), events: body.accepted };
    },
  };
}
