// Picking the design of the play screen, on the song screen. One choice for each journey, and one for all the uploads.
// Until it is made the pictures show. After that there is one button that opens them again.
/* global S, SONGS, save, curS, stopPv */
import { journeyById } from '../journeys.js';
import { chooseLook, groupOf, pickedLook } from '../looks/choice.js';
import { LOOKS, lookById, thumbOf } from '../looks/registry.js';
import { installStage, keyWidth, useLook } from '../looks/stage.js';

const $ = (s) => document.querySelector(s);
const NARROW = 32; // pixels: a smaller key is hard to press

function addStyle() {
  const st = document.createElement('style');
  st.textContent = `
#look{flex:none;display:grid;gap:8px;width:100%;max-width:420px;text-align:center}
#look p{margin:0;font-weight:700;font-size:16px}
#look #lookTip{font-weight:500;font-size:15px}
#lookOpen{width:100%;min-height:48px;font-size:16px}
#lookList{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}
#lookList button{padding:4px 4px 8px;border:3px solid transparent;border-radius:18px;background:var(--panel);color:var(--ink);font-size:16px;font-weight:700}
#lookList button[aria-pressed=true]{border-color:var(--ok)}
#lookList img{display:block;width:100%;aspect-ratio:8/5;object-fit:cover;border-radius:12px;margin-bottom:6px;background:var(--lane)}
`;
  document.head.append(st);
}

const title = (group) => {
  const j = journeyById(group);
  return j ? 'העיצוב של המסע "' + j.name + '"' : 'העיצוב של השירים שלי';
};

function showTip() {
  const tip = $('#lookTip');
  if (!tip) return;
  const w = keyWidth();
  tip.hidden = w === null || w >= NARROW;
}

function drawList(box, group) {
  box.innerHTML = '<p></p><div id="lookList"></div><p id="lookTip" hidden>הקלידים צרים בשיר הזה. כדאי לסובב את הטלפון או לתרגל יד אחת.</p>';
  box.querySelector('p').textContent = '🎨 ' + title(group);
  const now = lookById(pickedLook(S, group));
  for (const l of LOOKS) {
    const b = document.createElement('button');
    b.dataset.look = l.id;
    b.setAttribute('aria-pressed', l === now);
    const img = document.createElement('img');
    img.src = thumbOf(l);
    img.alt = '';
    b.append(img, l.name);
    b.onclick = () => {
      stopPv();
      chooseLook(S, group, l.id);
      save();
      useLook(l);
      box.querySelectorAll('[data-look]').forEach((x) => x.setAttribute('aria-pressed', x === b));
      showTip();
    };
    $('#lookList').append(b);
  }
  showTip();
}

function drawPicker(box, group) {
  if (!pickedLook(S, group)) { drawList(box, group); return; }
  box.innerHTML = '<button id="lookOpen"></button><p id="lookTip" hidden>הקלידים צרים בשיר הזה. כדאי לסובב את הטלפון או לתרגל יד אחת.</p>';
  $('#lookOpen').textContent = '🎨 ' + title(group) + ': ' + lookById(pickedLook(S, group)).name;
  $('#lookOpen').onclick = () => drawList(box, group);
  showTip();
}

export function installLooks() {
  addStyle();
  installStage();

  const plainStart = window.startSong;
  window.startSong = function () {
    const r = plainStart.apply(this, arguments);
    const group = groupOf(curS, SONGS);
    useLook(lookById(pickedLook(S, group)));
    const cards = $('#cards');
    if (cards) {
      const box = document.createElement('div');
      box.id = 'look';
      cards.after(box);
      drawPicker(box, group);
    }
    return r;
  };

  // Another level or another hand can need other keys.
  const plainHand = window.loadHand;
  window.loadHand = function () {
    const r = plainHand.apply(this, arguments);
    showTip();
    return r;
  };
  addEventListener('resize', showTip);
}
