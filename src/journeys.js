// The journeys: the first seven songs, and one journey for each topic of the song book. Pure functions, tested in scripts/test-journeys.mjs.
// Nothing here is saved: what is done, open or next is worked out from best, the songs passed inside their journey (trip.js).
import { BOOK, TOPICS } from './songbook/songs.js';
import { keyOf } from './songbook/key.js';

const topic = (id, hue) => ({ ...TOPICS.find((t) => t.id === id), hue });

// In the suggested order, from the easiest to the hardest on average. All of them are open from the start.
export const JOURNEYS = [
  { id: 'first', name: 'הצעדים הראשונים', emoji: '🐣', hue: 45 },
  topic('kids', 150),
  topic('pesach', 12),
  topic('hanukkah', 205),
  topic('purim', 320),
  topic('folk', 265),
];

export const journeyById = (id) => JOURNEYS.find((j) => j.id === id);

// starters: SONGS of game.js, [name, emoji, notes]. key is the name the stars are saved by.
export function songsOf(id, starters) {
  if (id === 'first') return starters.map((s) => ({ key: s[0], name: s[0], emoji: s[1] }));
  return BOOK.filter((s) => s.topic === id).map((s) => ({ key: keyOf(s), name: s.name, emoji: s.emoji }));
}

// The journey a song of allSongs() belongs to. Uploads belong to none, also when they have the name of a starter song.
export function journeyOf(song, starters) {
  if (!song) return null;
  if (song.book) return song.book.topic;
  return starters.some((s) => s[0] === song.n && s[1] === song.e) ? 'first' : null;
}

const has = (song, best) => Number((best || {})[song.key]) > 0;
export const countDone = (songs, best) => songs.filter((s) => has(s, best)).length;
export const isDone = (songs, best) => songs.length > 0 && countDone(songs, best) === songs.length;

// The place of the first song that was not passed, or -1. It is always open: every song before it was passed.
export const nextIndex = (songs, best) => songs.findIndex((s) => !has(s, best));

// The next journey that is not finished, going round. null when all the others are done.
export function nextJourney(id, starters, best) {
  const i = JOURNEYS.findIndex((j) => j.id === id);
  return [...JOURNEYS.slice(i + 1), ...JOURNEYS.slice(0, Math.max(i, 0))].find((j) => !isDone(songsOf(j.id, starters), best)) || null;
}

// Where "continue" leads: the next song of this journey, or of the next one that is not finished. null when all is done.
export function nextUp(id, starters, best) {
  const here = songsOf(id, starters);
  const k = nextIndex(here, best);
  if (k >= 0) return { journey: id, song: here[k] };
  const j = nextJourney(id, starters, best);
  if (!j) return null;
  const songs = songsOf(j.id, starters);
  return { journey: j.id, song: songs[nextIndex(songs, best)] };
}
