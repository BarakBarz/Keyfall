// The birds look: how notes become birds, and when a bird on a long note flies away.
import assert from 'assert/strict';
import { BOOK } from '../src/songbook/songs.js';
import { songNotes } from '../src/songbook/notation.js';
import { measure } from '../src/looks/keys.js';
import { beatOf, closest, endOf, shape, takeOff } from '../src/looks/pixel-birds/song.js';
import { cells } from '../src/looks/pixel-birds/parrot.js';

const list = (...ns) => ns.map(([m, t, d]) => ({ m, t, d, h: 0 }));

// Shapes, for a beat of 0.6 seconds.
{
  const of = (beats) => { const s = shape(beats * 0.6 * 0.92, 0.6); return [s.open, s.flags, s.dotted]; };
  assert.deepEqual(of(4), [true, 0, false]);
  assert.deepEqual(of(3), [true, 0, true]);
  assert.deepEqual(of(2), [true, 0, false]);
  assert.deepEqual(of(1.5), [false, 0, true]);
  assert.deepEqual(of(1), [false, 0, false]);
  assert.deepEqual(of(0.75), [false, 1, true]);
  assert.deepEqual(of(0.5), [false, 1, false]);
  assert.deepEqual(of(0.25), [false, 2, false]);
}

// The room between birds: a chord that is not played exactly together does not make them tiny.
assert.equal(closest(list([60, 0, 1], [64, 0, 1], [67, 0.05, 1], [60, 1, 1], [62, 1.5, 1])), 0.5);
assert.equal(closest(list([60, 0, 1])), 9);

// Every song of the book has a sensible beat and room.
for (const s of BOOK) {
  const ns = songNotes(s).map((n) => ({ ...n, h: 0 })).sort((a, b) => a.t - b.t);
  const [beat, gap] = [beatOf(ns), closest(ns)];
  assert.ok(beat >= 0.38 && beat <= 1.1 && gap > 0.12 && gap < 9, `${s.name}: beat ${beat}, room ${gap}`);
}

// The hold: the bird stays while the note lasts.
const game = (ns) => ({ ...measure(ns), notes: ns, pos: 0, now: 100, holds: new Map() });
const song = () => list([60, 0, 0.5], [62, 0.6, 0.5], [64, 1.2, 2], [65, 4, 0.5], [64, 4.6, 2], [64, 5.6, 0.5]);
{
  const g = game(song());
  assert.deepEqual([...g.long], [false, false, true, false, true, false]);
  const n = g.notes[2];
  g.holds.set(n, { auto: false, at: 100, up: null });
  g.pos = 1.2;
  assert.deepEqual(takeOff(g), [n]);
  g.pos = 3.19;
  assert.deepEqual(takeOff(g), [n], 'still there just before the end');
  g.now = 102;
  assert.deepEqual(takeOff(g), [n], 'while the song waits it stays');
  g.pos = 3.2;
  assert.deepEqual(takeOff(g), []);
  assert.equal(g.holds.get(n).off, 102, 'flies when the note is over');
  g.now = 103;
  g.holds.get(n).up = 103;
  takeOff(g);
  assert.equal(g.holds.get(n).off, 102, 'and only once');
}
{
  const g = game(song());
  const n = g.notes[2];
  g.holds.set(n, { auto: false, at: 100, up: 100.4 });
  g.pos = 1.5;
  assert.deepEqual(takeOff(g), []);
  assert.equal(g.holds.get(n).off, 100.4, 'the finger left early: it flies right then');
}
{
  const g = game(song());
  assert.equal(endOf(g, 4), 5.6, 'the same key again: it ends when the next one starts');
}

{
  // The song waits at the next note a moment before the held one is over, as in some uploads.
  const over = (d) => {
    const g = game(list([62, 0, 0.5], [60, 1, d], [64, 3, 0.5], [65, 3.6, 0.5], [67, 4.2, 0.5]));
    g.notes[0].h = g.notes[1].h = 1;
    g.holds.set(g.notes[1], { auto: false, at: 100, up: null });
    g.pos = 3;
    return takeOff(g).length === 0;
  };
  assert.equal(over(2.05), true, 'a small overlap: it flies');
  assert.equal(over(3), false, 'a note that lasts under the next one: it stays');
}

// The parrot: every kind has a body, and each frame of the wings is another picture.
for (const open of [true, false]) {
  for (const flags of [0, 1, 2]) {
    const pics = [null, 0, 1, 2, 3].map((fly) => cells('#ff7f78', { open, flags, fly }));
    for (const p of pics) assert.ok(p.length > 250 && p.every(([x, y, k]) => Number.isInteger(x) && Number.isInteger(y) && /^#[0-9a-f]{6}$/.test(k)));
    assert.equal(new Set(pics.map((p) => JSON.stringify(p))).size, 5);
  }
}
