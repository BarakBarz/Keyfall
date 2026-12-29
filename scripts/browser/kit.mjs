// What all the browser checks share: a small server like GitHub Pages, a real Chrome in phone size, and check().
import fs from 'fs';
import os from 'os';
import http from 'http';
import path from 'path';
import { chromium } from 'playwright-core';

const TYPES = { html: 'text/html', js: 'text/javascript', json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png', css: 'text/css', webp: 'image/webp' };
export const SHOTS = 'shots';

export async function serve(root) {
  const state = { root, down: false };
  const srv = http.createServer((q, r) => {
    if (state.down) { q.socket.destroy(); return; }
    const p = decodeURIComponent(q.url.split('?')[0]);
    if (!p.startsWith('/Keyfall/')) { r.writeHead(404).end(); return; }
    const f = path.join(state.root, p.slice('/Keyfall/'.length) || 'index.html');
    if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404).end('not found'); return; }
    r.writeHead(200, { 'content-type': TYPES[path.extname(f).slice(1)] || 'application/octet-stream', 'cache-control': 'max-age=600' });
    fs.createReadStream(f).pipe(r);
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  state.url = `http://localhost:${srv.address().port}/Keyfall/`;
  state.close = () => { srv.closeAllConnections(); srv.close(); };
  return state;
}

export async function run(name, scenario) {
  fs.mkdirSync(SHOTS, { recursive: true });
  const site = await serve('dist');
  const ctx = await chromium.launchPersistentContext(fs.mkdtempSync(path.join(os.tmpdir(), 'kf-')), {
    channel: 'chrome',
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    hasTouch: true,
    locale: 'he-IL',
    permissions: ['microphone'],
    args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', '--autoplay-policy=no-user-gesture-required'],
  });
  const problems = [];
  let count = 0;
  // Never the real server: the checks must not write to anyone's account.
  await ctx.route(/supabase\.co/, (r) => r.abort());
  const page = ctx.pages()[0] || (await ctx.newPage());
  page.setDefaultTimeout(8000);
  page.on('pageerror', (e) => problems.push('page error: ' + e.message));
  const t = {
    ctx, page, site,
    check(ok, what) { count++; console.log((ok ? '✓ ' : '✗ ') + what); if (!ok) problems.push(what); },
    async until(fn, what, arg) {
      let ok = true;
      try { await page.waitForFunction(fn, arg, { timeout: 8000 }); } catch (e) { ok = false; }
      t.check(ok, what);
      return ok;
    },
    shot: (n) => page.screenshot({ path: path.join(SHOTS, `${name}-${n}.png`) }),
    // What a look at the screen would catch: nothing wider than the phone, cut, too small to press, or covered.
    async layout(what) {
      const bad = await page.evaluate(() => {
        const out = [];
        const h = document.querySelector('#home');
        const wide = document.documentElement.clientWidth;
        if (h.scrollWidth > h.clientWidth) out.push('wider than the phone');
        for (const b of h.querySelectorAll('button')) {
          const name = b.id || b.textContent.trim().slice(0, 20);
          b.scrollIntoView({ block: 'center', inline: 'center' });
          const r = b.getBoundingClientRect();
          if (r.height < 40 || r.width < 40) out.push(`${name}: small ${Math.round(r.width)}x${Math.round(r.height)}`);
          if (r.left < -1 || r.right > wide + 1) out.push(`${name}: outside the screen`);
          if (b.scrollWidth > b.clientWidth + 1 || b.scrollHeight > b.clientHeight + 4) out.push(`${name}: text is cut`);
          const top = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
          if (!top || !(b.contains(top) || top.contains(b))) out.push(`${name}: covered by ${top && (top.id || top.className || top.tagName)}`);
        }
        h.scrollTop = 0;
        return out;
      });
      t.check(!bad.length, `${what} looks right ${bad.join(' | ')}`);
    },
    async home() {
      await page.goto(site.url);
      await page.waitForSelector('#bookOpen');
    },
    async noErrors(when) { t.check(!(await page.$('#err')), 'no error message ' + when); },
  };
  try { await scenario(t); } catch (e) {
    problems.push('stopped: ' + e.message);
    await t.shot('stopped').catch(() => {});
  }
  await ctx.close();
  site.close();
  console.log(problems.length ? `\nFAILED\n${problems.join('\n')}` : `\nall ${count} checks passed (${name})`);
  process.exit(problems.length ? 1 : 0);
}
