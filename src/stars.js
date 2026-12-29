// The stars of a song as text, with a turtle when they were earned at a slow speed. key: the name they are saved by.
/* global S */
export function starsText(key) {
  const n = Math.max(0, Math.min(3, Math.floor(+(S.songs || {})[key] || 0)));
  return '⭐'.repeat(n) + '☆'.repeat(3 - n) + ((S.slowBest || {})[key] ? ' 🐢' : '');
}
