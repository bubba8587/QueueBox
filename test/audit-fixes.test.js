import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  HUMAN,
  createState,
  makeEvent,
  checkEvent,
  apply,
  suggestionPlan,
  autoApplyEvents,
  undoApplyEvents,
  describeEvent,
} from '../core/model.js';
import { planBoardOp } from '../core/board-ops.js';
import { changedFiles } from '../core/files.js';
import { parse } from '../cli.js';
import { installHooks } from '../hooks/install.js';
import { importChecklist } from '../adapters/markdown-checklist.js';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CLI = path.join(ROOT, 'cli.js');
const PTYRUN = path.join(ROOT, 'core', 'ptyrun.py');

const BOARD = {
  name: 'Audit Test',
  blocks: [
    { id: 'engine', name: 'Engine', paths: ['src/engine/**'] },
    { id: 'tables', name: 'Tables', paths: ['src/tables/**'] },
  ],
};

function run(st, type, by, payload, ts) {
  const e = makeEvent(st, type, by, payload, ts);
  const why = checkEvent(st, e, ts);
  assert.equal(why, null, `unexpected refusal for ${type}: ${why}`);
  apply(st, e);
  return e;
}

test('audit: item.update normalizes assignee "" to null and allows agent self-unassign', () => {
  const st = createState(BOARD);
  run(st, 'agent.join', 'a1', { agent: { id: 'a1', name: 'Heron' } }, 1);
  run(st, 'item.add', HUMAN, { item: { kind: 'task', title: 'Fix bug', block: 'engine', assignee: 'a1', detail: 'x' } }, 2);
  run(st, 'item.update', HUMAN, { item: 'T1', assignee: '', status: 'open', detail: null }, 3);
  assert.equal(st.items.T1.assignee, null);
  assert.equal(st.items.T1.detail, null);

  // Non-human agent can unassign itself when it owns the item.
  run(st, 'item.update', 'a1', { item: 'T1', assignee: 'a1' }, 4);
  assert.equal(st.items.T1.assignee, 'a1');
  run(st, 'item.update', 'a1', { item: 'T1', assignee: null }, 5);
  assert.equal(st.items.T1.assignee, null);
});

test('audit: describeEvent formats blockless block.queue without "in undefined"', () => {
  const st = createState(BOARD);
  run(st, 'item.add', HUMAN, { queue: true, item: { kind: 'task', title: 'Loose task' } }, 1);
  const e = makeEvent(st, 'block.queue', HUMAN, { item: 'T1' }, 2);
  const text = describeEvent(st, e);
  assert.doesNotMatch(text, /undefined/);
  assert.match(text, /queued T1/);
});

test('audit: board-ops split disambiguates duplicate auto-generated part names', () => {
  const board = {
    name: 'Split Test',
    districts: [{ id: 'core', name: 'Core' }],
    blocks: [{ id: 'engine', name: 'Engine', district: 'core', paths: ['src/engine/**'] }],
  };
  const st = createState(board);
  const plan = planBoardOp(board, {
    op: 'split',
    block: 'engine',
    into: [
      { name: 'Part', paths: ['src/engine/a/**'] },
      { name: 'Part', paths: ['src/engine/b/**'] },
    ],
  }, { state: st });
  const ids = plan.board.blocks.map((b) => b.id);
  assert.deepEqual(ids, ['engine-part', 'engine-part-2']);
});

test('audit: suggestionPlan keeps assignee when block is held by another agent, and undo reverts it', () => {
  const st = createState(BOARD);
  run(st, 'agent.join', 'a1', { agent: { id: 'a1', name: 'Heron' } }, 1);
  run(st, 'agent.join', 'a2', { agent: { id: 'a2', name: 'Basalt' } }, 1);
  run(st, 'block.reserve', 'a1', { agent: 'a1', block: 'engine' }, 2);
  run(st, 'item.add', HUMAN, { item: { kind: 'task', title: 'Engine task', block: 'engine' } }, 3);
  run(st, 'item.add', 'a2', { item: { kind: 'suggestion', title: 'assign', plan: [{ agent: 'a2', item: 'T1' }] } }, 4);

  const evs = autoApplyEvents(st, 'S1', 5000);
  assert.ok(evs);
  for (const { type, ...payload } of evs) run(st, type, HUMAN, payload, 5000);

  assert.equal(st.items.T1.assignee, 'a2');
  assert.equal(st.items.T1.history.at(-1)?.note, 'from S1');

  // Second suggestion cannot overwrite it.
  run(st, 'item.add', 'a1', { item: { kind: 'suggestion', title: 'steal', plan: [{ agent: 'a1', item: 'T1' }] } }, 6000);
  const evs2 = autoApplyEvents(st, 'S2', 6000);
  assert.match(evs2.at(-1).text, /another suggestion moved it first/);

  // Undo reverts assignee and notifies a2.
  const note = st.notes.at(-1);
  for (const { type, ...payload } of undoApplyEvents(st, note)) run(st, type, HUMAN, payload, 7000);
  assert.equal(st.items.T1.assignee, null);
  assert.match(st.agents.a2.inbox.at(-1).text, /undid S1: drop T1/);
});

test('audit: unsafe numeric item IDs do not overflow nextId', () => {
  const st = createState(BOARD);
  run(st, 'item.add', HUMAN, { item: { id: 'T9007199254740992', kind: 'task', title: 'huge' } }, 1);
  run(st, 'item.add', HUMAN, { item: { id: 'T1000000000000000000000', kind: 'task', title: 'sci' } }, 2);
  const e = run(st, 'item.add', HUMAN, { item: { kind: 'task', title: 'normal' } }, 3);
  assert.equal(e.item.id, 'T1');
});

test('audit: changedFiles rejects option-injection --since ref', () => {
  assert.throws(() => changedFiles(ROOT, { since: '--output=/tmp/evil' }), /Invalid git ref/);
});

test('audit: parse() does not consume -- separator as VALUE_FLAGS / -n values', () => {
  const r1 = parse(['run', '--agent', '--', 'codex', '--model', 'opus']);
  assert.equal(r1.flags.agent, true);
  assert.deepEqual(r1.pos, ['codex', '--model', 'opus']);

  const r2 = parse(['log', '-n', '--', 'extra']);
  assert.equal(r2.flags.n, true);
  assert.deepEqual(r2.pos, ['extra']);

  // Dash-prefixed free text still works.
  const r4 = parse(['bug', 'Title', '--detail', '- item one', '--note', '-1']);
  assert.equal(r4.flags.detail, '- item one');
  assert.equal(r4.flags.note, '-1');
});

test('audit: qb task --help matches qb bug|task and invalid qb hooks exits 3', () => {
  const help = spawnSync(process.execPath, [CLI, 'task', '--help'], { encoding: 'utf8' });
  assert.equal(help.status, 0);
  assert.match(help.stdout, /qb bug\|task/);
  assert.ok(help.stdout.trim().split('\n').length <= 3);

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-audit-hooks-'));
  try {
    fs.mkdirSync(path.join(dir, '.queuebox'), { recursive: true });
    fs.writeFileSync(path.join(dir, '.queuebox', 'board.json'), JSON.stringify(BOARD));
    const res = spawnSync(process.execPath, [CLI, 'hooks', 'bogus'], { cwd: dir, encoding: 'utf8' });
    assert.equal(res.status, 3);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('audit: hooks/install.js uninstall does not create missing file and preserves shared matcher hooks', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-audit-inst-'));
  const file = path.join(dir, '.claude', 'settings.local.json');
  try {
    installHooks(dir, 'uninstall');
    assert.equal(fs.existsSync(file), false, 'uninstall on missing file must not create settings.local.json');

    // Shared matcher with user hook + QueueBox hook.
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({
      hooks: {
        PreToolUse: [
          {
            matcher: 'Edit|Write',
            hooks: [
              { type: 'command', command: 'echo user-hook' },
              { type: 'command', command: 'node /opt/QueueBox/hooks/claude-code.js' },
            ],
          },
        ],
      },
    }));
    installHooks(dir, 'uninstall');
    const after = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(after.hooks.PreToolUse.length, 1);
    assert.deepEqual(after.hooks.PreToolUse[0].hooks, [{ type: 'command', command: 'echo user-hook' }]);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('audit: markdown-checklist flushes parent item on indented sub-checklist', () => {
  const md = [
    '## Section',
    '- [ ] Parent item',
    '  - [x] Done subtask',
    '    continuation under subtask',
    '- [ ] Next item',
  ].join('\n');
  const items = importChecklist(md, { file: 'TODO.md' }, BOARD);
  assert.equal(items.length, 2);
  assert.equal(items[0].title, 'Parent item');
  assert.equal(items[1].title, 'Next item');
});

test('audit: ptyrun.py handles closed stdin cleanly without spinning', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-audit-pty-'));
  const sock = path.join(dir, 'test.sock');
  try {
    const child = spawn('python3', [PTYRUN, sock, 'sh', '-c', 'echo ok; sleep 0.1'], {
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    child.stdin.end();
    const out = [];
    child.stdout.on('data', (d) => out.push(d));
    const code = await new Promise((resolve) => child.on('exit', resolve));
    assert.equal(code, 0);
    assert.match(Buffer.concat(out).toString('utf8'), /ok/);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
