// Quick checks for the simplify engine. Run: npm test
import assert from 'assert/strict';
import { simplify, removeOvertones, topNotes, fitRange } from '../src/simplify.js';

// An overtone 28 semitones above a louder note is removed; a real melody note stays.
const withOvertone = [{ m: 48, t: 0, d: 1, a: 0.9 }, { m: 76, t: 0.01, d: 0.5, a: 0.3 }, { m: 67, t: 1, d: 0.5, a: 0.8 }];
assert.deepEqual(removeOvertones(withOvertone).map((n) => n.m), [48, 67]);

// A melody note over quieter accompaniment is kept.
const melodyOverBass = [{ m: 48, t: 0, d: 1, a: 0.4 }, { m: 72, t: 0, d: 0.5, a: 0.6 }];
assert.equal(removeOvertones(melodyOverBass).length, 2);

// Top note wins at the same moment.
assert.deepEqual(topNotes([{ m: 60, t: 0, d: 1 }, { m: 64, t: 0.02, d: 1 }, { m: 62, t: 1, d: 1 }]).map((n) => n.m), [64, 62]);

// Easy level fits in C..G above middle C; medium in one octave.
const wide = [55, 79, 60, 84, 67].map((m, i) => ({ m, t: i * 0.5, d: 0.4 }));
for (const n of simplify(wide, 'easy')) assert.ok(n.m >= 60 && n.m <= 67, 'easy out of range: ' + n.m);
for (const n of simplify(wide, 'medium')) assert.ok(n.m >= 60 && n.m <= 72, 'medium out of range: ' + n.m);
assert.equal(fitRange([], 7).length, 0);

// Full keeps every (non-overtone) note.
assert.equal(simplify(wide, 'full').length, wide.length);
console.log('simplify: all checks passed');
