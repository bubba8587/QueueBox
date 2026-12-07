// Wires the QueueBox hooks into a project's .claude/settings.local.json (per machine, ignored by
// git), or takes them out. Entries are recognized by the script path, so install is idempotent.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SCRIPT = path.join(HERE, 'claude-code.js');
const CODEX_SCRIPT = path.join(HERE, 'codex.js');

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

const CODEX_EVENTS = {
  SessionStart: null,
  UserPromptSubmit: null,
  Stop: null,
  SessionEnd: null,
};

export function shellQuote(s) {
  return `'${String(s).replace(/'/g, `'\\''`)}'`;
}

function buildHookConfig(events, scriptPath) {
  const command = `node ${shellQuote(scriptPath.split(path.sep).join('/'))}`;
  const hooks = Object.create(null);
  for (const [event, matcher] of Object.entries(events)) {
    hooks[event] = [{ ...(matcher ? { matcher } : {}), hooks: [{ type: 'command', command, timeout: 10 }] }];
  }
  return { hooks };
}

// QueueBox lives outside the host repository, so the hook names its script by absolute path: a path relative to
// the project would break in a worktree, which sits at a different depth.
export function hookConfig(scriptPath = SCRIPT) {
  return buildHookConfig(EVENTS, scriptPath);
}

export function codexHookConfig(scriptPath = CODEX_SCRIPT) {
  return buildHookConfig(CODEX_EVENTS, scriptPath);
}

function makeMatcher(scriptPath, fallbackPattern) {
  const posix = scriptPath.split(path.sep).join('/');
  const quoted = shellQuote(posix);
  const isOurHook = (x) => {
    if (!x || typeof x !== 'object') return false;
    const cmd = String(x.command || '');
    return cmd.includes(posix) || cmd.includes(quoted) || fallbackPattern.test(cmd);
  };
  const ours = (entry) => Boolean(entry && typeof entry === 'object' && Array.isArray(entry.hooks) && entry.hooks.some(isOurHook));
  return { isOurHook, ours };
}

// Ours is this very script, by its absolute path, or one by either name of the tool: the folder isn't renamed with
// it, so matching a name alone installed a fresh copy on every run (B18).
const CLAUDE_MATCH = makeMatcher(SCRIPT, /(blockmap|queuebox)\/hooks\/claude-code\.js/i);
const CODEX_MATCH = makeMatcher(CODEX_SCRIPT, /(blockmap|queuebox)\/hooks\/codex\.js/i);

function isInstalled(file, events, ours) {
  try {
    const hooks = JSON.parse(fs.readFileSync(file, 'utf8')).hooks || {};
    return Object.keys(events).every((e) => Object.hasOwn(hooks, e) && Array.isArray(hooks[e]) && hooks[e].some(ours));
  } catch {
    return false;
  }
}

export function hooksInstalled(root) {
  return isInstalled(path.join(root, '.claude', 'settings.local.json'), EVENTS, CLAUDE_MATCH.ours);
}

export function codexHooksInstalled(root) {
  return isInstalled(path.join(root, '.codex', 'hooks.json'), CODEX_EVENTS, CODEX_MATCH.ours);
}

function applyHooks({ root, file, config, events, match, label, harnessFlag, action }) {
  const rel = path.relative(root, file);
  const flagSuffix = harnessFlag ? ` --harness ${harnessFlag}` : '';
  if (action === 'print') {
    return { message: `Add this to ${rel} (or run \`qb hooks install${flagSuffix}\`):\n${JSON.stringify(config, null, 2)}`, config };
  }
  if (action !== 'install' && action !== 'uninstall') {
    throw new Error(`Unknown hook action: ${action}`);
  }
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
      throw new Error(`Could not read ${rel}: ${err.message}. Fix the file before running \`qb hooks ${action}${flagSuffix}\`.`);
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
  for (const event of new Set([...Object.keys(existingHooks), ...Object.keys(events)])) {
    const existing = Object.hasOwn(existingHooks, event) ? existingHooks[event] : [];
    const kept = [];
    for (const entry of existing) {
      if (!match.ours(entry)) {
        kept.push(entry);
      } else {
        const remaining = entry.hooks.filter((h) => !match.isOurHook(h));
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
        ? `Installed the QueueBox hooks in ${rel}. New ${label} sessions here join the board; \`QUEUEBOX=off\` turns them off for one session, \`qb hooks uninstall${flagSuffix}\` for good.`
        : `Removed the QueueBox hooks from ${rel}.`,
    file,
  };
}

export function installHooks(root, action = 'print') {
  return applyHooks({
    root,
    file: path.join(root, '.claude', 'settings.local.json'),
    config: hookConfig(),
    events: EVENTS,
    match: CLAUDE_MATCH,
    label: 'Claude Code',
    harnessFlag: '',
    action,
  });
}

export function installCodexHooks(root, action = 'print') {
  return applyHooks({
    root,
    file: path.join(root, '.codex', 'hooks.json'),
    config: codexHookConfig(),
    events: CODEX_EVENTS,
    match: CODEX_MATCH,
    label: 'Codex',
    harnessFlag: 'codex',
    action,
  });
}

const ANTIGRAVITY_SCRIPT = path.join(HERE, 'antigravity.js');
const ANTIGRAVITY_PRE_MATCHER = 'write_file|edit_file|read_file|run_command|search_web|invoke_subagent';
const ANTIGRAVITY_POST_MATCHER = 'write_file|edit_file|run_command';
const ANTIGRAVITY_MATCH = makeMatcher(ANTIGRAVITY_SCRIPT, /(blockmap|queuebox)\/hooks\/antigravity\.js/i);

export function antigravityHookConfig(scriptPath = ANTIGRAVITY_SCRIPT) {
  const command = `node ${shellQuote(scriptPath.split(path.sep).join('/'))}`;
  const handler = { type: 'command', command, timeout: 10 };
  return {
    queuebox: {
      SessionStart: [handler],
      PreInvocation: [handler],
      PreToolUse: [{ matcher: ANTIGRAVITY_PRE_MATCHER, hooks: [handler] }],
      PostToolUse: [{ matcher: ANTIGRAVITY_POST_MATCHER, hooks: [handler] }],
      Stop: [handler],
    },
  };
}

export function antigravityHooksInstalled(root) {
  try {
    const raw = JSON.parse(fs.readFileSync(path.join(root, '.agents', 'hooks.json'), 'utf8'));
    const qb = raw?.queuebox;
    if (!qb || typeof qb !== 'object' || qb.enabled === false) return false;
    const hasFlat = (arr) => Array.isArray(arr) && arr.some(ANTIGRAVITY_MATCH.isOurHook);
    const hasMatched = (arr) => Array.isArray(arr) && arr.some(ANTIGRAVITY_MATCH.ours);
    return hasFlat(qb.SessionStart) && hasFlat(qb.PreInvocation) && hasMatched(qb.PreToolUse) && hasMatched(qb.PostToolUse) && hasFlat(qb.Stop);
  } catch {
    return false;
  }
}

export function installAntigravityHooks(root, action = 'print') {
  const file = path.join(root, '.agents', 'hooks.json');
  const rel = path.relative(root, file);
  const config = antigravityHookConfig();
  if (action === 'print') {
    return { message: `Add this to ${rel} (or run \`qb hooks install --harness antigravity\`):\n${JSON.stringify(config, null, 2)}`, config };
  }
  if (action !== 'install' && action !== 'uninstall') {
    throw new Error(`Unknown hook action: ${action}`);
  }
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
      throw new Error(`Could not read ${rel}: ${err.message}. Fix the file before running \`qb hooks ${action} --harness antigravity\`.`);
    }
  }
  if (action === 'install') settings.queuebox = config.queuebox;
  else delete settings.queuebox;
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
        ? `Installed the QueueBox hooks in ${rel}. New Antigravity (App, CLI, IDE) sessions here join the board; \`QUEUEBOX=off\` turns them off for one session, \`qb hooks uninstall --harness antigravity\` for good.`
        : `Removed the QueueBox hooks from ${rel}.`,
    file,
  };
}
