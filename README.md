# Keyfall 🎹

משחק פסנתר לילדים מגיל 6, בעברית ובמובייל. תווים נופלים על קלידים, מנגנים במסך, במקלדת MIDI או בפסנתר אמיתי דרך המיקרופון.

## מה יש בגרסה 2
- 7 שירי פתיחה במסע, ו**ספר שירים** עם 34 שירים בעברית לפי נושאים.
- **התקנה בטלפון:** עובד כאפליקציה, גם בלי אינטרנט (שירים מהחשבון והמרת הקלטות צריכים רשת).
- **העלאת כל שיר:** קובץ MIDI, או קובץ שמע (mp3, m4a, wav). השמע הופך לתווים בתוך הדפדפן עם Basic Pitch, ושום קובץ שמע לא נשמר.
- **3 רמות לכל שיר:** קל (עד 5 קלידים), בינוני (מנגינה, אוקטבה אחת), מלא.
- **חשבון:** שירים, כוכבים, מדבקות והגדרות נשמרים ב-Supabase ועוברים בין טלפונים.

## מבנה
- `index.html`, `public/game.js` – המשחק עצמו.
- `src/main.js` – חשבונות, סנכרון, רמות והעלאת שמע.
- `src/songbook/` – השירים בעברית (`songs.js`) והסימון שבו הם כתובים (`notation.js`). כדי להוסיף שיר, מוסיפים לרשימה. המסך: `src/features/songbook.js`.
- `src/features/install.js` – כפתור ההתקנה והודעה על גרסה חדשה. `scripts/build-sw.mjs` בונה את `sw.js`, ששומר את המשחק בטלפון.
- `src/features/back-button.js`, `src/features/background.js` – כפתור החזרה של הטלפון, ויציאה מהאפליקציה.
- `scripts/browser/` – בדיקות בכרום אמיתי, רצות במקביל בכל PR.
- `src/simplify.js` – מנוע הפישוט. בדיקות: `npm test`.
- `src/audio-import.js` – המרת שמע לתווים.
- `supabase/schema.sql` – הטבלאות `keyfall_songs` ו-`keyfall_progress`, כל חשבון רואה רק את השורות שלו.
- `.github/workflows/ci.yml` – PR שאינו טיוטה ועבר את הבדיקות ממוזג לבד דרך `scripts/release.py`.
- `.github/workflows/deploy.yml` – בונה ומפרסם ל-GitHub Pages, ואז יוצר תג ו-Release לגרסה חדשה ב-`package.json` וכותב את התוצאה ב-PR.
- `.github/workflows/keep-awake.yml` – כמה קריאות קטנות ל-Supabase פעם ביום, כדי שהשרת לא יושהה.

## הרצה מקומית
```
npm install
npm run dev
```
