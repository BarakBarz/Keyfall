# Keyfall: rules for Claude

Project rules, decisions and open work: private repository BarakBarz/Barak-HQ, folder My-Apps/Keyfall/ (start with instructions.md). HQ wins.

## Code map (rule of 2026-12-30)
- Read the two indexes of MAP.md first: `sed '/^---$/q' MAP.md`
- Then read only your section of MAP.md, and only the files that it names. Change the name in this command:
  `awk '/^## /{f=($0=="## Speed")} f' MAP.md`
- Update MAP.md in the same change as the code: a new, moved or deleted file, function, saved field, wrapper or trap.
- The code wins. If the map is wrong, correct the map.
