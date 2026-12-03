// Tier 4 E2E: Realistic multi-agent end-to-end workloads, snapshots, and stress-scale latency.

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  createTempRepo,
  addWorktree,
  git,
  runCli,
  runHook,
  startServer,
  rawHttpRequest,
  openSse,
  waitFor,
} from './helpers.js';
import { reduce, makeEvent, HUMAN } from '../../core/model.js';
import { openStore } from '../../core/store.js';

describe('Tier 4 — Realistic Multi-Agent Workloads & Scale', () => {
  test('1. Multi-agent sprint across linked worktrees with live server, SSE, hooks, and merge landing', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());

    const wtAlice = addWorktree(repo, 'wt-alice', 'feat-alice');
    const wtBob = addWorktree(repo, 'wt-bob', 'feat-bob');

    const srv = await startServer(repo.boardDir, { worktreeMs: 800 });
    t.after(() => srv.close());

    const sse = openSse(srv.url);
    t.after(() => sse.close());
    await sse.waitForEvent('hello');

    // Alice joins in wt-alice, reserves auth, files task + asks question
    assert.equal((await runCli(['join', '--as', 'alice', '--name', 'Alice', '--task', 'Auth hardening'], { cwd: wtAlice })).status, 0);
    assert.equal((await runCli(['reserve', 'auth', '--for', 'Auth hardening', '--as', 'alice'], { cwd: wtAlice })).status, 0);
    const qRes = await runCli(['ask', 'Use RS256 or EdDSA?', '--block', 'auth', '--as', 'alice', '--json'], { cwd: wtAlice });
    assert.equal(qRes.status, 0, qRes.stderr);

    // Bob joins in wt-bob, reserves api
    assert.equal((await runCli(['join', '--as', 'bob', '--name', 'Bob', '--task', 'API pagination'], { cwd: wtBob })).status, 0);
    assert.equal((await runCli(['reserve', 'api', '--for', 'API pagination', '--as', 'bob'], { cwd: wtBob })).status, 0);

    // Hook guard prevents Bob from editing Alice's reserved auth block
    const bobBlocked = await runHook(
      {
        hook_event_name: 'PreToolUse',
        session_id: 'bob-sess',
        cwd: wtBob,
        tool_name: 'Edit',
        tool_input: { file_path: path.join(wtBob, 'src/auth/login.js') },
      },
      { cwd: wtBob, env: { QUEUEBOX_AGENT: 'bob' } },
    );
    assert.equal(bobBlocked.status, 0, bobBlocked.stderr);
    assert.equal(bobBlocked.json?.hookSpecificOutput?.permissionDecision, 'deny');

    // Bob edits his own api block (allowed)
    const bobAllowed = await runHook(
      {
        hook_event_name: 'PreToolUse',
        session_id: 'bob-sess',
        cwd: wtBob,
        tool_name: 'Edit',
        tool_input: { file_path: path.join(wtBob, 'src/api/routes.js') },
      },
      { cwd: wtBob, env: { QUEUEBOX_AGENT: 'bob' } },
    );
    assert.equal(bobAllowed.status, 0, bobAllowed.stderr);
    assert.equal(bobAllowed.stdout.trim(), '', 'Bob editing his own api block should be allowed (empty stdout)');
    assert.equal(bobAllowed.json, null, 'Bob editing his own api block should be allowed');

    // Human answers Alice's question -> delivered to Alice's inbox
    assert.equal((await runCli(['item', qRes.json.id, 'done', '--answer', 'Use EdDSA'], { cwd: repo.dir })).status, 0);
    const aliceInbox = await runCli(['inbox', '--as', 'alice', '--json'], { cwd: wtAlice });
    assert.equal(aliceInbox.status, 0);
    assert.ok(aliceInbox.json.some((m) => m.text.includes('Use EdDSA')), 'Alice should receive answer in inbox');

    // Human queues a UI task; Carol (idle in main repo) claims it via `qb next`
    assert.equal((await runCli(['join', '--as', 'carol', '--name', 'Carol'], { cwd: repo.dir })).status, 0);
    const uiTask = await runCli(['task', 'Polish dark theme', '--block', 'ui', '--json'], { cwd: repo.dir });
    assert.equal(uiTask.status, 0);
    assert.equal((await runCli(['queue', uiTask.json.id], { cwd: repo.dir })).status, 0);

    const carolNext = await runCli(['next', '--as', 'carol', '--json'], { cwd: repo.dir });
    assert.equal(carolNext.status, 0, carolNext.stderr);
    assert.equal(carolNext.json.block, 'ui');
    assert.deepEqual(carolNext.json.items, [uiTask.json.id]);

    // Alice & Bob commit in their worktrees, release blocks, and mark ready
    fs.appendFileSync(path.join(wtAlice, 'src/auth/login.js'), 'export const alg = "EdDSA";\n');
    git(['add', 'src/auth/login.js'], wtAlice);
    git(['commit', '-m', 'use EdDSA in auth'], wtAlice);
    assert.equal((await runCli(['release', 'auth', '--landed', '--as', 'alice'], { cwd: wtAlice })).status, 0);
    assert.equal((await runCli(['ready', 'EdDSA ready', '--as', 'alice'], { cwd: wtAlice })).status, 0);

    fs.appendFileSync(path.join(wtBob, 'src/api/routes.js'), 'export const pageSize = 50;\n');
    git(['add', 'src/api/routes.js'], wtBob);
    git(['commit', '-m', 'add pagination'], wtBob);
    assert.equal((await runCli(['release', 'api', '--landed', '--as', 'bob'], { cwd: wtBob })).status, 0);
    assert.equal((await runCli(['ready', 'pagination ready', '--as', 'bob'], { cwd: wtBob })).status, 0);

    // Verify merge queue order: wt-alice first, wt-bob second
    const mergeQueue = await runCli(['merge', '--json'], { cwd: repo.dir });
    assert.equal(mergeQueue.status, 0, mergeQueue.stderr);
    assert.deepEqual(mergeQueue.json.map((r) => r.entry.worktree), ['wt-alice', 'wt-bob']);

    // Land Alice's branch into main -> live server poller automatically commits merge.landed
    git(['merge', '--no-ff', 'feat-alice', '-m', 'Merge feat-alice'], repo.dir);
    const landedFrame = await sse.waitForEvent(
      'events',
      (evs) => Array.isArray(evs) && evs.some((e) => e.type === 'merge.landed' && e.worktree === 'wt-alice'),
      6000,
    );
    assert.ok(landedFrame, 'server should detect and stream merge.landed for wt-alice');
  });

  test('2. Standalone snapshot generation & verification (qb snapshot)', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());

    assert.equal((await runCli(['join', '--as', 'alice', '--name', 'Alice'], { cwd: repo.dir })).status, 0);
    assert.equal((await runCli(['reserve', 'auth', '--for', 'snapshot test', '--as', 'alice'], { cwd: repo.dir })).status, 0);
    assert.equal((await runCli(['task', 'Document snapshot format', '--block', 'docs', '--as', 'alice'], { cwd: repo.dir })).status, 0);
    assert.equal((await runCli(['note', 'Ready to archive', '--as', 'alice'], { cwd: repo.dir })).status, 0);

    const snapDir = path.join(repo.base, 'my-snapshot');
    const snap = await runCli(['snapshot', '--out', snapDir, '--json'], { cwd: repo.dir });
    assert.equal(snap.status, 0, snap.stderr);
    assert.equal(snap.json.dir, snapDir);
    assert.ok(snap.json.events >= 4, `expected >= 4 events in snapshot, got ${snap.json.events}`);

    for (const rel of ['index.html', 'board.json', 'events.json', 'ui/app.js', 'core/model.js', 'core/glob.js', 'core/merges.js']) {
      assert.ok(fs.existsSync(path.join(snapDir, rel)), `snapshot missing ${rel}`);
    }

    const boardJson = JSON.parse(fs.readFileSync(path.join(snapDir, 'board.json'), 'utf8'));
    const eventsJson = JSON.parse(fs.readFileSync(path.join(snapDir, 'events.json'), 'utf8'));
    assert.equal(boardJson.name, 'E2E Test Board');
    assert.equal(eventsJson.length, snap.json.events);

    const html = fs.readFileSync(path.join(snapDir, 'index.html'), 'utf8');
    assert.match(html, /<title>E2E Test Board QueueBox<\/title>/);
    assert.match(html, /^<!doctype html>/i, 'snapshot index.html should start with HTML5 doctype');
  });

  test('3. Stress-scale event log folding & HTTP server responsiveness (500+ items, 2000+ events)', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());

    const store = openStore(repo.boardDir, { cwd: repo.dir });
    const baseTs = Date.now() - 60_000;
    const blocks = ['auth', 'api', 'ui', 'docs'];

    // Generate 500 items + 1500 touch/note/update events in batches (total > 2000 events)
    const tGen0 = performance.now();
    const joinEvs = [];
    let st = store.state();
    for (let a = 0; a < 5; a++) {
      joinEvs.push(makeEvent(st, 'agent.join', `worker-${a}`, { agent: { id: `worker-${a}`, name: `Worker ${a}` } }, baseTs + a));
    }
    st = store.commit(joinEvs, baseTs + 10).state;

    const ITEM_COUNT = 500;
    const itemBatch = [];
    for (let i = 0; i < ITEM_COUNT; i++) {
      const id = `T${i + 1}`;
      itemBatch.push(makeEvent(st, 'item.add', HUMAN, {
        item: { id, kind: 'task', title: `Stress task ${i + 1}`, block: blocks[i % blocks.length] },
      }, baseTs + 100 + i));
    }
    st = store.commit(itemBatch, baseTs + 100 + ITEM_COUNT).state;

    const activityBatch = [];
    for (let i = 0; i < 1500; i++) {
      const agent = `worker-${i % 5}`;
      if (i % 3 === 0) {
        activityBatch.push(makeEvent(st, 'touch', agent, { files: [`src/auth/file-${i % 20}.js`], op: 'edit' }, baseTs + 1000 + i));
      } else if (i % 3 === 1) {
        activityBatch.push(makeEvent(st, 'item.update', HUMAN, { item: `T${(i % ITEM_COUNT) + 1}`, note: `update ${i}` }, baseTs + 1000 + i));
      } else {
        activityBatch.push(makeEvent(st, 'note', agent, { text: `progress tick ${i}` }, baseTs + 1000 + i));
      }
    }
    store.commit(activityBatch, baseTs + 3000);
    const genMs = performance.now() - tGen0;
    assert.ok(genMs < 10_000, `stress log generation took too long: ${genMs.toFixed(0)}ms`);

    // Fold entire log from scratch and verify latency < 5s & exact counts
    const allEvents = store.readEvents();
    assert.equal(allEvents.length, 5 + ITEM_COUNT + 1500, 'zero lost events');

    const tFold0 = performance.now();
    const folded = reduce(store.board(), allEvents);
    const foldMs = performance.now() - tFold0;
    assert.ok(foldMs < 5000, `folding ${allEvents.length} events took ${foldMs.toFixed(0)}ms (limit: 5000ms)`);
    assert.equal(Object.keys(folded.items).length, ITEM_COUNT);

    // Serve over HTTP and verify responsive API latency
    const srv = await startServer(repo.boardDir);
    t.after(() => srv.close());

    const tHttp0 = performance.now();
    const [bRes, eRes] = await Promise.all([
      rawHttpRequest(srv.port, { path: '/api/board' }),
      rawHttpRequest(srv.port, { path: '/api/events' }),
    ]);
    const httpMs = performance.now() - tHttp0;
    assert.equal(bRes.status, 200);
    assert.equal(eRes.status, 200);
    assert.equal(eRes.json.length, allEvents.length);
    assert.ok(httpMs < 5000, `HTTP board+events fetch took ${httpMs.toFixed(0)}ms (limit: 5000ms)`);
  });

  test('4. A worktree change of more than 1000 files reaches the board in full (B7)', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());
    const wt = addWorktree(repo, 'codemod');
    const srv = await startServer(repo.boardDir, { worktreeMs: 300 });
    t.after(() => srv.close());
    // The server counts what changes after its first look at a worktree, so the codemod runs once it watches.
    await new Promise((r) => setTimeout(r, 1500));
    fs.mkdirSync(path.join(wt, 'src', 'api', 'gen'), { recursive: true });
    for (let i = 0; i < 1200; i++) fs.writeFileSync(path.join(wt, 'src', 'api', 'gen', `f${i}.js`), `export const n = ${i};\n`);
    const logged = () => {
      const log = path.join(repo.boardDir, 'live', 'events.jsonl');
      if (!fs.existsSync(log)) return 0;
      return fs.readFileSync(log, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l))
        .filter((e) => e.type === 'touch' && e.src === 'git').reduce((n, e) => n + e.files.length, 0);
    };
    await waitFor(() => logged() >= 1200, 15_000, 200);
    assert.equal(logged(), 1200, 'every git-seen edit is logged, across several events');
  });

});
