// Feature 5: a journey is a winding path from the bottom up; each song is a station.
// A station is locked only if neither its song nor the one before it was passed in the journey (trip.js).
// Its stars show also when they came from the song book.
// The journeys open from the islands of the world map (world.js).
/* global S, SONGS, allSongs, showErr */
import { locks, stationPoints, pathD, VW, GAP, PAD } from '../journey-map.js';
import { journeyById, songsOf, countDone, isDone, nextIndex, nextJourney } from '../journeys.js';
import { openFrom } from '../origin.js';
import { starsText } from '../stars.js';
import { tripOf } from '../trip.js';

const $ = (s) => document.querySelector(s);

// The last journey is remembered on this phone only: with the synced progress, the map would jump when another phone plays.
const LAST = 'keyfall.journey';
let last = null;
export function lastJourney() {
  if (!last) { try { last = localStorage.getItem(LAST); } catch (e) { /* starts at the first */ } }
  return journeyById(last) ? last : 'first';
}
export function setLastJourney(id) {
  last = id;
  try { localStorage.setItem(LAST, id); } catch (e) { /* remembered until the app closes */ }
}

function addStyle() {
  const st = document.createElement('style');
  st.textContent = `
#jhead{position:sticky;top:0;z-index:3;flex:none;box-sizing:border-box;width:calc(100% + 32px);margin:-16px -16px 0;padding:8px 16px;background:var(--panel);display:flex;align-items:center;gap:10px;box-shadow:0 3px 10px rgba(0,0,0,.12)}
#toWorld{flex:none;min-height:48px;padding:0 14px;border:0;border-radius:24px;background:var(--sea);color:var(--ink);font-weight:700}
#jhead div{flex:1;min-width:0;font-weight:700;font-size:17px;line-height:1.2}
#jhead small{display:block;font-weight:500;font-size:14px;opacity:.8}
#jend{flex:none;box-sizing:border-box;width:100%;max-width:520px;border-radius:22px;background:var(--sea);padding:12px;display:grid;gap:8px;text-align:center;font-weight:700;font-size:17px}
#nextJ{min-height:52px;border:0;border-radius:18px;background:var(--panel);color:var(--ink);font-size:17px;font-weight:700}
#map{position:relative;width:100%;max-width:520px;flex:none}
#map svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
#map .road{fill:none;stroke:hsla(var(--jh),60%,60%,.35);stroke-width:22;stroke-linecap:round}
#map .dash{fill:none;stroke:var(--dim);stroke-width:2;stroke-dasharray:2 10;stroke-linecap:round;opacity:.5}
#map .done{fill:none;stroke:var(--ok);stroke-width:8;stroke-linecap:round;opacity:.8}
#map .stn{position:absolute;transform:translate(-50%,-38px);display:flex;flex-direction:column;align-items:center;gap:2px;background:none;border:0;padding:0;color:var(--ink);font:inherit;cursor:pointer;width:150px}
#map .stn .em{display:flex;align-items:center;justify-content:center;width:76px;height:76px;border-radius:50%;font-size:38px;line-height:1;color:#fff;background:linear-gradient(145deg,hsl(var(--h),68%,50%),hsl(calc(var(--h) + 35),66%,36%));box-shadow:0 5px 0 rgba(0,0,0,.2)}
#map .stn b{font-size:15px;line-height:1.2;background:var(--bg);border-radius:10px;padding:1px 6px;max-width:150px}
#map .stn .stars{font-size:14px;letter-spacing:1px}
#map .stn.locked .em{background:var(--panel);color:var(--dim);box-shadow:0 5px 0 rgba(0,0,0,.12);border:3px dashed var(--dim)}
#map .stn.locked b,#map .stn.locked .stars{opacity:.55}
#map .stn.cur .em{outline:4px solid var(--ok);outline-offset:4px;animation:jpulse 1.6s ease-in-out infinite}
#map .stn .num{position:absolute;top:-4px;right:30px;background:#17804f;color:#fff;border-radius:50%;width:24px;height:24px;font-size:13px;display:flex;align-items:center;justify-content:center}
#map .stn.locked .num{background:var(--dim)}
#jtoast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:40;background:var(--ink);color:var(--bg);padding:12px 18px;border-radius:22px;font-size:17px;font-weight:700;max-width:90%;text-align:center;opacity:0;pointer-events:none;transition:opacity .2s}
#jtoast.on{opacity:1}
@keyframes jpulse{0%,100%{outline-offset:4px}50%{outline-offset:9px}}
@media (prefers-reduced-motion:reduce){#map .stn.cur .em{animation:none}}
`;
  document.head.append(st);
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

// Opens a song of a journey, from its map or from the world map.
export function playInJourney(id, key) {
  const i = allSongs().findIndex((s) => s.n === key);
  if (i < 0) { showErr('השיר לא נמצא: ' + key); return; }
  setLastJourney(id);
  openFrom({ journey: id });
  window.startSong(i);
}

function drawRoad(pts, green) {
  const svgNS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(svgNS, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + VW + ' ' + (pts.length * GAP + PAD));
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('aria-hidden', 'true');
  const line = (cls, d) => { const p = document.createElementNS(svgNS, 'path'); p.setAttribute('class', cls); p.setAttribute('d', d); svg.append(p); };
  line('road', pathD(pts));
  line('dash', pathD(pts));
  if (green > 1) line('done', pathD(pts.slice(0, green)));
  return svg;
}

function drawMap(j, songs) {
  const best = tripOf(S);
  const lk = locks(songs.map((s) => s.key), best);
  const pts = stationPoints(songs.length);
  const H = songs.length * GAP + PAD;
  const next = nextIndex(songs, best);
  const cur = next < 0 ? songs.length - 1 : next;
  const map = document.createElement('div');
  map.id = 'map';
  map.style.aspectRatio = VW + ' / ' + H;
  map.style.setProperty('--jh', j.hue);
  // Green only up to the first song that was not passed: old progress may have songs further on.
  map.append(drawRoad(pts, cur + 1));
  songs.forEach((s, k) => {
    const b = document.createElement('button');
    b.className = 'stn' + (lk[k] ? ' locked' : '') + (k === cur ? ' cur' : '');
    b.style.left = (pts[k].x / VW) * 100 + '%';
    b.style.top = (pts[k].y / H) * 100 + '%';
    b.style.setProperty('--h', j.hue + k * 9);
    b.innerHTML = '<span class="em"></span><span class="num"></span><b></b><span class="stars"></span>';
    b.querySelector('.em').textContent = lk[k] ? '🔒' : s.emoji;
    b.querySelector('.num').textContent = k + 1;
    b.querySelector('b').textContent = s.name;
    b.querySelector('.stars').textContent = starsText(s.key);
    b.setAttribute('aria-label', s.name + (lk[k] ? ' (נעול)' : ''));
    b.onclick = () => {
      if (lk[k]) { toast('🔒 קבל כוכב בתחנה הקודמת כדי לפתוח'); return; }
      playInJourney(j.id, s.key);
    };
    map.append(b);
  });
  return map;
}

export function openJourney(id) {
  const j = journeyById(id);
  if (!j) { window.showHome(); return; }
  setLastJourney(id);
  window.showHome(); // leaves a song properly (loop, speed, results) before the journey takes the screen
  const songs = songsOf(id, SONGS);
  const best = tripOf(S);
  const h = $('#home');
  h.innerHTML = '<div id="jhead"><button id="toWorld">🗺️ מפת העולם</button><div><span></span><small></small></div></div><div id="jend"><span></span></div>';
  $('#jhead').dataset.j = id;
  $('#toWorld').onclick = () => window.showHome();
  $('#jhead span').textContent = j.emoji + ' ' + j.name;
  $('#jhead small').textContent = countDone(songs, best) + ' מתוך ' + songs.length;
  $('#jend span').textContent = isDone(songs, best) ? '🏁 סיימת את המסע!' : '🏁 סוף המסע';
  const to = nextJourney(id, SONGS, best);
  if (to) {
    const b = document.createElement('button');
    b.id = 'nextJ';
    b.textContent = '⛵ למסע הבא: ' + to.name;
    b.onclick = () => openJourney(to.id);
    $('#jend').append(b);
  }
  const map = drawMap(j, songs);
  h.append(map);
  const cur = map.querySelector('.stn.cur');
  if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' });
}

export function installJourney() {
  addStyle();
}
