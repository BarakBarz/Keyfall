// Which screen is showing, how deep it is, and how to go one step up. Used by the phone's back button and by updates.
/* global curS, allSongs, playing */
const $ = (s) => document.querySelector(s);

export const isHome = () => !!$('#bk') && $('#pm').hidden;
const SONG = 2; // the world map, then a journey or the book, then the song

// 0 is the world map. Each screen that opens from another one is one deeper.
export function depth() {
  const pm = $('#pm').hidden ? 0 : 1;
  if ($('#bk')) return pm;
  if ($('#pvh')) return pm + SONG;
  if ($('#segBack') || $('#home').innerHTML === '') return pm + SONG + 1; // picking a section, or playing
  return pm + 1; // a journey, the book, the album, piano tuning
}

// One step up from the screen that is showing.
export function up() {
  if (!$('#pm').hidden) { $('#pclose').click(); return; }
  if ($('#home').innerHTML === '') {
    const again = $('#res').style.display === 'flex' && $('#toHome');
    if (again) { again.click(); return; }
    $('#res').style.display = 'none'; // the daily chest
    const bar = $('#loopbar');
    if (bar && bar.classList.contains('on')) { $('#lpBack').click(); return; }
    const i = curS ? allSongs().findIndex((s) => s.n === curS.n) : -1;
    if (i >= 0) { playing = false; window.startSong(i); } else window.showHome();
    return;
  }
  const b = $('#pvh') || $('#segBack') || $('#toWorld') || $('#bookBack') || $('#bkb') || $('#cstop');
  if (b) b.click(); else if (!$('#bk')) window.showHome();
}
