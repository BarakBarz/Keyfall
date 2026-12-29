// The playing itself, without any look: time, notes, presses, and which keys are on the screen.
const HEB=['דו','דו#','רה','רה#','מי','פה','פה#','סול','סול#','לה','לה#','סי'];
const nm=m=>HEB[m%12],isB=m=>[1,3,6,8,10].includes(m%12);
const wi=m=>Math.floor(m/12)*7+[0,0,1,1,2,3,3,4,4,5,5,6][m%12]; // the place of the white key (for a black one: the white key on its left)
const LEAD=1.1; // seconds a key takes to fill
function prepare(list){ // list: [{m,t,d}]
  const ns=list.map(n=>({m:n.m,t:n.t,d:n.d,h:0})).sort((a,b)=>a.t-b.t),before={};
  let minGap=9;
  ns.forEach((n,i)=>{const p=before[n.m];n.prev=p?n.t-p.t:9;n.next=9;if(p)p.next=n.t-p.t;before[n.m]=n;if(i&&n.t-ns[i-1].t>.02)minGap=Math.min(minGap,n.t-ns[i-1].t)});
  const w=ns.map(n=>wi(n.m)),b=ns.map(n=>wi(n.m)+(isB(n.m)?1:0));
  let span=1;for(const n of ns){const s=ns.filter(o=>Math.abs(o.t-n.t)<.05).map(o=>wi(o.m));span=Math.max(span,Math.max(...s)-Math.min(...s)+1)}
  return{ns,minGap,lo:Math.min(...w),hi:Math.max(...b),span,total:Math.max(...ns.map(n=>n.t+n.d))};
}
function newGame(song,mode='learn',speed=1,beat=0){
  const p=prepare(song);
  return{...p,beat:beat||beatOf(p.ns),notes:p.ns,pos:-2,mode,speed,playing:true,pressed:new Set(),done:0,wrong:0,miss:0,combo:0,fx:[],now:0,over:false,win:null,shift:0,praise:''};
}
/* one beat, for songs that do not say: the length of note that takes the most time in the song */
function beatOf(ns){const sum={};for(const n of ns){const k=Math.round(n.d/.92*20);sum[k]=(sum[k]||0)+1}const k=+Object.entries(sum).sort((a,b)=>b[1]-a[1])[0][0]/20;let b=k||.6;while(b<.38)b*=2;while(b>1.1)b/=2;return b}
const nextTime=g=>{const n=g.notes.find(n=>!n.h);return n?n.t:null};
function wanted(g){const t=nextTime(g);return t===null||t-g.pos>1.2?[]:g.notes.filter(n=>!n.h&&n.t-t<.05)}
function press(g,m,auto){
  g.pressed.add(m);
  let best=null;const win=.25*Math.max(1,g.speed);
  for(const n of g.notes){if(n.m!==m||n.h)continue;const d=n.t-g.pos;if((g.mode==='tempo'?Math.abs(d):d)<=win&&(!best||Math.abs(d)<Math.abs(best.t-g.pos)))best=n}
  if(!best){if(!auto&&g.playing){g.wrong++;g.combo=0;g.fx.push({k:'wrong',m,at:g.now});g.praise='כמעט, ננסה שוב'}return false}
  best.h=1;g.done++;g.combo++;g.shift=1;g.fx.push({k:'hit',m,at:g.now,i:g.done-1,n:best});
  if(g.combo%8===0)g.praise=['מעולה!','יופי!','וואו!'][(g.combo/8)%3];
  return true;
}
const release=(g,m)=>g.pressed.delete(m);
function step(g,dt){
  g.now+=dt;g.shift=Math.max(0,g.shift-dt*6);g.fx=g.fx.filter(f=>g.now-f.at<1.2);
  if(!g.playing)return;
  const p=g.pos+dt*g.speed,t=nextTime(g);
  if(g.mode==='auto'){
    g.pos=p;
    for(const n of g.notes){if(!n.h&&n.t<=p&&press(g,n.m,true))g.sound&&g.sound(n.m,n.d/g.speed);if(n.h===1&&p>=n.t+Math.min(n.d,n.next-.06))g.pressed.delete(n.m),n.h=2}
  }else if(g.mode==='learn')g.pos=t!==null&&p>t?Math.max(g.pos,t):p;
  else{g.pos=p;for(const n of g.notes)if(!n.h&&p>n.t+.3*Math.max(1,g.speed)){n.h=-1;g.miss++;g.combo=0}}
  if(g.pos>g.total+.9){g.playing=false;g.over=true;g.pressed.clear()}
}
/* Which white keys show. A song that fits stays still; a wide one slides, but never under a finger. */
function keyWindow(g,W,minKey){
  const need=g.hi-g.lo+1,least=Math.max(7,Math.floor(W/72)),count=Math.max(least,g.span,Math.min(need,Math.max(least,Math.floor(W/minKey))));
  if(need<=count){g.win=g.lo-Math.floor((count-need)/2);return count}
  const max=g.hi-count+1;
  if(g.win===null)g.win=g.aim=Math.max(g.lo,Math.min(max,wi(g.notes[0].m)-2));
  g.aim=Math.min(g.aim,max);
  let a=1e9,b=-1;const t=nextTime(g);
  for(const n of g.notes){if(n.h||n.t>Math.max(g.pos,t)+2.4)continue;const x=wi(n.m),y=x+(isB(n.m)?1:0);if(Math.max(b,y)-Math.min(a,x)+1>count)break;a=Math.min(a,x);b=Math.max(b,y)}
  if(b>=0&&(!g.pressed.size||g.mode==='auto')){if(a<g.aim)g.aim=Math.max(g.lo,b-count+1,Math.min(a-1,max));else if(b>g.aim+count-1)g.aim=Math.min(max,a,b-count+2)}
  return count;
}
function slide(g,dt){if(g.aim===undefined||g.win===null)return;const d=g.aim-g.win;g.win=Math.abs(d)<.01?g.aim:g.win+d*Math.min(1,dt*7)}
function keysAt(g,W,count,y,h,bw=.66,bh=.6){ // midi -> place of the key
  const ww=W/count,out=[],from=Math.floor(g.win)-1,to=Math.ceil(g.win)+count;
  for(let m=0;m<120;m++){const i=wi(m);if(i<from||i>to)continue;const x=(i-g.win)*ww;out.push(isB(m)?{m,x:x+ww*(1-bw/2),w:ww*bw,y,h:h*bh,b:true}:{m,x,w:ww,y,h,b:false})}
  return out;
}
function keyUnder(keys,x,y){
  const hit=(k,p)=>x>=k.x-p&&x<k.x+k.w+p&&y>=k.y&&y<k.y+k.h;
  const k=keys.find(k=>k.b&&hit(k,3))||keys.find(k=>!k.b&&hit(k,0));return k?k.m:null;
}
