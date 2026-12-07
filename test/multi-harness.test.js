import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import {
  postToClaude,
  postToCodex,
  postToOpencode,
  postToAntigravity,
  readClaudeProcesses,
  readOpencodeService,
  harnessSessions,
  deliverWake,
  planWakes,
  wakePrompt,
} from '../core/launch.js';
import {
  codexAgentId,
  opencodeAgentId,
  antigravityAgentId,
  currentHarnessAddr,
  agentKind,
} from '../core/identity.js';
import { reduce, makeEvent, checkEvent, readsSoon, HUMAN } from '../core/model.js';
import { openStore } from '../core/store.js';
import { installCodexHooks, codexHooksInstalled, installAntigravityHooks, antigravityHooksInstalled } from '../hooks/install.js';
import { serve } from '../server.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');
const CODEX_HOOK = path.join(ROOT, 'hooks', 'codex.js');
const ANTIGRAVITY_HOOK = path.join(ROOT, 'hooks', 'antigravity.js');
const CLI = path.join(ROOT, 'cli.js');

function tmpDir(prefix = 'qb-mh-') {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function makeBoard(root) {
  const qbDir = path.join(root, '.queuebox');
  fs.mkdirSync(qbDir, { recursive: true });
  const board = {
    schema: 1,
    name: 'test-board',
    districts: [{ id: 'core', name: 'Core' }],
    blocks: [{ id: 'app', name: 'App', district: 'core', paths: ['src/**'] }],
  };
  fs.writeFileSync(path.join(qbDir, 'board.json'), JSON.stringify(board, null, 2));
  return qbDir;
}

test('postToClaude writes NDJSON user message to a Unix inbox socket', async (t) => {
  const dir = tmpDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const sockPath = path.join(dir, '12345.sock');
  let received = '';
  const server = net.createServer((conn) => {
    conn.setEncoding('utf8');
    conn.on('data', (chunk) => {
      received += chunk;
      if (received.includes('\n')) conn.end();
    });
  });
  await new Promise((resolve) => server.listen(sockPath, resolve));
  t.after(() => server.close());

  await postToClaude(sockPath, 'hello from queuebox');
  assert.ok(received.endsWith('\n'));
  const parsed = JSON.parse(received.trim());
  assert.deepEqual(parsed, {
    type: 'user',
    message: { role: 'user', content: 'hello from queuebox' },
  });
});

test('readClaudeProcesses discovers live sessions and skips dead PIDs', (t) => {
  const dir = tmpDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const sessDir = path.join(dir, 'sessions');
  fs.mkdirSync(sessDir, { recursive: true });
  fs.writeFileSync(
    path.join(sessDir, '101.json'),
    JSON.stringify({ sessionId: 'abcd1234-ef56', cwd: '/repo', status: 'idle', messagingSocketPath: '/tmp/101.sock' }),
  );
  fs.writeFileSync(
    path.join(sessDir, '202.json'),
    JSON.stringify({ sessionId: 'dead9999-0000', cwd: '/repo', status: 'idle', messagingSocketPath: '/tmp/202.sock' }),
  );

  const procs = readClaudeProcesses({ configDirs: [dir], isAlive: (pid) => pid === 101 });
  assert.equal(procs.length, 1);
  assert.deepEqual(procs[0], {
    pid: 101,
    sessionId: 'abcd1234-ef56',
    cwd: '/repo',
    status: 'idle',
    socket: '/tmp/101.sock',
  });
});

test('postToCodex invokes codex queue --thread and rejects unsafe thread IDs', async (t) => {
  const dir = tmpDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const outFile = path.join(dir, 'args.json');
  const fakeCodex = path.join(dir, 'codex');
  fs.writeFileSync(
    fakeCodex,
    `#!/usr/bin/env node\nimport fs from 'node:fs';\nfs.writeFileSync(${JSON.stringify(outFile)}, JSON.stringify(process.argv.slice(2)));\n`,
    { mode: 0o755 },
  );

  await postToCodex('thr_abc123', 'wake up codex', { codex: fakeCodex });
  assert.deepEqual(JSON.parse(fs.readFileSync(outFile, 'utf8')), [
    'queue',
    '--thread',
    'thr_abc123',
    '--message',
    'wake up codex',
  ]);

  await assert.rejects(() => postToCodex('--evil', 'nope', { codex: fakeCodex }), /Invalid Codex thread/);
});

test('readOpencodeService and postToOpencode discover and POST with Basic auth', async (t) => {
  const dir = tmpDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

  let gotReq = null;
  const srv = http.createServer((req, res) => {
    let body = '';
    req.setEncoding('utf8');
    req.on('data', (c) => { body += c; });
    req.on('end', () => {
      gotReq = { method: req.method, url: req.url, auth: req.headers.authorization, body: JSON.parse(body) };
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end('{"ok":true}');
    });
  });
  await new Promise((resolve) => srv.listen(0, '127.0.0.1', resolve));
  t.after(() => srv.close());
  const { port } = srv.address();

  fs.writeFileSync(path.join(dir, 'server.json'), JSON.stringify({ url: `http://127.0.0.1:${port}`, pid: process.pid }));
  fs.writeFileSync(path.join(dir, 'password'), 'secret-pw\n');

  const svc = readOpencodeService({ stateDir: dir, isAlive: (pid) => pid === process.pid });
  assert.deepEqual(svc, { url: `http://127.0.0.1:${port}`, pid: process.pid, password: 'secret-pw' });

  await postToOpencode('ses_9988', 'wake opencode', { service: svc });
  assert.equal(gotReq.method, 'POST');
  assert.equal(gotReq.url, '/api/session/ses_9988/prompt');
  assert.equal(gotReq.auth, `Basic ${Buffer.from('opencode:secret-pw').toString('base64')}`);
  assert.deepEqual(gotReq.body, { text: 'wake opencode' });
});

test('harnessSessions, planWakes, wakePrompt, and readsSoon support inbox, codex, and opencode', () => {
  const board = {
    schema: 1,
    name: 'mh',
    districts: [{ id: 'core', name: 'Core' }],
    blocks: [{ id: 'app', name: 'App', district: 'core', paths: ['src/**'] }],
  };
  let st = reduce(board, []);
  const now = 1_700_000_000_000;
  const events = [
    makeEvent(st, 'agent.join', 'cc-abcd1234', { agent: { id: 'cc-abcd1234', kind: 'Claude Code' } }, now - 10_000),
    makeEvent(st, 'agent.status', 'cc-abcd1234', { status: 'review' }, now - 9_000),
    makeEvent(st, 'agent.join', 'cx-11223344', { agent: { id: 'cx-11223344', kind: 'Codex', addr: { harness: 'codex', thread: '11223344-full' } } }, now - 10_000),
    makeEvent(st, 'agent.status', 'cx-11223344', { status: 'review' }, now - 9_000),
    makeEvent(st, 'agent.join', 'oc-55667788', { agent: { id: 'oc-55667788', kind: 'OpenCode', addr: { harness: 'opencode', id: '55667788-full' } } }, now - 10_000),
    makeEvent(st, 'agent.status', 'oc-55667788', { status: 'review' }, now - 9_000),
    makeEvent(st, 'msg', HUMAN, { to: 'cc-abcd1234', text: 'ping claude' }, now - 5_000),
    makeEvent(st, 'msg', HUMAN, { to: 'cx-11223344', text: 'ping codex' }, now - 5_000),
    makeEvent(st, 'msg', HUMAN, { to: 'oc-55667788', text: 'ping opencode' }, now - 5_000),
  ];
  const acc = [];
  for (const e of events) {
    assert.equal(checkEvent(st, e, now), null);
    acc.push(e);
    st = reduce(board, acc);
  }

  const sessions = harnessSessions(st, {
    claudeProcs: [{ pid: 99, sessionId: 'abcd1234-full', cwd: '/repo', status: 'idle', socket: '/tmp/99.sock' }],
    codexBin: '/usr/bin/codex',
    opencodeSvc: { url: 'http://127.0.0.1:4096', pid: 88, password: 'pw' },
    exists: () => true,
  });
  assert.deepEqual(
    sessions.map((s) => [s.agent, s.kind]).sort(),
    [
      ['cc-abcd1234', 'inbox'],
      ['cx-11223344', 'codex'],
      ['oc-55667788', 'opencode'],
    ],
  );

  const byAgent = Object.fromEntries(sessions.map((s) => [s.agent, { kind: s.kind, status: s.status }]));
  assert.equal(readsSoon(st, 'cc-abcd1234', now, byAgent), true);
  assert.equal(readsSoon(st, 'cx-11223344', now, byAgent), true);
  assert.equal(readsSoon(st, 'oc-55667788', now, byAgent), true);

  const plans = planWakes(st, sessions, now, { woken: new Map(), nudged: new Set() }, { settleMs: 0 });
  assert.equal(plans.length, 3);
  const claudePlan = plans.find((p) => p.agent === 'cc-abcd1234');
  const codexPlan = plans.find((p) => p.agent === 'cx-11223344');
  assert.match(wakePrompt(claudePlan), /not with SendMessage/);
  assert.doesNotMatch(wakePrompt(codexPlan), /SendMessage/);
});

test('validation rejects malformed agent.addr and identity detects Codex/OpenCode env', () => {
  const board = { schema: 1, name: 'v', districts: [{ id: 'd', name: 'D' }], blocks: [{ id: 'b', name: 'B', district: 'd', paths: ['**'] }] };
  const st = reduce(board, []);
  const now = Date.now();
  assert.notEqual(checkEvent(st, makeEvent(st, 'agent.join', 'cx-1', { agent: { id: 'cx-1', addr: { harness: 'codex', thread: '--bad' } } }, now), now), null);
  assert.notEqual(checkEvent(st, makeEvent(st, 'agent.join', 'cc-1', { agent: { id: 'cc-1', addr: { harness: 'claude', socket: '/tmp/not-a-sock' } } }, now), now), null);
  assert.notEqual(checkEvent(st, makeEvent(st, 'agent.join', 'oc-1', { agent: { id: 'oc-1', addr: { harness: 'unknown', id: 'x' } } }, now), now), null);
  assert.equal(checkEvent(st, makeEvent(st, 'agent.join', 'cx-1', { agent: { id: 'cx-1', addr: { harness: 'codex', thread: 'thr_123' } } }, now), now), null);

  assert.equal(codexAgentId('thr_ABCDEF12345'), 'cx-thrabcde');
  assert.equal(opencodeAgentId('ses-9988776655'), 'oc-ses99887');
  assert.equal(agentKind('cx-12345678'), 'Codex');
  assert.equal(agentKind('oc-12345678'), 'OpenCode');
  assert.deepEqual(currentHarnessAddr({ CODEX_THREAD_ID: 'thr_1' }), { harness: 'codex', thread: 'thr_1' });
  assert.deepEqual(currentHarnessAddr({ OPENCODE_SESSION_ID: 'ses_1' }), { harness: 'opencode', id: 'ses_1' });
  assert.deepEqual(currentHarnessAddr({ CLAUDE_CODE_MESSAGING_SOCKET: '/tmp/1.sock' }), { harness: 'claude', socket: '/tmp/1.sock' });
});

test('hooks/codex.js handles SessionStart, UserPromptSubmit, Stop, and SessionEnd', (t) => {
  const dir = tmpDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const qbDir = makeBoard(dir);
  const runHook = (payload) =>
    execFileSync(process.execPath, [CODEX_HOOK], {
      cwd: dir,
      input: JSON.stringify(payload),
      encoding: 'utf8',
      env: { ...process.env, QUEUEBOX_SERVE: 'off', QUEUEBOX_AGENT: '' },
    });

  const startOut = runHook({ hook_event_name: 'SessionStart', session_id: 'thread-abcdef1234', cwd: dir });
  assert.match(startOut, /QueueBox: you are/);

  const store = openStore(qbDir, { cwd: dir });
  const me = codexAgentId('thread-abcdef1234');
  let st = store.state();
  assert.equal(st.agents[me].kind, 'Codex');
  assert.deepEqual(st.agents[me].addr, { harness: 'codex', thread: 'thread-abcdef1234' });

  // Send a board message to the Codex agent, then submit a prompt -> message is delivered & marked read.
  store.commit([makeEvent(st, 'msg', HUMAN, { to: me, text: 'check tests please' }, Date.now())]);
  const promptOut = runHook({ hook_event_name: 'UserPromptSubmit', session_id: 'thread-abcdef1234', cwd: dir, prompt: 'Fix the parser bug' });
  assert.match(promptOut, /check tests please/);
  st = store.state();
  assert.equal(st.agents[me].status, 'working');
  assert.equal(st.agents[me].task, 'Fix the parser bug');
  assert.equal(st.agents[me].inbox.length, 0);

  runHook({ hook_event_name: 'Stop', session_id: 'thread-abcdef1234', cwd: dir });
  assert.equal(store.state().agents[me].status, 'review');

  runHook({ hook_event_name: 'SessionEnd', session_id: 'thread-abcdef1234', cwd: dir, reason: 'exit' });
  assert.ok(store.state().agents[me].leftAt > 0);
});

test('installCodexHooks and qb hooks --harness codex roundtrip cleanly', (t) => {
  const dir = tmpDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  makeBoard(dir);
  const hooksFile = path.join(dir, '.codex', 'hooks.json');
  fs.mkdirSync(path.dirname(hooksFile), { recursive: true });
  fs.writeFileSync(hooksFile, JSON.stringify({ hooks: { Stop: [{ hooks: [{ type: 'command', command: 'echo keep-me' }] }] } }));

  assert.equal(codexHooksInstalled(dir), false);
  installCodexHooks(dir, 'install');
  assert.equal(codexHooksInstalled(dir), true);

  // Idempotent second install doesn't duplicate our entries.
  installCodexHooks(dir, 'install');
  const installed = JSON.parse(fs.readFileSync(hooksFile, 'utf8'));
  assert.equal(installed.hooks.Stop.length, 2);

  installCodexHooks(dir, 'uninstall');
  assert.equal(codexHooksInstalled(dir), false);
  const remaining = JSON.parse(fs.readFileSync(hooksFile, 'utf8'));
  assert.equal(remaining.hooks.Stop.length, 1);
  assert.equal(remaining.hooks.Stop[0].hooks[0].command, 'echo keep-me');

  // CLI flag --harness codex works end-to-end.
  execFileSync(process.execPath, [CLI, 'hooks', 'install', '--harness', 'codex'], { cwd: dir, encoding: 'utf8' });
  assert.equal(codexHooksInstalled(dir), true);
});

test('POST /api/wake delivers directly to a Claude inbox socket', async (t) => {
  const dir = tmpDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const qbDir = makeBoard(dir);
  const sockPath = path.join(dir, '9999.sock');

  let received = '';
  const sockServer = net.createServer((conn) => {
    conn.setEncoding('utf8');
    conn.on('data', (chunk) => {
      received += chunk;
      if (received.includes('\n')) conn.end();
    });
  });
  await new Promise((resolve) => sockServer.listen(sockPath, resolve));
  t.after(() => sockServer.close());

  const store = openStore(qbDir, { cwd: dir });
  const now = Date.now();
  store.commit([
    makeEvent(store.state(), 'agent.join', 'cc-live1234', {
      agent: { id: 'cc-live1234', kind: 'Claude Code', addr: { harness: 'claude', socket: sockPath } },
    }, now - 5000),
    makeEvent(store.state(), 'agent.status', 'cc-live1234', { status: 'review' }, now - 4000),
  ]);

  const prevCwd = process.cwd();
  process.chdir(dir);
  let srv;
  try {
    srv = await serve({ port: 0, host: '127.0.0.1', quiet: true });
  } finally {
    process.chdir(prevCwd);
  }
  t.after(() => srv.close());

  const baseUrl = `http://127.0.0.1:${srv.address().port}`;
  const res = await fetch(`${baseUrl}/api/wake`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-queuebox': '1' },
    body: JSON.stringify({ agent: 'cc-live1234' }),
  });
  const body = await res.json();
  assert.equal(res.status, 200, body.message);
  assert.equal(body.ok, true);

  const payload = JSON.parse(received.trim());
  assert.equal(payload.type, 'user');
  assert.match(payload.message.content, /QueueBox woke you/);
  assert.match(payload.message.content, /not with SendMessage/);
});

test('deliverWake rejects unknown session kinds', async () => {
  await assert.rejects(() => deliverWake({ kind: 'interactive' }, 'hi'), /Cannot wake session/);
});

test('postToAntigravity spawns agy --conversation -p and rejects unsafe IDs', async (t) => {
  const dir = tmpDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const outFile = path.join(dir, 'agy-args.json');
  const fakeAgy = path.join(dir, 'agy');
  fs.writeFileSync(
    fakeAgy,
    `#!/usr/bin/env node\nimport fs from 'node:fs';\nfs.writeFileSync(${JSON.stringify(outFile)}, JSON.stringify(process.argv.slice(2)));\n`,
    { mode: 0o755 },
  );

  await postToAntigravity('ec33ebf9-0cba-4100', 'wake antigravity', { agy: fakeAgy, cwd: dir });
  // Detached child writes args file asynchronously; poll briefly.
  for (let i = 0; i < 40 && !fs.existsSync(outFile); i++) await new Promise((r) => setTimeout(r, 25));
  assert.ok(fs.existsSync(outFile));
  assert.deepEqual(JSON.parse(fs.readFileSync(outFile, 'utf8')), [
    '--conversation',
    'ec33ebf9-0cba-4100',
    '-p',
    'wake antigravity',
  ]);

  await assert.rejects(() => postToAntigravity('--bad', 'nope', { agy: fakeAgy }), /Invalid Antigravity conversation/);
});

test('hooks/antigravity.js handles SessionStart, PreToolUse guard, PostToolUse, PreInvocation, and Stop', (t) => {
  const dir = tmpDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const qbDir = makeBoard(dir);
  const convId = 'ec33ebf9-0cba-4100-8142-c61503f6c587';
  const me = antigravityAgentId(convId);
  assert.equal(me, 'ag-ec33ebf9');
  assert.equal(agentKind(me), 'Antigravity');

  const runHook = (payload) =>
    JSON.parse(
      execFileSync(process.execPath, [ANTIGRAVITY_HOOK], {
        cwd: dir,
        input: JSON.stringify({
          conversationId: convId,
          cwd: dir,
          workspacePaths: [dir],
          modelName: 'gemini-3.6-flash-medium',
          transcriptPath: `/home/user/.gemini/antigravity-cli/brain/${convId}/.system_generated/logs/transcript.jsonl`,
          ...payload,
        }),
        encoding: 'utf8',
        env: { ...process.env, QUEUEBOX_SERVE: 'off', QUEUEBOX_AGENT: '' },
      }),
    );

  // 1. SessionStart joins and injects briefing.
  const startRes = runHook({ hookEventName: 'SessionStart' });
  assert.match(startRes.injectSteps[0].systemMessage.systemMessage, /QueueBox: you are/);
  const store = openStore(qbDir, { cwd: dir });
  let st = store.state();
  assert.equal(st.agents[me].kind, 'Antigravity');
  assert.equal(st.agents[me].model, 'gemini-3.6-flash-medium');
  assert.deepEqual(st.agents[me].addr, { harness: 'antigravity', id: convId });

  // 2. PreToolUse on free block auto-reserves it and allows; PostToolUse records touch.
  const preAllow = runHook({
    hookEventName: 'PreToolUse',
    toolCall: { id: 'tc_1', name: 'write_file', args: { Path: path.join(dir, 'src', 'index.js') } },
  });
  assert.equal(preAllow.decision, 'allow');
  assert.equal(store.state().blocks.app.holder, me);

  runHook({
    hookEventName: 'PostToolUse',
    toolCall: { id: 'tc_1', name: 'write_file', args: { Path: path.join(dir, 'src', 'index.js') } },
    error: '',
  });
  assert.equal(store.state().agents[me].edits, 1);

  // 3. PreToolUse denies when another agent holds the block.
  store.commit([
    makeEvent(store.state(), 'block.release', HUMAN, { block: 'app', agent: me }, Date.now()),
    makeEvent(store.state(), 'agent.join', 'other-1', { agent: { id: 'other-1', kind: 'Claude Code' } }, Date.now()),
    makeEvent(store.state(), 'block.reserve', 'other-1', { block: 'app', intent: 'refactoring' }, Date.now()),
  ]);
  const preDeny = runHook({
    hookEventName: 'PreToolUse',
    toolCall: { id: 'tc_2', name: 'edit_file', args: { Path: path.join(dir, 'src', 'index.js') } },
  });
  assert.equal(preDeny.decision, 'deny');
  assert.match(preDeny.reason, /QueueBox:.*reserved by/);

  // 4. PreInvocation delivers unread board messages + reservation notes via injectSteps.
  store.commit([makeEvent(store.state(), 'msg', HUMAN, { to: me, text: 'focus on tests' }, Date.now())]);
  const preInv = runHook({ hookEventName: 'PreInvocation', invocationNum: 0, lastUserInput: 'Fix the router' });
  assert.match(preInv.injectSteps[0].systemMessage.systemMessage, /focus on tests/);
  assert.equal(store.state().agents[me].task, 'Fix the router');
  assert.equal(store.state().agents[me].inbox.length, 0);

  // 5. PostToolUse on run_command records test verdict.
  runHook({
    hookEventName: 'PostToolUse',
    toolCall: { id: 'tc_3', name: 'run_command', args: { CommandLine: 'npm test' } },
    error: '',
  });
  assert.equal(store.state().agents[me].lastTest?.ok, true);

  // 6. Stop marks review and allows stop.
  const stopRes = runHook({ hookEventName: 'Stop', fullyIdle: true });
  assert.equal(stopRes.decision, 'allow');
  assert.equal(store.state().agents[me].status, 'review');

  // 7. harnessSessions discovers the Antigravity CLI session.
  const sessions = harnessSessions(store.state(), { claudeProcs: [], codexBin: null, opencodeSvc: null, agyBin: '/usr/bin/agy' });
  assert.equal(sessions.length, 1);
  assert.equal(sessions[0].kind, 'antigravity');
  assert.equal(sessions[0].conversationId, convId);
  assert.equal(readsSoon(store.state(), me, Date.now(), { [me]: { kind: 'antigravity', status: 'idle' } }), true);
});

test('installAntigravityHooks and qb hooks --harness antigravity roundtrip cleanly', (t) => {
  const dir = tmpDir();
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  makeBoard(dir);
  const hooksFile = path.join(dir, '.agents', 'hooks.json');
  fs.mkdirSync(path.dirname(hooksFile), { recursive: true });
  fs.writeFileSync(hooksFile, JSON.stringify({ 'my-other-hook': { Stop: [{ type: 'command', command: 'echo hi' }] } }));

  assert.equal(antigravityHooksInstalled(dir), false);
  installAntigravityHooks(dir, 'install');
  assert.equal(antigravityHooksInstalled(dir), true);

  const installed = JSON.parse(fs.readFileSync(hooksFile, 'utf8'));
  assert.ok(installed['my-other-hook']);
  assert.ok(installed.queuebox.PreToolUse[0].matcher.includes('write_file'));

  installAntigravityHooks(dir, 'uninstall');
  assert.equal(antigravityHooksInstalled(dir), false);
  const remaining = JSON.parse(fs.readFileSync(hooksFile, 'utf8'));
  assert.ok(remaining['my-other-hook']);
  assert.equal(remaining.queuebox, undefined);

  // CLI --harness agy alias works end-to-end.
  execFileSync(process.execPath, [CLI, 'hooks', 'install', '--harness', 'agy'], { cwd: dir, encoding: 'utf8' });
  assert.equal(antigravityHooksInstalled(dir), true);
});
