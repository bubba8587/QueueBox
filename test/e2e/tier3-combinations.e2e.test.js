// Tier 3 E2E: Cross-feature pairwise combinations across CLI, hooks, server, SSE, worktrees, and daemon.

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  createTempRepo,
  addWorktree,
  git,
  getFreePort,
  runCli,
  runHook,
  startServer,
  rawHttpRequest,
  openSse,
  waitFor,
} from './helpers.js';
import { reduce, undoApplyEvents } from '../../core/model.js';
import { stopServer } from '../../core/daemon.js';

describe('Tier 3 — Cross-Feature Pairwise Combinations', () => {
  test('1. Reserve + Hook PreToolUse guard + Release', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());

    // Agent A reserves auth via CLI
    const res = await runCli(['reserve', 'auth', '--for', 'refactor login', '--as', 'alice'], { cwd: repo.dir });
    assert.equal(res.status, 0, res.stderr);

    // Agent B's PreToolUse hook is denied editing inside auth
    const denied = await runHook(
      {
        hook_event_name: 'PreToolUse',
        session_id: 'bob-session',
        cwd: repo.dir,
        tool_name: 'Edit',
        tool_input: { file_path: path.join(repo.dir, 'src/auth/login.js') },
      },
      { cwd: repo.dir, env: { QUEUEBOX_AGENT: 'bob' } },
    );
    assert.equal(denied.status, 0);
    assert.equal(denied.json?.hookSpecificOutput?.permissionDecision, 'deny');
    assert.match(denied.json?.hookSpecificOutput?.permissionDecisionReason || '', /Auth/i);

    // Agent A releases auth
    const rel = await runCli(['release', 'auth', '--landed', '--as', 'alice'], { cwd: repo.dir });
    assert.equal(rel.status, 0, rel.stderr);

    // Agent B's PreToolUse hook now allows editing and auto-reserves auth
    const allowed = await runHook(
      {
        hook_event_name: 'PreToolUse',
        session_id: 'bob-session',
        cwd: repo.dir,
        tool_name: 'Edit',
        tool_input: { file_path: path.join(repo.dir, 'src/auth/login.js') },
      },
      { cwd: repo.dir, env: { QUEUEBOX_AGENT: 'bob' } },
    );
    assert.equal(allowed.status, 0, allowed.stderr);
    assert.equal(allowed.stdout.trim(), '', 'edit should be allowed after release (empty stdout)');
    assert.equal(allowed.json, null, 'edit should be allowed after release');

    const show = await runCli(['show', 'auth', '--json'], { cwd: repo.dir });
    assert.equal(show.json.state.holder, 'bob');
  });

  test('2. Queue (block.queue) + item.update + qb next (ARCH-05 / ARCH-06)', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());
    const srv = await startServer(repo.boardDir);
    t.after(() => srv.close());

    assert.equal((await runCli(['join', '--as', 'alice'], { cwd: repo.dir })).status, 0);
    assert.equal((await runCli(['join', '--as', 'bob'], { cwd: repo.dir })).status, 0);

    // Create task in auth and mark it doing + assigned to alice
    const t1 = await runCli(['task', 'Fix JWT clock skew', '--block', 'auth', '--json'], { cwd: repo.dir });
    assert.equal(t1.status, 0, t1.stderr);
    const id1 = t1.json.id;

    const take = await runCli(['item', id1, 'doing', '--take', '--as', 'alice'], { cwd: repo.dir });
    assert.equal(take.status, 0, take.stderr);

    // Re-queueing the assigned `doing` item via block.queue must clear assignee and reset status to open (ARCH-05)
    const rq = await runCli(['queue', id1], { cwd: repo.dir });
    assert.equal(rq.status, 0, rq.stderr);

    const show1 = await runCli(['show', 'auth', '--json'], { cwd: repo.dir });
    const item1 = show1.json.items.find((i) => i.id === id1);
    assert.ok(item1, 'item1 should exist in auth');
    assert.equal(item1.status, 'open', `re-queued doing item should reset to open (ARCH-05), got ${item1.status}`);
    assert.equal(item1.assignee ?? null, null, `re-queued item should clear assignee (ARCH-05), got ${item1.assignee}`);

    // Unsetting item.block = null while queued must clean up the old block's queue entry (ARCH-06)
    const unsetRes = await rawHttpRequest(srv.port, {
      method: 'POST',
      path: '/api/commit',
      headers: { 'content-type': 'application/json', 'x-queuebox': '1' },
      body: { events: [{ type: 'item.update', by: 'human', item: id1, block: null }] },
    });
    assert.equal(unsetRes.status, 200, unsetRes.body);

    const showAfterUnset = await runCli(['show', 'auth', '--json'], { cwd: repo.dir });
    assert.equal(showAfterUnset.json.state.queued, null, 'unsetting item.block = null must clean up old block queue entry (ARCH-06)');

    // Queue a fresh task in api and claim via `qb next --any`
    const t2 = await runCli(['task', 'Add pagination', '--block', 'api', '--json'], { cwd: repo.dir });
    assert.equal(t2.status, 0, t2.stderr);
    assert.equal((await runCli(['queue', t2.json.id], { cwd: repo.dir })).status, 0);

    const next = await runCli(['next', '--any', '--as', 'bob', '--json'], { cwd: repo.dir });
    assert.equal(next.status, 0, next.stderr);
    assert.equal(next.json.block, 'api');
    assert.deepEqual(next.json.items, [t2.json.id]);
  });

  test('3. Suggestion + Auto-Apply + Undo', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());
    const srv = await startServer(repo.boardDir);
    t.after(() => srv.close());

    assert.equal((await runCli(['join', '--as', 'alice', '--name', 'Alice'], { cwd: repo.dir })).status, 0);
    assert.equal((await runCli(['join', '--as', 'bob', '--name', 'Bob'], { cwd: repo.dir })).status, 0);

    // Enable autoApply on the board
    const settingsRes = await rawHttpRequest(srv.port, {
      method: 'POST',
      path: '/api/board',
      headers: { 'content-type': 'application/json', 'x-queuebox': '1' },
      body: { op: 'settings', autoApply: true },
    });
    assert.equal(settingsRes.status, 200, settingsRes.body);

    const task = await runCli(['task', 'Rotate signing keys', '--block', 'auth', '--json'], { cwd: repo.dir });
    assert.equal(task.status, 0, task.stderr);

    const sug = await runCli(['suggest', `bob:${task.json.id}`, '--note', 'Bob is free', '--as', 'alice', '--json'], { cwd: repo.dir });
    assert.equal(sug.status, 0, sug.stderr);

    // Wait for server's autoApply loop (runs every 2s) to apply the suggestion
    const appliedNote = await waitFor(async () => {
      const evRes = await rawHttpRequest(srv.port, { path: '/api/events' });
      return evRes.json.find((e) => e.type === 'note' && e.applied?.suggestion === sug.json.id);
    }, 6000, 150);
    assert.ok(appliedNote, 'autoApply should commit an applied note');

    // Verify bob now holds auth and is assigned the task
    const bRes = await rawHttpRequest(srv.port, { path: '/api/board' });
    const eRes1 = await rawHttpRequest(srv.port, { path: '/api/events' });
    const st1 = reduce(bRes.json, eRes1.json);
    assert.equal(st1.blocks.auth.holder, 'bob');
    assert.equal(st1.items[task.json.id].assignee, 'bob');
    assert.equal(st1.items[sug.json.id].status, 'done');

    // Undo the auto-apply via POST /api/commit
    const undoEvs = undoApplyEvents(st1, appliedNote);
    assert.ok(undoEvs.length > 0, 'undoApplyEvents should produce undo events');
    const undoRes = await rawHttpRequest(srv.port, {
      method: 'POST',
      path: '/api/commit',
      headers: { 'content-type': 'application/json', 'x-queuebox': '1' },
      body: { events: undoEvs.map((e) => ({ ...e, by: 'human' })) },
    });
    assert.equal(undoRes.status, 200, undoRes.body);

    const eRes2 = await rawHttpRequest(srv.port, { path: '/api/events' });
    const st2 = reduce(bRes.json, eRes2.json);
    assert.equal(st2.blocks.auth.holder, null, 'undo should release block');
    assert.equal(st2.items[task.json.id].assignee, null, 'undo should clear assignee');
    assert.equal(st2.items[sug.json.id].status, 'open', 'undo should reopen suggestion');
  });

  test('4. Multi-worktree + Merge queue + Conflict forecast', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());

    const wtA = addWorktree(repo, 'wt-a', 'feat-a');
    const wtB = addWorktree(repo, 'wt-b', 'feat-b');

    // Overlapping edit to src/auth/login.js in both worktrees
    fs.writeFileSync(path.join(wtA, 'src/auth/login.js'), 'export function login(u) { return u === "alice"; }\n');
    git(['add', 'src/auth/login.js'], wtA);
    git(['commit', '-m', 'alice login change'], wtA);

    fs.writeFileSync(path.join(wtB, 'src/auth/login.js'), 'export function login(u) { return u === "bob"; }\n');
    fs.appendFileSync(path.join(wtB, 'src/api/routes.js'), '// bob route\n');
    git(['add', '-A'], wtB);
    git(['commit', '-m', 'bob conflicting login + api change'], wtB);

    const readyA = await runCli(['ready', 'alice ready', '--as', 'alice'], { cwd: wtA });
    assert.equal(readyA.status, 0, readyA.stderr);
    const readyB = await runCli(['ready', 'bob ready', '--as', 'bob'], { cwd: wtB });
    assert.equal(readyB.status, 0, readyB.stderr);

    const srv = await startServer(repo.boardDir, { worktreeMs: 1000 });
    t.after(() => srv.close());

    const snap = await waitFor(async () => {
      const r = await rawHttpRequest(srv.port, { path: '/api/worktrees' });
      return r.json?.list?.length >= 3 ? r.json : null;
    }, 6000, 150);

    const infoA = snap.list.find((w) => w.name === 'wt-a');
    const infoB = snap.list.find((w) => w.name === 'wt-b');
    assert.ok(infoA && infoA.ahead === 1, 'wt-a ahead by 1');
    assert.ok(infoB && infoB.ahead === 1, 'wt-b ahead by 1');
    assert.ok(infoA.add > 0 || infoA.del > 0, 'wt-a reports diff stats');

    // Verify /api/worktrees reports the overlapping conflict between wt-a and wt-b on src/auth/login.js
    assert.ok(Array.isArray(snap.clashes), '/api/worktrees should include clashes array');
    const clash = snap.clashes.find(
      (c) => ((c.a === 'wt-a' && c.b === 'wt-b') || (c.a === 'wt-b' && c.b === 'wt-a')) && c.files?.includes('src/auth/login.js'),
    );
    assert.ok(
      clash,
      `expected /api/worktrees clashes to report conflict between wt-a and wt-b on src/auth/login.js, got: ${JSON.stringify(snap.clashes)}`,
    );

    const mergeJson = await runCli(['merge', '--json'], { cwd: repo.dir });
    assert.equal(mergeJson.status, 0, mergeJson.stderr);
    assert.equal(mergeJson.json.length, 2);
    assert.equal(
      mergeJson.json[1].level,
      'danger',
      `expected wt-b merge forecast level to be danger, got: ${JSON.stringify(mergeJson.json[1])}`,
    );
    const conflictCheck = (mergeJson.json[1].checks || []).find(
      (ch) => ch.level === 'danger' && ch.with === 'wt-a' && Array.isArray(ch.files) && ch.files.includes('src/auth/login.js'),
    );
    assert.ok(
      conflictCheck,
      `expected mergeJson[1].checks to report conflict with wt-a on src/auth/login.js, got: ${JSON.stringify(mergeJson.json[1].checks)}`,
    );

    const mergeText = await runCli(['merge'], { cwd: repo.dir });
    assert.equal(mergeText.status, 0, mergeText.stderr);
    assert.match(mergeText.stdout, /git merge/);
  });

  test('5. Live SSE stream + CLI commit + Board reshape', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());
    const srv = await startServer(repo.boardDir);
    t.after(() => srv.close());

    const sse = openSse(srv.url);
    t.after(() => sse.close());
    await sse.waitForEvent('hello');

    // Commit via CLI -> SSE should push `events`
    const res = await runCli(['reserve', 'auth', '--for', 'sse test', '--as', 'alice'], { cwd: repo.dir });
    assert.equal(res.status, 0, res.stderr);

    const evFrame = await sse.waitForEvent('events', (evs) =>
      Array.isArray(evs) && evs.some((e) => e.type === 'block.reserve' && e.block === 'auth'),
    );
    assert.ok(evFrame);

    // Reshape board via HTTP -> SSE should push `board`
    const reshape = await rawHttpRequest(srv.port, {
      method: 'POST',
      path: '/api/board',
      headers: { 'content-type': 'application/json', 'x-queuebox': '1' },
      body: { op: 'rename', id: 'api', name: 'HTTP API' },
    });
    assert.equal(reshape.status, 200, reshape.body);

    const boardFrame = await sse.waitForEvent('board', (b) => b.blocks?.some((x) => x.id === 'api' && x.name === 'HTTP API'));
    assert.ok(boardFrame);
  });

  test('6. Daemon with QUEUEBOX_TOKEN + Remote CLI --url (SR-11 / SR-18)', async (t) => {
    const repo = createTempRepo();
    t.after(async () => {
      await stopServer(repo.boardDir).catch(() => {});
      repo.cleanup();
    });

    const token = 'daemon-e2e-token-999';
    const port = await getFreePort();

    const up1 = await runCli(['up', '--no-open', '--no-hooks', '--port', String(port)], {
      cwd: repo.dir,
      env: { QUEUEBOX_TOKEN: token },
    });
    assert.equal(up1.status, 0, up1.stderr);
    const info1 = JSON.parse(fs.readFileSync(path.join(repo.boardDir, 'live', 'server.json'), 'utf8'));
    assert.ok(info1.pid, 'daemon pid recorded');

    // Second `qb up` with the same token must reuse the existing daemon (no duplicate spawn!)
    const up2 = await runCli(['up', '--no-open', '--no-hooks', '--port', String(port)], {
      cwd: repo.dir,
      env: { QUEUEBOX_TOKEN: token },
    });
    assert.equal(up2.status, 0, up2.stderr);
    assert.match(up2.stdout, /already running/i, `expected second qb up with token to reuse running daemon (SR-11), got:\n${up2.stdout}`);

    const info2 = JSON.parse(fs.readFileSync(path.join(repo.boardDir, 'live', 'server.json'), 'utf8'));
    assert.equal(info2.pid, info1.pid, 'daemon PID must remain unchanged');

    // Remote CLI reads board and commits an event over HTTP with --url and QUEUEBOX_TOKEN
    const remoteBlocks = await runCli([`--url=http://127.0.0.1:${port}`, 'blocks', '--json'], {
      cwd: repo.dir,
      env: { QUEUEBOX_TOKEN: token },
    });
    assert.equal(remoteBlocks.status, 0, remoteBlocks.stderr);
    assert.ok(Array.isArray(remoteBlocks.json) && remoteBlocks.json.length === 4);

    const remoteNote = await runCli([`--url=http://127.0.0.1:${port}`, 'note', 'hello from remote cli', '--as', 'remote-agent'], {
      cwd: repo.dir,
      env: { QUEUEBOX_TOKEN: token },
    });
    assert.equal(remoteNote.status, 0, remoteNote.stderr);

    const log = await runCli(['log', '-n', '5'], { cwd: repo.dir });
    assert.match(log.stdout, /hello from remote cli/);

    const down = await runCli(['down'], { cwd: repo.dir, env: { QUEUEBOX_TOKEN: token } });
    assert.equal(down.status, 0, down.stderr);
  });
});
