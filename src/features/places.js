// Leaving a song goes back to where it was opened from, finishing a journey is celebrated, and the screen that shows is redrawn when songs or stars arrive.
// Installed after the features that draw the song screen and the result.
/* global S, SONGS, curS, stopPv, save */
import { journeyById, journeyOf, songsOf, isDone, nextJourney } from '../journeys.js';
import { settle, place } from '../origin.js';
import { tripOf } from '../trip.js';
import { openJourney, setLastJourney } from './journey.js';
import { openSongbook } from './songbook.js';
import { MINE } from './my-songs.js';

const $ = (s) => document.querySelector(s);

function goBack() {
  const p = place();
  if (p && p.journey) openJourney(p.journey); else openSongbook((p && p.book) || MINE);
}

const done = (id) => !!id && isDone(songsOf(id, SONGS), tripOf(S));

// Whether the open song moves its journey on: opened from the map or the continue button, not from the book.
// The starter songs are not in the book, so they always do. id: the journey of the song, null for an upload.
const counts = (id) => !!id && (id === 'first' || (place() || {}).journey === id);

function celebrate(id) {
  setLastJourney(id);
  const again = $('#again');
  const home = $('#toHome');
  const p = document.createElement('div');
  p.id = 'jdone';
  p.textContent = '🏁 סיימת את המסע "' + journeyById(id).name + '"!';
  again.before(p);
  again.hidden = true;
  const to = nextJourney(id, SONGS, tripOf(S));
  if (to) {
    const b = document.createElement('button');
    b.id = 'jnext';
    b.textContent = '⛵ למסע הבא: ' + to.name;
    b.onclick = () => openJourney(to.id);
    home.before(b);
  }
  home.textContent = '🗺️ למפת העולם';
  home.onclick = () => window.showHome();
}

export function installPlaces() {
  const plainStart = window.startSong;
  window.startSong = function () {
    const r = plainStart.apply(this, arguments);
    const j = journeyOf(curS, SONGS);
    const p = settle(curS, j === 'first' ? { journey: j } : { book: j || MINE });
    const back = $('#pvh');
    if (back) {
      back.textContent = p.journey ? 'חזרה למסע' : 'חזרה לספר השירים';
      back.onclick = () => { stopPv(); goBack(); };
    }
    return r;
  };

  const plainFinish = window.finish;
  window.finish = function () {
    // Practising a part is not the whole song. Asked first: #toHome may be there from an earlier result.
    if ($('#loopbar.on')) return plainFinish.apply(this, arguments);
    const id = journeyOf(curS, SONGS);
    const before = done(id);
    const r = plainFinish.apply(this, arguments);
    if (counts(id)) { tripOf(S)[curS.n] = 1; save(); }
    const home = $('#toHome');
    if (!home) return r;
    if (!before && done(id)) { celebrate(id); return r; }
    const p = place();
    home.textContent = p && p.journey ? 'למסע' : 'לספר השירים';
    home.onclick = goBack;
    return r;
  };

  // Songs or stars arrived from the account: draw the same screen again, at the same height. A song is never disturbed.
  window.refresh = function () {
    const h = $('#home');
    const y = h.scrollTop;
    const head = $('#jhead');
    const tab = $('#bookTabs [aria-pressed=true]');
    if ($('#bk')) window.showHome();
    else if (head) openJourney(head.dataset.j);
    else if (tab) openSongbook(tab.dataset.t);
    else return;
    h.scrollTop = y;
  };
}
