// The short notation the song book is written in, and what turns it into notes. Pure functions, tested in scripts/test-songbook.mjs.
//   e.5   an E for half a beat      f#1  F sharp     bb2  B flat     c'1  the C above     g,1  the G below middle C
//   e/3   a third of a beat (triplet)    r1  a rest     |  a bar line (checked by the test, not played)
const STEP = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
const TOKEN = /^([a-g]|r)([#b]?)([',]?)(\d*\.?\d+|\/\d)$/;

// Returns { notes: [{ m, at, len }], bars: [length of each bar] }, all in beats.
export function read(text) {
  const notes = [];
  const bars = [0];
  let at = 0;
  for (const x of text.trim().split(/\s+/)) {
    if (x === '|') { bars.push(0); continue; }
    const p = TOKEN.exec(x);
    if (!p) throw new Error('bad note: ' + x);
    const len = p[4][0] === '/' ? 1 / +p[4].slice(1) : +p[4];
    if (p[1] !== 'r') {
      const m = 60 + STEP[p[1]] + (p[2] === '#' ? 1 : p[2] === 'b' ? -1 : 0) + (p[3] === "'" ? 12 : p[3] === ',' ? -12 : 0);
      notes.push({ m, at, len });
    }
    at += len;
    bars[bars.length - 1] += len;
  }
  return { notes, bars };
}

// The easy version: one note for each beat, the longest one that starts in it, moved to the start of the beat.
// pickup: beats before the first bar line. beat: 1, or 1.5 in 6/8.
export function onTheBeat(notes, pickup, beat) {
  const picked = new Map();
  for (const n of notes) {
    const k = Math.floor((n.at - pickup) / beat + 1e-6);
    if (k < 0 && pickup < beat) continue; // a short pickup is left out
    const have = picked.get(k);
    if (!have || n.len > have.len + 1e-6) picked.set(k, n);
  }
  const out = [...picked].sort((a, b) => a[0] - b[0]).map(([k, n]) => ({ m: n.m, at: pickup + k * beat, len: n.len }));
  const end = notes[notes.length - 1].at + notes[notes.length - 1].len;
  out.forEach((n, i) => { n.len = Math.max(n.len, Math.min(beat, (i + 1 < out.length ? out[i + 1].at : end) - n.at)); });
  for (let i = 0; i + 1 < out.length; i++) out[i].len = Math.min(out[i].len, out[i + 1].at - out[i].at);
  return out;
}

// Notes for the game: { m, t, d } in seconds from the first note.
export function songNotes(song, easy = false) {
  const { notes, bars } = read(song.notes);
  const full = song.meter[0] * (4 / song.meter[1]);
  const pickup = bars[0] < full - 1e-6 ? bars[0] : 0;
  const list = easy ? onTheBeat(notes, pickup, song.meter[1] === 8 ? 1.5 : 1) : notes;
  const sec = 60 / song.bpm;
  const t0 = list[0].at;
  return list.map((n) => ({ m: n.m + song.up, t: (n.at - t0) * sec, d: n.len * sec * 0.92 }));
}
