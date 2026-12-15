// Checks for the daily quests (feature 3). Run: npm test
import assert from 'assert/strict';
import { pickQuests, questsFor, completeQuests, QSTK } from '../src/features/quests.js';

const all = { twoHands: true, canLevelUp: true, slowSomewhere: true };
const none = { twoHands: false, canLevelUp: false, slowSomewhere: false };

// Same day, same quests; three different ones.
assert.deepEqual(pickQuests('2026-12-15', all), pickQuests('2026-12-15', all));
assert.equal(new Set(pickQuests('2026-12-15', all)).size, 3);
// Over many days, different picks show up.
const seen = new Set();
for (let d = 1; d <= 28; d++) seen.add(pickQuests('2026-12-' + d, all).join());
assert.ok(seen.size > 5);
// Quests that cannot be done are never picked.
for (let d = 1; d <= 28; d++) {
  const ids = pickQuests('2026-11-' + d, none);
  assert.equal(ids.length, 3);
  for (const id of ids) assert.ok(['new', 'three', 'songs3', 'loop'].includes(id), id);
}

// questsFor keeps today's quests and replaces older ones.
const keep = { quests: { day: 'd1', ids: ['x'], done: ['x'] } };
assert.equal(questsFor(keep, 'd1', all), keep.quests);
assert.equal(questsFor(keep, 'd2', all).day, 'd2');
assert.deepEqual(questsFor(keep, 'd2', all).done, []);

// Completing: stars once, then never again for the same quest.
const S = { stars: 10, quests: { day: 'd', ids: ['three', 'new', 'songs3'], done: [], p: [] } };
let r = completeQuests(S, { name: 'a', st: 3 });
assert.deepEqual(r.newly.map((q) => q.id).sort(), ['new', 'three']);
assert.equal(S.stars, 15);
r = completeQuests(S, { name: 'a', st: 3 });
assert.equal(r.newly.length, 0);
assert.equal(S.stars, 15);
completeQuests(S, { name: 'b', st: 1 });
assert.equal(S.quests.done.length, 2);
r = completeQuests(S, { name: 'c', st: 1 });
assert.deepEqual(r.newly.map((q) => q.id), ['songs3']);
assert.equal(r.sticker, QSTK[0]);
assert.deepEqual(S.qStickers, [QSTK[0]]);
assert.equal(S.stars, 18);
// All done: no more stars, no second sticker.
r = completeQuests(S, { name: 'd', st: 3 });
assert.equal(r.sticker, null);
assert.equal(S.qStickers.length, 1);

// Level, hand and speed quests.
const L = { quests: { day: 'd', ids: ['level', 'hand', 'fast'], done: [], p: [] } };
completeQuests(L, { name: 'a', st: 1, level: 'full', startLevel: 'full', hand: 'both', two: true, v: 50 });
assert.deepEqual(L.quests.done, []);
completeQuests(L, { name: 'a', st: 1, level: 'medium', startLevel: 'easy', hand: 'L', two: true, v: 100 });
assert.deepEqual(L.quests.done.sort(), ['fast', 'hand', 'level']);

// The list of songs played today stays small.
const P = { quests: { day: 'd', ids: ['new'], done: ['new'], p: [] } };
for (let i = 0; i < 50; i++) completeQuests(P, { name: 's' + i, st: 1 });
assert.equal(P.quests.p.length, 20);

// The loop quest counts only loop practice, and loop practice counts nothing else.
const Q = { stars: 0, quests: { day: 'd', ids: ['loop', 'new', 'three'], done: [], p: [] } };
let rr = completeQuests(Q, { name: 'a', loopWon: true });
assert.deepEqual(rr.newly.map((q) => q.id), ['loop']);
assert.deepEqual(Q.quests.p, []);
rr = completeQuests(Q, { name: 'a', st: 3 });
assert.deepEqual(rr.newly.map((q) => q.id).sort(), ['new', 'three']);
assert.equal(Q.stars, 8);

console.log('quests: all checks passed');
