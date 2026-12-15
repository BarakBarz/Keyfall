// Feature 2: a buddy that cheers while the child plays.
// An emoji with a speech bubble just above the on-screen keyboard. CSS-only animation.
// The child picks the buddy from unlocked stickers in "האוסף שלי" (S.buddy). Parents can turn it off (S.buddyOff).
/* global S, save, STK, kh, score, playing, notes */

export const DEFAULT_BUDDY = '🦉';
const HIT_EVERY = 8; // praise once every this many hits
const COMBOS = [5, 10, 20];

/* ---------- pure helpers (tested in scripts/test-buddy.mjs) ---------- */

// The buddy to show: the saved one if that sticker is unlocked, otherwise the owl.
export function buddyOf(state, stickers) {
  const b = state.buddy;
  if (!b || b === DEFAULT_BUDDY) return DEFAULT_BUDDY;
  const s = stickers.find((x) => x[0] === b);
  return s && (state.stars || 0) >= s[1] ? b : DEFAULT_BUDDY;
}

const pick = (list, r) => list[Math.floor(r * list.length) % list.length];

// Decides what to say after a hit or a mistake. Returns { text, anim } or null.
// t: counters { hits, wrong } kept between calls. ok: hit or mistake. combo: the current combo.
export function react(t, ok, combo, r = Math.random()) {
  if (ok) {
    t.wrong = 0;
    t.hits++;
    if (COMBOS.includes(combo)) return { text: 'רצף של ' + combo + '! 🔥', anim: 'dance' };
    if (t.hits % HIT_EVERY === 0) return { text: pick(['מעולה!', 'יופי!', 'וואו!'], r), anim: 'hop' };
    return null;
  }
  t.wrong++;
  if (t.wrong === 2) return { text: pick(['לא נורא, ננסה שוב', 'כמעט!'], r), anim: 'tilt' };
  return null;
}

export function finishLine(st) {
  if (st >= 3) return { text: 'וואו! שלושה כוכבים! 🎉', anim: 'dance' };
  if (st === 2) return { text: 'יפה מאוד! עוד קצת ו-3 ⭐', anim: 'hop' };
  return { text: 'כל הכבוד שניסית! עוד פעם?', anim: 'tilt' };
}

/* ---------- wiring into the game ---------- */

const $ = (s) => document.querySelector(s);
const counters = { hits: 0, wrong: 0 };
let el = null;
let hideTimer = null;
let lastNotes = null;

function addStyle() {
  const st = document.createElement('style');
  st.textContent = `
#buddy{position:absolute;left:8px;bottom:120px;z-index:5;pointer-events:none;display:flex;flex-direction:column;align-items:flex-start;gap:4px;direction:rtl}
#buddy .bf{font-size:44px;line-height:1;opacity:.5;transition:opacity .2s;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))}
#buddy .bb{background:var(--panel);color:var(--ink);border:2px solid var(--ok);border-radius:16px;padding:6px 12px;font-size:16px;font-weight:700;max-width:180px;opacity:0;transform:translateY(6px);transition:opacity .2s,transform .2s;box-shadow:0 2px 8px rgba(0,0,0,.15)}
#buddy.say .bb{opacity:1;transform:none}
#buddy.say .bf{opacity:1}
#home:not(:empty)~#buddy,#buddy.off{display:none}
#buddy.hop .bf{animation:bhop .5s ease}
#buddy.tilt .bf{animation:btilt .7s ease}
#buddy.dance .bf{animation:bdance .9s ease}
@keyframes bhop{0%,100%{transform:none}40%{transform:translateY(-18px)}}
@keyframes btilt{0%,100%{transform:none}30%{transform:rotate(-14deg)}70%{transform:rotate(10deg)}}
@keyframes bdance{0%,100%{transform:none}20%{transform:translateY(-12px) rotate(-10deg)}40%{transform:rotate(10deg)}60%{transform:translateY(-12px) rotate(-10deg)}80%{transform:rotate(8deg)}}
@media (max-height:480px){#buddy .bf{font-size:22px}#buddy .bb{font-size:12px;padding:3px 8px;max-width:130px}}
@media (prefers-reduced-motion:reduce){#buddy .bf{animation:none!important}#buddy .bb{transition:none}}
#bpick{display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;width:100%;max-width:420px}
#bpick button{min-height:44px;font-size:16px}
#stk div.bsel{outline:3px solid var(--ok)}
#stk div.bon{cursor:pointer}
`;
  document.head.append(st);
}

function place() {
  if (el) el.style.bottom = (Number(kh) || 0) + 8 + 'px';
}

function render() {
  if (!el) return;
  el.querySelector('.bf').textContent = buddyOf(S, STK);
  el.classList.toggle('off', !!S.buddyOff);
}

function say(line) {
  if (!el || !line || S.buddyOff) return;
  render();
  place();
  el.querySelector('.bb').textContent = line.text;
  el.classList.remove('hop', 'tilt', 'dance');
  void el.offsetWidth; // restart the animation
  el.classList.add('say', line.anim);
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => el.classList.remove('say', 'hop', 'tilt', 'dance'), 1500);
}

// Lets other features (loop practice) make the buddy speak.
export function buddySay(text, anim = 'hop') {
  say({ text, anim });
}

function parentsToggle() {
  const box = $('#pmb');
  if (!box) return;
  const l = document.createElement('label');
  l.innerHTML = '<input id="buddyon" type="checkbox"> דמות מלווה';
  box.append(l);
  const c = l.querySelector('input');
  c.checked = !S.buddyOff;
  c.onchange = () => {
    S.buddyOff = !c.checked;
    save();
    render();
  };
}

function bookPicker() {
  const grid = $('#stk');
  if (!grid) return;
  const cur = buddyOf(S, STK);
  const bar = document.createElement('div');
  bar.id = 'bpick';
  let chosen = null;
  const draw = () => {
    const now = buddyOf(S, STK);
    bar.innerHTML = '<span>החבר שלי: <b style="font-size:28px">' + now + '</b></span>';
    if (chosen && chosen !== now) {
      const b = document.createElement('button');
      b.textContent = 'בחר ' + chosen + ' כחבר';
      b.onclick = () => {
        S.buddy = chosen;
        save();
        render();
        chosen = null;
        grid.querySelectorAll('.bsel').forEach((d) => d.classList.remove('bsel'));
        draw();
      };
      bar.append(b);
    } else if (now !== DEFAULT_BUDDY) {
      const b = document.createElement('button');
      b.textContent = DEFAULT_BUDDY + ' חזרה לינשוף';
      b.onclick = () => { S.buddy = DEFAULT_BUDDY; save(); render(); draw(); };
      bar.append(b);
    }
  };
  [...grid.children].forEach((d, i) => {
    const s = STK[i];
    if (!s || (S.stars || 0) < s[1]) return;
    d.classList.add('bon');
    if (s[0] === cur) d.classList.add('bsel');
    d.onclick = () => {
      chosen = s[0];
      grid.querySelectorAll('.bsel').forEach((x) => x.classList.remove('bsel'));
      d.classList.add('bsel');
      draw();
    };
  });
  draw();
  grid.before(bar);
}

export function installBuddy() {
  addStyle();
  el = document.createElement('div');
  el.id = 'buddy';
  el.setAttribute('aria-live', 'polite');
  el.innerHTML = '<div class="bb"></div><div class="bf"></div>';
  $('#cvw').append(el);
  render();
  place();
  window.addEventListener('resize', place);
  parentsToggle();

  const plainFlash = window.flash;
  window.flash = function (t, c) {
    const r = plainFlash.apply(this, arguments);
    if (c === 'ok' || c === 'dim') say(react(counters, c === 'ok', score ? score.combo : 0));
    return r;
  };

  const plainRestart = window.restart;
  window.restart = function (go = true) {
    const r = plainRestart.apply(this, arguments);
    counters.hits = 0;
    counters.wrong = 0;
    // Only when new notes start (a new song or section), not on every repeat.
    if (go && playing && notes.length && notes !== lastNotes) {
      lastNotes = notes;
      say({ text: 'בוא נתחיל! אני איתך', anim: 'hop' });
    }
    return r;
  };

  const plainFinish = window.finish;
  window.finish = function () {
    const before = S.stars || 0;
    const r = plainFinish.apply(this, arguments);
    const st = (S.stars || 0) - before;
    if (st > 0) say(finishLine(st));
    return r;
  };

  const plainChest = window.chestOpen;
  window.chestOpen = function () {
    const r = plainChest.apply(this, arguments);
    say({ text: 'הגענו ליעד! איזו חגיגה! 🎉', anim: 'dance' });
    return r;
  };

  const plainBook = window.showBook;
  window.showBook = function () {
    const r = plainBook.apply(this, arguments);
    bookPicker();
    return r;
  };
}
