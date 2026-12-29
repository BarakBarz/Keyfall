// The design of a journey in the account: a small stand-in for the server, never the real one, and another phone that changes the row.
import { run } from './kit.mjs';
import { SUPABASE_URL } from '../../src/config.js';

await run('looks-sync', async (t) => {
  const { page, check, ctx } = t;
  const USER = { id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: 'test@example.com' };
  const later = Math.floor(Date.now() / 1000) + 36000;
  const part = (x) => Buffer.from(JSON.stringify(x)).toString('base64url');
  const session = { access_token: [part({ alg: 'HS256', typ: 'JWT' }), part({ sub: USER.id, exp: later }), 'x'].join('.'), refresh_token: 'x', token_type: 'bearer', expires_in: 36000, expires_at: later, user: USER };

  let row = { stars: 50, looks: { kids: { look: 'night-island', at: 1000 } } }; // what the account holds
  let failReads = false;
  let writes = 0;
  const headers = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
  await ctx.route(/supabase\.co/, (r) => {
    const q = r.request();
    const url = decodeURIComponent(q.url());
    const json = (body, status = 200) => r.fulfill({ status, headers, contentType: 'application/json', body: JSON.stringify(body) });
    if (q.method() === 'OPTIONS') return r.fulfill({ status: 204, headers });
    if (!url.includes('/keyfall_progress')) return json([]);
    if (q.method() === 'GET') {
      if (failReads) return json({ message: 'test' }, 400);
      return json([url.includes('looks:data->looks') ? { looks: row.looks || null } : { data: row }]);
    }
    row = JSON.parse(q.postData()).data;
    writes++;
    return r.fulfill({ status: 201, headers });
  });
  await ctx.addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch (e) { /* an empty page */ } },
    [`sb-${new URL(SUPABASE_URL).hostname.split('.')[0]}-auth-token`, JSON.stringify(session)]);

  const wrote = async (n, what) => {
    const end = Date.now() + 8000;
    while (writes <= n && Date.now() < end) await page.waitForTimeout(50);
    check(writes > n, what);
  };
  const hide = (h) => page.evaluate((x) => {
    Object.defineProperty(document, 'hidden', { value: x, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  }, h);
  const lookOf = (g) => page.evaluate((x) => S.looks && S.looks[x] && S.looks[x].look, g);

  await t.home();
  await t.until(() => S.looks && S.looks.kids && S.looks.kids.look === 'night-island', 'a design picked on another phone arrives');
  await wrote(0, 'this phone joined the account');

  // Picking here reaches the account, and does not cover what another phone picked a moment ago.
  row.looks.folk = { look: 'night-island', at: 2000 };
  let n = writes;
  await page.evaluate(() => startSong(allSongs().findIndex((s) => s.n === SONGS[0][0])));
  await page.click('#lookList [data-look=night-island]');
  await wrote(n, 'picking is sent to the account');
  check(row.looks.first.look === 'night-island' && row.looks.kids.look === 'night-island', 'the account has the new choice');
  check(row.looks.folk && row.looks.folk.look === 'night-island' && (await lookOf('folk')) === 'night-island', 'the choice of the other phone stays, and comes here too');

  // The account has more stars and an older choice: the later choice wins.
  row = { ...row, stars: 999, looks: { ...row.looks, first: { look: 'today', at: 5 } } };
  n = writes;
  await page.reload();
  await t.until(() => S.stars === 999, 'the stars come from the account');
  await wrote(n, 'and the phone joins again'); // it writes the row once more, and that must not cover the next change
  check((await lookOf('first')) === 'night-island', 'an old design does not come back');

  // Opened again after another phone changed it.
  row.looks = { ...row.looks, first: { look: 'today', at: Date.now() + 60000 } };
  await hide(true);
  await hide(false);
  await t.until(() => S.looks.first.look === 'today', 'coming back to the app brings a newer choice');

  // No answer from the server: nothing is covered, and the save is sent later.
  await page.waitForTimeout(300);
  failReads = true;
  n = writes;
  await page.evaluate(() => { S.stars = 1000; save(); });
  await page.waitForTimeout(2200);
  check(writes === n, 'with no answer nothing is written');
  failReads = false;
  await hide(true);
  await hide(false);
  await wrote(n, 'and it is sent when the app is opened again');
  check(row.stars === 1000 && row.looks.first.look === 'today', 'with everything in it');
  await t.noErrors('at the end');
});
