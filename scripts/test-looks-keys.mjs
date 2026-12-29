// The keys of the new designs: they span what the song needs, slide in time, and a tap finds the right one.
// Every song of the book (full and easy) and every starter song is played through, as the learn mode does.
import assert from 'assert/strict';
import fs from 'fs';
import { BOOK } from '../src/songbook/songs.js';
import { songNotes } from '../src/songbook/notation.js';
import { isB, wi, lagOf, measure, nextTime, wanted, keyWindow, slide, keysAt, keyUnder } from '../src/looks/keys.js';

const STEP = 1 / 30;
const MIN = 38;
const [Y, H] = [500, 200]; // the keyboard on the canvas

const game = (notes) => {
  const ns = notes.map((n) => ({ m: n.m, t: n.t, d: n.d, h: 0 })).sort((a, b) => a.t - b.t);
  return { ...measure(ns), notes: ns, pos: -2, win: null, aim: null, pressed: new Set() };
};
const melody = (ms, gap = 0.5) => ms.map((m, i) => ({ m, t: i * gap, d: gap * 0.9 }));
const frame = (g, W) => { const count = keyWindow(g, W, MIN); slide(g, STEP); return count; };
const whole = (k, W) => !!k && k.x >= -1 && k.x + k.w <= W + 1;
const keyOf = (g, W, count, m) => keysAt(g, W, count, Y, H).find((k) => k.m === m);
const tap = (keys, k) => keyUnder(keys, k.x + k.w / 2, k.b ? k.y + k.h / 2 : Y + H * 0.85);
// The midi numbers in what wanted() gives: a Set, a Map or a list, of numbers or of notes.
const midis = (w) => (w[Symbol.iterator] ? [...w] : Object.keys(w)).map((x) => (Array.isArray(x) ? +x[0] : x && typeof x === 'object' ? x.m : +x));

// White and black, and the count of white keys.
assert.deepEqual([60, 61, 62, 63, 64, 65, 66, 67, 68, 69, 70, 71].map((m) => !!isB(m)), [0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0].map(Boolean));
assert.deepEqual([62, 64, 65, 67, 69, 71, 72, 84, 48].map((m) => wi(m) - wi(60)), [1, 2, 3, 4, 5, 6, 7, 14, -7]);

// The microphone: the clock runs past the note that waits, and the picture does not. After the hit it catches up, never backwards.
{
  assert.equal(lagOf(0, 1, 1.2, STEP), 0);
  assert.equal(lagOf(0, 1.5, 1.2, STEP), 1.5 - 1.2);
  let lag = 0;
  let before = -1;
  for (let pos = 0, hit = false; pos < 4; hit = hit || pos >= 1.3, pos = hit ? pos + STEP : Math.min(1.3, pos + STEP)) {
    lag = lagOf(lag, pos, hit ? null : 1, STEP);
    assert(pos - lag >= before && (hit || pos - lag <= 1 + 1e-9));
    before = pos - lag;
  }
  assert.equal(lag, 0);
}

// The time to the nearest and to the next note of the same pitch.
{
  const r = measure([{ m: 60, t: 0, d: 1, h: 0 }, { m: 62, t: 1, d: 1, h: 0 }, { m: 60, t: 2, d: 0.4, h: 0 }, { m: 60, t: 2.5, d: 1, h: 0 }]);
  assert(r.lo <= wi(60) && r.hi >= wi(62), 'the range covers the song');
  assert.deepEqual([...r.room], [2, 9, 0.5, 0.5]);
  assert.equal(r.next[0], 2);
  assert.equal(r.next[2], 0.5);
}

// Long notes: against the usual note of the song, and any note of more than a second.
{
  const long = (ds) => measure(ds.map((d, i) => ({ m: 60 + i, t: i * 3, d, h: 0 }))).long;
  assert.deepEqual(long([0.6, 0.6, 1.2, 0.3]), [false, false, true, false]);
  assert.deepEqual(long([0.3, 0.3, 0.45, 0.6]), [false, false, true, true]);
  assert.deepEqual(long([2, 2, 2]), [true, true, true]);
}

// Plays a song to its end. Returns how often the keys moved and the longest wait for a key.
function play(what, notes, W) {
  const g = game(notes);
  let moves = 0;
  let longest = 0;
  let hold = 0;
  let count = 0;
  const step = () => {
    const before = g.win;
    count = frame(g, W);
    assert(count >= 1 && W / count >= MIN - 0.5, `${what}: keys of ${W / count}px`);
    if (before !== null && Math.abs(g.win - before) > 1e-6) {
      moves++;
      assert(!g.pressed.size, `${what}: the keys moved under a finger at ${g.pos.toFixed(2)}`);
      assert(count < g.hi - g.lo + 1, `${what}: the whole song fits, but the keys moved at ${g.pos.toFixed(2)}`);
    }
    if (hold && --hold === 0) g.pressed.clear();
  };
  for (const n of g.notes) {
    while (g.pos < n.t) { g.pos = Math.min(n.t, g.pos + STEP); step(); }
    assert(Math.abs(nextTime(g) - n.t) < 1e-6, `${what}: the next note is at ${n.t}, not ${nextTime(g)}`);
    assert(midis(wanted(g)).includes(n.m), `${what}: ${n.m} is wanted at ${n.t}`);
    hold = 0;
    g.pressed.clear(); // the finger is up before the next key
    let waited = 0;
    while (!whole(keyOf(g, W, count, n.m), W) && waited < 1) { waited += STEP; step(); }
    longest = Math.max(longest, waited);
    const keys = keysAt(g, W, count, Y, H);
    const k = keys.find((x) => x.m === n.m);
    assert(whole(k, W), `${what}: ${n.m} at ${n.t.toFixed(2)} is not on the screen after a second ${JSON.stringify(k)}`);
    assert.equal(!!k.b, isB(n.m), `${what}: the colour of ${n.m}`);
    assert.equal(tap(keys, k), n.m, `${what}: a tap on ${n.m} at ${n.t.toFixed(2)}`);
    n.h = 1;
    g.pressed.add(n.m);
    hold = 3;
  }
  return { moves, longest };
}

// The starter songs, read out of the game script.
const js = fs.readFileSync(new URL('../public/game.js', import.meta.url), 'utf8');
const SONGS = JSON.parse(/^const SONGS=(\[\[.*\]\]);$/m.exec(js)[1].replace(/'/g, '"'));
const REPS = JSON.parse(/^const REPS=(\{.*\});$/m.exec(js)[1].replace(/'/g, '"'));
assert(SONGS.length >= 7, 'the starter songs were found');
const starter = ([name, , text]) => {
  let t = 0;
  return Array(REPS[name] || 1).fill(text).join(' ').split(' ').map((x) => {
    const [m, b = 1] = x.split(':').map(Number);
    const n = { m, t: t * 0.7, d: b * 0.7 * 0.92 };
    t += b;
    return n;
  });
};

const all = [
  ...SONGS.map((s) => [s[0], starter(s)]),
  ...BOOK.flatMap((s) => [[s.id, songNotes(s)], [s.id + ' easy', songNotes(s, true)]]),
];
let longest = 0;
let moving = 0;
for (const W of [320, 390, 844]) {
  for (const [name, notes] of all) {
    const r = play(`${name} at ${W}`, notes, W);
    longest = Math.max(longest, r.longest);
    if (r.moves) moving++;
  }
}

// Three octaves up and down do not fit a phone: the keys slide, and every note is still reached.
const up = [48, 50, 52, 53, 55, 57, 59, 60, 62, 64, 65, 67, 69, 71, 72, 74, 76, 77, 79, 81, 83, 84];
const wide = melody([...up, ...[...up].reverse()]);
assert(play('three octaves', wide, 390).moves > 10, 'a wide song slides');

// A song that fits stays still.
assert.equal(play('five notes', melody([60, 62, 64, 65, 67, 65, 64, 62, 60]), 390).moves, 0);

// A finger on a key stops the slide, and lifting it lets the keys go on.
{
  const g = game(wide);
  for (let i = 0; i < 30; i++) frame(g, 390);
  const top = g.notes.findIndex((n) => n.m === 84);
  g.notes.slice(0, top).forEach((n) => { n.h = 1; });
  g.pos = g.notes[top].t - 0.5;
  g.pressed.add(48);
  const at = g.win;
  for (let i = 0; i < 30; i++) frame(g, 390);
  assert.equal(g.win, at, 'nothing slides while a key is pressed');
  g.pressed.clear();
  let count = 0;
  for (let i = 0; i < 45; i++) { g.pos = Math.min(g.notes[top].t, g.pos + STEP); count = frame(g, 390); }
  assert.notEqual(g.win, at, 'the keys go on after the finger is up');
  assert(whole(keyOf(g, 390, count, 84), 390), 'the high note arrived');
}

// Turning the phone in the middle of a song: the wanted key is on the screen both ways.
{
  const g = game(wide);
  const top = g.notes.findIndex((n) => n.m === 84);
  g.notes.slice(0, top).forEach((n) => { n.h = 1; });
  g.pos = g.notes[top].t;
  for (const W of [390, 844, 390, 320]) {
    let count = 0;
    for (let i = 0; i < 30; i++) count = frame(g, W);
    const keys = keysAt(g, W, count, Y, H);
    const k = keys.find((x) => x.m === 84);
    assert(whole(k, W) && tap(keys, k) === 84, 'after turning to ' + W);
  }
}

// Outside the keyboard there is no key.
{
  const g = game(wide);
  const keys = keysAt(g, 390, frame(g, 390), Y, H);
  assert.equal(keyUnder(keys, 100, Y - 20), null);
}

console.log(`looks-keys: all checks passed (${all.length} songs at 3 widths, ${moving} of them slide, longest wait ${longest.toFixed(2)}s)`);
