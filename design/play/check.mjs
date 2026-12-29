// node check.mjs [repo] -> plays every song in every look and size, counts problems, and writes pictures (svg) to $OUT
import fs from 'fs';import path from 'path';import {songs} from './songs.mjs';import {execSync} from 'child_process';
const R=path.resolve(process.argv[2]||'../..'),OUT=process.env.OUT||'/tmp/shots';fs.mkdirSync(OUT,{recursive:true});
let bad=[];const num=(...a)=>a.forEach(v=>{if(typeof v!=='number'||!isFinite(v))throw Error('not a number: '+a)});
let clip=0;
export function rec(){ // a canvas that writes svg
  const o=[],defs=[];let d='',st=[],s={tx:0,ty:0,k:1,cl:''};const f=v=>+v.toFixed(1);
  const col=v=>typeof v==='string'?v:v.id;
  const c={globalAlpha:1,fillStyle:'#000',strokeStyle:'#000',lineWidth:1,font:'',o,defs,
    beginPath(){d=''},moveTo(x,y){num(x,y);d+=`M${f(x)} ${f(y)}`},lineTo(x,y){num(x,y);d+=`L${f(x)} ${f(y)}`},closePath(){d+='Z'},bezierCurveTo(...a){num(...a);d+='C'+a.map(f).join(' ')},
    arc(x,y,r,a,b){num(x,y,r,a,b);if(r<0)throw Error('radius '+r);if(b-a>6.2){c.ellipse(x,y,r,r);return}const p=t=>`${f(x+r*Math.cos(t))} ${f(y+r*Math.sin(t))}`;d+=`M${p(a)}A${f(r)} ${f(r)} 0 ${b-a>3.1416?1:0} 1 ${p(b)}`},
    ellipse(x,y,rx,ry,t=0){num(x,y,rx,ry);const f=v=>+v.toFixed(2);if(t){for(let i=0;i<=20;i++){const q=i*.31416,X=rx*Math.cos(q),Z=ry*Math.sin(q);d+=(i?'L':'M')+f(x+X*Math.cos(t)-Z*Math.sin(t))+' '+f(y+X*Math.sin(t)+Z*Math.cos(t))}return}d+=`M${f(x-rx)} ${f(y)}A${f(rx)} ${f(ry)} 0 1 1 ${f(x+rx)} ${f(y)}A${f(rx)} ${f(ry)} 0 1 1 ${f(x-rx)} ${f(y)}`},
    roundRect(x,y,w,h,r){num(x,y,w,h);const[a,b,e,g]=Array.isArray(r)?r:[r,r,r,r];num(a);if(a<0)throw Error('corner '+a);d+=`M${f(x+a)} ${f(y)}H${f(x+w-b)}Q${f(x+w)} ${f(y)} ${f(x+w)} ${f(y+b)}V${f(y+h-e)}Q${f(x+w)} ${f(y+h)} ${f(x+w-e)} ${f(y+h)}H${f(x+g)}Q${f(x)} ${f(y+h)} ${f(x)} ${f(y+h-g)}V${f(y+a)}Q${f(x)} ${f(y)} ${f(x+a)} ${f(y)}Z`},
    fill(){o.push(`<path d="${d}" fill="${col(c.fillStyle)}" opacity="${f(c.globalAlpha*100)/100}"${s.cl}/>`)},stroke(){o.push(`<path d="${d}" fill="none" stroke="${c.strokeStyle}" stroke-width="${f(c.lineWidth)}" stroke-linecap="round" opacity="${f(c.globalAlpha*100)/100}"${s.cl}/>`)},
    clip(){const id='k'+(++clip);defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);s.cl=` clip-path="url(#${id})"`},save(){st.push({...s})},restore(){s=st.pop()},translate(x,y){s.tr=(s.tr||'')+`translate(${f(x)} ${f(y)})`},rotate(a){s.tr=(s.tr||'')+`rotate(${a*180/Math.PI})`},scale(a,b){if(b<0)s.tr=(s.tr||'')+`scale(${a} ${b})`},setTransform(){},
    fillRect(x,y,w,h){num(x,y,w,h);o.push(`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${col(c.fillStyle)}"/>`)},
    fillText(t,x,y){num(x,y);const z=+/(\d+)px/.exec(c.font)[1];o.push(`<text x="${f(x)}" y="${f(y+z*.35)}" font-size="${z}" font-weight="bold" font-family="DejaVu Sans" text-anchor="middle" fill="${col(c.fillStyle)}" opacity="${f(c.globalAlpha*100)/100}">${t}</text>`)},
    createLinearGradient(x0,y0,x1,y1){const id='g'+(++clip),q=[];defs.push({toString:()=>`<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}">${q.join('')}</linearGradient>`});return{id:`url(#${id})`,addColorStop(a,b){q.push(`<stop offset="${a}" stop-color="${b}"/>`)}}},
    createRadialGradient(x0,y0,r0,x1,y1,r1){num(x0,y0,r0,x1,y1,r1);const id='g'+(++clip),q=[];defs.push({toString:()=>`<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${x1}" cy="${y1}" r="${r1}" fx="${x0}" fy="${y0}">${q.join('')}</radialGradient>`});return{id:`url(#${id})`,addColorStop(a,b){q.push(`<stop offset="${a}" stop-color="${b}"/>`)}}},
    drawImage(v,...a){num(...a);if(v.png){const[sx,sy,sw,sh,x,y,w,h]=a;if(sw<=0||sh<=0||w<=0||h<=0||sx<-1||sy<-1||sx+sw>v.naturalWidth+1.5||sy+sh>v.naturalHeight+1.5)throw Error('crop '+a.map(Math.round));o.push(`<g opacity="${f(c.globalAlpha*100)/100}"${s.tr?` transform="${s.tr}"`:''}><svg x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" viewBox="${sx} ${sy} ${sw} ${sh}" preserveAspectRatio="none"><image href="file://${v.png}" width="${v.naturalWidth}" height="${v.naturalHeight}"/></svg></g>`);return}o.push(...v.c.o);defs.push(...v.c.defs)}};
  return c}
globalThis.document={createElement:()=>{const v={};v.getContext=()=>v.c=v.c||rec();return v}};
const PNG='/tmp/artpng';fs.mkdirSync(PNG,{recursive:true});const pics={};for(const n of['island','glow','meadow','clouds','notes','birds','island-sky','meadow-sky','clouds-sky']){const p=`${PNG}/${n}.png`;if(!fs.existsSync(p)||fs.statSync(p).size<50||fs.statSync(p).mtimeMs<fs.statSync(`art/${n}.webp`).mtimeMs){execSync(`convert art/${n}.webp ${p}.${process.pid}.png`);fs.renameSync(`${p}.${process.pid}.png`,p)};const b=fs.readFileSync(p);pics[n]={png:p,complete:true,naturalWidth:b.readUInt32BE(16),naturalHeight:b.readUInt32BE(20)}}
const src=fs.readFileSync('art/art.js','utf8')+fs.readFileSync('engine.js','utf8')+fs.readFileSync('looks.js','utf8')+'\nObject.assign(globalThis,{newGame,step,slide,press,release,wanted,keyUnder,LOOKS,PIC,fit,wi,isB,nextTime})';(0,eval)(src);if(process.env.NOPIC!=='1')Object.assign(PIC,pics);
const L=await songs(R),sizes={p:[390,640],small:[320,430],land:[844,324]};let runs=0;
for(const s of L)for(const look of(process.env.LOOK||'world,world2,notes,notes2,birds,birds2').split(','))for(const[z,[W,H]]of Object.entries(sizes))for(const mode of['auto','learn','tempo']){
  const DRAW=i=>i%40===0;const g=newGame({map:f=>s.n.map(([m,t,d])=>f({m,t,d}))},mode,1,s.b);g.dpr=1;const id=[s.id,look,z,mode].join('-');let hidden=0,shot=0,minW=99;runs++;
  try{for(let i=0;i<60*70&&!g.over;i++){step(g,1/60);fit(g,look,W,H);slide(g,1/60);
    if(mode!=='auto'){const n=wanted(g)[0];
      if(n&&g.pos>=n.t-.02&&i%3===0){for(const n of wanted(g)){const k=g.keys.find(k=>k.m===n.m),c=k&&(k.b?[k.x+k.w/2,k.y+k.h*.5]:[k.x+k.w*.5,k.y+k.h*.85]);
        if(!k||c[0]<0||c[0]>W){hidden++;if(hidden>40)throw Error('the key stays off the screen '+n.m);continue}
        if(keyUnder(g.keys,...c)!==n.m)throw Error('a tap on '+n.m+' hits '+keyUnder(g.keys,...c));press(g,n.m)}
        }else if(i%3===2)g.pressed.clear()}
    if(DRAW(i)||g.over){const c=rec();LOOKS[look].draw(c,g);g.keys.filter(k=>!k.b).forEach(k=>minW=Math.min(minW,k.w))
      if(mode==='auto'&&((!shot&&g.pos>3.2)||(shot===1&&g.pos>g.total*.6)||(shot===2&&g.over))){shot++;fs.writeFileSync(`${OUT}/${s.id}-${look}-${z}-${shot}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${c.defs.join('')}</defs>${c.o.join('')}</svg>`)}}}
    if(!g.over)bad.push(id+': did not end');if(g.done!==g.notes.length)bad.push(`${id}: played ${g.done} of ${g.notes.length}`);if(g.wrong)bad.push(id+': wrong '+g.wrong);
    if(mode==='learn')console.log(id,'key',minW.toFixed(0)+'px',hidden?'waited for a key '+hidden+' times':'');
  }catch(e){bad.push(id+': '+e.message)}}
console.log(runs,'plays',bad.length?'\nPROBLEMS\n'+bad.join('\n'):'all good');process.exitCode=bad.length?1:0;
