#!/usr/bin/env node
// doubao-live2d environment check. Run: node scripts/check-env.mjs
// Exit code 0 = all required tools ready; 1 = something required is missing.
// Optional tools (ffmpeg, chromium) are reported as [OPT] and never fail the run.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const here = dirname(fileURLToPath(import.meta.url));
const require = createRequire(join(here, 'noop.cjs'));

let ok = true;
const line = (tag, msg) => console.log(`${tag.padEnd(8)} ${msg}`);
const pass = (m) => line('[OK]', m);
const miss = (m) => { ok = false; line('[MISS]', m); };
const opt = (m) => line('[OPT]', m);

// 1. Node >= 22
const major = Number(process.versions.node.split('.')[0]);
if (major >= 22) pass(`node ${process.versions.node} (>=22 required)`);
else miss(`node ${process.versions.node} — upgrade to Node 22+ (https://nodejs.org)`);

// 2. npm
const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
// Windows: .cmd shims need a shell (Node blocks direct .cmd spawns without one)
const npmV = spawnSync(npmCmd, ['--version'], { encoding: 'utf8', shell: process.platform === 'win32' });
if (npmV.status === 0) pass(`npm ${String(npmV.stdout).trim()}`);
else miss('npm not found — it ships with Node.js; reinstall Node 22+');

// 3. sharp (local npm dependency)
try {
  require('sharp');
  pass('sharp (npm dep) installed');
} catch {
  miss('sharp missing — run `npm install` inside scripts/');
}

// 4. playwright + chromium browser (QA screenshots / demo video)
let pw = null;
try {
  pw = require('playwright');
  pass('playwright (npm dep) installed');
} catch {
  miss('playwright missing — run `npm install` inside scripts/');
}
if (pw && pw.chromium) {
  try {
    const exe = pw.chromium.executablePath();
    if (existsSync(exe)) pass(`chromium for QA: ${exe}`);
    else miss('playwright chromium browser missing — run `npx playwright install chromium`');
  } catch {
    miss('cannot resolve chromium path — run `npx playwright install chromium`');
  }
}

// 5. ffmpeg (optional: demo video / BGM only)
const ff = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
if (ff.status === 0) {
  const first = String(ff.stdout).split('\n')[0].trim();
  opt(`ffmpeg on PATH: ${first}`);
} else {
  opt('ffmpeg NOT on PATH — only needed for demo-video / BGM export.');
  opt('  install: Windows `winget install Gyan.FFmpeg` | macOS `brew install ffmpeg` | Debian/Ubuntu `sudo apt install ffmpeg`');
}

console.log('');
if (ok) console.log('All required tools ready. (Drawing the 12 layers in Doubao web is manual by design — everything else is local.)');
else console.log('Required tools missing — fix the [MISS] lines above, then re-run this check.');
process.exit(ok ? 0 : 1);