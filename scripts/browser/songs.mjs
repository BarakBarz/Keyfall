// The song book: every topic and song, levels, stars, and an uploaded song with the same name.
import { run } from './kit.mjs';
import { BOOK, TOPICS } from '../../src/songbook/songs.js';

await run('songs', async (t) => {
  const { page, check } = t;
  await t.home();
  await t.noErrors('on the map');
  check((await page.locator('#map .stn').count()) === 7, 'the map still has 7 stations');
  check((await page.locator('#map .stn.locked').count()) > 0, 'the map still has locked stations');
  check((await page.textContent('#bookOpen')).includes(String(BOOK.length)), 'the book button shows the number of songs');
  await t.shot('map');
  await t.layout('the map');

  await page.click('#bookOpen');
  for (const topic of TOPICS) {
    await page.click(`#bookTabs [data-t=${topic.id}]`);
    const names = (await page.locator('#cards .sc b').allTextContents()).map((n) => n.replace('\u2060', ''));
    const want = BOOK.filter((s) => s.topic === topic.id).map((s) => s.name);
    check(names.join() === want.join(), `${topic.id}: ${want.length} songs`);
    await t.shot('book-' + topic.id);
    await t.layout('the tab ' + topic.id);
  }
  await page.setViewportSize({ width: 320, height: 568 });
  await t.layout('the book on a small phone');
  await page.setViewportSize({ width: 390, height: 844 });

  // Each song opens, has notes at both levels, and fits the levels it offers.
  let bad = [];
  for (const s of BOOK) {
    await page.click(`#bookTabs [data-t=${s.topic}]`);
    await page.locator('#cards .sc').nth(BOOK.filter((x) => x.topic === s.topic).indexOf(s)).click();
    const r = await page.evaluate(() => {
      const full = notes.length;
      const keys = [...document.querySelectorAll('#levels button')].map((b) => b.dataset.l).join();
      document.querySelector('#levels [data-l=easy]').click();
      const easy = notes.length;
      document.querySelector('#levels [data-l=full]').click();
      return { full, easy, back: notes.length, keys, credit: document.querySelector('#credit').textContent, title: document.querySelector('#home h1').textContent };
    });
    if (!(r.full > 10 && r.easy > 3 && r.easy <= r.full && r.back === r.full && r.keys === 'easy,full' && r.credit.includes(s.credit) && r.title.includes(s.name))) bad.push(s.id + ' ' + JSON.stringify(r));
    await page.click('#pvh');
    if (!(await page.$(`#bookTabs [data-t=${s.topic}][aria-pressed=true]`))) bad.push(s.id + ': did not return to its tab');
  }
  check(!bad.length, `all ${BOOK.length} songs open at both levels and return to their tab ${bad.join(' | ')}`);

  // Listen, play, finish.
  const song = BOOK.find((s) => s.topic === 'kids');
  await page.click('#bookTabs [data-t=kids]');
  await page.locator('#cards .sc').first().click();
  await t.shot('song');
  await t.layout('the song screen');
  await page.click('#pvb');
  check(await page.evaluate(() => pvOn), 'listening first works');
  await page.click('#pvg');
  await t.until(() => playing && !pvOn && pos > -1.5, 'the song plays');
  await page.waitForTimeout(1500);
  await t.shot('playing');
  await page.evaluate(() => { score = { hit: 20, miss: 0, wrong: 0, combo: 0, best: 20 }; finish(); });
  await t.shot('result');
  await page.click('#toHome');
  check((await page.locator('#cards .sc .stars').first().textContent()).startsWith('⭐⭐⭐'), 'the stars show in the book');

  // An upload with the same name is another song.
  await page.evaluate(async (name) => {
    const track = [];
    for (let i = 0; i < 12; i++) track.push(0, 0x90, 60 + i, 90, 0x60, 0x80, 60 + i, 0);
    track.push(0, 0xff, 0x2f, 0);
    const bytes = [77, 84, 104, 100, 0, 0, 0, 6, 0, 0, 0, 1, 0, 96, 77, 84, 114, 107, 0, 0, 0, track.length, ...track];
    await openFile(new File([new Uint8Array(bytes)], name + '.mid'));
  }, song.name);
  check((await page.textContent('#home h1')).includes(song.name), 'uploading still opens the uploaded song');
  check(await page.evaluate(() => !curS.book && notes.length > 0), 'the upload is not mixed with the book song');
  await page.click('#pvh');
  await page.click('#island');
  check((await page.locator('#cards .sc').count()) === 1, 'the island has only the upload');
  check((await page.locator('#cards .sc .stars').first().textContent()).startsWith('☆'), 'the upload has no stars from the book song');
  await page.reload();
  await page.waitForSelector('#bookOpen');
  await page.click('#bookOpen');
  check(!!(await page.$('#bookTabs [data-t=kids][aria-pressed=true]')), 'the book opens on the last tab');
  check((await page.locator('#cards .sc .stars').first().textContent()).startsWith('⭐⭐⭐'), 'the stars are kept after closing');
  await page.emulateMedia({ colorScheme: 'dark' });
  await t.shot('book-dark');
  await t.noErrors('at the end');
});
