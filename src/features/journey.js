// Feature 5: the home screen as a journey map. A winding path from the bottom up; each starter song is a station.
// A station is locked only if its song was never played AND the station before it has no star.
// Uploaded and folder songs live on "אי השירים שלי", always open.
// Installed first, so the other features (speed, quests, loops) wrap the map like they wrapped the old home screen.
/* global S, SONGS, allSongs, startSong, showErr, playing, bookBtn, build */
import { version } from '../../package.json';
import { locks, stationPoints, pathD, VW, GAP, PAD } from '../journey-map.js';

const $ = (s) => document.querySelector(s);

/* ---------- wiring ---------- */

function addStyle() {
  const st = document.createElement('style');
  st.textContent = `
#island{width:100%;max-width:520px;min-height:56px;border-radius:18px;border:2px dashed var(--ok);background:var(--panel);color:var(--ink);font:inherit;font-size:18px;font-weight:700;cursor:pointer}
#map{position:relative;width:100%;max-width:520px;flex:none}
#map svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
#map .road{fill:none;stroke:var(--lane);stroke-width:22;stroke-linecap:round}
#map .dash{fill:none;stroke:var(--dim);stroke-width:2;stroke-dasharray:2 10;stroke-linecap:round;opacity:.5}
#map .done{fill:none;stroke:var(--ok);stroke-width:8;stroke-linecap:round;opacity:.8}
#map .stn{position:absolute;transform:translate(-50%,-38px);display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;padding:0;color:var(--ink);font:inherit;cursor:pointer;width:150px}
#map .stn .em{display:flex;align-items:center;justify-content:center;width:76px;height:76px;border-radius:50%;font-size:38px;line-height:1;color:#fff;background:linear-gradient(145deg,hsl(var(--h),72%,52%),hsl(calc(var(--h) + 40),70%,38%));box-shadow:0 5px 0 rgba(0,0,0,.2)}
#map .stn b{font-size:15px;line-height:1.2;background:var(--bg);border-radius:10px;padding:1px 6px;max-width:150px}
#map .stn .stars{font-size:14px;letter-spacing:1px}
#map .stn.locked .em{background:var(--panel);color:var(--dim);box-shadow:0 5px 0 rgba(0,0,0,.12);border:3px dashed var(--dim)}
#map .stn.locked b,#map .stn.locked .stars{opacity:.55}
#map .stn.cur .em{outline:4px solid var(--ok);outline-offset:4px;animation:jpulse 1.6s ease-in-out infinite}
#map .stn .num{position:absolute;top:-4px;right:30px;background:var(--ok);color:#fff;border-radius:50%;width:24px;height:24px;font-size:13px;display:flex;align-items:center;justify-content:center}
#map .stn.locked .num{background:var(--dim)}
#jtoast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:40;background:var(--ink);color:var(--bg);padding:12px 18px;border-radius:22px;font-size:17px;font-weight:700;max-width:90%;text-align:center;opacity:0;pointer-events:none;transition:opacity .2s}
#jtoast.on{opacity:1}
@keyframes jpulse{0%,100%{outline-offset:4px}50%{outline-offset:9px}}
@media (prefers-reduced-motion:reduce){#map .stn.cur .em{animation:none}}
`;
  document.head.append(st);
}

// The built-in songs, in SONGS order, with their index in allSongs() (what startSong takes).
function stations(L) {
  return SONGS.map((s) => {
    const i = L.findIndex((x) => x.n === s[0] && x.e === s[1]);
    return { n: s[0], e: s[1], i };
  });
}

function extraSongs(L) {
  const builtIn = new Set(SONGS.map((s) => s[0] + '|' + s[1]));
  return L.map((s, i) => ({ s, i })).filter(({ s }) => !s.book && !builtIn.has(s.n + '|' + s.e));
}

function starsHtml(st) {
  const n = Math.max(0, Math.min(3, Math.floor(+st || 0)));
  return '⭐'.repeat(n) + '☆'.repeat(3 - n);
}

function versionLine(h) {
  const v = document.createElement('p');
  v.style.cssText = 'font-size:11px;opacity:.6;text-align:center';
  v.textContent = 'גרסה ' + version.split('.').slice(0, 2).join('.');
  h.append(v);
}

// A short message on the map (the game's msg() writes into the parents' corner).
let toastTimer = null;
function toast(text) {
  let t = $('#jtoast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'jtoast';
    t.setAttribute('role', 'status');
    document.body.append(t);
  }
  t.textContent = text;
  t.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('on'), 2500);
}

function drawMap(h, L) {
  const st = stations(L);
  const best = S.songs || {};
  const lk = locks(st.map((s) => s.n), best);
  const pts = stationPoints(st.length);
  const H = st.length * GAP + PAD;
  const lastOpen = lk.lastIndexOf(false);
  const curName = S.lastSong && st.some((s) => s.n === S.lastSong) ? S.lastSong : st[lastOpen] && st[lastOpen].n;

  const map = document.createElement('div');
  map.id = 'map';
  map.style.aspectRatio = VW + ' / ' + H;
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + VW + ' ' + H);
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  const line = (cls, d) => { const p = document.createElementNS(svgNS, 'path'); p.setAttribute('class', cls); p.setAttribute('d', d); svg.append(p); };
  line('road', pathD(pts));
  line('dash', pathD(pts));
  if (lastOpen > 0) line('done', pathD(pts.slice(0, lastOpen + 1)));
  map.append(svg);

  st.forEach((s, k) => {
    try {
      const b = document.createElement('button');
      b.className = 'stn' + (lk[k] ? ' locked' : '') + (s.n === curName ? ' cur' : '');
      b.style.left = (pts[k].x / VW) * 100 + '%';
      b.style.top = (pts[k].y / H) * 100 + '%';
      b.style.setProperty('--h', (k * 53 + 10) % 360);
      b.innerHTML = '<span class="em"></span><span class="num"></span><b></b><span class="stars"></span>';
      b.querySelector('.em').textContent = lk[k] ? '🔒' : s.e;
      b.querySelector('.num').textContent = k + 1;
      b.querySelector('b').textContent = s.n;
      b.querySelector('.stars').textContent = starsHtml(best[s.n]);
      b.setAttribute('aria-label', s.n + (lk[k] ? ' (נעול)' : ''));
      b.onclick = () => {
        if (lk[k]) { toast('🔒 קבל כוכב בתחנה הקודמת כדי לפתוח'); return; }
        if (s.i < 0) { showErr('השיר לא נמצא: ' + s.n); return; }
        startSong(s.i);
      };
      map.append(b);
    } catch (e) { showErr('תחנה ' + (k + 1) + ': ' + e.message); }
  });
  h.append(map);
  return map;
}

function journeyHome() {
  playing = false;
  $('#res').style.display = 'none';
  const h = $('#home');
  h.innerHTML = '<h1>המסע בפסנתר 🎹</h1><button id="bk" class="card" style="width:100%;max-width:520px;min-height:60px"></button>';
  try { bookBtn(); } catch (e) { showErr('אוסף: ' + e.message); }
  let L = [];
  try { L = allSongs(); } catch (e) {
    showErr('שגיאת שירים: ' + e.message);
    L = SONGS.map((s) => ({ n: s[0], e: s[1], f: () => build(s[2]) }));
  }
  const extra = extraSongs(L);
  const isl = document.createElement('button');
  isl.id = 'island';
  isl.textContent = '🏝️ אי השירים שלי' + (extra.length ? ' (' + extra.length + ')' : '');
  isl.onclick = showIsland;
  h.append(isl);
  const map = drawMap(h, L);
  versionLine(h);
  // Scroll to the last open station.
  requestAnimationFrame(() => {
    const t = map.querySelector('.stn.cur') || [...map.querySelectorAll('.stn:not(.locked)')].pop();
    if (t && t.scrollIntoView) t.scrollIntoView({ block: 'center' });
  });
}

// Uploaded and folder songs, in the existing card grid. Always open.
function showIsland() {
  playing = false;
  const h = $('#home');
  h.innerHTML = '<h1>🏝️ אי השירים שלי</h1><div id="cards" class="sgrid"></div><button id="islBack">חזרה למפה</button>';
  $('#islBack').onclick = () => window.showHome();
  let L = [];
  try { L = allSongs(); } catch (e) { showErr('שגיאת שירים: ' + e.message); }
  const extra = extraSongs(L);
  if (!extra.length) {
    const p = document.createElement('p');
    p.textContent = navigator.onLine === false
      ? 'אין אינטרנט. שירים ששמורים בחשבון יופיעו כשהוא יחזור.'
      : 'עדיין אין כאן שירים. אפשר להעלות שיר (MIDI או הקלטה) בפינת ההורים.';
    $('#cards').before(p);
  }
  extra.forEach(({ s, i }, k) => {
    try {
      const b = document.createElement('button');
      b.className = 'sc';
      b.style.setProperty('--h', (k * 53 + 200) % 360);
      b.innerHTML = '<span class="em"></span><b></b><span class="stars"></span>';
      b.querySelector('.em').textContent = s.e;
      b.querySelector('b').textContent = s.n;
      b.querySelector('.stars').textContent = starsHtml((S.songs || {})[s.n]);
      b.onclick = () => startSong(i);
      $('#cards').append(b);
    } catch (e) { showErr('שיר ' + i + ': ' + e.message); }
  });
  h.scrollTop = 0;
}

export function installJourney() {
  addStyle();
  const plainHome = window.showHome;
  window.showHome = function () {
    try {
      journeyHome();
    } catch (e) {
      // Safety net: if the map fails, the old home screen still works.
      showErr('מפה: ' + e.message);
      plainHome.apply(this, arguments);
    }
  };
  const plainStart = window.startSong;
  window.startSong = function (i) {
    try { const s = allSongs()[i]; if (s) S.lastSong = s.n; } catch (e) { /* ignore */ }
    return plainStart.apply(this, arguments);
  };
}
