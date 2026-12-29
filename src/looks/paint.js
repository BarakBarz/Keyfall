// Drawing helpers for the looks. c is a canvas context, al is how solid the colour is (1 = full).
import { wi, wanted } from './keys.js';

const HEB = ['דו', 'דו#', 'רה', 'רה#', 'מי', 'פה', 'פה#', 'סול', 'סול#', 'לה', 'לה#', 'סי'];
export const nameOf = (m) => HEB[m % 12];
export const COL = ['#ff7f78', '#ff7f78', '#ffa24f', '#ffa24f', '#f6cb35', '#62d884', '#62d884', '#6db0ff', '#6db0ff', '#ba9bff', '#ba9bff', '#ff8ec8'];
export const DARK = '#20143a';
const FONT = 'Rubik,"Segoe UI",system-ui,sans-serif';

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function trace(c, pts) {
  c.beginPath();
  pts.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])));
}

export function box(c, x, y, w, h, r, fill, al = 1) {
  if (w <= 0 || h <= 0) return;
  c.globalAlpha = al;
  c.fillStyle = fill;
  c.beginPath();
  if (c.roundRect) c.roundRect(x, y, w, h, Array.isArray(r) ? r : Math.max(0, Math.min(r, w / 2, h / 2)));
  else c.rect(x, y, w, h); // an old browser: square corners
  c.fill();
  c.globalAlpha = 1;
}

export function dot(c, x, y, r, fill, al = 1) {
  c.globalAlpha = al;
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, Math.max(0, r), 0, 7);
  c.fill();
  c.globalAlpha = 1;
}

export function line(c, pts, col, w, al = 1) {
  c.globalAlpha = al;
  c.strokeStyle = col;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  trace(c, pts);
  c.stroke();
  c.globalAlpha = 1;
}

export function poly(c, pts, fill, al = 1) {
  c.globalAlpha = al;
  c.fillStyle = fill;
  trace(c, pts);
  c.closePath();
  c.fill();
  c.globalAlpha = 1;
}

export function text(c, s, x, y, size, col, al = 1) {
  c.globalAlpha = al;
  c.fillStyle = col;
  c.font = `800 ${Math.round(size)}px ${FONT}`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(s, x, y);
  c.globalAlpha = 1;
}

// A black key's note: a diamond, because it has the colour of the white key beside it.
export function diamond(c, x, y, r, fill, edge) {
  const at = (q) => [[x, y - q], [x + q, y], [x, y + q], [x - q, y]];
  poly(c, at(r * 1.25), edge);
  poly(c, at(r), fill);
}

// A picture painted once for each size and then only copied. This is what keeps a weak phone fast.
export function still(g, W, H, paint) {
  const v = document.createElement('canvas');
  v.width = Math.max(1, Math.round(W * g.dpr));
  v.height = Math.max(1, Math.round(H * g.dpr));
  const c = v.getContext('2d');
  c.scale(g.dpr, g.dpr);
  paint(c);
  return v;
}

export function countdown(c, g, x, y, col) {
  if (g.pos < 0 && g.playing) text(c, String(Math.ceil(-g.pos)), x, y, 64, col);
}

// A small sign at the edge while the next note is on a key that has not slid in yet.
export function offscreen(c, g, y, col) {
  for (const n of wanted(g)) {
    const k = g.keys.find((q) => q.m === n.m);
    const left = k ? k.x < -k.w / 2 : wi(n.m) < g.win;
    if (k && !left && k.x + k.w / 2 <= g.W) continue;
    const x = left ? 14 : g.W - 14;
    const s = left ? -1 : 1;
    poly(c, [[x + 8 * s, y], [x - 7 * s, y - 11], [x - 7 * s, y + 11]], col);
  }
}

// How far a key that was pressed by mistake is from its place right now.
function wobble(g, m) {
  const f = g.fx.find((x) => x.k === 'wrong' && x.m === m && g.now - x.at < 0.45);
  return f ? Math.sin((g.now - f.at) * 42) * 4 : 0;
}

// The keyboard. p: its colours { gap, white, edge, black }.
export function keyboard(c, g, p) {
  const want = new Set(wanted(g).map((n) => n.m));
  const beat = 0.5 + 0.5 * Math.sin(g.now * 7);
  const low = [0, 0, 9, 9];
  c.fillStyle = p.gap;
  c.fillRect(0, g.ky, g.W, g.kh);
  for (const k of g.keys) {
    if (k.b) continue;
    const x = k.x + 1 + wobble(g, k.m);
    const w = k.w - 2;
    const on = g.pressed.has(k.m);
    const y = k.y + (on ? 3 : 0);
    box(c, x, k.y, w, k.h - (on ? 2 : 6), low, p.edge);
    box(c, x, y, w, k.h - 9, low, p.white);
    if (want.has(k.m)) box(c, x, y, w, k.h - 9, low, COL[k.m % 12], 0.75 + 0.25 * beat);
    if (on) box(c, x, y, w, k.h - 9, low, COL[k.m % 12], 0.9);
    box(c, x, k.y, w, 5, 0, COL[k.m % 12]);
    if (k.w > 17 && (g.labels || k.m % 12 === 0)) text(c, nameOf(k.m), x + w / 2, k.y + k.h - 27, Math.min(17, k.w * 0.42), DARK);
    if (g.hi - g.lo > 9) { // dots that tell the octaves apart
      const o = Math.floor(k.m / 12) - Math.floor(g.lo / 7) + 1;
      for (let i = 0; i < o; i++) dot(c, x + w / 2 + (i - (o - 1) / 2) * 6, k.y + k.h - 13, 1.8, DARK);
    }
  }
  for (const k of g.keys) {
    if (!k.b) continue;
    const x = k.x + wobble(g, k.m);
    const on = g.pressed.has(k.m);
    const lit = want.has(k.m) || on;
    box(c, x - 1.5, k.y, k.w + 3, k.h + 2, [0, 0, 8, 8], p.gap);
    box(c, x, k.y, k.w, k.h - (on ? 0 : 3), [0, 0, 7, 7], lit ? COL[k.m % 12] : p.black);
    if (!lit) continue;
    diamond(c, x + k.w / 2, k.y + k.h - 20, Math.min(9, k.w * 0.3), '#fff', DARK);
    if (k.w > 24 && g.labels) text(c, nameOf(k.m), x + k.w / 2, k.y + k.h - 40, 12, DARK);
  }
}
