// Puts a look on the play screen instead of the drawing of game.js. The playing itself (time, hits, stars) stays in game.js.
// Wraps layout, draw, keyAt, press and restart. With the ordinary look every one of them goes straight to the game.
/* global curS, SONGS, cv, cx, W, H, kh, hitY, notes, pos, mode, playing, pressed, score, showErr */
import { MINE_GROUP, groupOf } from './choice.js';
import { keyUnder, lagOf, measure, nextTime, slide, wanted } from './keys.js';
import { NEED } from '../features/loop-mode.js';

const $ = (s) => document.querySelector(s);
const SLOW = 0.045; // seconds for a frame. Under 20 frames a second the song itself slows down

let entry = null; // the line of registry.js that shows now
let look = null; // its drawing, or null for the ordinary one

// What a look sees. The looks may keep their own things here too.
const g = {
  notes: [], room: [], next: [], long: [], lo: 0, hi: 0, span: 1, // the song
  pos: 0, lag: 0, playing: false, learn: true, labels: true, pressed: new Set(), // from the game
  guess: false, // an uploaded song: the lengths of its notes are a guess
  all: 1, done: 0, over: false, // notes that light, how many did, and whether the song ended
  now: 0, fx: [], // seconds, and what happened just now: { k: 'hit' or 'wrong', m, at, i, n: the note that was hit }
  holds: new Map(), // note -> { auto, at, up }: long notes after their hit at that second. auto: heard by the microphone, up: when the finger left
  W: 0, H: 0, ky: 0, kh: 0, dpr: 1, win: null, aim: null, count: 1, keys: [], // places
  images: {}, art: false, // art: all the pictures are here
  lite: false, // a slow phone: only what is needed
};
let source = null; // the notes that were measured
let carried = 0; // lights from earlier repeats of a practised part
let frameTime = 0;
let wasLooping = false;

const home = () => !!$('#home').firstChild;
const looping = () => { const b = $('#loopbar'); return !!b && b.classList.contains('on'); };
const hits = () => notes.reduce((s, n) => s + (n.h === 1 && !n.ctx ? 1 : 0), 0);

/* ---------- pictures ---------- */
const loaded = new Map(); // address -> Image
function loadImages() {
  g.images = {};
  for (const [name, src] of Object.entries(look.images)) {
    let img = loaded.get(src);
    if (!img) {
      img = new Image();
      img.onload = () => { if (look && home()) window.layout(); }; // paints the still picture before the song starts
      img.onerror = () => loaded.delete(src); // tried again when the next song opens
      img.src = src;
      loaded.set(src, img);
    }
    g.images[name] = img;
  }
}
const ready = () => Object.values(g.images).every((i) => i.complete && i.naturalWidth);

/* ---------- places ---------- */
function takeSong() {
  if (source !== notes) {
    source = notes;
    Object.assign(g, measure(notes), { guess: !!curS && groupOf(curS, SONGS) === MINE_GROUP, win: null, aim: null, fx: [], holds: new Map(), lite: false, lag: 0 });
    carried = 0;
    frameTime = 0;
  }
  const loop = looping();
  g.notes = notes;
  g.pos = pos - g.lag;
  g.playing = playing;
  g.learn = mode === 'learn'; // the song waits for each note
  g.pressed = pressed;
  g.labels = $('#lbl').checked;
  g.done = carried + hits();
  g.all = Math.max(1, notes.filter((n) => !n.ctx).length * (loop ? NEED : 1));
  g.over = !loop && notes.every((n) => n.h);
  // Decided before the first note, so the island never changes in the middle of a song.
  if (home() || pos < -1.9) g.art = ready();
}

function fit() {
  takeSong();
  g.W = W;
  g.H = H;
  g.dpr = Math.min(2, window.devicePixelRatio || 1);
  look.size(g, W, H);
  kh = g.kh;
  hitY = g.ky;
}

// The practice bar stands above the canvas and not on the notes.
function makeRoom(on) {
  wasLooping = on;
  document.body.classList.toggle('look-bar', on);
  window.layout();
}

/* ---------- long notes ---------- */
function hold(note, auto, at) {
  for (const [n, h] of g.holds) if (n.m === note.m && h.up === null) h.up = at; // the same key again ends the note before
  if (g.long[notes.indexOf(note)]) g.holds.set(note, { auto, at, up: null });
}

// The microphone hears only the start of a sound, so its notes run to their end by themselves.
function checkHolds(now) {
  for (const [n, h] of g.holds) if (!h.auto && h.up === null && !pressed.has(n.m)) h.up = now;
}

/* ---------- drawing ---------- */
function tell() { // for the browser checks
  const d = { look: entry.id, art: g.art ? 'flow' : 'code', lit: g.shown, lights: g.lights.length, held: g.heldNow || 0, flying: g.flying || 0 };
  for (const k in d) if (cv.dataset[k] !== String(d[k])) cv.dataset[k] = d[k];
}

function drawLook() {
  const now = performance.now() / 1000;
  const dt = Math.min(0.1, now - g.now);
  g.now = now;
  if (home()) return; // the canvas is covered
  if (looping() !== wasLooping) makeRoom(!wasLooping);
  if (playing) {
    frameTime = frameTime ? frameTime * 0.95 + dt * 0.05 : dt;
    if (pos > 0 && frameTime > SLOW) g.lite = true;
  }
  g.fx = g.fx.filter((f) => now - f.at < 1.2);
  checkHolds(now);
  if (source === notes) g.lag = mode === 'learn' ? lagOf(g.lag, pos, nextTime(g), dt) : 0;
  fit();
  slide(g, dt);
  look.draw(cx, g);
  tell();
}

// If a look fails, the song goes on with the ordinary drawing.
function safely(fn) {
  try { return fn(); } catch (e) {
    showErr('עיצוב: ' + e.message);
    useLook(null);
    return undefined;
  }
}

// e: a line of registry.js, or null for the ordinary drawing. Called when a song opens, never while it plays.
export function useLook(e) {
  const next = (e && e.look) || null;
  if (next) { look = next; loadImages(); }
  if (next && entry === e) return;
  look = next;
  entry = next ? e : null;
  g.stillId = null;
  g.lights = [];
  g.shown = g.heldNow = g.flying = 0;
  source = null;
  wasLooping = false;
  document.body.classList.toggle('look-on', !!look);
  document.body.classList.remove('look-bar');
  $('#cvw').style.background = look ? look.back : '';
  for (const k of ['look', 'art', 'lit', 'lights', 'held', 'flying']) delete cv.dataset[k];
  window.layout();
}

// How wide a white key is, in pixels. null with the ordinary drawing.
export const keyWidth = () => (look && notes.length ? W / g.count : null);

export function installStage() {
  const st = document.createElement('style');
  st.textContent = `
body.look-on #res{background:rgba(12,14,46,.28);text-shadow:0 2px 6px rgba(0,0,0,.6)}
body.look-on #buddy{top:8px;bottom:auto!important;align-items:flex-end}
body.look-bar #cv{top:56px;height:calc(100% - 56px)}
body.look-bar #loopbar{top:3px}
body.look-bar #buddy{top:64px}
@media (max-height:480px){body.look-bar #cv{top:50px;height:calc(100% - 50px)}body.look-bar #loopbar{top:1px}body.look-bar #buddy{top:54px}}
`;
  document.head.append(st);

  const plainLayout = window.layout;
  window.layout = function () {
    plainLayout.apply(this, arguments);
    if (look && notes.length) safely(fit);
  };

  const plainDraw = window.draw;
  window.draw = function () {
    if (!look || !notes.length) return plainDraw.apply(this, arguments);
    return safely(drawLook);
  };

  const plainKeyAt = window.keyAt;
  window.keyAt = function (x, y) {
    return look && notes.length ? keyUnder(g.keys, x, y) : plainKeyAt.apply(this, arguments);
  };

  // A hit sends a light. Any other key wobbles, also when the game says nothing about it. The score is only read.
  const plainPress = window.press;
  window.press = function (m, quiet) {
    if (!look || !score || pressed.has(m)) return plainPress.apply(this, arguments);
    const before = score.hit;
    const early = wanted(g).some((n) => n.m === m); // the right key a moment too soon is not a mistake
    const open = notes.filter((n) => n.m === m && !n.h); // the game does not say which of them was hit
    const r = plainPress.apply(this, arguments);
    const at = performance.now() / 1000;
    if (score.hit > before) {
      const n = open.find((x) => x.h === 1);
      g.fx.push({ k: 'hit', m, at, i: carried + score.hit - 1, n });
      if (n) hold(n, !!quiet, at);
    } else if (!quiet && playing && !early) g.fx.push({ k: 'wrong', m, at });
    return r;
  };

  const plainRestart = window.restart;
  window.restart = function () {
    if (look) {
      carried = looping() && source === notes ? carried + hits() : 0;
      g.fx = [];
      g.holds.clear();
      g.lag = 0;
    }
    return plainRestart.apply(this, arguments);
  };
}
