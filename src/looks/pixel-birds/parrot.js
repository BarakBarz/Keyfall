// The parrot shaped like a note: round body, a tail feather for the stem, feathers for the flags.
// Drawn once, one pixel for each cell, and then only copied with whole-number steps, so the cells stay square on every phone.
import { lerp } from '../paint.js';

export const OUT = '#1b2233'; // the outline
export const FRAMES = 4; // of the flapping wings
const BODY = 7; // cells from the middle of the body to its side
const BEAK = '#f79a2c';
const LIGHT = '#ffd257';
const DARKER = '#b85c1e';
const CREAM = '#fff8e2';

const hex = (s, i) => parseInt(s.slice(i, i + 2), 16);
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(lerp(hex(a, i), hex(b, i), t)).toString(16).padStart(2, '0')).join('');
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];

// The cells: [x, y, colour]. fly: null when it sits, or the frame of the wings.
export function cells(col, { open, flags, fly }) {
  const m = new Map();
  const key = (x, y) => x * 1000 + y;
  const put = (x, y, k) => m.set(key(x, y), [x, y, k]);
  const outline = (part, add) => {
    for (const [x, y] of [...part.values()]) for (const [a, b] of SIDES) if (!part.has(key(x + a, y + b))) add(x + a, y + b);
  };
  const up = fly !== null;
  const lite = mix(col, '#ffffff', 0.5);
  const pale = mix(col, '#ffffff', 0.32);
  const shade = mix(col, '#20143a', 0.22);
  const deep = mix(col, '#20143a', 0.42);

  // Five feathers with an outline of their own, so the wing stands out from the body.
  const wing = (ox, oy, angle, len, dir, tones) => {
    const w = new Map();
    const add = (x, y, k) => w.set(key(x, y), [x, y, k]);
    for (let f = 4; f >= 0; f--) {
      const a = angle + dir * f * 0.27;
      const L = len * (1 - f * 0.12);
      for (let i = 0; i <= L; i += 0.5) {
        const x = Math.round(ox + Math.cos(a) * i);
        const y = Math.round(oy + Math.sin(a) * i);
        const k = i > L - 3 ? tones[2] : i > L * 0.5 ? tones[1] : tones[0];
        add(x, y, k);
        add(x + 1, y, k);
        add(x, y + 1, k);
        if (i > L * 0.3 && i < L - 1) add(x + 1, y + 1, k);
      }
    }
    outline(w, (x, y) => put(x, y, OUT));
    for (const c of w.values()) put(...c);
  };

  if (up) wing(-1, -3, [-2.35, -2.75, 2.5, -2.95][fly], 11, fly === 2 ? -1 : 1, [deep, deep, shade]);
  else {
    for (const x of [-2, 2]) {
      put(x, 8, '#c8763a');
      put(x, 9, '#c8763a');
      put(x - 1, 9, '#e59a52');
      put(x + 1, 9, '#c8763a');
    }
  }

  // the stem
  for (let y = -23; y <= 2; y++) {
    for (let x = 5; x <= 7; x++) {
      if (y === -23 && x !== 6) continue;
      put(x, y, y < -20 ? (x === 7 ? col : lite) : x === 5 ? pale : x === 6 ? col : shade);
    }
  }
  for (let y = -18; y < -7; y += 4) put(7, y, deep);
  const flag = [[8, 9], [8, 10], [8, 12], [9, 13], [10, 14], [11, 14], [12, 14], [13, 14], [13, 14], [13, 13]];
  for (let k = 0; k < flags; k++) {
    flag.forEach(([a, b], j) => { for (let x = a; x <= b; x++) put(x, -22 + k * 7 + j, x === b ? shade : x === a ? pale : col); });
  }

  // crest, body and belly. A long note has a cream belly, like the empty head of a half note.
  for (const [y, xs] of [[-8, [-4, -3, -2, -1, 0, 1]], [-9, [-3, -2, -1, 0, 2]], [-10, [-2, -1, 1, 2]], [-11, [-1, 0]], [-12, [0]]]) {
    for (const x of xs) put(x, y, y < -9 ? lite : y < -8 ? pale : col);
  }
  for (let y = -BODY; y <= BODY; y++) {
    for (let x = -BODY; x <= BODY; x++) {
      if (x * x + y * y > 54) continue;
      const v = -x * 0.45 - y;
      put(x, y, v < -6.6 ? deep : v > 5.6 ? lite : v < -5 ? shade : col);
    }
  }
  for (let y = -5; y <= 7; y++) {
    for (let x = -6; x <= 6; x++) {
      const d = (x - 0.5) ** 2 * (open ? 1 : 0.95) + (y - (open ? 1 : 2)) ** 2;
      if (d <= (open ? 25 : 19)) put(x, y, open ? CREAM : pale);
    }
  }
  for (let y = -8; y <= -4; y++) put(4, y, y < -5 ? OUT : deep);

  // face, eye and the hooked beak
  for (const [y, a, b] of [[-6, -5, -3], [-5, -5, -2], [-4, -6, -2], [-3, -6, -3]]) for (let x = a; x <= b; x++) put(x, y, '#fffdf2');
  for (const [x, y] of [[-3, -5], [-4, -4], [-3, -4]]) put(x, y, OUT);
  put(-4, -5, '#ffffff');
  for (const [k, list] of [
    [LIGHT, [[-7, -3], [-8, -3], [-9, -2], [-8, -2]]],
    [BEAK, [[-7, -2], [-6, -2], [-6, -1], [-7, -1], [-8, -1], [-9, -1], [-10, -1], [-10, 0]]],
    [DARKER, [[-9, 0], [-10, 1], [-7, 0], [-6, 0]]],
  ]) for (const [x, y] of list) put(x, y, k);

  if (up) wing(2, -1, [-1.95, -0.75, 0.75, -0.2][fly], 15, 1, [shade, col, lite]);
  else {
    [[6, 7], [5, 7], [5, 7], [5, 6], [5, 6], [4, 5]].forEach(([a, b], j) => {
      for (let x = a; x <= b; x++) put(x, j, j === 1 ? '#fff0b0' : x === a ? shade : deep);
    });
  }
  outline(m, (x, y) => put(x, y, OUT));
  return [...m.values()];
}

const sprites = new Map();
function sprite(col, o) {
  const id = [col, o.open, o.flags, o.fly].join();
  let s = sprites.get(id);
  if (s) return s;
  const list = cells(col, o);
  const xs = list.map((c) => c[0]);
  const ys = list.map((c) => c[1]);
  const x = Math.min(...xs);
  const y = Math.min(...ys);
  const v = document.createElement('canvas');
  v.width = Math.max(...xs) - x + 1;
  v.height = Math.max(...ys) - y + 1;
  const c = v.getContext('2d');
  for (const [a, b, k] of list) {
    c.fillStyle = k;
    c.fillRect(a - x, b - y, 1, 1);
  }
  s = { v, x, y };
  sprites.set(id, s);
  return s;
}

// All the pictures of one bird ahead of time, so nothing is drawn for the first time in the middle of a song.
export function warm(col, open, flags) {
  for (const fly of [null, 0, 1, 2, 3]) sprite(col, { open, flags, fly });
}

// R: from the middle of the body to its side, in pixels of the page.
export function parrot(c, x, y, R, col, o, al = 1) {
  const s = sprite(col, o);
  const t = c.getTransform();
  const q = Math.max(1, Math.round((R / BODY) * t.a)); // a cell, in pixels of the screen
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.imageSmoothingEnabled = false;
  c.globalAlpha = al;
  c.drawImage(s.v, Math.round(x * t.a + t.e - q / 2) + s.x * q, Math.round(y * t.d + t.f - q / 2) + s.y * q, s.v.width * q, s.v.height * q);
  c.restore();
}
