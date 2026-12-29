// Checks for the songs passed inside their journey (src/trip.js). Run: npm test
import assert from 'assert/strict';
import { seedTrip, tripOf, mergeTrips } from '../src/trip.js';
import { songsOf, nextIndex, countDone } from '../src/journeys.js';
import { locks } from '../src/journey-map.js';

const kids = songsOf('kids', []).map((s) => s.key);
const pesach = songsOf('pesach', []).map((s) => s.key);
const stars = (keys, n = 3) => Object.fromEntries(keys.map((k) => [k, n]));
const passed = (keys) => stars(keys, 1);

// Seeding: the unbroken run from the first song of each journey, and nothing after a gap.
assert.deepEqual(seedTrip(stars(kids.slice(0, 3))), passed(kids.slice(0, 3)));
assert.deepEqual(seedTrip(stars([kids[0], kids[1], kids[3], kids[4]])), passed(kids.slice(0, 2)));
assert.deepEqual(seedTrip(stars([kids[4]])), {});
assert.deepEqual(seedTrip(stars(pesach)), passed(pesach), 'a finished journey stays finished');
// Each journey on its own.
assert.deepEqual(seedTrip(stars([kids[1], pesach[0]])), passed([pesach[0]]));
// Starters: every star stays, also after a gap.
assert.deepEqual(seedTrip({ 'יונתן הקטן': 1, 'השה הקטן': 2, 'שיר השמחה': 0 }), { 'יונתן הקטן': 1, 'השה הקטן': 1 });
// Junk.
for (const x of [undefined, null, 5, 'x', [], [3], {}]) assert.deepEqual(seedTrip(x), {});
assert.deepEqual(seedTrip({ [kids[0]]: 'x', [kids[1]]: 3, a: null, b: -1, c: {} }), {});

// tripOf: seeds once and keeps it. A star that comes later changes nothing.
{
  const S = { songs: stars([kids[0]]) };
  const trip = tripOf(S);
  assert.deepEqual(trip, passed([kids[0]]));
  assert.equal(S.trip, trip);
  S.songs[kids[1]] = 3;
  S.songs[kids[4]] = 3;
  assert.equal(tripOf(S), trip);
  assert.deepEqual(trip, passed([kids[0]]));
  // The bug this is for: stars from the book do not open stations and do not count.
  const songs = songsOf('kids', []);
  assert.equal(locks(kids, trip).filter((x) => !x).length, 2);
  assert.equal(countDone(songs, trip), 1);
  assert.equal(nextIndex(songs, trip), 1);
}
for (const trip of [undefined, null, 5, 'x', [1]]) assert.deepEqual(tripOf({ trip, songs: { a: 1 } }), { a: 1 });
{
  const S = { trip: {}, songs: stars(kids) };
  assert.deepEqual(tripOf(S), {}, 'an empty trip is a trip');
  assert.deepEqual(tripOf({}), {});
}

// mergeTrips: both sides together, a side without a trip is seeded, and nothing given is changed.
{
  const a = { trip: passed(kids.slice(0, 2)), songs: stars(kids) };
  const b = { songs: stars([pesach[0], pesach[2]]) };
  const copy = structuredClone([a, b]);
  const want = passed([kids[0], kids[1], pesach[0]]);
  assert.deepEqual(mergeTrips(a, b), want);
  assert.deepEqual(mergeTrips(b, a), want);
  assert.deepEqual([a, b], copy);
  assert.deepEqual(mergeTrips({ trip: { a: 1, b: 0, c: 'x' } }, { trip: 'junk', songs: { d: 2 } }), { a: 1, d: 1 });
  for (const x of [undefined, null, 5, []]) assert.deepEqual(mergeTrips(x, a), a.trip);
}

console.log('trip: all checks passed');
