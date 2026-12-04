#!/usr/bin/env node
// Copies the page's browser libraries from node_modules into ui/vendor, which the page imports by relative path.
// The page has no build step: run this after changing the preact or htm version in package.json (npm install first).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILES = {
  'preact.js': 'preact/dist/preact.mjs',
  'preact-hooks.js': 'preact/hooks/dist/hooks.mjs',
  'htm.js': 'htm/dist/htm.module.js',
};
const out = path.join(ROOT, 'ui', 'vendor');
fs.mkdirSync(out, { recursive: true });
for (const [name, from] of Object.entries(FILES)) {
  const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'node_modules', from.split('/')[0], 'package.json'), 'utf8'));
  const code = fs.readFileSync(path.join(ROOT, 'node_modules', from), 'utf8').replace(/\n\/\/# sourceMappingURL=.*\s*$/, '\n').replace(/from\s*"preact"/g, 'from "./preact.js"');
  fs.writeFileSync(path.join(out, name), `/* ${pkg.name} ${pkg.version} (${pkg.license}), copied by scripts/vendor-ui.js */\n${code}`);
  console.log(`ui/vendor/${name}: ${pkg.name} ${pkg.version}`);
}
