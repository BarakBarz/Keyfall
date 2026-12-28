// A few small read-only requests to the "keyfall" Supabase project, so it is not paused after a quiet week.
// Run on a schedule by .github/workflows/keep-awake.yml. Uses only the public browser key and changes nothing.
// Exits with an error when the server does not answer from its database (paused, down, or the key changed).
import { SUPABASE_URL, SUPABASE_KEY } from '../src/config.js';

const TRIES = 3;
const WAIT_MS = 15000;

// Postgres itself refuses anonymous reads of the song table (42501). That refusal still proves the database answered.
export function awake(status, body) {
  if (status === 200) return true;
  return (status === 401 || status === 403) && !!body && body.code === '42501';
}

async function ask(path) {
  const r = await fetch(SUPABASE_URL + path, { headers: { apikey: SUPABASE_KEY }, signal: AbortSignal.timeout(30000) });
  const text = await r.text();
  let body = null;
  try { body = JSON.parse(text); } catch { /* not JSON: a gateway page */ }
  return { status: r.status, body, text: text.slice(0, 200) };
}

async function check(path) {
  for (let i = 1; i <= TRIES; i++) {
    try {
      const a = await ask(path);
      console.log(`${path} -> ${a.status} ${a.text}`);
      if (awake(a.status, a.body)) return true;
    } catch (e) {
      console.log(`${path} -> ${e.message} ${(e.cause && e.cause.code) || ''}`);
    }
    if (i < TRIES) await new Promise((ok) => setTimeout(ok, WAIT_MS));
  }
  return false;
}

async function main() {
  const paths = ['/rest/v1/keyfall_songs?select=id&limit=1', '/storage/v1/bucket'];
  const ok = await Promise.all(paths.map(check));
  if (ok.every(Boolean)) return console.log('השרת ער.');
  console.log('::error::השרת של Keyfall לא ענה. ייתכן שהוא מושהה: ב-Supabase פותחים את keyfall ולוחצים Resume project.');
  process.exitCode = 1;
}

if (process.argv[1] && import.meta.url.endsWith('/' + process.argv[1].split('/').pop())) main();
