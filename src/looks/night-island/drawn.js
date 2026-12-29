// The same island drawn in code, for when the pictures did not load. Lights are added to g.lights in the order they go on.
import { box, dot, line, poly } from '../paint.js';

const ROOF = '#6d3d6e';
const OFF = '#1b1740'; // a light that is not on yet

export function paintDrawn(c, W, H, g) {
  const L = g.lights;
  const hz = H * 0.6; // the horizon
  const u = Math.min(W, H * 1.5, 560) / 360;
  const cx = W / 2;
  const X = (x) => cx + x * u;
  const Y = (y) => hz + y * u;
  const at = (pts) => pts.map(([x, y]) => [X(x), Y(y)]);

  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#12133f');
  sky.addColorStop(0.62, '#553a8c');
  sky.addColorStop(1, '#553a8c');
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  const moon = [W * 0.17, H * 0.13];
  dot(c, moon[0], moon[1], 20 * u, '#f4ecd0');
  dot(c, moon[0] + 8 * u, moon[1] - 5 * u, 17 * u, '#1b1a4d');

  c.fillStyle = '#23326f';
  c.fillRect(0, hz, W, H - hz);
  box(c, 0, hz, W, 3, 0, '#7d6bc0', 0.6);
  for (let i = 0; i < 9; i++) {
    const x = W * ((i * 0.37) % 1);
    const y = hz + (H - hz) * (0.15 + ((0.1 * i) % 0.8));
    line(c, [[x, y], [x + 34 * u, y]], '#5a6fc0', 2, 0.45);
  }

  const flat = (x, y, rx, ry, col) => {
    c.fillStyle = col;
    c.beginPath();
    c.ellipse(X(x), Y(y), rx * u, ry * u, 0, 0, 7);
    c.fill();
  };
  // start: [x, y], then curves of six numbers each
  const land = (start, curves, col) => {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(X(start[0]), Y(start[1]));
    for (const q of curves) c.bezierCurveTo(X(q[0]), Y(q[1]), X(q[2]), Y(q[3]), X(q[4]), Y(q[5]));
    c.fill();
  };
  flat(0, 16, 168, 26, '#182450');
  flat(0, 8, 158, 22, '#8d7a6a');
  land([-146, 6], [[-130, -46, -80, -30, -52, -64], [-28, -94, 16, -86, 34, -50], [60, -28, 120, -44, 148, 6], [90, 20, -90, 20, -146, 6]], '#2f5a55');
  land([10, -82], [[30, -70, 26, -50, 34, -50], [60, -28, 120, -44, 148, 6], [110, 16, 50, 16, 20, 16], [40, -10, -6, -40, 10, -82]], '#24474c');

  const lantern = (x, y, r) => {
    dot(c, x, y, r + 0.3 * u, OFF);
    L.push({ x, y, r });
  };
  const pane = (x, y) => {
    const w = 6 * u;
    box(c, X(x) - w / 2, Y(y) - w * 0.6, w, w * 1.2, 1.5, OFF);
    L.push({ x: X(x), y: Y(y), r: 3 * u, w });
  };
  const house = (x, y, w, h, wall, roof) => {
    box(c, X(x - w / 2), Y(y - h), w * u, h * u, 2, wall);
    box(c, X(x + w * 0.12), Y(y - h), w * 0.38 * u, h * u, 2, '#1a1440', 0.28);
    poly(c, at([[x - w / 2 - 4, y - h], [x, y - h - w * 0.55], [x + w / 2 + 4, y - h]]), roof);
    pane(x - w * 0.2, y - h * 0.6);
    pane(x + w * 0.22, y - h * 0.6);
    if (h > 26) pane(x - w * 0.2, y - h * 0.25);
  };
  const tree = (x, y, s) => {
    line(c, at([[x, y], [x, y - 14 * s]]), '#3b2a45', 4 * u * s);
    dot(c, X(x), Y(y - 22 * s), 13 * u * s, '#3f7a62');
    dot(c, X(x + 5 * s), Y(y - 19 * s), 9 * u * s, '#2f5f56');
  };
  tree(-112, 2, 1);
  tree(-22, -78, 0.8);
  tree(66, -22, 1);
  house(-78, 4, 38, 30, '#a56a86', ROOF);
  house(-28, 8, 34, 24, '#c08a76', '#7f4a62');
  house(-4, -44, 30, 26, '#8f7fb8', '#54407f');
  house(34, 8, 40, 32, '#a56a86', ROOF);
  tree(8, 12, 0.9);

  // the lighthouse
  poly(c, at([[94, 4], [100, -62], [114, -62], [120, 4]]), '#d9cfe6');
  poly(c, at([[107, 4], [107, -62], [114, -62], [120, 4]]), '#9c8fc0');
  for (const y of [-48, -24]) box(c, X(97), Y(y), 20 * u, 9 * u, 1, '#b0506e');
  box(c, X(98), Y(-74), 18 * u, 12 * u, 2, OFF);
  poly(c, at([[95, -74], [107, -86], [119, -74]]), ROOF);

  // a string of lanterns between the houses, and a boat
  const rope = Array.from({ length: 11 }, (_, i) => [X(-60 + i * 8), Y(-30 + Math.sin((i / 10) * 3.14) * 12)]);
  line(c, rope, OFF, 1.5);
  for (let i = 1; i < 10; i += 2) lantern(rope[i][0], rope[i][1] + 4 * u, 3.2 * u);
  poly(c, at([[-150, 40], [-104, 40], [-112, 52], [-142, 52]]), ROOF);
  line(c, at([[-127, 40], [-127, 10]]), '#3b2a45', 2.5 * u);
  poly(c, at([[-124, 12], [-102, 36], [-124, 36]]), '#cdbfe0');
  lantern(X(-146), Y(36), 3 * u);
  L.push({ x: X(107), y: Y(-68), r: 7 * u });

  // the stars come last
  const some = (v) => { const z = Math.sin(v) * 43758.5; return z - Math.floor(z); };
  for (let i = 0; i < 22; i++) {
    const x = W * some(i * 12.99 + 1.3);
    const y = H * (0.03 + 0.38 * some(i * 78.23 + 4.1));
    if (Math.hypot(x - moon[0], y - moon[1]) < 34 * u || (Math.abs(x - cx) < 60 * u && y > Y(-100))) continue;
    dot(c, x, y, 1, '#8d86c8');
    L.push({ x, y, r: 1.6 * Math.max(1, u) });
  }
}

export function lightDrawn(c, g, lit) {
  for (let i = 0; i < lit; i++) {
    const l = g.lights[i];
    const b = g.lite ? 1 : 0.75 + 0.25 * Math.sin(g.now * 2 + i * 1.7);
    dot(c, l.x, l.y, l.r * (g.over ? 5 : 3.2), '#ffd878', 0.2 * b);
    if (l.w) box(c, l.x - l.w / 2, l.y - l.w * 0.6, l.w, l.w * 1.2, 1.5, '#ffe08a');
    else dot(c, l.x, l.y, l.r, '#fff0b8', b);
  }
}
