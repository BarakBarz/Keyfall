// Merges two copies of the game progress (S): the one on this phone and the one in the account.
// The side with more stars is the base, as before, so stars and stickers never go down.
// Progress that only grows is then combined from both sides, so nothing done on one phone is lost on the other.
import { mergeLooks } from './looks/choice.js';
import { mergeTrips } from './trip.js';

const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);

// 'YYYY-M-D' -> a number that sorts by date. Bad input sorts first.
export function dayNum(d) {
  const p = String(d || '').split('-').map(Number);
  if (p.length !== 3 || p.some((x) => !Number.isFinite(x))) return -1;
  return p[0] * 10000 + p[1] * 100 + p[2];
}

function union(a, b) {
  const out = [];
  for (const x of [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])]) if (!out.includes(x)) out.push(x);
  return out;
}

// Best stars per song.
function maxSongs(a, b) {
  const out = { ...(isObj(a) ? a : {}) };
  if (isObj(b)) for (const [k, v] of Object.entries(b)) out[k] = Math.max(Number(out[k]) || 0, Number(v) || 0);
  return out;
}

// Numbers element by element: the larger one wins.
function maxArr(a, b) {
  const x = Array.isArray(a) ? a : [];
  const y = Array.isArray(b) ? b : [];
  return Array.from({ length: Math.max(x.length, y.length) }, (_, i) => Math.max(Number(x[i]) || 0, Number(y[i]) || 0));
}

// S.loops[song][level] = { miss: [...], won: [...] }: the larger value per section.
function maxLoops(a, b) {
  const out = {};
  for (const src of [a, b]) {
    if (!isObj(src)) continue;
    for (const [song, lv] of Object.entries(src)) {
      if (!isObj(lv)) continue;
      out[song] = out[song] || {};
      for (const [level, v] of Object.entries(lv)) {
        if (!isObj(v)) continue;
        const o = out[song][level] || {};
        const m = { ...o, ...v };
        for (const k of new Set([...Object.keys(o), ...Object.keys(v)])) {
          if (Array.isArray(o[k]) || Array.isArray(v[k])) m[k] = maxArr(o[k], v[k]);
        }
        out[song][level] = m;
      }
    }
  }
  return out;
}

// Quests of the same day: done lists are combined. Different days: the later day wins.
function mergeQuests(a, b) {
  if (!isObj(a)) return isObj(b) ? b : undefined;
  if (!isObj(b)) return a;
  const da = dayNum(a.day);
  const db = dayNum(b.day);
  if (da !== db) return da > db ? a : b;
  return { ...a, done: union(a.done, b.done), p: union(a.p, b.p).slice(-20) };
}

export function mergeProgress(local, remote) {
  if (!isObj(remote)) return { ...(local || {}) };
  if (!isObj(local)) return { ...remote };
  // Same rule as before: the account wins when it has at least as many stars.
  const remoteBase = (Number(remote.stars) || 0) >= (Number(local.stars) || 0);
  const base = remoteBase ? remote : local;
  const out = { ...base };
  // speeds, levels, hands, buddy and the rest come from the base.
  out.songs = maxSongs(local.songs, remote.songs);
  // From the whole progress and not from out: a side with no trip is worked out from its own stars.
  if (local.trip || remote.trip) out.trip = mergeTrips(local, remote);
  if (local.loops || remote.loops) out.loops = maxLoops(local.loops, remote.loops);
  if (local.qStickers || remote.qStickers) out.qStickers = union(base.qStickers, remoteBase ? local.qStickers : remote.qStickers);
  const q = remoteBase ? mergeQuests(remote.quests, local.quests) : mergeQuests(local.quests, remote.quests);
  if (q) out.quests = q;
  // The design of each journey: the later choice, whichever side has more stars.
  if (local.looks || remote.looks) out.looks = mergeLooks(local.looks, remote.looks);
  return out;
}
