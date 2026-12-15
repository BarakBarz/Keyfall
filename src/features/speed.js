// Feature 1: a speed ladder the child picks on the song screen (🐢 50%, 🚶 75%, 🐇 100%).
// The choice is saved per song in S.speeds[name]. With no choice, the parents' slider (S.speed) is the default, capped at 100.
/* global S, save, speed, curS, cur, notes, total, on, pvT, pvOn, stopPv, restart */

export const STEPS = [
  { v: 50, e: '🐢' },
  { v: 75, e: '🚶' },
  { v: 100, e: '🐇' },
];

/* ---------- pure helpers (tested in scripts/test-speed.mjs) ---------- */

// The speed (percent) a song plays at.
export function songSpeed(state, name) {
  const v = state.speeds && state.speeds[name];
  if (STEPS.some((s) => s.v === v)) return v;
  const p = Number(state.speed);
  return p > 0 ? Math.min(p, 100) : 100;
}

// The next step up, or null when already at 100%.
export function nextSpeed(v) {
  const s = STEPS.find((x) => x.v > v);
  return s ? s.v : null;
}

// Updates state.slowBest after a song ends.
// prevBest: the song's best stars before this run. st: stars of this run. v: speed of this run.
export function markSlowBest(state, name, prevBest, st, v) {
  const slow = v < 100;
  let flag = !!(state.slowBest && state.slowBest[name]);
  if (st > prevBest) flag = slow;
  else if (st === prevBest && !slow) flag = false;
  if (flag) {
    state.slowBest = state.slowBest || {};
    state.slowBest[name] = true;
  } else if (state.slowBest) {
    delete state.slowBest[name];
  }
}

/* ---------- wiring into the game ---------- */

const $ = (s) => document.querySelector(s);
let active = false; // true from the song screen until the home screen

function useSongSpeed() {
  speed = songSpeed(S, cur) / 100;
}

function speedRow() {
  const row = document.createElement('div');
  row.id = 'speeds';
  const paint = () => row.querySelectorAll('button').forEach((b) => {
    const on = +b.dataset.v === songSpeed(S, curS.n);
    b.style.background = on ? 'var(--ok)' : '';
    b.style.color = on ? '#fff' : '';
  });
  for (const s of STEPS) {
    const b = document.createElement('button');
    b.className = 'hb';
    b.dataset.v = s.v;
    b.textContent = s.e + ' ' + s.v + '%';
    b.onclick = () => {
      stopPv();
      S.speeds = S.speeds || {};
      S.speeds[curS.n] = s.v;
      save();
      useSongSpeed();
      paint();
    };
    row.append(b);
  }
  paint();
  return row;
}

// Same as the game's preview(), but timed by the song's speed.
function preview() {
  if (pvOn) { stopPv(); return; }
  pvOn = true;
  $('#pvl').textContent = '⏹ עצור';
  const sp = Math.max(0.1, speed);
  const t0 = notes[0].t;
  const cap = 25;
  for (const n of notes) {
    const at = (n.t - t0) / sp;
    if (at > cap) break;
    pvT.push(setTimeout(() => on(n.m, n.d / sp), at * 1000));
  }
  pvT.push(setTimeout(stopPv, Math.min((total - t0) / sp, cap) * 1000 + 600));
}

function fasterOffer(v) {
  const up = nextSpeed(v);
  const r = $('#res');
  if (!up || !r) return;
  const step = STEPS.find((s) => s.v === up);
  const b = document.createElement('button');
  b.id = 'faster';
  b.textContent = 'מוכן לנסות מהר יותר? ' + step.e;
  b.onclick = (e) => {
    e.stopPropagation();
    S.speeds = S.speeds || {};
    S.speeds[cur] = up;
    save();
    useSongSpeed();
    restart(true);
  };
  const again = $('#again');
  if (again) again.before(b); else r.append(b);
}

function markCards() {
  const best = S.slowBest || {};
  document.querySelectorAll('#cards .sc, #cards .card, #map .stn').forEach((c) => {
    const name = c.querySelector('b');
    const stars = c.querySelector('.stars') || c.querySelector('span:last-child');
    if (!name || !stars || !best[name.textContent] || stars.querySelector('.slow')) return;
    const t = document.createElement('small');
    t.className = 'slow';
    t.textContent = ' 🐢';
    t.title = 'הכוכבים הושגו במהירות איטית';
    stars.append(t);
  });
}

function addStyle() {
  const st = document.createElement('style');
  st.textContent =
    '#speeds{display:flex;gap:8px;width:100%;max-width:420px}' +
    '#speeds .hb{min-height:44px}' +
    '#cards .slow{font-size:.8em}';
  document.head.append(st);
}

export function installSpeed() {
  addStyle();
  window.preview = preview;

  const plainStart = window.startSong;
  window.startSong = function (i) {
    plainStart(i);
    active = true;
    useSongSpeed();
    const anchor = $('#levels') || $('#pvh');
    if (anchor) (anchor.id === 'levels' ? anchor.after(speedRow()) : anchor.before(speedRow()));
  };

  const plainHome = window.showHome;
  window.showHome = function () {
    active = false;
    speed = S.speed / 100;
    const r = plainHome.apply(this, arguments);
    markCards();
    return r;
  };
  // The home button was bound to the original showHome when game.js loaded.
  const bHome = $('#bHome');
  if (bHome) bHome.onclick = () => window.showHome();
  // game.js drew the first home screen before this module loaded.
  if ($('#bk')) markCards();

  // apply() resets speed from the parents' slider (for example after a cloud sync).
  const plainApply = window.apply;
  window.apply = function () {
    const r = plainApply.apply(this, arguments);
    if (active && cur) useSongSpeed();
    return r;
  };

  const plainFinish = window.finish;
  window.finish = function () {
    const name = cur;
    const v = Math.round(speed * 100);
    const prevBest = (S.songs && S.songs[name]) || 0;
    const before = S.stars || 0;
    const r = plainFinish.apply(this, arguments);
    const st = (S.stars || 0) - before;
    if (st > 0) {
      markSlowBest(S, name, prevBest, st, v);
      save();
      if (st === 3 && v < 100) fasterOffer(v);
    }
    return r;
  };
}
