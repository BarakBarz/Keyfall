// node shot.mjs <skin|birds2> [out] -> real pictures of one style from Chromium: phone, sideways, wide song, the end, and the four birds big
import fs from 'fs';import {createRequire} from 'module';import {songs} from '../play/songs.mjs';
const {chromium}=createRequire('/')('playwright'),id=process.argv[2],O=process.argv[3]||'/tmp/shots-'+id;fs.mkdirSync(O,{recursive:true});
const P='../play/',L=await songs(process.cwd()+'/../..'),b=await chromium.launch(),p=await b.newPage({viewport:{width:900,height:900}});let err=[];p.on('pageerror',e=>err.push(e.message));p.on('console',m=>m.type()==='error'&&err.push(m.text()));
await p.setContent('<body style="margin:0"><canvas id=v></canvas>');
await p.addScriptTag({content:fs.readFileSync(P+'engine.js','utf8')+fs.readFileSync(P+'looks.js','utf8')+fs.readFileSync('base.js','utf8')+fs.readFileSync(id+'.js','utf8')+`\nconst SK=SKINS['${id}'];LOOKS.x=birdPath(SK);`});
for(const[song,W,H,t]of[['easy',390,640,4],['black',390,640,6],['fast',390,640,5],['wide',844,324,6],['hands',844,324,5],['easy',390,640,99]]){
  const ms=await p.evaluate(({s,W,H,t})=>{const v=document.querySelector('#v'),q=2;v.width=W*q;v.height=H*q;v.style.width=W+'px';const c=v.getContext('2d');c.setTransform(q,0,0,q,0,0);
    const g=newGame(s.n.map(([m,t,d])=>({m,t,d})),'auto',1,s.b);g.dpr=q;let n=0,T=0;for(let i=0;i<5000&&!(g.over&&t>90)&&g.pos<t;i++){step(g,1/60);fit(g,'x',W,H);slide(g,1/60);if(i%12===0){const a=performance.now();LOOKS.x.draw(c,g);T+=performance.now()-a;n++}}
    // stop just after a hit so the hit effect shows
    if(!g.over)for(let i=0,d=g.done;i<200;i++){step(g,1/60);fit(g,'x',W,H);slide(g,1/60);if(g.done>d&&g.fx.some(f=>f.k==='hit'&&g.now-f.at>.25&&g.now-f.at<.35))break}
    LOOKS.x.draw(c,g);return +(T/n).toFixed(2)},{s:L.find(s=>s.id===song),W,H,t});
  await p.locator('#v').screenshot({path:`${O}/${song}${t===99?'-end':''}.png`});console.log(song,W+'x'+H,'draw',ms+'ms')}
await p.evaluate(()=>{const v=document.querySelector('#v');v.width=880;v.height=640;v.style.width='880px';const c=v.getContext('2d');c.fillStyle=SK.sheet||'#dfe8ee';c.fillRect(0,0,880,640);
  [[0,0,0,0],[0,1,0,0],[1,0,0,0],[0,0,1,0],[0,0,1,2]].forEach(([open,flags,fly,frame],i)=>['#ff7f78','#6db0ff'].forEach((col,j)=>{c.save();c.translate(80+i*170,220+j*300);SK.bird(c,42,col,{open:!!open,flags,fly:!!fly,frame});c.restore()}))});
await p.locator('#v').screenshot({path:O+'/sheet.png'});await b.close();
console.log(err.length?'ERRORS '+err.join('\n'):'no errors',O);process.exitCode=err.length?1:0;
