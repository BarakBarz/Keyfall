// All the designs of the play screen. To add one: a folder here with { back, images, size, draw }, its pictures and a
// thumb.webp in public/looks/<id>/, and a line in this list. Nothing else has to change.
// The id is saved in the account, so it stays the same for good.
import { DEFAULT } from './choice.js';
import { nightIsland } from './night-island/index.js';
import { pixelBirds } from './pixel-birds/index.js';
import { staffNotes } from './staff-notes/index.js';

export const LOOKS = [
  { id: DEFAULT, name: 'רגיל', look: null }, // the drawing of game.js
  { id: 'night-island', name: 'אי בלילה', look: nightIsland },
  { id: 'pixel-birds', name: 'תוכים בג׳ונגל', look: pixelBirds },
  { id: 'staff-notes', name: 'תווים בלילה', look: staffNotes },
];

export const thumbOf = (entry) => 'looks/' + entry.id + '/thumb.webp';

// A look this version does not know (picked on a phone with a newer one) shows as the ordinary one.
export const lookById = (id) => LOOKS.find((l) => l.id === id) || LOOKS[0];
