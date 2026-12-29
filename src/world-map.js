// The drawing of the world map: a sea, an island for each journey, a dotted line in the suggested order and a boat. Pure, tested in scripts/test-journeys.mjs.
export const W = 340;
export const H = 404;

// The centre of each island and the colour of its land.
export const ISLANDS = {
  first: { x: 252, y: 66, land: '#8ed16f' },
  kids: { x: 88, y: 92, land: '#5cc58e' },
  pesach: { x: 254, y: 196, land: '#f0a27a' },
  hanukkah: { x: 88, y: 222, land: '#7fb2f0' },
  purim: { x: 254, y: 326, land: '#ee8fc4' },
  folk: { x: 88, y: 346, land: '#b79af0' },
};

const WAVES = [[150, 30], [166, 150], [20, 156], [300, 132], [160, 284], [20, 288], [310, 262], [170, 388], [20, 20]];

const flag = (x, y) => `<g class="flag"><path d="M${x + 34} ${y - 10}v-36" stroke="#5b3a1e" stroke-width="3" stroke-linecap="round"/><path d="M${x + 35} ${y - 46}l22 8-22 8z" fill="#e23d3d"/></g>`;

function island({ x, y, land }, done) {
  return `<ellipse cx="${x}" cy="${y + 10}" rx="76" ry="46" fill="var(--foam)"/><ellipse cx="${x}" cy="${y + 7}" rx="68" ry="38" fill="var(--sand)"/>`
    + `<path d="M${x - 58} ${y + 4}C${x - 54} ${y - 28} ${x - 22} ${y - 20} ${x - 8} ${y - 34}C${x + 8} ${y - 46} ${x + 30} ${y - 28} ${x + 44} ${y - 18}C${x + 62} ${y - 6} ${x + 58} ${y + 22} ${x + 14} ${y + 28}C${x - 20} ${y + 33} ${x - 58} ${y + 26} ${x - 58} ${y + 4}Z" fill="${land}"/>`
    + `<g fill="#2f8f5b"><path d="M${x - 44} ${y + 4}l9-22 9 22z"/><path d="M${x - 54} ${y + 12}l8-19 8 19z"/><circle cx="${x + 42}" cy="${y - 2}" r="9"/><circle cx="${x + 50}" cy="${y + 7}" r="7"/></g>`
    + (done ? flag(x, y) : '');
}

function boat({ x, y }) {
  return `<g class="boat" transform="translate(${x < W / 2 ? x + 82 : x - 82} ${y + 22})"><path d="M-16 4h32l-7 11h-18z" fill="#8a4b22"/><path d="M0 2v-26" stroke="#5b3a1e" stroke-width="3"/><path d="M2-24l15 21H2z" fill="#fff"/><path d="M-2-19v16h-11z" fill="#ffd45e"/></g>`;
}

// ids: the journeys in order. done: the finished ones, which get a flag. at: where the boat is.
export function worldSvg(ids, done, at) {
  const all = ids.map((id) => ISLANDS[id]);
  return `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">`
    + `<g fill="none" stroke="var(--sea2)" stroke-width="4" stroke-linecap="round">${WAVES.map(([x, y]) => `<path d="M${x - 12} ${y}q6-7 12 0t12 0"/>`).join('')}</g>`
    + `<path d="M${all.map((p) => `${p.x} ${p.y + 8}`).join('L')}" fill="none" stroke="var(--panel)" stroke-width="4" stroke-dasharray="1 11" stroke-linecap="round"/>`
    + ids.map((id) => island(ISLANDS[id], done.includes(id))).join('')
    + boat(ISLANDS[at]) + '</svg>';
}
