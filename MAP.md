# Keyfall code map

Checked against the code of version 2.10.0 (2026-12-30). Find your line in an index. Read that section only.
Print one section (change the name): `awk '/^## /{f=($0=="## Speed")} f' MAP.md`

`public/game.js` is long, and some functions are in it more than once. Do not read all of it. Search for the name: `grep -n "function press" public/game.js`. The last copy is the one that runs.

## Index 1: function to section

| Function | Section |
|---|---|
| Start of the app, order of the features, wrapped functions | Start and wiring |
| Notes, time, hits, wait mode, usual drawing | Play engine |
| Sound, touch, computer keys, MIDI keyboard | Sound and keys |
| Microphone, piano tuning | Microphone |
| Shared part of all designs | Designs: shared stage |
| Night island design | Design: night island |
| Pixel parrots design | Design: pixel birds |
| Notes on five lines design | Design: notes on five lines |
| Choice of a design for each journey | Design choice |
| Song screen: levels, hands, preview | Song screen |
| Turtle, walk, rabbit speeds | Speed |
| Practice of one hard part | Loop practice |
| Result screen, stars of a song | Result and stars |
| Home screen, world map | World map |
| Path of songs, locks, end of a journey | Journeys |
| Book of 34 songs, notation | Song book |
| Uploaded songs, MIDI and audio import | My songs and upload |
| Daily quests | Quests |
| Character that cheers | Buddy |
| Sticker album, daily goal, chest, streak | Album and daily goal |
| Settings, backup, code for stars | Parents corner |
| Sign in, sync between phones, merge | Account and sync |
| All saved fields | Saved data |
| Supabase tables and calls | Database |
| Back button, leaving the app | Navigation |
| Install button, offline, new version | Install and updates |
| HTML, CSS, icons | Page and style |
| Small files that many features use | Shared parts |
| CI, merge, deploy, release | Build and release |
| Unit tests, browser checks | Tests |
| Documents, folders, branches | Docs and folders |
| Limits of this map | Not checked |

## Index 2: action to what to read

"Section" is a section of this file. Read the files only if the section is not enough.

| Action | Section | Then open |
|---|---|---|
| Add a design for the play screen | Designs: shared stage | `src/looks/registry.js`, `src/looks/stage.js`, one design folder |
| Change the island | Design: night island | `src/looks/night-island/index.js` |
| Change the parrots | Design: pixel birds | `src/looks/pixel-birds/index.js` |
| Change the notes on five lines | Design: notes on five lines | `src/looks/staff-notes/index.js` |
| Change the design picker | Design choice | `src/features/look-picker.js` |
| Change hits, timing or wait mode | Play engine | `press`, `frame` in `public/game.js` |
| Fix a wrong or missed microphone note | Microphone | `listen2`, `micTick` in `public/game.js` |
| Add or change a song in the book | Song book | `src/songbook/songs.js` (search for the song id) |
| Change a starter song | Song book | `SONGS`, `REPS` in `public/game.js` |
| Add or reorder a journey | Journeys, World map | `src/journeys.js`, `src/world-map.js` |
| Change the simplified levels | Song screen | `src/simplify.js` |
| Change audio or MIDI import | My songs and upload | `src/audio-import.js`, or `parseMidi` in `public/game.js` |
| Add a quest | Quests | `QUESTS` in `src/features/quests.js` |
| Change what the buddy says | Buddy | `src/features/buddy.js` |
| Add a sticker | Album and daily goal | `STK` in `public/game.js` |
| Change star rules | Result and stars | `finish` in `public/game.js` |
| Add a parent setting | Parents corner, Saved data | `apply` in `public/game.js` |
| Add a saved field | Saved data, Account and sync | `src/progress-merge.js` |
| Fix a sync or account problem | Account and sync | `src/main.js` |
| Change a table or a policy | Database | `supabase/schema.sql` |
| Add a feature that changes a screen | Start and wiring | the install list in `src/main.js` |
| Add a screen | Navigation | `src/screens.js` |
| Fix an old version on a phone | Install and updates | `src/features/install.js`, `scripts/sw-template.js` |
| Change text, color or size | the section of that screen | styles are in `addStyle` of the feature, or in `index.html` |
| Release a version | Build and release | nothing more |
| Add or run a test | Tests | the test of your section |
| Find a decision or open work | Docs and folders | HQ My-Apps/Keyfall/instructions.md |

---

## Start and wiring
- Files: `index.html`, `public/game.js`, `src/main.js`.
- Order: `index.html` loads `public/game.js` (classic script). It draws the old home screen and starts `frame`. Then `src/main.js` (module) installs the features and draws the home screen again.
- Install order in `src/main.js`: `installJourney`, `installWorld`, `installSpeed`, `installBuddy`, `installQuests`, `installLoops`, `installSongbook`, `installPlaces`, `installLooks` (calls `installStage`), `installInstall`, `installBackground`, `installBackButton`.
- Features change the game by wrapping a global function: `const plain = window.finish; window.finish = function () {...}`. The last one installed runs first.

| Function | Runs in this order (outside to inside) |
|---|---|
| `startSong` | look-picker, places, songbook, loop-mode, quests, speed, main, game |
| `showHome` | install, songbook, loop-mode, quests, speed, world (game only if the map fails) |
| `finish` | places, loop-mode, quests, buddy, speed, game |
| `restart` | stage, loop-mode, buddy, game |
| `flash` | loop-mode, buddy, game |
| `showBook` | quests, buddy, game |
| `loadHand` | look-picker, main (replaces game) |
| `layout`, `draw`, `keyAt`, `press` | stage, game |
| `save` | main, game |
| `openFile` | main, game (MIDI only) |
| `apply` | speed, game |
| `chestOpen` | buddy, game |
| `micStart` | background, game |
| `preview` | speed (replaces game) |
| `refresh` | places (replaces game) |

- Used by: every feature.
- Traps:
  - The order is important. `installWorld` must be first of the home features. `installBackButton` must be last.
  - `S`, `notes`, `pos`, `SONGS`, `allSongs` and the like are `let` or `const` in game.js. They are globals, but not on `window`: `window.S` is undefined. Only `function` names can be wrapped.
  - A button that got its function when game.js loaded keeps the old one. For `#bHome`, `src/features/speed.js` and `src/features/loop-mode.js` set it again.
  - In game.js these exist more than once, and the last copy runs: `hud`, `listen`, `openFile`, `openPM`, `renderMy`. Nothing calls `listen`.

## Play engine
- File: `public/game.js`.
- Functions: `mk` (makes a note), `load` (puts a song on the screen), `restart`, `press`, `release`, `flash`, `layout`, `draw`, `hud`, `frame` (the loop), `finish`.
- Data: `notes` = list of { m: MIDI number, t: start in seconds, d: length, h: 0 open, 1 hit, -1 missed, s: sounded, r: right hand, ctx: context note in loop practice }. `pos` = song time (starts at -2). `score` = { hit, miss, wrong, combo, best }. `mode` = learn (waits) or play. `lo`, `hi`, `kx` = keys on the screen.
- Used by: stage, loop-mode, speed, buddy, quests, places. Tests: `scripts/browser/looks.mjs`, `scripts/browser/looks-birds.mjs`.
- Traps:
  - `frame` limits a step to 0.05 seconds. Below 20 frames per second the song slows down.
  - With the microphone in learn mode, `pos` runs 0.3 seconds past the note that waits.
  - In learn mode `press` takes the first open note of that pitch, not the nearest.
  - A wrong key gives no response if the same pitch comes later in the song.
  - `draw` is only the usual design. The other designs replace it.

## Sound and keys
- File: `public/game.js`.
- Functions: `on` (plays a tone), `voices` (tones that sound now), `keyAt` (point to key), `KM` (computer keys), `bind` (MIDI keyboard), `ptr` (fingers).
- Data: `pressed` = keys that are down now. `ac` = audio context.
- Used by: `press`, `release`, `preview`, stage (`keyAt`).
- Traps: a phone gives sound only after the first touch. The first `pointerdown` opens `ac`. A design has its own `keyUnder`.

## Microphone
- Files: `public/game.js`, `src/features/background.js`.
- Functions: `autoMic`, `tryMic`, `micStart`, `micStop`, `micTick` (each 30 ms), `listen2` (during a song: only the expected notes), `pitch` (outside a song), `calStart`, `calStep`, `calEnd` (piano tuning), `micHelp`, `showMicBanner`.
- Data: `S.mic`, `S.micOff`, `S.sens`, `S.octave`, `S.cal`. `an` = the microphone is on.
- Used by: `frame`, stage (microphone notes run to their end), background (closes and opens it).
- Traps:
  - The microphone hears only the start of a note, and does not detect errors.
  - It also hears the speaker. Add no new sounds while it is on.
  - `lagNow` corrects the delay of a hit. Set it back to 0 after `press`.
  - `S.cal` works only with the `S.octave` it was made with.
  - No test covers it with real sound.

## Designs: shared stage
- Files: `src/looks/registry.js` (list), `src/looks/stage.js` (connects a design to the game), `src/looks/keys.js` (which keys show), `src/looks/paint.js` (drawing helpers).
- Functions: `LOOKS`, `lookById`, `thumbOf`; `installStage`, `useLook`, `keyWidth`; `measure`, `keyWindow`, `slide`, `keysAt`, `keyUnder`, `wanted`, `nextTime`, `lagOf`, `wi`; `keyboard`, `still`, `countdown`, `offscreen`, `nameOf`, `COL`.
- A design is { back, images, size(g, W, H), draw(c, g) }. `g` is all that a design sees. Its fields are written at the top of `src/looks/stage.js`.
- `g.guess`: the song is an upload. To add one: a folder in `src/looks/`, `public/looks/<id>/thumb.webp` and its pictures, one line in `LOOKS`.
- Used by: `src/features/look-picker.js`, the designs. Tests: `scripts/test-looks-keys.mjs`, `scripts/browser/looks.mjs`.
- Traps:
  - The id is saved in accounts. Never change it.
  - `g.pos` is the time of the picture, not the clock. It stops at a note that waits.
  - A slow phone sets `g.lite`. Then draw less.
  - If a design fails, `safely` goes back to the usual design and shows an error.
  - `src/looks/stage.js` takes `NEED` from `src/features/loop-mode.js`.
  - `tell` writes `cv.dataset` for the browser checks. Keep the names.
  - Behavior to keep and edge cases: HQ references/play-screen.md.

## Design: night island
- Files: `src/looks/night-island/index.js` (notes, sparks, holds), `src/looks/night-island/picture.js` (painted island), `src/looks/night-island/drawn.js` (island in code, if the pictures did not load), `src/looks/night-island/lights.js` (place and order of the lights).
- Pictures: `public/looks/night-island/island.webp`, `public/looks/night-island/glow.webp`, `public/looks/night-island/island-sky.webp`, `public/looks/night-island/thumb.webp`.
- Functions: `nightIsland`, `paintPicture`, `lightPicture`, `paintDrawn`, `lightDrawn`, `LIGHTS`, `PICTURE`.
- Used by: `src/looks/registry.js`. Test: `scripts/browser/looks.mjs`.
- Traps: `src/looks/night-island/lights.js` is made by design/play/art.py (branch claude/play-designs, not in main). Do not edit it by hand. New pictures need new lights.

## Design: pixel birds
- Files: `src/looks/pixel-birds/index.js` (draws all), `src/looks/pixel-birds/song.js` (shape of a note, when a bird leaves), `src/looks/pixel-birds/parrot.js` (the bird), `src/looks/pixel-birds/staff.js` (lines, clefs, sharp), `src/looks/pixel-birds/jungle.js` (background), `src/looks/pixel-birds/coins.js` (coins). Picture: `public/looks/pixel-birds/thumb.webp`.
- Functions: `pixelBirds`, `takeOff`, `beatOf`, `closest`, `shape`, `endOf`, `parrot`, `cells`, `clefs`, `linesOf`, `extraLines`, `paintJungle`, `moveJungle`.
- Used by: `src/looks/registry.js`. Tests: `scripts/test-looks-birds.mjs`, `scripts/browser/looks-birds.mjs`.
- Traps:
  - The bird flaps while a long note lasts and flies only at its end.
  - The rhythm of an uploaded song is a guess, thus the shape of its notes is also a guess.
  - `parrot` copies whole pixels. Do not scale it with fractions.

## Design: notes on five lines
- Files: `src/looks/staff-notes/index.js` (draws all), `layout.js` (stems, chords, sharps, room between fast notes), `written.js` (one note), `sky.js` (background). Picture: `public/looks/staff-notes/thumb.webp`.
- Functions: `staffNotes`, `arrange`, `written`, `paintSky`, `twinkle`.
- Shared with the parrots: `staff.js` (lines, clefs, sharp) and `song.js` (beat, note shape, long notes, `slip`) in `src/looks/pixel-birds/`.
- Used by: `src/looks/registry.js`. Tests: `scripts/test-looks-staff.mjs`, `scripts/browser/looks-staff.mjs`.
- Traps: an uploaded song (`g.guess`) shows only quarter notes. A change in `staff.js` or `song.js` also changes the parrots.

## Design choice
- Files: `src/features/look-picker.js` (pictures on the song screen), `src/looks/choice.js` (reads, saves and merges the choice), `public/looks/today/thumb.webp`.
- Functions: `installLooks`, `drawPicker`, `showTip` (rotate the phone); `groupOf`, `pickedLook`, `chooseLook`, `mergeLooks`, `sameLooks`.
- Data: `S.looks[group]` = { look, at }. A group is a journey id, or `mine` for uploads. The latest choice wins.
- Used by: `src/main.js` (sync), `src/progress-merge.js`, `src/looks/registry.js`. Tests: `scripts/test-looks-choice.mjs`, `scripts/browser/looks-sync.mjs`.
- Trap: `src/main.js` reads the choices from the account before each upload. Keep this, or an old phone deletes a new choice.

## Song screen
- Files: `src/main.js` (levels), `src/simplify.js`, `public/game.js` (screen, hands).
- Functions: `startSong`, `loadHand`, `levelRow`, `levelOf`; `simplify`, `removeOvertones`, `topNotes`, `quantize`, `dropFast`, `fitRange`; `handFilter`, `hasTwoHands`, `handsHtml`, `bindHands`, `stopPv`.
- Data: `S.levels[song]` = easy, medium or full. `S.hands[song]` = both, R or L. `curS` = the open song { n: name, e: emoji, f: full notes, easy, book, two }. `cur` = its name.
- Used by: speed, quests, loop-mode, songbook, places and look-picker add parts to this screen. Test: `scripts/test-simplify.mjs`.
- Traps:
  - `levelOf` exists twice: `src/main.js` and `src/features/quests.js`. Change both.
  - The default is medium for uploads (emoji 🎵) and full for the rest. Book songs have no medium.
  - `startSong` takes a place in `allSongs()`, not a name. Find the place again each time.

## Speed
- File: `src/features/speed.js`.
- Functions: `installSpeed`, `STEPS` (50, 75, 100), `songSpeed`, `nextSpeed`, `markSlowBest`, `preview` (replaces the one in game.js), `fasterOffer`.
- Data: `S.speeds[song]`, `S.slowBest[song]` (turtle), `S.speed` (slider of the parents).
- Used by: quests (reads `S.speeds`), `src/stars.js` (turtle). Test: `scripts/test-speed.mjs`.
- Trap: `apply` sets the speed from the slider, also after a sync. The wrapper puts the speed of the song back.

## Loop practice
- Files: `src/features/loop-mode.js` (screen and flow), `src/loops.js` (sections, pure).
- Functions: `installLoops`, `openPicker`, `startLoop`, `endRepeat`, `exitLoop`, `recordMisses`, `NEED`; `segment`, `hotSection`, `missesBySection`, `addMisses`, `markWon`, `claimDailyStar`.
- Data: `S.loops[song][level and hand]` = { miss, won }, 30 newest songs only. `S.loopDay` = { day, keys }: one star for each part each day.
- Used by: stage (`NEED`), places and screens (they look for `#loopbar`), quests (`completeLoopQuest`), buddy (`buddySay`). Test: `scripts/test-loops.mjs`.
- Traps:
  - A practice run never changes the stars of the song. `finish` stops at the loop-mode wrapper.
  - Notes with `ctx` are shown but do not count.
  - A change in `segment` moves the sections, thus saved misses and wins point to other parts.

## Result and stars
- Files: `public/game.js` (`finish`), `src/stars.js` (`starsText`), `src/features/places.js` (buttons, end of a journey).
- Rule: 90% or more = 3 stars, 70% or more = 2, less = 1.
- Data: `S.songs[song]` = best stars. `S.stars` = total, grows after each play.
- Used by: speed, buddy and quests compare `S.stars` before and after `finish`. Tests: `scripts/browser/journeys.mjs`, `scripts/browser/songs.mjs`.
- Trap: features find the result buttons by `#again` and `#toHome` in `#res`. Keep the ids.

## World map
- Files: `src/features/world.js` (home screen), `src/world-map.js` (drawing).
- Functions: `installWorld`, `worldHome`, `islandButton`, `versionLine`; `ISLANDS`, `worldSvg`.
- Data: `tripOf(S)`, `lastJourney()`, the version from `package.json`.
- Used by: speed, quests, songbook and install add parts to it. Tests: `scripts/test-journeys.mjs`, `scripts/browser/journeys.mjs`.
- Traps: if the map fails, the old home screen of game.js shows. `#bk` on the page means "this is the home screen" for all the code. Each journey needs a place in `ISLANDS`.

## Journeys
- Files: `src/journeys.js` (list, next song), `src/journey-map.js` (path, locks), `src/trip.js` (songs passed in a journey), `src/origin.js` (where a song was opened), `src/features/journey.js` (screen), `src/features/places.js` (return, end of a journey).
- Functions: `JOURNEYS`, `songsOf`, `journeyOf`, `isDone`, `nextIndex`, `nextUp`, `nextJourney`; `locks`, `stationPoints`; `seedTrip`, `tripOf`, `mergeTrips`; `openFrom`, `settle`, `place`; `openJourney`, `playInJourney`; `installPlaces`, `celebrate`.
- Data: `S.trip[song]` = 1. Journey ids: first, kids, pesach, hanukkah, purim, folk. The last journey is in localStorage, `keyfall.journey`, for this phone only.
- Used by: world, songbook, my-songs, look choice, progress merge. Tests: `scripts/test-journey.mjs`, `scripts/test-journeys.mjs`, `scripts/test-trip.mjs`, `scripts/browser/journeys.mjs`.
- Traps:
  - A song opened from the book gives stars, but does not advance a journey. Starter songs always advance.
  - Call `openFrom` before `startSong`, or the return goes to the wrong screen.
  - `tripOf` must run before a song ends. The first call makes the trip from the old stars.

## Song book
- Files: `src/songbook/songs.js` (34 songs, 5 topics), `src/songbook/notation.js` (notation to notes), `src/songbook/key.js` (saved name), `src/features/songbook.js` (screen). The 7 starter songs: `SONGS` in `public/game.js`.
- Functions: `BOOK`, `TOPICS`; `read`, `onTheBeat`, `songNotes`; `keyOf`; `installSongbook`, `openSongbook`.
- Data: a song = { id, name, emoji, topic, bpm, meter, up, credit, source, notes }. `S.bookTab` = open tab.
- Used by: journeys, world, places. Tests: `scripts/test-songbook.mjs`, `scripts/test-looks-keys.mjs`, `scripts/browser/songs.mjs`.
- Traps:
  - Stars are saved by name. Never change the name of a song or the sign in `src/songbook/key.js`.
  - The order in the list is the order in the journey.
  - `scripts/test-looks-keys.mjs` reads `SONGS` and `REPS` as text from game.js. Keep each on one line.
  - `src/songbook/songs.js` is long. Search for the id. The notation is explained at the top of `src/songbook/notation.js`.

## My songs and upload
- Files: `src/features/my-songs.js` (tab), `src/main.js` (`openFile`, `songsDb`), `src/audio-import.js` (audio to notes), `scripts/copy-model.mjs` (copies the model), `public/game.js` (`parseMidi`, `addMy`, `mySongs`, `renderMy`, `unpack`, `loadManifest`).
- Functions: `fillMySongs`, `MINE`; `audioToNotes`; `allSongs` (starter, folder, book, then uploads).
- Data: `S.my` (this phone only) = [name, [[m, t, d, right hand]]]. In the account: table `keyfall_songs`. Audio limit: 25 MB, 6 minutes.
- Used by: songbook, journeys, account. Tests: `scripts/browser/songs.mjs`; `scripts/test-audio.mjs` by hand only.
- Traps:
  - Audio import needs the network. The audio file is never sent or saved.
  - The database accepts names of 1 to 80 characters. Audio import cuts the name, MIDI import does not (found by reading only).
  - At sign-in, `moveLocalSongs` removes a local song if the account has a song with the same name (found by reading only).
  - `loadManifest` looks for songs/songs.json, which is not in the repository. This is normal.

## Quests
- File: `src/features/quests.js`.
- Functions: `QUESTS`, `QSTK` (stickers), `pickQuests`, `questsFor`, `completeQuests`, `completeLoopQuest`, `installQuests`, `levelOf`, `handOf`.
- Data: `S.quests` = { day, ids, done, p: songs of today }, `S.qStickers`.
- Used by: loop-mode, progress merge. Test: `scripts/test-quests.mjs`.
- Traps: the date selects the quests, so all phones get the same ones. A change in the list changes the quests of today. `levelOf` has a copy in `src/main.js`.

## Buddy
- File: `src/features/buddy.js`.
- Functions: `react` (when to speak), `finishLine`, `buddyOf`, `buddySay`, `bookPicker`, `parentsToggle`, `installBuddy`.
- Data: `S.buddy` (emoji), `S.buddyOff`.
- Used by: loop-mode. Test: `scripts/test-buddy.mjs`.
- Trap: in the usual design the speech bubble can cover notes. In a design, `src/looks/stage.js` moves it to the top.

## Album and daily goal
- File: `public/game.js`.
- Functions: `STK` (stickers and their price in stars), `unlocked`, `bookBtn`, `showBook`, `tick` (practice time), `rollDay`, `dayKey`, `goalSec`, `streakNow`, `chestOpen`, `ui`.
- Data: `S.day`, `S.today` (seconds), `S.goal` (minutes), `S.chest`, `S.streak`, `S.lastGoal`, `S.seen`.
- Used by: buddy and quests add parts to the album. World uses `bookBtn`. Quests and loop-mode use `dayKey`.
- Traps: the names are confusing: `showBook` is the sticker album, `openSongbook` is the song book. The time stops after 20 seconds with no key. The chest gives 5 stars and pauses the song.

## Parents corner
- Files: `public/game.js`, `index.html` (`#pm`, `#pmb`).
- Functions: `openPM` (sum as a gate), `apply` (puts `S` on the controls), backup buttons, code for stars, `renderMy`.
- Data: `S.mode`, `S.speed`, `S.labels`, `S.hear`, `S.mic`, `S.octave`, `S.sens`, `S.goal`. Defaults: `DEF`.
- Used by: account (`renderAccount`), install and buddy add parts to `#pmb`.
- Traps: at start, game.js moves all controls of the two headers in `index.html` into `#pmb`. A restored backup replaces all of `S`.

## Account and sync
- Files: `src/main.js`, `src/progress-merge.js`, `src/config.js`.
- Functions: `onUser`, `syncAccount`, `loadSongs`, `moveLocalSongs`, `pullProgress`, `pushProgress`, `upload`, `takeLooks`, `rejoin`, `renderAccount`, `progressData`; `mergeProgress`.
- Flow: sign in, load songs, move local songs, merge the progress, upload. After that each `save` uploads after 1.5 seconds.
- Merge: the side with more stars is the base (equal: the account). Then the two sides are combined for songs, trip, loops, quest stickers, quests and looks. All other fields come from the base.
- Used by: all features, by `save`. Tests: `scripts/test-merge.mjs`, `scripts/browser/looks-sync.mjs`.
- Traps:
  - `joined` must be true before an upload, or an empty phone can cover the account.
  - In `takeLooks` use `plainSave`, not `save`, or it uploads in a loop.
  - Known problems (account switch during a load): HQ notes/play-screen.md.

## Saved data
- `S` in `public/game.js`, localStorage `keyfall.settings`. All of it goes to the account, except `S.my`.

| Fields | Section |
|---|---|
| `S.songs`, `S.stars` | Result and stars |
| `S.levels`, `S.hands` | Song screen |
| `S.speed`, `S.speeds`, `S.slowBest` | Speed |
| `S.loops`, `S.loopDay` | Loop practice |
| `S.looks` | Design choice |
| `S.trip` | Journeys |
| `S.bookTab` | Song book |
| `S.my` | My songs and upload |
| `S.quests`, `S.qStickers` | Quests |
| `S.buddy`, `S.buddyOff` | Buddy |
| `S.day`, `S.today`, `S.goal`, `S.chest`, `S.streak`, `S.lastGoal`, `S.seen` | Album and daily goal |
| `S.mode`, `S.labels`, `S.hear` | Parents corner |
| `S.mic`, `S.micOff`, `S.sens`, `S.octave`, `S.cal` | Microphone |

- `S.migrated` is from an old storage (`initDb`). It is not used now.
- Other localStorage: `keyfall.journey` (Journeys), `keyfall.installHidden` (Install and updates). They stay on the phone.
- Traps: a new field is lost in a merge if the other phone has more stars. If it must not be lost, add it to `mergeProgress` and to `scripts/test-merge.mjs`. Keys by song name: see the traps of Song book.

## Database
- Files: `supabase/schema.sql` (tables, policies), `src/config.js` (address and public key), `scripts/keep-awake.mjs`, `.github/workflows/keep-awake.yml` (one time each day).
- Tables: `keyfall_songs` (id, user_id, name, emoji, source, notes), `keyfall_progress` (user_id, data, updated_at). Each account sees only its rows.
- Calls: only in `src/main.js` (`songsDb`, `loadSongs`, `moveLocalSongs`, `takeLooks`, `upload`, `pullProgress`) and Supabase sign-in.
- Used by: account, upload. Test: `scripts/test-keep-awake.mjs`.
- Traps: limits: progress less than 100000 bytes, notes less than 300000. `supabase/schema.sql` is a copy: a change there does not change the server. A free project can pause after 7 quiet days.

## Navigation
- Files: `src/screens.js` (which screen, one step up), `src/features/back-button.js`, `src/features/background.js`.
- Functions: `isHome`, `depth`, `up`; `installBackButton`; `installBackground`.
- Data: none saved. The screen is known only by the elements on the page.
- Used by: install (`isHome`). Test: `scripts/browser/back.mjs`.
- Traps: a new screen needs its back button in `up`, and its depth in `depth`. An empty `#home` means "a song plays".

## Install and updates
- Files: `src/features/install.js`, `scripts/sw-template.js`, `scripts/build-sw.mjs` (makes dist/sw.js), `public/manifest.webmanifest`, `index.html` (catches the install event early, `kfInstall`).
- Functions: `installInstall`, `watchVersions`, `draw`, `appleHelp`.
- Data: localStorage `keyfall.installHidden`.
- Used by: world map (button below it). Test: `scripts/browser/install.mjs`.
- Traps: a phone gets a new version only after a tap on the update button or a restart of the app. The model for audio is not kept offline. All other files of the build are kept, so each large picture makes the download larger.

## Page and style
- Files: `index.html` (elements, colors, base CSS), `src/features/*.js` (each feature adds its CSS in `addStyle`), `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/maskable-512.png`, `public/icons/apple-180.png`.
- Elements: `#cv` canvas, `#cvw` its frame, `#home` screens, `#res` result, `#pm` and `#pmb` parents corner, `#kb` top bar, `#cards` cards of a screen.
- Data: CSS variables in `:root`. `theme` copies them to `C` for the canvas.
- Used by: all screens.
- Traps: the page is right to left. There is a dark mode. Many screens replace `#home` with `innerHTML`, so handlers on old elements are lost.

## Shared parts

| File | Gives | Used by |
|---|---|---|
| `src/stars.js` | `starsText` | journey, songbook, my-songs |
| `src/songbook/key.js` | `keyOf` | journeys, songbook |
| `src/origin.js` | `openFrom`, `settle`, `place` | places, journey, songbook, my-songs |
| `src/trip.js` | `tripOf`, `mergeTrips` | world, places, journey, progress merge |
| `src/journeys.js` | `JOURNEYS`, `songsOf`, `journeyOf` | trip, look choice, 6 feature files |
| `src/screens.js` | `isHome`, `depth`, `up` | back-button, install |
| `src/looks/keys.js`, `src/looks/paint.js` | keys and drawing | all designs |
| `public/game.js` | `$`, `msg`, `showErr`, `nm`, `dayKey`, `keepAwake` | all features |

- Trap: `src/trip.js`, `src/looks/choice.js` and `src/progress-merge.js` are pure and tested in Node. Do not use the page or `S` in them.

## Build and release
- Files: `package.json` (version, commands), `package-lock.json`, `vite.config.js`, `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`, `scripts/release.py`, `scripts/release-tags.sh`, `.gitignore`.
- Commands: `npm install`, `npm run dev`, `npm run build` (copies the model, builds, makes the service worker), `npm run check:design` (Impeccable design checks; CI reports them and does not stop on them).
- Impeccable skill (`/impeccable`): `.claude/skills/impeccable/`, `.claude/agents/`, hooks in `.claude/settings.json` (design check after each UI edit). Update with `npx impeccable update`. Third-party files: do not edit.
- Flow: a pull request runs the checks. If it is not a draft, `scripts/release.py` merges it and starts the deploy to GitHub Pages. A new version in `package.json` gets a tag and a release.
- Used by: all changes. Rules for drafts and approval: HQ instructions.md.
- Traps: a pull request that is not a draft goes live with no more questions. Also a change in documents starts a deploy. Never merge, tag or release by hand. With no new version there is no tag.

## Tests
- Unit: `scripts/run-tests.mjs` runs all test files side by side: `npm test`. No install is necessary. One test: `node scripts/test-speed.mjs`.
- Browser: files in `scripts/browser/`: `scripts/browser/songs.mjs`, `scripts/browser/install.mjs`, `scripts/browser/back.mjs`, `scripts/browser/journeys.mjs`, `scripts/browser/looks.mjs`, `scripts/browser/looks-birds.mjs`, `scripts/browser/looks-staff.mjs`, `scripts/browser/looks-sync.mjs`. Shared: `scripts/browser/kit.mjs`. They need a build in dist, Chrome and playwright-core. Pictures go to shots.
- Which test for which section: see the "Used by" line of the section.
- Used by: `.github/workflows/ci.yml`. A new browser check needs its name in the `matrix` there. A new unit test needs only the name `scripts/test-*.mjs`.
- Traps: `scripts/test-audio.mjs` has a fixed path of an old computer and is not in `npm test`. The checks block the real Supabase. No check uses a real phone, sound or microphone.

## Docs and folders
Each fact has one home. If two places disagree, the first in this table wins. The code wins for what the app does now.

| Place | What it holds | When to read |
|---|---|---|
| HQ My-Apps/Keyfall/instructions.md | rules of work, approval | at the start of each task |
| HQ About/code-rules.md | code rules for all apps | before you change code |
| HQ My-Apps/Keyfall/notes/play-screen.md | decisions, open questions, known problems | before a change of the play screen |
| HQ My-Apps/Keyfall/references/play-screen.md | links to designs, behavior to keep, edge cases | before a change of a design |
| HQ My-Apps/Keyfall/voice.md, HQ About/writing-style.md | how to write | before you write text for a person |
| `CLAUDE.md` | how to use this map | loads by itself |
| `MAP.md` | where things are in the code | index, then one section |
| `README.md` | what the app is, for people (Hebrew) | when the public description changes |
| Project memory MEMORY.md, job-estimates.md | current status, cost log | at the start and the end of a task |
| `supabase/schema.sql` | tables | see Database |
| Branch claude/play-designs, folder design/play (draft PR 14) | first designs, `art.py` | for new pictures or a new design |
| Branch claude_b/project-thread-w3rfmg, folder design/birds (draft PR 17) | four bird styles | only for a new bird style |

HQ is the private repository BarakBarz/Barak-HQ.

Project files (shared folder, not in Git):

| Place | What it holds | When to read |
|---|---|---|
| play-screen-handover.md | old handover | do not read. HQ replaced it |
| birds-options/ | page and pictures of early bird options | only for the history of the birds |
| night-island/, pixel-birds/ | pictures of the finished designs | to see a design without a build |
| 20261229-0742-55.4508729.mp4 | video, not opened | only if Barak mentions it |

Code folders: `src/features/` (one file for each feature), `src/looks/` (designs), `src/songbook/` (songs), `public/` (files that are copied as they are), `scripts/` (build, release, tests), `supabase/` (tables), `.github/workflows/` (automation).

## Not checked
- Read by names of functions and comments only, not line by line: the drawing code of the two designs, `src/features/look-picker.js`, `src/loops.js`, `src/world-map.js`, the bodies of the tests, the songs themselves.
- The server: `supabase/schema.sql` was not compared with the real database.
- Nothing was run on a phone. The traps come from the code, its comments and HQ.
- The project video and the pictures were not opened.
