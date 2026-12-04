// Directory locks on top of proper-lockfile, plus what it lacks: a lock whose holder died on this machine is
// broken at once instead of after the stale age. The holder writes `owner` (pid and host) inside the lock
// directory; a waiter that finds that pid gone takes the lock over. A lock with no owner file yet (just made)
// or from another host still waits out the stale age. Node only.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import lockfile from 'proper-lockfile';

const pause = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

function alive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (err) {
    return err.code === 'EPERM';
  }
}

const ownerFile = (lockPath) => path.join(lockPath, 'owner');

function readOwner(lockPath) {
  try {
    return fs.readFileSync(ownerFile(lockPath), 'utf8');
  } catch {
    return null;
  }
}

// Removes the lock if its owner is a dead process on this host. True if it did.
function breakIfDead(lockPath) {
  const raw = readOwner(lockPath);
  let info;
  try {
    info = JSON.parse(raw);
  } catch {
    return false;
  }
  if (!Number.isInteger(info?.pid) || info.host !== os.hostname() || alive(info.pid)) return false;
  // Only if it still names the same dead holder: another waiter may have broken it and taken it since.
  if (readOwner(lockPath) !== raw) return false;
  try {
    fs.rmSync(lockPath, { recursive: true, force: true });
    return true;
  } catch {
    return false;
  }
}

function claim(lockPath, release) {
  const mine = JSON.stringify({ pid: process.pid, host: os.hostname(), nonce: Math.random().toString(36).slice(2) });
  try {
    fs.writeFileSync(ownerFile(lockPath), mine);
  } catch {
    // Without the owner file the lock still expires at its stale age.
  }
  // proper-lockfile removes the directory with rmdir, which needs it empty. Only our own record goes: if the lock
  // was taken over while we hung, the owner file is the new holder's.
  return () => {
    if (readOwner(lockPath) === mine) fs.rmSync(ownerFile(lockPath), { force: true });
    return release();
  };
}

const opts = (lockPath, stale) => ({ lockfilePath: lockPath, stale, realpath: false });

function timeoutError(lockPath, message) {
  return new Error(message || `The board is locked (${lockPath}) by a process that is still running. If no qb command or hook is, delete that directory (rm -r).`);
}

export function lockSync(target, lockPath, { stale, waitMs, message, retryMs = 10 }) {
  fs.mkdirSync(path.dirname(lockPath), { recursive: true });
  const deadline = Date.now() + waitMs;
  for (;;) {
    try {
      return claim(lockPath, lockfile.lockSync(target, opts(lockPath, stale)));
    } catch (err) {
      if (err.code !== 'ELOCKED') throw err;
      if (breakIfDead(lockPath)) continue;
      if (Date.now() > deadline) throw timeoutError(lockPath, message);
      pause(retryMs);
    }
  }
}

export async function lock(target, lockPath, { stale, waitMs, message, retryMs = 10 }) {
  fs.mkdirSync(path.dirname(lockPath), { recursive: true });
  const deadline = Date.now() + waitMs;
  for (;;) {
    try {
      const release = claim(lockPath, await lockfile.lock(target, opts(lockPath, stale)));
      return async () => release();
    } catch (err) {
      if (err.code !== 'ELOCKED') throw err;
      if (breakIfDead(lockPath)) continue;
      if (Date.now() > deadline) throw timeoutError(lockPath, message);
      await new Promise((r) => setTimeout(r, retryMs));
    }
  }
}
