// "השירים שלי", the tab of the song book with the uploaded and folder songs. Always open. Uploading and deleting stay in the parents' corner.
/* global SONGS, allSongs, showErr */
import { journeyOf } from '../journeys.js';
import { openFrom } from '../origin.js';
import { starsText } from '../stars.js';

export const MINE = 'mine';

export function fillMySongs(cards) {
  let L = [];
  try { L = allSongs(); } catch (e) { showErr('שגיאת שירים: ' + e.message); }
  const mine = L.map((s, i) => ({ s, i })).filter(({ s }) => !journeyOf(s, SONGS));
  if (!mine.length) {
    const p = document.createElement('p');
    p.style.textAlign = 'center';
    p.textContent = navigator.onLine === false
      ? 'אין אינטרנט. שירים ששמורים בחשבון יופיעו כשהוא יחזור.'
      : 'עדיין אין כאן שירים. אפשר להעלות שיר (MIDI או הקלטה) בפינת ההורים.';
    cards.before(p);
  }
  mine.forEach(({ s, i }, k) => {
    const b = document.createElement('button');
    b.className = 'sc';
    b.style.setProperty('--h', (k * 53 + 200) % 360);
    b.innerHTML = '<span class="em"></span><b></b><span class="stars"></span>';
    b.querySelector('.em').textContent = s.e;
    b.querySelector('b').textContent = s.n;
    b.querySelector('.stars').textContent = starsText(s.n);
    b.onclick = () => { openFrom({ book: MINE }); window.startSong(i); };
    cards.append(b);
  });
}
