// Runs all the scripts/test-*.mjs files at the same time. test-audio.mjs needs an audio file, so it is run by hand.
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const files = fs.readdirSync(dir).filter((f) => /^test-.*\.mjs$/.test(f) && f !== 'test-audio.mjs');

const run = (f) => new Promise((done) => {
  const p = spawn(process.execPath, [path.join(dir, f)]);
  let out = '';
  p.stdout.on('data', (d) => { out += d; });
  p.stderr.on('data', (d) => { out += d; });
  p.on('close', (code) => done({ f, code, out }));
});

const results = await Promise.all(files.map(run));
for (const r of results) console.log(`${r.code === 0 ? '✓' : '✗'} ${r.f}\n${r.code === 0 ? '' : r.out}`.trimEnd());
if (!results.length || results.some((r) => r.code !== 0)) process.exit(1);
