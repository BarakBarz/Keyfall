// The jungle behind the lines, on a grid of square cells: painted once for each size. Only the waterfall and the fireflies move.
const PX = 3; // the size of a cell
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// Light sky at the top and thick mist in the middle, so the dark lines are easy to see.
const SKY = ['#6fd0d6', '#8bdcd6', '#abe6d4', '#c9efd6', '#dff5da', '#ecf8dd'];
const NEAR = ['#7fd04f', '#3f9f46', '#227043', '#154a3b'];
const MID = ['#8fd69a', '#69bd90', '#4fa488', '#429181'];
const FAR = ['#bfe9cb', '#aee0c8', '#9fd6c3', '#97cfc0'];

export const hillOf = (H) => Math.min(46, H * 0.14);
const rnd = (v) => { const z = Math.sin(v * 12.9898 + 4.1) * 43758.5453; return z - Math.floor(z); };
const cell = (c, x, y, w, h, col) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
};

function sky(c, w, h) {
  for (let y = 0; y < h; y++) {
    const t = Math.min(SKY.length - 1.001, (y / h) * SKY.length * 1.25);
    const i = Math.floor(t);
    cell(c, 0, y, w, 1, SKY[i]);
    c.fillStyle = SKY[i + 1];
    for (let x = 0; x < w; x++) if ((t - i) * 16 > BAYER[(y & 3) * 4 + (x & 3)] + 0.5) c.fillRect(x, y, 1, 1);
  }
}

// A round clump of leaves: dark below, light on top.
function clump(c, x, y, r, p) {
  for (let j = -r; j <= r; j++) {
    for (let i = -r; i <= r; i++) {
      if (i * i + j * j > r * r + r * 0.6) continue;
      const v = (-i * 0.5 - j * 0.95) / r + ((i + j) & 1 ? 0.13 : -0.13) + (rnd(i * 7 + j * 31 + x) > 0.82 ? 0.3 : 0);
      c.fillStyle = v > 0.62 ? p[0] : v > -0.05 ? p[1] : v > -0.7 ? p[2] : p[3];
      c.fillRect(Math.round(x) + i, Math.round(y) + j, 1, 1);
    }
  }
}

function wood(c, w, y, amp, r, p, seed) {
  const n = Math.ceil(w / (r * 1.05)) + 2;
  for (let k = 0; k < 2; k++) {
    for (let i = 0; i < n; i++) {
      const a = rnd(i + seed + k * 50);
      clump(c, (i - 0.5 + k * 0.5) * r * 1.05, y + k * r * 0.8 - a * amp, Math.round(r * (0.75 + 0.5 * rnd(i * 3 + seed))), p);
    }
  }
}

function frond(c, x, y, dx, len, p) {
  let v = -0.55;
  for (let i = 0; i < len; i++) {
    const X = x + i * dx;
    const Y = y + i * v * 0.55;
    v += 1.9 / len;
    cell(c, X, Y, 1, 2, p[2]);
    const l = Math.round(2 + Math.sin((i / len) * 3.1) * len * 0.3);
    if (i % 2 === 0) for (let j = 1; j < l; j++) cell(c, X + Math.floor(j * 0.45) * dx, Y + j + 1, 1, 1, j < l * 0.4 ? p[1] : p[i % 4 ? 2 : 3]);
    else cell(c, X, Y - 1, 1, 1, p[0]);
  }
}

// A stepped temple, pale from the mist.
function ruin(c, x, y, s) {
  const [A, B, D, n] = ['#c9d3ae', '#a9bd9f', '#86a392', 5];
  for (let i = 0; i < n; i++) {
    const w = (n - i) * s * 2 + s;
    const Y = y - (i + 1) * s;
    cell(c, x - w / 2, Y, w, s, B);
    cell(c, x - w / 2, Y, w, 1, A);
    cell(c, x + w / 2 - s, Y + 1, s, s - 1, D);
    for (let k = 0; k < w; k += 5) if (rnd(k + i * 9) > 0.4) cell(c, x - w / 2 + k + (i & 1) * 2, Y + 2, 1, s - 3, D);
  }
  const t = y - n * s;
  cell(c, x - s, t - s * 1.6, s * 2, s * 1.6, B);
  cell(c, x - s * 1.3, t - s * 2, s * 2.6, 2, A);
  cell(c, x - 1.5, t - s * 1.1, 3, s * 1.1, '#5d8379');
  cell(c, x - s * 0.6, t - s * 2 - 2, s * 1.2, 2, B);
  cell(c, x - 2, t, 5, n * s, A);
  for (let k = 1; k < n * s; k += 2) cell(c, x - 2, t + k, 5, 1, B);
  for (let k = 0; k < 9; k++) {
    const a = (rnd(k + 3) - 0.5) * s * 8;
    cell(c, x + a, y - Math.max(0, (n - Math.abs(a) / s) * s) * rnd(k + 9), 2, 3 + rnd(k) * 4, '#7fbf83');
  }
}

// Where the waterfall is, in cells.
function falls(W, H) {
  const w = Math.ceil(W / PX);
  const h = Math.ceil(H / PX);
  const wide = W > H;
  return { w, h, wide, x: Math.round(w * (wide ? 0.86 : 0.8)), y: Math.round(h * (wide ? 0.42 : 0.66)), size: Math.round(Math.max(9, Math.min(18, w * 0.075))) };
}

function waterfall(c, f, base) {
  const { x, y, h, size } = f;
  for (let j = y; j < h; j++) { // the cliff
    const o = Math.round(rnd(Math.floor(j / 4) + 2) * 3);
    cell(c, x - size / 2 - 6 - o, j, size + 12 + o * 2, 1, j % 5 ? '#7fae9a' : '#6d9c8d');
    cell(c, x - size / 2 - 6 - o, j, 2, 1, '#a3cbae');
  }
  cell(c, x - size / 2, y, size, h - y, '#bfeef0');
  cell(c, x - size / 2, y, 2, h - y, '#8fd3e0');
  cell(c, x + size / 2 - 2, y, 2, h - y, '#8fd3e0');
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) clump(c, x + s * (size / 2 + 3 + k * 3), y + k * 3, 4, MID);
  wood(c, f.w, base + 1, 4, f.wide ? 5 : 7, MID, 11);
  for (let i = -12; i <= 12; i++) for (let j = 0; j < 5; j++) if (rnd(i * 3 + j) > 0.35) cell(c, x + i, base - 1 + j, 1, 1, j < 2 ? '#f2fffb' : '#cdf3ef');
}

function flowers(c, w, h) {
  for (const [f, k, col] of [[0.12, 0, '#ff6f8f'], [0.5, 1, '#ffd34e'], [0.7, 0, '#ff6f8f'], [0.9, 1, '#ffd34e']]) {
    const x = Math.round(w * f);
    const y = h - 3 - k * 2;
    for (const [a, b] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) cell(c, x + a, y + b, 1, 1, col);
    cell(c, x, y, 1, 1, '#fff6c4');
  }
}

// Leaves that hang from above, mostly in the corners.
function hanging(c, w, h, wide) {
  const top = wide ? 4 : 7;
  for (let i = 0; i < w / 5 + 2; i++) {
    const e = Math.abs((i * 5) / w - 0.5) * 2;
    clump(c, i * 5, -3 + e * e * top, Math.round(4 + e * 3), NEAR);
  }
  frond(c, -1, top * 0.8, 1, wide ? 14 : 24, NEAR);
  frond(c, w, top * 0.8, -1, wide ? 16 : 28, NEAR);
  for (const [f, l] of [[0.3, 0.05], [0.71, 0.07], [0.94, 0.16]]) {
    const x = Math.round(w * f);
    const n = Math.round(h * l) + 6;
    for (let y = 0; y < n; y++) {
      cell(c, x + ((y >> 2) & 1), y, 1, 1, '#227043');
      if (y % 4 === 1) cell(c, x + (y & 4 ? -1 : 2), y, 1, 2, '#5fb84a');
    }
  }
}

export function paintJungle(c, W, H) {
  const f = falls(W, H);
  const { w, h, wide } = f;
  const v = document.createElement('canvas');
  v.width = w;
  v.height = h;
  const q = v.getContext('2d');
  const low = Math.round(hillOf(H) / PX);
  const base = h - low;
  sky(q, w, h);
  const [sx, sy, sr] = [Math.round(w * 0.56), Math.round(h * (wide ? 0.2 : 0.13)), Math.round(Math.min(11, h * 0.12))];
  for (let j = -sr - 3; j <= sr + 3; j++) {
    for (let i = -sr - 3; i <= sr + 3; i++) {
      const d = Math.hypot(i, j);
      if (d < sr || (d < sr + 3 && (i + j) & 1)) cell(q, sx + i, sy + j, 1, 1, d < sr ? '#fff6c4' : '#f3f4c0');
    }
  }
  wood(q, w, base - (wide ? 14 : 26), 7, wide ? 6 : 9, FAR, 3);
  cell(q, 0, base - (wide ? 10 : 18), w, h, '#aee0c8');
  ruin(q, Math.round(w * (wide ? 0.46 : 0.42)), base + 1, wide ? 4 : 6);
  waterfall(q, f, base);
  wood(q, w, h - low * 0.25, 3, wide ? 5 : 7, NEAR, 23);
  for (const [k, d] of [[0.03, 1], [0.3, -1], [0.62, 1], [0.99, -1]]) frond(q, w * k, h - low * 0.55, d, Math.round(low * 0.95), NEAR);
  flowers(q, w, h);
  hanging(q, w, h, wide);
  c.imageSmoothingEnabled = false;
  c.drawImage(v, 0, 0, w * PX, h * PX);
}

export function moveJungle(c, W, H, now) {
  const { h, x, y, size } = falls(W, H);
  const end = h - Math.round(hillOf(H) / PX) - 1;
  const L = end - y;
  c.fillStyle = '#ffffff';
  for (let i = 0; i < 14; i++) {
    const X = Math.round(x - size / 2 + 2 + Math.floor(rnd(i) * (size - 4)));
    const Y = Math.floor((rnd(i + 40) * L + now * (26 + rnd(i + 9) * 16)) % L);
    const l = Math.min(3 + (i % 4), L - Y);
    if (l > 0) c.fillRect(X * PX, (y + Y) * PX, PX, l * PX);
  }
  c.fillStyle = '#e9fffb';
  for (let i = 0; i < 6; i++) c.fillRect((Math.round(x - size / 2) + i * 3) * PX, (end - (Math.floor(now * 6 + i * 2) % 4)) * PX, PX * 2, PX);
  for (let i = 0; i < 6; i++) { // fireflies
    if (Math.sin(now * 2.2 + i * 2) < -0.3) continue;
    const X = Math.round((rnd(i + 60) * W + Math.sin(now * 0.6 + i) * 26) / PX) * PX;
    const Y = Math.round((H * (0.72 + 0.24 * rnd(i + 70)) + Math.sin(now * 0.9 + i * 2) * 12) / PX) * PX;
    c.fillStyle = '#fff7a8';
    c.fillRect(X - PX, Y, PX * 3, PX);
    c.fillRect(X, Y - PX, PX, PX * 3);
    c.fillStyle = '#fff';
    c.fillRect(X, Y, PX, PX);
  }
}
