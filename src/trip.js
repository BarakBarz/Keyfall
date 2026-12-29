// S.trip = { [songKey]: 1 }: the songs that were passed inside their journey. Only they open stations and finish journeys.
// The stars (S.songs) count every play, also from the song book. Pure functions, tested in scripts/test-trip.mjs.
import { JOURNEYS, songsOf } from './journeys.js';

const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);

// For progress saved before the trip existed: what can be told from the stars.
// In a journey the songs open one by one, so a star after a gap came from the book and is left out.
// The starter songs are not in the book, so all their stars are from the journey.
export function seedTrip(songs) {
  const stars = isObj(songs) ? songs : {};
  const has = (key) => Number(stars[key]) > 0;
  const out = {};
  const book = new Set();
  for (const j of JOURNEYS) {
    const keys = songsOf(j.id, []).map((s) => s.key);
    const gap = keys.findIndex((k) => !has(k));
    keys.forEach((k, i) => { book.add(k); if (gap < 0 || i < gap) out[k] = 1; });
  }
  for (const k of Object.keys(stars)) if (!book.has(k) && has(k)) out[k] = 1;
  return out;
}

// The trip of the progress S. The first time it is worked out from the stars and kept on S,
// so it must be asked for before a song ends: from then on a star alone does not tell where it came from.
export function tripOf(state) {
  if (!isObj(state.trip)) state.trip = seedTrip(state.songs);
  return state.trip;
}

// Two copies of the whole progress: a song passed on one phone is passed. A copy from before the trip is worked out from its stars.
export function mergeTrips(a, b) {
  const out = {};
  for (const side of [a, b]) {
    if (!isObj(side)) continue;
    const trip = isObj(side.trip) ? side.trip : seedTrip(side.songs);
    for (const [k, v] of Object.entries(trip)) if (Number(v) > 0) out[k] = 1;
  }
  return out;
}
