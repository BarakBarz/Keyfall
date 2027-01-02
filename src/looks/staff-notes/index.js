// Real notes on five lines, on a strip of paper in a night sky. They come from the right to the line where they are played.
// A note that is played jumps off. A long note glows in its place while it lasts.
import { keyWindow, keysAt, wanted, wi } from '../keys.js';
import { box, clamp, countdown, dot, keyboard, line, nameOf, offscreen, still, text, COL, DARK } from '../paint.js';
import { INK, clefs, extraLines, hasBass, linesOf } from '../pixel-birds/staff.js';
import { beatOf, endOf, shape, slip, slipNow, takeOff } from '../pixel-birds/song.js';
import { ROOM, arrange } from './layout.js';
import { paintSky, twinkle } from './sky.js';
import { written } from './written.js';

const MIN_KEY = 38;
const FLY = 0.8; // seconds until a note that was played is gone
const TOP = 34;
const SMALLEST = 10.5; // a smaller head is hard to see. A very fast pair with a sharp may then touch
const GREY = '#a9b4bd';
const HALO = '#ffd84d';
const KEYS = { gap: '#1b2233', white: '#fffbea', edge: '#b9b58f', black: '#2b2f66' };
const PARTY = [[60, 37, 1], [62, 39, 0.5], [64, 41, 2], [65, 43, 1], [67, 45, 0.5], [69, 43, 1], [71, 41, 2]];

const Y = (g, place) => g.y0 - (place - g.y0i) * g.dy;

// Called on every frame, so the slow parts run only when something changed.
function size(g, W, H) {
  const low = hasBass(g);
  if (g.staffOf !== g.notes) {
    g.staffOf = g.notes;
    g.beat = beatOf(g.notes);
    g.plan = arrange(g.notes, low);
  }
  g.kh = clamp(H * 0.27, 84, 190);
  g.ky = H - g.kh;
  g.count = keyWindow(g, W, MIN_KEY);
  g.keys = keysAt(g, W, g.count, g.ky, g.kh);

  const lo = Math.min(low ? 24 : 34, g.lo - 1); // the lower five lines count also when no note is on them
  const hi = Math.max(46, g.hi + 1);
  g.dy = Math.min(17, (g.ky - TOP - 24) / (hi - lo));
  g.y0 = (g.ky + (hi - lo) * g.dy) / 2;
  g.y0i = lo;
  const r = clamp(g.dy * 1.15, 8, 17);
  g.px = Math.max(W * 0.2, g.dy * 5 + r * 2 + 10);
  // Notes that follow fast run faster, so that there is room between them. Then, if needed, they get smaller.
  g.sp = clamp(r / g.plan.pace, (W - g.px) / 3.2, (W - g.px) / 1.4);
  g.r = clamp(g.plan.pace * g.sp, Math.min(SMALLEST, r), r);
  g.space = g.plan.pace * g.sp * ROOM;

  const dpr = Math.min(3, window.devicePixelRatio || 1);
  g.paperTop = Math.max(8, Y(g, Math.max(49, hi + 3)));
  const id = [W, H, dpr, lo, hi].join();
  if (g.stillId === id) return;
  g.stillId = id;
  g.pic = still({ dpr }, W, g.ky, (c) => {
    paintSky(c, W, g.ky, g.paperTop, Math.min(g.ky - 6, Y(g, lo - 2)));
    clefs(c, g, (l) => Y(g, l), g.dy);
  });
}

const shapeOf = (g, n) => {
  if (g.guess) return { open: false, flags: 0, dotted: false }; // the rhythm of an upload is not known
  const s = shape(n.d, g.beat);
  return { ...s, whole: n.d / 0.92 / g.beat >= 3.5 };
};

// One note of the song, by its number: where it stands in its chord comes from the plan.
function draw1(c, g, i, x, y, col, al = 1, r = g.r) {
  const n = g.notes[i];
  const at = { up: g.plan.up[i], side: g.plan.side[i], acc: g.plan.acc[i] };
  written(c, g, n.m, x, y, r, col, shapeOf(g, n), at, al);
}

const headX = (g, i, x) => x + g.plan.side[i] * g.r * 2.24;

function shortLines(c, g, n, x) {
  for (const l of extraLines(g, wi(n.m))) line(c, [[x - g.r * 1.8, Y(g, l)], [x + g.r * 1.8, Y(g, l)]], INK, 2);
}

// The lines are strings: a hit makes them swing.
function drawLines(c, g) {
  const last = g.fx.filter((f) => f.k === 'hit').pop();
  const amp = last ? Math.max(0, 1 - (g.now - last.at) / 0.7) * 4 : 0;
  const from = g.dy * 5;
  for (const l of linesOf(g)) {
    const near = amp < 0.2 ? 0 : amp * Math.max(0, 1 - Math.abs(l - wi(last.m)) / 5);
    if (!near) { line(c, [[0, Y(g, l)], [g.W, Y(g, l)]], INK, 2); continue; }
    const pts = [[0, Y(g, l)]];
    for (let x = from; x <= g.W + 12; x += 12) pts.push([x, Y(g, l) + near * Math.exp(-(((x - g.px) / 90) ** 2)) * Math.sin(g.now * 50 + x * 0.05)]);
    line(c, pts, INK, 2);
  }
}

function drawNotes(c, g) {
  const r = g.r;
  const first = new Set(wanted(g));
  for (let i = g.notes.length - 1; i >= 0; i--) {
    const n = g.notes[i];
    if (n.h > 0 && !(n.ctx && n.t > g.pos)) continue;
    const at = g.px + (n.t - g.pos) * g.sp;
    const x = g.learn && !n.h ? Math.max(at, g.px - r) : at;
    if (x > g.W + r * 4 || x < -r * 4) continue;
    const y = Y(g, wi(n.m));
    const hx = headX(g, i, x);
    const col = n.h ? GREY : COL[n.m % 12]; // missed, or the notes that lead into a practised part
    shortLines(c, g, n, hx);
    const end = at + (endOf(g, i) - n.t) * g.sp - r;
    if (g.long[i] && end - hx > r * 1.6) line(c, [[hx + r * 1.4, y], [end, y]], col, r * 0.55, 0.45);
    if (first.has(n)) dot(c, hx, y, r * 1.75 + Math.sin(g.now * 7) * 1.5, HALO, 0.55);
    draw1(c, g, i, x, y, col);
    // A head too small for its name: the name goes under it.
    if (g.labels && r < SMALLEST && (first.has(n) || g.space > 24)) text(c, nameOf(n.m).replace('#', ''), hx, y + r * 1.4 + 9, 13, DARK);
  }
}

function drawHeld(c, g, held) {
  const beat = 0.5 + 0.5 * Math.sin(g.now * 9);
  for (const n of held) {
    const i = g.notes.indexOf(n);
    const x = g.px + slipNow(g, n, g.holds.get(n), g.now);
    const hx = headX(g, i, x);
    const y = Y(g, wi(n.m));
    const col = COL[n.m % 12];
    const end = g.px + (endOf(g, i) - g.pos) * g.sp;
    shortLines(c, g, n, hx);
    if (end > hx) {
      line(c, [[hx, y], [end, y]], HALO, g.r * 0.9, 0.5 + 0.3 * beat);
      line(c, [[hx, y], [end, y]], col, g.r * 0.55);
    }
    dot(c, hx, y, g.r * (1.9 + 0.3 * beat), HALO, 0.6);
    draw1(c, g, i, x, y, col);
  }
}

function sparks(c, g, x, y, col, a) {
  for (let j = 0; j < 8; j++) {
    const t = j * 0.785 + 0.3;
    const d = g.r + a * 46;
    dot(c, x + Math.cos(t) * d, y + Math.sin(t) * d, 4.5 * (1 - a), j & 1 ? HALO : col, 1 - a);
  }
}

function jumpOff(c, g, n, from, a) {
  const i = g.notes.indexOf(n);
  if (i < 0) return;
  const y = Y(g, wi(n.m)) - Math.sin(a * 2.2) * 36;
  draw1(c, g, i, g.px + from * (1 - a) - a * 26, y, COL[n.m % 12], 1 - a * a, g.r * (1 + 0.25 * Math.sin(a * 3.1)));
}

function drawHits(c, g) {
  g.flying = 0;
  for (const f of g.fx) {
    const a = (g.now - f.at) / FLY;
    if (f.k !== 'hit' || !f.n || a > 1) continue;
    sparks(c, g, g.px, Y(g, wi(f.m)), COL[f.m % 12], a);
    if (g.holds.has(f.n)) continue; // it leaves later
    jumpOff(c, g, f.n, slip(g, f.n, f), a);
    g.flying++;
  }
  for (const [n, h] of g.holds) {
    const a = h.off === undefined ? 2 : (g.now - h.off) / FLY;
    if (a > 1) continue;
    jumpOff(c, g, n, slipNow(g, n, h, h.off), Math.max(0, a));
    g.flying++;
  }
}

// The end of the song: seven notes dance on the lines.
function drawParty(c, g) {
  const w = (g.W - g.px) / 7;
  PARTY.forEach(([m, place, beats], i) => {
    const y = Y(g, place) - Math.abs(Math.sin(g.now * 4 + i * 0.6)) * 12;
    written(c, g, m, g.px + w * (i + 0.5), y, Math.min(g.r, w * 0.3), COL[m % 12], shape(beats * g.beat, g.beat), { up: place < 41, side: 0, acc: 0 });
  });
}

function draw(c, g) {
  const held = takeOff(g);
  g.heldNow = held.length;
  c.drawImage(g.pic, 0, 0, g.W, g.ky);
  if (!g.lite) twinkle(c, g.W, g.paperTop, g.now);
  const [a, b] = [Y(g, 47), Y(g, hasBass(g) ? 23 : 35)];
  box(c, g.px - g.r * 1.5, a, g.r * 3, b - a, g.r * 1.5, HALO, 0.2 + 0.08 * Math.sin(g.now * 6));
  drawLines(c, g);
  if (!g.over) drawNotes(c, g);
  else if (!held.length) drawParty(c, g);
  if (g.over) box(c, 0, 0, g.W, g.ky, 0, '#1b2350', 0.45); // the result is written in white
  drawHeld(c, g, held);
  drawHits(c, g);
  offscreen(c, g, g.ky - 18, DARK);
  keyboard(c, g, KEYS);
  countdown(c, g, g.px + (g.W - g.px) / 2, g.ky * 0.45, INK);
}

export const staffNotes = {
  back: '#1b2350', // behind the canvas, where the practice bar stands
  images: {}, // all drawn in code
  size,
  draw,
};
