// Splitting a song into short sections for loop practice (feature 4). Pure functions, tested in scripts/test-loops.mjs.

export const MIN_NOTES = 8; // songs shorter than this get no loop button
const MIN = 4;
const MAX = 10;
const TARGET = 8;
const EPS = 0.01; // notes closer than this start together (a chord)

const median = (xs) => {
  if (!xs.length) return 0;
  const s = [...xs].sort((a, b) => a - b);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
};

// notes: sorted by time, each { t, d, m }. Returns sections as [start, end) index pairs that cover every note.
// Cuts go at natural breaks (a gap 1.5x the median gap, or after a long note), never inside a chord.
// Each section has 4-10 notes; with no natural breaks, sections are about 8 notes.
export function segment(notes) {
  const n = notes.length;
  if (n < MIN_NOTES) return n ? [[0, n]] : [];
  const gaps = [];
  for (let i = 0; i < n - 1; i++) gaps.push(notes[i + 1].t - notes[i].t);
  const medGap = median(gaps.filter((g) => g > EPS)) || 1;
  const medDur = median(notes.map((x) => x.d)) || 1;

  // reward[i]: how good it is to start a new section at note i (i in 1..n-1). -Infinity: inside a chord.
  const reward = new Array(n + 1).fill(0);
  for (let i = 1; i < n; i++) {
    const g = gaps[i - 1];
    if (g <= EPS) { reward[i] = -Infinity; continue; }
    const prev = notes[i - 1];
    const longNote = prev.d > 1.5 * medDur;
    const bigGap = g > 1.5 * medGap;
    // A pitch leap is a weak hint that a new phrase starts here (used to break ties).
    const leap = Number.isFinite(prev.m) && Number.isFinite(notes[i].m) ? 0.01 * Math.min(Math.abs(notes[i].m - prev.m), 12) : 0;
    reward[i] = (bigGap || longNote ? 1 + 0.1 * Math.min(g / medGap, 4) : 0) + leap;
  }

  // Best set of cuts by dynamic programming.
  const best = new Array(n + 1).fill(Infinity);
  const from = new Array(n + 1).fill(-1);
  best[0] = 0;
  for (let i = MIN; i <= n; i++) {
    if (i < n && reward[i] === -Infinity) continue;
    for (let j = Math.max(0, i - MAX); j <= i - MIN; j++) {
      if (best[j] === Infinity) continue;
      const len = i - j;
      const cost = best[j] + 0.15 * Math.abs(len - TARGET) - (i < n ? reward[i] : 0);
      if (cost < best[i]) { best[i] = cost; from[i] = j; }
    }
  }
  if (best[n] === Infinity) return evenSplit(n);
  const out = [];
  for (let i = n; i > 0; i = from[i]) out.unshift([from[i], i]);
  return out;
}

// Fallback (for example, huge chords): equal parts of about 8 notes.
function evenSplit(n) {
  const k = Math.max(1, Math.round(n / TARGET));
  const out = [];
  for (let p = 0; p < k; p++) out.push([Math.round((p * n) / k), Math.round(((p + 1) * n) / k)]);
  return out;
}

// The section that note index i belongs to.
export function sectionOf(segs, i) {
  for (let k = 0; k < segs.length; k++) if (i >= segs[k][0] && i < segs[k][1]) return k;
  return -1;
}

// Mistakes per section after a full play: missed notes (h !== 1) plus wrong presses already counted per section.
export function missesBySection(notes, segs, wrongBySection = []) {
  const out = segs.map((_, k) => Number(wrongBySection[k]) || 0);
  notes.forEach((x, i) => {
    if (x.h === 1) return;
    const k = sectionOf(segs, i);
    if (k >= 0) out[k]++;
  });
  return out;
}

// The section to suggest: most mistakes ever, else the first.
export function hotSection(miss) {
  let k = 0;
  let m = 0;
  (miss || []).forEach((v, i) => { if (v > m) { m = v; k = i; } });
  return { k, hot: m > 0 };
}

const MAX_SONGS = 30;
const CAP = 999;

// Keeps S.loops small: newest songs last, at most 30 songs, small numbers only.
function entry(state, song, key, count) {
  state.loops = state.loops && typeof state.loops === 'object' ? state.loops : {};
  const lv = state.loops[song] || {};
  delete state.loops[song];
  state.loops[song] = lv; // move to the end (most recent)
  const keys = Object.keys(state.loops);
  while (keys.length > MAX_SONGS) delete state.loops[keys.shift()];
  const e = lv[key] && typeof lv[key] === 'object' ? lv[key] : {};
  const fit = (a) => Array.from({ length: count }, (_, i) => Math.min(CAP, Math.max(0, Math.round(Number((a || [])[i]) || 0))));
  e.miss = fit(e.miss);
  e.won = fit(e.won).map((v) => (v ? 1 : 0));
  lv[key] = e;
  return e;
}

export function addMisses(state, song, key, counts) {
  const e = entry(state, song, key, counts.length);
  counts.forEach((v, i) => { e.miss[i] = Math.min(CAP, e.miss[i] + v); });
  return e;
}

export function markWon(state, song, key, k, count) {
  const e = entry(state, song, key, count);
  e.won[k] = 1;
  return e;
}

export function loopInfo(state, song, key, count) {
  const lv = state.loops && state.loops[song];
  const e = lv && lv[key];
  const pad = (a) => Array.from({ length: count }, (_, i) => Number((a || [])[i]) || 0);
  return { miss: pad(e && e.miss), won: pad(e && e.won) };
}

// One star per section per day. state.loopDay = { day, keys: [...] }, at most 50 keys.
export function claimDailyStar(state, day, id) {
  if (!state.loopDay || state.loopDay.day !== day) state.loopDay = { day, keys: [] };
  if (state.loopDay.keys.includes(id)) return false;
  state.loopDay.keys = [...state.loopDay.keys, id].slice(-50);
  return true;
}
