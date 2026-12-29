// The world map and the journeys: opening, locks, returning, the end of a journey, daily quests, and stars that arrive while a screen shows.
import { run } from './kit.mjs';
import { BOOK } from '../../src/songbook/songs.js';
import { JOURNEYS } from '../../src/journeys.js';

await run('journeys', async (t) => {
  const { page, check } = t;
  const keys = (id) => BOOK.filter((s) => s.topic === id).map((s) => s.name + '\u2060');
  // Songs passed in their journey, and songs that only have a star, as from the book.
  const give = (list) => page.evaluate((ks) => { S.songs = S.songs || {}; for (const k of ks) S.songs[k] = S.trip[k] = 1; save(); refresh(); }, list);
  const giveStars = (list) => page.evaluate((ks) => { S.songs = S.songs || {}; for (const k of ks) S.songs[k] = 1; save(); refresh(); }, list);
  const stations = () => page.evaluate(() => {
    const s = [...document.querySelectorAll('#map .stn')];
    return {
      open: s.map((b, i) => (b.classList.contains('locked') ? '' : i)).join(''),
      cur: s.findIndex((b) => b.classList.contains('cur')),
      green: !!document.querySelector('#map .done'),
      stars: s.map((b) => b.querySelector('.stars').textContent.split('⭐').length - 1).join(''),
      count: document.querySelector('#jhead small').textContent,
      y: document.querySelector('#home').scrollTop,
    };
  });
  const open = async (id) => { await page.click(`#world [data-j=${id}]`); await page.waitForSelector(`#jhead[data-j=${id}]`); };
  const finish = async () => {
    await page.click('#pvg');
    await page.evaluate(() => { score = { hit: 20, miss: 0, wrong: 0, combo: 0, best: 20 }; finish(); });
    await page.waitForSelector('#toHome');
  };
  const text = (sel) => page.textContent(sel);

  await t.home();
  await t.noErrors('on the world map');
  check((await page.locator('#world .isl').count()) === 6, 'six islands');
  check((await page.locator('#world .flag').count()) === 0, 'no flags at the start');
  check((await text('#goOn')).includes('יונתן הקטן'), 'the button leads to the first song');
  await t.shot('world');
  // The names and pictures of the islands stay apart, and the way on is in sight without scrolling.
  const crowded = () => page.evaluate(() => {
    const parts = [...document.querySelectorAll('#world .isl')].map((b) => [...b.children].map((c) => c.getBoundingClientRect()));
    const hit = (a, b) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
    return parts.some((x, i) => parts.some((y, k) => k > i && x.some((a) => y.some((b) => hit(a, b)))));
  });
  check(!(await crowded()), 'the islands do not touch each other');
  // 740: a common phone with the browser's address bar. The install button, when it shows, stands under this one.
  const end = await page.evaluate(() => Math.round(document.querySelector('#goOn').getBoundingClientRect().bottom));
  check(end <= 740, 'the map and the button to the next song show without scrolling, down to ' + end);
  await t.layout('the world map');
  await page.setViewportSize({ width: 320, height: 568 });
  await t.layout('the world map on a small phone');
  check(!(await crowded()), 'also on a small phone');
  await t.shot('world-small');
  await page.setViewportSize({ width: 844, height: 390 });
  await t.layout('the world map on its side');
  check(!(await crowded()), 'also on its side');
  await t.shot('world-side');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'dark' });
  await t.shot('world-dark');
  await page.emulateMedia({ colorScheme: 'light' });

  // Daily quests: one line that opens, and stays open when the screen is drawn again.
  check(await page.evaluate(() => !document.querySelector('#quests').open && document.querySelector('#quests').nextElementSibling.id === 'world'), 'the quests are one closed line above the map');
  await page.click('#quests summary');
  check((await page.locator('#quests .qrow').count()) === 3 && (await page.locator('#quests .qrow').first().isVisible()), 'a tap shows the three quests');
  await t.until(() => { refresh(); return document.querySelector('#quests').open; }, 'they stay open when the screen is drawn again');
  await t.shot('quests');
  await page.click('#quests summary');

  // Every journey: all its songs in order, only the first open.
  for (const j of JOURNEYS) {
    await open(j.id);
    const r = await page.evaluate(() => ({
      names: [...document.querySelectorAll('#map .stn b')].map((b) => b.textContent),
      locked: document.querySelectorAll('#map .stn.locked').length,
      cur: [...document.querySelectorAll('#map .stn')].findIndex((b) => b.classList.contains('cur')),
      head: document.querySelector('#jhead').textContent,
    }));
    const want = j.id === 'first' ? await page.evaluate(() => SONGS.map((s) => s[0])) : keys(j.id).map((k) => k.slice(0, -1));
    check(r.names.join() === want.join() && r.locked === want.length - 1 && r.cur === 0, `${j.id}: ${want.length} songs, only the first open`);
    check(r.head.includes(j.name) && r.head.includes('0 מתוך ' + want.length), `${j.id}: the name and the count`);
    await t.shot('journey-' + j.id);
    await t.layout('the journey ' + j.id);
    await page.click('#toWorld');
    await page.waitForSelector('#world');
  }
  await open('folk');
  await page.setViewportSize({ width: 320, height: 568 });
  await t.layout('a journey on a small phone');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.locator('#map .stn.locked').first().click();
  check(await page.evaluate(() => document.querySelector('#jtoast').classList.contains('on') && !!document.querySelector('#jhead')), 'a locked song only explains');
  await page.click('#nextJ');
  await page.waitForSelector('#jhead[data-j=first]');
  check(true, 'the end of a journey leads to the next one');
  await page.click('#toWorld');

  // Continue, play, and the next song opens.
  await page.click('#goOn');
  await page.waitForSelector('#pvg');
  check((await text('#pvh')) === 'חזרה למסע', 'the song says it goes back to the journey');
  await finish();
  check(!(await page.$('#jdone')) && (await text('#toHome')) === 'למסע', 'one song does not finish the journey');
  await page.click('#toHome');
  await page.waitForSelector('#jhead[data-j=first]');
  const st = await page.evaluate(() => {
    const s = [...document.querySelectorAll('#map .stn')];
    return { cur: s.findIndex((b) => b.classList.contains('cur')), locked: s.filter((b) => b.classList.contains('locked')).length, green: !!document.querySelector('#map .done'), stars: s[0].querySelector('.stars').textContent };
  });
  check(st.cur === 1 && st.locked === 5 && st.green && st.stars.startsWith('⭐⭐⭐'), 'the second song is open and marked ' + JSON.stringify(st));
  await t.shot('second');

  // A star from the book, further on in the journey, and stars that arrive while the journey shows.
  await page.click('#toWorld');
  await open('folk');
  await page.evaluate(() => { document.querySelector('#home').scrollTop = 100; });
  await giveStars([keys('folk')[4]]);
  const mid = await stations();
  check(mid.open === '0' && mid.cur === 0 && !mid.green && mid.y === 100 && mid.stars === '000010000' && mid.count === '0 מתוך 9', 'a star from the book shows on its station and opens nothing, the mark and the scroll stay ' + JSON.stringify(mid));

  // The same by really playing: the fourth song from the book, and then the first one from the journey.
  await page.click('#toWorld');
  await page.click('#bookOpen');
  await page.click('#bookTabs [data-t=kids]');
  await page.locator('#cards .sc').nth(3).click();
  await finish();
  check((await text('#toHome')) === 'לספר השירים', 'the result of a song from the book leads back to the book');
  await page.click('#toHome');
  await page.click('#bookBack');
  await open('kids');
  const fromBook = await stations();
  check(fromBook.open === '0' && fromBook.cur === 0 && fromBook.stars === '000300000' && fromBook.count === '0 מתוך 9', 'a song played from the book has its stars and opens nothing ' + JSON.stringify(fromBook));
  await t.shot('star-from-book');
  await page.locator('#map .stn').first().click();
  await finish();
  await page.click('#toHome');
  await page.waitForSelector('#jhead[data-j=kids]');
  const fromJourney = await stations();
  check(fromJourney.open === '01' && fromJourney.cur === 1 && fromJourney.stars === '300300000' && fromJourney.count === '1 מתוך 9', 'the first song of the journey opens only the second ' + JSON.stringify(fromJourney));
  await page.reload();
  await page.waitForSelector('#world');
  await open('kids');
  check((await stations()).open === '01', 'and so it stays after closing');

  // The end of a journey: celebrated once.
  await page.click('#toWorld');
  await give(keys('pesach').slice(0, 2));
  await open('pesach');
  await page.locator('#map .stn').nth(2).click();
  await finish();
  check((await text('#jdone')).includes('פסח וסוכות') && !(await page.isVisible('#again')), 'finishing the last song celebrates the journey');
  await t.shot('done');
  await page.click('#jnext');
  await page.waitForSelector('#jhead[data-j=hanukkah]');
  await page.click('#toWorld');
  check((await page.locator('#world .flag').count()) === 1, 'a flag on the finished island');
  await open('pesach');
  await t.shot('finished-journey');
  check((await text('#jend')).includes('סיימת'), 'the finished journey says so');
  await page.locator('#map .stn').first().click();
  await finish();
  check(!(await page.$('#jdone')), 'playing again does not celebrate again');
  await page.click('#toHome');
  await page.waitForSelector('#jhead[data-j=pesach]');
  // Leaving the celebration with the phone's back button.
  await page.click('#toWorld');
  await give(keys('purim').slice(0, 3));
  await open('purim');
  await page.locator('#map .stn').nth(3).click();
  await finish();
  await page.evaluate(() => history.back());
  await t.until(() => !!document.querySelector('#world') && document.querySelector('#res').style.display === 'none' && !(history.state && history.state.kf), 'back from the celebration: the world map');

  // A song opened from the book goes back to the book, also when it is in a journey.
  await page.click('#bookOpen');
  await page.click('#bookTabs [data-t=purim]');
  await page.locator('#cards .sc').first().click();
  check((await text('#pvh')) === 'חזרה לספר השירים', 'from the book, back to the book');
  await page.evaluate(() => refresh());
  check(!!(await page.$('#pvg')), 'songs that arrive do not disturb an open song');
  await page.click('#pvh');
  await page.waitForSelector('#bookTabs [data-t=purim][aria-pressed=true]');

  // Uploads that arrive while their tab shows.
  await page.click('#bookTabs [data-t=mine]');
  check((await page.locator('#cards .sc').count()) === 0 && (await text('#home')).includes('בפינת ההורים'), 'with no uploads the tab explains how');
  await t.shot('mine-empty');
  await t.layout('the empty tab');
  await page.evaluate(() => { S.my = [['שיר בדיקה', [[60, 0, 0.5, 1], [62, 1, 0.5, 1], [64, 2, 0.5, 1]]]]; refresh(); });
  check((await page.locator('#cards .sc').count()) === 1, 'an upload that arrives shows at once');
  await t.shot('mine');

  // The journey is remembered on this phone, and is not part of the synced progress.
  await page.click('#bookBack');
  await open('hanukkah');
  await page.reload();
  await page.waitForSelector('#goOn');
  check((await text('#goOn')).includes(BOOK.find((s) => s.topic === 'hanukkah').name), 'after closing, the button continues the last journey');
  check(await page.evaluate(() => !JSON.stringify(S).includes('hanukkah') && localStorage.getItem('keyfall.journey') === 'hanukkah'), 'the last journey is kept apart from the synced progress');

  // Everything done.
  await give([...(await page.evaluate(() => SONGS.map((s) => s[0]))), ...BOOK.map((s) => s.name + '\u2060')]);
  check((await page.locator('#world .flag').count()) === 6 && (await text('#goOn')).includes('הושלמו'), 'all six flags');
  await t.shot('all-done');
  await t.layout('the world map when all is done');
  await open('folk');
  check(!(await page.$('#nextJ')) && !(await page.$('#map .locked')), 'no next journey when all are done');
  await page.click('#toWorld');
  await page.click('#goOn');
  check(!!(await page.$('#bookTabs')), 'then the button opens the book');
  await t.noErrors('at the end');

  // The safety net: when the map cannot be drawn, the plain list of songs shows.
  await page.evaluate(() => { S.trip = new Proxy({}, { get() { throw new Error('test'); } }); showHome(); });
  check(await page.evaluate(() => !document.querySelector('#world') && !!document.querySelector('#cards') && !!document.querySelector('#bookOpen') && !!document.querySelector('#bk')), 'without the map the plain home screen shows');
});
