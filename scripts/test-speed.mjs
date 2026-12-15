// Checks for the speed ladder (feature 1). Run: npm test
import assert from 'assert/strict';
import { songSpeed, nextSpeed, markSlowBest } from '../src/features/speed.js';

// A saved choice wins; otherwise the parents' slider, capped at 100.
assert.equal(songSpeed({ speed: 100, speeds: { a: 50 } }, 'a'), 50);
assert.equal(songSpeed({ speed: 80, speeds: { a: 50 } }, 'b'), 80);
assert.equal(songSpeed({ speed: 200 }, 'a'), 100);
assert.equal(songSpeed({ speed: 100, speeds: { a: 33 } }, 'a'), 100); // junk value ignored
assert.equal(songSpeed({}, 'a'), 100);

assert.equal(nextSpeed(50), 75);
assert.equal(nextSpeed(60), 75);
assert.equal(nextSpeed(75), 100);
assert.equal(nextSpeed(100), null);

// New best at slow speed sets the turtle; same stars at 100% clears it.
const s = {};
markSlowBest(s, 'a', 0, 2, 50);
assert.equal(s.slowBest.a, true);
markSlowBest(s, 'a', 2, 2, 75); // same stars, still slow: unchanged
assert.equal(s.slowBest.a, true);
markSlowBest(s, 'a', 2, 1, 100); // fewer stars: unchanged
assert.equal(s.slowBest.a, true);
markSlowBest(s, 'a', 2, 2, 100); // same stars at full speed: cleared
assert.equal(s.slowBest.a, undefined);
markSlowBest(s, 'a', 2, 3, 100); // new best at full speed: no turtle
assert.equal(s.slowBest.a, undefined);
markSlowBest(s, 'b', 3, 3, 50); // equal, slow, no flag before: stays off
assert.equal(s.slowBest.b, undefined);

console.log('speed: all checks passed');
