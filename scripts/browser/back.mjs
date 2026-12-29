// The phone's back button on every screen, leaving the app and coming back, and that the older features still work.
import { run } from './kit.mjs';

await run('back', async (t) => {
  const { page, check } = t;
  await t.home();
  const at = (sel, what) => t.until((s) => !!document.querySelector(s) && document.querySelector('#pm').hidden, what, sel);
  const back = () => page.evaluate(() => history.back());
  const kf = (n) => t.until((x) => ((history.state && history.state.kf) || 0) === x, `history is ${n} deep`, n);

  await page.click('#bookOpen');
  await page.click('#bookTabs [data-t=folk]');
  await page.locator('#cards .sc').first().click();
  await kf(2);
  await page.click('#pvg');
  await kf(3);
  await t.until(() => playing, 'the song plays');
  await back(); await at('#pvg', 'back from playing: the song screen');
  check(await page.evaluate(() => !playing), 'the song stopped');
  await back(); await at('#bookTabs [data-t=folk][aria-pressed=true]', 'back again: the same tab in the book');
  await back(); await at('#bookOpen', 'back again: the map');
  await kf(0);

  // The buttons on the screen and the back button agree.
  await page.click('#bookOpen');
  await page.locator('#cards .sc').first().click();
  await page.click('#pvg');
  await page.evaluate(() => document.querySelector('#bHome').click());
  await at('#bookOpen', 'the home button during a song');
  await kf(0);

  await page.click('#bookOpen');
  await page.evaluate(() => document.querySelector('#bGear').click());
  await kf(2);
  await back(); await at('#bookTabs', 'back closes the parents corner and stays in the book');
  await page.click('#bookBack');
  await at('#bookOpen', 'the book button back to the map'); await kf(0);

  for (const [open, screen] of [['#world [data-j=kids]', '#toWorld'], ['#bookOpen', '#bookBack'], ['#bk', '#bkb']]) {
    await page.click(open); await at(screen, open + ' opens');
    await back(); await at('#bookOpen', 'back from ' + screen);
  }

  // A song from a journey, its result, and practising one part.
  await page.click('#world [data-j=first]');
  await kf(1);
  await page.locator('#map .stn:not(.locked)').first().click();
  await page.waitForSelector('#pvg');
  await kf(2);
  await back(); await at('#jhead', 'back from the song: the journey'); await kf(1);
  await page.locator('#map .stn:not(.locked)').first().click();
  await page.click('#pvg');
  await page.evaluate(() => { score = { hit: 9, miss: 1, wrong: 0, combo: 0, best: 9 }; finish(); });
  await page.waitForSelector('#toHome');
  await back(); await at('#jhead', 'back from a result: the journey'); await kf(1);
  await back(); await at('#bookOpen', 'back again: the world map'); await kf(0);
  await page.click('#bookOpen');
  await page.click('#bookTabs [data-t=folk]');
  await page.locator('#cards .sc').first().click();
  const seg = page.locator('#home button', { hasText: 'קטע' }).first();
  check((await seg.count()) === 1, 'practising a part is offered in a book song');
  if (await seg.count()) {
    await seg.click(); await at('#segBack', 'choosing a part'); await kf(3);
    await page.click('#segGo');
    await t.until(() => document.querySelector('#loopbar').classList.contains('on') && playing, 'the part plays');
    await t.shot('part');
    await back(); await at('#pvg', 'back from a part: the song screen');
    check(await page.evaluate(() => !document.querySelector('#loopbar').classList.contains('on')), 'the part ended');
  }
  await back(); await back(); await at('#bookOpen', 'two backs: the map');

  // Leaving the app and coming back.
  const hide = (h) => page.evaluate((x) => {
    Object.defineProperty(document, 'hidden', { value: x, configurable: true });
    document.dispatchEvent(new Event('visibilitychange'));
  }, h);
  await page.evaluate(() => { S.micOff = false; S.mic = true; return micStart(); });
  await t.until(() => !!an, 'the microphone is on');
  await hide(true);
  check(await page.evaluate(() => !an && !micStream), 'leaving closes the microphone');
  check(await page.evaluate(() => S.mic && !S.micOff), 'leaving does not change the setting');
  await hide(false);
  await t.until(() => !!an, 'coming back opens it again');
  await page.evaluate(() => { S.mic = false; S.micOff = true; micStop(); });
  await hide(true); await hide(false);
  await page.waitForTimeout(500);
  check(await page.evaluate(() => !an), 'a microphone that was off stays off');

  // iPhone: no install dialog there, so an explanation.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, 'userAgent', { get: () => 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)' });
    addEventListener('beforeinstallprompt', (e) => e.stopImmediatePropagation()); // Chrome offers it here; an iPhone never does
  });
  await page.reload();
  await page.waitForSelector('#instGo');
  await page.click('#instGo');
  await page.waitForSelector('#instHelp');
  await t.shot('iphone');
  await page.click('#instHelp button');
  check(!(await page.$('#instHelp')), 'the iPhone explanation closes');
  await t.noErrors('at the end');
});
