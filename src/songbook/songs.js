// The Hebrew song book. Every melody is a folk tune, or its composer died more than 70 years ago (Israeli copyright law, 2007, section 38).
// source: where the melody credit was read. The notes were read from printed scores and are shown without words.
// up: semitones added when playing, so the song sits on mostly white keys. bpm: quarter notes a minute.
// The order inside a topic is from easy to hard, and it is the order in the book and in the journey (it opens song by song).
// Stars are saved by the name, so a name never changes.
export const TOPICS = [
  { id: 'hanukkah', name: 'חנוכה', emoji: '🕎' },
  { id: 'purim', name: 'פורים', emoji: '🎭' },
  { id: 'pesach', name: 'פסח וסוכות', emoji: '🍷' },
  { id: 'folk', name: 'שירי עם', emoji: '🎻' },
  { id: 'kids', name: 'שירי ילדים', emoji: '🧸' },
];

export const BOOK = [
  {
    id: 'hanuka', name: 'חנוכה חנוכה', emoji: '🕎', topic: 'hanukkah', bpm: 92, meter: [2, 4], up: 0,
    credit: 'עממי גרמני', source: 'https://www.zemereshet.co.il/song.asp?id=221',
    notes: `g.5 e.5 g.5 r.5 | g.5 e.5 g.5 r.5 | e.5 g.5 c'.5 b.5 | a2 |
      f.5 d.5 f.5 r.5 | f.5 d.5 f.5 r.5 | d.5 f.5 b.5 a.5 | g2 |
      g.5 e.5 g.5 r.5 | g.5 e.5 g.5 r.5 | e.5 g.5 c'.5 b.5 | a2 |
      b.5 b.5 b.5 r.5 | b.5 b.5 b.5 r.5 | b.5 g.5 a.5 b.5 | c'2`,
  },
  {
    id: 'likhvod', name: 'לכבוד החנוכה', emoji: '🎁', topic: 'hanukkah', bpm: 108, meter: [4, 4], up: 5,
    credit: 'עממי חסידי', source: 'https://www.zemereshet.co.il/song.asp?id=3',
    notes: `b,1 | g1.5 f#.5 e1 e.5 b,.5 | e1.5 b,.5 e1 e.5 f#.5 | g1 g.5 e.5 a1 a.5 f#.5 |
      g3 e.5 f#.5 | g1 g.5 e.5 a1 a.5 f#.5 | g3 e1 | g1.5 b.5 a1 a1 |
      a2 a1 a1 | e1.5 a.5 g1 g1 | g2 g1 g1 | d1.5 f#.5 e1 e1 |
      g1.5 e.5 a1 a1 | g1 g1 f#.5 e.5 f#1 | e3`,
  },
  {
    id: 'mizehidlik', name: 'מי זה הדליק', emoji: '✨', topic: 'hanukkah', bpm: 116, meter: [3, 4], up: 5,
    credit: 'עממי יידי', source: 'https://www.zemereshet.co.il/song.asp?id=1110',
    notes: `b1 b1 b1 | c'2 d'1 | b2 b1 | a2 g1 |
      b2 b1 | c'1 b1 a1 | d'3 | r2 g1 |
      b2 b1 | c'2 d'1 | b2 b1 | a1 f#1 g1 |
      b1 f#1 g1 | a1 g1 f#1 | e3 | r3 |
      b,1 e1 f#1 | g1.5 f#.5 e1 | a1 b1 a1 | g1.5 f#.5 e1 |
      b,1 e1 f#1 | g1.5 f#.5 e1 | f#.5 f#.5 f#1 f#1 | e3`,
  },
  {
    id: 'simushemen', name: 'שימו שמן', emoji: '🫒', topic: 'hanukkah', bpm: 80, meter: [4, 4], up: 4,
    credit: 'עממי חסידי', source: 'https://www.zemereshet.co.il/song.asp?id=223',
    notes: `f1 eb1 f.5 f1 g.5 | ab.5 bb.25 ab.25 g.5 ab.25 g.25 f.5 ab1 f.5 | f1 eb1 f.5 f1 g.5 | ab.5 bb.25 ab.25 g.5 ab.25 g.25 f.5 f.5 r1 |
      f.75 ab.25 c'1 c'2 | f.75 ab.25 c'1 c'2 | db'1 c'.75 bb.25 bb.5 a1 bb.5 | c'.5 db'.25 c'.25 bb.5 c'.25 bb.25 a.5 f1 f.5 |
      db'1 c'.5 c'.5 bb.5 a1 bb.5 | c'.5 db'.25 c'.25 bb.5 c'.25 bb.25 a2`,
  },
  {
    id: 'hanukiya', name: 'חנוכייה יפהפייה', emoji: '🔥', topic: 'hanukkah', bpm: 84, meter: [2, 4], up: 7,
    credit: 'אברהם גולדפאדן (נפטר ב-1908), עממי', source: 'https://www.zemereshet.co.il/song.asp?id=222',
    notes: `d.5 | f.5 f.5 e.75 d.25 | f.5 f.5 e.75 d.25 | f.5 f.5 g.5 g.5 |
      a1.5 r.5 | f.5 a.5 e.75 d.25 | f.5 a.5 e.75 d.25 | a.5 g.5 f.5 e.5 |
      d1 r.5 a,.5 | d.5 e.5 f.5 d.5 | a.5 a.5 a.75 d.25 | bb.5 bb.5 d'.5 bb.5 |
      a2 | f.5 f.25 f.25 e.75 d.25 | f.5 f.25 f.25 g1 | a.75 g.25 f.5 g.5 |
      a2 | f.5 f.25 f.25 e.75 d.25 | f.5 f.25 f.25 g1 | a.75 g.25 f.5 e.5 |
      d1.5`,
  },
  {
    id: 'sevivon', name: 'סביבון סוב סוב סוב', emoji: '🌀', topic: 'hanukkah', bpm: 88, meter: [4, 4], up: 5,
    credit: 'עממי', source: 'https://www.zemereshet.co.il/song.asp?id=111',
    notes: `e.5 e.5 f#1 g.5 g.5 f#1 | b.5 b.5 a.25 g.25 f#.25 e.25 g.5 g.5 f#1 | e.5 e.5 f#1 g.5 g.5 a1 | b.5 b.5 b.5 b,.5 e.5 e.5 e1 |
      a.5 a.5 a.5 c'.5 b.5 b.5 g.25 f#.25 e.5 | d#.5 d#.5 b,.5 d#.5 e.5 f#.5 g.25 f#.25 e.5 | a.5 a.5 a.5 c'.5 b1 g.25 f#.25 e.5 | d#.5 d#.5 b,.5 d#.5 e.5 e.5 e1`,
  },
  {
    id: 'maoztzur', name: 'מעוז צור', emoji: '🪨', topic: 'hanukkah', bpm: 100, meter: [4, 4], up: 4,
    credit: 'עממי גרמני', source: 'https://www.zemereshet.co.il/song.asp?id=917',
    notes: `eb1 bb,1 eb1 ab1 | g1 f1 eb2 | bb1 c'1 f1 g.5 ab.5 | g1 f1 eb2 |
      eb1 bb,1 eb1 ab1 | g1 f1 eb2 | bb1 c'1 f1 g.5 ab.5 | g1 f1 eb2 |
      bb1.5 bb.5 c'1 d'1 | eb'2 bb2 | eb'1 d'1 c'1 bb1 | bb.5 ab.5 g.5 ab.5 f2 |
      g1.5 ab.5 bb1.5 g.5 | f1.5 g.5 ab1.5 ab.5 | g1 f1 eb1 ab1 | g1 f1 eb2`,
  },
  {
    id: 'yemei', name: 'ימי החנוכה', emoji: '🥁', topic: 'hanukkah', bpm: 112, meter: [4, 4], up: -2,
    credit: 'עממי יידי', source: 'https://www.zemereshet.co.il/song.asp?id=1108',
    notes: `e.5 | b.5 b.5 b.5 b.5 e'1 b.5 b.5 | b1 a.5 g.5 a1 g.5 g.5 | b.5 b.5 b.5 b.5 e'1 b.5 b.5 |
      b1 a.5 g.5 a1 g1 | g.5 a.5 b.5 a.5 g1 g.5 g.5 | a1 g.5 f#.5 g2 | g.5 a.5 b.5 a.5 g1 g1 |
      a1 g.5 f#.5 e1 e1 | b1 b2 e1 | b1 b2 e1 | b1 b.5 b.5 c'1 b.5 a.5 |
      b3 r1 | b1 b.5 b.5 c'1 b.5 a.5 | b.5 b.5 b.5 b.5 c'1 b.5 a.5 | g1 g.5 g.5 a.5 a.5 g.5 f#.5 |
      e2`,
  },
  {
    id: 'miyimalel', name: 'מי ימלל', emoji: '🛡️', topic: 'hanukkah', bpm: 88, meter: [4, 4], up: 0,
    credit: 'עממי', source: 'https://www.zemereshet.co.il/song.asp?id=395',
    notes: `f.5 f.25 c.25 f.5 g.5 a.5 a.25 f.25 g.5 bb.5 | a1 c'1 a1 c'1 | f.5 f.25 c.25 f.5 g.5 a.5 a.25 f.25 g.5 a.5 | f1 d1 f2 |
      f.5 f.25 c.25 f.5 g.5 a.5 a.25 f.25 g.5 bb.5 | a1 c'1 a1 c'1 | f.5 f.25 c.25 f.5 g.5 a.5 a.25 f.25 g.5 a.5 | f1 d1 f2 |
      c'4 | c'.5 eb'.5 d'.5 c'.5 b.5 g.5 b.5 d'.5 | c'4 | c'.5 eb'.5 d'.5 c'.5 b.5 g.5 b.5 d'.5 |
      c'4 | ab.5 c'.5 b.5 ab.5 g.5 ab.5 bb.5 c'.5 | c'4 | ab.5 c'.5 b.5 ab.5 g.5 f.5 g.5 ab.5 |
      f4`,
  },
  {
    id: 'hagpurim', name: 'חג פורים', emoji: '🎭', topic: 'purim', bpm: 96, meter: [2, 4], up: -2,
    credit: 'עממי חסידי', source: 'https://www.zemereshet.co.il/song.asp?id=230',
    notes: `g.5 a.5 g1 | g.5 a.5 g1 | g.5 a.5 g.5 a.5 | g.5 f#.5 e1 |
      a.5 a.5 a1 | a.5 a.5 a1 | e.5 a.5 g.5 f#.5 | g1 r1 |
      g.5 a.5 g1 | g.5 a.5 g1 | g.5 a.5 g.5 a.5 | g.5 f#.5 e1 |
      a.5 a.5 a1 | a.5 a.5 a1 | e.5 a.5 g.5 f#.5 | g1 r1 |
      b.5 b.25 b.25 a.5 g.5 | a.5 a.5 a1 | a.5 a.25 a.25 g.5 e.5 | g.5 g.5 g1 |
      b.5 b.25 b.25 a.5 g.5 | a.5 a.5 a1 | e.5 a.5 g.5 f#.5 | e1 r1`,
  },
  {
    id: 'adar', name: 'משנכנס אדר', emoji: '😄', topic: 'purim', bpm: 112, meter: [4, 4], up: 2,
    credit: 'עממי חסידי', source: 'https://www.zemereshet.co.il/song.asp?id=281',
    notes: `c.5 f.5 f.5 f.5 f.5 f.5 f.5 f.5 | f.5 a.5 a.5 a.5 a.5 a.5 a.5 a.5 | c'1 a1 g.5 f.5 g.5 f.5 | a3 r1 |
      c.5 f.5 f.5 f.5 f.5 f.5 f.5 f.5 | f.5 a.5 a.5 a.5 a.5 a.5 a.5 a.5 | c'1 a1 g.5 f.5 g.5 a.5 | f3 r1 |
      bb1.5 a.5 bb.5 c'.5 a1 | bb1.5 a.5 bb.5 c'.5 a1 | c'1 a1 g.5 f.5 g.5 f.5 | a4 |
      bb1.5 a.5 bb.5 c'.5 a1 | bb1.5 a.5 bb.5 c'.5 a1 | c'1 a1 g.5 f.5 g.5 a.5 | f3 r1`,
  },
  {
    id: 'yompurim', name: 'יום פורים', emoji: '🎪', topic: 'purim', bpm: 92, meter: [4, 4], up: 4,
    credit: 'עממי', source: 'https://www.zemereshet.co.il/song.asp?id=1909',
    notes: `c.5 db.5 e.5 f.5 g.5 ab.5 g.5 f.5 | g.5 g.5 ab.25 g.25 ab.25 f.25 g.5 g.5 e.5 c.5 | c.5 db.5 e.5 f.5 g.5 ab.5 bb1 | c'.75 bb.25 ab.25 g.25 c'.25 bb.25 ab.5 g.5 f1 |
      ab.5 f.5 ab.5 f.5 ab.5 g1.5 | bb.5 g.5 bb.5 g.5 bb.5 ab1.5 | c'.5 ab.5 c'.5 ab.5 ab.5 c'.5 eb'.5 c'.5 | bb.5 ab.5 g.5 f.5 c'.5 bb.25 db'.25 c'1 |
      ab.5 f.5 ab.5 f.5 ab.5 g1.5 | bb.5 g.5 bb.5 g.5 bb.5 ab1.5 | c'.5 ab.5 c'.5 ab.5 ab.5 c'.5 eb'.5 c'.5 | bb.5 ab.5 g.5 ab.5 f2`,
  },
  {
    id: 'yomtov', name: 'יום טוב לנו', emoji: '🎉', topic: 'purim', bpm: 100, meter: [4, 4], up: 0,
    credit: 'עממי', source: 'https://www.zemereshet.co.il/song.asp?id=273',
    notes: `a1 d1 a.5 g1.5 | f.5 e.5 d.5 c#.5 d.5 e.5 f.5 g.5 | a1 d.5 d.5 a.5 g1 e.5 | f.5 e.5 d.5 c#.5 d2 |
      a.5 b.5 c'.5 b.5 c'.5 b.5 a1 | g#.5 g#.5 e.5 g#.5 a1 a1 | a.5 b.5 c'.5 b.5 c'.5 b.5 a1 | g#.5 g#.5 e.5 g#.5 a1 a1 |
      a1 d1 a.5 g1.5 | f.5 e.5 d.5 c#.5 d.5 e.5 f.5 g.5 | a1 d.5 d.5 a.5 g1 e.5 | f.5 e.5 d.5 c#.5 d2`,
  },
  {
    id: 'eliyahu', name: 'אליהו הנביא', emoji: '🚪', topic: 'pesach', bpm: 84, meter: [3, 4], up: 4,
    credit: 'עממי אשכנזי', source: 'https://www.zemereshet.co.il/song.asp?id=269',
    notes: `ab.75 g.25 f1 f1 | e.75 c.25 f2 | ab.75 g.25 f1 f1 | e.75 c.25 f2 |
      ab.75 g.25 f1 f.5 f.5 | ab.5 bb.5 c'2 | c'.5 c'.5 ab1 c'.5 c'.5 | bb.5 bb.5 g1 bb1 |
      ab.75 g.25 f.5 db'.5 c'.5 bb.5 | ab.75 bb.25 c'2 | c'.5 c'.5 ab1 c'.5 c'.5 | bb.5 bb.5 g1 bb1 |
      ab.75 g.25 f.5 db'.5 c'.5 bb.5 | ab.75 g.25 f2`,
  },
  {
    id: 'lamasuka', name: 'למה סוכה זו', emoji: '🌿', topic: 'pesach', bpm: 84, meter: [4, 4], up: 3,
    credit: 'עממי', source: 'https://www.zemereshet.co.il/song.asp?id=2120',
    notes: `e.5 e.5 g#.5 e.5 a2 | g#.5 a.5 g#.5 f.5 e2 | e.5 e.5 g#.5 e.5 a2 | g#.5 a.5 g#.5 f.5 e2 |
      g#.5 a.25 a.25 b.5 c'.5 a.5 a.5 a1 | g#.5 a.25 a.25 b.5 c'.5 a.5 a.5 a1 | g#.5 a.25 a.25 b.5 c'.5 d'.5 c'.5 b.5 a.5 | b.5 a.5 g#.5 a.5 b2 |
      g#.5 a.25 a.25 b.5 c'.5 d'.5 c'.5 b.5 a.5 | b.5 a.5 g#.5 f.5 e2`,
  },
  {
    id: 'dayenu', name: 'דיינו', emoji: '🍷', topic: 'pesach', bpm: 108, meter: [4, 4], up: 0,
    credit: 'עממי חסידי', source: 'https://www.zemereshet.co.il/song.asp?id=3766',
    notes: `e.5 g.5 g.5 g.5 g.5 a.5 g.5 f.5 | e.5 g.5 g.5 g.5 g.5 a.5 g.5 f.5 | e.5 g.5 d.5 f.5 e.5 g.5 d.5 f.5 | e1 d1 c2 |
      e.5 g.5 g.5 g.5 g.5 a.5 g.5 f.5 | e.5 g.5 g.5 g.5 g.5 a.5 g.5 f.5 | e.5 g.5 d.5 f.5 e.5 g.5 d.5 f.5 | e1 d1 c2 |
      e1 e1 g.5 f1 d.5 | f1 f1 a.5 g1 e.5 | g1 g1 c'.5 b1 b.5 | b.5 g.5 a.5 b.5 c'.5 g.5 e.5 c.5 |
      e1 e1 g.5 f1 d.5 | f1 f1 a.5 g1 e.5 | g1 g1 c'.5 b1 b.5 | b.5 g.5 a.5 b.5 c'2`,
  },
  {
    id: 'shalomhaverim', name: 'שלום חברים', emoji: '🕊️', topic: 'folk', bpm: 104, meter: [4, 4], up: -2,
    credit: 'עממי', source: 'https://www.hymnary.org/tune/shalom_chaverim',
    notes: `b,1 | e1 e.5 f#.5 g1 e1 | g1 g.5 a.5 b1 b1 | e'3 d'1 |
      b3 b1 | e'1 b.5 a.5 g1 a1 | b1 g.5 f#.5 e1 b,1 | e3 f#.5 g.5 |
      e3`,
  },
  {
    id: 'hevenu', name: 'הבאנו שלום עליכם', emoji: '👋', topic: 'folk', bpm: 112, meter: [2, 4], up: 7,
    credit: 'פרנץ הברל (1840–1910)', source: 'https://www.zemereshet.co.il/song.asp?id=3152',
    notes: `a,.5 d.5 f.5 | a2 | f1.5 e.5 | e.5 d1.5 |
      r.5 d.5 f.5 a.5 | d'2 | bb1.5 a.5 | a.5 g1.5 |
      r.5 g.5 a.5 bb.5 | a1.5 e.5 | a1.5 g.5 | g.5 f1.5 |
      r.5 e.5 f.5 g.5 | a1 a1 | a1 a1 | a.5 g.5 f.5 e.5 |
      d2`,
  },
  {
    id: 'artza', name: 'ארצה עלינו', emoji: '⛵', topic: 'folk', bpm: 112, meter: [4, 4], up: -2,
    credit: 'עממי חסידי', source: 'https://www.zemereshet.co.il/song.asp?id=350',
    notes: `e.5 b1 a.5 b1 a1 | g.5 a1 g.5 a1 g1 | e.5 e1 d.5 g1 f#1 | e3 r1 |
      e.5 b1 a.5 b1 a1 | g.5 a1 g.5 a1 g1 | e.5 e1 d.5 g1 f#1 | e3 r1 |
      b.5 b1 c'.5 d'1 e'1 | b.5 b1 a.5 b.5 a.5 g1 | b.5 b1 c'.5 d'1 e'1 | b.5 b1 a.5 b.5 a.5 g1 |
      g.5 a1 g.5 a1 g1 | e2 e1 r1 | g.5 a1 g.5 a1 g1 | e2 e1 r1`,
  },
  {
    id: 'kibesimcha', name: 'כי בשמחה תצאו', emoji: '⛰️', topic: 'folk', bpm: 72, meter: [4, 4], up: 7,
    credit: 'עממי', source: 'https://www.zemereshet.co.il/song.asp?id=606',
    notes: `a.5 g.25 f.25 g.25 a.25 g.5 a.5 g.25 f.25 g1 | a.5 g.25 f.25 g.25 a.25 g.5 f.5 e.5 d1 | d.5 e.25 f.25 g.25 f.25 e.5 d.5 d'.5 d'1 | d.5 e.25 f.25 g.25 f.25 e.5 d1.5 a.5 |
      a.5 a.5 bb.25 a.25 g.5 a.5 g.5 g.5 f.25 e.25 | f.5 g.25 f.25 e.25 d.25 e.5 f.5 e.5 d.5 a,.5 | d.5 d.5 d.5 d.25 e.25 f.5 g.5 g.5 a.25 bb.25 | a.5 bb.25 a.25 g.25 f.25 g.5 a.5 g.25 g.25 f.5 e.5 |
      d.5 e.25 f.25 g.5 f.25 e.25 d2 | d.5 e.25 f.25 g.5 f.25 e.25 d2`,
  },
  {
    id: 'hinematov', name: 'הנה מה טוב', emoji: '🤝', topic: 'folk', bpm: 80, meter: [4, 4], up: 5,
    credit: 'עממי', source: 'https://www.zemereshet.co.il/song.asp?id=2775',
    notes: `e/3 e/3 e/3 e/3 e/3 e/3 a1 g1 | f#/3 e/3 f#/3 g.75 f#.25 e1 b,1 | e/3 e/3 e/3 e/3 e/3 e/3 a1 g1 | f#/3 e/3 f#/3 g.75 f#.25 e1 e1 |
      b1 e'1 d'.75 c'.25 b1 | a/3 g/3 a/3 b.75 a.25 g2 | b1 e'1 d'.75 c'.25 b1 | a/3 g/3 a/3 b.75 a.25 g1 f#1 |
      e/3 e/3 e/3 e/3 e/3 e/3 a1 g1 | f#/3 e/3 f#/3 g.75 f#.25 e1 b,1 | e/3 e/3 e/3 e/3 e/3 e/3 a1 g1 | f#/3 e/3 f#/3 g.75 f#.25 e1 e1`,
  },
  {
    id: 'anubanu', name: 'אנו באנו ארצה', emoji: '🧱', topic: 'folk', bpm: 92, meter: [2, 4], up: 5,
    credit: 'עממי', source: 'https://www.zemereshet.co.il/song.asp?id=717',
    notes: `b,.5 e.5 g.5 f#.5 | e1 e.75 e.25 | a.5 a.5 g.5 f#.5 | g1 g1 |
      b,.5 e.5 g.5 f#.5 | e1 e.75 e.25 | a.5 a.5 g.5 f#.5 | e2 |
      b,.5 e.5 g.5 f#.5 | e1 e.75 e.25 | a.5 a.5 g.5 f#.5 | g1 g1 |
      b,.5 e.5 g.5 f#.5 | e1 e.75 e.25 | a.5 a.5 g.5 f#.5 | e2 |
      a1 a1 | a1 a1 | a.5 b.5 c'.5 a.5 | g.5 f#.5 e1 |
      e.5 f#.5 g1 | f#.5 g.5 a1 | b.5 a.5 g.5 a.5 | b2 |
      a1 a1 | a1 a1 | a.5 b.5 c'.5 a.5 | g.5 f#.5 e1 |
      e.5 f#.5 g1 | f#.5 g.5 a1 | b.5 a.5 g.5 f#.5 | e2`,
  },
  {
    id: 'hatikva', name: 'התקווה', emoji: '🇮🇱', topic: 'folk', bpm: 76, meter: [4, 4], up: 7,
    credit: 'עממי רומני', source: 'https://www.zemereshet.co.il/song.asp?id=438',
    notes: `d.5 e.5 f.5 g.5 a1 a1 | bb.5 a.5 bb.5 d'.5 a2 | g1 g.5 g.5 f1 f1 | e.5 d.5 e.5 f.5 d1.5 a,.5 |
      d.5 e.5 f.5 g.5 a1 a1 | bb.5 a.5 bb.5 d'.5 a2 | g1 g.5 g.5 f1 f1 | e.5 d.5 e.5 f.5 d2 |
      d1 d'1 d'1 d'1 | c'.5 d'.5 c'.5 bb.5 a2 | d1 d'1 d'1 d'1 | c'.5 d'.5 c'.5 bb.5 a2 |
      c'1 c'.5 c'.5 f1 f1 | g.5 a.5 bb.5 c'.5 a1 g.5 f.5 | g1 g1 f1 f.5 f.5 | e.5 d.5 e.5 f.5 d2 |
      g1 g.5 g.5 f1 f1 | g.5 a.5 bb.5 c'.5 a1 g.5 f.5 | g1 g1 f1 f.5 f.5 | e.5 d.5 e.5 f.5 d2`,
  },
  {
    id: 'simantov', name: 'סימן טוב ומזל טוב', emoji: '🎊', topic: 'folk', bpm: 116, meter: [4, 4], up: 7,
    credit: 'עממי חסידי', source: 'https://www.zemereshet.co.il/song.asp?id=15376',
    notes: `d.5 d.5 d.5 a,.5 d.5 d.5 d.5 a,.5 | d.5 d.5 d.5 a,.5 d.5 d.5 d1 | f.5 f.5 f.5 d.5 f.5 f.5 f.5 d.5 | f.5 f.5 f.5 d.5 f.5 f.5 f1 |
      g.5 g.5 g.5 f.5 g.5 g.5 g.5 f.5 | g.5 g.5 g.5 a.5 f.5 e.5 d1 | d1 g1 g1 f.5 e.5 | f3 r1 |
      d.5 d.5 d.5 a,.5 d.5 d.5 d.5 a,.5 | d.5 d.5 d.5 a,.5 d.5 d.5 d1 | f.5 f.5 f.5 d.5 f.5 f.5 f.5 d.5 | f.5 f.5 f.5 d.5 f.5 f.5 f1 |
      g.5 g.5 g.5 f.5 g.5 g.5 g.5 f.5 | g.5 g.5 g.5 a.5 f.5 e.5 d1 | d1 g1 g1 f.5 e.5 | d3 r1 |
      d.5 e.5 f1 f1 f.5 f.5 | g1 g.5 f.5 f2 | g1.5 f.5 f.5 e.5 e.5 d.5 | f3 r1 |
      d.5 e.5 f1 f1 f.5 f.5 | g1 g.5 f.5 f2 | g1.5 f.5 f.5 e.5 e.5 d.5 | d3 r1`,
  },
  {
    id: 'havanagila', name: 'הבה נגילה', emoji: '💃', topic: 'folk', bpm: 108, meter: [4, 4], up: 0,
    credit: 'עממי חסידי', source: 'https://www.zemereshet.co.il/song.asp?id=1271',
    notes: `e1 e1 r.5 g#.5 f.5 e.5 | g#1 g#1 r.5 b.5 a.5 g#.5 | a1 a1 r.5 c'.5 b.5 a.5 | g#1 f.25 e.25 f.5 g#2 |
      e1 e1 r.5 g#.5 f.5 e.5 | g#1 g#1 r.5 b.5 a.5 g#.5 | a1 a1 r.5 c'.5 b.5 a.5 | g#1 f.25 e.25 f.5 e2 |
      g#.5 g#1 f.5 e.5 e.5 e1 | f.5 f1 e.5 d.5 d.5 d1 | d1 f1 d1 a1 | g#1 f.25 e.25 f.5 g#2 |
      g#.5 g#1 f.5 e.5 e.5 e1 | f.5 f1 e.5 d.5 d.5 d1 | d1 f1 d1 a1 | g#1 f.25 e.25 f.5 e2 |
      a2 c'2 | a1 a1 a1 a1 | a.25 a.25 a.25 a.25 c'.75 b.25 a.5 c'.5 b.5 a.5 | a.25 a.25 a.25 a.25 c'.75 b.25 a.5 c'.5 b.5 a.5 |
      b.25 b.25 b.25 b.25 d'.75 c'.25 b.5 d'.5 c'.5 b.5 | b.25 b.25 b.25 b.25 d'.75 c'.25 b.5 d'.5 c'.5 b.5 | b.25 b.25 b.25 b.25 e'1 b.25 b.25 b.25 b.25 e'1 | e.5 e.5 c'.5 b.5 a2`,
  },
  {
    id: 'gamad', name: 'עמד גמד ביער', emoji: '🍄', topic: 'kids', bpm: 88, meter: [2, 4], up: 2,
    credit: 'עממי גרמני', source: 'https://www.zemereshet.co.il/song.asp?id=2880',
    notes: `c.5 | f.5 g.5 a.5 bb.5 | c'1 d'.5 bb.5 | a1 g1 |
      f1 r.5 c.5 | f.5 g.5 a.5 bb.5 | c'1 d'.5 bb.5 | a1 g1 |
      f1 r1 | c'.75 bb.25 a.5 c'.5 | bb.5 a.5 g1 | c'.75 bb.25 a.5 c'.5 |
      bb.5 a.5 g1 | f.5 g.5 a.5 bb.5 | c'1 d'.5 bb.5 | a1 g1 |
      f1.5`,
  },
  {
    id: 'lakova', name: 'לכובע שלי', emoji: '🎩', topic: 'kids', bpm: 110, meter: [6, 8], up: 7,
    credit: 'עממי גרמני', source: 'https://www.zemereshet.co.il/song.asp?id=1934',
    notes: `c.5 | f.5 f.5 g.5 a1 c.5 | f1 a.5 g1 c.5 | g1 a.5 bb.5 g.5 e.5 |
      c.5 d.5 e.5 f1 c.5 | f1 g.5 a.5 a.5 c.5 | f1 a.5 g1.5 | g1 a.5 bb.5 g.5 e.5 |
      c.5 d.5 e.5 f1`,
  },
  {
    id: 'uga', name: 'עוגה עוגה', emoji: '🎂', topic: 'kids', bpm: 100, meter: [4, 4], up: 7,
    credit: 'עממי', source: 'https://www.zemereshet.co.il/song.asp?id=913',
    notes: `e.5 e.5 d.5 d.5 c1 g,1 | e.5 e.5 d.5 d.5 c1 g,1 | c.5 c.5 d.5 d.5 e.5 g.5 d1 | c.5 c.5 d.5 d.5 e.5 g.5 d.5 a.5 |
      g1 d.5 a.5 g1.5 a.5 | g1 d.5 a.5 g1.5 a.5 | g.5 e.5 f.5 d.5 c2`,
  },
  {
    id: 'tayish', name: 'יש לנו תיש', emoji: '🐐', topic: 'kids', bpm: 104, meter: [4, 4], up: 0,
    credit: 'עממי חסידי', source: 'https://www.zemereshet.co.il/song.asp?id=351',
    notes: `g1 g.5 g.5 a.5 g1 e.5 | f.5 f.5 e.5 d.5 g1 e.5 e.5 | g.5 g.5 g.5 g.5 a.5 g1 e.5 | f.5 f.5 e.5 d.5 c2 |
      e.5 g.5 c1 e.5 g.5 c1 | c'.5 c'.5 b.5 a.5 g2 | c'.5 e.5 g1 f.5 e.5 d1 | d.5 f.5 e.5 d.5 g2 |
      c'.5 e.5 g1 f.5 e.5 d1 | d.5 f.5 e.5 d.5 c2`,
  },
  {
    id: 'maagal', name: 'אני עומדת במעגל', emoji: '⭕', topic: 'kids', bpm: 104, meter: [4, 4], up: 0,
    credit: 'עממי', source: 'https://www.zemereshet.co.il/song.asp?id=976',
    notes: `c.5 | f.5 f.5 f.5 f.5 f.5 f.5 g.5 f.5 | e.5 e.5 e.5 d.5 c1.5 c.5 | g.5 g.5 g.5 g.5 g.5 a.5 bb.5 g.5 |
      c'.5 c'.5 c'.5 a.5 f1.5 c.5 | f1 a.5 f.5 d1 c.5 c.5 | g1 a.5 g.5 f.5 a.5 c'.5 c.5 | f1 a.5 f.5 d1 c.5 c.5 |
      g1 a.5 g.5 f1.5`,
  },
  {
    id: 'numi', name: 'נומי נומי ילדתי', emoji: '🌙', topic: 'kids', bpm: 60, meter: [2, 4], up: 2,
    credit: 'יואל אנגל (1868–1927), עממי יידי', source: 'https://www.zemereshet.co.il/song.asp?id=344',
    notes: `d.5 d.5 a.5 a.5 | g.25 f.25 g.25 a.25 g.5 f.5 | d.5 d.5 g.5 g.5 | f2 |
      d.5 d.5 a.5 a.5 | g.25 f.25 g.25 a.25 g.5 f.5 | c.5 c.5 f.5 eb.5 | d1.5 d.5 |
      g.75 d.25 g.25 d.25 g.25 a.25 | g1.5 f.5 | g.5 f.5 bb.5 a.5 | g1.5 d.5 |
      g.75 d.25 g.25 a.25 bb.25 a.25 | g1.5 f.5 | g.5 f.5 c'.5 bb.5 | a2`,
  },
  {
    id: 'numaperach', name: 'נומה פרח', emoji: '🌸', topic: 'kids', bpm: 84, meter: [4, 4], up: 2,
    credit: 'עממי יידי', source: 'https://www.zemereshet.co.il/song.asp?id=1719',
    notes: `d1 a1 f1 g1 | a1 a1 a1 a.5 a.5 | bb1 g1 f1 bb1 | a2 a2 |
      d1 a1 f1 g1 | a1 g1 g1 g.5 g.5 | c'1 g1 f1 e.5 g.5 | f2 f1.5 f.5 |
      bb1 c'1 d'1 c'1 | bb1 a1 g1 f1 | c'1 a1 f1 g.5 a.5 | g2 g1.5 g.5 |
      g1 a1 bb1 a1 | c'1 g1 f.5 e.5 d1 | g1 a.5 bb.5 a1 g1 | d'2 d'1.5 g.5 |
      g1 a1 bb1 a1 | c'1 g1 f.5 e.5 d1 | g1 a.5 bb.5 a1 g1 | d2 d2`,
  },
  {
    id: 'ahoti', name: 'אחותי רקדי איתי', emoji: '👯', topic: 'kids', bpm: 84, meter: [4, 4], up: -2,
    credit: 'עממי גרמני, אנגלברט הומפרדינק (1854–1921)', source: 'https://www.zemereshet.co.il/song.asp?id=17887',
    notes: `d'.75 e'.25 d'.5 c'.5 b.5 a.5 g1 | a.75 b.25 a.5 g.5 f#.5 e.5 d.5 r.5 | b.5 g.5 d'1 c'.5 a.5 e'1 | f#'.75 e'.25 d'.75 c'.25 b.5 a.5 g1 |
      d.5 g.5 b.5 g.5 d'.5 d'.5 d'.5 r.5 | d.5 g.5 b.5 g.5 e'.5 e'.5 e'.5 r.5 | c'.5 a.5 f#'1 d'.5 b.5 g'1 | f#'.75 e'.25 d'.75 c'.25 b.5 a.5 g1`,
  },
  {
    id: 'hofesh', name: 'החופש הגדול', emoji: '🏖️', topic: 'kids', bpm: 100, meter: [4, 4], up: 7,
    credit: 'עממי', source: 'https://www.zemereshet.co.il/song.asp?id=605',
    notes: `g.5 e.5 f.5 f.5 e.5 d.5 g.5 f.5 | e1 g1 c'2 | g.5 e.5 f.5 a.5 g.5 f.5 e.5 d.5 | c1 e1 c2 |
      g.5 e.5 f.5 f.5 e.5 d.5 g.5 f.5 | e1 g1 c'2 | g.5 e.5 f.5 a.5 g.5 f.5 e.5 d.5 | c1 e1 c2 |
      e.5 c.5 c.5 c.5 g,.5 c.5 c.5 c.5 | e.5 c.5 c.5 c.5 g,.5 c.5 c1 | e.5 c.5 c.5 c.5 g,.5 c.5 c1 | e.5 c.5 c1 g,.5 c.5 c1 |
      e.5 c.5 c1 g,.5 c.5 c1 | e.5 c.5 c.5 c.5 g,.5 c.5 c1 | e.5 c.5 c.5 c.5 g,.5 c.5 c1 | e.5 c.5 c.5 c.5 g,.5 c.5 c1`,
  },
];
