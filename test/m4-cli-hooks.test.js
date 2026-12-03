import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawn, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

import { parse, suggestCommand } from '../cli.js';
import { openStore } from '../core/store.js';
import { hookConfig, installHooks, hooksInstalled, shellQuote } from '../hooks/install.js';
import { dirtySnapshot, editedBetween, saveSnapshot, takeSnapshot } from '../hooks/bashedits.js';
import { note, takeNotes } from '../hooks/claude-code.js';
import { lineCounts } from '../hooks/lines.js';
import { importChecklist } from '../adapters/markdown-checklist.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CLI = path.join(ROOT, 'cli.js');
const QB = path.join(ROOT, 'qb');
const HOOK = path.join(ROOT, 'hooks', 'claude-code.js');

const SAMPLE_BOARD = {
  schema: 1,
  name: 'M4Test',
  base: 'main',
  staleAfterMin: 30,
  districts: [{ id: 'core', name: 'Core' }],
  blocks: [
    { id: 'alpha', name: 'Alpha', district: 'core', paths: ['src/alpha/**'], about: 'Alpha module' },
    { id: 'beta', name: 'Beta', district: 'core', paths: ['src/beta/**'], about: 'Beta module' },
  ],
};

function makeTmpBoard(board = SAMPLE_BOARD, { git = false } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-m4-'));
  const boardDir = path.join(dir, '.queuebox');
  fs.mkdirSync(boardDir, { recursive: true });
  fs.writeFileSync(path.join(boardDir, 'board.json'), JSON.stringify(board, null, 2));
  fs.mkdirSync(path.join(dir, 'src', 'alpha'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'src', 'beta'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'src', 'alpha', 'a.js'), 'export const a = 1;\n');
  fs.writeFileSync(path.join(dir, 'src', 'beta', 'b.js'), 'export const b = 2;\n');
  if (git) {
    fs.writeFileSync(path.join(dir, '.gitignore'), '.queuebox/live/\n');
    execFileSync('git', ['init', '-b', 'main'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['config', 'user.email', 'test@example.com'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['config', 'user.name', 'Test'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['add', '.'], { cwd: dir, stdio: 'ignore' });
    execFileSync('git', ['commit', '-m', 'init'], { cwd: dir, stdio: 'ignore' });
  }
  return {
    dir,
    boardDir,
    done: () => fs.rmSync(dir, { recursive: true, force: true }),
  };
}

function runCli(args, { cwd = os.tmpdir(), env = {} } = {}) {
  const res = spawnSync(process.execPath, [CLI, ...args], {
    cwd,
    env: { ...process.env, QUEUEBOX_URL: '', QUEUEBOX_AGENT: '', CLAUDE_CODE_SESSION_ID: '', ...env },
    encoding: 'utf8',
    timeout: 15_000,
  });
  return { status: res.status, stdout: res.stdout || '', stderr: res.stderr || '' };
}

// ---------------------------------------------------------------------------------------------
// 1. parse() & suggestCommand() unit tests

test('parse() handles --help, -h, --version, -v, and <cmd> --help', () => {
  assert.deepEqual(parse(['--help']), { cmd: 'board', pos: [], flags: { help: true } });
  assert.deepEqual(parse(['-h']), { cmd: 'board', pos: [], flags: { help: true } });
  assert.deepEqual(parse(['--version']), { cmd: 'board', pos: [], flags: { version: true } });
  assert.deepEqual(parse(['-v']), { cmd: 'board', pos: [], flags: { version: true } });
  assert.deepEqual(parse(['reserve', '--help']), { cmd: 'reserve', pos: [], flags: { help: true } });
  assert.deepEqual(parse(['reserve', '-h']), { cmd: 'reserve', pos: [], flags: { help: true } });
});

test('parse() preserves multiple = signs in --key=val flags', () => {
  const r = parse(['--url=http://host:4477/?token=abc&x=1', '--detail=a=b=c']);
  assert.equal(r.flags.url, 'http://host:4477/?token=abc&x=1');
  assert.equal(r.flags.detail, 'a=b=c');
});

test('parse() accepts dash-prefixed values for VALUE_FLAGS', () => {
  const r1 = parse(['bug', 'Crash on dash', '--detail', '- item one']);
  assert.equal(r1.cmd, 'bug');
  assert.deepEqual(r1.pos, ['Crash on dash']);
  assert.equal(r1.flags.detail, '- item one');

  const r2 = parse(['item', 'T1', 'done', '--note', '-1', '--title', '- foo']);
  assert.equal(r2.flags.note, '-1');
  assert.equal(r2.flags.title, '- foo');
});

test('parse() handles --json, -j, and -- passthrough', () => {
  assert.equal(parse(['--json']).flags.json, true);
  assert.equal(parse(['-j']).flags.json, true);
  const r = parse(['run', '--agent', 'a1', '--', 'echo', '--help', '--json']);
  assert.equal(r.cmd, 'run');
  assert.equal(r.flags.agent, 'a1');
  assert.equal(r.flags.help, undefined);
  assert.equal(r.flags.json, undefined);
  assert.deepEqual(r.pos, ['echo', '--help', '--json']);
});

test('suggestCommand() finds close matches and returns null for distant input', () => {
  assert.equal(suggestCommand('reserv'), 'reserve');
  assert.equal(suggestCommand('docter'), 'doctor');
  assert.equal(suggestCommand('agnts'), 'agents');
  assert.equal(suggestCommand('zzzzzzzzzz'), null);
});

// ---------------------------------------------------------------------------------------------
// 2. CLI integration tests

test('qb --help, -h, --version, -v, and <cmd> --help work outside a QueueBox repo', () => {
  const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-nobrd-'));
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

    for (const flag of ['--help', '-h']) {
      const r = runCli([flag], { cwd: emptyDir });
      assert.equal(r.status, 0);
      assert.match(r.stdout, /qb, the QueueBox command line/);
    }

    for (const flag of ['--version', '-v']) {
      const r = runCli([flag], { cwd: emptyDir });
      assert.equal(r.status, 0);
      assert.equal(r.stdout.trim(), `queuebox ${pkg.version}`);
    }

    const sub = runCli(['reserve', '--help'], { cwd: emptyDir });
    assert.equal(sub.status, 0);
    assert.match(sub.stdout, /qb reserve/);
  } finally {
    fs.rmSync(emptyDir, { recursive: true, force: true });
  }
});

test('unknown command prints Levenshtein "Did you mean?" suggestion and supports --json', () => {
  const r1 = runCli(['reserv']);
  assert.equal(r1.status, 2);
  assert.match(r1.stderr, /Unknown command "reserv"\. Did you mean "reserve"\?/);

  const r2 = runCli(['reserv', '--json']);
  assert.equal(r2.status, 2);
  const parsed = JSON.parse(r2.stdout);
  assert.match(parsed.error, /Did you mean "reserve"/);
});

test('--json works on default qb / qb board and on error exits', () => {
  const t = makeTmpBoard();
  const emptyDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-err-'));
  try {
    const r1 = runCli(['--json'], { cwd: t.dir });
    assert.equal(r1.status, 0, r1.stderr);
    const j1 = JSON.parse(r1.stdout);
    assert.equal(j1.board, 'M4Test');
    assert.equal(j1.blocks.length, 2);
    assert.ok(Array.isArray(j1.agents));
    assert.ok(Array.isArray(j1.queue));
    assert.equal(typeof j1.summary, 'string');

    const r2 = runCli(['board', '--json'], { cwd: t.dir });
    assert.equal(r2.status, 0, r2.stderr);
    assert.equal(JSON.parse(r2.stdout).board, 'M4Test');

    const rErr = runCli(['--json'], { cwd: emptyDir });
    assert.notEqual(rErr.status, 0);
    const jErr = JSON.parse(rErr.stdout);
    assert.equal(typeof jErr.error, 'string');
    assert.ok(jErr.error.length > 0);
  } finally {
    t.done();
    fs.rmSync(emptyDir, { recursive: true, force: true });
  }
});

test('qb run --agent exits cleanly (code 0), logs agent.leave, and propagates non-zero exit codes', () => {
  const t = makeTmpBoard();
  try {
    const r0 = runCli(['run', '--agent', 'runner-1', '--', 'true'], { cwd: t.dir });
    assert.equal(r0.status, 0, `expected exit 0, got ${r0.status}; stderr: ${r0.stderr}`);
    assert.doesNotMatch(r0.stderr, /catch is not a function/);

    const store = openStore(t.boardDir);
    const events = store.readEvents();
    assert.ok(events.some((e) => e.type === 'agent.join' && e.by === 'runner-1'));
    assert.ok(events.some((e) => e.type === 'agent.leave' && e.by === 'runner-1'));

    const r42 = runCli(['run', '--agent', 'runner-2', '--', 'sh', '-c', 'exit 42'], { cwd: t.dir });
    assert.equal(r42.status, 42, `expected exit 42, got ${r42.status}; stderr: ${r42.stderr}`);
    const events2 = store.readEvents();
    assert.ok(events2.some((e) => e.type === 'agent.leave' && e.by === 'runner-2'));
  } finally {
    t.done();
  }
});

test('CLI commands: doctor, which, show, blocks, agents, log, check, mine (glossary)', () => {
  const t = makeTmpBoard(SAMPLE_BOARD, { git: true });
  try {
    const env = { QUEUEBOX_AGENT: 'agent-1' };

    assert.equal(runCli(['join', '--name', 'Ada'], { cwd: t.dir, env }).status, 0);
    const mineEmpty = runCli(['mine'], { cwd: t.dir, env });
    assert.equal(mineEmpty.status, 0);
    assert.match(mineEmpty.stdout, /Nothing reserved\./);
    assert.doesNotMatch(mineEmpty.stdout, /Holding/);

    assert.equal(runCli(['reserve', 'alpha', '--for', 'testing'], { cwd: t.dir, env }).status, 0);
    const mineReserved = runCli(['mine'], { cwd: t.dir, env });
    assert.equal(mineReserved.status, 0);
    assert.match(mineReserved.stdout, /Reserved: Alpha \(alpha\)/);

    const whichRes = runCli(['which', 'src/alpha/a.js', '--json'], { cwd: t.dir, env });
    assert.equal(whichRes.status, 0);
    assert.equal(JSON.parse(whichRes.stdout)[0].block, 'alpha');

    const showRes = runCli(['show', 'alpha', '--json'], { cwd: t.dir, env });
    assert.equal(showRes.status, 0);
    assert.equal(JSON.parse(showRes.stdout).block.id, 'alpha');

    const blocksRes = runCli(['blocks', '--json'], { cwd: t.dir, env });
    assert.equal(blocksRes.status, 0);
    assert.equal(JSON.parse(blocksRes.stdout).length, 2);

    const agentsRes = runCli(['agents', '--json'], { cwd: t.dir, env });
    assert.equal(agentsRes.status, 0);
    assert.equal(JSON.parse(agentsRes.stdout).length, 1);

    const logRes = runCli(['log', '-n', '5'], { cwd: t.dir, env });
    assert.equal(logRes.status, 0);
    assert.match(logRes.stdout, /Ada/);

    // Edit a file inside reserved block alpha -> check passes
    fs.writeFileSync(path.join(t.dir, 'src', 'alpha', 'a.js'), 'export const a = 2;\n');
    const checkOk = runCli(['check', '--json'], { cwd: t.dir, env });
    assert.equal(checkOk.status, 0);
    assert.equal(JSON.parse(checkOk.stdout).ok, true);

    // Edit a file outside reserved block (beta) -> check exits 1
    fs.writeFileSync(path.join(t.dir, 'src', 'beta', 'b.js'), 'export const b = 3;\n');
    const checkFail = runCli(['check', '--json'], { cwd: t.dir, env });
    assert.equal(checkFail.status, 1);
    assert.equal(JSON.parse(checkFail.stdout).ok, false);

    // doctor reports counts cleanly (board.json is unclaimed so exit 1 is expected, JSON valid)
    const docRes = runCli(['doctor', '--json'], { cwd: t.dir, env });
    const docJson = JSON.parse(docRes.stdout);
    assert.equal(typeof docJson.files, 'number');
    assert.deepEqual(docJson.empty, []);
    assert.deepEqual(docJson.stale, []);
  } finally {
    t.done();
  }
});

test('qb next atomically claims a blockless item under concurrent races', async () => {
  const t = makeTmpBoard();
  try {
    // Human files a blockless task and queues it
    const filed = runCli(['task', 'Investigate flaky CI', '--json'], { cwd: t.dir });
    assert.equal(filed.status, 0, filed.stderr);
    const itemId = JSON.parse(filed.stdout).id;
    const q = runCli(['queue', itemId], { cwd: t.dir });
    assert.equal(q.status, 0, q.stderr);

    // Spawn two agents racing to run `qb next --any`
    const spawnNext = (agent) => new Promise((resolve) => {
      const child = spawn(process.execPath, [CLI, 'next', '--any', '--json'], {
        cwd: t.dir,
        env: { ...process.env, QUEUEBOX_URL: '', QUEUEBOX_AGENT: agent, CLAUDE_CODE_SESSION_ID: '' },
      });
      let stdout = '';
      let stderr = '';
      child.stdout.on('data', (d) => (stdout += d));
      child.stderr.on('data', (d) => (stderr += d));
      child.on('exit', (code) => resolve({ agent, code, stdout, stderr }));
    });

    const [a, b] = await Promise.all([spawnNext('racer-a'), spawnNext('racer-b')]);
    const winners = [a, b].filter((r) => r.code === 0 && JSON.parse(r.stdout).items?.includes(itemId));
    assert.equal(winners.length, 1, `expected exactly 1 winner, got: ${JSON.stringify([a, b])}`);

    const st = openStore(t.boardDir).state();
    assert.equal(st.items[itemId].assignee, winners[0].agent);
    assert.equal(st.items[itemId].status, 'doing');
    assert.equal(st.items[itemId].queued, null);
  } finally {
    t.done();
  }
});

test('qb shell wrapper executes directly and via chained symlinks', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-sym-'));
  try {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));

    const direct = spawnSync(QB, ['--version'], { cwd: tmp, encoding: 'utf8' });
    assert.equal(direct.status, 0, direct.stderr);
    assert.equal(direct.stdout.trim(), `queuebox ${pkg.version}`);

    const link1 = path.join(tmp, 'qb-link1');
    const subDir = path.join(tmp, 'sub dir');
    fs.mkdirSync(subDir, { recursive: true });
    const link2 = path.join(subDir, 'qb-link2');
    fs.symlinkSync(QB, link1);
    fs.symlinkSync(path.relative(subDir, link1), link2);

    const viaSymlink = spawnSync(link2, ['--version'], { cwd: tmp, encoding: 'utf8' });
    assert.equal(viaSymlink.status, 0, viaSymlink.stderr);
    assert.equal(viaSymlink.stdout.trim(), `queuebox ${pkg.version}`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------------------------
// 3. hooks/install.js tests

test('hooks/install.js throws on malformed settings.local.json without wiping it', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-inst-bad-'));
  try {
    const file = path.join(root, '.claude', 'settings.local.json');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const broken = '{ "hooks": [ broken json ';
    fs.writeFileSync(file, broken);

    assert.throws(() => installHooks(root, 'install'), /Could not read/);
    assert.equal(fs.readFileSync(file, 'utf8'), broken);

    assert.throws(() => installHooks(root, 'uninstall'), /Could not read/);
    assert.equal(fs.readFileSync(file, 'utf8'), broken);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('hooks/install.js atomic install/uninstall roundtrip preserves other settings and hooks', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-inst-rt-'));
  try {
    const file = path.join(root, '.claude', 'settings.local.json');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify({
      permissions: { allow: ['Read'] },
      hooks: { Stop: [{ hooks: [{ type: 'command', command: 'echo keep' }] }] },
    }, null, 2));

    installHooks(root, 'install');
    assert.equal(hooksInstalled(root), true);
    const afterInstall = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.deepEqual(afterInstall.permissions, { allow: ['Read'] });
    assert.ok(afterInstall.hooks.Stop.some((e) => e.hooks[0].command === 'echo keep'));

    installHooks(root, 'uninstall');
    assert.equal(hooksInstalled(root), false);
    const afterUninstall = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.deepEqual(afterUninstall.permissions, { allow: ['Read'] });
    assert.equal(afterUninstall.hooks.Stop.length, 1);
    assert.equal(afterUninstall.hooks.Stop[0].hooks[0].command, 'echo keep');

    // No leftover .tmp files
    const leftovers = fs.readdirSync(path.dirname(file)).filter((f) => f.includes('.tmp'));
    assert.deepEqual(leftovers, []);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('hooks/install.js shellQuote and hookConfig safely quote special shell characters', () => {
  const weirdPath = `/tmp/my $HOME \`id\` "dir" 'o'hare/claude-code.js`;
  const cfg = hookConfig(weirdPath);
  const cmd = cfg.hooks.Stop[0].hooks[0].command;
  assert.ok(cmd.startsWith('node '));

  // Verify POSIX sh receives the exact literal string with zero expansion
  const quoted = shellQuote(weirdPath);
  const out = execFileSync('/bin/sh', ['-c', `printf '%s' ${quoted}`], { encoding: 'utf8' });
  assert.equal(out, weirdPath);
});

// ---------------------------------------------------------------------------------------------
// 4. hooks/bashedits.js tests

test('hooks/bashedits.js detects edited files and survives stale/missing snapshot pruning', () => {
  const t = makeTmpBoard(SAMPLE_BOARD, { git: true });
  try {
    const before = dirtySnapshot(t.dir);
    assert.ok(before);

    fs.writeFileSync(path.join(t.dir, 'src', 'alpha', 'a.js'), 'export const a = 99;\n');
    const after = dirtySnapshot(t.dir);
    assert.deepEqual(editedBetween(before, after), ['src/alpha/a.js']);

    const liveDir = path.join(t.boardDir, 'live');
    const bashDir = path.join(liveDir, 'bash');
    fs.mkdirSync(bashDir, { recursive: true });

    // Create a stale snapshot (>1h old) and a dangling symlink (causes statSync ENOENT)
    const staleFile = path.join(bashDir, 'old.json');
    fs.writeFileSync(staleFile, '{}');
    const oldTime = new Date(Date.now() - 2 * 3600_000);
    fs.utimesSync(staleFile, oldTime, oldTime);
    fs.symlinkSync(path.join(bashDir, 'does-not-exist'), path.join(bashDir, 'dangling.json'));

    // saveSnapshot must prune staleFile, survive statSync ENOENT on dangling symlink, and save the new snapshot
    saveSnapshot(liveDir, 'tool-123', before);
    assert.equal(fs.existsSync(staleFile), false);
    const loaded = takeSnapshot(liveDir, 'tool-123');
    assert.deepEqual(loaded, before);
    assert.equal(takeSnapshot(liveDir, 'tool-123'), null);
  } finally {
    t.done();
  }
});

// ---------------------------------------------------------------------------------------------
// 5. hooks/claude-code.js tests

test('hooks/claude-code.js note()/takeNotes() handle parallel writes and sanitize agent IDs', () => {
  const t = makeTmpBoard();
  try {
    const store = openStore(t.boardDir);
    const evil = '../evil/../../escape';
    note(store, evil, 'first note');
    note(store, evil, 'second note');
    note(store, 'other-agent', 'other note');

    // Verify no files escaped .queuebox/live/hooks/
    const hooksDir = path.join(store.live, 'hooks');
    const entries = fs.readdirSync(hooksDir);
    assert.equal(entries.length, 3);
    assert.equal(fs.existsSync(path.join(store.live, 'evil')), false);

    const taken = takeNotes(store, evil);
    assert.match(taken, /first note/);
    assert.match(taken, /second note/);
    assert.doesNotMatch(taken, /other note/);

    // Subsequent takeNotes returns empty, while other-agent's note remains
    assert.equal(takeNotes(store, evil), '');
    assert.equal(takeNotes(store, 'other-agent'), 'other note');
  } finally {
    t.done();
  }
});

test('hooks/claude-code.js flushes large SessionStart JSON output without pipe truncation', () => {
  // Build a board with many frozen blocks to produce a large SessionStart briefing
  const blocks = Array.from({ length: 80 }, (_, i) => ({
    id: `blk-${i}`,
    name: `Block Number ${i} With A Fairly Long Descriptive Title`,
    district: 'core',
    paths: [`src/b${i}/**`],
    about: `About block ${i}`,
  }));
  const t = makeTmpBoard({ ...SAMPLE_BOARD, blocks });
  try {
    const store = openStore(t.boardDir);
    // Freeze 40 blocks so the briefing text is large
    const evs = blocks.slice(0, 40).map((b) => ({
      type: 'block.freeze',
      ts: Date.now(),
      by: 'human',
      block: b.id,
      on: true,
      note: 'freeze reason for testing large stdout flush',
    }));
    store.commit(evs);

    const res = spawnSync(process.execPath, [HOOK], {
      cwd: t.dir,
      input: JSON.stringify({ hook_event_name: 'SessionStart', cwd: t.dir, session_id: 'bigpipe1' }),
      env: { ...process.env, QUEUEBOX_SERVE: 'off', QUEUEBOX_AGENT: '' },
      encoding: 'utf8',
      timeout: 15_000,
    });
    assert.equal(res.status, 0, res.stderr);
    const parsed = JSON.parse(res.stdout);
    assert.equal(parsed.hookSpecificOutput.hookEventName, 'SessionStart');
    assert.ok(parsed.hookSpecificOutput.additionalContext.includes('blk-39'));
  } finally {
    t.done();
  }
});

test('hooks/claude-code.js note()/takeNotes() prevent agent ID prefix and sanitization collisions', () => {
  const t = makeTmpBoard();
  try {
    const store = openStore(t.boardDir);
    note(store, 'a', 'note for a');
    note(store, 'a-1', 'note for a-1');
    note(store, 'a@1', 'note for a@1');
    note(store, 'a-2026', 'note for a-2026');
    note(store, 'a.1', 'note for a.1');
    note(store, 'a_1', 'note for a_1');

    assert.equal(takeNotes(store, 'a'), 'note for a');
    assert.equal(takeNotes(store, 'a'), '');
    assert.equal(takeNotes(store, 'a-1'), 'note for a-1');
    assert.equal(takeNotes(store, 'a@1'), 'note for a@1');
    assert.equal(takeNotes(store, 'a-2026'), 'note for a-2026');
    assert.equal(takeNotes(store, 'a.1'), 'note for a.1');
    assert.equal(takeNotes(store, 'a_1'), 'note for a_1');
  } finally {
    t.done();
  }
});

test('qb serve --port 0 exits cleanly on immediate SIGTERM after readiness banner', async () => {
  const t = makeTmpBoard();
  try {
    for (let i = 0; i < 3; i++) {
      const result = await new Promise((resolve, reject) => {
        const child = spawn(process.execPath, [CLI, 'serve', '--port', '0'], {
          cwd: t.dir,
          env: { ...process.env, QUEUEBOX_URL: '', QUEUEBOX_PORT: '' },
        });
        let stdout = '';
        let stderr = '';
        let signaled = false;
        const timer = setTimeout(() => {
          child.kill('SIGKILL');
          reject(new Error(`run ${i + 1} timed out; stdout=${stdout} stderr=${stderr}`));
        }, 10_000);
        child.stdout.on('data', (chunk) => {
          stdout += chunk;
          if (!signaled && /http:\/\/127\.0\.0\.1:\d+/.test(stdout)) {
            signaled = true;
            child.kill('SIGTERM');
          }
        });
        child.stderr.on('data', (chunk) => { stderr += chunk; });
        child.on('exit', (code, signal) => {
          clearTimeout(timer);
          resolve({ code, signal, stdout, stderr });
        });
      });
      assert.equal(result.code, 0, `run ${i + 1}: expected exit code 0, got code=${result.code} signal=${result.signal} stderr=${result.stderr}`);
      assert.equal(result.signal, null, `run ${i + 1}: expected signal null, got ${result.signal}`);
    }
  } finally {
    t.done();
  }
});

test('hooks/install.js uninstall removes uppercase QueueBox and single-quoted hook paths while keeping unrelated hooks', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-inst-ours-'));
  try {
    const file = path.join(root, '.claude', 'settings.local.json');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const uppercaseCmd = 'node /other/QueueBox/hooks/claude-code.js';
    const quotedApostropheCmd = `node ${shellQuote("/other/o'hare/QueueBox/hooks/claude-code.js")}`;
    const quotedLocalCmd = `node ${shellQuote(HOOK.split(path.sep).join('/'))}`;
    fs.writeFileSync(file, JSON.stringify({
      hooks: {
        Stop: [
          { hooks: [{ type: 'command', command: uppercaseCmd }] },
          { hooks: [{ type: 'command', command: quotedApostropheCmd }] },
          { hooks: [{ type: 'command', command: quotedLocalCmd }] },
          { hooks: [{ type: 'command', command: 'echo keep-me' }] },
        ],
      },
    }, null, 2));

    installHooks(root, 'uninstall');
    const after = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(after.hooks.Stop.length, 1);
    assert.equal(after.hooks.Stop[0].hooks[0].command, 'echo keep-me');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('hooks/claude-code.js parallel takeNotes() readers deliver each note at most once', async () => {
  const t = makeTmpBoard();
  try {
    const store = openStore(t.boardDir);
    const total = 40;
    const expected = [];
    for (let i = 0; i < total; i++) {
      const msg = `parallel-note-${i}`;
      expected.push(msg);
      note(store, 'race-agent', msg);
    }

    const readerScript = `
      import { openStore } from ${JSON.stringify(path.join(ROOT, 'core', 'store.js'))};
      import { takeNotes } from ${JSON.stringify(HOOK)};
      const out = takeNotes(openStore(process.argv[1]), 'race-agent');
      process.stdout.write(JSON.stringify(out ? out.split('\\n') : []));
    `;

    const spawnReader = () => new Promise((resolve, reject) => {
      const child = spawn(process.execPath, ['--input-type=module', '-e', readerScript, t.boardDir], {
        cwd: t.dir,
      });
      let stdout = '';
      let stderr = '';
      child.stdout.on('data', (d) => (stdout += d));
      child.stderr.on('data', (d) => (stderr += d));
      child.on('error', reject);
      child.on('exit', (code) => {
        if (code !== 0) return reject(new Error(`reader exited ${code}: ${stderr}`));
        resolve(JSON.parse(stdout));
      });
    });

    const results = await Promise.all([spawnReader(), spawnReader(), spawnReader(), spawnReader()]);
    const delivered = results.flat();
    assert.equal(delivered.length, total, `expected ${total} total deliveries, got ${delivered.length}`);
    assert.equal(new Set(delivered).size, total, 'duplicate note delivery detected');
    assert.deepEqual([...delivered].sort(), [...expected].sort());

    // No leftover .txt or .claim-* files
    const hooksDir = path.join(store.live, 'hooks');
    assert.deepEqual(fs.readdirSync(hooksDir), []);
  } finally {
    t.done();
  }
});

test('hooks/install.js rejects malformed settings.hooks shapes and unknown action without modifying file', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-inst-shape-'));
  try {
    const file = path.join(root, '.claude', 'settings.local.json');
    fs.mkdirSync(path.dirname(file), { recursive: true });

    const malformed = [
      '{"hooks": "bad"}',
      '{"hooks": {"SessionStart": {}}}',
      '{"hooks": {"SessionStart": [null]}}',
      '{"hooks": {"SessionStart": [{"hooks": "bad"}]}}',
    ];

    for (const raw of malformed) {
      fs.writeFileSync(file, raw);
      assert.equal(hooksInstalled(root), false);
      assert.throws(() => installHooks(root, 'install'), /Invalid hooks shape/);
      assert.equal(fs.readFileSync(file, 'utf8'), raw);
      assert.throws(() => installHooks(root, 'uninstall'), /Invalid hooks shape/);
      assert.equal(fs.readFileSync(file, 'utf8'), raw);
    }

    // Valid installed hooks must not be silently uninstalled by an unknown action
    fs.rmSync(file, { force: true });
    installHooks(root, 'install');
    assert.equal(hooksInstalled(root), true);
    const beforeTypo = fs.readFileSync(file, 'utf8');
    assert.throws(() => installHooks(root, 'typo'), /Unknown hook action: typo/);
    assert.equal(fs.readFileSync(file, 'utf8'), beforeTypo);
    assert.equal(hooksInstalled(root), true);
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('hooks/bashedits.js saveSnapshot/takeSnapshot isolate colliding and long-prefix IDs', () => {
  const t = makeTmpBoard();
  try {
    const liveDir = path.join(t.boardDir, 'live');
    const snapSlash = { root: t.dir, files: Object.assign(Object.create(null), { 'src/alpha/a.js': 100 }) };
    const snapUnder = { root: t.dir, files: Object.assign(Object.create(null), { 'src/beta/b.js': 200 }) };

    saveSnapshot(liveDir, 'tool/1', snapSlash);
    saveSnapshot(liveDir, 'tool_1', snapUnder);

    assert.deepEqual(takeSnapshot(liveDir, 'tool/1'), snapSlash);
    assert.deepEqual(takeSnapshot(liveDir, 'tool_1'), snapUnder);
    assert.equal(takeSnapshot(liveDir, 'tool/1'), null);
    assert.equal(takeSnapshot(liveDir, 'tool_1'), null);

    // >120-char shared prefix IDs must not collide
    const prefix = 'x'.repeat(130);
    const idA = `${prefix}-A`;
    const idB = `${prefix}-B`;
    const snapA = { root: t.dir, files: Object.assign(Object.create(null), { 'a.js': 1 }) };
    const snapB = { root: t.dir, files: Object.assign(Object.create(null), { 'b.js': 2 }) };

    saveSnapshot(liveDir, idA, snapA);
    saveSnapshot(liveDir, idB, snapB);

    assert.deepEqual(takeSnapshot(liveDir, idA), snapA);
    assert.deepEqual(takeSnapshot(liveDir, idB), snapB);
  } finally {
    t.done();
  }
});

test('prototype property names are rejected as unknown commands (exit 2) and unknown board subcommands (exit 3)', () => {
  const t = makeTmpBoard();
  try {
    for (const badCmd of ['toString', 'constructor', '__proto__', 'valueOf']) {
      const r = runCli([badCmd], { cwd: t.dir });
      assert.equal(r.status, 2, `qb ${badCmd}: expected exit 2, got ${r.status} (stderr=${r.stderr})`);
      assert.match(r.stderr, new RegExp(`Unknown command "${badCmd}"\\.`));

      const rJson = runCli([badCmd, '--json'], { cwd: t.dir });
      assert.equal(rJson.status, 2);
      assert.match(JSON.parse(rJson.stdout).error, new RegExp(`Unknown command "${badCmd}"\\.`));
    }

    const rHelp = runCli(['toString', '--help'], { cwd: t.dir });
    assert.equal(rHelp.status, 0);
    assert.match(rHelp.stdout, /qb, the QueueBox command line/);

    for (const badSub of ['__proto__', 'toString', 'constructor']) {
      const r = runCli(['board', badSub], { cwd: t.dir });
      assert.equal(r.status, 3, `qb board ${badSub}: expected exit 3, got ${r.status} (stderr=${r.stderr})`);
      assert.match(r.stderr, /`qb board` reshapes with/);
    }
  } finally {
    t.done();
  }
});

test('qb serve rejects missing, empty, non-numeric, negative, and out-of-range --port with exit 3, while --port=0 works', async () => {
  const t = makeTmpBoard();
  try {
    const badCases = [
      ['serve', '--port'],
      ['serve', '--port='],
      ['serve', '--port', 'abc'],
      ['serve', '--port', '-1'],
      ['serve', '--port', '70000'],
      ['serve', '--port', '12.5'],
      ['serve', '--host'],
      ['log', '-n'],
      ['log', '-n', 'abc'],
      ['log', '-n', '0'],
    ];

    for (const args of badCases) {
      const r = runCli(args, { cwd: t.dir });
      assert.equal(r.status, 3, `qb ${args.join(' ')}: expected exit 3, got ${r.status} (stderr=${r.stderr})`);
      assert.match(r.stderr, /^qb: /);
      assert.doesNotMatch(r.stderr, /EACCES/);
    }

    // Verify --port=0 still binds an ephemeral port cleanly
    const result = await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, [CLI, 'serve', '--port=0'], {
        cwd: t.dir,
        env: { ...process.env, QUEUEBOX_URL: '', QUEUEBOX_PORT: '' },
      });
      let stdout = '';
      let stderr = '';
      let signaled = false;
      const timer = setTimeout(() => {
        child.kill('SIGKILL');
        reject(new Error(`--port=0 timed out; stdout=${stdout} stderr=${stderr}`));
      }, 10_000);
      child.stdout.on('data', (chunk) => {
        stdout += chunk;
        if (!signaled && /http:\/\/127\.0\.0\.1:\d+/.test(stdout)) {
          signaled = true;
          child.kill('SIGTERM');
        }
      });
      child.stderr.on('data', (chunk) => { stderr += chunk; });
      child.on('exit', (code, signal) => {
        clearTimeout(timer);
        resolve({ code, signal, stdout, stderr });
      });
    });
    assert.equal(result.code, 0, `expected exit 0, got code=${result.code} signal=${result.signal} stderr=${result.stderr}`);
    assert.match(result.stdout, /http:\/\/127\.0\.0\.1:\d+/);
  } finally {
    t.done();
  }
});

// ---------------------------------------------------------------------------------------------
// 6. Iteration 2 regression tests (all 7 Challenger defects)

test('qb ask --wait --timeout <invalid> exits 3 with zero board mutations', () => {
  const t = makeTmpBoard();
  try {
    const store = openStore(t.boardDir);
    assert.equal(store.readEvents().length, 0);

    const invalidTimeouts = ['0', '-1', 'abc', 'NaN', 'Infinity', '', '   ', '--json'];
    for (const val of invalidTimeouts) {
      const r = runCli(['ask', `question-${val}`, '--wait', '--timeout', val], {
        cwd: t.dir,
        env: { QUEUEBOX_AGENT: 'asker-1' },
      });
      assert.equal(r.status, 3, `--timeout ${JSON.stringify(val)}: expected exit 3, got ${r.status} (stderr=${r.stderr})`);
      assert.match(r.stderr, /--timeout needs a positive number of minutes/);
      assert.equal(store.readEvents().length, 0, `--timeout ${JSON.stringify(val)} mutated events.jsonl`);
    }
  } finally {
    t.done();
  }
});

test('hooks/install.js handles Object.prototype keys in settings.hooks on install and uninstall', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-inst-proto-'));
  try {
    const file = path.join(root, '.claude', 'settings.local.json');
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const raw = JSON.stringify({
      hooks: {
        toString: [{ hooks: [{ type: 'command', command: 'echo toString-user' }] }],
        constructor: [{ hooks: [{ type: 'command', command: 'echo constructor-user' }] }],
        valueOf: [{ hooks: [{ type: 'command', command: 'echo valueOf-user' }] }],
        __proto__: [{ hooks: [{ type: 'command', command: 'echo proto-user' }] }],
      },
    }, null, 2);
    // Write raw JSON with literal "__proto__" key
    const rawWithProto = raw.replace('"valueOf":', '"__proto__": [{"hooks":[{"type":"command","command":"echo proto-user"}]}],\n    "valueOf":');
    fs.writeFileSync(file, rawWithProto);

    installHooks(root, 'install');
    assert.equal(hooksInstalled(root), true);
    const afterInstall = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(afterInstall.hooks.toString[0].hooks[0].command, 'echo toString-user');
    assert.equal(afterInstall.hooks.constructor[0].hooks[0].command, 'echo constructor-user');
    assert.equal(afterInstall.hooks.valueOf[0].hooks[0].command, 'echo valueOf-user');
    assert.equal(Object.hasOwn(afterInstall.hooks, '__proto__'), true);
    assert.equal(afterInstall.hooks.__proto__[0].hooks[0].command, 'echo proto-user');

    installHooks(root, 'uninstall');
    assert.equal(hooksInstalled(root), false);
    const afterUninstall = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(afterUninstall.hooks.toString[0].hooks[0].command, 'echo toString-user');
    assert.equal(Object.hasOwn(afterUninstall.hooks, '__proto__'), true);
    assert.equal(afterUninstall.hooks.__proto__[0].hooks[0].command, 'echo proto-user');
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test('adapters/markdown-checklist.js imports CRLF and CR files identically to LF', () => {
  const src = { file: 'TODO.md', prefix: 'L', route: { alpha: 'alpha' } };
  const lf = '## Alpha\n- [ ] **First** detail one\n  continued line\n- [x] Done item\n* [ ] Second item. More detail.\n';
  const crlf = lf.replace(/\n/g, '\r\n');
  const cr = lf.replace(/\n/g, '\r');

  const itemsLf = importChecklist(lf, src, SAMPLE_BOARD);
  const itemsCrlf = importChecklist(crlf, src, SAMPLE_BOARD);
  const itemsCr = importChecklist(cr, src, SAMPLE_BOARD);

  assert.equal(itemsLf.length, 2);
  assert.deepEqual(itemsCrlf, itemsLf);
  assert.deepEqual(itemsCr, itemsLf);
});

test('adapters/markdown-checklist.js skips fenced code blocks (backticks and tildes) without corrupting heading', () => {
  const src = { file: 'TODO.md', prefix: 'L', route: { alpha: 'alpha' } };
  const md = [
    '## Alpha',
    '- [ ] Real task one',
    '```markdown',
    '## Fake Heading',
    '- [ ] Fake task inside backtick fence',
    '~~~',
    '- [ ] Still inside backtick fence',
    '```not-a-close',
    '````',
    '- [ ] Real task two with `inline` code',
    '~~~',
    '## Another Fake Heading',
    '- [ ] Fake task inside tilde fence',
    '```',
    '~~~',
    '- [ ] Real task three',
  ].join('\n');

  const items = importChecklist(md, src, SAMPLE_BOARD);
  assert.equal(items.length, 3);
  assert.deepEqual(items.map((x) => x.title), [
    'Real task one',
    'Real task two with inline code',
    'Real task three',
  ]);
  assert.deepEqual(items.map((x) => x.group), ['Alpha', 'Alpha', 'Alpha']);
});

test('adapters/markdown-checklist.js ignores indented uppercase [X] subtasks', () => {
  const src = { file: 'TODO.md', prefix: 'L', route: { alpha: 'alpha' } };
  const md = [
    '## Alpha',
    '- [ ] Parent task',
    '  - [X] Done uppercase subtask',
    '  * [X] Done uppercase star subtask',
    '  - [x] Done lowercase subtask',
    '- [X] Top-level uppercase done',
  ].join('\n');

  const items = importChecklist(md, src, SAMPLE_BOARD);
  assert.equal(items.length, 1);
  assert.equal(items[0].title, 'Parent task');
  assert.equal(items[0].detail, '');
});

test('hooks/bashedits.js preserves and detects files named __proto__ across snapshots and JSON roundtrip', () => {
  const t = makeTmpBoard(SAMPLE_BOARD, { git: true });
  try {
    const before = dirtySnapshot(t.dir);
    assert.ok(before);
    const liveDir = path.join(t.boardDir, 'live');
    saveSnapshot(liveDir, 'proto-test', before);
    const loadedBefore = takeSnapshot(liveDir, 'proto-test');
    assert.deepEqual(loadedBefore, before);

    fs.writeFileSync(path.join(t.dir, '__proto__'), 'hello\n');
    const after = dirtySnapshot(t.dir);
    assert.equal(Object.hasOwn(after.files, '__proto__'), true);
    assert.deepEqual(editedBetween(loadedBefore, after), ['__proto__']);

    // JSON roundtrip of a snapshot containing __proto__
    saveSnapshot(liveDir, 'proto-after', after);
    const loadedAfter = takeSnapshot(liveDir, 'proto-after');
    assert.equal(Object.hasOwn(loadedAfter.files, '__proto__'), true);
    assert.deepEqual(editedBetween(loadedAfter, after), []);
  } finally {
    t.done();
  }
});

test('hooks/lines.js lineCounts() handles malformed structuredPatch and MultiEdit entries safely', () => {
  assert.deepEqual(
    lineCounts('Edit', {}, { structuredPatch: [null, { lines: [123, null, '+ok', '-del'] }, { lines: 'bad' }] }),
    { add: 1, del: 1 },
  );
  assert.deepEqual(
    lineCounts('MultiEdit', { edits: [null, 42, { old_string: 'a', new_string: 'b' }] }, {}),
    { add: 1, del: 1 },
  );
  assert.deepEqual(lineCounts('MultiEdit', { edits: 'not-an-array' }, {}), { add: 0, del: 0 });
  assert.deepEqual(lineCounts('Edit', null, null), { add: 0, del: 0 });
});
