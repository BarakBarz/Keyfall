// Turns an audio file (mp3, m4a, wav, a recording) into notes, inside the browser.
// Uses Spotify's Basic Pitch model. Nothing is uploaded: only the resulting notes are saved.
import { removeOvertones } from './simplify.js';

const SR = 22050;

async function toMono22k(file) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  const ctx = new Ctx();
  const decoded = await ctx.decodeAudioData(await file.arrayBuffer());
  ctx.close?.();
  const len = Math.ceil(decoded.duration * SR);
  const off = new OfflineAudioContext(1, len, SR);
  const src = off.createBufferSource();
  src.buffer = decoded;
  src.connect(off.destination);
  src.start();
  const out = await off.startRendering();
  return out.getChannelData(0);
}

export async function audioToNotes(file, onProgress = () => {}) {
  if (file.size > 25 * 1024 * 1024) throw new Error('הקובץ גדול מדי. עד 25MB.');
  onProgress(0.02, 'קורא את הקובץ');
  const audio = await toMono22k(file);
  if (audio.length / SR > 6 * 60) throw new Error('השיר ארוך מדי. עד 6 דקות.');
  onProgress(0.06, 'טוען את מנוע השמיעה');
  const [{ BasicPitch, outputToNotesPoly, addPitchBendsToNoteEvents, noteFramesToTime }] = await Promise.all([
    import('@spotify/basic-pitch'),
    import('@tensorflow/tfjs'),
  ]);
  const bp = new BasicPitch(new URL('model/model.json', document.baseURI).href);
  const frames = [], onsets = [], contours = [];
  await bp.evaluateModel(
    audio,
    (f, o, c) => { frames.push(...f); onsets.push(...o); contours.push(...c); },
    (p) => onProgress(0.08 + p * 0.9, 'מקשיב לשיר')
  );
  const events = noteFramesToTime(
    addPitchBendsToNoteEvents(contours, outputToNotesPoly(frames, onsets, 0.5, 0.3, 7))
  );
  const notes = events.map((e) => ({ m: e.pitchMidi, t: e.startTimeSeconds, d: e.durationSeconds, a: e.amplitude }));
  onProgress(1, 'מוכן');
  // Overtones need loudness, which is not saved, so they are removed now.
  return removeOvertones(notes).sort((a, b) => a.t - b.t);
}
