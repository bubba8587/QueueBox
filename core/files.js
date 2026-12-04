// Listing a checkout's files, and the ones changed in it. Node only.

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';

// Paths come NUL-separated (-z), so a name with spaces or accents arrives as written rather than quoted.
export function gitFiles(root) {
  try {
    const out = execFileSync('git', ['--no-optional-locks', 'ls-files', '-z', '--cached', '--others', '--exclude-standard'], {
      cwd: root,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      timeout: 15_000,
      stdio: ['ignore', 'pipe', 'ignore'],
    });
    return [...new Set(out.split('\0').filter(Boolean))];
  } catch {
    return walk(root);
  }
}

function walk(root) {
  const out = [];
  const skip = new Set(['.git', 'node_modules', 'target', 'dist', '.queuebox']);
  (function go(dir, rel) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const e of entries) {
      if (skip.has(e.name)) continue;
      const r = rel ? `${rel}/${e.name}` : e.name;
      const full = path.join(dir, e.name);
      try {
        if (e.isDirectory()) go(full, r);
        else out.push(r);
      } catch {
        // Entry disappeared or became unreadable; skip.
      }
    }
  })(root, '');
  return out;
}

export function changedFiles(root, { staged = false, since = null } = {}) {
  const run = (args) => execFileSync('git', ['--no-optional-locks', ...args], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
    timeout: 15_000,
    stdio: ['ignore', 'pipe', 'ignore'],
  }).split('\0').filter(Boolean);
  if (staged) return run(['diff', '--cached', '--name-only', '-z']);
  if (since) {
    if (typeof since !== 'string' || since.startsWith('-')) throw new Error(`Invalid git ref: ${since}`);
    return [...new Set(run(['diff', '--name-only', '-z', `${since}...HEAD`, '--']).concat(run(['diff', '--name-only', '-z'])))];
  }
  return [...new Set(run(['diff', '--name-only', '-z', 'HEAD']).concat(run(['ls-files', '-z', '--others', '--exclude-standard'])))];
}
