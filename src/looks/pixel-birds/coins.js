// Coins and stars that jump out when a note is played.
import { OUT } from './parrot.js';

// a goes from 0 to 1. R: the size of the bird.
export function coins(c, x, y, R, col, a, now) {
  const s = Math.max(2, Math.round(R / 6));
  const sq = (X, Y, w, h, k) => {
    c.fillStyle = k;
    c.fillRect((Math.round((x + X) / s) - (w >> 1)) * s, (Math.round((y + Y) / s) - (h >> 1)) * s, w * s, h * s);
  };
  c.globalAlpha = a < 0.7 ? 1 : (1 - a) / 0.3;
  if (a < 0.4) {
    const d = R * (1 + a * 5);
    const w = a < 0.2 ? 3 : 2;
    for (let i = 0; i < 12; i++) sq(Math.cos(i * 0.5236) * d, Math.sin(i * 0.5236) * d, w, w, i & 1 ? '#ffffff' : col);
  }
  for (let i = 0; i < 4; i++) {
    const X = (i - 1.5) * R * (1 + a * 2.4);
    const Y = -R * (6 + (i % 2) * 3) * a + R * 9 * a * a - R;
    const w = [5, 3, 1, 3][Math.floor(now * 14 + i) % 4];
    sq(X, Y, w + 2, 7, OUT);
    sq(X, Y, w, 5, '#ffc933');
    if (w > 1) sq(X, Y, 1, 3, '#fff3b0');
  }
  for (let i = 0; i < 5; i++) {
    const t = i * 1.2566 - 0.9;
    const d = R * (1.4 + 3.4 * a);
    const X = Math.cos(t) * d;
    const Y = Math.sin(t) * d;
    const k = a < 0.55 ? 5 : 3;
    sq(X, Y, k, 1, '#fff');
    sq(X, Y, 1, k, '#fff');
    if (k > 3) sq(X, Y, 3, 3, col);
    sq(X, Y, 1, 1, '#fff');
  }
  c.globalAlpha = 1;
}
