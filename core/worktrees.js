// Every worktree of the repository as git sees it: its branch, how far it is ahead of and behind the base
// branch, the files and lines it changed since it branched (uncommitted work included), and the files that
// would conflict if it merged now (a dry-run merge, `git merge-tree`, which touches nothing). Node only.
//
// Nothing here needs the agent's cooperation, which is what makes the board work with any agent on any
// model: whatever edits files in a worktree shows up.

import fs from 'node:fs/promises';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { safeId } from './model.js';

const GIT_TIMEOUT_MS = 15_000;
const FORECAST_CONCURRENCY = 4;
const FORECAST_CACHE_MAX = 500;
const HEX_COMMIT = /^[0-9a-f]{4,64}$/i;

// Every call reads without taking the optional index lock, so a poll every few seconds never makes an agent's
// own `git add` or `git commit` fail on index.lock. `raw` keeps the output as git wrote it (NUL-separated -z).
function git(cwd, args, { raw = false, timeout = GIT_TIMEOUT_MS } = {}) {
  return new Promise((resolve) => {
    execFile('git', ['--no-optional-locks', ...args], { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, timeout }, (err, stdout) => {
      const out = String(stdout || '');
      const killed = Boolean(err && (err.killed || err.signal));
      const code = err ? (killed ? -1 : (typeof err.code === 'number' ? err.code : -1)) : 0;
      resolve({ ok: !err, code, killed, out: raw ? out : out.trim() });
    });
  });
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const i = next++;
      try {
        results[i] = await fn(items[i], i);
      } catch {
        results[i] = undefined;
      }
    }
  });
  await Promise.all(workers);
  return results;
}

// `git status --porcelain -z`: "XY path", NUL-ended, and a rename or copy's source path as the next field.
export function parseStatus(out) {
  const parts = out.split('\0');
  const rows = [];
  for (let i = 0; i < parts.length; i++) {
    const p = parts[i];
    if (p.length < 4) continue;
    const code = p.slice(0, 2);
    rows.push({ code, path: p.slice(3) });
    if (/[RC]/.test(code)) i++;
  }
  return rows;
}

// `git diff --numstat -z`: "added TAB deleted TAB path", NUL-ended; a rename leaves the path empty and gives the
// source and the destination as the next two fields. Binary files count "-" lines.
// A new file's lines, as added: text files under a megabyte, else 0 (what numstat says of a binary).
async function untrackedLines(file) {
  try {
    const st = await fs.lstat(file);
    if (!st.isFile() || st.size === 0 || st.size > 1_000_000) return 0;
    const buf = await fs.readFile(file);
    if (!buf.length || buf.length > 1_000_000 || buf.includes(0)) return 0;
    let n = 0;
    for (const b of buf) if (b === 10) n++;
    return buf[buf.length - 1] !== 10 ? n + 1 : n;
  } catch {
    return 0;
  }
}

export function parseNumstat(out) {
  const parts = out.split('\0');
  const rows = [];
  for (let i = 0; i < parts.length; i++) {
    const m = /^(-|\d+)\t(-|\d+)\t([^]*)$/.exec(parts[i]);
    if (!m) continue;
    let file = m[3];
    if (!file) {
      file = parts[i + 2] || '';
      i += 2;
    }
    if (file) rows.push({ add: Number(m[1]) || 0, del: Number(m[2]) || 0, file });
  }
  return rows;
}

// The paths a dry-run `git merge-tree --write-tree --name-only -z` says conflict: the fields after the tree.
function conflictsOf(res) {
  return !res.ok && res.code === 1 ? res.out.split('\0').slice(1).filter(Boolean) : [];
}

export async function listWorktrees(root) {
  const res = await git(root, ['worktree', 'list', '--porcelain']);
  if (!res.ok) return [];
  const out = [];
  for (const chunk of res.out.split(/\n\s*\n/)) {
    const wt = { path: '', head: '', branch: '', detached: false, bare: false, locked: false, prunable: false };
    for (const line of chunk.split('\n')) {
      const [key, ...rest] = line.split(' ');
      const val = rest.join(' ');
      if (key === 'worktree') wt.path = val;
      else if (key === 'HEAD') wt.head = val;
      else if (key === 'branch') wt.branch = val.replace(/^refs\/heads\//, '');
      else if (key === 'detached') wt.detached = true;
      else if (key === 'bare') wt.bare = true;
      else if (key === 'locked') wt.locked = true;
      else if (key === 'prunable') wt.prunable = true;
    }
    if (wt.path) out.push(wt);
  }
  out.forEach((wt, i) => {
    wt.main = i === 0;
  });
  return out;
}

// The branch work merges into: the board's `base`, else `develop` where there is one (a repository with a
// develop branch integrates there; its default branch is the release line), else the remote's default, else
// main or master.
export async function baseRef(root, configured) {
  const exists = async (ref) => (await git(root, ['rev-parse', '--verify', '--quiet', ref])).ok;
  const names = configured ? [configured] : ['develop'];
  const remoteHead = await git(root, ['symbolic-ref', '--quiet', '--short', 'refs/remotes/origin/HEAD']);
  if (remoteHead.ok) names.push(remoteHead.out.replace(/^origin\//, ''));
  names.push('main', 'master');
  for (const name of names) {
    if (await exists(`refs/heads/${name}`)) return { name, ref: name };
    if (await exists(`refs/remotes/origin/${name}`)) return { name, ref: `origin/${name}` };
  }
  return { name: 'HEAD', ref: 'HEAD' };
}

// A worktree is named after its folder, made into an id the log accepts.
export function worktreeName(wt) {
  return wt.main ? 'main' : safeId(path.basename(wt.path));
}

export async function worktreeSnapshot(root, { base } = {}) {
  const list = await listWorktrees(root);
  const b = await baseRef(root, base);
  const candidates = list.filter((wt) => !wt.bare && !wt.prunable);
  const alive = await Promise.all(
    candidates.map(async (wt) => {
      try {
        await fs.access(wt.path);
        return wt;
      } catch {
        return null;
      }
    }),
  );
  const rows = await Promise.all(alive.filter(Boolean).map((wt) => inspect(wt, b)));
  return { base: b.name, at: Date.now(), list: rows, clashes: await forecast(root, rows) };
}

// The merge forecast: for each pair of branches that changed a file in common, a dry-run merge of the two
// heads says which files would really conflict once one of them has landed. Overlaps that merge cleanly are
// not clashes. Results are kept per pair of commits, so a pair is merged again only when a branch moves.
const forecastCache = new Map();
export async function forecast(root, rows) {
  const branches = rows.filter((r) => !r.main && typeof r.head === 'string' && r.head && !r.head.startsWith('-') && r.ahead > 0);
  const sets = branches.map((r) => new Set(r.files));
  const resolvedRoot = path.resolve(root);
  const pairs = [];
  for (let i = 0; i < branches.length; i++) {
    for (let j = i + 1; j < branches.length; j++) {
      const a = branches[i];
      const b = branches[j];
      if (a.head === b.head) continue;
      const [small, big] = sets[i].size <= sets[j].size ? [sets[i], sets[j]] : [sets[j], sets[i]];
      let shared = false;
      for (const f of small) {
        if (big.has(f)) {
          shared = true;
          break;
        }
      }
      if (!shared) continue;
      const [h1, h2] = a.head <= b.head ? [a.head, b.head] : [b.head, a.head];
      const key = `${resolvedRoot}\0${h1}\0${h2}`;
      pairs.push({ a, b, h1, h2, key });
    }
  }
  const inFlight = new Map();
  const results = await mapLimit(pairs, FORECAST_CONCURRENCY, async ({ h1, h2, key }) => {
    if (forecastCache.has(key)) return forecastCache.get(key);
    if (!inFlight.has(key)) {
      inFlight.set(
        key,
        git(root, ['merge-tree', '--write-tree', '--name-only', '--no-messages', '-z', h1, h2], { raw: true }).then((res) => {
          if (res.ok || res.code === 1) {
            const files = conflictsOf(res);
            forecastCache.set(key, files);
            if (forecastCache.size > FORECAST_CACHE_MAX) forecastCache.delete(forecastCache.keys().next().value);
            return files;
          }
          return [];
        }),
      );
    }
    return inFlight.get(key);
  });
  const out = [];
  for (let k = 0; k < pairs.length; k++) {
    const files = results[k];
    if (files?.length) out.push({ a: pairs[k].a.name, b: pairs[k].b.name, files });
  }
  return out;
}

async function inspect(wt, baseIn) {
  const cwd = wt.path;
  // The checkout that has the base branch out is measured against that branch's upstream instead, so its
  // unpushed commits count as ahead rather than everything since the release line.
  let base = baseIn;
  if (wt.branch && wt.branch === baseIn.name) {
    const up = await git(cwd, ['rev-parse', '--abbrev-ref', '--symbolic-full-name', `${wt.branch}@{upstream}`]);
    base = up.ok && up.out ? { name: up.out, ref: up.out } : { name: wt.branch, ref: 'HEAD' };
  }
  const row = {
    name: worktreeName(wt),
    path: wt.path,
    main: wt.main,
    branch: wt.branch || (wt.detached ? 'detached' : ''),
    head: wt.head,
    ahead: 0,
    behind: 0,
    dirty: 0,
    files: [],
    // Per file (T61): lines added and removed since the merge base, and its stage: 'uncommitted' while the working
    // tree differs from HEAD, else 'committed'. Untracked files count their lines as added.
    changes: [],
    add: 0,
    del: 0,
    conflicts: [],
    lastCommit: null,
  };
  const [counts, mb, status, last] = await Promise.all([
    git(cwd, ['rev-list', '--left-right', '--count', `${base.ref}...HEAD`]),
    git(cwd, ['merge-base', base.ref, 'HEAD']),
    git(cwd, ['status', '--porcelain', '-z', '--untracked-files=all'], { raw: true }),
    git(cwd, ['log', '-1', '--format=%ct%x09%s']),
  ]);
  if (counts.ok) [row.behind, row.ahead] = counts.out.split(/\s+/).map(Number);
  const entries = status.ok ? parseStatus(status.out) : [];
  row.dirty = entries.length;
  if (last.ok && last.out) {
    const [ts, ...subject] = last.out.split('\t');
    row.lastCommit = { ts: Number(ts) * 1000, subject: subject.join('\t') };
  }
  const files = new Set();
  const dirty = new Set(entries.map((e) => e.path));
  const changes = new Map();
  if (mb.ok) {
    // Against the merge base and the working tree, so committed and uncommitted work both count.
    const numstat = await git(cwd, ['diff', '--numstat', '-z', mb.out], { raw: true });
    if (numstat.ok) {
      for (const r of parseNumstat(numstat.out)) {
        files.add(r.file);
        row.add += r.add;
        row.del += r.del;
        changes.set(r.file, { file: r.file, add: r.add, del: r.del, stage: dirty.has(r.file) ? 'uncommitted' : 'committed' });
      }
    }
  }
  const untracked = entries.filter((e) => e.code === '??');
  const untrackedCounts = await mapLimit(untracked, 8, (e) => untrackedLines(path.join(cwd, e.path)));
  for (let i = 0; i < untracked.length; i++) {
    const e = untracked[i];
    const add = untrackedCounts[i] || 0;
    files.add(e.path);
    row.add += add;
    changes.set(e.path, { file: e.path, add, del: 0, stage: 'uncommitted' });
  }
  row.files = [...files];
  row.changes = [...changes.values()];
  if (row.ahead > 0 && row.behind > 0) {
    // Exit 1 means conflicts: the first field is the tree, the rest the conflicted paths.
    row.conflicts = conflictsOf(await git(cwd, ['merge-tree', '--write-tree', '--name-only', '--no-messages', '-z', base.ref, 'HEAD'], { raw: true }));
  }
  return row;
}

// The files that differ between two commits, or null when git can't say (a commit that is gone).
export async function changedBetween(cwd, a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || !a || !b || a.startsWith('-') || b.startsWith('-')) return null;
  const res = await git(cwd, ['diff', '--name-only', '-z', a, b, '--'], { raw: true });
  return res.ok ? new Set(res.out.split('\0').filter(Boolean)) : null;
}

// Whether a commit has reached the base branch, so a queued merge can be marked landed.
export async function landed(root, commit, base) {
  if (typeof commit !== 'string' || !HEX_COMMIT.test(commit)) return false;
  const b = await baseRef(root, base);
  return (await git(root, ['merge-base', '--is-ancestor', '--', commit, b.ref])).ok;
}

// The worktree that holds a path (the deepest one containing it).
export async function worktreeOf(root, dir) {
  const list = await listWorktrees(root);
  const abs = path.resolve(dir);
  return list.filter((wt) => abs === wt.path || abs.startsWith(wt.path + path.sep)).sort((a, b) => b.path.length - a.path.length)[0] || null;
}
