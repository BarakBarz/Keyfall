// Feature 4: practice one hard section in a loop.
// "🔁 תרגול קטע" on the song screen -> pick a section -> it plays again and again.
// 3 repeats at 90%+ conquer it (⭐1, once a section a day). Loop runs never change the song's stars.
// Full plays record mistakes per section in S.loops[song][level] = { miss: [...], won: [...] }.
/* global S, save, cur, curS, notes, pos, score, playing, load, allSongs, dayKey */
import { segment, MIN_NOTES, missesBySection, hotSection, addMisses, markWon, loopInfo, claimDailyStar } from '../loops.js';
import { levelOf, handOf, completeLoopQuest } from './quests.js';
import { buddySay } from './buddy.js';

const $ = (s) => document.querySelector(s);
const GOOD = 0.9;
export const NEED = 3; // good repeats that conquer a section

let full = null; // the whole song (current level and hand), copied when the section picker opens
let segs = [];
let loop = null; // { k, good, won, token } while practicing
let token = 0;
let wrong = []; // wrong presses per section during a full play
let cacheFor = null;
let cacheSegs = [];

const keyOf = () => {
  const h = handOf(curS);
  return levelOf(curS) + (h === 'both' ? '' : '-' + h);
};
const songIndex = () => allSongs().findIndex((s) => s.n === (curS && curS.n));
const segsNow = () => {
  if (cacheFor !== notes) { cacheFor = notes; cacheSegs = segment(notes); }
  return cacheSegs;
};

function addStyle() {
  const st = document.createElement('style');
  st.textContent = `
#segs{display:grid;grid-template-columns:repeat(auto-fill,minmax(64px,1fr));gap:10px;width:100%;max-width:420px}
#segs button{min-height:56px;font-size:20px;border-radius:14px;border:2px solid var(--ok);background:var(--panel);color:var(--ink);position:relative}
#segs button.won{border-color:var(--ok);color:var(--ok)}
#segs button.sel{background:var(--ok);color:#fff}
#segs button small{display:block;font-size:13px}
#segGo{min-height:52px;font-size:18px;border-radius:26px;border:0;background:var(--ok);color:#fff;padding:0 24px}
#loopbar{position:absolute;top:8px;left:50%;transform:translateX(-50%);z-index:6;display:none;gap:8px;align-items:center;background:var(--panel);color:var(--ink);border-radius:22px;padding:4px 8px;box-shadow:0 2px 8px rgba(0,0,0,.15);direction:rtl;white-space:nowrap}
#loopbar.on{display:flex}
#home:not(:empty)~#loopbar{display:none}
#loopbar button{min-height:44px;min-width:44px;border-radius:22px;border:2px solid var(--ok);background:var(--panel);color:var(--ink);font-size:15px;padding:0 10px}
#loopbar .lc{font-size:18px;letter-spacing:2px}
#loopbar .lm{font-size:14px}
@media (max-height:480px){#loopbar{top:2px;padding:2px 6px}#loopbar .lm{display:none}}
`;
  document.head.append(st);
}

/* ---------- the bar shown while looping ---------- */
let bar = null;
function makeBar() {
  bar = document.createElement('div');
  bar.id = 'loopbar';
  bar.innerHTML = '<span class="ln"></span><span class="lc"></span><span class="lm"></span><button id="lpNext">⏭ קטע הבא</button><button id="lpBack">↩ לשיר</button>';
  $('#cvw').append(bar);
  bar.querySelector('#lpNext').onclick = () => { if (loop) startLoop((loop.k + 1) % segs.length); };
  bar.querySelector('#lpBack').onclick = backToSong;
}
function paintBar(msg) {
  if (!bar) return;
  bar.classList.toggle('on', !!loop);
  if (!loop) return;
  bar.querySelector('.ln').textContent = 'קטע ' + (loop.k + 1);
  bar.querySelector('.lc').textContent = loop.won ? '✔' : '●'.repeat(Math.min(NEED, loop.good)) + '○'.repeat(Math.max(0, NEED - loop.good));
  if (msg !== undefined) bar.querySelector('.lm').textContent = msg;
}

/* ---------- section picker ---------- */
function openPicker() {
  if (!curS || notes.length < MIN_NOTES) return;
  window.stopPv && window.stopPv();
  full = notes.map((n) => ({ m: n.m, t: n.t, d: n.d, r: n.r }));
  segs = segment(full);
  const info = loopInfo(S, cur, keyOf(), segs.length);
  const { k: hot, hot: isHot } = hotSection(info.miss);
  let sel = hot;
  const h = $('#home');
  h.innerHTML = '<h1>🔁 תרגול קטע</h1><p></p><div id="segs"></div><button id="segGo"></button><button id="segBack">חזרה</button>';
  h.querySelector('p').textContent = curS.e + ' ' + curS.n + ' · בחר קטע';
  const grid = $('#segs');
  const paint = () => {
    grid.querySelectorAll('button').forEach((b, i) => b.classList.toggle('sel', i === sel));
    $('#segGo').textContent = '▶ התחל קטע ' + (sel + 1);
  };
  segs.forEach((_, i) => {
    const b = document.createElement('button');
    const mark = info.won[i] ? '✔' : isHot && i === hot ? '🔥' : '';
    b.innerHTML = (i + 1) + (mark ? '<small></small>' : '');
    if (mark) b.querySelector('small').textContent = mark;
    if (info.won[i]) b.classList.add('won');
    b.onclick = () => { sel = i; paint(); };
    grid.append(b);
  });
  paint();
  $('#segGo').onclick = () => startLoop(sel);
  $('#segBack').onclick = () => { full = null; window.startSong(songIndex()); };
}

/* ---------- looping ---------- */
function startLoop(k) {
  const [a, b] = segs[k];
  const t0 = full[a].t;
  const ctx = full.slice(Math.max(0, a - 2), a).map((n) => ({ ...n, t: n.t - t0, h: 0, s: 0, ctx: true }));
  const body = full.slice(a, b).map((n) => ({ ...n, t: n.t - t0, h: 0, s: 0 }));
  token++;
  loop = { k, good: 0, won: !!loopInfo(S, cur, keyOf(), segs.length).won[k], token };
  load([...ctx, ...body], cur);
  $('#home').innerHTML = '';
  window.restart(true);
  paintBar('');
}

function exitLoop() {
  if (!loop) return;
  loop = null;
  token++;
  paintBar();
}

function backToSong() {
  exitLoop();
  full = null;
  const i = songIndex();
  if (i >= 0) window.startSong(i); else window.showHome();
}

function endRepeat() {
  playing = false;
  const tot = score.hit + score.miss + score.wrong;
  const acc = tot ? score.hit / tot : 0;
  let msg;
  if (acc >= GOOD) {
    loop.good++;
    msg = 'יפה! ' + Math.round(acc * 100) + '%';
  } else {
    msg = Math.round(acc * 100) + '% · עוד פעם';
  }
  if (loop.good >= NEED && !loop.won) {
    loop.won = true;
    markWon(S, cur, keyOf(), loop.k, segs.length);
    let star = false;
    if (claimDailyStar(S, dayKey(), cur + '|' + keyOf() + '|' + loop.k)) {
      S.stars = (S.stars || 0) + 1;
      star = true;
    }
    save();
    const q = completeLoopQuest();
    msg = 'כבשת את הקטע!' + (star ? ' ⭐1' : '') + (q.length ? ' · ✔ ' + q[0].text + ' +' + q[0].stars + '⭐' : '');
    buddySay('כבשת את הקטע! 🎉', 'dance');
  }
  paintBar(msg);
  const my = loop.token;
  setTimeout(() => { if (loop && loop.token === my && $('#home').innerHTML === '') window.restart(true); }, 900);
}

/* ---------- mistake tracking in full plays ---------- */
function recordMisses() {
  if (!curS || notes.length < MIN_NOTES) return;
  const s = segsNow();
  const miss = missesBySection(notes, s, wrong);
  if (miss.some((v) => v > 0)) {
    addMisses(S, cur, keyOf(), miss);
    save();
  }
}

export function installLoops() {
  addStyle();
  makeBar();

  const plainStart = window.startSong;
  window.startSong = function () {
    exitLoop();
    const r = plainStart.apply(this, arguments);
    const cards = $('#cards');
    if (cards && notes.length >= MIN_NOTES && !$('#loopb')) {
      const b = document.createElement('button');
      b.className = 'card';
      b.id = 'loopb';
      b.innerHTML = '<span class="em">🔁</span><b>תרגול קטע</b>';
      b.onclick = openPicker;
      cards.append(b);
    }
    return r;
  };

  const plainHome = window.showHome;
  window.showHome = function () {
    exitLoop();
    return plainHome.apply(this, arguments);
  };
  // The home button was bound when game.js loaded; send it through the wrapped showHome.
  const bHome = $('#bHome');
  if (bHome) bHome.onclick = () => window.showHome();

  const plainRestart = window.restart;
  window.restart = function () {
    const r = plainRestart.apply(this, arguments);
    if (loop) {
      // Context notes are shown dimmed and never wait or count.
      for (const n of notes) if (n.ctx) { n.h = 1; n.s = 1; }
    } else {
      wrong = segsNow().map(() => 0);
    }
    return r;
  };

  const plainFlash = window.flash;
  window.flash = function (t, c) {
    if (c === 'dim' && !loop && notes.length >= MIN_NOTES) {
      let i = notes.findIndex((n) => !n.h && n.t >= pos - 0.5);
      if (i < 0) i = notes.length - 1;
      const s = segsNow();
      for (let k = 0; k < s.length; k++) if (i >= s[k][0] && i < s[k][1]) { wrong[k] = (wrong[k] || 0) + 1; break; }
    }
    return plainFlash.apply(this, arguments);
  };

  const plainFinish = window.finish;
  window.finish = function () {
    if (loop) { endRepeat(); return undefined; } // no song stars, no quests for the song
    recordMisses();
    return plainFinish.apply(this, arguments);
  };
}
