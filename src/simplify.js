// Simplify engine: turns any list of notes into something a child can play.
// A note is {m: midi number, t: start seconds, d: duration seconds, a?: loudness 0..1, r?: right hand}.

const OVERTONES = [12, 19, 24, 28, 31, 34, 36];
const SAME_TIME = 0.08;

// Remove notes that are only overtones of a louder note sounding at the same moment.
// Tested on 7 songs: keeps the real melody even with accompaniment underneath.
export function removeOvertones(notes) {
  if (!notes.some((n) => typeof n.a === 'number')) return notes.slice();
  return notes.filter(
    (n) =>
      !notes.some(
        (o) =>
          o !== n &&
          Math.abs(n.t - o.t) < SAME_TIME &&
          OVERTONES.includes(n.m - o.m) &&
          (o.a ?? 0) >= (n.a ?? 0) * 1.6
      )
  );
}

// Keep one note per moment: the highest one (that is usually the melody).
export function topNotes(notes, lowest = 55) {
  const out = [];
  for (const n of [...notes].filter((x) => x.m >= lowest).sort((a, b) => a.t - b.t)) {
    const last = out[out.length - 1];
    if (last && Math.abs(n.t - last.t) < SAME_TIME) {
      if (n.m > last.m) out[out.length - 1] = n;
    } else out.push(n);
  }
  return out;
}

// Drop very short notes and merge them into the note before.
export function dropFast(notes, minLen) {
  const out = [];
  for (const n of notes) {
    const last = out[out.length - 1];
    const gap = last ? n.t - last.t : Infinity;
    if (last && gap < minLen) {
      last.d = Math.max(last.d, n.t + n.d - last.t);
      continue;
    }
    out.push({ ...n });
  }
  for (let i = 0; i < out.length - 1; i++) out[i].d = Math.min(out[i].d, out[i + 1].t - out[i].t);
  return out;
}

// Snap start times to a quarter of the typical gap between notes.
export function quantize(notes) {
  if (notes.length < 4) return notes.map((n) => ({ ...n }));
  const gaps = [];
  for (let i = 1; i < notes.length; i++) gaps.push(notes[i].t - notes[i - 1].t);
  gaps.sort((a, b) => a - b);
  const beat = gaps[Math.floor(gaps.length / 2)];
  if (!(beat > 0.05)) return notes.map((n) => ({ ...n }));
  const grid = beat / 2;
  const t0 = notes[0].t;
  return notes.map((n) => ({ ...n, t: t0 + Math.round((n.t - t0) / grid) * grid }));
}

// Move the song and fold far notes by octaves so everything fits in `span` semitones
// starting at middle C (60).
export function fitRange(notes, span) {
  if (!notes.length) return [];
  // Prefer keeping the song's own key: a shift must bring clearly more notes inside.
  let best = 0, bestScore = -Infinity;
  for (let shift = -24; shift <= 24; shift++) {
    const inside = notes.filter((n) => n.m + shift >= 60 && n.m + shift <= 60 + span).length;
    const score = inside - (Math.abs(shift) * notes.length) / 120;
    if (score > bestScore) {
      best = shift;
      bestScore = score;
    }
  }
  return notes.map((n) => {
    let m = n.m + best;
    while (m < 60) m += 12;
    while (m > 60 + span) m -= 12;
    if (m < 60) m += 12; // span shorter than an octave: stay inside from below
    return { ...n, m };
  });
}

export const LEVELS = {
  easy: { label: 'קל' },
  medium: { label: 'בינוני' },
  full: { label: 'מלא' },
};

// The one entry point the app uses.
export function simplify(notes, level = 'medium') {
  const clean = removeOvertones(notes).sort((a, b) => a.t - b.t);
  if (level === 'full') return clean.map((n) => ({ ...n }));
  const melody = quantize(topNotes(clean));
  if (level === 'medium') return fitRange(dropFast(melody, 0.15), 12).map((n) => ({ ...n, r: true }));
  return fitRange(dropFast(melody, 0.3), 7).map((n) => ({ ...n, r: true }));
}
