import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import {
  HUMAN,
  createState,
  apply,
  makeEvent,
  checkEvent,
  describeEvent,
  presence,
  isIdleFree,
  itemCounts,
  contextFor,
  openQuestions,
  blockedItems,
  queueEntries,
  alerts,
} from '../core/model.js';
import {
  expandBraces,
  globToRegExp,
  compileIndex,
  blockForPath,
  MAX_BRACE_EXPANSIONS,
  MAX_BRACE_DEPTH,
  MAX_BRACE_GROUPS,
} from '../core/glob.js';
import { planBoardOp, validateBoard } from '../core/board-ops.js';
import { resolveBoard } from '../core/resolve.js';

const BOARD = {
  name: 'test-m1',
  districts: [{ id: 'core', name: 'Core' }],
  blocks: [
    { id: 'engine', name: 'Engine', district: 'core', paths: ['src/engine/**'] },
    { id: 'ui', name: 'UI', district: 'core', paths: ['src/ui/**'] },
  ],
};

function run(st, type, by, payload, ts = 1000) {
  const e = makeEvent(st, type, by, payload, ts);
  const bad = checkEvent(st, e, ts);
  assert.equal(bad, null, `expected valid event for ${type}, got: ${bad}`);
  apply(st, e);
  return e;
}

// -----------------------------------------------------------------------------
// ARCH-08: O(1) Item ID Generation

test('ARCH-08: nextId tracks per-prefix high-water counters, never reuses deleted IDs, and advances on custom IDs', () => {
  const st = createState(BOARD);
  const t1 = run(st, 'item.add', HUMAN, { item: { kind: 'task', title: 'first', block: 'engine' } }, 1);
  assert.equal(t1.item.id, 'T1');
  const b1 = run(st, 'item.add', HUMAN, { item: { kind: 'bug', title: 'bug1', block: 'engine' } }, 2);
  assert.equal(b1.item.id, 'B1');
  const q1 = run(st, 'item.add', HUMAN, { item: { kind: 'question', title: 'q1', block: 'engine' } }, 3);
  assert.equal(q1.item.id, 'Q1');

  // Delete T1 -> next task must be T2, never T1.
  run(st, 'item.delete', HUMAN, { item: 'T1' }, 4);
  const t2 = run(st, 'item.add', HUMAN, { item: { kind: 'task', title: 'second', block: 'engine' } }, 5);
  assert.equal(t2.item.id, 'T2');

  // Custom high ID advances counter for both standard and hyphenated prefixes.
  run(st, 'item.add', HUMAN, { item: { id: 'T50', kind: 'task', title: 'jump', block: 'engine' } }, 6);
  assert.equal(st.nextId.T, 50);
  const t51 = run(st, 'item.add', HUMAN, { item: { kind: 'task', title: 'after jump', block: 'engine' } }, 7);
  assert.equal(t51.item.id, 'T51');

  run(st, 'item.add', HUMAN, { item: { id: 'T-42', kind: 'task', title: 'hyphenated', block: 'engine' } }, 8);
  assert.equal(st.nextId['T-'], 42);

  // Fallback on a manually constructed state without nextId.
  const plain = { items: { T3: {}, T10: {} }, deleted: ['T12'] };
  const ev = makeEvent(plain, 'item.add', HUMAN, { item: { kind: 'task', title: 'fallback' } }, 9);
  assert.equal(ev.item.id, 'T13');
});

test('ARCH-08: O(1) item ID generation handles 5,000 items rapidly', () => {
  const st = createState(BOARD);
  const start = performance.now();
  for (let i = 0; i < 5000; i++) {
    const e = makeEvent(st, 'item.add', HUMAN, { item: { kind: 'task', title: `task ${i}`, block: 'engine' } }, 1000 + i);
    apply(st, e);
  }
  const elapsed = performance.now() - start;
  assert.equal(st.nextId.T, 5000);
  assert.equal(Object.keys(st.items).length, 5000);
  assert.ok(elapsed < 1000, `5000 item.add took ${elapsed.toFixed(1)}ms, expected < 1000ms`);
});

// -----------------------------------------------------------------------------
// ARCH-10: Secondary Indexes & Selectors

test('ARCH-10: secondary indexes stay in sync across item lifecycle and power selectors accurately', () => {
  const st = createState(BOARD);
  run(st, 'agent.join', 'a1', { agent: { id: 'a1', name: 'Heron' } }, 100);
  run(st, 'agent.join', 'a2', { agent: { id: 'a2', name: 'Basalt' } }, 100);

  // Add items across blocks and kinds.
  run(st, 'item.add', HUMAN, { item: { kind: 'task', title: 't1', block: 'engine', assignee: 'a1' } }, 101);
  run(st, 'item.add', HUMAN, { item: { kind: 'bug', title: 'b1', block: 'engine', assignee: 'a1', status: 'blocked' } }, 102);
  run(st, 'item.add', 'a1', { item: { kind: 'question', title: 'q1?', block: 'ui' } }, 103);

  assert.equal(st.itemsByBlock.get('engine').size, 2);
  assert.equal(st.itemsByBlock.get('ui').size, 1);
  assert.equal(st.itemsByAssignee.get('a1').size, 2);
  assert.equal(openQuestions(st, 'a1').length, 1);
  assert.equal(blockedItems(st, 'a1').length, 1);
  assert.equal(presence(st, 'a1', 200), 'waiting');
  assert.equal(isIdleFree(st, 'a1', 200), false);
  assert.equal(isIdleFree(st, 'a2', 200), true);
  assert.deepEqual(itemCounts(st, 'engine'), { bug: 1, task: 1, decision: 0, question: 0, note: 0, open: 2, doing: 0, done: 0 });
  assert.equal(contextFor(st, 'a1', 'ui', 200).items, 1);
  assert.ok(alerts(st, 200).some((al) => al.kind === 'question' && al.item === 'Q1'));

  // Answer question -> openQuestions drops to 0, presence falls through to blocked (since B1 is blocked and nothing is doing).
  run(st, 'item.update', HUMAN, { item: 'Q1', answer: 'yes' }, 104);
  assert.equal(openQuestions(st, 'a1').length, 0);
  assert.equal(st.openQuestionsByAgent.has('a1'), false);
  // Set a1 to review so presence evaluates blockedItems.
  run(st, 'agent.status', 'a1', { status: 'review' }, 105);
  assert.equal(presence(st, 'a1', 200), 'blocked');

  // Move T1 to doing -> presence is no longer 'blocked' (has doing item).
  run(st, 'item.update', 'a1', { item: 'T1', status: 'doing' }, 106);
  assert.equal(presence(st, 'a1', 200), 'review');
  assert.equal(itemCounts(st, 'engine').doing, 1);

  // Move T1 to another block, then to null, and change assignee to a2 then null.
  run(st, 'item.update', HUMAN, { item: 'T1', block: 'ui', assignee: 'a2' }, 107);
  assert.equal(st.itemsByBlock.get('engine').has('T1'), false);
  assert.equal(st.itemsByBlock.get('ui').has('T1'), true);
  assert.equal(st.itemsByAssignee.get('a1').has('T1'), false);
  assert.equal(st.itemsByAssignee.get('a2').has('T1'), true);
  assert.equal(isIdleFree(st, 'a2', 200), false);

  run(st, 'item.update', HUMAN, { item: 'T1', block: null, assignee: null }, 108);
  assert.equal(st.itemsByBlock.get('ui').has('T1'), false);
  assert.equal(st.itemsByAssignee.has('a2'), false);
  assert.equal(isIdleFree(st, 'a2', 200), true);

  // Delete B1 -> removed from all indexes.
  run(st, 'item.delete', HUMAN, { item: 'B1' }, 109);
  assert.equal(st.itemsByBlock.has('engine'), false);
  assert.equal(st.itemsByAssignee.has('a1'), false);
  assert.equal(st.blockedItemsByAgent.has('a1'), false);
  assert.equal(blockedItems(st, 'a1').length, 0);
  assert.equal(itemCounts(st, 'engine').open, 0);

  // Fallback safety when selectors receive a plain object without index Maps.
  const plain = {
    board: BOARD,
    blocks: st.blocks,
    agents: st.agents,
    items: {
      Q9: { id: 'Q9', kind: 'question', status: 'open', by: 'a1', block: 'ui', title: 'hi', createdAt: 1, history: [] },
      B9: { id: 'B9', kind: 'bug', status: 'blocked', assignee: 'a1', block: 'ui', title: 'err', createdAt: 2, history: [] },
    },
    trespass: [],
  };
  assert.equal(openQuestions(plain, 'a1').length, 1);
  assert.equal(blockedItems(plain, 'a1').length, 1);
  assert.equal(itemCounts(plain, 'ui').open, 2);
  assert.equal(contextFor(plain, 'a1', 'ui', 200).items, 1);
});

// -----------------------------------------------------------------------------
// ARCH-05 & ARCH-06: Queue State Integrity

test('ARCH-05: queueing an item with a block keeps its assignee and status, indexes it and logs history', () => {
  // Queuing alone keeps whose an item is (an applied suggestion queues an item for its agent behind the block's
  // holder); handing it back to the team is an item.update first (qb queue <item> sends both).
  const st = createState(BOARD);
  run(st, 'agent.join', 'a1', { agent: { id: 'a1', name: 'Heron' } }, 10);
  run(st, 'item.add', HUMAN, { item: { kind: 'task', title: 'work', block: 'engine', assignee: 'a1', status: 'doing' } }, 11);
  run(st, 'item.add', HUMAN, { item: { kind: 'bug', title: 'stuck', block: 'engine', assignee: 'a1', status: 'blocked' } }, 12);

  run(st, 'block.queue', HUMAN, { block: 'engine', item: 'T1' }, 13);
  assert.equal(st.items.T1.assignee, 'a1');
  assert.equal(st.items.T1.status, 'doing');
  assert.ok(st.items.T1.queued);
  assert.equal(st.items.T1.history.at(-1).note, 'queued');
  assert.equal(st.itemsByAssignee.get('a1').has('T1'), true);

  run(st, 'item.update', HUMAN, { item: 'B1', assignee: null, status: 'open' }, 14);
  run(st, 'block.queue', HUMAN, { block: 'engine', item: 'B1' }, 15);
  assert.equal(st.items.B1.assignee, null);
  assert.equal(st.items.B1.status, 'open');
  assert.equal(blockedItems(st, 'a1').length, 0);
  assert.deepEqual(st.blocks.engine.queued.items, ['T1', 'B1']);
});

test('ARCH-06: unsetting block to null on a queued item clears it.queued and removes dangling block queue entry', () => {
  const st = createState(BOARD);
  run(st, 'item.add', HUMAN, { item: { kind: 'task', title: 'queued task', block: 'engine' } }, 10);
  run(st, 'block.queue', HUMAN, { block: 'engine', item: 'T1' }, 11);
  assert.ok(st.items.T1.queued);
  assert.deepEqual(st.blocks.engine.queued.items, ['T1']);
  assert.equal(queueEntries(st).length, 1);

  run(st, 'item.update', HUMAN, { item: 'T1', block: null }, 12);
  assert.equal(st.items.T1.block, null);
  assert.equal(st.items.T1.queued, null);
  assert.equal(st.blocks.engine.queued, null);
  assert.equal(queueEntries(st).length, 0);
});

// -----------------------------------------------------------------------------
// ARCH-19 / SR-04: Glob DoS / ReDoS Protection

test('ARCH-19 / SR-04: expandBraces enforces expansion count and nesting depth caps', () => {
  // Normal expansion still works.
  assert.deepEqual(expandBraces('src/{a,b}/*.{js,ts}'), ['src/a/*.js', 'src/a/*.ts', 'src/b/*.js', 'src/b/*.ts']);
  // Depth at limit works.
  assert.doesNotThrow(() => expandBraces('{{{{{a,b}}}}}'));
  // Depth over limit throws.
  assert.throws(() => expandBraces('{'.repeat(MAX_BRACE_DEPTH + 1) + 'a,b' + '}'.repeat(MAX_BRACE_DEPTH + 1)), /maximum depth/i);
  // Combinatorial brace bomb throws immediately without OOM.
  const start = performance.now();
  assert.throws(() => expandBraces('{a,b}'.repeat(20)), /exceeds maximum/i);
  assert.ok(performance.now() - start < 100);
  // Single group exceeding expansion cap throws.
  const bigGroup = '{' + Array.from({ length: MAX_BRACE_EXPANSIONS + 1 }, (_, i) => `x${i}`).join(',') + '}';
  assert.throws(() => expandBraces(bigGroup), /exceeds maximum/i);

  // board-ops refuses brace bombs cleanly with code: 'invalid'.
  assert.throws(
    () => validateBoard({ districts: [{ id: 'd', name: 'D' }], blocks: [{ id: 'b', name: 'B', district: 'd', paths: ['{a,b}'.repeat(20)] }] }),
    (err) => err && err.code === 'invalid' && /exceeds maximum/i.test(err.message),
  );
  assert.throws(
    () => planBoardOp(BOARD, { op: 'split', block: 'engine', into: [{ name: 'A', paths: ['{a,b}'.repeat(20)] }, { name: 'B', paths: ['src/engine/b/**'] }] }),
    (err) => err && err.code === 'invalid',
  );
});

test('ARCH-19 / SR-04: globToRegExp collapses wildcards and prevents ReDoS backtracking', () => {
  // Consecutive ** and * collapse cleanly and still match properly.
  const collapsed = globToRegExp('src/**/**/**/****/*.js');
  assert.ok(collapsed instanceof RegExp);
  assert.equal(collapsed.test('src/a/b/c/foo.js'), true);
  assert.equal(collapsed.test('src/foo.ts'), false);

  // Adversarial multi-** pattern on long non-matching path finishes in milliseconds.
  const re1 = globToRegExp('**/a/**/b/**/c/**/d/**/e/x');
  const longPath = 'a/'.repeat(60) + 'y';
  const t0 = performance.now();
  assert.equal(re1.test(longPath), false);
  assert.equal(re1.test('x/a/1/b/2/c/3/d/4/e/x'), true);
  assert.ok(performance.now() - t0 < 100, 'multi-** glob took too long');

  // Adversarial multi-* pattern on long non-matching string finishes in milliseconds.
  const re2 = globToRegExp('*a*a*a*a*a*a*a*a*a*a*b');
  const t1 = performance.now();
  assert.equal(re2.test('a'.repeat(50) + 'c'), false);
  assert.equal(re2.test('a'.repeat(10) + 'b'), true);
  assert.equal(re2.test('dir/' + 'a'.repeat(10) + 'b'), true);
  assert.equal(re2.test('a/a/a/a/a/a/a/a/a/a/b'), false);
  assert.ok(performance.now() - t1 < 100, 'multi-* glob took too long');

  // compileIndex + blockForPath work as expected with complex globs.
  const idx = compileIndex([{ id: 'b1', paths: ['src/**/**/sub/*.js'] }]);
  assert.equal(blockForPath(idx, 'src/x/y/sub/app.js'), 'b1');
});

// -----------------------------------------------------------------------------
// SR-09 / SR-10 / SR-17 / ARCH-24: Validation, describeEvent & Resolver Containment

test('SR-09 / SR-10 / SR-17: checkShape validates assignee, commit, branch, string types, and size bounds', () => {
  const st = createState(BOARD);
  run(st, 'agent.join', 'a1', { agent: { id: 'a1', name: 'Heron' } }, 10);
  run(st, 'item.add', HUMAN, { item: { kind: 'task', title: 'base', block: 'engine' } }, 11);

  // Assignee validation on item.add and item.update.
  for (const bad of ['__proto__', 'constructor', '../evil', 'has space', 123]) {
    const addEv = makeEvent(st, 'item.add', HUMAN, { item: { kind: 'task', title: 'x', assignee: bad } }, 12);
    assert.ok(checkEvent(st, addEv, 12), `item.add should reject assignee ${String(bad)}`);
    const updEv = makeEvent(st, 'item.update', HUMAN, { item: 'T1', assignee: bad }, 12);
    assert.ok(checkEvent(st, updEv, 12), `item.update should reject assignee ${String(bad)}`);
  }
  // assignee: null is valid (unassigns).
  assert.equal(checkEvent(st, makeEvent(st, 'item.update', HUMAN, { item: 'T1', assignee: null }, 12), 12), null);

  // Commit validation (hex SHA).
  for (const bad of ['--flag', '-a', 'not-hex', 'ghij', 'ab', 'a'.repeat(65), 'abc; id']) {
    const e = makeEvent(st, 'merge.ready', 'a1', { worktree: 'wt1', commit: bad, ahead: 1 }, 12);
    assert.ok(checkEvent(st, e, 12), `should reject commit ${bad}`);
  }
  assert.equal(checkEvent(st, makeEvent(st, 'merge.ready', 'a1', { worktree: 'wt1', commit: 'deadbeef1234', ahead: 1 }, 12), 12), null);

  // Branch validation (git's refname rules; shell punctuation is quoted where the branch meets a shell, B12).
  for (const bad of ['-evil', '--upload-pack=x', 'main; rm -rf /', 'a..b', 'foo.lock', 'a b', 'a'.repeat(256)]) {
    const e = makeEvent(st, 'merge.ready', 'a1', { worktree: 'wt1', branch: bad, commit: 'deadbeef', ahead: 1 }, 12);
    assert.ok(checkEvent(st, e, 12), `should reject branch ${bad}`);
  }
  assert.equal(checkEvent(st, makeEvent(st, 'merge.ready', 'a1', { worktree: 'wt1', branch: 'feat/safe-branch_1.2', commit: 'deadbeef', ahead: 1 }, 12), 12), null);

  // Non-string text fields on item.update and item.add.
  assert.ok(checkEvent(st, makeEvent(st, 'item.update', HUMAN, { item: 'T1', title: 42 }, 12), 12));
  assert.ok(checkEvent(st, makeEvent(st, 'item.update', HUMAN, { item: 'T1', detail: { x: 1 } }, 12), 12));
  assert.ok(checkEvent(st, makeEvent(st, 'item.update', HUMAN, { item: 'T1', answer: ['a'] }, 12), 12));
  assert.ok(checkEvent(st, makeEvent(st, 'item.add', HUMAN, { item: { kind: 'task', title: 99 } }, 12), 12));
  assert.ok(checkEvent(st, makeEvent(st, 'item.add', HUMAN, { item: { kind: 'task', title: 'ok', detail: 123 } }, 12), 12));

  // Size bounds on text fields and arrays.
  assert.ok(checkEvent(st, makeEvent(st, 'item.add', HUMAN, { item: { kind: 'task', title: 'x'.repeat(1001) } }, 12), 12));
  assert.ok(checkEvent(st, makeEvent(st, 'item.update', HUMAN, { item: 'T1', detail: 'x'.repeat(32769) }, 12), 12));
  assert.ok(checkEvent(st, makeEvent(st, 'note', HUMAN, { text: 'x'.repeat(32769) }, 12), 12));
  assert.ok(checkEvent(st, makeEvent(st, 'touch', 'a1', { files: Array.from({ length: 1001 }, (_, i) => `f${i}.js`) }, 12), 12));
  assert.ok(checkEvent(st, makeEvent(st, 'msg.read', 'a1', { ids: Array.from({ length: 1001 }, (_, i) => `e${i}`) }, 12), 12));
});

test('ARCH-24: describeEvent formats item.delete clearly', () => {
  const st = createState(BOARD);
  run(st, 'agent.join', 'a1', { agent: { id: 'a1', name: 'Heron' } }, 10);
  assert.equal(describeEvent(st, { type: 'item.delete', by: 'a1', item: 'T7', ts: 11 }), 'Heron deleted T7');
  assert.equal(describeEvent(st, { type: 'item.delete', by: HUMAN, item: 'B2', ts: 12 }), 'You deleted B2');
});

test('SR-17: core/resolve.js enforces store.root containment and blocks traversal and escaping symlinks', () => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-m1-resolve-'));
  try {
    const repo = path.join(base, 'repo');
    const outside = path.join(base, 'secret.md');
    fs.mkdirSync(repo, { recursive: true });
    fs.writeFileSync(outside, '- [ ] Secret leaked task\n');
    fs.writeFileSync(path.join(repo, 'TODO.md'), '- [ ] Legit repo task\n');
    fs.symlinkSync(outside, path.join(repo, 'escape-link.md'));

    const fakeStore = {
      root: repo,
      readConfig: () => ({
        name: 'resolve-test',
        blocks: [{ id: 'app', name: 'App', paths: ['src/**'] }],
        sources: [
          { type: 'markdown-checklist', file: 'TODO.md' },
          { type: 'markdown-checklist', file: '../secret.md' },
          { type: 'markdown-checklist', file: 'escape-link.md' },
        ],
      }),
    };

    const board = resolveBoard(fakeStore, { items: true, files: false });
    assert.equal(board.items.length, 1);
    assert.equal(board.items[0].title, 'Legit repo task');
  } finally {
    fs.rmSync(base, { recursive: true, force: true });
  }
});

// -----------------------------------------------------------------------------
// Iteration 2 Regression Tests

test('ARCH-10: item.add overwriting existing item ID cleans up stale secondary indexes and queued block state', () => {
  const board = {
    name: 'overwrite-test',
    blocks: [
      { id: 'auth', name: 'Auth', paths: ['src/auth/**'] },
      { id: 'api', name: 'API', paths: ['src/api/**'] },
    ],
    items: [
      { id: 'T1', kind: 'task', title: 'init', block: 'auth', assignee: 'a1', status: 'blocked' },
    ],
  };
  const st = createState(board);
  assert.equal(st.itemsByBlock.get('auth').has('T1'), true);
  assert.equal(st.itemsByAssignee.get('a1').has('T1'), true);
  assert.equal(st.blockedItemsByAgent.get('a1').has('T1'), true);

  apply(st, {
    id: 'e1',
    ts: 1000,
    by: HUMAN,
    type: 'item.add',
    item: { id: 'T1', kind: 'task', title: 'overwritten', block: 'api', assignee: 'a2', status: 'open' },
  });

  assert.equal(st.itemsByBlock.has('auth'), false);
  assert.equal(st.itemsByBlock.get('api').has('T1'), true);
  assert.equal(st.itemsByAssignee.has('a1'), false);
  assert.equal(st.itemsByAssignee.get('a2').has('T1'), true);
  assert.equal(st.blockedItemsByAgent.has('a1'), false);

  // Also verify overwriting a queued item syncs the old block's queued summary.
  apply(st, { id: 'e2', ts: 1001, by: HUMAN, type: 'block.queue', block: 'api', item: 'T1' });
  assert.deepEqual(st.blocks.api.queued.items, ['T1']);
  apply(st, {
    id: 'e3',
    ts: 1002,
    by: HUMAN,
    type: 'item.add',
    item: { id: 'T1', kind: 'task', title: 'replaced-again', block: 'auth', status: 'open' },
  });
  assert.equal(st.blocks.api.queued, null);
  assert.equal(st.itemsByBlock.has('api'), false);
  assert.equal(st.itemsByBlock.get('auth').has('T1'), true);
});

test('ARCH-10: board.change remapping a queued item updates block.queued on both source and destination blocks', () => {
  const st = createState({
    name: 'remap-test',
    blocks: [
      { id: 'auth', name: 'Auth', paths: ['src/auth/**'] },
      { id: 'api', name: 'API', paths: ['src/api/**'] },
    ],
  });
  apply(st, { id: 'e1', ts: 1000, by: HUMAN, type: 'item.add', item: { id: 'T1', kind: 'task', title: 'Move me', block: 'auth' } });
  apply(st, { id: 'e2', ts: 1001, by: HUMAN, type: 'block.queue', block: 'auth', item: 'T1' });
  assert.deepEqual(st.blocks.auth.queued.items, ['T1']);
  assert.equal(st.blocks.api.queued, null);

  apply(st, { id: 'e3', ts: 1002, by: HUMAN, type: 'board.change', change: { op: 'merge' }, remap: { auth: 'api' } });
  assert.equal(st.items.T1.block, 'api');
  assert.equal(st.blocks.auth.queued, null);
  assert.deepEqual(st.blocks.api.queued.items, ['T1']);
});

test('ARCH-06 / ARCH-10: answering a queued question via item.update clears it.queued and block.queued', () => {
  const st = createState(BOARD);
  run(st, 'agent.join', 'a1', { agent: { id: 'a1', name: 'Heron' } }, 1000);
  run(st, 'item.add', 'a1', { item: { id: 'Q1', kind: 'question', title: 'Why?', block: 'engine' } }, 1001);
  run(st, 'block.queue', HUMAN, { block: 'engine', item: 'Q1' }, 1002);
  assert.ok(st.items.Q1.queued);
  assert.deepEqual(st.blocks.engine.queued.items, ['Q1']);

  run(st, 'item.update', HUMAN, { item: 'Q1', answer: 'Because.' }, 1003);
  assert.equal(st.items.Q1.status, 'done');
  assert.equal(st.items.Q1.queued, null);
  assert.equal(st.blocks.engine.queued, null);
  assert.equal(queueEntries(st).length, 0);
});

test('SR-09 / SR-10: checkShape rejects item.delete with invalid item IDs including __proto__', () => {
  const plain = { items: {} };
  assert.ok(checkEvent(plain, { type: 'item.delete', ts: 1000, by: HUMAN, item: '__proto__' }, 1000));
  assert.ok(checkEvent(plain, { type: 'item.delete', ts: 1000, by: HUMAN, item: 'constructor' }, 1000));
  assert.ok(checkEvent(plain, { type: 'item.delete', ts: 1000, by: HUMAN, item: '../evil' }, 1000));
});

test('SR-09: validBranch rejects @, foo.lock/bar, a/.b, and .hidden', () => {
  const st = createState(BOARD);
  run(st, 'agent.join', 'a1', { agent: { id: 'a1', name: 'Heron' } }, 10);
  for (const bad of ['@', 'foo.lock/bar', 'a/.b', '.hidden']) {
    const e = makeEvent(st, 'merge.ready', 'a1', { worktree: 'wt1', branch: bad, commit: 'deadbeef', ahead: 1 }, 12);
    assert.ok(checkEvent(st, e, 12), `should reject branch ${bad}`);
  }
});

test('ARCH-19 / SR-04: expandBraces rejects flat brace chains immediately without RangeError', () => {
  assert.equal(MAX_BRACE_GROUPS, 64);
  const t0 = performance.now();
  assert.throws(
    () => expandBraces('{a}'.repeat(10000)),
    (err) => err instanceof Error && !(err instanceof RangeError) && /brace groups exceed maximum/i.test(err.message),
  );
  const elapsed = performance.now() - t0;
  assert.ok(elapsed < 10, `expandBraces flat chain took ${elapsed.toFixed(2)}ms, expected < 10ms`);
});

test('ARCH-19 / SR-04: 2-wildcard glob x/a*a*b uses DP matcher and completes rapidly on 5KB non-matching input', () => {
  const re = globToRegExp('x/a*a*b');
  const input = 'x/' + 'a'.repeat(5000) + 'c';
  const t0 = performance.now();
  assert.equal(re.test(input), false);
  const elapsed = performance.now() - t0;
  assert.equal(re.test('x/' + 'a'.repeat(5000) + 'b'), true);
  assert.ok(elapsed < 20, `2-wildcard glob took ${elapsed.toFixed(2)}ms, expected < 20ms`);
});


test('a board.json pattern past the brace limits claims nothing instead of breaking every fold (B11)', () => {
  const blocks = [
    { id: 'big', name: 'Big', district: 'core', paths: ['{a,b,c,d}{a,b,c,d}{a,b,c,d}{a,b,c,d}{a,b,c,d}/**'] },
    { id: 'engine', name: 'Engine', district: 'core', paths: ['src/engine/**'] },
  ];
  const idx = compileIndex(blocks);
  assert.equal(blockForPath(idx, 'src/engine/pass.ts'), 'engine');
  assert.equal(blockForPath(idx, 'aaaaa/x.ts'), null);
  const st = createState({ ...BOARD, blocks });
  run(st, 'touch', 'a1', { files: ['src/engine/pass.ts'], op: 'edit' }, 10);
  assert.equal(st.blocks.engine.touches.length, 1);
});

test('merge.ready takes any branch name git takes, shell punctuation included (B12)', () => {
  const st = createState(BOARD);
  run(st, 'agent.join', 'a1', { agent: { id: 'a1', name: 'Heron' } }, 10);
  for (const branch of ["fix/it's-(done)!", 'a&b;c$d', 'feat/x|y']) {
    assert.equal(checkEvent(st, makeEvent(st, 'merge.ready', 'a1', { worktree: 'wt1', branch, commit: 'deadbeef', ahead: 1 }, 12), 12), null, branch);
  }
  for (const branch of ['has space', 'a..b', 'x~1', 'y^2', 'q:r', 'w*']) {
    assert.match(checkEvent(st, makeEvent(st, 'merge.ready', 'a1', { worktree: 'wt1', branch, commit: 'deadbeef', ahead: 1 }, 12), 12) || '', /refname/, branch);
  }
});
