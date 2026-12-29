// Where the open song was opened from, so that leaving it goes back there. A place is { journey: id } or { book: tab }.
let next = null; // told just before the song opens
let now = null; // the place of the open song

export const openFrom = (place) => { next = place; };

// Called when a song opens. The same song opening again (after playing, or a part of it) keeps its place.
// fallback: the place of a song nobody announced, such as a file that was just uploaded.
export function settle(song, fallback) {
  const id = song.n + '|' + song.e;
  if (next) now = { id, place: next };
  else if (!now || now.id !== id) now = { id, place: fallback };
  next = null;
  return now.place;
}

export const place = () => now && now.place;
