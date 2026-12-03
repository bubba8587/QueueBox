// M2 unit & integration tests: core/store.js, core/daemon.js, core/launch.js, core/ptyrun.py, core/files.js, core/identity.js.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { openStore, remoteStore } from '../core/store.js';
import { makeEvent, HUMAN } from '../core/model.js';
import { ensureServer, runningServer, stopServer } from '../core/daemon.js';
import { typeInto, sanitizePtyText, startSession, wakeSession } from '../core/launch.js';
import { gitFiles, changedFiles } from '../core/files.js';
import * as identity from '../core/identity.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PTYRUN = path.join(ROOT, 'core', 'ptyrun.py');

function makeTempBoard(boardObj = null) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-m2-'));
  const boardDir = path.join(dir, '.queuebox');
  fs.mkdirSync(boardDir, { recursive: true });
  const board = boardObj || {
    name: `M2 Test ${path.basename(dir)}`,
    districts: [{ id: 'd', name: 'District' }],
    blocks: [{ id: 'b', name: 'Block', district: 'd', paths: ['src/**'] }],
  };
  fs.writeFileSync(path.join(boardDir, 'board.json'), `${JSON.stringify(board, null, 2)}\n`);
  return { dir, boardDir, board };
}

function listenHttp(handler) {
  return new Promise((resolve) => {
    const server = http.createServer(handler);
    server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` }));
  });
}

function closeServer(server) {
  return new Promise((resolve) => server.close(resolve));
}

// --- core/store.js ---

test('store: sourceStamp caches board.json and invalidates on board.json or source file changes', () => {
  const { dir, boardDir } = makeTempBoard({
    name: 'Cache Test',
    districts: [{ id: 'd', name: 'D' }],
    blocks: [{ id: 'b', name: 'B', district: 'd', paths: ['**'] }],
    sources: [{ type: 'markdown-checklist', file: 'TODO.md' }],
  });
  const todoPath = path.join(dir, 'TODO.md');
  fs.writeFileSync(todoPath, '- [ ] First checklist item\n');
  try {
    const store = openStore(boardDir, { cwd: dir });
    const b1 = store.board();
    assert.equal(b1.name, 'Cache Test');
    assert.equal(b1.items.length, 1);

    // Calling board() again returns the exact same cached object reference (no re-resolve).
    const b2 = store.board();
    assert.strictEqual(b2, b1);

    // Editing the imported source file invalidates the cache even though board.json is untouched.
    fs.writeFileSync(todoPath, '- [ ] First checklist item\n- [ ] Second checklist item\n');
    const b3 = store.board();
    assert.notStrictEqual(b3, b1);
    assert.equal(b3.items.length, 2);

    // Editing board.json invalidates the cache as well.
    const cfg = JSON.parse(fs.readFileSync(path.join(boardDir, 'board.json'), 'utf8'));
    cfg.name = 'Cache Test Renamed';
    fs.writeFileSync(path.join(boardDir, 'board.json'), `${JSON.stringify(cfg, null, 2)}\n`);
    const b4 = store.board();
    assert.notStrictEqual(b4, b3);
    assert.equal(b4.name, 'Cache Test Renamed');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('store: sourceStamp invalidates on rapid same-size atomic rename of board.json', () => {
  const { dir, boardDir, board } = makeTempBoard({
    name: 'Board-0000',
    districts: [{ id: 'd', name: 'D' }],
    blocks: [{ id: 'b', name: 'B', district: 'd', paths: ['**'] }],
  });
  try {
    const store = openStore(boardDir, { cwd: dir });
    assert.equal(store.board().name, 'Board-0000');

    for (let i = 1; i <= 10; i++) {
      const nextName = `Board-${String(i).padStart(4, '0')}`;
      const next = { ...board, name: nextName };
      const tmp = path.join(boardDir, `board.json.tmp-${i}`);
      fs.writeFileSync(tmp, `${JSON.stringify(next, null, 2)}\n`);
      fs.renameSync(tmp, store.boardPath);
      assert.equal(store.board().name, nextName, `iteration ${i} must invalidate boardCache on same-size atomic rename`);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('store: withLockAsync / commitAsync / writeBoardAsync work concurrently without blocking the event loop', async () => {
  const { dir, boardDir } = makeTempBoard();
  try {
    const store = openStore(boardDir, { cwd: dir });

    // Hold the lock asynchronously and verify timers still fire while another caller waits.
    let ticks = 0;
    const interval = setInterval(() => { ticks++; }, 10);
    try {
      const order = [];
      const first = store.withLockAsync(async () => {
        order.push('first-start');
        await new Promise((r) => setTimeout(r, 80));
        order.push('first-end');
        return 'ok1';
      });
      await new Promise((r) => setTimeout(r, 15));
      const second = store.withLockAsync(async () => {
        order.push('second');
        return 'ok2';
      });
      const [r1, r2] = await Promise.all([first, second]);
      assert.deepEqual([r1, r2], ['ok1', 'ok2']);
      assert.deepEqual(order, ['first-start', 'first-end', 'second']);
      assert.ok(ticks >= 2, `event loop should not be blocked during async lock wait (ticks=${ticks})`);
    } finally {
      clearInterval(interval);
    }

    // Concurrent commitAsync calls serialize cleanly without losing events.
    const st = store.state();
    const results = await Promise.all([
      store.commitAsync([makeEvent(st, 'item.add', HUMAN, { item: { kind: 'task', title: 'Async A', block: 'b' } })]),
      store.commitAsync([makeEvent(st, 'item.add', HUMAN, { item: { kind: 'task', title: 'Async B', block: 'b' } })]),
      store.commitAsync([makeEvent(st, 'item.add', HUMAN, { item: { kind: 'task', title: 'Async C', block: 'b' } })]),
    ]);
    const ids = new Set(results.map((r) => r.events[0].item.id));
    assert.equal(ids.size, 3);
    assert.equal(Object.keys(store.state().items).length, 3);

    // writeBoardAsync reshapes board and appends board.change.
    const res = await store.writeBoardAsync({ op: 'rename', kind: 'block', id: 'b', name: 'Renamed Async' }, HUMAN);
    assert.equal(res.board.blocks[0].name, 'Renamed Async');
    assert.equal(res.event.type, 'board.change');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('store: commit and commitAsync never reuse deleted item IDs', async () => {
  const { dir, boardDir } = makeTempBoard();
  try {
    const store = openStore(boardDir, { cwd: dir });
    const e1 = makeEvent(store.state(), 'item.add', HUMAN, { item: { kind: 'task', title: 'First', block: 'b' } });
    store.commit([e1]);
    const deletedId = e1.item.id;
    store.commit([makeEvent(store.state(), 'item.delete', HUMAN, { item: deletedId })]);
    assert.ok(store.state().deleted.includes(deletedId));

    // Submitting an item.add with the deleted ID must regenerate a fresh ID (sync & async).
    const dupSync = makeEvent(store.state(), 'item.add', HUMAN, { item: { id: deletedId, kind: 'task', title: 'Dup sync', block: 'b' } });
    const rSync = store.commit([dupSync]);
    assert.notEqual(rSync.events[0].item.id, deletedId);

    const dupAsync = makeEvent(store.state(), 'item.add', HUMAN, { item: { id: deletedId, kind: 'task', title: 'Dup async', block: 'b' } });
    const rAsync = await store.commitAsync([dupAsync]);
    assert.notEqual(rAsync.events[0].item.id, deletedId);
    assert.notEqual(rAsync.events[0].item.id, rSync.events[0].item.id);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('store: breakIfStale cleans up stale .lock.done-* markers while keeping recent ones', () => {
  const { dir, boardDir } = makeTempBoard();
  try {
    const store = openStore(boardDir, { cwd: dir });
    fs.mkdirSync(store.live, { recursive: true });
    // Create a stale lock owned by a non-existent PID so breakIfStale runs.
    fs.writeFileSync(store.lockPath, JSON.stringify({ pid: 99999999, host: os.hostname(), nonce: 'dead', ts: Date.now() - 120_000 }));
    const oldDone = `${store.lockPath}.done-oldmarker`;
    const newDone = `${store.lockPath}.done-newmarker`;
    fs.writeFileSync(oldDone, '');
    fs.writeFileSync(newDone, '');
    const past = new Date(Date.now() - 120_000);
    fs.utimesSync(oldDone, past, past);

    const ran = store.withLock(() => 'acquired');
    assert.equal(ran, 'acquired');
    assert.equal(fs.existsSync(oldDone), false, 'stale .lock.done-* should be unlinked');
    assert.equal(fs.existsSync(newDone), true, 'recent .lock.done-* should be kept');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('store: writeBoard rolls back board.json and cleans up tmp files if log append fails', () => {
  const { dir, boardDir } = makeTempBoard();
  try {
    const store = openStore(boardDir, { cwd: dir });
    const original = fs.readFileSync(store.boardPath, 'utf8');
    // Force appendLocked to fail by placing a directory at eventsPath.
    fs.mkdirSync(store.eventsPath, { recursive: true });

    assert.throws(() => {
      store.writeBoard({ op: 'rename', kind: 'block', id: 'b', name: 'Should Rollback' }, HUMAN);
    });

    assert.equal(fs.readFileSync(store.boardPath, 'utf8'), original, 'board.json must be restored on rollback');
    const leftoverTmp = fs.readdirSync(boardDir).filter((f) => f.endsWith('.tmp'));
    assert.deepEqual(leftoverTmp, [], 'no .tmp files should remain after failure');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('store: remoteStore checks r.ok, handles non-JSON errors, times out, and supports load({ refresh })', async () => {
  let mode = 'ok';
  let boardName = 'Remote v1';
  const { server, url } = await listenHttp((req, res) => {
    if (mode === 'hang') return; // intentionally never respond
    if (mode === 'json-401') {
      res.writeHead(401, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ error: 'Token required.' }));
      return;
    }
    if (mode === 'html-502') {
      res.writeHead(502, { 'content-type': 'text/html' });
      res.end('<html>Bad Gateway</html>');
      return;
    }
    if (req.url === '/api/board') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify({ name: boardName, districts: [{ id: 'd', name: 'D' }], blocks: [{ id: 'b', name: 'B', district: 'd', paths: ['**'] }] }));
      return;
    }
    if (req.url === '/api/events') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify([]));
      return;
    }
    res.writeHead(404);
    res.end('Not found');
  });

  try {
    // Normal load + cache + refresh
    const rs = remoteStore(url, '', { timeoutMs: 500 });
    const first = await rs.load();
    assert.equal(first.board.name, 'Remote v1');
    boardName = 'Remote v2';
    assert.equal((await rs.load()).board.name, 'Remote v1', 'cached without refresh');
    assert.equal((await rs.load({ refresh: true })).board.name, 'Remote v2', 'refreshes when requested');

    // JSON error body
    mode = 'json-401';
    await assert.rejects(rs.load({ refresh: true }), (err) => err.message.includes('Token required') && err.status === 401);

    // Non-JSON error body includes HTTP status
    mode = 'html-502';
    await assert.rejects(rs.load({ refresh: true }), (err) => err.message.includes('502') && err.status === 502);

    // Timeout / AbortSignal
    mode = 'hang';
    const fast = remoteStore(url, '', { timeoutMs: 120 });
    await assert.rejects(fast.load(), (err) => err.name === 'TimeoutError' || err.name === 'AbortError');
  } finally {
    await closeServer(server);
  }
});

test('store: remoteStore.commit() on cold cache does not duplicate committed events', async () => {
  const board = {
    name: 'Cold Commit Test',
    districts: [{ id: 'd', name: 'D' }],
    blocks: [{ id: 'b', name: 'B', district: 'd', paths: ['**'] }],
  };
  const log = [];
  const { server, url } = await listenHttp((req, res) => {
    if (req.url === '/api/board') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(board));
      return;
    }
    if (req.url === '/api/events') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end(JSON.stringify(log));
      return;
    }
    if (req.url === '/api/commit' && req.method === 'POST') {
      let raw = '';
      req.on('data', (c) => { raw += c; });
      req.on('end', () => {
        const { events } = JSON.parse(raw);
        log.push(...events);
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ accepted: events }));
      });
      return;
    }
    res.writeHead(404);
    res.end('Not found');
  });

  try {
    // Cold cache: commit() called before load()
    const rs = remoteStore(url, '', { timeoutMs: 2000 });
    const ev1 = { id: 'ev-1', type: 'note', by: HUMAN, ts: 1, text: 'first note' };
    const r1 = await rs.commit([ev1]);
    assert.equal(r1.events.length, 1);
    assert.equal(r1.state.notes.length, 1, 'cold-cache commit must not duplicate events in returned state');
    assert.equal((await rs.load()).events.length, 1, 'cold-cache commit must not duplicate events in cached.events');

    // Warm cache: subsequent commit() appends cleanly
    const ev2 = { id: 'ev-2', type: 'note', by: HUMAN, ts: 2, text: 'second note' };
    const r2 = await rs.commit([ev2]);
    assert.equal(r2.state.notes.length, 2, 'warm-cache commit should include both events');
    assert.equal((await rs.load()).events.length, 2);
  } finally {
    await closeServer(server);
  }
});

// --- core/daemon.js ---

test('daemon: QUEUEBOX_TOKEN auth works in answers() and ensureServer() does not duplicate servers', async () => {
  const { dir, boardDir } = makeTempBoard();
  const prevToken = process.env.QUEUEBOX_TOKEN;
  process.env.QUEUEBOX_TOKEN = 'm2-secret-token';
  try {
    const first = await ensureServer(boardDir);
    assert.equal(first.started, true);
    const second = await ensureServer(boardDir);
    assert.equal(second.started, false);
    assert.equal(second.pid, first.pid);
    assert.equal(second.port, first.port);
    assert.ok(await runningServer(boardDir));
    assert.equal(await stopServer(boardDir), true);
  } finally {
    await stopServer(boardDir);
    if (prevToken === undefined) delete process.env.QUEUEBOX_TOKEN;
    else process.env.QUEUEBOX_TOKEN = prevToken;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('daemon: concurrent ensureServer() calls serialize via .server.lock and spawn only one server', async () => {
  const { dir, boardDir } = makeTempBoard();
  const port = await new Promise((resolve) => {
    const s = net.createServer().listen(0, '127.0.0.1', () => {
      const p = s.address().port;
      s.close(() => resolve(p));
    });
  });
  try {
    const [a, b] = await Promise.all([ensureServer(boardDir, { port }), ensureServer(boardDir, { port })]);
    assert.equal(a.pid, b.pid);
    assert.equal(a.port, b.port);
    assert.equal([a.started, b.started].filter(Boolean).length, 1, 'exactly one caller should spawn the server');
    const leftoverTmp = fs.readdirSync(path.join(boardDir, 'live')).filter((f) => f.endsWith('.tmp'));
    assert.deepEqual(leftoverTmp, [], 'atomic server.json write leaves no .tmp files');
  } finally {
    await stopServer(boardDir);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('daemon: a server slow to answer is left starting, and stopServer stops one too busy to answer (B10, B8)', async () => {
  const { dir, boardDir } = makeTempBoard();
  try {
    // No checks: ensureServer can't have seen it answer, so it reports it still starting and keeps its record.
    const srv = await ensureServer(boardDir, { wait: true, waitChecks: 0 });
    assert.equal(srv.started, true);
    assert.equal(srv.ready, false);
    assert.equal(JSON.parse(fs.readFileSync(path.join(boardDir, 'live', 'server.json'), 'utf8')).pid, srv.pid);
    assert.doesNotThrow(() => process.kill(srv.pid, 0));
    // Still starting, it counts as running: a second start doesn't race it for the port.
    assert.equal((await ensureServer(boardDir, { wait: false })).pid, srv.pid);
    // Frozen, it can't answer: it is still this board's server, and qb down still stops it.
    process.kill(srv.pid, 'SIGSTOP');
    assert.equal(await stopServer(boardDir), true);
    assert.throws(() => process.kill(srv.pid, 0));
    assert.equal(JSON.parse(fs.readFileSync(path.join(boardDir, 'live', 'server.json'), 'utf8')).pid, null);
  } finally {
    await stopServer(boardDir);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('daemon: stopServer verifies server identity and does not kill an unrelated process', async () => {
  const { dir, boardDir } = makeTempBoard();
  const sleeper = spawn(process.execPath, ['-e', 'setTimeout(() => {}, 30000)'], { stdio: 'ignore' });
  try {
    // Pick an unused port so answers() returns false.
    const unusedPort = await new Promise((resolve) => {
      const s = net.createServer().listen(0, '127.0.0.1', () => {
        const p = s.address().port;
        s.close(() => resolve(p));
      });
    });
    fs.mkdirSync(path.join(boardDir, 'live'), { recursive: true });
    fs.writeFileSync(
      path.join(boardDir, 'live', 'server.json'),
      JSON.stringify({ pid: sleeper.pid, port: unusedPort, url: `http://127.0.0.1:${unusedPort}` }),
    );
    const stopped = await stopServer(boardDir);
    assert.equal(stopped, false);
    // The unrelated process must still be alive.
    assert.doesNotThrow(() => process.kill(sleeper.pid, 0));
    const info = JSON.parse(fs.readFileSync(path.join(boardDir, 'live', 'server.json'), 'utf8'));
    assert.equal(info.pid, null);
  } finally {
    try { sleeper.kill('SIGKILL'); } catch {}
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('daemon: withServerLock breaks stale locks cleanly and does not delete a live lock', async () => {
  const { dir, boardDir } = makeTempBoard();
  const liveDir = path.join(boardDir, 'live');
  const lockPath = path.join(liveDir, '.server.lock');
  try {
    fs.mkdirSync(liveDir, { recursive: true });

    // 1. Stale lock (dead PID) is broken cleanly with no leftover .stale-* files.
    fs.writeFileSync(
      lockPath,
      JSON.stringify({ pid: 99999999, host: os.hostname(), nonce: 'stale-dead-pid', ts: Date.now() - 120_000 }),
    );
    const started = await ensureServer(boardDir);
    assert.equal(started.started, true);
    const staleLeftovers = fs.readdirSync(liveDir).filter((f) => f.includes('.stale-'));
    assert.deepEqual(staleLeftovers, [], 'stale-lock rename-aside must clean up .stale-* files');
    assert.equal(await stopServer(boardDir), true);

    // 2. Live lock (our own running PID, fresh timestamp) is NOT deleted while held.
    const liveNonce = 'live-holder-nonce';
    fs.writeFileSync(
      lockPath,
      JSON.stringify({ pid: process.pid, host: os.hostname(), nonce: liveNonce, ts: Date.now() }),
    );
    let heldStillIntact = false;
    const waiter = ensureServer(boardDir);
    await new Promise((r) => setTimeout(r, 120));
    const current = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
    heldStillIntact = current.nonce === liveNonce;
    fs.rmSync(lockPath, { force: true });

    const afterRelease = await waiter;
    assert.equal(heldStillIntact, true, 'live .server.lock must not be deleted by a waiting ensureServer()');
    assert.equal(afterRelease.started, true);
  } finally {
    await stopServer(boardDir);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// --- core/launch.js ---

test('launch: typeInto strips C0/C1 control chars, caps length, and cleans up timer on close', async () => {
  assert.equal(sanitizePtyText('hello\x03\rid\x04\x1a\x1b[31m\x7f\x9bworld\nnext'), 'hello id[31mworld next');
  assert.equal(sanitizePtyText('a'.repeat(5000)).length, 4096);

  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-typeinto-'));
  const sock = path.join(dir, 'test.sock');
  let received = '';
  const server = net.createServer((conn) => {
    conn.on('data', (chunk) => { received += chunk.toString('utf8'); });
  });
  await new Promise((resolve) => server.listen(sock, resolve));
  try {
    await typeInto(sock, 'hello\x03\rid\x1b[31m\x04\nline2', { enterAfterMs: 30 });
    await new Promise((r) => setTimeout(r, 30));
    // Only the final trailing \r should be present, no embedded \r or control chars.
    assert.equal(received, 'hello id[31m line2\r');

    // Length cap test
    received = '';
    await typeInto(sock, 'x'.repeat(5000), { enterAfterMs: 20 });
    await new Promise((r) => setTimeout(r, 30));
    assert.equal(received.length, 4097); // 4096 + trailing \r
  } finally {
    await closeServer(server);
  }

  // Socket closes immediately after connect -> timer cleared, rejects cleanly without hanging.
  const closeSock = path.join(dir, 'close.sock');
  const closeSrv = net.createServer((conn) => conn.destroy());
  await new Promise((resolve) => closeSrv.listen(closeSock, resolve));
  try {
    await assert.rejects(typeInto(closeSock, 'hello', { enterAfterMs: 500, timeoutMs: 2000 }), /terminal has closed/);
  } finally {
    await closeServer(closeSrv);
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('launch: startSession and wakeSession guard leading dashes and pass -- option terminators', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-claude-mock-'));
  const mockClaude = path.join(dir, 'mock-claude.mjs');
  const logArgs = path.join(dir, 'args.jsonl');
  fs.writeFileSync(
    mockClaude,
    `#!${process.execPath}\nimport fs from 'node:fs';\nfs.appendFileSync(${JSON.stringify(logArgs)}, JSON.stringify(process.argv.slice(2)) + '\\n');\nconsole.log('abcdef12');\n`,
    { mode: 0o755 },
  );
  try {
    const started = await startSession({ cwd: dir, name: '---evil-board', cli: 'qb', claude: mockClaude });
    assert.equal(started.name, 'evil-board');
    assert.equal(started.id, 'abcdef12');

    await wakeSession({ id: 'sess1', sessionId: 'full-sess-1', cwd: dir }, 'wake up', { claude: mockClaude });
    await assert.rejects(
      wakeSession({ id: '--evil', sessionId: 'full-sess-1', cwd: dir }, 'wake up', { claude: mockClaude }),
      /Invalid session identifier/,
    );

    const calls = fs.readFileSync(logArgs, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
    assert.equal(calls.length, 3);
    assert.deepEqual(calls[0].slice(0, 4), ['--bg', '--name', 'evil-board', '--']);
    assert.deepEqual(calls[1], ['stop', 'sess1']);
    assert.deepEqual(calls[2], ['--bg', '--resume', 'full-sess-1', '--', 'wake up']);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// --- core/ptyrun.py ---

test('ptyrun.py: creates 0o700 dir + 0o600 socket, survives abrupt client disconnect, and handles SIGTERM', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-pty-m2-'));
  const sockDir = path.join(dir, 'ptys');
  const sock = path.join(sockDir, 'a1.sock');
  const out = path.join(dir, 'out.txt');
  const relay = spawn(
    'python3',
    [PTYRUN, sock, 'sh', '-c', `read line; printf '%s' "$line" > ${JSON.stringify(out)}`],
    { stdio: ['ignore', 'ignore', 'pipe'] },
  );
  let stderr = '';
  relay.stderr.on('data', (c) => { stderr += c.toString('utf8'); });
  try {
    for (let i = 0; i < 250 && !fs.existsSync(sock); i++) await new Promise((r) => setTimeout(r, 40));
    assert.equal(fs.existsSync(sock), true, `socket should exist (stderr=${stderr})`);
    assert.equal(fs.statSync(sockDir).mode & 0o777, 0o700, 'ptys dir must be 0o700');
    assert.equal(fs.statSync(sock).mode & 0o777, 0o600, 'pty socket must be 0o600');

    // Abrupt client disconnect must NOT crash the relay.
    await new Promise((resolve) => {
      const c = net.createConnection(sock, () => {
        c.destroy();
        setTimeout(resolve, 40);
      });
      c.on('error', () => resolve());
    });

    // Relay is still alive and accepts a normal wake.
    await typeInto(sock, 'survived-disconnect', { enterAfterMs: 40 });
    const exitCode = await new Promise((resolve) => relay.on('exit', resolve));
    assert.equal(exitCode, 0);
    assert.equal(fs.readFileSync(out, 'utf8'), 'survived-disconnect');
    assert.equal(fs.existsSync(sock), false);
  } finally {
    try { relay.kill('SIGKILL'); } catch {}
  }

  // SIGTERM cleanly unlinks socket and exits 0.
  const sock2 = path.join(sockDir, 'term.sock');
  const relay2 = spawn('python3', [PTYRUN, sock2, 'sh', '-c', 'sleep 30'], { stdio: ['ignore', 'ignore', 'ignore'] });
  try {
    for (let i = 0; i < 250 && !fs.existsSync(sock2); i++) await new Promise((r) => setTimeout(r, 40));
    assert.equal(fs.existsSync(sock2), true);
    relay2.kill('SIGTERM');
    const code = await new Promise((resolve) => relay2.on('exit', resolve));
    assert.equal(code, 0);
    assert.equal(fs.existsSync(sock2), false, 'SIGTERM must unlink the socket in finally');
  } finally {
    try { relay2.kill('SIGKILL'); } catch {}
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('ptyrun.py: enforces MAX_CLIENTS cap without crashing', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-pty-cap-'));
  const sock = path.join(dir, 'ptys', 'cap.sock');
  const relay = spawn('python3', [PTYRUN, sock, 'sh', '-c', 'sleep 30'], { stdio: ['ignore', 'ignore', 'ignore'] });
  const conns = [];
  try {
    for (let i = 0; i < 250 && !fs.existsSync(sock); i++) await new Promise((r) => setTimeout(r, 40));
    assert.equal(fs.existsSync(sock), true);

    // Open 16 concurrent connections (MAX_CLIENTS = 16).
    for (let i = 0; i < 16; i++) {
      const c = await new Promise((resolve, reject) => {
        const s = net.createConnection(sock, () => resolve(s));
        s.once('error', reject);
      });
      conns.push(c);
    }
    // Give relay a moment to accept all 16.
    await new Promise((r) => setTimeout(r, 60));

    // The 17th connection should be closed by the relay due to MAX_CLIENTS cap.
    const extraClosed = await new Promise((resolve) => {
      const extra = net.createConnection(sock);
      const timer = setTimeout(() => { extra.destroy(); resolve(false); }, 1000);
      extra.on('close', () => { clearTimeout(timer); resolve(true); });
      extra.on('error', () => { clearTimeout(timer); resolve(true); });
    });
    assert.equal(extraClosed, true, '17th client should be closed when MAX_CLIENTS is reached');
    // Relay itself must still be running.
    assert.doesNotThrow(() => process.kill(relay.pid, 0));
  } finally {
    for (const c of conns) c.destroy();
    relay.kill('SIGTERM');
    await new Promise((resolve) => relay.on('exit', resolve));
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('ptyrun.py: double SIGTERM and SIGHUP+SIGTERM still reap stubborn child and unlink socket', async () => {
  for (const [label, sig1, sig2] of [
    ['double-SIGTERM', 'SIGTERM', 'SIGTERM'],
    ['SIGHUP+SIGTERM', 'SIGHUP', 'SIGTERM'],
  ]) {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-pty-reenter-'));
    const sock = path.join(dir, 'ptys', 'stubborn.sock');
    const pidFile = path.join(dir, 'child.pid');
    const childCode = [
      'import os, signal, time',
      'signal.signal(signal.SIGTERM, signal.SIG_IGN)',
      'signal.signal(signal.SIGHUP, signal.SIG_IGN)',
      `open(${JSON.stringify(pidFile)}, "w").write(str(os.getpid()))`,
      'time.sleep(30)',
    ].join('; ');
    const relay = spawn('python3', [PTYRUN, sock, 'python3', '-c', childCode], {
      stdio: ['ignore', 'ignore', 'ignore'],
    });
    let childPid = 0;
    try {
      // The pid file exists a moment before the pid is in it (open, then write), so wait for the pid itself; and
      // two Pythons can take seconds to start under a loaded machine (B13).
      const pidWritten = () => fs.existsSync(pidFile) && Number(fs.readFileSync(pidFile, 'utf8').trim()) > 0;
      for (let i = 0; i < 250 && (!fs.existsSync(sock) || !pidWritten()); i++) {
        await new Promise((r) => setTimeout(r, 40));
      }
      assert.equal(fs.existsSync(sock), true, `${label}: socket should exist`);
      childPid = Number(fs.readFileSync(pidFile, 'utf8').trim());
      assert.ok(childPid > 0, `${label}: child pid should be recorded`);

      relay.kill(sig1);
      await new Promise((r) => setTimeout(r, 150));
      try { relay.kill(sig2); } catch {}

      const exitCode = await new Promise((resolve) => relay.on('exit', resolve));
      assert.equal(exitCode, 0, `${label}: relay should exit 0`);
      assert.equal(fs.existsSync(sock), false, `${label}: sock_path must be unlinked`);

      // Stubborn child must have been SIGKILLed and reaped (not orphaned alive).
      let childAlive = false;
      try {
        process.kill(childPid, 0);
        childAlive = true;
      } catch (err) {
        childAlive = err.code === 'EPERM';
      }
      assert.equal(childAlive, false, `${label}: stubborn child pid=${childPid} must not be orphaned alive`);
    } finally {
      if (childPid > 0) {
        try { process.kill(childPid, 'SIGKILL'); } catch {}
      }
      try { relay.kill('SIGKILL'); } catch {}
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

// --- core/files.js & core/identity.js ---

test('files: walk() survives unreadable directories and changedFiles() works in git repo', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-files-m2-'));
  const secretDir = path.join(dir, 'noaccess');
  try {
    fs.writeFileSync(path.join(dir, 'ok.txt'), 'hello\n');
    fs.mkdirSync(secretDir);
    fs.writeFileSync(path.join(secretDir, 'hidden.txt'), 'secret\n');
    fs.chmodSync(secretDir, 0o000);

    // Not a git repo, so gitFiles falls back to walk().
    const files = gitFiles(dir);
    assert.ok(files.includes('ok.txt'));

    // Restore permissions so cleanup works, then initialize a git repo to test changedFiles().
    fs.chmodSync(secretDir, 0o755);
    execFileSync('git', ['init', '-q'], { cwd: dir });
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: dir });
    execFileSync('git', ['config', 'user.name', 'Test'], { cwd: dir });
    execFileSync('git', ['add', 'ok.txt'], { cwd: dir });
    execFileSync('git', ['commit', '-q', '-m', 'init'], { cwd: dir });
    fs.writeFileSync(path.join(dir, 'ok.txt'), 'changed\n');
    fs.writeFileSync(path.join(dir, 'new.txt'), 'untracked\n');

    const changed = changedFiles(dir);
    assert.ok(changed.includes('ok.txt'));
    assert.ok(changed.includes('new.txt'));
  } finally {
    try { fs.chmodSync(secretDir, 0o755); } catch {}
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('identity: exports work and no unused safeId import remains', () => {
  assert.equal(typeof identity.whoAmI, 'function');
  assert.equal(identity.sessionAgentId('ABC12345-xyz'), 'cc-abc12345');
  const src = fs.readFileSync(path.join(ROOT, 'core', 'identity.js'), 'utf8');
  assert.equal(/\bsafeId\b/.test(src), false, 'safeId should not be imported in core/identity.js');
});
