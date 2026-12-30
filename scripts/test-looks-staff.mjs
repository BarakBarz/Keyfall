// The notes look: where the notes of a chord stand, and the room between fast notes.
import assert from 'assert/strict';
import { BOOK } from '../src/songbook/songs.js';
import { songNotes } from '../src/songbook/notation.js';
import { arrange, ROOM } from '../src/looks/staff-notes/layout.js';
import { extraLines } from '../src/looks/pixel-birds/staff.js';

const list = (...ns) => ns.map(([m, t]) => ({ m, t, d: 0.5 }));

// Stems: up below the middle line, down from it and above. Bass notes have their own middle line.
assert.deepEqual(arrange(list([64, 0], [71, 1], [76, 2]), false).up, [true, false, false]);
assert.deepEqual(arrange(list([43, 0], [53, 1]), true).up, [true, false]);

// Neighbours in a chord stand side by side. Notes a third apart stay in one column.
assert.deepEqual(arrange(list([60, 0], [62, 0]), false).side, [0, 1]);
assert.deepEqual(arrange(list([72, 0], [74, 0]), false).side, [-1, 0]);
assert.deepEqual(arrange(list([60, 0], [64, 0], [67, 0]), false).side, [0, 0, 0]);
assert.deepEqual(arrange(list([60, 0], [62, 0], [64, 0]), false).side, [0, 1, 0]);

// Two sharps that are close get two columns.
assert.deepEqual(arrange(list([66, 0], [68, 0]), false).acc, [1, 0]);

// Room: a fast repeated note sets the pace, and a sharp takes more.
assert.equal(arrange(list([60, 0], [60, 0.29], [62, 2]), false).pace, 0.29 / ROOM);
assert.ok(arrange(list([60, 0], [61, 0.29]), false).pace < 0.29 / ROOM);

// Short lines under the lower five.
assert.deepEqual(extraLines({ lo: 21 }, 21), [23, 21]);

for (const s of BOOK) {
  const ns = songNotes(s).sort((a, b) => a.t - b.t);
  const p = arrange(ns, false);
  assert.ok(p.pace > 0.02 && p.up.length === ns.length, s.name);
}
console.log('looks-staff: ok');
