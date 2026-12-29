// Checks for mergeProgress (src/progress-merge.js). Run: npm test
// Rule zero: a merge never lowers stars, best stars per song, or stickers.
import assert from 'assert/strict';
import { mergeProgress, dayNum } from '../src/progress-merge.js';
import { songsOf } from '../src/journeys.js';

const D1 = '2026-12-14';
const D2 = '2026-12-15';

// Base: the side with more stars (the account wins a tie, as before).
{
  const m = mergeProgress({ stars: 10, speed: 50, buddy: '🦖' }, { stars: 20, speed: 100, buddy: '🐱' });
  assert.equal(m.stars, 20);
  assert.equal(m.speed, 100);
  assert.equal(m.buddy, '🐱');
  const t = mergeProgress({ stars: 5, levels: { a: 'easy' } }, { stars: 5, levels: { a: 'full' } });
  assert.equal(t.levels.a, 'full');
  const l = mergeProgress({ stars: 30, speeds: { a: 50 }, hands: { a: 'L' } }, { stars: 2, speeds: { a: 100 }, hands: { a: 'R' } });
  assert.deepEqual(l.speeds, { a: 50 });
  assert.deepEqual(l.hands, { a: 'L' });
}

// songs: best per song from both sides.
{
  const m = mergeProgress({ stars: 1, songs: { a: 3, b: 1 } }, { stars: 9, songs: { a: 1, c: 2 } });
  assert.deepEqual(m.songs, { a: 3, b: 1, c: 2 });
}

// quests: same day -> done combined; different days -> later day wins.
{
  const same = mergeProgress(
    { stars: 13, quests: { day: D2, ids: ['new', 'three', 'songs3'], done: ['new'], p: ['x'] } },
    { stars: 20, quests: { day: D2, ids: ['new', 'three', 'songs3'], done: ['three'], p: ['y'] } },
  );
  assert.deepEqual(same.quests.done.sort(), ['new', 'three']);
  assert.deepEqual(same.quests.p.sort(), ['x', 'y']);
  assert.equal(same.stars, 20);

  const later = mergeProgress(
    { stars: 1, quests: { day: D2, ids: ['a'], done: ['a'] } },
    { stars: 50, quests: { day: D1, ids: ['b'], done: [] } },
  );
  assert.equal(later.quests.day, D2);
  assert.deepEqual(later.quests.done, ['a']);

  // Day '2026-12-9' is before '2026-12-10' (numbers, not text).
  assert.ok(dayNum('2026-12-10') > dayNum('2026-12-9'));
  const nine = mergeProgress({ stars: 9, quests: { day: '2026-12-9', ids: ['a'], done: [] } }, { stars: 1, quests: { day: '2026-12-10', ids: ['b'], done: ['b'] } });
  assert.equal(nine.quests.day, '2026-12-10');

  // Quests on one side only are kept.
  assert.equal(mergeProgress({ stars: 1, quests: { day: D2, ids: ['a'], done: ['a'] } }, { stars: 9 }).quests.day, D2);
}

// The phone-A / phone-B story from the spec: a quest done on A stays done after signing in on B with more stars,
// so B cannot award its stars again.
{
  const A = { stars: 13, quests: { day: D2, ids: ['new', 'three', 'songs3'], done: ['three'] } };
  const B = { stars: 40, quests: { day: D2, ids: ['new', 'three', 'songs3'], done: [] } };
  assert.ok(mergeProgress(B, A).quests.done.includes('three'));
  assert.ok(mergeProgress(A, B).quests.done.includes('three'));
}

// qStickers: union, never fewer.
{
  const m = mergeProgress({ stars: 1, qStickers: ['🏅', '🌟'] }, { stars: 9, qStickers: ['🏅', '🍀'] });
  assert.deepEqual(m.qStickers.sort(), ['🌟', '🍀', '🏅'].sort());
}

// loops: the larger number per section.
{
  const m = mergeProgress(
    { stars: 1, loops: { a: { full: { miss: [0, 5, 1], won: [1, 0] } } } },
    { stars: 9, loops: { a: { full: { miss: [2, 1], won: [0, 0, 1] }, easy: { miss: [1] } }, b: { full: { miss: [3] } } } },
  );
  assert.deepEqual(m.loops.a.full, { miss: [2, 5, 1], won: [1, 0, 1] });
  assert.deepEqual(m.loops.a.easy, { miss: [1] });
  assert.deepEqual(m.loops.b.full, { miss: [3] });
}

// looks: the later choice wins in each journey, also from the side with fewer stars.
{
  const few = { stars: 1, looks: { first: { look: 'flow', at: 20 }, kids: { look: 'today', at: 1 } } };
  const many = { stars: 90, looks: { first: { look: 'night', at: 10 }, kids: { look: 'night', at: 2 } } };
  const want = { first: { look: 'flow', at: 20 }, kids: { look: 'night', at: 2 } };
  assert.deepEqual(mergeProgress(few, many).looks, want);
  assert.deepEqual(mergeProgress(many, few).looks, want);
  assert.equal(mergeProgress(few, many).stars, 90);
  // One side only: the other phone has an old version, or nothing was picked there yet.
  for (const other of [{ stars: 0 }, { stars: 200 }]) {
    assert.deepEqual(mergeProgress(few, other).looks, few.looks);
    assert.deepEqual(mergeProgress(other, few).looks, few.looks);
  }
  // Nothing picked anywhere: no empty field is added.
  assert.ok(!('looks' in mergeProgress({ stars: 1 }, { stars: 2 })));
}

// trip: songs passed in a journey on either phone. A side from before the trip is worked out from its own stars.
{
  const [k0, k1, k2, k3] = songsOf('kids', []).map((s) => s.key);
  const few = { stars: 2, songs: { [k0]: 1, [k3]: 1 }, trip: { [k0]: 1 } };
  const many = { stars: 90, songs: { [k0]: 3, [k1]: 3, [k3]: 3 } };
  for (const m of [mergeProgress(few, many), mergeProgress(many, few)]) {
    assert.deepEqual(m.trip, { [k0]: 1, [k1]: 1 }, 'the star after the gap opens nothing');
    assert.deepEqual(m.songs, { [k0]: 3, [k1]: 3, [k3]: 3 }, 'and is still a star');
  }
  // The stars of both phones together have no gap, but no phone passed the third song in the journey.
  const a = { stars: 1, songs: { [k0]: 1, [k1]: 1 }, trip: { [k0]: 1, [k1]: 1 } };
  assert.deepEqual(mergeProgress(a, { stars: 5, songs: { [k2]: 3 }, trip: {} }).trip, a.trip);
  assert.deepEqual(mergeProgress(a, { stars: 5, songs: { [k2]: 3 } }).trip, a.trip);
  // Two phones from before the trip: it is worked out when the home screen is drawn.
  assert.ok(!('trip' in mergeProgress({ stars: 1 }, { stars: 2 })));
}

// Bad or missing input never throws and keeps the other side.
{
  assert.deepEqual(mergeProgress({ stars: 3 }, null), { stars: 3 });
  assert.equal(mergeProgress(null, { stars: 3 }).stars, 3);
  const m = mergeProgress({ stars: 2, songs: 'junk', quests: 5, qStickers: 'x', loops: [] }, { stars: 1, songs: { a: 2 } });
  assert.equal(m.stars, 2);
  assert.deepEqual(m.songs, { a: 2 });
}

// Never lower: random cases.
{
  let seed = 7;
  const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; };
  const side = () => ({
    stars: rnd(100),
    songs: { a: rnd(4), b: rnd(4) },
    qStickers: ['🏅', '🌟', '🍀'].filter(() => rnd(2)),
    quests: { day: D2, ids: ['new', 'three', 'songs3'], done: ['new', 'three', 'songs3'].filter(() => rnd(2)) },
  });
  for (let i = 0; i < 500; i++) {
    const x = side();
    const y = side();
    const m = mergeProgress(x, y);
    assert.ok(m.stars >= x.stars && m.stars >= y.stars);
    for (const k of ['a', 'b']) assert.ok(m.songs[k] >= x.songs[k] && m.songs[k] >= y.songs[k]);
    for (const s of [...x.qStickers, ...y.qStickers]) assert.ok(m.qStickers.includes(s));
    for (const d of [...x.quests.done, ...y.quests.done]) assert.ok(m.quests.done.includes(d));
  }
}

console.log('merge: all checks passed');
