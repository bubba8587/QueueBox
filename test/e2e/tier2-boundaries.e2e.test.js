// Tier 2 E2E: Boundaries, corner cases, and security/negative tests.

import { describe, test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import {
  REPO_ROOT,
  createTempRepo,
  runCli,
  startServer,
  rawHttpRequest,
} from './helpers.js';
import { typeInto } from '../../core/launch.js';

describe('Tier 2 — Boundaries, Corner Cases & Security', () => {
  test('1. Static path traversal returns 404 (SR-01)', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());
    const srv = await startServer(repo.boardDir);
    t.after(() => srv.close());

    for (const badPath of [
      '/ui/%2e%2e/package.json',
      '/ui/%2e%2e/server.js',
      '/core/%2e%2e/.queuebox/live/events.jsonl',
      '/ui/..%2fpackage.json',
    ]) {
      const res = await rawHttpRequest(srv.port, { path: badPath });
      assert.equal(res.status, 404, `expected 404 for traversal path ${badPath}, got ${res.status}`);
    }
  });

  test('2. Malformed URL / percent-encoding returns 400 without crashing server (ARCH-12 / SR-05)', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());
    const srv = await startServer(repo.boardDir);
    t.after(() => srv.close());

    for (const badPath of ['/%ZZ', '/ui/%E0%A4%A']) {
      const res = await rawHttpRequest(srv.port, { path: badPath });
      assert.equal(res.status, 400, `expected 400 for malformed path ${badPath}, got ${res.status}: ${res.body}`);
    }

    // Server remains healthy afterward
    const ok = await rawHttpRequest(srv.port, { path: '/api/board' });
    assert.equal(ok.status, 200);
  });

  test('3. Request body >1MB returns HTTP 413 and server stays responsive (ARCH-11 / SR-10)', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());
    const srv = await startServer(repo.boardDir);
    t.after(() => srv.close());

    const bigBody = Buffer.from(JSON.stringify({ events: [{ type: 'note', text: 'x'.repeat(1_200_000) }] }), 'utf8');
    // Stream over a raw TCP socket so we always read the server's HTTP 413 response line
    // even if the server closes the connection mid-write (which would cause EPIPE/ECONNRESET on write).
    const rawResp = await new Promise((resolve, reject) => {
      const sock = net.connect({ host: '127.0.0.1', port: srv.port });
      const chunks = [];
      let settled = false;
      const done = (fn, val) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        fn(val);
      };
      const timer = setTimeout(() => {
        sock.destroy();
        done(reject, new Error('HTTP 413 raw socket request timed out'));
      }, 8000);

      sock.on('data', (c) => chunks.push(c));
      sock.on('end', () => done(resolve, Buffer.concat(chunks).toString('utf8')));
      sock.on('close', () => done(resolve, Buffer.concat(chunks).toString('utf8')));
      sock.on('error', (err) => {
        if (err.code === 'ECONNRESET' || err.code === 'EPIPE') {
          done(resolve, Buffer.concat(chunks).toString('utf8'));
        } else {
          done(reject, err);
        }
      });
      sock.on('connect', () => {
        const headers =
          `POST /api/commit HTTP/1.1\r\n` +
          `Host: 127.0.0.1:${srv.port}\r\n` +
          `Content-Type: application/json\r\n` +
          `X-Queuebox: 1\r\n` +
          `Content-Length: ${bigBody.length}\r\n` +
          `Connection: close\r\n\r\n`;
        sock.write(headers);
        const chunkSize = 64 * 1024;
        let offset = 0;
        const pump = () => {
          while (offset < bigBody.length && !sock.destroyed && !sock.writableEnded) {
            const slice = bigBody.subarray(offset, offset + chunkSize);
            offset += slice.length;
            if (!sock.write(slice)) {
              sock.once('drain', pump);
              return;
            }
          }
          if (!sock.destroyed && !sock.writableEnded) sock.end();
        };
        pump();
      });
    });

    const statusMatch = rawResp.match(/^HTTP\/1\.[01]\s+(\d{3})\b/);
    const statusCode = statusMatch ? Number(statusMatch[1]) : null;
    assert.equal(statusCode, 413, `expected HTTP 413 on the wire for >1MB body, got status=${statusCode}, raw=${JSON.stringify(rawResp.slice(0, 200))}`);

    // Server must still respond cleanly to subsequent requests
    const after = await rawHttpRequest(srv.port, { path: '/api/board' });
    assert.equal(after.status, 200);
  });

  test('4. Token auth (401/200), /api/health, and security headers (SR-07, SR-08)', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());
    const secret = 's3cr3t-e2e-token-value';
    const srv = await startServer(repo.boardDir, { token: secret });
    t.after(() => srv.close());

    // Missing token -> 401
    const noTok = await rawHttpRequest(srv.port, { path: '/api/board' });
    assert.equal(noTok.status, 401);

    // Wrong token -> 401
    const badTok = await rawHttpRequest(srv.port, {
      path: '/api/board',
      headers: { authorization: 'Bearer wrong-token' },
    });
    assert.equal(badTok.status, 401);

    // Wrong token on POST /api/commit -> 401
    const badCommit = await rawHttpRequest(srv.port, {
      method: 'POST',
      path: '/api/commit',
      headers: { 'content-type': 'application/json', 'x-queuebox': '1', authorization: 'Bearer wrong' },
      body: { events: [{ type: 'note', text: 'unauth' }] },
    });
    assert.equal(badCommit.status, 401);

    // Valid token -> 200
    const goodTok = await rawHttpRequest(srv.port, {
      path: '/api/board',
      headers: { authorization: `Bearer ${secret}` },
    });
    assert.equal(goodTok.status, 200);
    assert.equal(goodTok.json.name, 'E2E Test Board');

    // /api/health returns 200
    const health = await rawHttpRequest(srv.port, { path: '/api/health' });
    assert.equal(health.status, 200, `expected GET /api/health 200, got ${health.status}`);
    assert.equal(health.json?.ok, true);

    // Security headers present on responses
    const page = await rawHttpRequest(srv.port, { path: '/' });
    assert.equal(page.status, 200);
    assert.equal(page.headers['x-content-type-options'], 'nosniff', 'missing X-Content-Type-Options: nosniff');
    assert.equal(page.headers['x-frame-options'], 'DENY', 'missing X-Frame-Options: DENY');
    assert.equal(page.headers['referrer-policy'], 'no-referrer', 'missing Referrer-Policy: no-referrer');
    assert.match(page.headers['content-security-policy'] || '', /default-src|script-src/i, 'Content-Security-Policy must define default-src or script-src');
  });

  test('5. PTY control-character sanitization in typeInto() (SR-02)', async (t) => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-pty-sock-'));
    const sockPath = path.join(dir, 'relay.sock');
    t.after(() => fs.rmSync(dir, { recursive: true, force: true }));

    const chunks = [];
    let connEnded;
    const ended = new Promise((resolve) => (connEnded = resolve));
    const server = net.createServer((conn) => {
      conn.on('data', (d) => chunks.push(d));
      conn.on('end', connEnded);
    });
    await new Promise((resolve) => server.listen(sockPath, resolve));
    t.after(() => new Promise((resolve) => server.close(resolve)));

    const payload = 'hello\x03world\x04\x1b[31mred\x00\rinjected';
    await typeInto(sockPath, payload, { enterAfterMs: 30, timeoutMs: 2000 });
    await ended;

    const raw = Buffer.concat(chunks).toString('utf8');
    assert.ok(raw.endsWith('\r'), `typeInto should terminate with a single Enter (\\r), got: ${JSON.stringify(raw)}`);
    const body = raw.slice(0, -1);
    assert.ok(!/[\x00-\x1f\x7f]/.test(body), `control chars leaked into PTY payload: ${JSON.stringify(body)}`);
    assert.match(body, /hello/);
    assert.match(body, /world/);
  });

  test('6. Brace-bomb glob rejection / cap (SR-04 / ARCH-19)', async (t) => {
    // 1. Direct expandBraces check in a bounded subprocess so an unfixed exponential expansion cannot hang or OOM.
    const globUrl = new URL('../../core/glob.js', import.meta.url).href;
    const script = `
      import { expandBraces } from ${JSON.stringify(globUrl)};
      const bomb = '{a,b}'.repeat(20);
      try {
        const res = expandBraces(bomb);
        console.log(JSON.stringify({ ok: true, count: res.length }));
      } catch (err) {
        console.log(JSON.stringify({ ok: false, error: err.message }));
      }
    `;
    const result = await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, ['--input-type=module', '-e', script], {
        cwd: REPO_ROOT,
        stdio: ['ignore', 'pipe', 'pipe'],
      });
      let stdout = '';
      let stderr = '';
      let timedOut = false;
      const timer = setTimeout(() => {
        timedOut = true;
        child.kill('SIGKILL');
      }, 3000);
      child.stdout.setEncoding('utf8');
      child.stderr.setEncoding('utf8');
      child.stdout.on('data', (d) => (stdout += d));
      child.stderr.on('data', (d) => (stderr += d));
      child.on('error', (err) => {
        clearTimeout(timer);
        reject(err);
      });
      child.on('close', (code) => {
        clearTimeout(timer);
        resolve({ code, stdout, stderr, timedOut });
      });
    });

    assert.equal(result.timedOut, false, 'expandBraces hung on {a,b}x20 brace-bomb');
    assert.equal(result.code, 0, `brace-bomb subprocess exited with ${result.code}: ${result.stderr}`);
    const parsed = JSON.parse(result.stdout.trim());
    if (parsed.ok) {
      assert.ok(parsed.count <= 256, `expected brace-bomb expansion capped <= 256, got ${parsed.count}`);
    } else {
      assert.match(
        String(parsed.error || ''),
        /brace|expan|limit|cap|complex|too many|exceeds|maximum/i,
        `expected brace/expansion limit error, got: ${parsed.error}`,
      );
    }

    // 2. Opaque-box POST /api/board must reject a brace-bomb pattern cleanly without hanging or crashing the server.
    const repo = createTempRepo();
    t.after(() => repo.cleanup());
    const srv = await startServer(repo.boardDir);
    t.after(() => srv.close());

    const apiRes = await rawHttpRequest(srv.port, {
      method: 'POST',
      path: '/api/board',
      headers: { 'content-type': 'application/json', 'x-queuebox': '1' },
      body: {
        op: 'split',
        block: 'auth',
        into: [
          { name: 'Bomb', paths: ['{a,b}'.repeat(20)] },
          { name: 'Rest', paths: ['src/auth/**'] },
        ],
      },
      timeoutMs: 4000,
    });
    assert.ok(
      apiRes.status === 400 || apiRes.status === 409,
      `expected POST /api/board to reject brace-bomb with 400/409, got ${apiRes.status}: ${apiRes.body}`,
    );
    assert.match(
      String(apiRes.json?.error || apiRes.body || ''),
      /brace|expan|limit|cap|complex|too many|exceeds|maximum/i,
      `expected brace/expansion error from POST /api/board, got: ${apiRes.body}`,
    );

    const after = await rawHttpRequest(srv.port, { path: '/api/board' });
    assert.equal(after.status, 200, 'server must remain responsive after rejecting brace-bomb');
  });

  test('7. Invalid event shapes rejected via POST /api/commit (SR-09, SR-10, SR-17)', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());
    const srv = await startServer(repo.boardDir);
    t.after(() => srv.close());

    // Seed a valid task so item.update targets an existing item
    const seed = await rawHttpRequest(srv.port, {
      method: 'POST',
      path: '/api/commit',
      headers: { 'content-type': 'application/json', 'x-queuebox': '1' },
      body: { events: [{ type: 'item.add', by: 'human', item: { kind: 'task', title: 'Valid task', block: 'auth' } }] },
    });
    assert.equal(seed.status, 200, seed.body);
    const itemId = seed.json.accepted[0].item.id;

    const badCases = [
      ['invalid commit SHA (--option)', { type: 'merge.ready', by: 'human', worktree: 'wt1', branch: 'feat', commit: '--option', ahead: 1 }],
      ['unsafe branch refname', { type: 'merge.ready', by: 'human', worktree: 'wt1', branch: 'main; rm -rf /', commit: 'deadbeef', ahead: 1 }],
      ['invalid assignee (__proto__)', { type: 'item.update', by: 'human', item: itemId, assignee: '__proto__' }],
      ['non-string item.update title', { type: 'item.update', by: 'human', item: itemId, title: { bad: true } }],
      ['oversized note text (100KB)', { type: 'note', by: 'human', text: 'a'.repeat(100_000) }],
    ];

    for (const [label, ev] of badCases) {
      const res = await rawHttpRequest(srv.port, {
        method: 'POST',
        path: '/api/commit',
        headers: { 'content-type': 'application/json', 'x-queuebox': '1' },
        body: { events: [ev] },
      });
      assert.ok(res.status === 400 || res.status === 409, `expected 400/409 for ${label}, got ${res.status}: ${res.body}`);
    }
  });

  test('8. Concurrent lock contention across parallel CLI processes', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());

    const N = 10;
    const results = await Promise.all(
      Array.from({ length: N }, (_, i) =>
        runCli(['note', `parallel-note-${i}`, '--as', `agent-${i}`], { cwd: repo.dir }),
      ),
    );
    for (const r of results) {
      assert.equal(r.status, 0, `parallel commit failed: ${r.stderr}`);
    }

    const lines = fs
      .readFileSync(path.join(repo.boardDir, 'live', 'events.jsonl'), 'utf8')
      .trim()
      .split('\n')
      .map((l) => JSON.parse(l));
    const notes = lines.filter((e) => e.type === 'note' && String(e.text).startsWith('parallel-note-'));
    assert.equal(notes.length, N, `expected all ${N} parallel notes persisted without loss, got ${notes.length}`);
  });

  test('9. Malformed .claude/settings.local.json is preserved on qb hooks install (SR-15)', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());

    const claudeDir = path.join(repo.dir, '.claude');
    fs.mkdirSync(claudeDir, { recursive: true });
    const settingsPath = path.join(claudeDir, 'settings.local.json');
    const brokenJson = '{ "permissions": { "allow": ["Bash"] }, INVALID_JSON';
    fs.writeFileSync(settingsPath, brokenJson);

    const res = await runCli(['hooks', 'install'], { cwd: repo.dir });
    assert.notEqual(res.status, 0, 'qb hooks install must fail cleanly on malformed settings.local.json');
    assert.equal(fs.readFileSync(settingsPath, 'utf8'), brokenJson, 'malformed settings.local.json must not be wiped or overwritten');
  });

  test('10. CLI flag parsing edge cases (=, dash-prefixed values, unknown cmd, --json error) (ARCH-15 / SR-18)', async (t) => {
    const repo = createTempRepo();
    t.after(() => repo.cleanup());

    // Dash-prefixed value for --detail
    const dashDetail = await runCli(['task', 'Bullet test', '--block', 'auth', '--detail', '- bullet item', '--json'], { cwd: repo.dir });
    assert.equal(dashDetail.status, 0, dashDetail.stderr);
    assert.equal(dashDetail.json?.detail, '- bullet item', `expected dash-prefixed --detail preserved, got: ${JSON.stringify(dashDetail.json?.detail)}`);

    // `--flag=a=b` containing `=` in value must not truncate at second `=`
    const eqDetail = await runCli(['task', 'Equals test', '--block', 'auth', '--detail=http://127.0.0.1:4477/?token=abc&x=1', '--json'], {
      cwd: repo.dir,
    });
    assert.equal(eqDetail.status, 0, `expected --detail=... with = to work, stderr: ${eqDetail.stderr}`);
    assert.equal(eqDetail.json?.detail, 'http://127.0.0.1:4477/?token=abc&x=1');

    // Unknown command returns non-zero with helpful suggestion
    const unknown = await runCli(['reserv'], { cwd: repo.dir });
    assert.notEqual(unknown.status, 0);
    assert.match(unknown.stderr, /reserve/i, `expected suggestion for typo "reserv", got: ${unknown.stderr}`);

    // `--json` on error returns valid JSON
    const errJson = await runCli(['show', 'nonexistent-block-xyz', '--json'], { cwd: repo.dir });
    assert.notEqual(errJson.status, 0);
    const errOut = (errJson.stdout.trim() || errJson.stderr.trim());
    let parsedErr = null;
    try {
      parsedErr = JSON.parse(errOut);
    } catch {
      parsedErr = null;
    }
    assert.ok(
      parsedErr && typeof parsedErr === 'object' && typeof parsedErr.error === 'string' && parsedErr.error.length > 0,
      `expected valid JSON { error: string } output with --json, got stdout=${JSON.stringify(errJson.stdout)} stderr=${JSON.stringify(errJson.stderr)}`,
    );
  });
});
