// Journey map layout and locks (feature 5). Pure functions, tested in scripts/test-journey.mjs.

export const VW = 320; // map drawing width (scaled to the screen)
export const GAP = 120; // height per station
export const PAD = 70;

// songs: station names in order. best: the songs passed in the journey (trip.js). Returns true for each locked station.
export function locks(names, best) {
  const b = best || {};
  return names.map((n, i) => i > 0 && !(Number(b[n]) > 0) && !(Number(b[names[i - 1]]) >= 1));
}

// Station positions (bottom to top, zigzag). Works for any number of stations.
export function stationPoints(count) {
  const h = count * GAP + PAD;
  return Array.from({ length: count }, (_, i) => ({
    x: Math.round(VW / 2 + 85 * Math.sin(i * 1.25)),
    y: Math.round(h - PAD / 2 - 20 - i * GAP),
  }));
}

export function pathD(pts) {
  if (!pts.length) return '';
  let d = 'M' + pts[0].x + ' ' + (pts[0].y + 40);
  d += ' L' + pts[0].x + ' ' + pts[0].y;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const my = (a.y + b.y) / 2;
    d += ' C' + a.x + ' ' + my + ' ' + b.x + ' ' + my + ' ' + b.x + ' ' + b.y;
  }
  return d;
}
