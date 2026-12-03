// The board server in the background: one per repository, started by `qb up` or by a Claude Code session
// opening in the repository, stopped by `qb down`. Where it runs is kept in `.queuebox/live/server.json`.
// Node only.

import crypto from 'node:crypto';
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const CLI = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'cli.js');
const FIRST_PORT = 4477;
const LAST_PORT = 4520;
const SERVER_LOCK_WAIT_MS = 10_000;
const SERVER_LOCK_STALE_MS = 30_000;

const infoFile = (boardDir) => path.join(boardDir, 'live', 'server.json');
const logFile = (boardDir) => path.join(boardDir, 'live', 'server.log');
const serverLockFile = (boardDir) => path.join(boardDir, 'live', '.server.lock');

function readInfo(boardDir) {
  try {
    return JSON.parse(fs.readFileSync(infoFile(boardDir), 'utf8'));
  } catch {
    return null;
  }
}

function writeInfoAtomic(boardDir, obj) {
  const target = infoFile(boardDir);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  const tmp = `${target}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  let renamed = false;
  try {
    fs.writeFileSync(tmp, `${JSON.stringify(obj, null, 2)}\n`);
    fs.renameSync(tmp, target);
    renamed = true;
  } finally {
    if (!renamed) {
      try {
        fs.rmSync(tmp, { force: true });
      } catch {
        // Best-effort cleanup.
      }
    }
  }
}

function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err.code === 'EPERM';
  }
}

function authHeaders() {
  const token = process.env.QUEUEBOX_TOKEN;
  return token ? { authorization: `Bearer ${token}` } : {};
}

// Whether a QueueBox server for this board answers on the port: its health check names this board's folder.
async function answers(port, boardDir, timeout = 800) {
  try {
    const res = await fetch(`http://127.0.0.1:${port}/api/health`, { headers: authHeaders(), signal: AbortSignal.timeout(timeout) });
    if (!res.ok) return false;
    const data = await res.json();
    return !!data?.ok && typeof data.boardDir === 'string' && path.resolve(data.boardDir) === path.resolve(boardDir);
  } catch {
    return false;
  }
}

// Whether the process is a `qb serve` of this install, by its command line: a server too busy to answer (a long
// fold, a slow git call) is still ours to stop, and a pid the system has given to something else is not.
function servesHere(pid) {
  try {
    const cmd = execFileSync('ps', ['-p', String(pid), '-o', 'command='], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 2000 });
    return cmd.includes(CLI) && /\sserve(\s|$)/.test(cmd);
  } catch {
    return false;
  }
}

function portFree(port) {
  return new Promise((resolve) => {
    const s = net.createServer();
    s.once('error', () => resolve(false));
    s.listen(port, '127.0.0.1', () => s.close(() => resolve(true)));
  });
}

async function withServerLock(boardDir, fn, { waitMs = SERVER_LOCK_WAIT_MS, staleMs = SERVER_LOCK_STALE_MS } = {}) {
  const lockPath = serverLockFile(boardDir);
  fs.mkdirSync(path.dirname(lockPath), { recursive: true });
  const nonce = crypto.randomBytes(9).toString('hex');
  const mine = JSON.stringify({ pid: process.pid, host: os.hostname(), nonce, ts: Date.now() });
  const deadline = Date.now() + waitMs;
  for (;;) {
    try {
      fs.writeFileSync(lockPath, mine, { flag: 'wx' });
      break;
    } catch (err) {
      if (err.code !== 'EEXIST') throw err;
      let broken = false;
      try {
        const st = fs.statSync(lockPath);
        let info = null;
        try {
          info = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
        } catch {
          info = null;
        }
        const age = Date.now() - st.mtimeMs;
        const stale = info?.pid ? age > staleMs || (info.host === os.hostname() && !alive(info.pid)) : age > 5000;
        if (stale) {
          const aside = `${lockPath}.stale-${crypto.randomBytes(6).toString('hex')}`;
          let movedAside = false;
          try {
            fs.renameSync(lockPath, aside);
            movedAside = true;
          } catch (renameErr) {
            if (renameErr.code === 'ENOENT') broken = true;
            else throw renameErr;
          }
          if (movedAside) {
            try {
              let moved = null;
              try {
                moved = JSON.parse(fs.readFileSync(aside, 'utf8'));
              } catch {
                moved = null;
              }
              if (moved?.nonce && moved.nonce !== info?.nonce) {
                try {
                  fs.linkSync(aside, lockPath);
                } catch {
                  // Another caller already acquired the lock.
                }
              } else {
                broken = true;
              }
            } finally {
              fs.rmSync(aside, { force: true });
            }
          }
        }
      } catch {
        broken = true;
      }
      if (broken && Date.now() <= deadline) continue;
      if (Date.now() > deadline) throw new Error(`Timed out waiting for daemon lock (${lockPath}).`);
      await new Promise((r) => setTimeout(r, 25));
    }
  }
  try {
    return await fn();
  } finally {
    try {
      const current = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
      if (current?.nonce === nonce) fs.rmSync(lockPath, { force: true });
    } catch {
      // Already removed or replaced.
    }
  }
}

// The running server for this board, or null.
export async function runningServer(boardDir) {
  const info = readInfo(boardDir);
  if (!info?.pid || !info?.port || !alive(info.pid)) return null;
  // One still starting (not listening yet) counts: starting a second would race it for the port.
  return (await answers(info.port, boardDir)) || servesHere(info.pid) ? info : null;
}

// Starts the server unless it runs already. `wait: false` returns right after spawning (the hooks use it, so a
// session never waits on the board); otherwise it waits until the page answers.
export async function ensureServer(boardDir, { port, wait = true, waitChecks = 50 } = {}) {
  return withServerLock(boardDir, async () => {
    const running = await runningServer(boardDir);
    if (running) return { ...running, started: false };
    const prev = readInfo(boardDir);
    const wanted = [port, prev?.port, ...Array.from({ length: LAST_PORT - FIRST_PORT + 1 }, (_, i) => FIRST_PORT + i)].filter(Boolean);
    let chosen = null;
    for (const p of new Set(wanted)) {
      if (await portFree(p)) {
        chosen = p;
        break;
      }
    }
    if (!chosen) throw new Error(`No free port between ${FIRST_PORT} and ${LAST_PORT} for the board.`);
    fs.mkdirSync(path.join(boardDir, 'live'), { recursive: true });
    const log = fs.openSync(logFile(boardDir), 'a');
    let child;
    try {
      child = spawn(process.execPath, [CLI, 'serve', '--port', String(chosen)], {
        cwd: path.dirname(boardDir),
        env: { ...process.env, QUEUEBOX_DIR: boardDir },
        detached: true,
        stdio: ['ignore', log, log],
      });
      child.unref();
    } finally {
      fs.closeSync(log);
    }
    const info = { pid: child.pid, port: chosen, url: `http://127.0.0.1:${chosen}`, startedAt: new Date().toISOString() };
    writeInfoAtomic(boardDir, info);
    if (wait) {
      let ready = false;
      for (let i = 0; i < waitChecks; i++) {
        if (await answers(chosen, boardDir, 300)) {
          ready = true;
          break;
        }
        if (!alive(child.pid)) {
          forget(boardDir, info);
          throw new Error(`The board server stopped right away; see ${logFile(boardDir)}.`);
        }
        await new Promise((r) => setTimeout(r, 100));
      }
      // Still alive but not answering yet: a big log or repository takes a while to fold before the server listens.
      // It is left to finish starting; `qb down` stops it like any other.
      if (!ready) return { ...info, started: true, ready: false };
    }
    return { ...info, started: true, ready: true };
  });
}

export async function stopServer(boardDir) {
  const info = readInfo(boardDir);
  if (!info?.pid || !alive(info.pid)) {
    if (info?.pid) forget(boardDir, info);
    return false;
  }
  // Verify the recorded PID/port is still our QueueBox server before sending SIGTERM (avoid killing a recycled PID).
  if (!(info.port && (await answers(info.port, boardDir, 800))) && !servesHere(info.pid)) {
    forget(boardDir, info);
    return false;
  }
  try {
    process.kill(info.pid, 'SIGTERM');
  } catch (err) {
    if (err.code === 'ESRCH') {
      forget(boardDir, info);
      return false;
    }
    if (err.code === 'EPERM') return false;
    throw err;
  }
  for (let i = 0; i < 30 && alive(info.pid); i++) await new Promise((r) => setTimeout(r, 100));
  if (alive(info.pid)) {
    try {
      process.kill(info.pid, 'SIGKILL');
    } catch (err) {
      if (err.code !== 'ESRCH' && err.code !== 'EPERM') throw err;
    }
    for (let i = 0; i < 10 && alive(info.pid); i++) await new Promise((r) => setTimeout(r, 50));
  }
  forget(boardDir, info);
  return true;
}

// Stopped, but the port is remembered, so the next `qb up` serves the board where its tabs and briefings point (B15).
function forget(boardDir, info) {
  try {
    writeInfoAtomic(boardDir, { ...info, pid: null, stoppedAt: new Date().toISOString() });
  } catch {
    // No live folder: nothing to remember.
  }
}

// A server that closes clears its own record (only its own), keeping the port for the next start.
export function forgetServer(boardDir, pid) {
  const info = readInfo(boardDir);
  if (info?.pid === pid) forget(boardDir, info);
}

// A server records where it serves once it listens, however it was started (`qb up` or `qb serve --port`), unless
// another live server already holds the record.
export function recordServer(boardDir, { pid, port }) {
  const prev = readInfo(boardDir);
  if (prev?.pid && prev.pid !== pid && alive(prev.pid)) return false;
  writeInfoAtomic(boardDir, { pid, port, url: `http://127.0.0.1:${port}`, startedAt: new Date().toISOString() });
  return true;
}

// The URL the board was last served at, without checking it still answers (for briefings).
export function lastUrl(boardDir) {
  return readInfo(boardDir)?.url || null;
}
