// Pixel parrots shaped like notes, on five lines in the jungle. A note that is played flies away.
// On a long note the parrot flaps in its place while the note lasts, and only then flies.
import { isB, keyWindow, keysAt, wanted, wi } from '../keys.js';
import { COL, DARK, box, clamp, countdown, dot, keyboard, line, nameOf, offscreen, still, text } from '../paint.js';
import { hillOf, moveJungle, paintJungle } from './jungle.js';
import { FRAMES, parrot, warm } from './parrot.js';
import { beatOf, closest, endOf, shape, takeOff } from './song.js';
import { INK, clefs, extraLines, hasBass, linesOf, sharp, vine } from './staff.js';
import { coins } from './coins.js';

const MIN_KEY = 38; // narrower than this, and the keys slide instead
const FLY = 0.9; // seconds until a bird that left is gone
const TOP = 34; // room above the highest note
const GAP = 3.4; // from bird to bird, in sizes of a bird
const GREY = '#a9b4bd';
const HALO = '#fffbd0';
const KEYS = { gap: '#1b2233', white: '#fffbea', edge: '#b9b58f', black: '#1f4a3d' };

const Y = (g, place) => g.y0 - (place - g.y0i) * g.dy;

// Called on every frame, so the slow parts run only when something changed.
function size(g, W, H) {
  if (g.birdsOf !== g.notes) {
    g.birdsOf = g.notes;
    g.beat = beatOf(g.notes);
    g.gap = closest(g.notes);
    for (const n of g.notes) { const s = shape(n.d, g.beat); warm(COL[n.m % 12], s.open, s.flags); }
  }
  g.kh = clamp(H * 0.27, 84, 190);
  g.ky = H - g.kh;
  g.count = keyWindow(g, W, MIN_KEY);
  g.keys = keysAt(g, W, g.count, g.ky, g.kh);

  const lo = Math.min(35, g.lo) - 1;
  const hi = Math.max(46, g.hi + 1);
  const hill = hillOf(g.ky);
  g.dy = Math.min(17, (g.ky - TOP - hill - 14) / (hi - lo));
  g.y0 = (g.ky - hill - 14 + TOP + (hi - lo) * g.dy) / 2;
  g.y0i = lo;
  const r = clamp(g.dy * 1.15, 8, 17);
  g.px = Math.max(W * 0.2, g.dy * 5 + r + 10); // where a bird is played
  g.sp = clamp((r * GAP) / g.gap, (W - g.px) / 3.2, (W - g.px) / 1.4); // pixels in a second
  g.r = clamp((g.gap * g.sp) / (GAP - 0.5), 8, r);

  const dpr = Math.min(3, window.devicePixelRatio || 1);
  const id = [W, H, dpr, lo, hi].join();
  if (g.stillId === id) return;
  g.stillId = id;
  g.pic = still({ dpr }, W, g.ky, (c) => {
    paintJungle(c, W, g.ky);
    clefs(c, g, (l) => Y(g, l), g.dy);
  });
}

// One bird with its signs. fly: null when it sits, or the frame of its wings.
function bird(c, g, n, x, y, r, col, fly = null, al = 1) {
  const s = shape(n.d, g.beat);
  const R = r * 1.28;
  parrot(c, x, y, R, col, { open: s.open, flags: s.flags, fly }, al);
  if (s.dotted) dot(c, x + R * 1.45, y, R * 0.2, INK, al);
  if (g.labels && r >= 9 && fly === null) text(c, nameOf(n.m).replace('#', ''), x + R * 0.07, y + R * 0.3, R * 0.78, DARK, al);
  if (isB(n.m)) sharp(c, x - R * 1.95, y, R * 0.85, al);
}

const flap = (g, speed) => Math.floor(g.now * speed) % FRAMES;

function drawLines(c, g) {
  const last = g.fx.filter((f) => f.k === 'hit').pop();
  const amp = last ? Math.max(0, 1 - (g.now - last.at) / 0.7) * 4 : 0;
  linesOf(g).forEach((l, i) => {
    const near = amp < 0.2 ? 0 : amp * Math.max(0, 1 - Math.abs(l - wi(last.m)) / 5);
    vine(c, Y(g, l), g.W, i, near ? (x) => near * Math.exp(-(((x - g.px) / 90) ** 2)) * Math.sin(g.now * 50 + x * 0.05) : null);
  });
}

function shortLines(c, g, n, x) {
  for (const l of extraLines(g, wi(n.m))) line(c, [[x - g.r * 1.8, Y(g, l)], [x + g.r * 1.8, Y(g, l)]], INK, 2);
}

function drawNotes(c, g) {
  const r = g.r;
  const first = new Set(wanted(g));
  for (let i = g.notes.length - 1; i >= 0; i--) {
    const n = g.notes[i];
    if (n.h > 0 && !(n.ctx && n.t > g.pos)) continue;
    const at = g.px + (n.t - g.pos) * g.sp;
    const x = g.learn && !n.h ? Math.max(at, g.px - r) : at; // the song that waits also keeps the bird at the line
    if (x > g.W + r * 3 || x < -r * 3) continue;
    const y = Y(g, wi(n.m));
    const col = n.h ? GREY : COL[n.m % 12]; // missed, or the notes that lead into a practised part
    shortLines(c, g, n, x);
    const end = at + (endOf(g, i) - n.t) * g.sp - r;
    if (g.long[i] && end - x > r * 1.6) line(c, [[x + r * 1.4, y], [end, y]], col, r * 0.5, 0.45);
    if (first.has(n)) dot(c, x, y, r * 1.85 + Math.sin(g.now * 7) * 1.5, HALO, 0.75);
    bird(c, g, n, x, y, r, col);
    if (g.labels && r < 9 && (first.has(n) || g.gap * g.sp > 24)) text(c, nameOf(n.m).replace('#', ''), x, y + r * 1.6 + 10, 13, INK);
  }
}

// A hit can come a little before or after its time. The bird moves to the line quickly and does not jump there.
const slip = (g, n, h) => {
  if (h.dx === undefined) h.dx = Math.max((n.t - g.pos) * g.sp, -g.r);
  return h.dx;
};
const slipNow = (g, n, h, now) => slip(g, n, h) * clamp(1 - (now - h.at) / 0.15, 0, 1);

function drawHeld(c, g, held) {
  const beat = 0.5 + 0.5 * Math.sin(g.now * 9);
  for (const n of held) {
    const h = g.holds.get(n);
    const x = g.px + slipNow(g, n, h, g.now);
    const y = Y(g, wi(n.m));
    const col = COL[n.m % 12];
    const end = g.px + (endOf(g, g.notes.indexOf(n)) - g.pos) * g.sp;
    shortLines(c, g, n, x);
    if (end > x) {
      line(c, [[x, y], [end, y]], '#ffffff', g.r * 0.8, 0.5 + 0.3 * beat);
      line(c, [[x, y], [end, y]], col, g.r * 0.5);
    }
    dot(c, x, y, g.r * (2 + 0.25 * beat), HALO, 0.8);
    bird(c, g, n, x, y + Math.sin(g.now * 12) * 1.5, g.r, col, flap(g, 11));
  }
}

function flyAway(c, g, n, from, a) {
  const x = g.px + from * (1 - a) + a * a * g.W * 0.22;
  const y = Y(g, wi(n.m)) - a * (50 + a * 60);
  bird(c, g, n, x, y, g.r * (1 + 0.15 * Math.sin(a * 3.1)), COL[n.m % 12], flap(g, 14), 1 - a * a);
}

function drawHits(c, g) {
  g.flying = 0;
  for (const f of g.fx) {
    const a = (g.now - f.at) / FLY;
    if (f.k !== 'hit' || !f.n || a > 1) continue;
    coins(c, g.px, Y(g, wi(f.m)), g.r * 1.28, COL[f.m % 12], a, g.now);
    if (g.holds.has(f.n)) continue; // it leaves later
    flyAway(c, g, f.n, slip(g, f.n, f), a);
    g.flying++;
  }
  for (const [n, h] of g.holds) {
    const a = h.off === undefined ? 2 : (g.now - h.off) / FLY;
    if (a > 1) continue;
    flyAway(c, g, n, slipNow(g, n, h, h.off), Math.max(0, a));
    g.flying++;
  }
}

// The end of the song: seven birds dance on the lines.
function drawParty(c, g) {
  const w = (g.W - g.px) / 7;
  [60, 62, 64, 65, 67, 69, 71].forEach((m, i) => {
    const n = { m, d: g.beat * [1, 0.5, 2, 1, 0.5, 1, 2][i] };
    bird(c, g, n, g.px + w * (i + 0.5), Y(g, [37, 39, 41, 43, 45, 43, 41][i]) - Math.abs(Math.sin(g.now * 4 + i * 0.6)) * 12, Math.min(g.r, w * 0.29), COL[m % 12]);
  });
}

function draw(c, g) {
  const held = takeOff(g);
  g.heldNow = held.length;
  c.imageSmoothingEnabled = false;
  c.drawImage(g.pic, 0, 0, g.W, g.ky);
  c.imageSmoothingEnabled = true;
  if (!g.lite) moveJungle(c, g.W, g.ky, g.now);
  drawLines(c, g);
  const [a, b] = [Y(g, 47), Y(g, hasBass(g) ? 23 : 35)];
  box(c, g.px - g.r * 1.5, a, g.r * 3, b - a, g.r * 1.5, HALO, 0.24 + 0.1 * Math.sin(g.now * 6));
  if (!g.over) drawNotes(c, g);
  else if (!held.length) drawParty(c, g);
  drawHeld(c, g, held);
  drawHits(c, g);
  offscreen(c, g, g.ky - 18, INK);
  keyboard(c, g, KEYS);
  countdown(c, g, g.px + (g.W - g.px) / 2, g.ky * 0.45, '#12352b');
}

export const pixelBirds = {
  back: '#6fd0d6', // behind the canvas, where the practice bar stands
  images: {}, // all drawn in code
  size,
  draw,
};
