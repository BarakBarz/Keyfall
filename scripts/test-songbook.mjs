import assert from 'assert/strict';
import { read, onTheBeat, songNotes } from '../src/songbook/notation.js';
import { BOOK, TOPICS } from '../src/songbook/songs.js';

// The notation.
assert.deepEqual(read("c1 f#.5 bb2 | c'1 g,1 r1 e/2").notes.map((n) => [n.m, n.at, n.len]), [[60, 0, 1], [66, 1, 0.5], [70, 1.5, 2], [72, 3.5, 1], [55, 4.5, 1], [64, 6.5, 0.5]]);
assert.throws(() => read('h1'));

// The easy version: the longest note of each beat, on the beat; a short pickup is dropped, a full one stays.
assert.deepEqual(onTheBeat(read('e.5 b1 a.5 b1 a1').notes, 0, 1).map((n) => [n.m, n.at]), [[71, 0], [69, 1], [71, 2], [69, 3]]);
assert.deepEqual(onTheBeat(read('c.5 | d1 e1').notes, 0.5, 1).map((n) => [n.m, n.at]), [[62, 0.5], [64, 1.5]]);
assert.deepEqual(onTheBeat(read('c1 | d1').notes, 1, 1).map((n) => n.m), [60, 62]);

// The songs.
const topics = new Set(TOPICS.map((t) => t.id));
assert.equal(new Set(BOOK.map((s) => s.id)).size, BOOK.length, 'ids are unique');
assert.equal(new Set(BOOK.map((s) => s.name)).size, BOOK.length, 'names are unique');
for (const s of BOOK) {
  assert(topics.has(s.topic), s.id + ': topic');
  assert(s.credit && /^https:\/\//.test(s.source), s.id + ': credit and source');
  const full = s.meter[0] * (4 / s.meter[1]);
  read(s.notes).bars.forEach((b, i, all) => {
    const edge = i === 0 || i === all.length - 1;
    assert(Math.abs(b - full) < 1e-6 || (edge && b < full), `${s.id}: bar ${i} has ${b} beats of ${full}`);
  });
  for (const easy of [false, true]) {
    const ns = songNotes(s, easy);
    assert(ns.length >= 8, s.id + ': enough notes for loop practice');
    ns.forEach((n, i) => {
      assert(n.m >= 57 && n.m <= 81, `${s.id}: note ${n.m} is far from the middle of the piano`);
      assert(n.d > 0 && (!i || n.t > ns[i - 1].t), `${s.id}: time at note ${i}`);
    });
  }
  assert(songNotes(s, true).length <= songNotes(s).length, s.id + ': easy is not longer');
}
console.log(`songbook: all checks passed (${BOOK.length} songs)`);
