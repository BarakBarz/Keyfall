// Installing Keyfall on the phone: the button under the world map (Android), the explanation (iPhone), and new versions.
import { isHome } from '../screens.js';

const $ = (s) => document.querySelector(s);
const HIDE = 'keyfall.installHidden'; // on this phone only, so it is not part of the synced settings
let ask = null; // the browser's own install dialog, when it allows one
let fresh = null; // a new version that finished loading and waits
let stale = false; // the new version took over from another tab: reload as soon as no song is open

const installed = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const can = () => !installed() && (!!ask || isApple());
const hidden = () => { try { return !!localStorage.getItem(HIDE); } catch (e) { return false; } };

function addStyle() {
  const st = document.createElement('style');
  st.textContent = `
#inst,#fresh{display:flex;width:100%;max-width:520px;gap:8px}
#inst button:first-child,#fresh button{flex:1;min-height:56px;border:2px solid var(--ok);border-radius:18px;background:var(--panel);color:var(--ink);font-size:18px;font-weight:700}
#instX{flex:none;width:56px;border:0;background:none;color:var(--dim)}
#instHelp{position:fixed;inset:0;z-index:20;display:flex;align-items:flex-end;justify-content:center;background:rgba(20,10,50,.6)}
#instHelp div{background:var(--panel);color:var(--ink);border-radius:26px 26px 0 0;padding:20px 20px calc(24px + env(safe-area-inset-bottom,0px));width:100%;max-width:520px;box-sizing:border-box}
#instHelp button{width:100%}
`;
  document.head.append(st);
}

function appleHelp() {
  const b = document.createElement('div');
  b.id = 'instHelp';
  b.setAttribute('role', 'dialog');
  b.innerHTML = '<div><h2>להתקין באייפון</h2><ol><li>לחץ על כפתור השיתוף של הדפדפן.</li><li>בחר "הוסף למסך הבית".</li></ol><p>בלי חשבון, הכוכבים באפליקציה מתחילים מאפס. כדי להעביר אותם, היכנס קודם לחשבון בפינת ההורים.</p><button>הבנתי</button></div>';
  b.onclick = (e) => { if (e.target === b || e.target.tagName === 'BUTTON') b.remove(); };
  document.body.append(b);
}

async function install() {
  if (!ask) { appleHelp(); return; }
  const e = ask;
  ask = null; // a prompt works once; the browser sends a new one if it was dismissed
  try { await e.prompt(); await e.userChoice; } catch (err) { /* the browser refused: nothing to show */ }
  draw();
}

function draw() {
  $('#inst')?.remove();
  $('#fresh')?.remove();
  const pm = $('#instPm');
  if (pm) pm.hidden = !can();
  const album = $('#bk');
  if (!album) return;
  const row = $('#homeRow') || album; // the album stands beside the song book under the world map
  if (stale) { location.reload(); return; }
  if (fresh) {
    const f = document.createElement('div');
    f.id = 'fresh';
    f.innerHTML = '<button>✨ גרסה חדשה מוכנה. לחץ לעדכון</button>';
    f.firstChild.onclick = () => { if (isHome() && fresh) fresh.postMessage('use-now'); };
    $('#home').prepend(f);
  }
  if (can() && !hidden()) {
    const d = document.createElement('div');
    d.id = 'inst';
    d.innerHTML = '<button id="instGo">📲 התקן את Keyfall</button><button id="instX" aria-label="הסתר">✕</button>';
    row.before(d);
    $('#instGo').onclick = install;
    $('#instX').onclick = () => { try { localStorage.setItem(HIDE, '1'); } catch (e) { /* shown again next time */ } draw(); };
  }
}

async function watchVersions() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  try {
    const reg = await navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' });
    const ready = (w) => { if (w && navigator.serviceWorker.controller) { fresh = w; if (isHome()) draw(); } };
    ready(reg.waiting);
    reg.addEventListener('updatefound', () => {
      const w = reg.installing;
      w.addEventListener('statechange', () => { if (w.state === 'installed') ready(w); });
    });
    // This page is served by a new version only after the button above was pressed, here or in another tab.
    navigator.serviceWorker.addEventListener('controllerchange', () => { stale = true; if (isHome()) draw(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  } catch (e) { /* no offline support here: the game works as before */ }
}

export function installInstall() {
  addStyle();
  const p = document.createElement('div');
  p.id = 'instPm';
  p.innerHTML = '<button>📲 התקן את Keyfall</button>';
  p.firstChild.onclick = install;
  $('#pmb').append(p);

  const got = () => { ask = window.kfInstall || null; window.kfInstall = null; draw(); };
  addEventListener('kfinstall', got);
  addEventListener('appinstalled', () => { ask = null; draw(); });

  const plainHome = window.showHome;
  window.showHome = function () {
    const r = plainHome.apply(this, arguments);
    draw();
    return r;
  };
  got();
  watchVersions();
}
