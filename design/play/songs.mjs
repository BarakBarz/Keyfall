// Real songs from the repo, plus two made from tunes that are already in the game, to show the hard cases.
import fs from 'fs';
export async function songs(R){
  const {BOOK}=await import(R+'/src/songbook/songs.js'),{songNotes}=await import(R+'/src/songbook/notation.js');
  const raw=Function('return '+/const SONGS=(\[\[.*?\]\]);/s.exec(fs.readFileSync(R+'/public/game.js','utf8'))[1])();
  const pack=ns=>ns.map(n=>[n.m,+n.t.toFixed(3),+n.d.toFixed(3)]);
  const tune=(s,up=0,at=0,b=.6)=>{let t=at;return s.split(' ').map(x=>{const[m,l=1]=x.split(':').map(Number),n={m:m+up,t,d:l*b*.92};t+=l*b;return n})};
  const bpm=id=>+(60/BOOK.find(s=>s.id===id).bpm).toFixed(3),book=id=>pack(songNotes(BOOK.find(s=>s.id===id))),first=raw.find(s=>s[0]==='יונתן הקטן')[2],star=raw.find(s=>s[0].startsWith('נצנץ'))[2].split(' ').slice(0,14).join(' ');
  const r1='64 64 65 67 67 65 64 62 60 60 62 64 64:1.5 62:.5 62:2 64 64 65 67 67 65 64 62 60 60 62 64 62:1.5 60:.5 60:2',l1='48:4 43:4 48:4 43:4 48:4 43:4 48:4 48:4';
  return [
    {id:'easy',name:'קל: יונתן הקטן',b:.7,n:pack(tune(first,0,0,.7))},
    {id:'black',name:'שחורים: מי ימלל',b:bpm('miyimalel'),n:book('miyimalel')},
    {id:'fast',name:'מהיר: הבה נגילה',b:bpm('havanagila'),n:book('havanagila')},
    {id:'wide',name:'רחב: 3 אוקטבות',b:.6,n:pack([...tune(star),...tune(star,12,16*.6),...tune(star,-12,32*.6)])},
    {id:'hands',name:'שתי ידיים: שיר השמחה',b:.6,n:pack([...tune(r1),...tune(l1)])},
  ];
}
