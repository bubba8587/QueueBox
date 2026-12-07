#!/usr/bin/env node
// Codex hooks for QueueBox. One script for Codex's lifecycle hook events; it reads the hook's JSON on
// stdin and fails open (always exits 0). `qb hooks install --harness codex` wires it into .codex/hooks.json.
//
//   SessionStart       join the board (recording the Codex thread ID for `codex queue`), brief the agent
//   UserPromptSubmit   mark the agent working, deliver unread board messages
//   Stop               the turn ended: the board can wake this thread via `codex queue --thread <id>`
//   SessionEnd         leave the board, releasing what the agent held

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openStore, findBoardDir } from '../core/store.js';
import { makeEvent, agentName, isStale, clock, queueEntries, HUMAN } from '../core/model.js';
import { codexAgentId, whereAmI, worktreeHere } from '../core/identity.js';
import { ensureServer } from '../core/daemon.js';

const CLI = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'qb');

async function main() {
  if (process.env.QUEUEBOX === 'off') return '';
  const raw = await readStdin();
  const input = raw.trim() ? JSON.parse(raw) : {};
  const cwd = input.cwd || process.cwd();
  const dir = findBoardDir(cwd);
  if (!dir) return '';

  const thread = String(input.session_id || process.env.CODEX_THREAD_ID || '').trim();
  const store = openStore(dir, { cwd });
  const me = process.env.QUEUEBOX_AGENT || codexAgentId(thread || 'codex');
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
  const addr = thread && /^[a-zA-Z0-9][\w.-]{0,199}$/.test(thread) ? { harness: 'codex', thread } : undefined;
  const ensureJoined = () => {
    if (joined()) {
      const a = state.agents[me];
      const samePty = a.pty === pty;
      const sameAddr = !addr || (a.addr?.harness === 'codex' && a.addr?.thread === addr.thread);
      if (samePty && sameAddr) return [];
      return [ev('agent.join', { agent: { id: me, pty, ...(addr ? { addr } : {}) } })];
    }
    return [ev('agent.join', {
      agent: {
        id: me,
        kind: 'Codex',
        where: whereAmI(cwd),
        worktree: worktreeHere(cwd)?.path || '',
        model: process.env.QUEUEBOX_MODEL || '',
        pty,
        ...(addr ? { addr } : {}),
      },
      task: '',
    })];
  };

  switch (input.hook_event_name) {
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
      return briefing(state, me, now, cli) + (url ? `\nThe human watches the board at ${url}; mention it if they ask where to see what agents are doing.` : '');
    }

    case 'UserPromptSubmit': {
      const events = [...ensureJoined()];
      const task = promptTask(input.prompt);
      events.push(ev('agent.status', { auto: true, status: 'working', activity: 'thinking', doing: 'Reading the prompt', ...(task ? { task } : {}) }));
      commit(events);
      return inboxText(state, me, commit, ev);
    }

    case 'Stop': {
      const a = state.agents[me];
      if (!a || a.leftAt) return '';
      if (a.status !== 'review' || a.activity) {
        commit([ev('agent.status', { auto: true, status: 'review', activity: '', doing: 'Finished the turn' })]);
      }
      return '';
    }

    case 'SessionEnd': {
      if (joined()) commit([ev('agent.leave', { note: input.reason ? `session ended (${input.reason})` : 'session ended' })]);
      return '';
    }

    default:
      return '';
  }
}

function briefing(state, me, now, cli) {
  const a = state.agents[me];
  const myName = a?.name || me;
  const others = Object.values(state.agents).filter((x) => x.id !== me && x.id !== HUMAN && !x.leftAt && !isStale(state, x.id, now));
  const lines = [
    `QueueBox: you are ${myName} (${me}) on the ${state.board.name} board, where the human watches which agent works in which block of the repository.`,
    `Before editing in an area, reserve its block: \`${cli} which <file>\` names the block, \`${cli} reserve <block> --for "<what>"\` takes it, and \`${cli} release --landed\` releases it when done. Say what you're doing with \`${cli} doing "…"\`, file bugs with \`${cli} bug "…"\`, ask the human with \`${cli} ask "…"\`. \`${cli} help\` lists the rest.`,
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
      if (!out) return;
      return new Promise((resolve) => {
        process.stdout.write(`${out}\n`, () => resolve());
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
