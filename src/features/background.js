// Leaving the app and coming back: the microphone is really closed, sounds stop, and the screen stays on again after the return.
/* global S, an, wl, pvOn, stopPv, keepAwake */
let resume = false; // the microphone was on when the app went to the background

function leave() {
  if (pvOn) stopPv();
  if (an) { resume = true; window.micStop(); }
}

function back() {
  if (wl) keepAwake(); // the phone drops the "stay on" lock whenever the app is hidden
  if (resume && S.mic && !S.micOff) window.micStart();
  resume = false;
}

export function installBackground() {
  const plainStart = window.micStart;
  window.micStart = async function () {
    await plainStart.apply(this, arguments);
    if (document.hidden) leave(); // the permission came while the app was already hidden
  };
  document.addEventListener('visibilitychange', () => (document.hidden ? leave() : back()));
}
