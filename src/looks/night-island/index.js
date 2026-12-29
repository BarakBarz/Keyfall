// An island at night. Every note that is played sends a spark to it, and one more light goes on.
import { keyWindow, keysAt, wanted } from '../keys.js';
import { COL, DARK, box, clamp, countdown, diamond, dot, keyboard, lerp, line, nameOf, offscreen, still, text } from '../paint.js';
import { paintPicture, lightPicture } from './picture.js';
import { paintDrawn, lightDrawn } from './drawn.js';

const MIN_KEY = 38; // narrower than this, and the keys slide instead
const FLY = 0.6; // seconds a spark takes to reach its light
const FADE = 0.35; // seconds for a tail to go away when the finger leaves early
const AT = 'looks/night-island/';

const KEYS = { gap: '#0f1235', white: '#fdf8ec', edge: '#c9bfa8', black: '#2a2358' };

// Sets the places. Called on every frame, so the still picture is painted again only when something changed.
function size(g, W, H) {
  g.kh = clamp(H * 0.27, 84, 190);
  g.ky = H - g.kh;
  g.count = keyWindow(g, W, MIN_KEY);
  g.keys = keysAt(g, W, g.count, g.ky, g.kh);
  const id = [W, H, g.dpr, g.art].join();
  if (g.stillId === id) return;
  g.stillId = id;
  g.lights = [];
  g.litN = 0;
  g.lit = null;
  g.fresh = null;
  g.pic = still(g, W, g.ky, (c) => (g.art ? paintPicture : paintDrawn)(c, W, g.ky, g));
}

const target = (g, i) => g.lights[clamp(Math.floor((i / g.all) * g.lights.length), 0, g.lights.length - 1)];

function drawNotes(c, g) {
  const px = g.ky / 3; // three seconds from the top to the keys
  for (let i = g.notes.length - 1; i >= 0; i--) {
    const n = g.notes[i];
    if (n.h > 0 && !(n.ctx && n.t > g.pos)) continue;
    const y = g.ky - (n.t - g.pos) * px;
    const k = g.keys.find((q) => q.m === n.m);
    if (y < -4 || !k) continue;
    const r = Math.max(6, Math.min(k.w * (k.b ? 0.56 : 0.45), 21, (g.room[i] * px - 3) / 2));
    const x = k.x + k.w / 2;
    const cy = (n.h < 0 ? y : Math.min(y, g.ky + r)) - r; // waits on the line, and a missed one goes on down
    const long = g.long[i] ? Math.max(r * 2 + 4, Math.min(n.d, g.next[i]) * px - 6) : r;
    if (cy - long > g.ky) continue;
    const col = n.h ? '#7f78a8' : COL[n.m % 12]; // missed, or the notes that lead into a practised part
    if (g.long[i]) box(c, x - r * 0.55, cy - long + r, r * 1.1, long - r, r * 0.55, col, 0.5);
    dot(c, x, cy, r * 1.5, col, 0.16);
    if (k.b) diamond(c, x, cy, r, col, '#fff');
    else {
      dot(c, x, cy, r, col);
      dot(c, x - r * 0.3, cy - r * 0.38, r * 0.24, '#fff', 0.6);
    }
    if (r >= 11 && g.labels) text(c, nameOf(n.m), x, cy + 1, r * (k.b ? 0.7 : 0.92), DARK);
  }
}

// The tail of a long note after its hit: it runs into the key while the finger holds, and is gone when it is time to let go.
function drawHolds(c, g) {
  const px = g.ky / 3;
  g.heldNow = 0;
  for (const [n, h] of g.holds) {
    const i = g.notes.indexOf(n);
    const k = g.keys.find((q) => q.m === n.m);
    const top = (n.t + Math.min(n.d, g.next[i]) - g.pos) * px - 6;
    const fade = h.up === null ? 1 : 1 - (g.now - h.up) / FADE;
    if (!k || top <= 0 || fade <= 0) continue;
    const r = Math.max(6, Math.min(k.w * (k.b ? 0.56 : 0.45), 21));
    const x = k.x + k.w / 2;
    const col = COL[n.m % 12];
    if (h.up !== null) {
      box(c, x - r * 0.55, g.ky - top, r * 1.1, top, r * 0.55, col, 0.5 * fade);
      continue;
    }
    g.heldNow++;
    const beat = 0.5 + 0.5 * Math.sin(g.now * 9);
    box(c, x - r, g.ky - top - r * 0.4, r * 2, top + r * 0.4, r, col, 0.22 + 0.1 * beat);
    box(c, x - r * 0.55, g.ky - top, r * 1.1, top, r * 0.55, col);
    box(c, x - r * 0.18, g.ky - top + r * 0.4, r * 0.36, top - r * 0.4, r * 0.18, '#fff', 0.55 + 0.25 * beat);
    dot(c, x, g.ky, r * (1.5 + 0.25 * beat), '#fff0b8', 0.6);
  }
}

function drawSparks(c, g) {
  for (const f of g.fx) {
    const a = (g.now - f.at) / FLY;
    const k = f.k === 'hit' && a <= 1 && g.keys.find((q) => q.m === f.m);
    const l = target(g, f.i);
    if (!k || !l) continue;
    const x0 = k.x + k.w / 2;
    const e = a * a * (3 - 2 * a);
    dot(c, x0, g.ky, 10 + 30 * a, COL[f.m % 12], 0.5 * (1 - a));
    for (let j = 0; j < (g.lite ? 1 : 4); j++) {
      const q = clamp(e - j * 0.05, 0, 1);
      dot(c, lerp(x0, l.x, q) + Math.sin(q * 3.1) * 18, lerp(g.ky, l.y, q), 5 - j, '#fff0b8', 0.9 - j * 0.2);
    }
  }
}

function draw(c, g) {
  c.drawImage(g.pic, 0, 0, g.W, g.ky);
  const flying = g.fx.filter((f) => f.k === 'hit' && g.now - f.at < FLY).length;
  const N = g.lights.length;
  const lit = g.over ? N : clamp(Math.floor(((g.done - flying) / g.all) * N), 0, N);
  (g.art ? lightPicture : lightDrawn)(c, g, lit);
  g.shown = lit;

  const want = new Set(wanted(g).map((n) => n.m));
  for (const k of g.keys) {
    if (!k.b) line(c, [[k.x, 0], [k.x, g.ky]], '#c9c0ff', 1, 0.1);
    if (want.has(k.m)) box(c, k.x, 0, k.w, g.ky, 0, COL[k.m % 12], 0.2);
  }
  if (!g.over) drawNotes(c, g);
  drawHolds(c, g); // also after the last note was hit
  line(c, [[0, g.ky - 1], [g.W, g.ky - 1]], '#ffe9b0', 2, 0.8);
  keyboard(c, g, KEYS);
  drawSparks(c, g);
  offscreen(c, g, g.ky - 22, '#ffe9b0');
  countdown(c, g, g.W / 2, g.ky * 0.3, '#fff');
}

export const nightIsland = {
  back: '#12133f', // behind the canvas, where the practice bar stands
  images: { island: AT + 'island.webp', glow: AT + 'glow.webp', sky: AT + 'island-sky.webp' },
  size,
  draw,
};
