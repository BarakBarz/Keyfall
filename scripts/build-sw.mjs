// After the build: writes dist/sw.js with the list of files to keep on the phone and a version made from their contents.
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

const dist = process.argv[2] || 'dist';
const SKIP = [/^model\//, /^sw\.js$/, /\.map$/]; // model/: only for turning recordings into notes, which needs the network

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((f) => (f.isDirectory() ? walk(path.join(d, f.name)) : [path.join(d, f.name)]));
const files = walk(dist).map((f) => path.relative(dist, f).split(path.sep).join('/')).filter((f) => !SKIP.some((r) => r.test(f))).sort();
for (const must of ['index.html', 'game.js', 'manifest.webmanifest', 'icons/icon-192.png']) {
  if (!files.includes(must)) throw new Error('missing from the build: ' + must);
}

const template = fs.readFileSync('scripts/sw-template.js', 'utf8');
const sha = (data) => crypto.createHash('sha256').update(data);
const sums = JSON.stringify(Object.fromEntries(files.map((f) => ['./' + f, 'sha256-' + sha(fs.readFileSync(path.join(dist, f))).digest('base64')])));
const out = template.replace('__HASH__', sha(template + sums).digest('hex').slice(0, 12)).replace('__FILES__', sums);
fs.writeFileSync(path.join(dist, 'sw.js'), out);
const size = files.reduce((s, f) => s + fs.statSync(path.join(dist, f)).size, 0);
console.log(`sw.js: ${files.length} files, ${(size / 1e6).toFixed(1)} MB`);
