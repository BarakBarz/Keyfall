// Keyfall 2: adds accounts, cloud sync, song levels and audio upload on top of the game script (public/game.js).
// game.js is a classic script, so its functions and variables (S, save, startSong, DBU, remote, ...) are globals here.
/* global S, DEF, save, apply, showHome, startSong, curS, cur, load, mk, handFilter, hasTwoHands, unpack, addMy, msg, allSongs, stopPv, renderMy */
import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
import { simplify, LEVELS } from './simplify.js';
import { installJourney } from './features/journey.js';
import { installWorld } from './features/world.js';
import { installSpeed } from './features/speed.js';
import { installBuddy } from './features/buddy.js';
import { installQuests } from './features/quests.js';
import { installLoops } from './features/loop-mode.js';
import { installSongbook } from './features/songbook.js';
import { installPlaces } from './features/places.js';
import { installInstall } from './features/install.js';
import { installBackground } from './features/background.js';
import { installLooks } from './features/look-picker.js';
import { installBackButton } from './features/back-button.js';
import { mergeProgress } from './progress-merge.js';
import { mergeLooks, sameLooks } from './looks/choice.js';

const $ = (s) => document.querySelector(s);
const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
let user = null;
let joined = false; // this phone's progress was combined with the account's, so it may be saved there
let nextSource = 'midi';
const idMap = new Map(); // the game's own song ids -> database ids

/* ---------- songs in the database (same interface game.js already uses) ---------- */
const songsDb = {
  doc(id) {
    return {
      async set(d) {
        const { data, error } = await sb
          .from('keyfall_songs')
          .insert({ name: d.name, notes: d.n, source: nextSource })
          .select('id')
          .single();
        if (error) throw error;
        idMap.set(id, data.id);
      },
      async delete() {
        const { error } = await sb.from('keyfall_songs').delete().eq('id', idMap.get(id) || id);
        if (error) throw error;
      },
    };
  },
};

async function loadSongs() {
  const { data, error } = await sb.from('keyfall_songs').select('id,name,notes').order('created_at');
  if (error) { msg('לא ניתן לטעון שירים מהחשבון.'); return false; }
  remote = data.map((r) => [r.name, unpack(r.notes || []), r.id]);
  return true;
}

// Songs saved on this phone before signing in move to the account once.
async function moveLocalSongs() {
  const local = Array.isArray(S.my) ? S.my : [];
  const left = [];
  for (const s of local) {
    if (!Array.isArray(s) || typeof s[0] !== 'string' || !Array.isArray(s[1])) continue;
    if (remote.some((r) => r[0] === s[0])) continue;
    const { error } = await sb.from('keyfall_songs').insert({ name: s[0], notes: s[1].flat(), source: 'midi' });
    if (error) left.push(s);
  }
  S.my = left;
}

/* ---------- progress (stars, stickers, time, settings) ---------- */
const plainSave = window.save;
let pushTimer = null;
let unsaved = false; // a save did not reach the account: rejoin tries it again
function progressData() {
  const d = { ...S };
  delete d.my;
  return d;
}
// Brings the designs picked on other phones. false: no answer, or the account changed while waiting.
async function takeLooks() {
  const id = user.id;
  const { data, error } = await sb.from('keyfall_progress').select('looks:data->looks').maybeSingle();
  if (error || !joined || !user || user.id !== id) return false;
  const looks = mergeLooks(S.looks, data && data.looks);
  if (!sameLooks(S.looks, looks)) {
    S.looks = looks;
    plainSave(); // not save(): that would upload again, in a loop
  }
  return true;
}
async function upload() {
  if (!user || !joined) return;
  const { error } = await sb.from('keyfall_progress').upsert({ user_id: user.id, data: progressData(), updated_at: new Date().toISOString() });
  if (error) unsaved = true;
}
// A save uploads all of S, so the designs in the account are read first: a phone with old data would cover a newer choice.
async function pushProgress() {
  if (!user || !joined) return;
  unsaved = false; // cleared before the wait, so a later save that fails meanwhile is not forgotten
  if (await takeLooks()) await upload(); // upload checks the user again
  else unsaved = true;
}
window.save = function () {
  const ok = plainSave();
  if (user) { clearTimeout(pushTimer); pushTimer = setTimeout(pushProgress, 1500); }
  return ok;
};
async function pullProgress() {
  const { data, error } = await sb.from('keyfall_progress').select('data').maybeSingle();
  if (error) return; // no answer: saving now could cover stars from another phone
  const theirs = data && data.data;
  // The side with more stars is the base; quests, best stars per song and the like are combined from both.
  if (theirs) {
    const my = S.my;
    const mine = progressData();
    S = Object.assign({}, DEF, mergeProgress(mine, theirs), { my });
    plainSave();
    apply();
  }
  joined = true;
  await upload(); // everything was read just now
}

/* ---------- sign in ---------- */
async function onUser(u) {
  const changed = (u && u.id) !== (user && user.id);
  user = u;
  renderAccount();
  if (!changed) return;
  joined = false;
  await syncAccount();
  window.refresh();
}

let syncing = false; // two at once would upload the same local song twice
async function syncAccount() {
  if (user) {
    if (syncing) return;
    syncing = true;
    try {
      if (await loadSongs()) {
        await moveLocalSongs();
        await loadSongs();
        DBU = songsDb;
        await pullProgress();
      }
    } finally { syncing = false; }
  } else {
    DBU = null;
    remote = [];
  }
}
// The connection is back, or the app is opened again. Not joined yet: join the account.
// Joined: send a save that failed, and show the designs picked on another phone meanwhile.
async function rejoin() {
  if (!user || syncing || document.hidden || navigator.onLine === false) return;
  if (joined) {
    const before = S.looks;
    await (unsaved ? pushProgress() : takeLooks());
    if (!sameLooks(before, S.looks)) window.refresh();
    return;
  }
  await syncAccount();
  window.refresh();
}
addEventListener('online', rejoin);
document.addEventListener('visibilitychange', rejoin);

function renderAccount() {
  let box = $('#acct');
  if (!box) {
    box = document.createElement('div');
    box.id = 'acct';
    box.style.width = '100%';
    $('#pmb').prepend(box);
  }
  if (user) {
    box.innerHTML = '<h3>חשבון</h3><p>☁️ מחובר: <b></b><br>השירים וההתקדמות נשמרים בחשבון ועוברים בין טלפונים.</p><button id="aout">יציאה</button>';
    box.querySelector('b').textContent = user.email || '';
    $('#aout').onclick = async () => { await sb.auth.signOut(); };
    return;
  }
  box.innerHTML =
    '<h3>חשבון</h3><p>היכנס כדי שהשירים והכוכבים יעברו בין טלפונים.</p>' +
    '<input id="aem" type="email" autocomplete="email" placeholder="אימייל" style="width:100%;margin:4px 0">' +
    '<input id="apw" type="password" autocomplete="current-password" placeholder="סיסמה (6 תווים לפחות)" style="width:100%;margin:4px 0">' +
    '<button id="ain">כניסה</button> <button id="aup">חשבון חדש</button><p id="ams"></p>';
  const say = (t) => { $('#ams').textContent = t; };
  const creds = () => ({ email: $('#aem').value.trim(), password: $('#apw').value });
  $('#ain').onclick = async () => {
    const { error } = await sb.auth.signInWithPassword(creds());
    say(error && navigator.onLine === false ? 'אין אינטרנט. אפשר להיכנס כשהוא יחזור.' : error ? 'הכניסה נכשלה: בדוק אימייל וסיסמה, או אשר את המייל שקיבלת.' : '');
  };
  $('#aup').onclick = async () => {
    const c = creds();
    if (!c.email || c.password.length < 6) return say('צריך אימייל וסיסמה של 6 תווים לפחות.');
    const { data, error } = await sb.auth.signUp({ ...c, options: { emailRedirectTo: location.href.split('#')[0] } });
    if (error) return say('ההרשמה נכשלה: ' + error.message);
    say(data.session ? '' : 'נשלח אליך מייל לאישור. אחרי האישור, חזור לכאן ולחץ "כניסה".');
  };
}

/* ---------- levels: easy / medium / full for every song ---------- */
const levelOf = (s) => (S.levels && S.levels[s.n]) || (s.e === '🎵' ? 'medium' : 'full');

window.loadHand = function () {
  let all = curS.f();
  const lvl = levelOf(curS);
  if (lvl !== 'full') {
    all = curS.easy ? curS.easy() : simplify(all, lvl).map((n) => { const x = mk(n.m, n.t, n.d); x.r = true; return x; });
  }
  curS.two = hasTwoHands(all);
  const h = curS.two ? (S.hands && S.hands[curS.n]) || 'both' : 'both';
  load(handFilter(all, h), cur);
};

function levelRow() {
  const row = document.createElement('div');
  row.id = 'levels';
  row.style.cssText = 'display:flex;gap:8px;width:100%;max-width:420px';
  const paint = () => row.querySelectorAll('button').forEach((b) => {
    const on = b.dataset.l === levelOf(curS);
    b.style.background = on ? 'var(--ok)' : '';
    b.style.color = on ? '#fff' : '';
  });
  for (const [k, v] of Object.entries(LEVELS)) {
    if (k === 'medium' && curS.book) continue; // one hand already: easy and full are enough
    const b = document.createElement('button');
    b.className = 'hb';
    b.dataset.l = k;
    b.textContent = { easy: '🌱 ', medium: '🌿 ', full: '🌳 ' }[k] + v.label;
    b.onclick = () => {
      stopPv();
      S.levels = S.levels || {};
      S.levels[curS.n] = k;
      save();
      window.loadHand();
      paint();
      const hands = $('#hands');
      if (hands) hands.style.display = k === 'full' ? '' : 'none';
    };
    row.append(b);
  }
  paint();
  return row;
}

const plainStart = window.startSong;
window.startSong = function (i) {
  plainStart(i);
  const back = $('#pvh');
  if (back) back.before(levelRow());
  const hands = $('#hands');
  if (hands && levelOf(curS) !== 'full') hands.style.display = 'none';
};

/* ---------- 2.1 features (each wraps the globals above) ---------- */
installJourney();
installWorld(); // before the rest: it replaces the home screen, and the others wrap it
installSpeed();
installBuddy();
installQuests();
installLoops();
installSongbook();
installPlaces();
installLooks();
installInstall();
installBackground();
// game.js drew the first home screen before these modules loaded: draw it again as the map.
if ($('#bk')) window.showHome();
installBackButton(); // last: it watches the screens the others draw

/* ---------- upload: MIDI as before, audio turned into notes here ---------- */
const plainOpen = window.openFile;
const isAudio = (f) => (f.type || '').startsWith('audio/') || /\.(mp3|m4a|wav|ogg|aac|flac|webm)$/i.test(f.name);

function progressBox() {
  let b = $('#aprog');
  if (!b) {
    b = document.createElement('div');
    b.id = 'aprog';
    b.style.cssText = 'position:fixed;inset:0;z-index:40;display:flex;flex-direction:column;gap:14px;align-items:center;justify-content:center;background:rgba(20,10,50,.85);color:#fff;font-size:20px;text-align:center;padding:20px';
    b.innerHTML = '<div>🎧</div><div id="apt"></div><div style="width:260px;height:12px;background:#ffffff33;border-radius:8px;overflow:hidden"><i id="apb" style="display:block;height:100%;width:0;background:#22b573"></i></div><small>זה יכול לקחת דקה. אל תסגור את המסך.</small>';
    document.body.append(b);
  }
  return b;
}

window.openFile = async function (f) {
  if (!f) return;
  if (!isAudio(f)) { nextSource = 'midi'; return plainOpen(f); }
  const box = progressBox();
  try {
    const { audioToNotes } = await import('./audio-import.js');
    const notes = await audioToNotes(f, (p, t) => { $('#apt').textContent = t; $('#apb').style.width = Math.round(p * 100) + '%'; });
    if (notes.length < 4) throw new Error('לא נמצאו מספיק תווים בשיר.');
    const name = f.name.replace(/\.[^.]+$/, '').slice(0, 80);
    nextSource = 'audio';
    await addMy(name, notes.map((n) => [n.m, Math.round(n.t * 100) / 100, Math.round(n.d * 100) / 100, n.m >= 60 ? 1 : 0]));
    S.levels = S.levels || {};
    S.levels[name] = 'medium';
    save();
    $('#pm').hidden = true;
    startSong(allSongs().length - 1);
  } catch (e) {
    alert(navigator.onLine === false ? 'אין אינטרנט. להפוך הקלטה לתווים צריך רשת. קובץ MIDI עובד גם בלי.' : e && e.message ? e.message : 'לא הצלחתי לקרוא את הקובץ.');
  } finally {
    nextSource = 'midi';
    box.remove();
  }
};

/* ---------- start ---------- */
renderAccount();
sb.auth.getSession().then(({ data }) => onUser(data.session ? data.session.user : null));
sb.auth.onAuthStateChange((_e, session) => { setTimeout(() => onUser(session ? session.user : null), 0); });
