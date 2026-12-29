// The island as painted in Google Flow. Two pictures of the same place: island.webp is dark, glow.webp has only the light.
import { clamp, dot, still } from '../paint.js';
import { LIGHTS, PICTURE } from './lights.js';

// Where the picture stands: all of the island is always in view, and the sky and the sea go on above and below it.
function place(W, H) {
  const s = Math.max(W / PICTURE.W, Math.min(W / 900, H / 440));
  return { s, x: clamp(W / 2 - 676 * s, W - PICTURE.W * s, 0), y: H < 300 ? H * 0.5 - 402 * s : H * 0.57 - 414 * s };
}

export function paintPicture(c, W, H, g) {
  const { island, sky } = g.images;
  const p = place(W, H);
  const w = PICTURE.W * p.s;
  const h = PICTURE.H * p.s;
  if (p.y > 0) c.drawImage(sky, 0, 0, 40, 2, p.x, 0, w, p.y + 2);
  if (p.y + h < H) c.drawImage(island, 0, PICTURE.H - 8, PICTURE.W, 8, p.x, p.y + h - 1, w, H - p.y - h + 2);
  c.drawImage(island, 0, 0, PICTURE.W, PICTURE.H, p.x, p.y, w, h);
  for (const l of LIGHTS) {
    const x = p.x + l.x * p.s;
    const y = p.y + l.y * p.s;
    if (x > 8 && x < W - 8 && y > 4 && y < H - 12) g.lights.push({ x, y, l });
  }
}

// Lights that are on are kept in one picture, so each of them is painted only once.
function keep(g, lit) {
  if (!g.lit || g.litN > lit) { // nothing yet, or the song started again
    g.lit = still(g, g.W, g.ky, () => {});
    g.litN = 0;
    g.fresh = null;
  }
  if (g.litN === lit) return;
  const p = place(g.W, g.ky);
  const q = g.lit.getContext('2d');
  for (; g.litN < lit; g.litN++) {
    for (const [x0, y0, x1, y1] of g.lights[g.litN].l.b) {
      const w = x1 - x0;
      const h = y1 - y0;
      q.drawImage(g.images.glow, x0, y0, w, h, p.x + x0 * p.s, p.y + y0 * p.s, w * p.s, h * p.s);
    }
  }
  g.fresh = { at: g.now, l: g.lights[lit - 1] };
}

export function lightPicture(c, g, lit) {
  keep(g, lit);
  c.drawImage(g.lit, 0, 0, g.W, g.ky);
  for (let i = 0; i < lit && !g.lite; i++) {
    const { x, y, l } = g.lights[i];
    const b = 0.7 + 0.3 * Math.sin(g.now * 2 + i * 1.7);
    if (l.k === 's') {
      dot(c, x, y, 4 * b, '#fff3c4', 0.28);
      dot(c, x, y, 1.5, '#fffbe6', b);
    } else {
      const big = l.k === 'l';
      dot(c, x, y, big ? 26 : 11, '#ffc861', (g.over ? 0.24 : 0.17) * b);
      dot(c, x, y, big ? 12 : 5, '#ffe9a8', 0.3 * b);
    }
  }
  const a = g.fresh ? (g.now - g.fresh.at) / 0.5 : 1;
  if (a < 1) dot(c, g.fresh.l.x, g.fresh.l.y, 6 + 26 * a, '#ffd878', 0.4 * (1 - a));
  if (!g.over) { g.overAt = 0; return; }
  // The end: also the parts that belong to no light, such as the shine on the water.
  g.overAt = g.overAt || g.now;
  const p = place(g.W, g.ky);
  c.globalAlpha = clamp((g.now - g.overAt) * 1.2, 0, 1);
  c.drawImage(g.images.glow, 0, 0, PICTURE.W, PICTURE.H, p.x, p.y, PICTURE.W * p.s, PICTURE.H * p.s);
  c.globalAlpha = 1;
}
