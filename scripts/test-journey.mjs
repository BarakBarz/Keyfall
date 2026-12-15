// Checks for the journey map (feature 5). Run: npm test
import assert from 'assert/strict';
import { locks, stationPoints, pathD, GAP } from '../src/journey-map.js';

const names = ['a', 'b', 'c', 'd', 'e', 'f', 'g'];

// New account: only station 1 is open.
assert.deepEqual(locks(names, {}), [false, true, true, true, true, true, true]);
// A star on station 1 opens station 2.
assert.deepEqual(locks(names, { a: 1 }).slice(0, 3), [false, false, true]);
// A song that was ever played is never locked, even if the one before it has no star.
assert.deepEqual(locks(names, { a: 3, c: 1, f: 2 }), [false, false, false, false, true, false, false]);
// Junk values don't open anything.
assert.deepEqual(locks(names, { a: 'x' }).slice(0, 2), [false, true]);
assert.deepEqual(locks([], {}), []);

// Layout is built from the number of stations, bottom to top.
for (const n of [1, 7, 12]) {
  const p = stationPoints(n);
  assert.equal(p.length, n);
  for (let i = 1; i < n; i++) assert.equal(p[i - 1].y - p[i].y, GAP);
  assert.ok(p.every((q) => q.x >= 60 && q.x <= 260 && q.y > 0));
}
assert.ok(pathD(stationPoints(7)).startsWith('M'));
assert.equal(pathD([]), '');

console.log('journey: all checks passed');
