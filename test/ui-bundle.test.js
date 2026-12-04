// ui/app.js is committed build output of src/ui (and the core modules it imports). This fails when it is stale:
// a change to src/ui or core/ without `npm run build` would leave the page folding the board differently from
// the server.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const VITE = path.join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js');

test('ui/app.js matches a fresh build of src/ui', { skip: !fs.existsSync(VITE) && 'vite is not installed (npm install)' }, () => {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'qb-bundle-'));
  try {
    const r = spawnSync(process.execPath, [VITE, 'build', '--outDir', out, '--emptyOutDir', '--logLevel', 'error'], { cwd: ROOT, encoding: 'utf8' });
    assert.equal(r.status, 0, r.stderr || r.stdout);
    const fresh = fs.readFileSync(path.join(out, 'app.js'), 'utf8');
    const committed = fs.readFileSync(path.join(ROOT, 'ui', 'app.js'), 'utf8');
    assert.ok(fresh === committed, 'ui/app.js is stale: run `npm run build` and commit it');
  } finally {
    fs.rmSync(out, { recursive: true, force: true });
  }
});
