// One note as it is written in a book, in the colour of its key: head, stem, flags, dot, sharp and name.
import { isB } from '../keys.js';
import { DARK, dot, line, nameOf, text } from '../paint.js';
import { INK, sharp } from '../pixel-birds/staff.js';

const OPEN = '#fffdf4';

function oval(c, x, y, rx, ry, fill, al) {
  c.globalAlpha = al;
  c.fillStyle = fill;
  c.beginPath();
  c.ellipse(x, y, rx, ry, -0.28, 0, 7);
  c.fill();
  c.globalAlpha = 1;
}

function flag(c, x, top, k, r, al) {
  c.globalAlpha = al;
  c.fillStyle = INK;
  c.beginPath();
  c.moveTo(x, top);
  c.bezierCurveTo(x + r * 0.2, top + k * r * 0.7, x + r * 1.25, top + k * r * 0.8, x + r * 0.85, top + k * r * 2);
  c.bezierCurveTo(x + r * 0.95, top + k * r * 1.2, x + r * 0.4, top + k * r * 1.05, x, top + k * r * 0.8);
  c.closePath();
  c.fill();
  c.globalAlpha = 1;
}

// x, y: the column of the chord and the line of this note. s: its shape (see song.js). at: { up, side, acc } from layout.js.
export function written(c, g, m, x, y, r, col, s, at, al = 1) {
  const k = at.up ? 1 : -1;
  const hx = x + at.side * r * 2.24;
  const stem = !(s.open && s.whole);
  if (stem) {
    const sx = x + k * r * 1.12;
    const top = y - k * g.dy * 5.2;
    line(c, [[sx, y - k * r * 0.25], [sx, top]], INK, Math.max(2, r * 0.22), al);
    for (let i = 0; i < s.flags; i++) flag(c, sx, top + k * i * r * 0.75, k, r, al);
  }
  oval(c, hx, y, r * 1.32, r * 1.08, INK, al);
  oval(c, hx, y, r * 1.2, r * 0.96, col, al);
  if (s.open) oval(c, hx, y, r * 0.92, r * 0.68, OPEN, al);
  if (s.dotted) dot(c, hx + r * 1.75, y - g.dy * 0.5, r * 0.24, INK, al);
  if (g.labels && r >= 10.5) text(c, nameOf(m).replace('#', ''), hx, y + 1, r * (s.open ? 0.72 : 0.84), DARK, al);
  if (isB(m)) sharp(c, x - r * (1.95 + at.acc * 0.9) - (at.side < 0 ? r * 2.24 : 0), y, r * 0.95, al);
}
