// The lines the birds sit on: ropes of vine, the clefs, and the sign of a black key.
import { dot, line } from '../paint.js';

export const INK = '#174034';
const BASS = 34; // lower than this place (see wi in keys.js), and the song needs the lower five lines too

export const hasBass = (g) => g.lo < BASS;
export const linesOf = (g) => [37, 39, 41, 43, 45, ...(hasBass(g) ? [25, 27, 29, 31, 33] : [])];

// The short lines of a note above or below the five.
export function extraLines(g, s) {
  const out = [];
  for (let l = 35; l >= s && (!hasBass(g) || s === 35); l -= 2) out.push(l);
  if (hasBass(g)) for (let l = 23; l >= s; l -= 2) out.push(l); // under the lower five
  for (let l = 47; l <= s; l += 2) out.push(l);
  return out;
}

// One vine at height y. swing(x): how far it is from its place there, or null at rest.
export function vine(c, y, W, i, swing) {
  const at = (x) => Math.round(y + (swing ? swing(x) : 0));
  c.fillStyle = INK;
  if (swing) for (let x = 0; x < W; x += 12) c.fillRect(x, at(x) - 1, 12, 3);
  else c.fillRect(0, at(0) - 1, W, 3);
  c.fillStyle = '#4f9d45';
  for (let x = 3; x < W; x += 12) c.fillRect(x, at(x) - 1, 6, 1);
  for (let x = 70 + i * 37; x < W; x += 210) { // a leaf here and there
    const down = !(i & 1);
    c.fillStyle = INK;
    c.fillRect(x, at(x) + (down ? 2 : -6), 6, 5);
    c.fillStyle = '#6cc04e';
    c.fillRect(x + 1, at(x) + (down ? 2 : -5), 4, 3);
  }
}

function curve(c, p, w, col) {
  c.strokeStyle = col;
  c.lineWidth = w;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(...p[0]);
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i];
    const [b, d] = [p[i], p[i + 1]];
    const e = p[i + 2] || d;
    c.bezierCurveTo(b[0] + (d[0] - a[0]) / 6, b[1] + (d[1] - a[1]) / 6, d[0] - (e[0] - b[0]) / 6, d[1] - (e[1] - b[1]) / 6, ...d);
  }
  c.stroke();
}

const TREBLE = [[0.3, -0.5], [-0.35, -0.35], [-0.42, 0.25], [0.15, 0.62], [0.85, 0.3], [0.9, -0.45], [0.25, -1], [-0.65, -0.8], [-1.1, 0], [-0.85, 1], [-0.2, 1.8], [0.4, 2.6],
  [0.6, 3.5], [0.35, 4.25], [0.02, 3.9], [-0.12, 3], [0.05, 1.6], [0.3, -0.4], [0.48, -1.7], [0.35, -2.45], [-0.15, -2.65], [-0.5, -2.35]];
const LOW = [[-0.7, 0], [-0.55, 0.6], [0.05, 0.85], [0.6, 0.45], [0.65, -0.3], [0.2, -1.2], [-0.7, -2]];

// Y: the height of a place on the lines. dy: from one place to the next.
export function clefs(c, g, Y, dy) {
  const u = dy * 2;
  const x = u * 1.3 + 4;
  const at = (l, pts) => pts.map(([a, b]) => [x + a * u, Y(l) - b * u]);
  curve(c, at(39, TREBLE), u * 0.2, INK);
  dot(c, x - 0.42 * u, Y(39) + 2.2 * u, u * 0.24, INK);
  if (!hasBass(g)) return;
  curve(c, at(31, LOW), u * 0.2, INK);
  dot(c, x - 0.6 * u, Y(31), u * 0.24, INK);
  for (const q of [-0.45, 0.45]) dot(c, x + 1.05 * u, Y(31) + q * u, u * 0.13, INK);
}

export function sharp(c, x, y, r, al) {
  const [a, b] = [r * 0.5, r * 0.8];
  for (const q of [-0.22, 0.22]) line(c, [[x + q * r, y - b - q * r * 0.4], [x + q * r, y + b - q * r * 0.4]], INK, Math.max(1.6, r * 0.12), al);
  for (const q of [-0.3, 0.3]) line(c, [[x - a, y + q * r + r * 0.13], [x + a, y + q * r - r * 0.13]], INK, Math.max(2.2, r * 0.2), al);
}
