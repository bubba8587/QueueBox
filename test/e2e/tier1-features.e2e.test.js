// Tier 1 E2E: Isolated happy-path feature coverage across all 11 QueueBox feature areas.

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  REPO_ROOT,
  createTempRepo,
  getFreePort,
  runCli,
  runHook,
  startServer,
  rawHttpRequest,
  openSse,
  waitFor,
} from './helpers.js';
import { stopServer } from '../../core/daemon.js';

describe('Tier 1 — Isolated Feature Coverage', () => {
  test('1. Board initialization & discovery (init, blocks, show, which, doctor)', async (t) => {
    const repo = createTempRepo({ init: 'none', board: null });
    t.after(() => repo.cleanup());

    const init = await runCli(['init', '--name', 'Demo App'], { cwd: repo.dir });
    assert.equal(init.status, 0, init.stderr);
    assert.ok(fs.existsSync(path.join(repo.boardDir, 'board.json')), 'board.json created');

    const blocks = await runCli(['blocks', '--json'], { cwd: repo.dir });
    assert.equal(blocks.status, 0, blocks.stderr);
    assert.ok(Array.isArray(blocks.json) && blocks.json.length > 0, 'blocks --json returns non-empty array');

    const firstBlock = blocks.json[0].id;
    const show = await runCli(['show', firstBlock, '--json'], { cwd: repo.dir });
    assert.equal(show.status, 0, show.stderr);
    assert.equal(show.json.block.id, firstBlock);

    const which = await runCli(['which', 'src/auth/login.js', '--json'], { cwd: repo.dir });
    assert.equal(which.status, 0, which.stderr);
    assert.equal(which.json[0].path, 'src/auth/login.js');
    assert.ok(which.json[0].block, 'file mapped to a block');

    const doctor = await runCli(['doctor', '--json'], { cwd: repo.dir });
    assert.ok(doctor.json && typeof doctor.json.files === 'number', 'doctor --json returns file count');
  });

  test('2. Glob ownership specificity (most specific pattern wins)', async (t) => {
    const board = {
      schema: 1,
      name: 'Glob Specificity',
      base: 'main',
      districts: [{ id: 'core', name: 'Core' }],
      blocks: [
        { id: 'all-src', name: 'All Src', district: 'core', paths: ['src/**'] },
        { id: 'auth-dir', name: 'Auth Dir', district: 'core', paths: ['src/auth/**'] },
        { id: 'login-exact', name: 'Login File', district: 'core', paths: ['src/auth/login.js'] },
      ],
    };
    const repo = createTempRepo({ board });
    t.after(() => repo.cleanup());

    const res = await runCli(['which', 'src/auth/login.js', 'src/auth/tokens.js', 'src/api/routes.js', '--json'], { cwd: repo.dir });
    assert.equal(res.status, 0, res.stderr);
    assert.deepEqual(
      res.json.map((r) => [r.path, r.block]),
      [
        ['src/auth/login.js', 'login-exact'],
        ['src/auth/tokens.js', 'auth-dir'],
        ['src/api/routes.js', 'all-src'],
      ],
    );
  });

  test('3. Reservations, guards, freeze/unfreeze, check, and agents', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());

    const r1 = await runCli(['reserve', 'auth', '--for', 'add OAuth', '--as', 'alice', '--json'], { cwd: repo.dir });
    assert.equal(r1.status, 0, r1.stderr);
    assert.deepEqual(r1.json.reserved, ['auth']);

    // Second agent cannot reserve the same block while held
    const r2 = await runCli(['reserve', 'auth', '--as', 'bob'], { cwd: repo.dir });
    assert.notEqual(r2.status, 0, 'bob should be refused reserving auth held by alice');

    const agents = await runCli(['agents', '--json'], { cwd: repo.dir });
    assert.equal(agents.status, 0, agents.stderr);
    assert.ok(agents.json.some((a) => a.id === 'alice' && a.held.includes('auth')));

    // Modify file in auth (held by alice) -> check passes for alice, fails for bob
    fs.appendFileSync(path.join(repo.dir, 'src/auth/login.js'), '// touched\n');
    const checkAlice = await runCli(['check', '--as', 'alice', '--json'], { cwd: repo.dir });
    assert.equal(checkAlice.status, 0, checkAlice.stderr);
    assert.equal(checkAlice.json.ok, true);

    const checkBob = await runCli(['check', '--as', 'bob', '--json'], { cwd: repo.dir });
    assert.equal(checkBob.status, 1);
    assert.equal(checkBob.json.ok, false);

    // Release and verify freeze/unfreeze
    const rel = await runCli(['release', 'auth', '--landed', '--as', 'alice', '--json'], { cwd: repo.dir });
    assert.equal(rel.status, 0, rel.stderr);
    assert.deepEqual(rel.json.released, ['auth']);

    const frz = await runCli(['freeze', 'auth', 'release freeze'], { cwd: repo.dir });
    assert.equal(frz.status, 0, frz.stderr);

    const rFrozen = await runCli(['reserve', 'auth', '--as', 'bob'], { cwd: repo.dir });
    assert.notEqual(rFrozen.status, 0, 'cannot reserve frozen block');

    const unfrz = await runCli(['unfreeze', 'auth'], { cwd: repo.dir });
    assert.equal(unfrz.status, 0, unfrz.stderr);

    const rAfter = await runCli(['reserve', 'auth', '--as', 'bob', '--json'], { cwd: repo.dir });
    assert.equal(rAfter.status, 0, rAfter.stderr);
    assert.deepEqual(rAfter.json.reserved, ['auth']);
  });

  test('4. Work items, questions, notes, suggestions, and item updates', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());

    assert.equal((await runCli(['join', '--as', 'alice', '--name', 'Alice'], { cwd: repo.dir })).status, 0);
    assert.equal((await runCli(['join', '--as', 'bob', '--name', 'Bob'], { cwd: repo.dir })).status, 0);

    const task = await runCli(['task', 'Add PKCE flow', '--block', 'auth', '--as', 'alice', '--json'], { cwd: repo.dir });
    assert.equal(task.status, 0, task.stderr);
    assert.equal(task.json.kind, 'task');
    assert.equal(task.json.block, 'auth');

    const bug = await runCli(['bug', 'Token expiry off-by-one', '--block', 'auth', '--as', 'alice', '--json'], { cwd: repo.dir });
    assert.equal(bug.status, 0, bug.stderr);
    assert.equal(bug.json.kind, 'bug');

    const ask = await runCli(['ask', 'Should refresh tokens rotate?', '--block', 'auth', '--as', 'alice', '--json'], { cwd: repo.dir });
    assert.equal(ask.status, 0, ask.stderr);
    assert.equal(ask.json.kind, 'question');

    const note = await runCli(['note', 'Auth review scheduled', '--block', 'auth', '--as', 'alice'], { cwd: repo.dir });
    assert.equal(note.status, 0, note.stderr);

    const sug = await runCli(['suggest', `bob:${task.json.id},${bug.json.id}`, '--note', 'Bob knows auth', '--as', 'alice', '--json'], { cwd: repo.dir });
    assert.equal(sug.status, 0, sug.stderr);
    assert.equal(sug.json.kind, 'suggestion');
    assert.equal(sug.json.plan.length, 2);

    // Answer the question as human and mark task done
    const ans = await runCli(['item', ask.json.id, 'done', '--answer', 'Yes, rotate on every use'], { cwd: repo.dir });
    assert.equal(ans.status, 0, ans.stderr);

    const done = await runCli(['item', task.json.id, 'done', '--note', 'landed in PR', '--as', 'alice'], { cwd: repo.dir });
    assert.equal(done.status, 0, done.stderr);

    const show = await runCli(['show', 'auth', '--json'], { cwd: repo.dir });
    assert.equal(show.status, 0, show.stderr);
    assert.ok(show.json.items.some((i) => i.id === bug.json.id), 'bug still open in auth');
    assert.ok(!show.json.items.some((i) => i.id === task.json.id), 'completed task no longer in open items');
  });

  test('5. Queue, unqueue, next, and blockless Up next items', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());

    assert.equal((await runCli(['join', '--as', 'alice'], { cwd: repo.dir })).status, 0);

    // Queue a whole block, then unqueue it
    const qBlock = await runCli(['queue', 'api', 'add rate limits'], { cwd: repo.dir });
    assert.equal(qBlock.status, 0, qBlock.stderr);
    const qList1 = await runCli(['queue', '--json'], { cwd: repo.dir });
    assert.equal(qList1.status, 0, qList1.stderr);
    assert.equal(qList1.json.length, 1);
    assert.equal(qList1.json[0].block, 'api');

    const unq = await runCli(['unqueue', 'api'], { cwd: repo.dir });
    assert.equal(unq.status, 0, unq.stderr);
    const qList2 = await runCli(['queue', '--json'], { cwd: repo.dir });
    assert.equal(qList2.json.length, 0);

    // Blockless "Up next" item: file without block, queue it, take via `qb next`
    const freeTask = await runCli(['task', 'Triage flaky CI', '--json'], { cwd: repo.dir });
    assert.equal(freeTask.status, 0, freeTask.stderr);
    assert.equal(freeTask.json.block, null);

    const qItem = await runCli(['queue', freeTask.json.id], { cwd: repo.dir });
    assert.equal(qItem.status, 0, qItem.stderr);

    const next = await runCli(['next', '--as', 'alice', '--json'], { cwd: repo.dir });
    assert.equal(next.status, 0, next.stderr);
    assert.deepEqual(next.json.items, [freeTask.json.id]);
    assert.equal(next.json.block, null);
  });

  test('6. Messaging, inbox, and log', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());

    assert.equal((await runCli(['join', '--as', 'alice', '--name', 'Alice'], { cwd: repo.dir })).status, 0);
    const msg = await runCli(['msg', 'alice', 'Please prioritize auth'], { cwd: repo.dir });
    assert.equal(msg.status, 0, msg.stderr);

    const peek = await runCli(['inbox', '--peek', '--as', 'alice', '--json'], { cwd: repo.dir });
    assert.equal(peek.status, 0, peek.stderr);
    assert.equal(peek.json.length, 1);
    assert.equal(peek.json[0].text, 'Please prioritize auth');

    // Reading without --peek marks read
    const read = await runCli(['inbox', '--as', 'alice', '--json'], { cwd: repo.dir });
    assert.equal(read.status, 0, read.stderr);
    assert.equal(read.json.length, 1);

    const after = await runCli(['inbox', '--as', 'alice', '--json'], { cwd: repo.dir });
    assert.equal(after.status, 0, after.stderr);
    assert.equal(after.json.length, 0);

    const log = await runCli(['log', '-n', '10'], { cwd: repo.dir });
    assert.equal(log.status, 0, log.stderr);
    assert.match(log.stdout, /Please prioritize auth/);
  });

  test('7. CLI ergonomics (--help, -h, --version, -v, <cmd> --help, --json on default qb)', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());

    const helpLong = await runCli(['--help'], { cwd: repo.dir });
    assert.equal(helpLong.status, 0, `expected --help exit 0, got ${helpLong.status}: ${helpLong.stderr}`);
    assert.match(helpLong.stdout, /QueueBox/i);

    const helpShort = await runCli(['-h'], { cwd: repo.dir });
    assert.equal(helpShort.status, 0, `expected -h exit 0, got ${helpShort.status}: ${helpShort.stderr}`);
    assert.match(helpShort.stdout, /QueueBox/i);

    const verLong = await runCli(['--version'], { cwd: repo.dir });
    assert.equal(verLong.status, 0, `expected --version exit 0, got ${verLong.status}: ${verLong.stderr}`);
    assert.match(verLong.stdout, /queuebox\s+\d+\.\d+\.\d+/i);

    const verShort = await runCli(['-v'], { cwd: repo.dir });
    assert.equal(verShort.status, 0, `expected -v exit 0, got ${verShort.status}: ${verShort.stderr}`);
    assert.match(verShort.stdout, /queuebox\s+\d+\.\d+\.\d+/i);

    const subHelp = await runCli(['reserve', '--help'], { cwd: repo.dir });
    assert.equal(subHelp.status, 0, `expected reserve --help exit 0, got ${subHelp.status}: ${subHelp.stderr}`);
    assert.match(subHelp.stdout, /reserve/i);

    const boardJson = await runCli(['--json'], { cwd: repo.dir });
    assert.equal(boardJson.status, 0, boardJson.stderr);
    assert.equal(boardJson.json?.board, 'E2E Test Board', `expected board name from \`qb --json\`, got: ${boardJson.stdout.slice(0, 120)}`);
    assert.ok(Array.isArray(boardJson.json?.blocks) && boardJson.json.blocks.length === 4, 'expected 4 blocks in `qb --json` output');
  });

  test('8. HTTP & SSE server (board, events, worktrees, health, commit, board reshape, stream, static)', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());

    const srv = await startServer(repo.boardDir);
    t.after(() => srv.close());

    const sse = openSse(srv.url);
    t.after(() => sse.close());

    const hello = await sse.waitForEvent('hello');
    assert.equal(typeof hello.data.count, 'number');

    const bRes = await rawHttpRequest(srv.port, { path: '/api/board' });
    assert.equal(bRes.status, 200);
    assert.equal(bRes.json.name, 'E2E Test Board');

    const eRes = await rawHttpRequest(srv.port, { path: '/api/events' });
    assert.equal(eRes.status, 200);
    assert.ok(Array.isArray(eRes.json));

    const wRes = await rawHttpRequest(srv.port, { path: '/api/worktrees' });
    assert.equal(wRes.status, 200);
    assert.ok(Array.isArray(wRes.json.list));

    const hRes = await rawHttpRequest(srv.port, { path: '/api/health' });
    assert.equal(hRes.status, 200, `expected GET /api/health 200, got ${hRes.status}: ${hRes.body}`);
    assert.equal(hRes.json?.ok, true);

    const commitRes = await rawHttpRequest(srv.port, {
      method: 'POST',
      path: '/api/commit',
      headers: { 'content-type': 'application/json', 'x-queuebox': '1' },
      body: { events: [{ type: 'note', by: 'human', text: 'hello from api' }] },
    });
    assert.equal(commitRes.status, 200, commitRes.body);
    assert.equal(commitRes.json.accepted.length, 1);

    const evFrame = await sse.waitForEvent('events', (evs) => Array.isArray(evs) && evs.some((e) => e.text === 'hello from api'));
    assert.ok(evFrame);

    const reshapeRes = await rawHttpRequest(srv.port, {
      method: 'POST',
      path: '/api/board',
      headers: { 'content-type': 'application/json', 'x-queuebox': '1' },
      body: { op: 'rename', id: 'auth', name: 'Authentication' },
    });
    assert.equal(reshapeRes.status, 200, reshapeRes.body);
    assert.equal(reshapeRes.json.ok, true);

    const boardFrame = await sse.waitForEvent('board', (b) => b.blocks?.some((x) => x.id === 'auth' && x.name === 'Authentication'));
    assert.ok(boardFrame);

    // Static assets
    const rootHtml = await rawHttpRequest(srv.port, { path: '/' });
    assert.equal(rootHtml.status, 200);
    assert.match(rootHtml.headers['content-type'] || '', /text\/html/i);

    for (const modPath of ['/ui/app.js', '/core/model.js']) {
      const modRes = await rawHttpRequest(srv.port, { path: modPath });
      assert.equal(modRes.status, 200, `expected 200 for ${modPath}`);
      assert.match(modRes.headers['content-type'] || '', /(text|application)\/javascript/i);
    }
  });

  test('9. Claude Code hooks (SessionStart, PreToolUse, PostToolUse, Stop, SessionEnd, hooks install)', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());

    const install = await runCli(['hooks', 'install'], { cwd: repo.dir });
    assert.equal(install.status, 0, install.stderr);
    const settingsPath = path.join(repo.dir, '.claude', 'settings.local.json');
    assert.ok(fs.existsSync(settingsPath), 'settings.local.json written');

    const start = await runHook(
      { hook_event_name: 'SessionStart', session_id: 'sess-alpha-1', cwd: repo.dir },
      { cwd: repo.dir },
    );
    assert.equal(start.status, 0, start.stderr);
    assert.match(start.json?.hookSpecificOutput?.additionalContext || '', /QueueBox/);

    // PreToolUse on free block auto-reserves it and allows
    const preFree = await runHook(
      {
        hook_event_name: 'PreToolUse',
        session_id: 'sess-alpha-1',
        cwd: repo.dir,
        tool_name: 'Edit',
        tool_input: { file_path: path.join(repo.dir, 'src/auth/login.js') },
      },
      { cwd: repo.dir },
    );
    assert.equal(preFree.status, 0, preFree.stderr);
    assert.equal(preFree.stdout.trim(), '', 'free block edit allowed (empty stdout)');
    assert.equal(preFree.json, null, 'free block edit allowed (no deny decision)');

    // Second session trying to edit the same held block is denied
    const preHeld = await runHook(
      {
        hook_event_name: 'PreToolUse',
        session_id: 'sess-beta-2',
        cwd: repo.dir,
        tool_name: 'Edit',
        tool_input: { file_path: path.join(repo.dir, 'src/auth/tokens.js') },
      },
      { cwd: repo.dir },
    );
    assert.equal(preHeld.status, 0);
    assert.equal(preHeld.json?.hookSpecificOutput?.permissionDecision, 'deny');

    // Frozen block is denied even for the holder
    const frz = await runCli(['freeze', 'auth', 'freeze check'], { cwd: repo.dir });
    assert.equal(frz.status, 0, frz.stderr);
    const preFrozen = await runHook(
      {
        hook_event_name: 'PreToolUse',
        session_id: 'sess-alpha-1',
        cwd: repo.dir,
        tool_name: 'Edit',
        tool_input: { file_path: path.join(repo.dir, 'src/auth/login.js') },
      },
      { cwd: repo.dir },
    );
    assert.equal(preFrozen.status, 0, preFrozen.stderr);
    assert.equal(preFrozen.json?.hookSpecificOutput?.permissionDecision, 'deny');

    // PostToolUse records edit touch and delivers reservation note
    const post = await runHook(
      {
        hook_event_name: 'PostToolUse',
        session_id: 'sess-alpha-1',
        cwd: repo.dir,
        tool_name: 'Edit',
        tool_input: { file_path: path.join(repo.dir, 'src/auth/login.js'), old_string: 'a', new_string: 'b\nc' },
      },
      { cwd: repo.dir },
    );
    assert.equal(post.status, 0);
    assert.match(post.json?.hookSpecificOutput?.additionalContext || '', /reserved/i);

    const stop = await runHook({ hook_event_name: 'Stop', session_id: 'sess-alpha-1', cwd: repo.dir }, { cwd: repo.dir });
    assert.equal(stop.status, 0);

    const end = await runHook({ hook_event_name: 'SessionEnd', session_id: 'sess-alpha-1', cwd: repo.dir, reason: 'done' }, { cwd: repo.dir });
    assert.equal(end.status, 0);

    const agents = await runCli(['agents', '--json'], { cwd: repo.dir });
    assert.equal(agents.json.length, 0, 'agent left on SessionEnd');
  });

  test('10. Daemon (qb up/down sticky port) and PTY relay (qb run --agent)', async (t) => {
    const repo = createTempRepo();
    t.after(async () => {
      await stopServer(repo.boardDir).catch(() => {});
      repo.cleanup();
    });

    const port = await getFreePort();
    const up1 = await runCli(['up', '--no-open', '--no-hooks', '--port', String(port)], { cwd: repo.dir });
    assert.equal(up1.status, 0, up1.stderr);
    assert.match(up1.stdout, new RegExp(`127\\.0\\.0\\.1:${port}`));

    const down1 = await runCli(['down'], { cwd: repo.dir });
    assert.equal(down1.status, 0, down1.stderr);
    assert.match(down1.stdout, /stopped/i);

    // Second `qb up` without --port reuses sticky port
    const up2 = await runCli(['up', '--no-open', '--no-hooks'], { cwd: repo.dir });
    assert.equal(up2.status, 0, up2.stderr);
    assert.match(up2.stdout, new RegExp(`127\\.0\\.0\\.1:${port}`));

    const down2 = await runCli(['down'], { cwd: repo.dir });
    assert.equal(down2.status, 0, down2.stderr);

    // PTY relay: `qb run --agent <id> -- <cmd>` exits cleanly and commits agent.leave
    const runRes = await runCli(['run', '--agent', 'pty-worker', '--', process.execPath, '-e', 'console.log("pty-ok")'], { cwd: repo.dir });
    assert.equal(runRes.status, 0, `qb run failed (status=${runRes.status}): ${runRes.stderr}`);
    assert.match(runRes.stdout, /pty-ok/);

    const log = await runCli(['log', '-n', '10'], { cwd: repo.dir });
    assert.match(log.stdout, /left/i, 'agent.leave event committed after qb run exit');
  });

  test('11. UI static assets & HTML5 contract', async (t) => {
    const html = fs.readFileSync(path.join(REPO_ROOT, 'ui', 'index.html'), 'utf8');
    assert.match(html, /^<!doctype html>/i, 'ui/index.html must start with HTML5 doctype');
    assert.match(html, /<html\b[^>]*\blang="en"/i, 'ui/index.html must declare <html lang="en">');
    assert.match(html, /<meta\s+charset="utf-8"/i, 'ui/index.html must declare <meta charset="utf-8">');
    assert.match(html, /<meta\s+name="viewport"/i, 'ui/index.html must declare <meta name="viewport">');
    assert.match(html, /<script\s+src="ui\/theme-boot\.js"/i, 'ui/index.html must load external ui/theme-boot.js');
    assert.doesNotMatch(html, /<script(?:\s[^>]*)?>(?:(?!<\/script>)[\s\S])*?(?!<\/script>)\S(?:(?!<\/script>)[\s\S])*?<\/script>/i, 'ui/index.html must not contain inline <script> blocks');
    assert.ok(fs.existsSync(path.join(REPO_ROOT, 'ui', 'theme-boot.js')), 'ui/theme-boot.js must exist');
  });
});
