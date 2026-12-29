// The designs of the play screen: choosing one for a journey, and really playing with taps in each of them.
import { run } from './kit.mjs';
import { BOOK } from '../../src/songbook/songs.js';

const TALL = { width: 390, height: 844 };
const SIDE = { width: 844, height: 390 };
const NIGHT = '#lookList [data-look=night-island]';
const TODAY = '#lookList [data-look=today]';

await run('looks', async (t) => {
  const { page, check, ctx } = t;
  // The microphone of the test beeps, and a beep can hit a note. Here only the taps play.
  await ctx.addInitScript(() => {
    try {
      const k = 'keyfall.settings';
      if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ mic: false, micOff: true }));
    } catch (e) { /* an empty page has no storage */ }
  });

  /* ---------- moving between the screens ---------- */
  const world = async () => {
    await page.evaluate(() => { showHome(); });
    await page.waitForFunction(() => !!document.querySelector('#world') && !(history.state && history.state.kf));
  };
  const song = async (journey, k = 0) => {
    await world();
    await page.click(`#world [data-j=${journey}]`);
    await page.locator('#map .stn').nth(k).click();
    await page.waitForSelector('#pvg');
  };
  const bookSong = async (tab, k = 0) => {
    await world();
    await page.click('#bookOpen');
    await page.click(`#bookTabs [data-t=${tab}]`);
    await page.locator('#cards .sc').nth(k).click();
    await page.waitForSelector('#pvg');
  };
  const play = async () => {
    await page.click('#pvg');
    await page.waitForFunction(() => playing && document.querySelector('#home').innerHTML === '');
  };
  const leave = async () => {
    await page.evaluate(() => history.back());
    await page.waitForSelector('#pvg');
  };
  const turn = async (size) => {
    await page.setViewportSize(size);
    await page.waitForFunction((w) => cv.clientWidth === w && W === w, size.width);
  };

  /* ---------- the choice ---------- */
  const saved = (group) => page.evaluate((g) => (S.looks && S.looks[g]) || null, group);
  const marked = (sel) => page.evaluate((s) => [...document.querySelectorAll('#lookList [data-look]')].filter((b) => b.getAttribute('aria-pressed') === 'true').length === 1
    && document.querySelector(s).getAttribute('aria-pressed') === 'true', sel);
  const listShown = () => page.isVisible('#lookList');
  const isPicked = async (what) => {
    const closed = (await page.isVisible('#lookOpen')) && !(await listShown());
    await page.click('#lookOpen');
    await page.waitForSelector(NIGHT);
    check(closed && (await marked(NIGHT)), what);
  };

  /* ---------- the play screen ---------- */
  const look = () => page.evaluate(() => ({
    on: document.body.classList.contains('look-on'), look: cv.dataset.look, art: cv.dataset.art, lit: Number(cv.dataset.lit), lights: Number(cv.dataset.lights),
  }));
  const drawn = (art) => t.until((a) => document.body.classList.contains('look-on') && cv.dataset.look === 'night-island' && cv.dataset.art === a && Number(cv.dataset.lights) > 0,
    `the night island shows (${art})`, art);
  const plain = () => page.evaluate(() => !document.body.classList.contains('look-on') && ['look', 'art', 'lit', 'lights', 'held', 'flying'].every((k) => cv.dataset[k] === undefined));
  const mark = (part) => page.evaluate((p) => { // as if this part of the song was played
    const end = Math.floor(notes.length * p);
    let n = 0;
    notes.forEach((x, i) => { if (i < end && !x.h) { x.h = 1; x.s = 1; n++; } });
    score.hit += n;
    pos = notes[end].t - 0.6;
  }, part);

  const tipShown = () => page.evaluate(() => { const e = document.querySelector('#lookTip'); return !!e && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); });

  // The middle of the part of the canvas that plays this note, on the page: low on a white key, halfway down a black one.
  const spot = (m) => page.evaluate((want) => {
    const rows = [];
    for (let y = Math.round(H * 0.3); y < H; y += 5) {
      const xs = [];
      for (let x = 1; x < W; x += 3) if (keyAt(x, y) === want) xs.push(x);
      if (xs.length) rows.push({ y, x: xs[xs.length >> 1] });
    }
    if (!rows.length) return null;
    const p = rows[Math.floor(rows.length * (isB(want) ? 0.5 : 0.85))];
    const r = cv.getBoundingClientRect();
    const x = r.left + p.x;
    const y = r.top + p.y;
    return { x, y, free: document.elementFromPoint(x, y) === cv };
  }, m);
  // The keys may still be sliding: wait until the key stands still.
  const settled = async (m) => {
    let before = null;
    for (let i = 0; i < 25; i++) {
      const p = await spot(m);
      if (p && before && Math.abs(p.x - before.x) < 1 && Math.abs(p.y - before.y) < 1) return p;
      before = p;
      await page.waitForTimeout(60);
    }
    return null;
  };
  const press = (p, touch) => (touch ? page.touchscreen.tap(p.x, p.y) : page.mouse.click(p.x, p.y));
  // The song waits at a note: its place in notes and its key.
  const waiting = async () => (await page.waitForFunction(() => {
    let i = -1;
    notes.forEach((n, k) => { if (!n.h && (i < 0 || n.t < notes[i].t)) i = k; });
    return playing && i >= 0 && pos >= notes[i].t - 0.02 && { i, m: notes[i].m };
  })).jsonValue();

  const tapNotes = async (count, touch, what) => {
    const bad = [];
    const start = await page.evaluate(() => ({ hit: score.hit, wrong: score.wrong }));
    for (let k = 0; k < count; k++) {
      const n = await waiting();
      const p = await settled(n.m);
      if (!p || !p.free) { bad.push(`note ${n.i} (${n.m}): ${p ? 'the key is covered' : 'no key on the screen'}`); break; }
      await press(p, touch);
      try {
        await page.waitForFunction(({ i, hit }) => notes[i].h === 1 && score.hit === hit, { i: n.i, hit: start.hit + k + 1 }, { timeout: 2000 });
      } catch (e) { bad.push(`note ${n.i} (${n.m}): the tap did not hit it`); break; }
    }
    const wrong = await page.evaluate(() => score.wrong);
    if (wrong !== start.wrong) bad.push('counted as wrong');
    check(!bad.length, `${what}: ${count} taps, ${count} notes ${bad.join(' | ')}`);
  };

  /* ---------- today's drawing, before anything was chosen ---------- */
  await t.home();
  const folk = BOOK.filter((s) => s.topic === 'folk').slice(0, 2).map((s) => s.name + '\u2060');
  await page.evaluate((ks) => { S.songs = S.songs || {}; for (const k of [...SONGS.map((s) => s[0]), ...ks]) S.songs[k] = S.trip[k] = 1; save(); refresh(); }, folk);
  await song('first');
  check((await listShown()) && (await page.locator('#lookList [data-look]').count()) === 3 && (await marked(TODAY)), 'a journey with no choice shows all the designs, today\'s is marked');
  check(await page.evaluate(() => !!(document.querySelector('#cards').compareDocumentPosition(document.querySelector('#look')) & Node.DOCUMENT_POSITION_FOLLOWING)), 'the designs are under the buttons');
  await t.until(() => { const im = [...document.querySelectorAll('#lookList img')]; return im.every((i) => i.complete && i.naturalWidth > 0); }, 'the small pictures load');
  check(await page.evaluate(async () => (await fetch('looks/night-island/thumb.webp')).ok), 'the small picture of the night island is there');
  await t.shot('picker');
  await t.layout('choosing a design');
  for (const [size, name] of [[{ width: 320, height: 568 }, 'small'], [SIDE, 'side']]) {
    await turn(size);
    await t.layout('choosing a design, ' + name);
    await t.shot('picker-' + name);
  }
  await turn(TALL);
  await play();
  await tapNotes(8, true, 'today');
  check(await plain(), 'with today\'s drawing nothing is marked on the page');
  await t.shot('today');
  await turn(SIDE);
  await tapNotes(8, false, 'today on its side');
  await turn(TALL);
  await leave();
  check((await listShown()) && !(await saved('first')), 'playing without choosing is not a choice');

  /* ---------- one choice for a journey ---------- */
  await page.click(NIGHT);
  const s = await saved('first');
  check((await listShown()) && (await marked(NIGHT)) && s && s.look === 'night-island' && !!s.at, 'a tap chooses and the list stays open ' + JSON.stringify(s));
  await page.click(TODAY);
  check((await marked(TODAY)) && (await saved('first')).look === 'today', 'another tap changes it');
  await page.click(NIGHT);
  await t.shot('picked');
  await song('first', 1);
  await isPicked('another song of the journey has the same design, behind one button');
  await t.layout('the open list after a choice');
  await song('folk');
  check((await listShown()) && (await marked(TODAY)) && !(await saved('folk')), 'another journey was not touched');
  await play();
  await page.waitForFunction(() => pos > -1.5);
  check(await plain(), 'and it plays with today\'s drawing');

  await bookSong('purim');
  await page.click(NIGHT);
  check((await saved('purim')).look === 'night-island', 'a song from the book chooses for its journey');
  await song('purim');
  await isPicked('and the journey has that design');
  await bookSong('purim', 1);
  await isPicked('and so do its other songs in the book');

  // Uploads: one group. A melody of three octaves, and two hands far apart.
  await page.evaluate(() => {
    const up = [48, 50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84];
    S.my = [
      ['שלוש אוקטבות', [...up, ...[...up].reverse()].map((m, i) => [m, i * 0.6, 0.5, 1])],
      ['ידיים רחוקות', Array.from({ length: 12 }, (_, i) => [[48, i, 0.8, 0], [84, i, 0.8, 1]]).flat()],
    ];
    S.levels = { ...S.levels, 'שלוש אוקטבות': 'full', 'ידיים רחוקות': 'full' };
    save();
  });
  await bookSong('mine');
  check((await listShown()) && (await marked(TODAY)), 'uploads have no choice at first');
  await page.click(NIGHT);
  check((await saved('mine')).look === 'night-island', 'uploads are one group');
  await play();
  await drawn('flow');
  await tapNotes(2, true, 'the low end of three octaves');
  await page.evaluate(() => { const k = notes.findIndex((n) => n.m === 83); for (let i = 0; i < k; i++) if (!notes[i].h) { notes[i].h = 1; notes[i].s = 1; score.hit++; } pos = notes[k].t - 1; });
  await tapNotes(2, true, 'the keys slide to the high end');
  await t.shot('wide');
  await bookSong('mine', 1);
  await isPicked('the other upload has the same design');
  // The tip may stand on the song screen or beside the keys.
  const tip = async () => {
    if (await tipShown()) return true;
    await play();
    for (let i = 0; i < 25; i++) { if (await tipShown()) return true; await page.waitForTimeout(100); }
    return false;
  };
  check(await tip(), 'keys too narrow for a finger: the tip shows');
  await t.shot('tip');
  await turn(SIDE);
  await bookSong('mine', 1);
  check(!(await tip()), 'on its side the keys are wide enough: no tip');
  await turn(TALL);

  await page.reload();
  await page.waitForSelector('#bookOpen');
  await song('first');
  await isPicked('the choice is kept after closing');

  /* ---------- the night island ---------- */
  await play();
  await drawn('flow');
  const l0 = await look();
  check(l0.lit === 0, 'no lights at the start ' + JSON.stringify(l0));
  check(!(await tipShown()), 'no tip when the keys are wide');
  await t.shot('start');

  // Wrong taps: only a key the song does not need any more, or at all, counts, as before.
  const first = await waiting();
  const scores = () => page.evaluate((i) => ({ hit: score.hit, wrong: score.wrong, miss: score.miss, h: notes[i].h }), first.i);
  const others = await page.evaluate((m) => {
    const seen = new Set();
    for (let y = Math.round(H * 0.3); y < H; y += 5) for (let x = 1; x < W; x += 3) { const k = keyAt(x, y); if (k !== null) seen.add(k); }
    const all = [...seen];
    return { later: all.find((k) => k !== m && notes.some((n) => n.m === k && !n.h) && !notes.some((n) => n.m === k && n.t < pos + 1)), never: all.find((k) => !notes.some((n) => n.m === k)) };
  }, first.m);
  for (const [k, wrong, what] of [[others.later, 0, 'a key for later changes nothing'], [others.never, 1, 'a key that is not in the song counts once']]) {
    const p = k === undefined ? null : await settled(k);
    if (p) await press(p, true);
    await page.waitForTimeout(200);
    const now = await scores();
    check(!!p && now.hit === 0 && now.miss === 0 && now.h === 0 && now.wrong === wrong, `${what} ${JSON.stringify({ k, now })}`);
  }
  await t.shot('wrong');

  await tapNotes(2, true, 'the night island, two short notes');
  // The third note is long: its tail runs into the key while it is held. Letting go early only makes it fade.
  const holdLong = async (letGo) => {
    const n = await waiting();
    const p = await settled(n.m);
    await page.mouse.move(p.x, p.y);
    await page.mouse.down();
    await t.until((i) => notes[i].h === 1 && cv.dataset.held === '1', 'a long note stays while it is held', n.i);
    await page.waitForTimeout(250);
    if (!letGo) await t.shot('hold');
    const still = await page.evaluate(() => cv.dataset.held === '1');
    if (letGo) await page.mouse.up();
    await t.until(() => cv.dataset.held === '0', letGo ? 'letting go early ends it' : 'and ends by itself when its time is over');
    const at = await page.evaluate((i) => (pos - notes[i].t) / notes[i].d, n.i);
    await page.mouse.up();
    check(still && (letGo ? at < 0.8 : at > 0.8), `at ${Math.round(at * 100)}% of its length`);
  };
  const clean = await page.evaluate(() => score.wrong);
  await holdLong(false);
  await tapNotes(2, true, 'two more');
  await holdLong(true);
  check(await page.evaluate((w) => score.wrong === w && score.miss === 0, clean), 'letting go early is not a mistake');
  // From the microphone: only the start is heard, so the tail runs by itself.
  await tapNotes(4, true, 'the next notes');
  await page.evaluate(() => { const i = notes.findIndex((n) => !n.h && n.d > 1.1); for (let k = 0; k < i; k++) if (!notes[k].h) { notes[k].h = 1; notes[k].s = 1; score.hit++; } pos = notes[i].t; press(notes[i].m, true); setTimeout(() => release(notes[i].m), 100); });
  await page.waitForTimeout(400);
  check(await page.evaluate(() => cv.dataset.held === '1'), 'a note from the microphone runs to its end');
  await tapNotes(4, true, 'the night island');
  await t.until(() => Number(cv.dataset.lit) > 0, 'the notes turn lights on');
  const l1 = await look();
  await mark(0.5);
  await t.until((n) => Number(cv.dataset.lit) > n, 'more notes, more lights', l1.lit);
  await page.waitForTimeout(700); // a light may take a moment to come on
  const l2 = await look();
  check(l2.lit < l2.lights, `half the song: ${l2.lit} of ${l2.lights} lights`);
  await t.shot('half');

  // Turning the phone in the middle of the song. The picture is cut differently, so the number of lights in view changes, not their share.
  const mid = await page.evaluate(() => ({ hit: score.hit, pos }));
  await turn(SIDE);
  await page.waitForTimeout(500);
  const l3 = await look();
  check(Math.abs(l3.lit / l3.lights - l2.lit / l2.lights) < 0.05 && l3.on && l3.art === 'flow', 'turning the phone keeps the lights ' + JSON.stringify(l3));
  check(await page.evaluate((b) => score.hit === b.hit && pos >= b.pos && playing, mid), 'and the place in the song');
  await tapNotes(8, false, 'the night island on its side');
  await t.shot('side');
  await turn(TALL);

  // Most of the song missed: still every light, and one star.
  await page.evaluate(() => { for (const n of notes) { n.h = -1; n.s = 1; } score = { hit: 5, miss: notes.length - 5, wrong: 0, combo: 0, best: 5 }; pos = total; });
  await page.waitForSelector('#toHome');
  check((await page.textContent('#res .big')) === '⭐☆☆', 'one star when most notes were missed');
  await t.until(() => cv.dataset.lit === cv.dataset.lights && Number(cv.dataset.lit) > 0, 'and at the end all the lights are on');
  await t.shot('all-lit');
  await page.click('#again');
  await t.until(() => playing && Number(cv.dataset.lit) === 0, 'playing again starts with the lights off');
  await mark(0.3);
  await t.until(() => Number(cv.dataset.lit) > 0, 'lights again');
  await page.click('#bRst');
  await t.until(() => playing && pos < 0 && Number(cv.dataset.lit) === 0, 'the restart button turns them off');

  /* ---------- practising a part ---------- */
  const apart = (what) => t.until(() => {
    const bar = document.querySelector('#loopbar');
    return bar.classList.contains('on') && cv.getBoundingClientRect().top >= bar.getBoundingClientRect().bottom - 0.5 && H === cv.clientHeight;
  }, what);
  await leave();
  await page.click('#loopb');
  await page.click('#segGo');
  await t.until(() => document.querySelector('#loopbar').classList.contains('on') && playing, 'the part plays');
  await drawn('flow');
  await apart('the bar does not cover the song');
  await tapNotes(1, true, 'practising a part');
  await t.shot('part');
  await page.evaluate(() => { let k = 0; for (const n of notes) if (!n.ctx) { n.h = 1; n.s = 1; k++; } score.hit = k; pos = total; });
  await t.until(() => !playing && document.querySelector('#loopbar .lc').textContent.startsWith('●'), 'one repeat is done');
  await page.waitForTimeout(300);
  const l4 = await look();
  await t.until(() => playing && pos > -1.8 && notes.some((n) => !n.h), 'the part starts again');
  const l5 = await look();
  check(l4.lit > 0 && l5.lit >= l4.lit, `the lights stay between the repeats: ${l4.lit}, ${l5.lit}`);
  await turn(SIDE);
  await apart('also on its side');
  await t.shot('part-side');
  await turn(TALL);
  await page.click('#lpBack');
  await page.waitForSelector('#pvg');
  await play();
  await t.until(() => playing && Number(cv.dataset.lit) === 0, 'the whole song starts with the lights off');
  check(await page.evaluate(() => Math.abs(cv.getBoundingClientRect().top - document.querySelector('#cvw').getBoundingClientRect().top) < 1), 'and uses the whole screen');

  /* ---------- speed, on a phone four times slower than this computer ---------- */
  const cdp = await ctx.newCDPSession(page);
  await page.waitForFunction(() => pos > -0.5);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const fps = await page.evaluate(() => new Promise((done) => {
    let n = 0;
    let t0 = 0;
    const step = (now) => {
      if (!t0) t0 = now; else n++;
      for (const x of notes) if (!x.h && x.t <= pos + 0.02) { x.h = 1; score.hit++; } // the song goes on by itself
      if (now - t0 < 2000) requestAnimationFrame(step); else done({ rate: Math.round((n * 1000) / (now - t0)), playing });
    };
    requestAnimationFrame(step);
  }));
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  check(fps.playing && fps.rate >= 20, `${fps.rate} pictures a second on a slow phone`);

  /* ---------- back to today's drawing ---------- */
  await leave();
  await page.click('#lookOpen');
  await page.click(TODAY);
  await play();
  await page.waitForFunction(() => pos > -1.5);
  check(await plain(), 'choosing today\'s drawing again removes everything');
  await tapNotes(2, true, 'today again');
  await t.shot('today-again');
  await t.noErrors('with the pictures');

  /* ---------- the pictures did not load ---------- */
  let blocked = 0;
  await world();
  await page.evaluate(async () => {
    S.looks.first = { look: 'night-island', at: Date.now() };
    save();
    // Without the saved copy of the game: it would answer instead of the network.
    for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister();
    for (const k of await caches.keys()) await caches.delete(k);
  });
  await ctx.route(/\/looks\/night-island\/[^/]+\.webp/, (r) => { blocked++; return r.abort(); });
  await t.home();
  await song('first');
  await play();
  await drawn('code');
  check(blocked > 0, `${blocked} pictures were blocked`);
  await tapNotes(3, true, 'without pictures');
  await t.until(() => Number(cv.dataset.lit) > 0, 'the lights work without pictures too');
  await mark(0.5);
  await page.waitForTimeout(700);
  await t.shot('fallback');
  await t.noErrors('without pictures');
});
