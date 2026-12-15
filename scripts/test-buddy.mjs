// Checks for the buddy (feature 2). Run: npm test
import assert from 'assert/strict';
import { buddyOf, react, finishLine, DEFAULT_BUDDY } from '../src/features/buddy.js';

const STK = [['🐣', 0], ['🦖', 5], ['🚀', 10]];
assert.equal(buddyOf({ stars: 0 }, STK), DEFAULT_BUDDY);
assert.equal(buddyOf({ stars: 7, buddy: '🦖' }, STK), '🦖');
assert.equal(buddyOf({ stars: 7, buddy: '🚀' }, STK), DEFAULT_BUDDY); // locked sticker falls back to the owl
assert.equal(buddyOf({ stars: 99, buddy: '👽' }, STK), DEFAULT_BUDDY); // unknown sticker
assert.equal(buddyOf({ stars: 0, buddy: DEFAULT_BUDDY }, STK), DEFAULT_BUDDY);

// Hits: quiet most of the time, a line every 8 hits, and on combos 5/10/20.
const t = { hits: 0, wrong: 0 };
const said = [];
for (let i = 1; i <= 20; i++) said.push(react(t, true, i, 0));
assert.equal(said.filter(Boolean).length, 5); // combo 5, hit 8, combo 10, hit 16, combo 20
assert.match(said[4].text, /5/);
assert.equal(said[7].text, 'מעולה!');
assert.match(said[19].text, /20/);
assert.equal(said[0], null);

// Mistakes: only after 2 in a row, and a hit resets the count.
const u = { hits: 0, wrong: 0 };
assert.equal(react(u, false, 0), null);
assert.ok(react(u, false, 0));
assert.equal(react(u, false, 0), null); // a third one stays quiet
react(u, true, 1);
assert.equal(react(u, false, 0), null);

assert.equal(finishLine(3).anim, 'dance');
assert.ok(finishLine(1).text);

console.log('buddy: all checks passed');
