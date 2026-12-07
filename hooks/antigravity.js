#!/usr/bin/env node
// Google Antigravity hooks for QueueBox (works across Antigravity App, Antigravity CLI `agy`, and Antigravity IDE).
// Reads camelCase JSON from stdin and writes JSON to stdout. Fails open (always exits 0).
// `qb hooks install --harness antigravity` wires it into `.agents/hooks.json`.
//
//   SessionStart    join the board, inject a short QueueBox briefing as a systemMessage
//   PreInvocation   mark working, update task from lastUserInput, inject unread board messages & reservation notes
//   PreToolUse      refuse write_file/edit_file inside another agent's or frozen block; auto-reserve free blocks
//   PostToolUse     record file edits, run_command side-effect edits, and test pass/fail verdicts
//   Stop            mark turn finished (review) when fullyIdle

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openStore, findBoardDir } from '../core/store.js';
import { makeEvent, blockMeta, agentName, isStale, clock, itemCounts, queueEntries, HUMAN } from '../core/model.js';
import { blockForPath, normalizePath } from '../core/glob.js';
import { antigravityAgentId, whereAmI, worktreeHere } from '../core/identity.js';
import { dirtySnapshot, editedBetween, saveSnapshot, takeSnapshot } from './bashedits.js';
import { note, takeNotes } from './claude-code.js';
import { ensureServer } from '../core/daemon.js';

const EDIT_TOOLS = new Set(['write_file', 'edit_file']);
const TEST_CMD = /\b(vitest|jest|mocha|pytest|cargo (nextest|test)|npm (run )?test|go test|node --test|test-bucket|cargo-test)\b/;
const CLI = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'qb');

function activityFor(tool, args) {
  if (tool === 'read_file') return 'reading';
  if (EDIT_TOOLS.has(tool)) return 'editing';
  if (tool === 'run_command') return TEST_CMD.test(String(args?.CommandLine || '')) ? 'testing' : 'running';
  if (tool === 'search_web') return 'researching';
  if (tool === 'invoke_subagent') return 'delegating';
  return null;
}

function isCliSurface(input) {
  if (process.env.QUEUEBOX_AGY_WAKE === '1') return true;
  const tp = String(input.transcriptPath || '').replace(/\\/g, '/');
  return tp.includes('/antigravity-cli/');
}

async function main() {
  if (process.env.QUEUEBOX === 'off') return {};
  const raw = await readStdin();
  const input = raw.trim() ? JSON.parse(raw) : {};
  const cwd = input.cwd || (Array.isArray(input.workspacePaths) && input.workspacePaths[0]) || process.cwd();
  const dir = findBoardDir(cwd);
  if (!dir) return defaultReply(input.hookEventName);

  const convId = String(input.conversationId || '').trim();
  const store = openStore(dir, { cwd });
  const me = process.env.QUEUEBOX_AGENT || antigravityAgentId(convId || 'antigravity');
  const board = store.board();
  const guard = { held: 'deny', frozen: 'deny', free: 'reserve', ...(board.guard || {}) };
  const now = Date.now();
  let state = store.state();
  const cli = CLI;

  const commit = (events) => {
    if (!events.length) return null;
    try {
      state = store.commit(events, now).state;
      return null;
    } catch (err) {
      if (err.refused) return err.message;
      logError(store.live, err);
      return null;
    }
  };
  const ev = (type, payload) => makeEvent(state, type, me, payload, now);
  const joined = () => {
    const a = state.agents[me];
    return a && !a.leftAt && a.joinedAt;
  };
  const pty = process.env.QUEUEBOX_PTY || '';
  const model = String(input.modelName || process.env.QUEUEBOX_MODEL || '').slice(0, 80);
  const addr = convId && isCliSurface(input) && /^[a-zA-Z0-9][\w.-]{0,199}$/.test(convId)
    ? { harness: 'antigravity', id: convId }
    : undefined;

  const ensureJoined = () => {
    if (joined()) {
      const a = state.agents[me];
      const samePty = a.pty === pty;
      const sameModel = !model || a.model === model;
      const sameAddr = !addr || (a.addr?.harness === 'antigravity' && a.addr?.id === addr.id);
      if (samePty && sameModel && sameAddr) return [];
      return [ev('agent.join', { agent: { id: me, pty, ...(model ? { model } : {}), ...(addr ? { addr } : {}) } })];
    }
    return [ev('agent.join', {
      agent: {
        id: me,
        kind: 'Antigravity',
        where: whereAmI(cwd),
        worktree: worktreeHere(cwd)?.path || '',
        model,
        pty,
        ...(addr ? { addr } : {}),
      },
      task: '',
    })];
  };

  switch (input.hookEventName) {
    case 'SessionStart': {
      commit(ensureJoined());
      let url = null;
      if (process.env.QUEUEBOX_SERVE !== 'off') {
        try {
          url = (await ensureServer(dir, { wait: false })).url;
        } catch (err) {
          logError(store.live, err);
        }
      }
      const text = briefing(state, me, now, cli) + (url ? `\nThe human watches the board at ${url}; mention it if they ask where to see what agents are doing.` : '');
      return inject(text);
    }

    case 'PreInvocation': {
      const events = [...ensureJoined()];
      const task = promptTask(input.lastUserInput);
      const self = state.agents[me];
      if (!self || self.status !== 'working' || (task && self.task !== task)) {
        events.push(ev('agent.status', { auto: true, status: 'working', activity: 'thinking', ...(task ? { task } : {}) }));
      }
      commit(events);
      const parts = [takeNotes(store, me), inboxText(state, me, commit, ev)].filter(Boolean);
      return parts.length ? inject(parts.join('\n\n')) : {};
    }

    case 'PreToolUse': {
      const tool = input.toolCall?.name || '';
      const args = input.toolCall?.args || {};
      const callId = input.toolCall?.id || '';
      const tag = EDIT_TOOLS.has(tool) ? null : activityFor(tool, args);
      const self = state.agents[me];
      if (tag && joined() && (self.activity?.tag !== tag || self.status !== 'working')) {
        commit([ev('agent.status', { auto: true, status: 'working', activity: tag })]);
      }
      if (tool === 'run_command' && callId && joined()) {
        const snap = dirtySnapshot(cwd);
        if (snap) saveSnapshot(path.dirname(store.eventsPath), callId, snap);
      }
      if (!EDIT_TOOLS.has(tool)) return { decision: 'allow' };
      const file = relFile(store.root, args.Path, cwd);
      if (!file) return { decision: 'allow' };
      const id = blockForPath(state.index, file);
      if (!id) return { decision: 'allow' };
      const b = state.blocks[id];
      const meta = blockMeta(state, id);
      if (b.frozen && guard.frozen !== 'allow') {
        return decide(guard.frozen, `${file} is in ${meta.name}, which ${agentName(state, b.frozen.by)} froze${b.frozen.note ? ` (${b.frozen.note})` : ''}. Don't edit there until it's unfrozen; pick other work or ask with \`${cli} ask "…"\`.`);
      }
      if (b.holder === me) return { decision: 'allow' };
      if (b.holder && (b.holder === HUMAN || !isStale(state, b.holder, now)) && guard.held !== 'allow') {
        const who = b.holder === HUMAN ? `${agentName(state, HUMAN)} (the human)` : agentName(state, b.holder);
        return decide(
          guard.held,
          `${file} is in ${meta.name}, reserved by ${who} since ${clock(b.since)}${b.intent ? ` for "${b.intent}"` : ''}. Leave it to them: work elsewhere, message them (\`${cli} msg ${b.holder === HUMAN ? 'human' : agentName(state, b.holder)} "…"\`), or ask the human to move the block to you.`,
        );
      }
      if (guard.free === 'deny') {
        return decide('deny', `${file} is in ${meta.name}, which you haven't reserved. Reserve it first: \`${cli} reserve ${id} --for "<what you'll do>"\`.`);
      }
      if (guard.free === 'reserve') {
        const a = state.agents[me];
        const takeover = b.holder ? ` (taking over from ${agentName(state, b.holder)}, quiet since ${clock(state.agents[b.holder]?.lastSeen || b.since)})` : '';
        const refused = commit([...ensureJoined(), ev('block.reserve', { auto: true, block: id, take: [], intent: a?.task || `editing ${path.basename(file)}` })]);
        if (refused) {
          const cur = store.state().blocks[id];
          if (cur?.frozen) return decide(guard.frozen, `${file} is in ${meta.name}, which was frozen before QueueBox could reserve it for you. ${refused}`);
          if (cur?.holder && cur.holder !== me) return decide(guard.held, `${file} is in ${meta.name}, which was taken before QueueBox could reserve it for you. ${refused}`);
          return { decision: 'allow' };
        }
        if (state.blocks[id].holder === me) {
          const c = itemCounts(state, id);
          const open = [c.bug && `${c.bug} open bug${c.bug > 1 ? 's' : ''}`, c.task && `${c.task} open task${c.task > 1 ? 's' : ''}`, c.decision && `${c.decision} waiting on the human`].filter(Boolean).join(', ');
          note(store, me, `QueueBox reserved ${meta.name} (${id}) for you${takeover}, since you're editing ${file}.${meta.docs?.length ? ` Read before changing it: ${meta.docs.join(', ')}.` : ''}${open ? ` Open there: ${open} (\`${cli} show ${id}\`).` : ''} Release it when the work lands: \`${cli} release ${id} --landed\`.`);
        }
      }
      return { decision: 'allow' };
    }

    case 'PostToolUse': {
      const tool = input.toolCall?.name || '';
      const args = input.toolCall?.args || {};
      const callId = input.toolCall?.id || '';
      const events = [];
      if (EDIT_TOOLS.has(tool) && !input.error) {
        const file = relFile(store.root, args.Path, cwd);
        if (file) {
          events.push(ev('touch', { files: [file], op: 'edit' }));
          events.push(ev('agent.status', { auto: true, status: 'working', activity: 'editing', doing: `Editing ${file}` }));
        }
      } else if (tool === 'run_command') {
        const cmd = String(args.CommandLine || '').replace(/\s+/g, ' ').trim();
        if (cmd) {
          events.push(ev('touch', { op: 'run', cmd: cmd.slice(0, 140) }));
          const before = callId ? takeSnapshot(path.dirname(store.eventsPath), callId) : null;
          const theirs = (f) => {
            const holder = state.blocks[blockForPath(state.index, f)]?.holder;
            return holder && holder !== me;
          };
          const edited = before ? editedBetween(before, dirtySnapshot(cwd)).map((f) => normalizePath(f)).filter((f) => !theirs(f)) : [];
          if (edited.length) events.push(ev('touch', { files: edited.slice(0, 200), op: 'edit', src: 'bash' }));
          if (TEST_CMD.test(cmd)) {
            events.push(ev('test', { ok: !input.error, summary: cmd.slice(0, 120) }));
          }
        }
      }
      if (events.length) commit([...ensureJoined(), ...events]);
      return {};
    }

    case 'Stop': {
      const a = state.agents[me];
      if (a && !a.leftAt && input.fullyIdle !== false) {
        if (a.status !== 'review' || a.activity) {
          commit([ev('agent.status', { auto: true, status: 'review', activity: '', doing: 'Finished the turn' })]);
        }
      }
      return { decision: 'allow' };
    }

    default:
      return {};
  }
}

function defaultReply(eventName) {
  if (eventName === 'PreToolUse' || eventName === 'Stop') return { decision: 'allow' };
  return {};
}

function inject(text) {
  if (!text) return {};
  return { injectSteps: [{ systemMessage: { systemMessage: text } }] };
}

function decide(mode, reason) {
  if (mode === 'warn' || mode === 'allow') return { decision: 'allow' };
  return { decision: mode === 'ask' ? 'ask' : 'deny', reason: `QueueBox: ${reason}` };
}

function briefing(state, me, now, cli) {
  const a = state.agents[me];
  const myName = a?.name || me;
  const others = Object.values(state.agents).filter((x) => x.id !== me && x.id !== HUMAN && !x.leftAt && !isStale(state, x.id, now));
  const lines = [
    `QueueBox: you are ${myName} (${me}) on the ${state.board.name} board, where the human watches which agent works in which block of the repository.`,
    `Editing a file in a free block reserves that block for you; editing inside a block another agent or the human has reserved is refused. Release blocks when the work lands: \`${cli} release --landed\`. Say what you're doing with \`${cli} doing "…"\`, file bugs with \`${cli} bug "…"\`, ask the human with \`${cli} ask "…"\`. \`${cli} help\` lists the rest.`,
  ];
  if (others.length) lines.push(`Working now: ${others.map((x) => `${x.name} has ${x.held.length ? `reserved ${x.held.join(', ')}` : 'nothing reserved'}${x.task ? ` (${x.task})` : ''}`).join('; ')}.`);
  const human = state.agents[HUMAN];
  if (human?.held.length) lines.push(`The human has reserved ${human.held.join(', ')}: stay out.`);
  const frozen = Object.values(state.blocks).filter((b) => b.frozen);
  if (frozen.length) lines.push(`Frozen: ${frozen.map((b) => b.id).join(', ')}.`);
  const q = queueEntries(state);
  if (q.length) lines.push(`The human's queue: ${q.slice(0, 8).map((e) => (e.kind === 'item' ? `${e.item}${e.block ? ` in ${e.block}` : ', no block yet'}` : `${e.block}${e.note ? ` ("${e.note}")` : ''}`)).join(', ')}${q.length > 8 ? ` and ${q.length - 8} more` : ''}. \`${cli} next\` takes the first you can.`);
  if (a?.held.length) lines.push(`You still have ${a.held.join(', ')} reserved from earlier.`);
  return lines.join('\n');
}

function inboxText(state, me, commit, ev) {
  const a = state.agents[me];
  if (!a?.inbox.length) return '';
  const msgs = a.inbox.map((m) => `- ${clock(m.ts)} ${agentName(state, m.from)}: ${m.text}`);
  commit([ev('msg.read', { ids: a.inbox.map((m) => m.id) })]);
  return `Messages on the QueueBox board for you:\n${msgs.join('\n')}`;
}

function promptTask(prompt) {
  const text = String(prompt || '');
  if (/^\s*<(system-reminder|task-notification|scheduled-task|wakeup)\b/i.test(text)) return '';
  if (/^\s*QueueBox woke you\b/.test(text)) return '';
  const line = text.split('\n').map((l) => l.trim()).find((l) => /[\p{L}\p{N}]{2,}/u.test(l)) || '';
  return line.length > 90 ? `${line.slice(0, 89)}…` : line;
}

function relFile(root, file, cwd) {
  if (!file) return null;
  const abs = cwd ? path.resolve(cwd, file) : path.resolve(file);
  if (!abs.startsWith(root + path.sep)) return null;
  return normalizePath(path.relative(root, abs));
}

const MAX_STDIN_BYTES = 4 * 1024 * 1024;
const STDIN_TIMEOUT_MS = 5000;

function readStdin() {
  return new Promise((resolve) => {
    if (process.stdin.isTTY) return resolve('');
    let data = '';
    let settled = false;
    const finish = (val) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      process.stdin.removeListener('data', onData);
      process.stdin.removeListener('end', onEnd);
      process.stdin.removeListener('error', onErr);
      resolve(val);
    };
    const timer = setTimeout(() => finish(data), STDIN_TIMEOUT_MS);
    timer.unref();
    const onData = (c) => {
      if (Buffer.byteLength(data) + Buffer.byteLength(c) > MAX_STDIN_BYTES) {
        process.stdin.destroy();
        return finish('');
      }
      data += c;
    };
    const onEnd = () => finish(data);
    const onErr = () => finish(data);
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', onData);
    process.stdin.on('end', onEnd);
    process.stdin.on('error', onErr);
  });
}

function logError(live, err) {
  try {
    fs.mkdirSync(live, { recursive: true });
    fs.appendFileSync(path.join(live, 'hook-errors.log'), `${new Date().toISOString()} ${err.stack || err}\n`);
  } catch {
    // Nowhere to log; fail open regardless.
  }
}

let isMain = false;
if (process.argv[1]) {
  try {
    isMain = fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url));
  } catch {
    isMain = path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
  }
}

if (isMain) {
  main()
    .then((out) => {
      const payload = JSON.stringify(out || {});
      return new Promise((resolve) => {
        process.stdout.write(payload, () => resolve());
      });
    })
    .catch((err) => {
      try {
        const dir = findBoardDir(process.cwd());
        if (dir) logError(openStore(dir).live, err);
      } catch {
        // Nowhere to log; fail open regardless.
      }
    })
    .finally(() => process.exit(0));
}
