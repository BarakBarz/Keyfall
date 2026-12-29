// Checks for the journeys, the order of songs, the world map and where a song goes back to. Run: npm test
import assert from 'assert/strict';
import { BOOK, TOPICS } from '../src/songbook/songs.js';
import { keyOf } from '../src/songbook/key.js';
import { JOURNEYS, journeyById, journeyOf, songsOf, countDone, isDone, nextIndex, nextJourney, nextUp } from '../src/journeys.js';
import { ISLANDS, W, H, worldSvg } from '../src/world-map.js';
import { locks } from '../src/journey-map.js';
import { openFrom, settle, place } from '../src/origin.js';

const starters = [['א', '🐣', ''], ['ב', '⭐', '']];
const all = JOURNEYS.map((j) => songsOf(j.id, starters));
const starsFor = (list) => Object.fromEntries(list.map((s) => [s.key, 1]));

// Every song is in exactly one journey, in the order of the book, under the name its stars were always saved by.
assert.equal(JOURNEYS.length, TOPICS.length + 1);
assert.ok(JOURNEYS.every((j) => j.id && j.name && j.emoji && Number.isFinite(j.hue)));
assert.deepEqual(all.flat().map((s) => s.key).sort(), ['א', 'ב', ...BOOK.map(keyOf)].sort());
for (const t of TOPICS) assert.deepEqual(songsOf(t.id, starters).map((s) => s.key), BOOK.filter((s) => s.topic === t.id).map((s) => s.name + '\u2060'));
assert.deepEqual(TOPICS.map((t) => songsOf(t.id, []).length), [9, 4, 3, 9, 9]);
assert.equal(songsOf('hanukkah', [])[0].name, 'חנוכה חנוכה');
assert.equal(songsOf('folk', [])[8].name, 'הבה נגילה');

// Whose song it is. An upload with the name of a starter song or a book song belongs to no journey.
assert.equal(journeyOf({ n: 'א', e: '🐣' }, starters), 'first');
assert.equal(journeyOf({ n: 'א', e: '🎵' }, starters), null);
assert.equal(journeyOf({ n: BOOK[0].name, e: '🎵' }, starters), null);
assert.equal(journeyOf({ n: keyOf(BOOK[0]), e: BOOK[0].emoji, book: BOOK[0] }, starters), BOOK[0].topic);
assert.equal(journeyOf(null, starters), null);

// Done and next.
const pesach = songsOf('pesach', starters);
assert.equal(countDone(pesach, undefined), 0);
assert.equal(isDone(pesach, {}), false);
assert.equal(isDone([], {}), false);
assert.equal(isDone(pesach, starsFor(pesach)), true);
assert.equal(nextIndex(pesach, starsFor(pesach)), -1);
assert.equal(nextIndex(pesach, starsFor([pesach[0], pesach[2]])), 1);
// The next song is never locked, whatever was played before.
const folk = songsOf('folk', starters);
for (let m = 0; m < 2 ** folk.length - 1; m++) {
  const best = starsFor(folk.filter((s, i) => m & (1 << i)));
  assert.equal(locks(folk.map((s) => s.key), best)[nextIndex(folk, best)], false);
}
// The next journey: the first after this one that is not finished, going round; none when the rest are finished.
assert.equal(nextJourney('first', starters, {}).id, 'kids');
assert.equal(nextJourney('kids', starters, starsFor(pesach)).id, 'hanukkah');
assert.equal(nextJourney('folk', starters, {}).id, 'first');
assert.equal(nextJourney('folk', starters, starsFor(all.slice(0, 5).flat())), null);
// Continue.
assert.deepEqual([nextUp('first', starters, {}).journey, nextUp('first', starters, {}).song.key], ['first', 'א']);
assert.equal(nextUp('pesach', starters, starsFor(pesach)).journey, 'hanukkah');
assert.equal(nextUp('pesach', starters, starsFor(all.flat())), null);

// The world map: an island for each journey, inside the drawing, not on top of each other.
assert.deepEqual(Object.keys(ISLANDS).sort(), JOURNEYS.map((j) => j.id).sort());
const spots = Object.values(ISLANDS);
for (const a of spots) {
  assert.ok(a.x >= 76 && a.x <= W - 76 && a.y >= 46 && a.y <= H - 56);
  for (const b of spots) assert.ok(a === b || Math.abs(a.x - b.x) > 150 || Math.abs(a.y - b.y) > 110);
}
for (const j of JOURNEYS) {
  const svg = worldSvg(JOURNEYS.map((x) => x.id), [j.id], j.id);
  assert.equal(svg.split('class="flag"').length - 1, 1);
  assert.equal(svg.split('class="boat"').length - 1, 1);
  assert.ok(!/undefined|NaN/.test(svg));
}
assert.equal(journeyById('nothing'), undefined);

// Going back: to the place that was announced, kept while the song is opened again, and the fallback otherwise.
const a = { n: 'a', e: '1' };
const b = { n: 'b', e: '1' };
assert.equal(place(), null);
openFrom({ journey: 'kids' });
assert.deepEqual(settle(a, { book: 'kids' }), { journey: 'kids' });
assert.deepEqual(settle(a, { book: 'kids' }), { journey: 'kids' });
assert.deepEqual(settle(b, { book: 'mine' }), { book: 'mine' });
openFrom({ book: 'kids' });
assert.deepEqual(settle(b, { book: 'mine' }), { book: 'kids' });
assert.deepEqual(place(), { book: 'kids' });

console.log('journeys: all checks passed');
