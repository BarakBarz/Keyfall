// Feature 3: three daily quests. The same date gives the same quests on every phone.
// State: S.quests = { day, ids: [3], done: [...], p: [song names finished today] }, S.qStickers = [day stickers].
/* global S, save, dayKey, allSongs, hasTwoHands, curS, cur, speed, playing */

/* ---------- pure parts (tested in scripts/test-quests.mjs) ---------- */

const RANK = { easy: 0, medium: 1, full: 2 };

// ctx at the end of a song: { name, st, level, startLevel, hand, two, v, played (before this song) }
// env when picking: { twoHands, canLevelUp, slowSomewhere, loops }
export const QUESTS = [
  { id: 'new', text: 'נגן שיר שעוד לא ניגנת היום', stars: 2, done: (c) => !c.played.includes(c.name) },
  { id: 'three', text: 'קבל 3 כוכבים בשיר', stars: 3, done: (c) => c.st >= 3 },
  {
    id: 'level', text: 'נגן שיר ברמה גבוהה יותר', stars: 3,
    can: (e) => e.canLevelUp,
    done: (c) => (RANK[c.level] ?? 2) > (RANK[c.startLevel] ?? 2),
  },
  { id: 'hand', text: 'נסה שיר ביד אחת בלבד', stars: 2, can: (e) => e.twoHands, done: (c) => c.two && (c.hand === 'L' || c.hand === 'R') },
  { id: 'songs3', text: 'נגן 3 שירים שונים', stars: 3, done: (c) => new Set([...c.played, c.name]).size >= 3 },
  { id: 'fast', text: 'נגן שיר במהירות 🐇', stars: 2, can: (e) => e.slowSomewhere, done: (c) => c.v >= 100 },
  { id: 'loop', text: 'כבוש קטע בתרגול 🔁', stars: 3, loop: true, done: (c) => !!c.loopWon },
];

// Stickers for finishing all three quests of a day. Separate from the star stickers.
export const QSTK = ['🏅', '🎖️', '🌟', '🍀', '🎯', '🧩', '🪁', '🎨', '🧸', '🎺', '🥁', '🎻', '🪅', '🍉', '🍓', '🌙', '☀️', '⛵', '🏰', '🗝️'];

// Small seeded random numbers, so a date always gives the same picks.
function rng(seed) {
  let h = 2166136261;
  for (const ch of String(seed)) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function pickQuests(day, env, n = 3) {
  const pool = QUESTS.filter((q) => !q.can || q.can(env)).map((q) => q.id);
  const r = rng('keyfall:' + day);
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  return pool.slice(0, n);
}

// Today's quests, kept if already for today.
export function questsFor(state, day, env) {
  const q = state.quests;
  if (q && q.day === day && Array.isArray(q.ids) && q.ids.length) return q;
  return { day, ids: pickQuests(day, env), done: [], p: [] };
}

// Marks quests done by this song. Returns the newly done quests; adds their stars once.
// If all three are done for the first time, adds a day sticker. Returns { newly, sticker }.
export function completeQuests(state, ctx) {
  const q = state.quests;
  if (!q || !Array.isArray(q.ids)) return { newly: [], sticker: null };
  q.done = Array.isArray(q.done) ? q.done : [];
  q.p = Array.isArray(q.p) ? q.p : [];
  const c = { ...ctx, played: ctx.played || q.p };
  const newly = [];
  for (const id of q.ids) {
    if (q.done.includes(id)) continue;
    const def = QUESTS.find((x) => x.id === id);
    if (!def || !!def.loop !== !!ctx.loopWon) continue; // loop quests count only loop practice, and the other way round
    if (def.done(c)) {
      q.done.push(id);
      state.stars = (state.stars || 0) + def.stars;
      newly.push(def);
    }
  }
  if (!ctx.loopWon && !q.p.includes(ctx.name)) q.p = [...q.p, ctx.name].slice(-20);
  let sticker = null;
  if (newly.length && q.ids.every((id) => q.done.includes(id))) {
    state.qStickers = Array.isArray(state.qStickers) ? state.qStickers : [];
    sticker = QSTK.find((s) => !state.qStickers.includes(s)) || null;
    if (sticker) state.qStickers.push(sticker);
  }
  return { newly, sticker };
}

/* ---------- wiring into the game ---------- */

const $ = (s) => document.querySelector(s);
let startLevel = 'full';
// Same rule as main.js: uploaded songs start at medium, the others at full.
export const levelOf = (s) => (S.levels && S.levels[s.n]) || (s.e === '🎵' ? 'medium' : 'full');
export const handOf = (s) => (s && s.two ? (S.hands && S.hands[s.n]) || 'both' : 'both');

function env() {
  let songs = [];
  try { songs = allSongs(); } catch (e) { songs = []; }
  let twoHands = false;
  for (const s of songs) {
    if (levelOf(s) !== 'full') continue;
    try { if (hasTwoHands(s.f())) { twoHands = true; break; } } catch (e) { /* a bad song is skipped */ }
  }
  const speeds = Object.values(S.speeds || {});
  return {
    twoHands,
    canLevelUp: songs.some((s) => levelOf(s) !== 'full'),
    slowSomewhere: (Number(S.speed) || 100) < 100 || speeds.some((v) => v < 100),
  };
}

// Called only from the home screen, so quests never change in the middle of a song.
function ensureQuests() {
  const day = dayKey();
  if (S.quests && S.quests.day === day) return;
  S.quests = questsFor(S, day, env());
  save();
}

let opened = false;
function card() {
  const q = S.quests;
  if (!q) return null;
  const box = document.createElement('details'); // one line above the world map, so the map stays in sight
  box.id = 'quests';
  box.open = opened;
  box.ontoggle = () => { opened = box.open; };
  const done = q.done || [];
  const n = q.ids.filter((id) => done.includes(id)).length;
  box.innerHTML = '<summary>🎯 המשימות של היום ' + n + '/' + q.ids.length + (n === q.ids.length ? ' 🎉' : '') + '</summary>';
  for (const id of q.ids) {
    const def = QUESTS.find((x) => x.id === id);
    if (!def) continue;
    const row = document.createElement('div');
    row.className = 'qrow' + (done.includes(id) ? ' qdone' : '');
    row.innerHTML = '<span class="qc"></span><span class="qt"></span><span class="qs"></span>';
    row.querySelector('.qc').textContent = done.includes(id) ? '✔' : '○';
    row.querySelector('.qt').textContent = def.text;
    row.querySelector('.qs').textContent = '⭐' + def.stars;
    box.append(row);
  }
  return box;
}

function drawCard() {
  const old = $('#quests');
  if (old) old.remove();
  // Above the world map, or above the card grid of the plain home screen.
  const anchor = $('#world') || $('#cards');
  if (!anchor || !$('#bk')) return;
  const c = card();
  if (c) anchor.before(c);
}

function addStyle() {
  const st = document.createElement('style');
  st.textContent = `
#quests{flex:none;width:100%;max-width:520px;background:var(--panel);border-radius:18px;padding:0 14px;box-sizing:border-box}
#quests[open]{padding-bottom:8px}
#quests summary{display:flex;align-items:center;min-height:48px;font-size:17px;font-weight:700;cursor:pointer;list-style:none}
#quests summary::-webkit-details-marker{display:none}
#quests summary::after{content:'▾';margin-inline-start:auto}
#quests[open] summary::after{content:'▴'}
#quests .qrow{display:flex;gap:10px;align-items:center;min-height:36px;font-size:16px}
#quests .qt{flex:1}
#quests .qc{width:22px;text-align:center;font-weight:700}
#quests .qdone .qc{color:var(--ok)}
#quests .qdone .qt{text-decoration:line-through;opacity:.7}
#quests .qs{font-size:14px;opacity:.8}
#res .qnew{font-size:18px}
#qstk{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;width:100%;max-width:420px}
#qstk div{background:var(--panel);border-radius:18px;padding:10px 4px;text-align:center;font-size:34px;min-height:64px}
`;
  document.head.append(st);
}

function showOnResult(newly, sticker) {
  const r = $('#res');
  if (!r || (!newly.length && !sticker)) return;
  const box = document.createElement('div');
  box.className = 'qnew';
  box.textContent = newly.map((d) => '✔ ' + d.text + ' +' + d.stars + '⭐').join(' · ') + (sticker ? ' · מדבקת יום: ' + sticker : '');
  const again = $('#again');
  if (again) again.before(box); else r.append(box);
}

function bookSection() {
  const grid = $('#stk');
  if (!grid) return;
  const list = Array.isArray(S.qStickers) ? S.qStickers : [];
  const h = document.createElement('h3');
  h.textContent = 'מדבקות משימה (' + list.length + ')';
  const g = document.createElement('div');
  g.id = 'qstk';
  if (!list.length) g.innerHTML = '<p style="grid-column:1/-1;text-align:center">השלם 3 משימות ביום כדי לקבל מדבקה מיוחדת.</p>';
  for (const s of list) {
    const d = document.createElement('div');
    d.textContent = s;
    g.append(d);
  }
  grid.after(h, g);
}

// Called by loop practice when a section is conquered. Returns the quests it completed.
export function completeLoopQuest() {
  if (!S.quests) return [];
  const { newly } = completeQuests(S, { name: cur, loopWon: true });
  if (newly.length) save();
  return newly;
}

export function installQuests() {
  addStyle();

  const plainStart = window.startSong;
  window.startSong = function () {
    const r = plainStart.apply(this, arguments);
    if (curS) startLevel = levelOf(curS);
    return r;
  };

  const plainFinish = window.finish;
  window.finish = function () {
    const before = S.stars || 0;
    const r = plainFinish.apply(this, arguments);
    const st = (S.stars || 0) - before;
    if (st <= 0 || !curS || !S.quests) return r;
    const level = levelOf(curS);
    const hand = handOf(curS);
    const { newly, sticker } = completeQuests(S, {
      name: cur, st, level, startLevel, hand, two: !!curS.two, v: Math.round(speed * 100),
    });
    if (newly.length || sticker) {
      save();
      showOnResult(newly, sticker);
    } else {
      save();
    }
    return r;
  };

  const plainHome = window.showHome;
  window.showHome = function () {
    ensureQuests();
    const r = plainHome.apply(this, arguments);
    drawCard();
    return r;
  };

  const plainBook = window.showBook;
  window.showBook = function () {
    const r = plainBook.apply(this, arguments);
    bookSection();
    return r;
  };

  // game.js drew the first home screen before this module loaded.
  if ($('#bk') && !playing) { ensureQuests(); drawCard(); }
}
