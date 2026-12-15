// Copies the Basic Pitch model next to the site, so the browser can load it.
import fs from 'fs';
const from = 'node_modules/@spotify/basic-pitch/model', to = 'public/model';
fs.mkdirSync(to, { recursive: true });
for (const f of fs.readdirSync(from)) fs.copyFileSync(`${from}/${f}`, `${to}/${f}`);
console.log('model copied:', fs.readdirSync(to).join(', '));
