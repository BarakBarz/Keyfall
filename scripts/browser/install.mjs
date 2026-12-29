// Installing, playing with no internet, and moving to a new version.
import fs from 'fs';
import { execFileSync } from 'child_process';
import { run } from './kit.mjs';

await run('install', async (t) => {
  const { page, check, site, ctx } = t;
  await t.home();
  const cdp = await ctx.newCDPSession(page);
  const m = await cdp.send('Page.getAppManifest');
  check(m.url.endsWith('/Keyfall/manifest.webmanifest') && !m.errors.length, 'the manifest is valid ' + JSON.stringify(m.errors));
  const { installabilityErrors: ie } = await cdp.send('Page.getInstallabilityErrors');
  check(!ie.length, 'Chrome says the app can be installed ' + JSON.stringify(ie));

  // The button: only when the browser offers it, hidden with ✕, still in the parents' corner.
  const offer = () => page.evaluate(() => {
    window.asked = 0;
    const e = new Event('beforeinstallprompt', { cancelable: true });
    e.prompt = async () => { window.asked++; };
    e.userChoice = Promise.resolve({ outcome: 'dismissed' });
    dispatchEvent(e);
  });
  await offer();
  await page.waitForSelector('#instGo');
  await t.shot('button');
  await t.layout('the map with the install button');
  await page.click('#instGo');
  await t.until(() => window.asked === 1 && !document.querySelector('#inst'), 'the button opens the install dialog once');
  await offer();
  await page.click('#instX');
  check(!(await page.$('#inst')), 'the ✕ hides the button');
  check(await page.evaluate(() => !document.querySelector('#instPm').hidden), 'installing stays in the parents corner');
  await page.evaluate(() => dispatchEvent(new Event('appinstalled')));
  check(await page.evaluate(() => document.querySelector('#instPm').hidden), 'after installing the button is gone');

  // No internet.
  await page.evaluate(async () => { await navigator.serviceWorker.ready; const c = await caches.open('other-app-1'); await c.put('./x', new Response('x')); });
  await page.reload();
  await page.waitForSelector('#bookOpen');
  check(await page.evaluate(() => !!navigator.serviceWorker.controller), 'the saved copy runs the game');
  site.down = true;
  await ctx.setOffline(true);
  await page.reload();
  await page.waitForSelector('#bookOpen');
  await page.click('#bookOpen');
  await page.locator('#cards .sc').first().click();
  await page.click('#pvg');
  await t.until(() => playing && pos > -1.5, 'a book song plays with no internet');
  await page.evaluate(() => document.querySelector('#bHome').click());
  // The simulated offline of this Chrome forgets navigator.onLine after a reload from the saved copy; a phone reports false.
  await page.evaluate(() => Object.defineProperty(navigator, 'onLine', { value: false, configurable: true }));
  await page.click('#bookOpen');
  await page.click('#bookTabs [data-t=mine]');
  const mine = await page.evaluate(() => [navigator.onLine, document.querySelector('#home').innerText]);
  check(mine[1].includes('אין אינטרנט'), 'the tab of the uploads explains there is no internet ' + JSON.stringify(mine));
  await t.shot('offline');
  await page.evaluate(() => document.querySelector('#bookBack').click());
  await page.goto(site.url + '?code=abc');
  await page.waitForSelector('#bookOpen');
  check(true, 'an address with a sign-in code opens too');
  await t.noErrors('with no internet');
  await ctx.setOffline(false);
  site.down = false;

  // A new version.
  fs.rmSync('dist2', { recursive: true, force: true });
  fs.cpSync('dist', 'dist2', { recursive: true });
  fs.rmSync('dist2/sw.js');
  fs.appendFileSync('dist2/game.js', '\nwindow.kfNew=1;\n');
  execFileSync(process.execPath, ['scripts/build-sw.mjs', 'dist2']);
  await t.home();
  await page.click('#bookOpen');
  await page.click('#bookTabs [data-t=folk]');
  await page.locator('#cards .sc').first().click();
  site.root = 'dist2';
  await page.evaluate(async () => { const r = await navigator.serviceWorker.getRegistration(); await r.update(); });
  await t.until(() => navigator.serviceWorker.getRegistration().then((r) => !!r.waiting), 'the new version loads and waits');
  check(!(await page.$('#fresh')) && (await page.$('#pvg')), 'nothing shows or changes inside a song');
  await page.reload();
  await page.waitForSelector('#bookOpen');
  check(!(await page.evaluate(() => window.kfNew)), 'a reload alone keeps one whole version');
  await t.until(() => !!document.querySelector('#fresh'), 'the map offers the new version');
  await t.shot('update');
  await t.layout('the map with the update button');
  await page.click('#fresh button');
  await t.until(() => window.kfNew === 1 && !!document.querySelector('#bookOpen'), 'one tap moves to the new version');
  await t.until(() => !document.querySelector('#fresh'), 'the offer is gone');
  const keys = await page.evaluate(() => caches.keys());
  check(keys.filter((k) => k.startsWith('keyfall-')).length === 1 && keys.includes('other-app-1'), 'only the old Keyfall copy was deleted ' + keys);
  await t.noErrors('after the update');
});
