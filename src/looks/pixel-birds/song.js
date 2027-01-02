// What the notes of a song look like, and when a bird that sits on a long note flies away. Pure, tested in scripts/test-looks-birds.mjs.
import { nextTime } from '../keys.js';
import { clamp } from '../paint.js';

const LEGATO = 0.92; // a note sounds a little less than its written length
const OVERLAP = 0.15; // a note may run this much into the next one, and still be over when the next one starts
const CHORD = 0.12; // closer than this is one chord played loosely, as in uploaded songs

// One beat, for songs that do not say: the length that takes the most time in the song.
export function beatOf(notes) {
  const sum = {};
  for (const n of notes) {
    const k = Math.round((n.d / LEGATO) * 20);
    sum[k] = (sum[k] || 0) + 1;
  }
  const top = Object.entries(sum).sort((a, b) => b[1] - a[1])[0];
  let beat = (top && top[0] / 20) || 0.6;
  while (beat < 0.38) beat *= 2;
  while (beat > 1.1) beat /= 2;
  return beat;
}

// The shortest time between two notes that follow each other. It decides how much room a bird has.
export function closest(notes) {
  let gap = 9;
  for (let i = 1; i < notes.length; i++) {
    const d = notes[i].t - notes[i - 1].t;
    if (d > CHORD) gap = Math.min(gap, d);
  }
  return gap;
}

// open: a half note or longer. flags: 1 for an eighth, 2 for a sixteenth.
export function shape(d, beat) {
  const b = d / LEGATO / beat;
  if (b >= 3.5) return { open: true, flags: 0, dotted: false };
  if (b >= 2.6) return { open: true, flags: 0, dotted: true };
  if (b >= 1.75) return { open: true, flags: 0, dotted: false };
  if (b >= 1.3) return { open: false, flags: 0, dotted: true };
  if (b >= 0.88) return { open: false, flags: 0, dotted: false };
  if (b >= 0.65) return { open: false, flags: 1, dotted: true };
  return { open: false, flags: b >= 0.4 ? 1 : 2, dotted: false };
}

export const endOf = (g, i) => g.notes[i].t + Math.min(g.notes[i].d, g.next[i]);

// The song may stand still at the next note, a moment before a held one is over. Then it is over too, or the bird would never leave.
// A note that really lasts under the next ones stays.
function isOver(g, i) {
  const end = endOf(g, i);
  const next = nextTime(g);
  return g.pos >= end || (next !== null && g.pos >= next - 0.001 && end - next < OVERLAP);
}

// Birds on long notes. They stay while the note lasts, and h.off is when it ended: its time is over, or the finger left before.
// Gives the notes that are held now.
export function takeOff(g) {
  const held = [];
  for (const [n, h] of g.holds) {
    if (h.off !== undefined) continue;
    const i = g.notes.indexOf(n);
    if (i < 0) continue;
    if (h.up !== null) h.off = h.up;
    else if (isOver(g, i)) h.off = g.now;
    else held.push(n);
  }
  return held;
}

// A hit can come a little before or after its time. The note moves to the line quickly and does not jump there.
export const slip = (g, n, h) => {
  if (h.dx === undefined) h.dx = Math.max((n.t - g.pos) * g.sp, -g.r);
  return h.dx;
};
export const slipNow = (g, n, h, now) => slip(g, n, h) * clamp(1 - (now - h.at) / 0.15, 0, 1);
