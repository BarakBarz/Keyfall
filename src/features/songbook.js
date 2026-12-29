// The song book: a screen with tabs, the child's own songs first and then the Hebrew songs by topic. All songs are open here.
// Its startSong and showHome wrap the ones of the features before it.
/* global S, save, curS, mk, allSongs, showErr, bookSongs */
import { BOOK, TOPICS } from '../songbook/songs.js';
import { songNotes } from '../songbook/notation.js';
import { keyOf } from '../songbook/key.js';
import { journeyById } from '../journeys.js';
import { openFrom } from '../origin.js';
import { starsText } from '../stars.js';
import { MINE, fillMySongs } from './my-songs.js';

const $ = (s) => document.querySelector(s);
const TABS = [{ id: MINE, name: 'השירים שלי', emoji: '🎵' }, ...TOPICS];

const play = (song, easy) => songNotes(song, easy).map((n) => { const x = mk(n.m, n.t, n.d); x.r = true; return x; });

// What allSongs() lists. easy() replaces the automatic simplifying, which would drop too much of a short melody.
const entries = BOOK.map((s) => ({ n: keyOf(s), e: s.emoji, book: s, f: () => play(s, false), easy: () => play(s, true) }));

function addStyle() {
  const st = document.createElement('style');
  st.textContent = `
#bookOpen{width:100%;max-width:520px;min-height:60px;border:0;border-radius:18px;color:#fff;font:inherit;font-size:19px;font-weight:700;cursor:pointer;background:linear-gradient(145deg,#7a3fe0,#4a22a8);box-shadow:0 5px 0 rgba(0,0,0,.18)}
#bookTabs{display:flex;gap:8px;width:100%;max-width:960px;overflow-x:auto;padding:2px 0 6px;flex:none}
#bookTabs button{flex:none;min-height:48px;padding:0 14px;border:0;border-radius:24px;background:var(--panel);color:var(--ink);font-size:16px}
#bookTabs button[aria-pressed=true]{background:#17804f;color:#fff;font-weight:700}
.sc.bk{background:linear-gradient(145deg,hsl(var(--h),62%,40%),hsl(calc(var(--h) + 40),62%,30%))}
#credit{font-size:13px;opacity:.75;margin:0;text-align:center}
`;
  document.head.append(st);
}

function tile(song, i, list) {
  const key = keyOf(song);
  const b = document.createElement('button');
  b.className = 'sc bk';
  b.style.setProperty('--h', journeyById(song.topic).hue + i * 9);
  b.innerHTML = '<span class="em"></span><b></b><span class="stars"></span>';
  b.querySelector('.em').textContent = song.emoji;
  b.querySelector('b').textContent = song.name;
  b.querySelector('.stars').textContent = starsText(key);
  b.onclick = () => {
    const at = list.findIndex((x) => x.n === key);
    if (at < 0) { showErr('השיר לא נמצא: ' + song.name); return; }
    openFrom({ book: song.topic });
    window.startSong(at);
  };
  return b;
}

export function openSongbook(topic) {
  const t = TABS.some((x) => x.id === topic) ? topic : TOPICS[0].id;
  if (S.bookTab !== t) { S.bookTab = t; save(); }
  window.showHome(); // leaves a song properly (loop, speed, results) before the book takes the screen
  const h = $('#home');
  h.innerHTML = '<h1>🎼 ספר השירים</h1><div id="bookTabs"></div><div id="cards" class="sgrid"></div><button id="bookBack">חזרה למפת העולם</button>';
  $('#bookBack').onclick = () => window.showHome();
  for (const x of TABS) {
    const b = document.createElement('button');
    b.dataset.t = x.id;
    b.setAttribute('aria-pressed', x.id === t);
    b.textContent = x.emoji + ' ' + x.name;
    b.onclick = () => openSongbook(x.id);
    $('#bookTabs').append(b);
  }
  const on = $('#bookTabs [aria-pressed=true]');
  if (on.scrollIntoView) on.scrollIntoView({ block: 'nearest', inline: 'center' });
  if (t === MINE) fillMySongs($('#cards'));
  else { const list = allSongs(); BOOK.filter((s) => s.topic === t).forEach((s, i) => $('#cards').append(tile(s, i, list))); }
  h.scrollTop = 0;
}

export function installSongbook() {
  bookSongs = () => entries;
  addStyle();

  const plainHome = window.showHome;
  window.showHome = function () {
    const r = plainHome.apply(this, arguments);
    const album = $('#bk'); // the plain home screen, when the world map failed
    if (album && !$('#bookOpen')) {
      const b = document.createElement('button');
      b.id = 'bookOpen';
      b.textContent = '🎼 ספר השירים (' + BOOK.length + ')';
      b.onclick = () => openSongbook(S.bookTab);
      album.after(b);
    }
    return r;
  };

  const plainStart = window.startSong;
  window.startSong = function () {
    const r = plainStart.apply(this, arguments);
    const back = $('#pvh');
    if (curS && curS.book && back) {
      const c = document.createElement('p');
      c.id = 'credit';
      c.textContent = 'לחן: ' + curS.book.credit;
      back.after(c);
    }
    return r;
  };
}
