// node page-check.mjs [built folder] [pictures folder] -> phone: every style, tapping the right key, full screen, sideways, width; and all songs to the end in every style
import {createRequire} from 'module';import path from 'path';import fs from 'fs';
const {chromium,devices}=createRequire('/')('playwright'),D=path.resolve(process.argv[2]||'out'),O=process.argv[3]||'/tmp/page';fs.mkdirSync(O,{recursive:true});
const b=await chromium.launch({args:['--allow-file-access-from-files']}),bad=[];
const open=async o=>{const x=await b.newContext(o),p=await x.newPage();p.on('pageerror',e=>bad.push(e.message));await p.route(/^https?:/,r=>r.abort());await p.goto('file://'+D+'/index.html');await p.waitForTimeout(1200);return p};
const wide=async(p,n)=>{const d=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(d>0)bad.push(n+' wider than the screen by '+d)};
await Promise.all([
 (async()=>{const p=await open(devices['Pixel 7']);await wide(p,'phone');await p.screenshot({path:O+'/phone.png'});await p.screenshot({path:O+'/phone-all.png',fullPage:true});
  await p.tap('#fs');await p.waitForTimeout(2600);await p.screenshot({path:O+'/full.png'});
  // find the lit key by its colour and tap it
  const box=await p.locator('#cv').boundingBox();const c=await p.evaluate(()=>{const q=document.querySelector('#cv');return[q.clientWidth,q.clientHeight]});const lit=await p.evaluate(()=>{const v=document.querySelector('#cv'),x=v.getContext('2d'),y=v.height-12*v.width/v.clientWidth*2,d=x.getImageData(0,y,v.width,1).data;for(let i=0;i<v.width;i++){const k=i*4;if(Math.max(d[k],d[k+1],d[k+2])-Math.min(d[k],d[k+1],d[k+2])>90)return(i+12)/v.width}return-1});
  if(lit<0)bad.push('no key is lit');else{await p.touchscreen.tap(box.x+lit*c[0],box.y+c[1]-20);await p.waitForTimeout(350);await p.screenshot({path:O+'/tapped.png'});if((await p.textContent('#say')).includes('כמעט'))bad.push('the lit key counted as wrong')}
  await p.tap('#bFull');for(const k of['neon','flamingo','pixel','birds2','origami']){await p.tap(`#looks [data-k=${k}]`);await p.waitForTimeout(150);if(await p.getAttribute(`#looks [data-k=${k}]`,'aria-pressed')!=='true')bad.push('not chosen '+k)}
  await p.tap('#sizes [data-k=land]');await p.waitForTimeout(200);await wide(p,'sideways')})(),
 (async()=>{const p=await open({viewport:{width:1100,height:800},colorScheme:'dark'});await wide(p,'desktop');await p.screenshot({path:O+'/desk.png'});await p.setViewportSize({width:340,height:700});await p.waitForTimeout(200);await wide(p,'340')})(),
 (async()=>{const p=await b.newPage();await p.route(/^https?:/,r=>r.abort());await p.goto('file://'+D+'/index.html');const r=await p.evaluate(()=>{const S=JSON.parse(JSON.stringify([...document.scripts].at(-1).textContent.match(/const SONGS=(\[[\s\S]*?\]);\nconst INFO/)[1])),L=(0,eval)(S),out=[];let runs=0;const v=document.createElement('canvas');v.width=844;v.height=640;const c=v.getContext('2d');
   for(const s of L)for(const k in SKINS)for(const[W,H]of[[390,640],[320,430],[844,324]])for(const mode of['auto','learn']){runs++;const g=newGame(s.n.map(([m,t,d])=>({m,t,d})),mode,1,s.b);g.dpr=1;try{for(let i=0;i<4200&&!g.over;i++){step(g,1/60);fit(g,k,W,H);slide(g,1/60);if(mode==='learn'){const n=wanted(g)[0];if(n&&g.pos>=n.t-.02&&i%3===0)for(const n of wanted(g))press(g,n.m);else if(i%3===2)g.pressed.clear()}if(i%60===0)LOOKS[k].draw(c,g)}LOOKS[k].draw(c,g);if(!g.over||g.done!==g.notes.length||g.wrong)out.push([s.id,k,W,mode,g.done].join())}catch(e){out.push([s.id,k,W,mode,e.message].join())}}
   return{runs,out}});console.log(r.runs,'plays');bad.push(...r.out)})()]);
await b.close();console.log(bad.length?'PROBLEMS\n'+bad.join('\n'):'all good');process.exitCode=bad.length?1:0;
