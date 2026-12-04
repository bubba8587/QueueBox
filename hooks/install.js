// Wires the QueueBox hooks into a project's .claude/settings.local.json (per machine, ignored by
// git), or takes them out. Entries are recognized by the script path, so install is idempotent.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'claude-code.js');
const EVENTS = {
  SessionStart: null,
  UserPromptSubmit: null,
  // Edits for the guard; the rest only move the agent's activity tag (reading, testing, researching...).
  PreToolUse: 'Edit|Write|MultiEdit|NotebookEdit|Read|Grep|Glob|Bash|WebFetch|WebSearch|Agent|Task',
  PostToolUse: 'Edit|Write|MultiEdit|NotebookEdit|Bash|Agent|Task',
  // A background subagent's end, for the compact row in its parent's window (its start is PreToolUse on Agent).
  SubagentStop: null,
  Notification: null,
  Stop: null,
  SessionEnd: null,
};

export function shellQuote(s) {
  return `'${String(s).replace(/'/g, `'\\''`)}'`;
}

// QueueBox lives outside the host repository, so the hook names its script by absolute path: a path relative to
// the project would break in a worktree, which sits at a different depth.
export function hookConfig(scriptPath = SCRIPT) {
  const command = `node ${shellQuote(scriptPath.split(path.sep).join('/'))}`;
  const hooks = Object.create(null);
  for (const [event, matcher] of Object.entries(EVENTS)) {
    hooks[event] = [{ ...(matcher ? { matcher } : {}), hooks: [{ type: 'command', command, timeout: 10 }] }];
  }
  return { hooks };
}

// Ours is this very script, by its absolute path, or one by either name of the tool: the folder isn't renamed with
// it, so matching a name alone installed a fresh copy on every run (B18).
const SCRIPT_POSIX = SCRIPT.split(path.sep).join('/');
const SCRIPT_QUOTED = shellQuote(SCRIPT_POSIX);
const isOurHook = (x) => {
  if (!x || typeof x !== 'object') return false;
  const cmd = String(x.command || '');
  return cmd.includes(SCRIPT_POSIX) || cmd.includes(SCRIPT_QUOTED) || /(blockmap|queuebox)\/hooks\/claude-code\.js/i.test(cmd);
};
const ours = (entry) => Boolean(entry && typeof entry === 'object' && Array.isArray(entry.hooks) && entry.hooks.some(isOurHook));

export function hooksInstalled(root) {
  try {
    const hooks = JSON.parse(fs.readFileSync(path.join(root, '.claude', 'settings.local.json'), 'utf8')).hooks || {};
    return Object.keys(EVENTS).every((e) => Object.hasOwn(hooks, e) && Array.isArray(hooks[e]) && hooks[e].some(ours));
  } catch {
    return false;
  }
}

export function installHooks(root, action = 'print') {
  const file = path.join(root, '.claude', 'settings.local.json');
  const config = hookConfig();
  if (action === 'print') {
    return { message: `Add this to .claude/settings.local.json (or run \`qb hooks install\`):\n${JSON.stringify(config, null, 2)}`, config };
  }
  if (action !== 'install' && action !== 'uninstall') {
    throw new Error(`Unknown hook action: ${action}`);
  }
  const rel = path.relative(root, file);
  let settings = {};
  try {
    const raw = fs.readFileSync(file, 'utf8');
    settings = JSON.parse(raw);
    if (!settings || typeof settings !== 'object' || Array.isArray(settings)) {
      throw new Error(`${rel} must contain a JSON object.`);
    }
  } catch (err) {
    if (err.code === 'ENOENT') {
      if (action === 'uninstall') {
        return { message: `No ${rel} found; nothing to remove.`, file };
      }
    } else {
      throw new Error(`Could not read ${rel}: ${err.message}. Fix the file before running \`qb hooks ${action}\`.`);
    }
  }
  if (settings.hooks !== undefined) {
    if (!settings.hooks || typeof settings.hooks !== 'object' || Array.isArray(settings.hooks)) {
      throw new Error(`Invalid hooks shape in ${rel}: "hooks" must be a JSON object.`);
    }
    for (const [ev, entries] of Object.entries(settings.hooks)) {
      if (!Array.isArray(entries)) {
        throw new Error(`Invalid hooks shape in ${rel}: "hooks.${ev}" must be an array.`);
      }
      for (let i = 0; i < entries.length; i++) {
        const entry = entries[i];
        if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
          throw new Error(`Invalid hooks shape in ${rel}: "hooks.${ev}[${i}]" must be a JSON object.`);
        }
        if (entry.hooks !== undefined && !Array.isArray(entry.hooks)) {
          throw new Error(`Invalid hooks shape in ${rel}: "hooks.${ev}[${i}].hooks" must be an array.`);
        }
      }
    }
  }
  const existingHooks = settings.hooks || Object.create(null);
  const nextHooks = Object.create(null);
  // Every event, not only the ones listed now: an event QueueBox stopped using must not keep calling it.
  for (const event of new Set([...Object.keys(existingHooks), ...Object.keys(EVENTS)])) {
    const existing = Object.hasOwn(existingHooks, event) ? existingHooks[event] : [];
    const kept = [];
    for (const entry of existing) {
      if (!ours(entry)) {
        kept.push(entry);
      } else {
        const remaining = entry.hooks.filter((h) => !isOurHook(h));
        if (remaining.length) kept.push({ ...entry, hooks: remaining });
      }
    }
    if (action === 'install' && Object.hasOwn(config.hooks, event)) kept.push(...config.hooks[event]);
    if (kept.length) nextHooks[event] = kept;
  }
  if (Object.keys(nextHooks).length) settings.hooks = nextHooks;
  else delete settings.hooks;
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
  try {
    fs.writeFileSync(tmp, `${JSON.stringify(settings, null, 2)}\n`);
    fs.renameSync(tmp, file);
  } catch (err) {
    try {
      fs.rmSync(tmp, { force: true });
    } catch {
      // Best-effort cleanup.
    }
    throw err;
  }
  return {
    message:
      action === 'install'
        ? `Installed the QueueBox hooks in ${path.relative(root, file)}. New Claude Code sessions here join the board; \`QUEUEBOX=off\` turns them off for one session, \`qb hooks uninstall\` for good.`
        : `Removed the QueueBox hooks from ${path.relative(root, file)}.`,
    file,
  };
}
