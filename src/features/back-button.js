// The phone's back button goes one screen up instead of closing the app in the middle of a song.
// The browser history gets one entry for each step below the map, always during a tap, as browsers require.
import { depth, up } from '../screens.js';

const $ = (s) => document.querySelector(s);
let have = 0; // entries below the map that are in the history now
let going = false; // a history.go() of ours is on its way

function sync() {
  if (going) return;
  const want = depth();
  while (have < want) history.pushState({ kf: ++have }, '');
  if (have > want) { going = true; history.go(want - have); }
}

export function installBackButton() {
  have = (history.state && history.state.kf) || 0;
  addEventListener('popstate', () => {
    have = (history.state && history.state.kf) || 0;
    if (going) going = false; else if (depth() > have) up();
    sync();
  });
  const ob = new MutationObserver(sync);
  ob.observe($('#home'), { childList: true });
  ob.observe($('#pm'), { attributes: true, attributeFilter: ['hidden'] });
  sync();
}
