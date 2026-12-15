// Checks for loop sections (feature 4). Run: npm test
import assert from 'assert/strict';
import { segment, sectionOf, missesBySection, hotSection, addMisses, markWon, loopInfo, claimDailyStar } from '../src/loops.js';

// Same note builder as game.js (build + mk).
const build = (s) => { let t = 0; return s.split(' ').map((x) => { const [m, b = 1] = x.split(':').map(Number); const n = { m, t: t * 0.7, d: b * 0.7 * 0.92, h: 0 }; t += b; return n; }); };
const sizes = (segs) => segs.map(([a, b]) => b - a);
const covers = (segs, n) => segs[0][0] === 0 && segs[segs.length - 1][1] === n && segs.every((s, i) => i === 0 || s[0] === segs[i - 1][1]);

// Happy Birthday: four phrases of 6, 6, 7 and 6 notes.
const hb = build('67:.75 67:.25 69 67 72 71:2 67:.75 67:.25 69 67 74 72:2 67:.75 67:.25 79 76 72 71 69 77:.75 77:.25 76 72 74 72:2');
assert.deepEqual(segment(hb), [[0, 6], [6, 12], [12, 19], [19, 25]]);
// The game plays it twice in a row (50 notes): the same phrases again.
const hb2 = [...hb, ...hb.map((n) => ({ ...n, t: n.t + 16.8 }))];
assert.deepEqual(segment(hb2), [[0, 6], [6, 12], [12, 19], [19, 25], [25, 31], [31, 37], [37, 44], [44, 50]]);

// No natural breaks: sections of about 8.
const flat = Array.from({ length: 32 }, (_, i) => ({ m: 60, t: i * 0.5, d: 0.4 }));
const fs = segment(flat);
assert.ok(covers(fs, 32));
assert.deepEqual(sizes(fs), [8, 8, 8, 8]);

// Every section has 4-10 notes, sections cover the song, no cut inside a chord.
const chords = [];
for (let i = 0; i < 40; i++) { chords.push({ m: 60, t: i * 0.6, d: 0.5 }); chords.push({ m: 48, t: i * 0.6, d: 0.5 }); }
const cs = segment(chords);
assert.ok(covers(cs, 80));
for (const [a, b] of cs) {
  assert.ok(b - a >= 4 && b - a <= 10, 'size ' + (b - a));
  if (a > 0) assert.notEqual(chords[a].t, chords[a - 1].t);
}
// Long songs and odd lengths.
for (const n of [8, 9, 11, 13, 17, 23, 57, 101]) {
  const ns = Array.from({ length: n }, (_, i) => ({ m: 60 + (i % 5), t: i * 0.5 + (i % 7 === 6 ? 0.6 : 0), d: 0.4 }));
  const s = segment(ns);
  assert.ok(covers(s, n), 'cover ' + n);
  for (const [a, b] of s) assert.ok(b - a >= 4 && b - a <= 10, n + ': size ' + (b - a));
}
// Short songs: one section (the game shows no loop button below 8 notes).
assert.deepEqual(segment(hb.slice(0, 5)), [[0, 5]]);

assert.equal(sectionOf([[0, 6], [6, 12]], 7), 1);
assert.equal(sectionOf([[0, 6]], 9), -1);

// Mistakes per section and the 🔥 section.
const played = hb.map((n, i) => ({ ...n, h: [20, 21, 22].includes(i) ? -1 : 1 }));
const miss = missesBySection(played, segment(hb), [0, 1, 0, 2]);
assert.deepEqual(miss, [0, 1, 0, 5]);
assert.deepEqual(hotSection(miss), { k: 3, hot: true });
assert.deepEqual(hotSection([0, 0]), { k: 0, hot: false });

// Stored data: adds up, stays small, at most 30 songs, newest kept.
const S = {};
addMisses(S, 'a', 'full', [1, 0, 2]);
addMisses(S, 'a', 'full', [1, 1, 0]);
assert.deepEqual(loopInfo(S, 'a', 'full', 3), { miss: [2, 1, 2], won: [0, 0, 0] });
markWon(S, 'a', 'full', 1, 3);
assert.deepEqual(S.loops.a.full.won, [0, 1, 0]);
for (let i = 0; i < 40; i++) addMisses(S, 's' + i, 'full', [1]);
assert.equal(Object.keys(S.loops).length, 30);
assert.ok(S.loops.s39 && !S.loops.a);
addMisses(S, 'x', 'easy', [5000]);
assert.equal(S.loops.x.easy.miss[0], 999);
assert.ok(JSON.stringify(S.loops).length < 5000);

// A section's star: once a day.
const D = {};
assert.equal(claimDailyStar(D, 'd1', 'a|full|1'), true);
assert.equal(claimDailyStar(D, 'd1', 'a|full|1'), false);
assert.equal(claimDailyStar(D, 'd2', 'a|full|1'), true);

console.log('loops: all checks passed');
