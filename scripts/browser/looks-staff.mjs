// The notes look: real notes on five lines, played with real taps.
import { run } from './kit.mjs';

const TALL = { width: 390, height: 844 };
const SIDE = { width: 844, height: 390 };

await run('looks-staff', async (t) => {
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
        const y = [1, 3, 6, 8, 10].includes(want % 12) ? H - kh + 20 : H - 25; // a black key is short
        const xs = [];
        for (let x = 1; x < W; x += 3) if (keyAt(x, y) === want) xs.push(x);
        return xs.length ? { x: r.left + xs[xs.length >> 1], y: r.top + y } : null;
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
      S.looks = { ...S.looks, mine: { look: 'staff-notes', at: Date.now() } };
      save();
      showHome();
    }, [name, list]);
    await page.waitForFunction(() => !!document.querySelector('#world') && !(history.state && history.state.kf));
    await page.click('#bookOpen');
    await page.click('#bookTabs [data-t=mine]');
    await page.locator('#cards .sc').first().click();
    await page.waitForSelector('#pvg');
    await page.click('#pvg');
    await page.waitForFunction(() => playing && cv.dataset.look === 'staff-notes');
  };

  await t.home();
  check(await page.evaluate(async () => (await fetch('looks/staff-notes/thumb.webp')).ok), 'the small picture is there');

  // Short notes, a sharp, a repeated note, a chord of neighbours, a low note, and a long note at the end.
  const song = [[60, 0, 0.55], [62, 0.6, 0.27], [62, 0.9, 0.27], [66, 1.2, 0.55], [57, 1.8, 0.55], [72, 2.4, 0.55], [64, 3, 0.55], [65, 3, 0.55], [67, 3.6, 2.2]].map((n) => [...n, 1]);
  await load1('תווים', song);
  await waiting();
  await t.shot('start');
  await tap();
  await t.until(() => Number(cv.dataset.flying) === 1 && cv.dataset.held === '0', 'a note that was played jumps off');
  await t.shot('hit');
  await t.until(() => cv.dataset.flying === '0', 'and is gone after a second');
  for (let k = 1; k < 8; k++) await tap();
  const long = await waiting();
  await down(long);
  await page.waitForTimeout(400);
  const half = await counts();
  check(half.held === 1, 'a long note stays while it lasts ' + JSON.stringify(half));
  await t.shot('hold');
  await t.until(() => cv.dataset.held === '0', 'and leaves at its end');
  await page.mouse.up();
  await page.waitForSelector('#toHome');
  await page.waitForTimeout(400);
  await t.shot('end');
  await page.click('#again');
  await t.until(() => playing && pos < 0 && cv.dataset.held === '0', 'playing again starts clean');
  await page.evaluate(() => { S.labels = false; lbl.checked = false; });
  await turn(SIDE);
  await waiting();
  await t.shot('side-no-names');
  await turn(TALL);
  await t.noErrors('with the notes');
});
