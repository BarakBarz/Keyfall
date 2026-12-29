// Which design ("look") the child picked for each journey. Pure functions, tested in scripts/test-looks-choice.mjs.
// S.looks = { [group]: { look, at } }: a group is a journey, or 'mine' for everything outside one. at is when it was picked.
import { journeyOf } from '../journeys.js';

export const DEFAULT = 'today';
export const MINE_GROUP = 'mine';

const isObj = (x) => x && typeof x === 'object' && !Array.isArray(x);
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k); // Object.hasOwn is missing on older phones
const own = (o, k) => (isObj(o) && has(o, k) ? o[k] : undefined);

// A saved choice in a clean form, or null for junk. A time that cannot be trusted counts as the oldest.
function clean(x) {
  const look = own(x, 'look');
  if (typeof look !== 'string' || !look) return null;
  const at = own(x, 'at');
  return { look, at: Number.isSafeInteger(at) ? at : 0 };
}

export const groupOf = (song, starters) => journeyOf(song, starters) || MINE_GROUP;

export function pickedLook(state, group) {
  const c = clean(own(own(state, 'looks'), group));
  return c && c.look;
}

// Always newer than the choice it replaces, so a phone with a slow clock does not lose the new one in a merge.
export function chooseLook(state, group, look, now = Date.now()) {
  if (!isObj(own(state, 'looks'))) state.looks = {};
  const prev = clean(own(state.looks, group));
  state.looks[group] = { look, at: prev ? Math.max(now, prev.at + 1) : now };
}

// Same time on both sides: the order of the names decides, so every phone ends with the same design.
const wins = (x, y) => x.at > y.at || (x.at === y.at && x.look > y.look);

// The later choice wins in each group. Names this version does not know are kept: another phone may be newer.
export function mergeLooks(a, b) {
  const out = new Map();
  for (const side of [a, b]) {
    if (!isObj(side)) continue;
    for (const [group, x] of Object.entries(side)) {
      const c = clean(x);
      if (c && (!out.has(group) || wins(c, out.get(group)))) out.set(group, c);
    }
  }
  return Object.fromEntries(out);
}

// The time counts too: a newer time for the same design must also reach the other phones. Junk is ignored.
export function sameLooks(a, b) {
  const x = mergeLooks(a);
  const y = mergeLooks(b);
  const groups = Object.keys(x);
  return groups.length === Object.keys(y).length
    && groups.every((g) => has(y, g) && x[g].look === y[g].look && x[g].at === y[g].at);
}
