// The pixel birds: notes played with real taps, and long notes. The bird flaps in place while the note is held and flies only after it.
import { run } from './kit.mjs';

const TALL = { width: 390, height: 844 };
const SIDE = { width: 844, height: 390 };

await run('looks-birds', async (t) => {
  const { page, check, ctx } = t;
  await ctx.addInitScript(() => { // the microphone of the test beeps, and here only the taps play
    try {
      const k = 'keyfall.settings';
      if (!localStorage.getItem(k)) localStorage.setItem(k, JSON.stringify({ mic: false, micOff: true }));
    } catch (e) { /* an empty page has no storage */ }
  });
  const turn = async (size) => {
    await page.setViewportSize(size);
    await page.waitForFunction((w) => cv.clientWidth === w && W === w, size.width);
  };
  const counts = () => page.evaluate(() => ({ held: Number(cv.dataset.held), flying: Number(cv.dataset.flying) }));
  // The song waits at a note.
  const waiting = async () => (await page.waitForFunction(() => {
    const i = notes.findIndex((n) => !n.h);
    return playing && i >= 0 && pos >= notes[i].t - 0.02 && { i, m: notes[i].m };
  })).jsonValue();
  const spot = async (m) => { // low on a white key, once it stands still
    let before = null;
    for (let k = 0; k < 25; k++) {
      const p = await page.evaluate((want) => {
        const r = cv.getBoundingClientRect();
        const xs = [];
        for (let x = 1; x < W; x += 3) if (keyAt(x, H - 25) === want) xs.push(x);
        return xs.length ? { x: r.left + xs[xs.length >> 1], y: r.top + H - 25 } : null;
      }, m);
      if (p && before && Math.abs(p.x - before.x) < 1) return p;
      before = p;
      await page.waitForTimeout(60);
    }
    throw Error('no key ' + m);
  };
  const down = async (n) => {
    const p = await spot(n.m);
    await page.mouse.move(p.x, p.y);
    await page.mouse.down();
    await page.waitForFunction((i) => notes[i].h === 1, n.i);
  };
  const tap = async () => { const n = await waiting(); await down(n); await page.mouse.up(); };
  const load1 = async (name, list) => { // an upload, with the birds chosen for it
    await page.evaluate(([k, l]) => {
      S.my = [[k, l]];
      S.levels = { ...S.levels, [k]: 'full' };
      S.looks = { ...S.looks, mine: { look: 'pixel-birds', at: Date.now() } };
      save();
      showHome();
    }, [name, list]);
    await page.waitForFunction(() => !!document.querySelector('#world') && !(history.state && history.state.kf));
    await page.click('#bookOpen');
    await page.click('#bookTabs [data-t=mine]');
    await page.locator('#cards .sc').first().click();
    await page.waitForSelector('#pvg');
    await page.click('#pvg');
    await page.waitForFunction(() => playing && cv.dataset.look === 'pixel-birds');
  };

  await t.home();
  check(await page.evaluate(async () => (await fetch('looks/pixel-birds/thumb.webp')).ok), 'the small picture is there');

  /* ---------- short notes, and one long ---------- */
  // Quarter, eighth, eighth, half, then the same again, and a long note at the end.
  const bars = [[60, 0, 0.55], [62, 0.6, 0.27], [64, 0.9, 0.27], [65, 1.2, 1.6], [67, 3, 0.55], [69, 3.6, 0.55], [60, 4.2, 1.6], [66, 6, 0.55], [64, 6.6, 0.55], [60, 7.2, 1.6]].map((n) => [...n, 1]);
  await load1('ציפורים', bars);
  await tap();
  await t.until(() => Number(cv.dataset.flying) === 1 && cv.dataset.held === '0', 'a short note flies away at once');
  await t.shot('short');
  await tap();
  await tap();
  await t.until(() => cv.dataset.flying === '0', 'and is gone after a second');

  const wrong = await page.evaluate(() => score.wrong);
  const long = await waiting();
  // Looks at every picture: when the note was over, and when a bird first flew.
  await page.evaluate((i) => {
    window.seen = { over: null, flew: null };
    const step = (now) => {
      if (seen.over === null && pos >= notes[i].t + notes[i].d) seen.over = now;
      if (Number(cv.dataset.flying) > 0) seen.flew = now;
      else requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }, long.i);
  await down(long);
  await page.waitForTimeout(400);
  const half = await counts();
  check(half.held === 1 && half.flying === 0, 'on a long note the bird stays and does not fly ' + JSON.stringify(half));
  await t.shot('hold');
  await t.until(() => seen.flew !== null, 'the bird flies in the end');
  const late = await page.evaluate(() => (seen.over === null ? null : seen.flew - seen.over));
  check(late !== null && late >= -40 && late < 250, `when the note is over, not before: ${late === null ? 'too early' : Math.round(late) + ' ms after'}`);
  await t.shot('leaves');
  check((await counts()).held === 0, 'and is not held any more');
  await page.mouse.up();

  await tap();
  await tap();
  await t.until(() => cv.dataset.flying === '0', 'the sky is empty');
  const second = await waiting();
  await down(second);
  await page.waitForTimeout(300);
  const before = await counts();
  await page.mouse.up();
  await t.until(() => cv.dataset.held === '0' && cv.dataset.flying === '1', 'letting go early: it flies right then');
  const at = await page.evaluate((i) => (pos - notes[i].t) / notes[i].d, second.i);
  check(before.held === 1 && before.flying === 0 && at < 0.8, `at ${Math.round(at * 100)}% of the note`);
  check(await page.evaluate((w) => score.wrong === w && score.miss === 0, wrong), 'and it is not a mistake');

  // From the microphone: only the start is heard.
  await t.until(() => cv.dataset.flying === '0', 'that bird is gone');
  await page.evaluate(() => { notes.forEach((n, i) => { if (!n.h && i < 9) { n.h = 1; n.s = 1; score.hit++; } }); pos = notes[9].t - 0.1; });
  await waiting();
  await page.evaluate(() => { press(notes[9].m, true); setTimeout(() => release(notes[9].m), 80); });
  await page.waitForTimeout(500);
  const mic = await counts();
  check(mic.held === 1 && mic.flying === 0, 'from the microphone it stays by itself ' + JSON.stringify(mic));
  await t.shot('last'); // the last note of the song: no party yet
  await t.until(() => cv.dataset.held === '0' && cv.dataset.flying === '1', 'until the note is over');
  await page.waitForSelector('#toHome');
  await page.waitForTimeout(500);
  await t.shot('end');
  await page.click('#again');
  await t.until(() => playing && pos < 0 && cv.dataset.held === '0' && cv.dataset.flying === '0', 'playing again starts clean');

  /* ---------- the microphone is on, and the key is pressed late ---------- */
  // Then the clock runs 0.3 seconds past the note that waits, so the same note after it is nearer in time.
  await load1('חוזרים', [[67, 0, 0.27, 1], [67, 0.29, 0.27, 1], [65, 0.58, 0.55, 1], [65, 1.16, 0.27, 1], [64, 1.3, 0.27, 1], [65, 1.45, 2.2, 1]]);
  await page.evaluate(() => { window.plainTick = micTick; window.micTick = () => {}; an = {}; }); // on, and hears nothing
  const order = [];
  for (let k = 0; k < 6; k++) {
    await page.waitForFunction(() => { const n = notes.find((x) => !x.h); return pos >= n.t + 0.29; });
    if (k === 0 || k === 3) await t.shot('late-' + k);
    await down(await page.evaluate((i) => ({ i: notes.findIndex((n) => !n.h), m: notes[i].m }), k)).catch(() => {});
    await page.mouse.up();
    order.push(await page.evaluate(() => notes.map((n) => n.h).join('')));
    if (order[k] !== '1'.repeat(k + 1).padEnd(6, '0')) break;
  }
  check(order.length === 6 && order[5] === '111111', 'late presses play the notes in their order ' + order.join(' '));
  await page.evaluate(() => { an = null; window.micTick = plainTick; });

  /* ---------- two hands: the song waits for the other hand ---------- */
  await load1('שתי ידיים', [[48, 0, 2.2, 0], [64, 0, 0.55, 1], [65, 0.6, 0.55, 1], [67, 1.2, 0.55, 1], [64, 1.8, 0.55, 1], [48, 2.4, 2.2, 0], [60, 2.4, 0.55, 1]]);
  await turn(SIDE);
  const low = await page.evaluate(() => new Promise((ok) => { const f = () => (pos >= -0.02 ? ok(notes.findIndex((n) => n.m === 48)) : requestAnimationFrame(f)); f(); }));
  await down({ i: low, m: 48 });
  await page.waitForTimeout(1500);
  const wait = await page.evaluate(() => ({ pos, held: cv.dataset.held, flying: cv.dataset.flying }));
  check(wait.pos < 0.05 && wait.held === '1' && wait.flying === '0', 'the bird goes on flapping while the song waits ' + JSON.stringify(wait));
  await page.evaluate(() => press(64));
  await t.until(() => cv.dataset.held === '1' && cv.dataset.flying === '1', 'the other hand plays, and only its bird flies');
  await t.shot('two-hands');
  await page.mouse.up();
  await page.evaluate(() => release(64));
  await turn(TALL);
  await t.shot('two-hands-tall');

  /* ---------- speed, on a phone four times slower than this computer ---------- */
  await load1('ציפורים', bars);
  const cdp = await ctx.newCDPSession(page);
  await page.waitForFunction(() => pos > -0.5);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  const rate = await page.evaluate(() => new Promise((done) => {
    let n = 0;
    let t0 = 0;
    const step = (now) => {
      if (!t0) t0 = now; else n++;
      const x = notes.find((q) => !q.h);
      if (x && pos >= x.t - 0.02) { press(x.m, true); release(x.m); }
      if (now - t0 < 3000) requestAnimationFrame(step); else done(Math.round((n * 1000) / (now - t0)));
    };
    requestAnimationFrame(step);
  }));
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });
  check(rate >= 20, `${rate} pictures a second on a slow phone`);
  await t.noErrors('with the birds');
});
