// Where the notes of a chord stand, and how fast the song must run so that notes do not cover each other.
// Pure, tested in scripts/test-looks-staff.mjs.
import { isB, wi } from '../keys.js';

const CHORD = 0.12; // closer than this is one chord played loosely, as in uploaded songs
const TREBLE_MID = 41;
const BASS_MID = 29;
export const ROOM = 2.9; // from note to note, in sizes of a note head
const SIGN = 1.2; // more room before a sharp

// low: the song has the lower five lines too. Gives, for every note: up (the stem), side (moved beside the chord,
// -1, 0 or 1 heads), acc (the column of its sharp), and pace: the shortest time for one size of room.
export function arrange(notes, low) {
  const up = [];
  const side = notes.map(() => 0);
  const acc = notes.map(() => 0);
  const isBass = (i) => low && wi(notes[i].m) < 35;
  let pace = 9;
  let before = null;
  for (let i = 0; i < notes.length;) {
    let k = i + 1;
    while (k < notes.length && notes[k].t - notes[i].t < CHORD) k++;
    const chord = [];
    for (let j = i; j < k; j++) chord.push(j);
    let extra = 0;
    for (const bass of [false, true]) {
      const part = chord.filter((j) => isBass(j) === bass).sort((a, b) => notes[a].m - notes[b].m);
      if (!part.length) continue;
      const mid = bass ? BASS_MID : TREBLE_MID;
      const places = part.map((j) => wi(notes[j].m));
      // The note that is farthest from the middle line turns all the stems.
      const dir = mid - places[0] > places[places.length - 1] - mid;
      for (const j of part) up[j] = dir;
      // Neighbours cannot share a column: every second one moves over.
      const order = dir ? part : [...part].reverse();
      let last = null;
      for (const j of order) {
        if (last !== null && Math.abs(wi(notes[j].m) - wi(notes[last].m)) <= 1 && !side[last]) {
          side[j] = dir ? 1 : -1;
          extra = Math.max(extra, 2.3);
        }
        last = j;
      }
    }
    let col = 0;
    let top = null;
    for (const j of chord.filter((x) => isB(notes[x].m)).sort((a, b) => notes[b].m - notes[a].m)) {
      col = top !== null && top - wi(notes[j].m) < 5 ? col + 1 : 0;
      top = wi(notes[j].m);
      acc[j] = col;
    }
    const signs = chord.some((j) => isB(notes[j].m)) ? SIGN + col * 0.8 : 0;
    if (before !== null) pace = Math.min(pace, (notes[i].t - before.t) / (ROOM + signs + before.extra));
    before = { t: notes[i].t, extra };
    i = k;
  }
  return { up, side, acc, pace };
}
