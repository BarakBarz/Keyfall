// The night sky, and the strip of paper that the five lines are written on.
import { box, dot } from '../paint.js';

export function paintSky(c, W, H, top, bottom) {
  const fill = c.createLinearGradient(0, 0, 0, H);
  fill.addColorStop(0, '#1b2350');
  fill.addColorStop(1, '#4a4d8f');
  c.fillStyle = fill;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) dot(c, (i * 97) % W, (i * 53) % H, i % 9 ? 1 : 1.8, '#ffffff', 0.55);
  dot(c, W * 0.86, Math.max(20, top * 0.5), Math.min(22, top * 0.32), '#fdf1c4');
  box(c, -30, top, W + 60, bottom - top, 24, '#f3ecdd');
}

// A few stars that blink. Left out on a slow phone.
export function twinkle(c, W, top, now) {
  for (let i = 0; i < 8; i++) {
    const a = 0.5 + 0.5 * Math.sin(now * 2 + i * 2.4);
    if (top > 16) dot(c, (i * 131 + 40) % W, 6 + ((i * 29) % (top - 12)), 1 + a, '#ffffff', a);
  }
}
