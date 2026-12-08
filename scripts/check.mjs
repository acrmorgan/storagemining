// Sanity checks for the app. No dependencies — just Node.
// Run locally:  node scripts/check.mjs
// In CI on a pull request, BASE_REF (e.g. origin/main) also turns on the
// cache-bump check.
import { readFileSync } from 'node:fs';
import { execSync } from 'node:child_process';
import vm from 'node:vm';

const errors = [];
const read = f => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

// 1. JavaScript syntax. vm.Script compiles the code without running it.
function checkSyntax(name, code) {
  try { new vm.Script(code, { filename: name }); }
  catch (e) { errors.push(`${name}: syntax error — ${e.message}`); }
}
checkSyntax('sw.js', read('sw.js'));
// Inline <script> blocks in index.html (ones without a src attribute).
const inline = [...read('index.html').matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)];
if (inline.length === 0) errors.push('index.html: no inline <script> found');
inline.forEach((m, i) => checkSyntax(`index.html <script> #${i + 1}`, m[1]));

// 2. manifest.json must parse, and its paths must be relative.
// The site lives under /storagemining/, so a path starting with "/" 404s.
let manifest;
try { manifest = JSON.parse(read('manifest.json')); }
catch (e) { errors.push(`manifest.json: invalid JSON — ${e.message}`); }
if (manifest) {
  const paths = [manifest.start_url, manifest.scope, ...(manifest.icons || []).map(i => i.src)];
  for (const p of paths.filter(Boolean)) {
    if (p.startsWith('/')) errors.push(`manifest.json: "${p}" starts with "/" — use "./" instead`);
  }
}

// 3. No root paths in sw.js (quoted strings like '/index.html').
for (const m of read('sw.js').matchAll(/['"`](\/[^'"`]*)['"`]/g)) {
  errors.push(`sw.js: "${m[1]}" starts with "/" — use "./" instead`);
}

// 4. If app files changed, the CACHE name in sw.js must change too,
// otherwise installed phones keep serving the old cached files.
const base = process.env.BASE_REF;
if (base) {
  const appFiles = ['index.html', 'sw.js', 'manifest.json', 'icon-192.png', 'icon-512.png'];
  const changed = execSync(`git diff --name-only ${base}...HEAD`, { encoding: 'utf8' }).split('\n');
  const appChanged = changed.filter(f => appFiles.includes(f));
  const swDiff = execSync(`git diff ${base}...HEAD -- sw.js`, { encoding: 'utf8' });
  const cacheBumped = /^\+const CACHE\s*=/m.test(swDiff);
  if (appChanged.length && !cacheBumped) {
    errors.push(`App files changed (${appChanged.join(', ')}) but CACHE in sw.js was not bumped`);
  }
}

if (errors.length) {
  console.error(errors.map(e => `✗ ${e}`).join('\n'));
  process.exit(1);
}
console.log(`✓ All checks passed${base ? '' : ' (cache-bump check skipped: no BASE_REF)'}`);
