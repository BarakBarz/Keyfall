// Which keys a new look shows and where. Pure functions, tested in scripts/test-looks-keys.mjs.
// g is what a look sees while it draws (see stage.js). Places are counted in white keys: wi(60) is middle C.
export const isB = (m) => [1, 3, 6, 8, 10].includes(m % 12);
// The place of a white key. For a black one: the white key on its left.
export const wi = (m) => Math.floor(m / 12) * 7 + [0, 0, 1, 1, 2, 3, 3, 4, 4, 5, 5, 6][m % 12];

const TOGETHER = 0.05; // notes this close in time are one chord
const FAR = 9; // "no other note like this one near"

// Which notes are long, so that the player should hold them: longer than the usual note of the song.
function longNotes(notes) {
  const many = {};
  for (const n of notes) { const k = Math.round(n.d * 20); many[k] = (many[k] || 0) + 1; }
  const usual = Object.entries(many).sort((a, b) => b[1] - a[1] || a[0] - b[0]);
  const d = usual.length ? usual[0][0] / 20 : 0;
  return notes.map((n) => n.d >= 1.2 || n.d > d * 1.4);
}

// What a song needs: its lowest and highest key, the widest chord, and how far the nearest note on the same key is.
export function measure(notes) {
  const room = [];
  const next = notes.map(() => FAR);
  const before = {};
  let lo = 1e9;
  let hi = -1;
  let span = 1;
  notes.forEach((n, i) => {
    const p = before[n.m];
    room[i] = FAR;
    if (p !== undefined) {
      const gap = n.t - notes[p].t;
      room[i] = gap;
      room[p] = Math.min(room[p], gap);
      next[p] = gap;
    }
    before[n.m] = i;
    lo = Math.min(lo, wi(n.m));
    hi = Math.max(hi, wi(n.m) + (isB(n.m) ? 1 : 0));
    let a = wi(n.m);
    let b = a + (isB(n.m) ? 1 : 0);
    for (let k = i + 1; k < notes.length && notes[k].t - n.t < TOGETHER; k++) {
      a = Math.min(a, wi(notes[k].m));
      b = Math.max(b, wi(notes[k].m) + (isB(notes[k].m) ? 1 : 0));
    }
    span = Math.max(span, b - a + 1);
  });
  return { lo, hi, span, room, next, long: longNotes(notes) };
}

export function nextTime(g) {
  const n = g.notes.find((x) => !x.h);
  return n ? n.t : null;
}

// How far the picture is behind the clock. With the microphone the clock runs a little past the note it waits for,
// and in the picture that note waits at the line, with the next ones at their distance behind it. After the hit the picture catches up.
export function lagOf(lag, pos, next, dt) {
  const left = lag * Math.exp(-dt * 7);
  return Math.max(next === null ? 0 : pos - next, left < 0.002 ? 0 : left, 0);
}

// The notes to play now: the next one, with the rest of its chord.
export function wanted(g) {
  const t = nextTime(g);
  return t === null || t - g.pos > 1.2 ? [] : g.notes.filter((n) => !n.h && n.t - t < TOGETHER);
}

// How many white keys show, and in g.aim the first of them. A song that fits stays still.
// A wide one slides to where the next notes are, but never under a finger.
export function keyWindow(g, W, minKey) {
  const need = g.hi - g.lo + 1;
  const least = Math.max(7, Math.floor(W / 72));
  const count = Math.max(least, g.span, Math.min(need, Math.max(least, Math.floor(W / minKey))));
  if (need <= count) {
    g.win = g.lo - Math.floor((count - need) / 2);
    g.aim = g.win;
    return count;
  }
  const max = g.hi - count + 1;
  const inside = (v) => Math.max(g.lo, Math.min(max, v));
  if (g.win === null) g.win = g.aim = inside(wi(g.notes[0].m) - 2);
  if (g.pressed.size) return count;
  g.aim = inside(g.aim);
  // The notes that come soon, as many of them as fit together.
  let a = 1e9;
  let b = -1;
  const t = nextTime(g);
  for (const n of g.notes) {
    if (n.h) continue;
    if (n.t > Math.max(g.pos, t) + 2.4) break;
    const x = wi(n.m);
    const y = x + (isB(n.m) ? 1 : 0);
    if (Math.max(b, y) - Math.min(a, x) + 1 > count) break;
    a = Math.min(a, x);
    b = Math.max(b, y);
  }
  if (b >= 0) {
    if (a < g.aim) g.aim = Math.max(g.lo, b - count + 1, Math.min(a - 1, max));
    else if (b > g.aim + count - 1) g.aim = Math.min(max, a, b - count + 2);
  }
  return count;
}

export function slide(g, dt) {
  if (g.win === null || g.pressed.size) return;
  const d = g.aim - g.win;
  g.win = Math.abs(d) < 0.01 ? g.aim : g.win + d * Math.min(1, dt * 7);
}

// The keys on the screen, each with its place. bw, bh: the size of a black key next to a white one.
export function keysAt(g, W, count, y, h, bw = 0.66, bh = 0.6) {
  const ww = W / count;
  const out = [];
  const from = Math.floor(g.win) - 1;
  const to = Math.ceil(g.win) + count;
  for (let m = 0; m < 128; m++) {
    const i = wi(m);
    if (i < from || i > to) continue;
    const x = (i - g.win) * ww;
    out.push(isB(m) ? { m, x: x + ww * (1 - bw / 2), w: ww * bw, y, h: h * bh, b: true } : { m, x, w: ww, y, h, b: false });
  }
  return out;
}

export function keyUnder(keys, x, y) {
  const hit = (k, p) => x >= k.x - p && x < k.x + k.w + p && y >= k.y && y < k.y + k.h;
  const k = keys.find((q) => q.b && hit(q, 3)) || keys.find((q) => !q.b && hit(q, 0));
  return k ? k.m : null;
}
