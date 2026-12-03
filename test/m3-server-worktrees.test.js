import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import net from 'node:net';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { serve } from '../server.js';
import { openStore } from '../core/store.js';
import { makeEvent, HUMAN } from '../core/model.js';
import { sessionAgentId } from '../core/identity.js';
import { worktreeSnapshot, forecast, landed, changedBetween } from '../core/worktrees.js';
import { mergeCommand } from '../core/merges.js';

process.env.QUEUEBOX_WAKE = 'off';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const GIT_ENV = {
  ...process.env,
  GIT_AUTHOR_NAME: 'Test',
  GIT_AUTHOR_EMAIL: 'test@example.com',
  GIT_COMMITTER_NAME: 'Test',
  GIT_COMMITTER_EMAIL: 'test@example.com',
};

function gitSync(cwd, args) {
  return execFileSync('git', args, { cwd, encoding: 'utf8', env: GIT_ENV }).trim();
}

function makeTempBoard(extraBoard = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-m3-'));
  const boardDir = path.join(dir, '.queuebox');
  fs.mkdirSync(path.join(boardDir, 'live'), { recursive: true });
  const board = {
    name: 'M3 Test Board',
    blocks: [
      { id: 'api', name: 'API', paths: ['src/api/**'] },
      { id: 'ui', name: 'UI', paths: ['src/ui/**'] },
    ],
    ...extraBoard,
  };
  fs.writeFileSync(path.join(boardDir, 'board.json'), JSON.stringify(board, null, 2));
  return { dir, boardDir, store: openStore(boardDir) };
}

function withEnv(vars, fn) {
  const saved = {};
  for (const k of Object.keys(vars)) {
    saved[k] = process.env[k];
    if (vars[k] === undefined) delete process.env[k];
    else process.env[k] = vars[k];
  }
  const restore = () => {
    for (const k of Object.keys(vars)) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k];
    }
  };
  return Promise.resolve()
    .then(fn)
    .finally(restore);
}

async function closeServer(server) {
  await new Promise((resolve) => server.close(resolve));
}

function rawRequest({ port, method = 'GET', path: reqPath = '/', headers = {}, body = null }) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, method, path: reqPath, headers }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: Buffer.concat(chunks).toString('utf8') }));
    });
    req.on('error', reject);
    if (body !== null) req.write(body);
    req.end();
  });
}

function rawTcpHttp(port, rawPayload) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host: '127.0.0.1', port }, () => {
      socket.write(rawPayload);
    });
    const chunks = [];
    socket.on('data', (c) => chunks.push(c));
    socket.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    socket.on('error', reject);
  });
}

function openSse(port, reqPath = '/api/stream', headers = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, path: reqPath, headers }, (res) => {
      let buf = '';
      const events = [];
      const waiters = [];
      const notify = () => {
        for (let i = waiters.length - 1; i >= 0; i--) {
          if (waiters[i].pred(events)) {
            const w = waiters.splice(i, 1)[0];
            clearTimeout(w.timer);
            w.resolve(events);
          }
        }
      };
      res.on('data', (chunk) => {
        buf += chunk.toString('utf8');
        let idx;
        while ((idx = buf.indexOf('\n\n')) !== -1) {
          const frame = buf.slice(0, idx);
          buf = buf.slice(idx + 2);
          let type = 'message';
          let data = '';
          let id;
          for (const line of frame.split('\n')) {
            if (line.startsWith('event:')) type = line.slice(6).trim();
            else if (line.startsWith('data:')) data += line.slice(5).trim();
            else if (line.startsWith('id:')) id = line.slice(3).trim();
          }
          try {
            events.push({ type, data: JSON.parse(data), id });
          } catch {
            events.push({ type, data, id });
          }
        }
        notify();
      });
      const waitFor = (pred, timeoutMs = 4000) =>
        new Promise((resW, rejW) => {
          if (pred(events)) return resW(events);
          const timer = setTimeout(() => rejW(new Error(`Timed out waiting for SSE event; got: ${JSON.stringify(events.map((e) => e.type))}`)), timeoutMs);
          waiters.push({ pred, resolve: resW, timer });
        });
      resolve({ status: res.statusCode, headers: res.headers, events, waitFor, close: () => req.destroy() });
    });
    req.on('error', reject);
    req.end();
  });
}

// ---------------------------------------------------------------------------
// Feature #10: Static Path Traversal & Server Crash Fixes
// ---------------------------------------------------------------------------

test('M3 #10: static serving blocks traversal, malformed URI, NUL bytes, and escaping symlinks', async () => {
  const { dir, boardDir } = makeTempBoard();
  const symlinkPath = path.join(ROOT, 'ui', `_m3_escape_${process.pid}_${Date.now()}.js`);
  try {
    await withEnv({ QUEUEBOX_DIR: boardDir, QUEUEBOX_TOKEN: undefined, QUEUEBOX_WAKE: 'off' }, async () => {
      const server = await serve({ port: 0, quiet: true });
      const { port } = server.address();
      try {
        // Valid static files under ui/ and core/
        const okUi = await rawRequest({ port, path: '/ui/app.js' });
        assert.equal(okUi.status, 200);
        assert.match(okUi.headers['content-type'], /javascript/);

        const okCore = await rawRequest({ port, path: '/core/merges.js' });
        assert.equal(okCore.status, 200);

        // Malformed percent-encoding -> 400 (no crash)
        const badPct = await rawRequest({ port, path: '/%E0%A4%A' });
        assert.equal(badPct.status, 400);

        // NUL byte -> 400
        const nulReq = await rawRequest({ port, path: '/ui/app.js%00.png' });
        assert.equal(nulReq.status, 400);

        // Path traversal variants -> 404 (never leaks server.js or package.json)
        for (const badPath of [
          '/ui/%2e%2e/server.js',
          '/ui/%2e%2e%2fserver.js',
          '/ui/..%2fpackage.json',
          '/core/%2e%2e%2fserver.js',
          '/ui/%5c..%5cserver.js',
        ]) {
          const r = await rawRequest({ port, path: badPath });
          assert.equal(r.status, 404, `expected 404 for ${badPath}, got ${r.status}`);
          assert.ok(!r.body.includes('createServer'), `leaked server source for ${badPath}`);
        }

        // Symlink inside ui/ pointing outside ui/ -> 404 via realpathSync containment
        fs.symlinkSync(path.join(ROOT, 'package.json'), symlinkPath);
        const symRes = await rawRequest({ port, path: `/ui/${path.basename(symlinkPath)}` });
        assert.equal(symRes.status, 404);
        assert.ok(!symRes.body.includes('"name"'));
      } finally {
        await closeServer(server);
      }
    });
  } finally {
    fs.rmSync(symlinkPath, { force: true });
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('M3 #10: malformed URL returns HTTP 400 and keeps server alive', async () => {
  const { dir, boardDir } = makeTempBoard();
  try {
    await withEnv({ QUEUEBOX_DIR: boardDir, QUEUEBOX_TOKEN: undefined, QUEUEBOX_WAKE: 'off' }, async () => {
      const server = await serve({ port: 0, quiet: true });
      const { port } = server.address();
      try {
        // `new URL('http://[::1', 'http://localhost')` throws TypeError in Node.
        const raw = await rawTcpHttp(port, 'GET http://[::1 HTTP/1.1\r\nHost: localhost\r\nConnection: close\r\n\r\n');
        assert.match(raw, /^HTTP\/1\.1 400 /);
        assert.match(raw, /Malformed URL/);

        // Server remains healthy afterwards
        const health = await rawRequest({ port, path: '/api/health' });
        assert.equal(health.status, 200);
      } finally {
        await closeServer(server);
      }
    });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('M3 #10: POST /api/wake guards against empty planWakes() result with HTTP 409', async () => {
  const { dir, boardDir, store } = makeTempBoard();
  const binDir = path.join(dir, 'bin');
  fs.mkdirSync(binDir, { recursive: true });
  const fakeSessionId = 'sess-m3-left-agent';
  const agentId = sessionAgentId(fakeSessionId);
  const fakeClaude = path.join(binDir, 'claude');
  fs.writeFileSync(
    fakeClaude,
    `#!/usr/bin/env node
if (process.argv[2] === 'agents') {
  console.log(JSON.stringify([{ pid: 99999, cwd: ${JSON.stringify(dir)}, kind: 'background', sessionId: ${JSON.stringify(fakeSessionId)}, id: 'bg-1', name: 'Left', status: 'idle' }]));
  process.exit(0);
}
process.exit(0);
`,
    { mode: 0o755 },
  );

  // Join and immediately leave the agent so `agent.leftAt` is set:
  // `/api/wake` finds the agent and its idle background session, but `planWakes` returns `[]`.
  const st0 = store.state();
  store.commit([
    makeEvent(st0, 'agent.join', agentId, { agent: { id: agentId, name: 'Lefty', kind: 'claude' } }),
    makeEvent(st0, 'agent.leave', agentId, { agent: agentId }),
  ]);

  try {
    await withEnv(
      {
        QUEUEBOX_DIR: boardDir,
        QUEUEBOX_TOKEN: undefined,
        QUEUEBOX_WAKE: 'off',
        PATH: `${binDir}${path.delimiter}${process.env.PATH || ''}`,
      },
      async () => {
        const server = await serve({ port: 0, quiet: true });
        const { port } = server.address();
        try {
          const res = await fetch(`http://127.0.0.1:${port}/api/wake`, {
            method: 'POST',
            headers: { 'content-type': 'application/json', 'x-queuebox': '1' },
            body: JSON.stringify({ agent: agentId }),
          });
          assert.equal(res.status, 409);
          const body = await res.json();
          assert.equal(body.ok, false);
          assert.match(body.message, /cannot be woken/i);
        } finally {
          await closeServer(server);
        }
      },
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// Feature #11: Body Limit (413), Timing-Safe Auth, Security Headers, /api/health, SSE Cap & versionTimer
// ---------------------------------------------------------------------------

test('M3 #11: byte-counted readBody enforces 1MB limit with HTTP 413 (Content-Length & chunked UTF-8)', async () => {
  const { dir, boardDir } = makeTempBoard();
  try {
    await withEnv({ QUEUEBOX_DIR: boardDir, QUEUEBOX_TOKEN: undefined, QUEUEBOX_WAKE: 'off' }, async () => {
      const server = await serve({ port: 0, quiet: true });
      const { port } = server.address();
      try {
        // 1) Declared Content-Length > 1 MiB -> 413
        const bigPayload = JSON.stringify({ events: [{ type: 'note', text: 'x'.repeat(1024 * 1024 + 64) }] });
        const r1 = await rawRequest({
          port,
          method: 'POST',
          path: '/api/commit',
          headers: {
            'content-type': 'application/json',
            'x-queuebox': '1',
            'content-length': String(Buffer.byteLength(bigPayload)),
          },
          body: bigPayload,
        });
        assert.equal(r1.status, 413);
        assert.deepEqual(JSON.parse(r1.body), { error: 'Body too large.' });

        // 2) Chunked transfer without Content-Length using multi-byte UTF-8 (350,000 * 4 bytes > 1 MiB,
        //    even though JS string length is 700,000 < 1,000,000) -> 413
        const multiByte = '😀'.repeat(300_000); // 600,000 UTF-16 code units, 1,200,000 UTF-8 bytes
        const chunkedRes = await new Promise((resolve, reject) => {
          const req = http.request(
            {
              host: '127.0.0.1',
              port,
              method: 'POST',
              path: '/api/commit',
              headers: { 'content-type': 'application/json', 'x-queuebox': '1', 'transfer-encoding': 'chunked' },
            },
            (res) => {
              const chunks = [];
              res.on('data', (c) => chunks.push(c));
              res.on('end', () => resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString('utf8') }));
            },
          );
          req.on('error', (err) => {
            // If server destroys socket right after flushing 413, ignore trailing write EPIPE/ECONNRESET
            if (err.code !== 'EPIPE' && err.code !== 'ECONNRESET') reject(err);
          });
          req.write(`{"events":[{"type":"note","text":"`);
          req.write(multiByte);
          req.end(`"}]}`);
        });
        assert.equal(chunkedRes.status, 413);
        assert.deepEqual(JSON.parse(chunkedRes.body), { error: 'Body too large.' });

        // 3) Invalid JSON under limit -> 400
        const badJson = await fetch(`http://127.0.0.1:${port}/api/commit`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-queuebox': '1' },
          body: '{not-json',
        });
        assert.equal(badJson.status, 400);
      } finally {
        await closeServer(server);
      }
    });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('M3 #11: token auth, /api/health loopback access, and security headers on all responses', async () => {
  const { dir, boardDir } = makeTempBoard();
  const secret = 'tok-m3-secret-987654';
  try {
    await withEnv({ QUEUEBOX_DIR: boardDir, QUEUEBOX_TOKEN: secret, QUEUEBOX_WAKE: 'off' }, async () => {
      const server = await serve({ port: 0, quiet: true });
      const { port } = server.address();
      const base = `http://127.0.0.1:${port}`;
      try {
        // /api/health works on loopback WITHOUT token and returns exact contract
        const healthRes = await fetch(`${base}/api/health`);
        assert.equal(healthRes.status, 200);
        const health = await healthRes.json();
        assert.deepEqual(health, { ok: true, board: 'M3 Test Board', boardDir });

        // Security headers helper
        const assertSecHeaders = (headers, label) => {
          assert.equal(headers.get('x-content-type-options'), 'nosniff', `${label}: nosniff`);
          assert.equal(headers.get('x-frame-options'), 'DENY', `${label}: x-frame-options`);
          assert.equal(headers.get('referrer-policy'), 'no-referrer', `${label}: referrer-policy`);
          const csp = headers.get('content-security-policy') || '';
          assert.match(csp, /default-src 'self'/, `${label}: default-src`);
          assert.match(csp, /script-src 'self' 'unsafe-inline'/, `${label}: script-src`);
          assert.match(csp, /style-src 'self' 'unsafe-inline'/, `${label}: style-src`);
          assert.match(csp, /img-src 'self' data:/, `${label}: img-src`);
          assert.match(csp, /frame-ancestors 'none'/, `${label}: frame-ancestors`);
        };
        assertSecHeaders(healthRes.headers, '/api/health');

        // Missing token, wrong-length token, same-length wrong token -> 401
        const unauth = await fetch(`${base}/api/board`);
        assert.equal(unauth.status, 401);
        assertSecHeaders(unauth.headers, '401');

        const shortTok = await fetch(`${base}/api/board`, { headers: { authorization: 'Bearer short' } });
        assert.equal(shortTok.status, 401);

        const sameLenWrong = await fetch(`${base}/api/board`, { headers: { authorization: `Bearer ${'x'.repeat(secret.length)}` } });
        assert.equal(sameLenWrong.status, 401);

        // Valid Bearer token -> 200
        const bearerOk = await fetch(`${base}/api/board`, { headers: { authorization: `Bearer ${secret}` } });
        assert.equal(bearerOk.status, 200);
        assertSecHeaders(bearerOk.headers, '/api/board');

        // Valid query token -> 200
        const queryOk = await fetch(`${base}/api/board?token=${encodeURIComponent(secret)}`);
        assert.equal(queryOk.status, 200);

        // Static HTML & 404 also carry security headers
        const htmlRes = await fetch(`${base}/`);
        assert.equal(htmlRes.status, 200);
        assertSecHeaders(htmlRes.headers, '/');

        const notFound = await fetch(`${base}/ui/does-not-exist.js`);
        assert.equal(notFound.status, 404);
        assertSecHeaders(notFound.headers, '404');
      } finally {
        await closeServer(server);
      }
    });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('M3 #11: SSE client cap (503), slot recovery on disconnect, and clean close (versionTimer)', async () => {
  const { dir, boardDir } = makeTempBoard();
  try {
    await withEnv(
      {
        QUEUEBOX_DIR: boardDir,
        QUEUEBOX_TOKEN: undefined,
        QUEUEBOX_WAKE: 'off',
        QUEUEBOX_MAX_SSE: '2',
        QUEUEBOX_VERSION_MS: '50',
        QUEUEBOX_VERSION_SETTLE_MS: '50',
      },
      async () => {
        const server = await serve({ port: 0, quiet: true });
        const { port } = server.address();
        const s1 = await openSse(port);
        const s2 = await openSse(port);
        try {
          assert.equal(s1.status, 200);
          assert.equal(s2.status, 200);
          assert.equal(s1.headers['x-content-type-options'], 'nosniff');
          await s1.waitFor((evs) => evs.some((e) => e.type === 'hello'));
          await s2.waitFor((evs) => evs.some((e) => e.type === 'hello'));

          // 3rd client hits cap -> 503
          const over = await rawRequest({ port, path: '/api/stream' });
          assert.equal(over.status, 503);
          assert.match(over.body, /Too many event streams/);

          // Closing one client frees a slot
          s1.close();
          await new Promise((r) => setTimeout(r, 60));
          const s3 = await openSse(port);
          try {
            assert.equal(s3.status, 200);
            await s3.waitFor((evs) => evs.some((e) => e.type === 'hello'));
          } finally {
            s3.close();
          }
        } finally {
          s1.close();
          s2.close();
          await closeServer(server);
        }
      },
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// Feature #12: Wake Atomicity, Log Polling MARK Check & Auto-Apply
// ---------------------------------------------------------------------------

test('M3 #12: poll() MARK check detects in-place log rewrite of same or larger size and broadcasts reset', async () => {
  const { dir, boardDir, store } = makeTempBoard();
  const st0 = store.state();
  store.commit([makeEvent(st0, 'note', HUMAN, { text: 'original-alpha-0001' })]);

  try {
    await withEnv({ QUEUEBOX_DIR: boardDir, QUEUEBOX_TOKEN: undefined, QUEUEBOX_WAKE: 'off' }, async () => {
      const server = await serve({ port: 0, quiet: true });
      const { port } = server.address();
      const sse = await openSse(port);
      try {
        await sse.waitFor((evs) => evs.some((e) => e.type === 'hello'));

        // Rewrite events.jsonl in-place with DIFFERENT content of the EXACT SAME byte length
        const original = fs.readFileSync(store.eventsPath, 'utf8');
        const replaced = original.replace('original-alpha-0001', 'rewritte-bravo-0002');
        assert.equal(Buffer.byteLength(replaced), Buffer.byteLength(original));
        fs.writeFileSync(store.eventsPath, replaced);

        // Trigger poll via /api/events and verify SSE receives 'reset' with the rewritten log
        const evRes = await fetch(`http://127.0.0.1:${port}/api/events`);
        assert.equal(evRes.status, 200);
        const evList = await evRes.json();
        assert.equal(evList.length, 1);
        assert.equal(evList[0].text, 'rewritte-bravo-0002');

        await sse.waitFor((evs) => evs.some((e) => e.type === 'reset'));
        const resetEv = sse.events.find((e) => e.type === 'reset');
        assert.equal(resetEv.data.events[0].text, 'rewritte-bravo-0002');
      } finally {
        sse.close();
        await closeServer(server);
      }
    });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('M3 #12: runWake() atomically claims blockless queued item under lock without double-assigning', async () => {
  const { dir, boardDir, store } = makeTempBoard();
  const binDir = path.join(dir, 'bin');
  fs.mkdirSync(binDir, { recursive: true });
  const sessA = 'sess-m3-wake-a';
  const sessB = 'sess-m3-wake-b';
  const agentA = sessionAgentId(sessA);
  const agentB = sessionAgentId(sessB);
  const fakeClaude = path.join(binDir, 'claude');
  fs.writeFileSync(
    fakeClaude,
    `#!/usr/bin/env node
if (process.argv[2] === 'agents') {
  console.log(JSON.stringify([
    { pid: 10001, cwd: ${JSON.stringify(dir)}, kind: 'background', sessionId: ${JSON.stringify(sessA)}, id: 'bg-a', name: 'AgentA', status: 'idle' },
    { pid: 10002, cwd: ${JSON.stringify(dir)}, kind: 'background', sessionId: ${JSON.stringify(sessB)}, id: 'bg-b', name: 'AgentB', status: 'idle' },
  ]));
  process.exit(0);
}
process.exit(0);
`,
    { mode: 0o755 },
  );

  // Add two idle agents and a single blockless queued item
  const st0 = store.state();
  const joinA = makeEvent(st0, 'agent.join', agentA, { agent: { id: agentA, name: 'AgentA', kind: 'claude' } });
  const joinB = makeEvent(st0, 'agent.join', agentB, { agent: { id: agentB, name: 'AgentB', kind: 'claude' } });
  const addItem = makeEvent(st0, 'item.add', HUMAN, { item: { id: 'T1', title: 'Blockless task', queued: true } });
  store.commit([joinA, joinB, addItem]);

  try {
    await withEnv(
      {
        QUEUEBOX_DIR: boardDir,
        QUEUEBOX_TOKEN: undefined,
        QUEUEBOX_WAKE: 'off',
        PATH: `${binDir}${path.delimiter}${process.env.PATH || ''}`,
      },
      async () => {
        const server = await serve({ port: 0, quiet: true });
        const { port } = server.address();
        try {
          // Concurrently wake both agents so both attempt to claim T1
          const [rA, rB] = await Promise.all([
            fetch(`http://127.0.0.1:${port}/api/wake`, {
              method: 'POST',
              headers: { 'content-type': 'application/json', 'x-queuebox': '1' },
              body: JSON.stringify({ agent: agentA }),
            }),
            fetch(`http://127.0.0.1:${port}/api/wake`, {
              method: 'POST',
              headers: { 'content-type': 'application/json', 'x-queuebox': '1' },
              body: JSON.stringify({ agent: agentB }),
            }),
          ]);
          const statuses = [rA.status, rB.status].sort();
          // One claims T1 (200); the second sees T1 already taken (409 or woke only for other reason, never double-claims T1)
          assert.ok(statuses.includes(200));

          const log = store.readEvents();
          const takes = log.filter((e) => e.type === 'item.update' && e.item === 'T1' && e.note === 'taken from the queue');
          assert.equal(takes.length, 1, `expected exactly 1 atomic queue claim for T1, got ${takes.length}`);
          const finalState = store.state();
          assert.equal(finalState.items.T1.status, 'doing');
          assert.ok(finalState.items.T1.assignee === agentA || finalState.items.T1.assignee === agentB);
        } finally {
          await closeServer(server);
        }
      },
    );
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('M3 #12: autoApply() applies open suggestion once and does not loop or duplicate', async () => {
  const { dir, boardDir, store } = makeTempBoard({ autoApply: true });
  const st0 = store.state();
  const join = makeEvent(st0, 'agent.join', 'bramble', { agent: { id: 'bramble', name: 'Bramble', kind: 'claude' } });
  const item = makeEvent(st0, 'item.add', HUMAN, { item: { id: 'T1', title: 'Build API', block: 'api' } });
  const sug = makeEvent(st0, 'item.add', 'bramble', {
    item: {
      id: 'S1',
      kind: 'suggestion',
      title: 'Give T1 to Bramble',
      plan: [{ agent: 'bramble', item: 'T1' }],
    },
  });
  store.commit([join, item, sug]);

  try {
    await withEnv({ QUEUEBOX_DIR: boardDir, QUEUEBOX_TOKEN: undefined, QUEUEBOX_WAKE: 'off' }, async () => {
      const server = await serve({ port: 0, quiet: true });
      try {
        // autoApply runs on a 2000ms interval; wait up to 4.5s for it to apply S1
        const deadline = Date.now() + 4500;
        while (Date.now() < deadline) {
          if (store.state().items.T1?.assignee === 'bramble') break;
          await new Promise((r) => setTimeout(r, 100));
        }
        const st = store.state();
        assert.equal(st.items.T1.assignee, 'bramble');
        assert.equal(st.items.S1.status, 'done');

        // Confirm it was applied only once
        const appliedNotes = store.readEvents().filter((e) => e.type === 'note' && e.applied?.suggestion === 'S1');
        assert.equal(appliedNotes.length, 1);
      } finally {
        await closeServer(server);
      }
    });
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// Feature #13: Async Worktrees & Safe Merge Commands
// ---------------------------------------------------------------------------

test('M3 #13: worktreeSnapshot counts untracked lines asynchronously and safely skips binaries, >1MB, symlinks, unreadable files', async () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-m3-wt-'));
  const unreadable = path.join(repo, 'secret.txt');
  try {
    gitSync(repo, ['init', '-b', 'main']);
    fs.writeFileSync(path.join(repo, 'README.md'), 'hello\n');
    gitSync(repo, ['add', 'README.md']);
    gitSync(repo, ['commit', '-m', 'init']);

    // Regular text files: with trailing newline (3 lines), without trailing newline (2 lines), empty (0)
    fs.writeFileSync(path.join(repo, 'a.txt'), 'one\ntwo\nthree\n');
    fs.writeFileSync(path.join(repo, 'b.txt'), 'alpha\nbeta');
    fs.writeFileSync(path.join(repo, 'empty.txt'), '');
    // Binary file containing NUL byte -> 0
    fs.writeFileSync(path.join(repo, 'bin.dat'), Buffer.from([0x61, 0x00, 0x62, 0x0a]));
    // Oversized file (> 1,000,000 bytes) -> 0
    fs.writeFileSync(path.join(repo, 'big.txt'), 'a\n'.repeat(500_005));
    // Dangling symlink -> 0 (lstat rejects symlinks)
    fs.symlinkSync('/nonexistent/target/path', path.join(repo, 'dangling.link'));
    // Unreadable file -> 0 (if not running as root)
    fs.writeFileSync(unreadable, 'line1\nline2\n');
    fs.chmodSync(unreadable, 0o000);

    const snap = await worktreeSnapshot(repo, { base: 'main' });
    const mainWt = snap.list.find((w) => w.main);
    assert.ok(mainWt);
    const byFile = new Map(mainWt.changes.map((c) => [c.file, c.add]));
    assert.equal(byFile.get('a.txt'), 3);
    assert.equal(byFile.get('b.txt'), 2);
    assert.equal(byFile.get('empty.txt'), 0);
    assert.equal(byFile.get('bin.dat'), 0);
    assert.equal(byFile.get('big.txt'), 0);
    assert.equal(byFile.get('dangling.link'), 0);
    if (process.getuid?.() !== 0) {
      assert.equal(byFile.get('secret.txt'), 0);
    }
  } finally {
    try {
      fs.chmodSync(unreadable, 0o644);
    } catch {
      // ignore
    }
    fs.rmSync(repo, { recursive: true, force: true });
  }
});

test('M3 #13: landed() validates hex commit SHA, uses -- separator, and rejects flag injection', async () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-m3-landed-'));
  try {
    gitSync(repo, ['init', '-b', 'main']);
    fs.writeFileSync(path.join(repo, 'f.txt'), 'v1\n');
    gitSync(repo, ['add', 'f.txt']);
    gitSync(repo, ['commit', '-m', 'c1']);
    const c1 = gitSync(repo, ['rev-parse', 'HEAD']);

    // Feature branch commit not yet on main
    gitSync(repo, ['checkout', '-b', 'feat']);
    fs.writeFileSync(path.join(repo, 'f.txt'), 'v2\n');
    gitSync(repo, ['commit', '-am', 'c2']);
    const c2 = gitSync(repo, ['rev-parse', 'HEAD']);
    gitSync(repo, ['checkout', 'main']);

    assert.equal(await landed(repo, c1, 'main'), true);
    assert.equal(await landed(repo, c1.slice(0, 7), 'main'), true);
    assert.equal(await landed(repo, c2, 'main'), false);

    // Invalid / flag-injection inputs rejected cleanly before git
    for (const bad of ['', null, undefined, 123, 'abc', '--all', '--help', '-n1', 'HEAD', 'main; rm -rf /', 'zzzzzzzz']) {
      assert.equal(await landed(repo, bad, 'main'), false, `expected landed(${String(bad)}) === false`);
    }

    // changedBetween also guards leading-dash refs
    assert.equal(await changedBetween(repo, '--all', 'HEAD'), null);
    assert.equal(await changedBetween(repo, 'HEAD', '--all'), null);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});

test('M3 #13: forecast() uses canonical cache key (order-independent) and handles >4 concurrent overlapping pairs', async () => {
  const repo = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-m3-forecast-'));
  try {
    gitSync(repo, ['init', '-b', 'main']);
    fs.writeFileSync(path.join(repo, 'shared.txt'), 'base line\n');
    gitSync(repo, ['add', 'shared.txt']);
    gitSync(repo, ['commit', '-m', 'base']);

    // Create 5 conflicting branches -> 10 overlapping pairs (> concurrency cap 4)
    const rows = [];
    for (let i = 1; i <= 5; i++) {
      gitSync(repo, ['checkout', '-b', `b${i}`, 'main']);
      fs.writeFileSync(path.join(repo, 'shared.txt'), `branch ${i} edit\n`);
      gitSync(repo, ['commit', '-am', `edit ${i}`]);
      const head = gitSync(repo, ['rev-parse', 'HEAD']);
      rows.push({ name: `wt-${i}`, main: false, head, ahead: 1, files: ['shared.txt'] });
    }
    gitSync(repo, ['checkout', 'main']);

    // Forward order: all 10 pairs clash on shared.txt
    const clashesForward = await forecast(repo, rows);
    assert.equal(clashesForward.length, 10);
    for (const c of clashesForward) assert.deepEqual(c.files, ['shared.txt']);

    // Reversed order hits canonical cache and finds the same 10 clashes
    const clashesReverse = await forecast(repo, [...rows].reverse());
    assert.equal(clashesReverse.length, 10);

    // Identical head commits do not produce false clashes
    const dupHead = await forecast(repo, [
      { name: 'same-a', main: false, head: rows[0].head, ahead: 1, files: ['shared.txt'] },
      { name: 'same-b', main: false, head: rows[0].head, ahead: 1, files: ['shared.txt'] },
    ]);
    assert.deepEqual(dupHead, []);

    // Leading-dash head is safely ignored
    const dashHead = await forecast(repo, [
      { name: 'bad', main: false, head: '--write-tree', ahead: 1, files: ['shared.txt'] },
      rows[0],
    ]);
    assert.deepEqual(dashHead, []);
  } finally {
    fs.rmSync(repo, { recursive: true, force: true });
  }
});

test('M3 #13: mergeCommand() safely POSIX single-quotes refs, neutralizes shell injection, and stays isomorphic', () => {
  // Basic & fallback
  assert.equal(mergeCommand({ branch: 'feat/auth' }, 'main'), "git merge --no-ff -- 'feat/auth'  # into main");
  assert.equal(mergeCommand({ worktree: 'wt-1' }), "git merge --no-ff -- 'wt-1'");
  assert.equal(mergeCommand({}), "git merge --no-ff -- ''");

  // Single quotes & leading dash & metachars
  assert.equal(mergeCommand({ branch: "feat'bar" }, 'main'), "git merge --no-ff -- 'feat'\\''bar'  # into main");
  assert.equal(mergeCommand({ branch: '--strategy=evil' }, 'main'), "git merge --no-ff -- '--strategy=evil'  # into main");

  // Newline breakout in `base` is flattened onto the comment line
  const withNewlineBase = mergeCommand({ branch: 'feat' }, 'main\nrm -rf /\r\necho pwned');
  assert.ok(!withNewlineBase.includes('\n') && !withNewlineBase.includes('\r'));
  assert.equal(withNewlineBase, "git merge --no-ff -- 'feat'  # into main rm -rf / echo pwned");

  // Verify via real POSIX `sh -c` that metacharacters are passed literally, never executed
  const evilRef = "$(echo PWNED); `echo PWNED2` 'quoted' | cat";
  const cmd = mergeCommand({ branch: evilRef }, 'main\necho PWNED3');
  // Replace leading `git merge --no-ff --` with `printf '%s' --` to inspect the literal arg `sh` passes
  const probe = cmd.replace(/^git merge --no-ff -- /, "printf '%s' ");
  const out = execFileSync('sh', ['-c', probe], { encoding: 'utf8' });
  assert.equal(out, evilRef);

  // Isomorphic guard: core/merges.js must have zero Node built-in imports
  const mergesSrc = fs.readFileSync(path.join(ROOT, 'core', 'merges.js'), 'utf8');
  assert.ok(!mergesSrc.includes('node:'), 'core/merges.js must not import node:* modules');
  assert.ok(!/\brequire\s*\(/.test(mergesSrc), 'core/merges.js must not use require()');
});
