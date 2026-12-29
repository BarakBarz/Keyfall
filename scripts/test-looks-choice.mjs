// Checks for the design picked for each journey (src/looks/choice.js). Run: npm test
import assert from 'assert/strict';
import { BOOK } from '../src/songbook/songs.js';
import { keyOf } from '../src/songbook/key.js';
import { DEFAULT, MINE_GROUP, groupOf, pickedLook, chooseLook, mergeLooks, sameLooks } from '../src/looks/choice.js';

const starters = [['א', '🐣', ''], ['ב', '⭐', '']];

assert.equal(DEFAULT, 'today');
assert.equal(MINE_GROUP, 'mine');

// The group of a song: its journey, or 'mine'. An upload with the name of a starter song is still an upload.
for (const s of BOOK) assert.equal(groupOf({ n: keyOf(s), e: s.emoji, book: s }, starters), s.topic);
assert.equal(groupOf({ n: 'א', e: '🐣' }, starters), 'first');
assert.equal(groupOf({ n: 'ב', e: '⭐' }, starters), 'first');
assert.equal(groupOf({ n: 'א', e: '🎵' }, starters), 'mine');
assert.equal(groupOf({ n: BOOK[0].name, e: '🎵' }, starters), 'mine');
assert.equal(groupOf(null, starters), 'mine');

// Reading a choice. Junk is the same as no choice.
assert.equal(pickedLook({ looks: { first: { look: 'flow', at: 1 } } }, 'first'), 'flow');
assert.equal(pickedLook({ looks: { first: { look: 'flow', at: 1 } } }, 'kids'), null);
for (const state of [null, undefined, {}, { looks: null }, { looks: 'x' }, { looks: 5 }, { looks: [] }]) assert.equal(pickedLook(state, 'first'), null);
for (const entry of [null, 'flow', 5, [], {}, { look: 5 }, { look: null }, { look: '' }]) assert.equal(pickedLook({ looks: { first: entry } }, 'first'), null);
for (const name of ['toString', 'constructor', '__proto__']) assert.equal(pickedLook({ looks: {} }, name), null);
assert.equal(pickedLook({ looks: Object.create({ first: { look: 'flow', at: 1 } }) }, 'first'), null);
assert.equal(pickedLook(Object.create({ looks: { first: { look: 'flow', at: 1 } } }), 'first'), null);

// Choosing: other groups and the rest of the progress stay.
{
  const S = { stars: 4 };
  chooseLook(S, 'first', 'flow', 100);
  chooseLook(S, 'mine', 'night', 50);
  assert.deepEqual(S, { stars: 4, looks: { first: { look: 'flow', at: 100 }, mine: { look: 'night', at: 50 } } });
  chooseLook(S, 'first', 'today', 200);
  assert.deepEqual(S.looks.first, { look: 'today', at: 200 });
  // The clock is behind, or two choices in the same moment: the new one is still later.
  chooseLook(S, 'first', 'night', 10);
  assert.deepEqual(S.looks.first, { look: 'night', at: 201 });
  chooseLook(S, 'first', 'flow', 201);
  assert.deepEqual(S.looks.first, { look: 'flow', at: 202 });
  assert.equal(pickedLook(S, 'first'), 'flow');
  assert.equal(pickedLook(S, 'mine'), 'night');
}
{
  const before = Date.now();
  const S = {};
  chooseLook(S, 'kids', 'flow');
  assert.ok(S.looks.kids.at >= before && S.looks.kids.at <= Date.now());
}
// Choosing over junk repairs it.
for (const looks of [null, 'x', [], { first: 5 }, { first: { look: 5, at: 999 } }, { first: { look: 'night', at: 'soon' } }]) {
  const S = { looks };
  chooseLook(S, 'first', 'flow', 7);
  assert.deepEqual(S.looks, { first: { look: 'flow', at: 7 } });
}

// Merging: the later choice wins in each group, in any order, and the inputs stay as they were.
{
  const a = { first: { look: 'flow', at: 5 }, kids: { look: 'today', at: 9 }, folk: { look: 'from-the-future', at: 1 } };
  const b = { first: { look: 'night', at: 6 }, kids: { look: 'flow', at: 8 }, mine: { look: 'night', at: 2 } };
  const copy = structuredClone([a, b]);
  const want = { first: { look: 'night', at: 6 }, kids: { look: 'today', at: 9 }, folk: { look: 'from-the-future', at: 1 }, mine: { look: 'night', at: 2 } };
  const m = mergeLooks(a, b);
  assert.deepEqual(m, want);
  assert.deepEqual(mergeLooks(b, a), want);
  m.first.look = 'changed';
  m.folk.look = 'changed';
  assert.deepEqual([a, b], copy);
}
// The same time on both sides: one answer, whichever side is first.
{
  const x = { first: { look: 'flow', at: 5 } };
  const y = { first: { look: 'night', at: 5 } };
  assert.deepEqual(mergeLooks(x, y), mergeLooks(y, x));
}
// Junk is dropped and never beats a real choice. A choice with a bad time is kept, as the oldest.
{
  const good = { first: { look: 'flow', at: 5 } };
  for (const junk of [null, undefined, 'x', 5, [], {}, { first: null }, { first: { look: 5, at: 99 } }, { kids: 'x' }]) {
    assert.deepEqual(mergeLooks(good, junk), good);
    assert.deepEqual(mergeLooks(junk, good), good);
  }
  assert.deepEqual(mergeLooks(null, undefined), {});
  for (const at of [undefined, null, '99', NaN, Infinity, 1e300]) {
    assert.deepEqual(mergeLooks({ first: { look: 'night', at } }, good), good);
    assert.deepEqual(mergeLooks({ first: { look: 'night', at } }, {}), { first: { look: 'night', at: 0 } });
  }
}
// A choice made on a phone with a slow clock wins after a merge.
{
  const account = { first: { look: 'flow', at: 1000 } };
  const S = { looks: mergeLooks({}, account) };
  chooseLook(S, 'first', 'night', 3);
  assert.equal(mergeLooks(account, S.looks).first.look, 'night');
  assert.equal(mergeLooks(S.looks, account).first.look, 'night');
}

// Equal choices: the order of the groups and junk do not matter, the design and the time do.
{
  const a = { first: { look: 'flow', at: 1 }, kids: { look: 'night', at: 2 } };
  assert.ok(sameLooks(a, { kids: { look: 'night', at: 2 }, first: { look: 'flow', at: 1 } }));
  assert.ok(sameLooks(a, { ...a, folk: 'junk' }));
  assert.ok(sameLooks(undefined, {}));
  assert.ok(sameLooks('x', null));
  assert.ok(!sameLooks(a, { first: a.first }));
  assert.ok(!sameLooks({ first: a.first }, a));
  assert.ok(!sameLooks({ first: a.first }, { kids: a.first }));
  assert.ok(!sameLooks(a, { ...a, first: { look: 'night', at: 1 } }));
  assert.ok(!sameLooks(a, { ...a, first: { look: 'flow', at: 3 } }));
}

console.log('looks choice: all checks passed');
