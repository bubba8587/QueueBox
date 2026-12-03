// Shared opaque-box E2E harness for QueueBox (zero external dependencies, Node 22 built-ins only).

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import net from 'node:net';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const REPO_ROOT = path.resolve(__dirname, '..', '..');
export const CLI_PATH = path.join(REPO_ROOT, 'cli.js');
export const HOOK_PATH = path.join(REPO_ROOT, 'hooks', 'claude-code.js');

export const DEFAULT_BOARD = {
  schema: 1,
  name: 'E2E Test Board',
  base: 'main',
  districts: [
    { id: 'backend', name: 'Backend' },
    { id: 'frontend', name: 'Frontend' },
    { id: 'docs', name: 'Docs' },
  ],
  blocks: [
    { id: 'auth', name: 'Auth', district: 'backend', about: 'Authentication and tokens', paths: ['src/auth/**'], docs: ['docs/auth.md'] },
    { id: 'api', name: 'API', district: 'backend', about: 'HTTP API routes', paths: ['src/api/**'] },
    { id: 'ui', name: 'UI', district: 'frontend', about: 'Frontend app', paths: ['src/ui/**'] },
    { id: 'docs', name: 'Docs', district: 'docs', about: 'Documentation', paths: ['docs/**', 'README.md'] },
  ],
};

// Strip ambient QueueBox / Claude env vars so every test subprocess is hermetic.
function cleanEnv(extra = {}) {
  const env = { ...process.env };
  for (const k of Object.keys(env)) {
    if (k.startsWith('QUEUEBOX') || k === 'CLAUDE_CODE_SESSION_ID') delete env[k];
  }
  for (const [k, v] of Object.entries(extra)) {
    if (v === undefined || v === null) delete env[k];
    else env[k] = String(v);
  }
  return env;
}

export function git(args, cwd) {
  return execFileSync('git', args, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0' },
  }).trim();
}

export function createTempRepo({ board = DEFAULT_BOARD, init = 'board', files = null } = {}) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-e2e-'));
  const dir = path.join(base, 'repo');
  fs.mkdirSync(dir, { recursive: true });

  git(['init', '-b', 'main'], dir);
  git(['config', 'user.name', 'QueueBox E2E'], dir);
  git(['config', 'user.email', 'e2e@queuebox.local'], dir);

  const sampleFiles = files || {
    'README.md': '# E2E Test Repo\n',
    'src/auth/login.js': 'export function login(u) { return Boolean(u); }\n',
    'src/auth/tokens.js': 'export function issueToken() { return "tok"; }\n',
    'src/api/routes.js': 'export const routes = ["/health", "/items"];\n',
    'src/api/health.js': 'export const health = () => ({ ok: true });\n',
    'src/ui/app.js': 'export const app = () => "ui";\n',
    'docs/auth.md': '# Auth Docs\n',
    'docs/todo.md': '# Todo\n- [ ] First task\n',
  };

  for (const [rel, content] of Object.entries(sampleFiles)) {
    const full = path.join(dir, rel);
    fs.mkdirSync(path.dirname(full), { recursive: true });
    fs.writeFileSync(full, content);
  }

  const boardDir = path.join(dir, '.queuebox');
  if (init === 'board' && board) {
    fs.mkdirSync(boardDir, { recursive: true });
    fs.writeFileSync(path.join(boardDir, 'board.json'), `${JSON.stringify(board, null, 2)}\n`);
    fs.writeFileSync(path.join(dir, '.gitignore'), '.queuebox/live/\n.claude/\n');
  }

  git(['add', '-A'], dir);
  git(['commit', '-m', 'initial commit'], dir);

  return {
    base,
    dir,
    boardDir,
    cleanup() {
      fs.rmSync(base, { recursive: true, force: true });
    },
  };
}

export function addWorktree(repo, name, branch = name) {
  const wtPath = path.join(repo.base, name);
  git(['worktree', 'add', '-b', branch, wtPath, 'main'], repo.dir);
  return wtPath;
}

export function getFreePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close((err) => (err ? reject(err) : resolve(port)));
    });
  });
}

export function runCli(args, { cwd, env = {}, input = null, timeout = 15_000 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [CLI_PATH, ...args], {
      cwd,
      env: cleanEnv(env),
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeout);

    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (d) => (stdout += d));
    child.stderr.on('data', (d) => (stderr += d));
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', (status, signal) => {
      clearTimeout(timer);
      if (timedOut) {
        return reject(new Error(`CLI timed out after ${timeout}ms: qb ${args.join(' ')}\nstdout: ${stdout}\nstderr: ${stderr}`));
      }
      let json = null;
      const trimmed = stdout.trim();
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
          json = JSON.parse(trimmed);
        } catch {
          json = null;
        }
      }
      resolve({ status: status ?? (signal ? 1 : 0), signal, stdout, stderr, json });
    });

    child.stdin.on('error', () => {});
    if (input !== null && input !== undefined) {
      child.stdin.write(typeof input === 'string' ? input : JSON.stringify(input));
    }
    child.stdin.end();
  });
}

export function runHook(payload, { cwd, env = {}, timeout = 10_000 } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [HOOK_PATH], {
      cwd,
      env: cleanEnv({ QUEUEBOX_SERVE: 'off', ...env }),
      stdio: ['pipe', 'pipe', 'pipe'],
    });
    let stdout = '';
    let stderr = '';
    let timedOut = false;
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGKILL');
    }, timeout);

    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', (d) => (stdout += d));
    child.stderr.on('data', (d) => (stderr += d));
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', (status, signal) => {
      clearTimeout(timer);
      if (timedOut) {
        return reject(new Error(`Hook timed out after ${timeout}ms\nstdout: ${stdout}\nstderr: ${stderr}`));
      }
      let json = null;
      const trimmed = stdout.trim();
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
          json = JSON.parse(trimmed);
        } catch {
          json = null;
        }
      }
      resolve({ status: status ?? (signal ? 1 : 0), signal, stdout, stderr, json });
    });

    child.stdin.on('error', () => {});
    child.stdin.write(typeof payload === 'string' ? payload : JSON.stringify(payload));
    child.stdin.end();
  });
}

export function rawHttpRequest(port, { method = 'GET', path: reqPath = '/', headers = {}, body = null, timeoutMs = 8000 } = {}) {
  return new Promise((resolve, reject) => {
    const reqHeaders = { host: `127.0.0.1:${port}`, ...headers };
    let payload = null;
    if (body !== null && body !== undefined) {
      payload = Buffer.isBuffer(body) ? body : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body));
      if (!Object.keys(reqHeaders).some((k) => k.toLowerCase() === 'content-length')) {
        reqHeaders['content-length'] = String(payload.length);
      }
    }
    const req = http.request({ host: '127.0.0.1', port, method, path: reqPath, headers: reqHeaders }, (res) => {
      const chunks = [];
      res.on('data', (c) => chunks.push(c));
      res.on('end', () => {
        const text = Buffer.concat(chunks).toString('utf8');
        let json = null;
        if (text.trim().startsWith('{') || text.trim().startsWith('[')) {
          try {
            json = JSON.parse(text);
          } catch {
            json = null;
          }
        }
        resolve({ status: res.statusCode, headers: res.headers, body: text, json });
      });
    });
    req.setTimeout(timeoutMs, () => {
      req.destroy(new Error(`HTTP request timed out after ${timeoutMs}ms: ${method} ${reqPath}`));
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

export async function waitFor(fn, timeoutMs = 5000, intervalMs = 50) {
  const deadline = Date.now() + timeoutMs;
  let lastErr = null;
  while (Date.now() < deadline) {
    try {
      const res = await fn();
      if (res) return res;
    } catch (err) {
      lastErr = err;
    }
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error(`waitFor timed out after ${timeoutMs}ms${lastErr ? `: ${lastErr.message}` : ''}`);
}

export async function startServer(boardDir, { port = null, token = '', env = {}, worktreeMs = 2000 } = {}) {
  const chosen = port || (await getFreePort());
  const childEnv = cleanEnv({
    QUEUEBOX_DIR: boardDir,
    QUEUEBOX_WAKE: 'off',
    QUEUEBOX_WORKTREE_MS: String(worktreeMs),
    ...(token ? { QUEUEBOX_TOKEN: token } : {}),
    ...env,
  });
  const child = spawn(process.execPath, [CLI_PATH, 'serve', '--port', String(chosen)], {
    cwd: path.dirname(boardDir),
    env: childEnv,
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let stdout = '';
  let stderr = '';
  let exited = false;
  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  child.stdout.on('data', (d) => (stdout += d));
  child.stderr.on('data', (d) => (stderr += d));
  child.on('exit', () => {
    exited = true;
  });

  const close = async () => {
    if (exited) return;
    await new Promise((resolve) => {
      const killTimer = setTimeout(() => {
        try {
          child.kill('SIGKILL');
        } catch {
          // Already gone.
        }
      }, 2000);
      child.once('exit', () => {
        clearTimeout(killTimer);
        resolve();
      });
      try {
        child.kill('SIGTERM');
      } catch {
        clearTimeout(killTimer);
        resolve();
      }
    });
  };

  try {
    await waitFor(async () => {
      if (exited) throw new Error(`Server exited early.\nstdout: ${stdout}\nstderr: ${stderr}`);
      const headers = token ? { authorization: `Bearer ${token}` } : {};
      const res = await rawHttpRequest(chosen, { path: '/api/board', headers, timeoutMs: 500 });
      return res.status === 200;
    }, 8000, 60);
  } catch (err) {
    await close();
    throw new Error(`Failed to start server on port ${chosen}: ${err.message}\nstdout: ${stdout}\nstderr: ${stderr}`);
  }

  return {
    port: chosen,
    url: `http://127.0.0.1:${chosen}`,
    proc: child,
    stdout: () => stdout,
    stderr: () => stderr,
    close,
  };
}

export function openSse(baseUrl, headers = {}) {
  const u = new URL('/api/stream', baseUrl);
  const received = [];
  const waiters = [];
  let buf = '';
  let closed = false;
  let fatalErr = null;
  let response = null;

  const failWaiters = (err) => {
    if (fatalErr) return;
    fatalErr = err instanceof Error ? err : new Error(String(err));
    const pending = waiters.splice(0, waiters.length);
    for (const w of pending) {
      clearTimeout(w.timer);
      w.reject(fatalErr);
    }
  };

  const notify = (frame) => {
    received.push(frame);
    for (let i = waiters.length - 1; i >= 0; i--) {
      const w = waiters[i];
      if (w.type === frame.event && w.predicate(frame.data, frame)) {
        clearTimeout(w.timer);
        waiters.splice(i, 1);
        w.resolve(frame);
      }
    }
  };

  const req = http.request(
    {
      hostname: u.hostname,
      port: Number(u.port),
      path: u.pathname + u.search,
      method: 'GET',
      headers: { accept: 'text/event-stream', ...headers },
    },
    (res) => {
      response = res;
      res.on('error', (err) => {
        if (!closed) failWaiters(err);
      });
      if (res.statusCode !== 200) {
        res.resume();
        if (!closed) failWaiters(new Error(`SSE stream returned HTTP ${res.statusCode}`));
        return;
      }
      res.setEncoding('utf8');
      res.on('data', (chunk) => {
        buf += chunk;
        let sep;
        while ((sep = buf.indexOf('\n\n')) !== -1) {
          const raw = buf.slice(0, sep);
          buf = buf.slice(sep + 2);
          let id = null;
          let event = 'message';
          const dataLines = [];
          for (const line of raw.split('\n')) {
            if (line.startsWith('id:')) id = line.slice(3).trim();
            else if (line.startsWith('event:')) event = line.slice(6).trim();
            else if (line.startsWith('data:')) dataLines.push(line.slice(5).trim());
          }
          if (!dataLines.length) continue;
          const rawData = dataLines.join('\n');
          let data = rawData;
          try {
            data = JSON.parse(rawData);
          } catch {
            // Keep raw string.
          }
          notify({ id, event, data });
        }
      });
    },
  );

  req.on('error', (err) => {
    if (!closed) failWaiters(err);
  });
  req.end();

  return {
    received,
    waitForEvent(type, predicate = () => true, timeoutMs = 5000) {
      const existing = received.find((f) => f.event === type && predicate(f.data, f));
      if (existing) return Promise.resolve(existing);
      if (fatalErr) return Promise.reject(fatalErr);
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          const idx = waiters.indexOf(entry);
          if (idx >= 0) waiters.splice(idx, 1);
          reject(new Error(`SSE waitForEvent("${type}") timed out after ${timeoutMs}ms (saw: ${received.map((r) => r.event).join(', ') || 'none'})`));
        }, timeoutMs);
        const entry = { type, predicate, resolve, reject, timer };
        waiters.push(entry);
      });
    },
    close() {
      if (closed) return;
      closed = true;
      for (const w of waiters) clearTimeout(w.timer);
      waiters.length = 0;
      try {
        response?.destroy();
      } catch {
        // Ignore.
      }
      try {
        req.destroy();
      } catch {
        // Ignore.
      }
    },
  };
}
