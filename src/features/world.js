// The home screen: a world map with an island for each journey, a button to the next song, the song book and the sticker album.
// Installed first, so the other features (speed, quests, loops) wrap it like they wrapped the old home screen.
/* global S, SONGS, showErr, playing, bookBtn */
import { version } from '../../package.json';
import { BOOK } from '../songbook/songs.js';
import { JOURNEYS, songsOf, countDone, isDone, nextUp } from '../journeys.js';
import { ISLANDS, W, H, worldSvg } from '../world-map.js';
import { tripOf } from '../trip.js';
import { lastJourney, openJourney, playInJourney } from './journey.js';
import { openSongbook } from './songbook.js';

const $ = (s) => document.querySelector(s);

function addStyle() {
  const night = '--sea:#15375c;--sea2:#1d4672;--foam:#2d5c8c;--sand:#c7a566';
  const st = document.createElement('style');
  st.textContent = `
:root{--sea:#a9dfe9;--sea2:#8fd2df;--foam:#e2f6f8;--sand:#ffe3a3}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){${night}}}
:root[data-theme="dark"]{${night}}
#world{position:relative;flex:none;width:calc(100% + 32px);margin:0 -16px;max-width:560px;aspect-ratio:${W}/${H};background:var(--sea);overflow:hidden;container-type:inline-size}
@media (min-width:560px){#world{border-radius:28px}}
@media (orientation:landscape){#world{max-width:max(340px,min(560px,calc((100dvh - 250px)*.84)));border-radius:28px}}
#world svg{position:absolute;inset:0;width:100%;height:100%}
#world .isl{position:absolute;width:42%;height:29%;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;justify-content:flex-end;padding:0;border:0;border-radius:30px;background:none;color:var(--ink)}
#world .em{font-size:42px;line-height:1;margin-bottom:2px;filter:drop-shadow(0 3px 2px rgba(0,0,0,.25))}
#world b{white-space:nowrap;background:var(--panel);border-radius:12px;padding:2px 7px;font-size:13px;font-size:clamp(13px,3.7cqw,16px);line-height:1.25;box-shadow:0 2px 0 rgba(0,0,0,.15)}
#world small{display:block;font-weight:500;font-size:13px;opacity:.8}
#goOn{flex:none;width:100%;max-width:520px;min-height:60px;border:0;border-radius:18px;background:#17804f;color:#fff;font-size:19px;font-weight:700;box-shadow:0 5px 0 rgba(0,0,0,.18)}
#homeRow{flex:none;display:flex;gap:10px;width:100%;max-width:520px}
#homeRow>button{flex:1;min-width:0;width:auto;min-height:60px;box-sizing:border-box;font-size:16px;padding:6px 10px;gap:6px;border-radius:18px}
#homeRow .em{font-size:24px}
@media (max-width:360px){#homeRow>button{font-size:15px;padding:6px;gap:4px}}
`;
  document.head.append(st);
}

function versionLine(h) {
  const v = document.createElement('p');
  v.style.cssText = 'font-size:11px;opacity:.6;text-align:center';
  v.textContent = 'גרסה ' + version.split('.').slice(0, 2).join('.');
  h.append(v);
}

function islandButton(j, songs, best) {
  const b = document.createElement('button');
  b.className = 'isl';
  b.dataset.j = j.id;
  b.style.left = (ISLANDS[j.id].x / W) * 100 + '%';
  b.style.top = (ISLANDS[j.id].y / H) * 100 + '%';
  b.innerHTML = '<span class="em"></span><b><span></span><small></small></b>';
  b.querySelector('.em').textContent = j.emoji;
  b.querySelector('b span').textContent = j.name;
  b.querySelector('small').textContent = countDone(songs, best) + ' מתוך ' + songs.length;
  b.onclick = () => openJourney(j.id);
  return b;
}

function worldHome() {
  playing = false;
  $('#res').style.display = 'none';
  const best = tripOf(S); // drawn at the start, after a backup and after signing in: always before a song can end
  const at = lastJourney();
  const h = $('#home');
  h.innerHTML = '<div id="world"></div><button id="goOn"></button><div id="homeRow"><button id="bookOpen"></button><button id="bk" class="card"></button></div>';
  const lists = JOURNEYS.map((j) => songsOf(j.id, SONGS));
  const done = JOURNEYS.filter((j, i) => isDone(lists[i], best)).map((j) => j.id);
  $('#world').innerHTML = worldSvg(JOURNEYS.map((j) => j.id), done, at);
  JOURNEYS.forEach((j, i) => $('#world').append(islandButton(j, lists[i], best)));
  const next = nextUp(at, SONGS, best);
  $('#goOn').textContent = next ? '▶️ ממשיכים: ' + next.song.name : '🎉 כל המסעות הושלמו';
  $('#goOn').onclick = () => { if (next) playInJourney(next.journey, next.song.key); else openSongbook(S.bookTab); };
  $('#bookOpen').textContent = '🎼 ספר השירים (' + BOOK.length + ')';
  $('#bookOpen').onclick = () => openSongbook(S.bookTab);
  try { bookBtn(); } catch (e) { showErr('אוסף: ' + e.message); }
  versionLine(h);
  h.scrollTop = 0;
}

export function installWorld() {
  addStyle();
  const plainHome = window.showHome;
  window.showHome = function () {
    try {
      worldHome();
    } catch (e) {
      // Safety net: if the map fails, the old home screen still works.
      showErr('מפה: ' + e.message);
      plainHome.apply(this, arguments);
    }
  };
}
