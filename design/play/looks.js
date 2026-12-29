// The looks. Each one: size(g,W,H) sets the places, draw(c,g) paints one frame. c is a canvas context.
const COL=['#ff7f78','#ff7f78','#ffa24f','#ffa24f','#f6cb35','#62d884','#62d884','#6db0ff','#6db0ff','#ba9bff','#ba9bff','#ff8ec8'],DARK='#20143a';
const FONT='Rubik,"Segoe UI",system-ui,sans-serif';
const lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function box(c,x,y,w,h,r,fill,al=1){if(w<=0||h<=0)return;c.globalAlpha=al;c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,Array.isArray(r)?r:Math.max(0,Math.min(r,w/2,h/2)));c.fill();c.globalAlpha=1}
function dot(c,x,y,r,fill,al=1){c.globalAlpha=al;c.fillStyle=fill;c.beginPath();c.arc(x,y,Math.max(0,r),0,7);c.fill();c.globalAlpha=1}
function line(c,pts,col,w,al=1){c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();c.globalAlpha=1}
function poly(c,pts,fill,al=1){c.globalAlpha=al;c.fillStyle=fill;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fill();c.globalAlpha=1}
function text(c,s,x,y,size,col,al=1){c.globalAlpha=al;c.fillStyle=col;c.font=`800 ${Math.round(size)}px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y);c.globalAlpha=1}
function count(c,g,x,y,col){if(g.pos<0&&g.playing)text(c,String(Math.ceil(-g.pos)),x,y,64,col)}
const wrongOf=(g,m)=>{const f=g.fx.find(f=>f.k==='wrong'&&f.m===m&&g.now-f.at<.45);return f?Math.sin((g.now-f.at)*42)*4:0};
/* a still picture, painted once for each size and then only copied: this is what keeps a weak phone fast */
function still(g,W,H,paint){const dpr=g.dpr||1,v=document.createElement('canvas');v.width=W*dpr;v.height=H*dpr;const c=v.getContext('2d');c.scale(dpr,dpr);paint(c);return v}
/* the ordinary keyboard, used by two of the looks */
function keyboard(c,g,p){
  const want=new Set(wanted(g).map(n=>n.m)),beat=.5+.5*Math.sin(g.now*7);
  c.fillStyle=p.gap;c.fillRect(0,g.ky,g.W,g.kh);
  for(const k of g.keys)for(const pass of[0])if(!k.b){
    const x=k.x+1+wrongOf(g,k.m),on=g.pressed.has(k.m),w=k.w-2;
    box(c,x,k.y,w,k.h-(on?2:6),[0,0,9,9],p.edge);box(c,x,k.y+(on?3:0),w,k.h-9,[0,0,9,9],p.white);
    if(want.has(k.m))box(c,x,k.y+(on?3:0),w,k.h-9,[0,0,9,9],COL[k.m%12],.75+.25*beat);
    if(on)box(c,x,k.y+3,w,k.h-9,[0,0,9,9],COL[k.m%12],.9);
    box(c,x,k.y,w,5,0,COL[k.m%12]);
    if(k.w>17)text(c,nm(k.m),x+w/2,k.y+k.h-27,Math.min(17,k.w*.42),DARK);
    if(g.hi-g.lo>9)for(let i=0,o=Math.floor(k.m/12)-Math.floor(g.lo/7)+1;i<o;i++)dot(c,x+w/2+(i-(o-1)/2)*6,k.y+k.h-13,1.8,DARK);
  }
  for(const k of g.keys)if(k.b){
    const x=k.x+wrongOf(g,k.m),on=g.pressed.has(k.m),lit=want.has(k.m)||on;
    box(c,x-1.5,k.y,k.w+3,k.h+2,[0,0,8,8],p.gap);box(c,x,k.y,k.w,k.h-(on?0:3),[0,0,7,7],lit?COL[k.m%12]:p.black);
    if(lit){dia(c,x+k.w/2,k.y+k.h-20,Math.min(9,k.w*.3),'#fff',DARK);if(k.w>24)text(c,nm(k.m),x+k.w/2,k.y+k.h-40,12,DARK)}
  }
}
function dia(c,x,y,r,fill,edge){poly(c,[[x,y-r*1.25],[x+r*1.25,y],[x,y+r*1.25],[x-r*1.25,y]],edge);poly(c,[[x,y-r],[x+r,y],[x,y+r],[x-r,y]],fill)}
/* a small sign at the edge when the next note is on a key that is not on the screen yet */
function offscreen(c,g,y,col){for(const n of wanted(g)){const k=g.keys.find(k=>k.m===n.m),left=!k||k.x<-k.w/2?wi(n.m)<g.win:null;if(left===null&&k.x+k.w/2<=g.W)continue;const a=left?14:g.W-14,s=left?-1:1;poly(c,[[a+8*s,y],[a-7*s,y-11],[a-7*s,y+11]],col)}}

/* ---------- today, for comparison ---------- */
const today={size(g,W,H){
    g.kh=Math.min(200,H*.3);g.ky=H-g.kh;
    let lo=Math.min(...g.notes.map(n=>n.m)),hi=Math.max(...g.notes.map(n=>n.m));if(isB(lo))lo--;if(isB(hi))hi++;
    for(let i=0;i<20&&hi-lo<17;i++){if(i%2===0){hi++;if(isB(hi))hi++}else{lo--;if(isB(lo))lo--}}
    g.win=wi(lo);g.keys=keysAt(g,W,wi(hi)-wi(lo)+1,g.ky,g.kh,.78).filter(k=>k.m>=lo&&k.m<=hi)},
  draw(c,g){const N=['#ef4444','#ef4444','#f97316','#f97316','#d99a00','#22c55e','#22c55e','#3b82f6','#3b82f6','#8b5cf6','#8b5cf6','#ec4899'],px=g.ky/3.2,want=new Set(wanted(g).map(n=>n.m));
    c.fillStyle='#fff6e6';c.fillRect(0,0,g.W,g.H);
    for(const k of g.keys){if(k.b){c.fillStyle='#ffe6bf';c.fillRect(k.x,0,k.w,g.ky)}if(want.has(k.m))box(c,k.x,0,k.w,g.ky,0,N[k.m%12],.16)}
    for(const n of g.notes){const k=g.keys.find(k=>k.m===n.m);if(!k)continue;const yb=g.ky-(n.t-g.pos)*px,yt=yb-n.d*px;if(yt>g.ky||yb<0)continue;const bot=Math.min(g.ky,yb)-1,h=Math.max(18,bot-Math.max(0,yt));box(c,k.x+2,bot-h,k.w-4,h,12,n.h<0?'#8a7aa8':n.h>0?'#22b573':N[n.m%12],n.h?.3:1);if(h>20)text(c,nm(n.m),k.x+k.w/2,bot-h/2,14,'#fff')}
    for(const k of g.keys)if(!k.b){const on=g.pressed.has(k.m);box(c,k.x,k.y,k.w-1,k.h,0,on?'#22b573':'#fff');if(want.has(k.m)&&!on)box(c,k.x,k.y,k.w-1,k.h,0,N[k.m%12],.7);box(c,k.x,k.y,k.w-1,7,0,N[k.m%12]);if(k.w>12)text(c,nm(k.m),k.x+k.w/2,g.H-14,13,'#333')}
    for(const k of g.keys)if(k.b)box(c,k.x,k.y,k.w,k.h,0,g.pressed.has(k.m)?'#22b573':want.has(k.m)?N[k.m%12]:'#3a2a5c');
    count(c,g,g.W/2,g.ky/2,'#3a2a5c');
    text(c,'🦉',30,g.ky-30,38,DARK,.5);const f=g.fx.filter(f=>f.k==='hit').pop();if(f&&g.now-f.at<.7)text(c,'מעולה!',g.W/2,g.ky-34,34,'#22b573',1-(g.now-f.at)/.7)}};

/* ---------- 1: a world that lights up ---------- */
const night=pic=>({
  size(g,W,H){g.kh=clamp(H*.27,84,190);g.ky=H-g.kh;const n=keyWindow(g,W,38);g.keys=keysAt(g,W,n,g.ky,g.kh);
    const id=W+'x'+H+g.dpr+pic.ready();if(g.sid!==id){g.sid=id;g.lights=[];g.litN=0;g.lit=null;g.pic=still(g,W,g.ky,c=>pic.paint(c,W,g.ky,g))}},
  draw(c,g){
    c.drawImage(g.pic,0,0,g.W,g.ky);
    const N=g.lights.length,all=g.notes.length,flying=g.fx.filter(f=>f.k==='hit'&&g.now-f.at<.6).length,lit=g.over?N:Math.floor((g.done-flying)/all*N);
        pic.light(c,g,lit);
    const px=g.ky/3,want=new Set(wanted(g).map(n=>n.m));
    for(const k of g.keys){if(!k.b)line(c,[[k.x,0],[k.x,g.ky]],'#c9c0ff',1,.1);if(want.has(k.m))box(c,k.x,0,k.w,g.ky,0,COL[k.m%12],.2)}
    for(let i=g.notes.length-1;i>=0;i--){const n=g.notes[i];if(n.h>0)continue;const k=g.keys.find(k=>k.m===n.m);if(!k)continue;
      const y=g.ky-(n.t-g.pos)*px;if(y<-4)continue;
      const gap=Math.min(n.next,n.prev)*px,r=Math.max(6,Math.min(k.w*(k.b?.56:.45),21,(gap-3)/2)),x=k.x+k.w/2,cy=Math.min(y,g.ky+r)-r,top=Math.max(r*2+4,Math.min(n.d,n.next)*px-6),col=n.h<0?'#7f78a8':COL[n.m%12];
      if(cy-top>g.ky)continue;
      box(c,x-r*.55,cy-top+r,r*1.1,top-r,r*.55,col,.5);dot(c,x,cy,r*1.5,col,.16);
      if(k.b)dia(c,x,cy,r,col,'#fff');else{dot(c,x,cy,r,col);dot(c,x-r*.3,cy-r*.38,r*.24,'#fff',.6)}
      if(r>=11)text(c,nm(n.m),x,cy+1,k.b?r*.7:r*.92,DARK)}
    line(c,[[0,g.ky-1],[g.W,g.ky-1]],'#ffe9b0',2,.8);
    keyboard(c,g,{gap:'#0f1235',white:'#fdf8ec',edge:'#c9bfa8',black:'#2a2358'});
    for(const f of g.fx){if(f.k!=='hit')continue;const a=(g.now-f.at)/.6;if(a>1)continue;const k=g.keys.find(k=>k.m===f.m),l=g.lights[Math.min(N-1,Math.floor(f.i/all*N))];if(!k)continue;const x0=k.x+k.w/2,e=a*a*(3-2*a);
      dot(c,x0,g.ky,10+30*a,COL[f.m%12],.5*(1-a));for(let j=0;j<4;j++){const q=clamp(e-j*.05,0,1);dot(c,lerp(x0,l.x,q)+Math.sin(q*3.1)*18,lerp(g.ky,l.y,q),5-j,'#fff0b8',.9-j*.2)}}
    offscreen(c,g,g.ky-22,'#ffe9b0');count(c,g,g.W/2,g.ky*.3,'#fff')}});
function nightIsland(c,W,H,L){
  const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#12133f');sky.addColorStop(.62,'#553a8c');sky.addColorStop(1,'#553a8c');c.fillStyle=sky;c.fillRect(0,0,W,H);
  const hz=H*.6,u=Math.min(W,H*1.5,560)/360,cx=W/2,X=x=>cx+x*u,Y=y=>hz+y*u;
  dot(c,W*.17,H*.13,20*u,'#f4ecd0');dot(c,W*.17+8*u,H*.13-5*u,17*u,'#1b1a4d');
  c.fillStyle='#23326f';c.fillRect(0,hz,W,H-hz);box(c,0,hz,W,3,0,'#7d6bc0',.6);
  for(let i=0;i<9;i++){const x=W*((i*.37)%1),y=hz+(H-hz)*(.15+.1*i%.8);line(c,[[x,y],[x+34*u,y]],'#5a6fc0',2,.45)}
  // far hills, the island, its shadow side
  const E=(x,y,rx,ry,col)=>{c.fillStyle=col;c.beginPath();c.ellipse(X(x),Y(y),rx*u,ry*u,0,0,7);c.fill()};
  E(0,16,168,26,'#182450');E(0,8,158,22,'#8d7a6a');
  c.fillStyle='#2f5a55';c.beginPath();c.moveTo(X(-146),Y(6));c.bezierCurveTo(X(-130),Y(-46),X(-80),Y(-30),X(-52),Y(-64));c.bezierCurveTo(X(-28),Y(-94),X(16),Y(-86),X(34),Y(-50));c.bezierCurveTo(X(60),Y(-28),X(120),Y(-44),X(148),Y(6));c.bezierCurveTo(X(90),Y(20),X(-90),Y(20),X(-146),Y(6));c.fill();
  c.fillStyle='#24474c';c.beginPath();c.moveTo(X(10),Y(-82));c.bezierCurveTo(X(30),Y(-70),X(26),Y(-50),X(34),Y(-50));c.bezierCurveTo(X(60),Y(-28),X(120),Y(-44),X(148),Y(6));c.bezierCurveTo(X(110),Y(16),X(50),Y(16),X(20),Y(16));c.bezierCurveTo(X(40),Y(-10),X(-6),Y(-40),X(10),Y(-82));c.fill();
  const win=(x,y,w=6)=>{box(c,X(x)-w*u/2,Y(y)-w*u*.6,w*u,w*u*1.2,1.5,'#1b1740');L.push({x:X(x),y:Y(y),r:3*u,w:w*u})};
  const house=(x,y,w,h,wall,roof)=>{box(c,X(x-w/2),Y(y-h),w*u,h*u,2,wall);box(c,X(x+w*.12),Y(y-h),w*.38*u,h*u,2,'#1a1440',.28);poly(c,[[X(x-w/2-4),Y(y-h)],[X(x),Y(y-h-w*.55)],[X(x+w/2+4),Y(y-h)]],roof);win(x-w*.2,y-h*.6);win(x+w*.22,y-h*.6);if(h>26)win(x-w*.2,y-h*.25)};
  const tree=(x,y,s)=>{line(c,[[X(x),Y(y)],[X(x),Y(y-14*s)]],'#3b2a45',4*u*s);dot(c,X(x),Y(y-22*s),13*u*s,'#3f7a62');dot(c,X(x+5*s),Y(y-19*s),9*u*s,'#2f5f56')};
  tree(-112,2,1);tree(-22,-78,.8);tree(66,-22,1);house(-78,4,38,30,'#a56a86','#6d3d6e');house(-28,8,34,24,'#c08a76','#7f4a62');house(-4,-44,30,26,'#8f7fb8','#54407f');house(34,8,40,32,'#a56a86','#6d3d6e');tree(8,12,.9);
  // the lighthouse
  poly(c,[[X(94),Y(4)],[X(100),Y(-62)],[X(114),Y(-62)],[X(120),Y(4)]],'#d9cfe6');poly(c,[[X(107),Y(4)],[X(107),Y(-62)],[X(114),Y(-62)],[X(120),Y(4)]],'#9c8fc0');for(const y of[-48,-24])box(c,X(97),Y(y),20*u,9*u,1,'#b0506e');box(c,X(98),Y(-74),18*u,12*u,2,'#1b1740');poly(c,[[X(95),Y(-74)],[X(107),Y(-86)],[X(119),Y(-74)]],'#6d3d6e');
  // a string of lanterns between the houses, and a boat
  const rope=[];for(let i=0;i<=10;i++)rope.push([X(-60+i*8),Y(-30+Math.sin(i/10*3.14)*12)]);line(c,rope,'#1b1740',1.5);for(let i=1;i<10;i+=2){dot(c,rope[i][0],rope[i][1]+4*u,3.5*u,'#1b1740');L.push({x:rope[i][0],y:rope[i][1]+4*u,r:3.2*u})}
  poly(c,[[X(-150),Y(40)],[X(-104),Y(40)],[X(-112),Y(52)],[X(-142),Y(52)]],'#6d3d6e');line(c,[[X(-127),Y(40)],[X(-127),Y(10)]],'#3b2a45',2.5*u);poly(c,[[X(-124),Y(12)],[X(-102),Y(36)],[X(-124),Y(36)]],'#cdbfe0');dot(c,X(-146),Y(36),3*u,'#1b1740');L.push({x:X(-146),y:Y(36),r:3*u});
  L.push({x:X(107),y:Y(-68),r:7*u});
  // stars come last, from the island outwards
  for(let i=0;i<22;i++){const q=v=>{const z=Math.sin(v)*43758.5;return z-Math.floor(z)},x=W*q(i*12.99+1.3),y=H*(.03+.38*q(i*78.23+4.1));if(Math.hypot(x-W*.17,y-H*.13)<34*u||(Math.abs(x-cx)<60*u&&y>Y(-100)))continue;dot(c,x,y,1,'#8d86c8');L.push({x,y,r:1.6*Math.max(1,u)})}
}

/* ---------- 2: keys that fill up ---------- */
const fill={
  size(g,W,H){g.rh=clamp(H*.2,64,132);g.ky=g.rh+8;g.kh=H-g.ky-8;const n=keyWindow(g,W-8,48);g.keys=keysAt(g,W-8,n,g.ky,g.kh,.62,.47);g.keys.forEach(k=>k.x+=4)},
  draw(c,g){
    c.fillStyle='#ffc93c';c.fillRect(0,0,g.W,g.H);for(let i=0;i<12;i++){const a=i/12*6.283+.1,R=g.W+g.H;poly(c,[[g.W/2,g.ky],[g.W/2+Math.cos(a)*R,g.ky+Math.sin(a)*R],[g.W/2+Math.cos(a+.26)*R,g.ky+Math.sin(a+.26)*R]],'#ffd765')}
    const left=g.notes.filter(n=>!n.h).slice(0,6),R=Math.min(g.rh*.36,40),xs=[g.W*.5-R*3.1];for(let i=1;i<7;i++)xs.push(xs[i-1]+R*(i===1?1.9:1.45));
    if(left.length)box(c,xs[0]-R-14,g.rh/2-R-6,R*2+28,R*2+12,R+6,'#fff',.55);
    left.forEach((n,i)=>{const s=clamp(i+g.shift,0,6),j=Math.floor(s),x=lerp(xs[j],xs[Math.min(6,j+1)],s-j),r=R*(s<1?lerp(1,.62,s):.62),al=clamp(5.6-s,0,1);if(al<=0||x>g.W+r)return;
      c.globalAlpha=al;if(isB(n.m))dia(c,x,g.rh/2,r*.95,COL[n.m%12],DARK);else{dot(c,x,g.rh/2,r+2.5,DARK,al);dot(c,x,g.rh/2,r,COL[n.m%12],al)}c.globalAlpha=1;text(c,nm(n.m),x,g.rh/2+1,r*(isB(n.m)?.66:.85),DARK,al)});
    const next={};for(const n of g.notes)if(!n.h&&!next[n.m]&&n.t-g.pos<LEAD)next[n.m]=n;
    const held={};for(const n of g.notes)if(n.h>0&&g.pos<n.t+n.d&&g.pos>=n.t-.3)held[n.m]=n;
    for(const b of[false,true])for(const k of g.keys)if(k.b===b){
      const n=next[k.m],lead=n?Math.min(LEAD,Math.max(.12,n.prev*.8)):1,f=n?clamp(1-(n.t-g.pos)/lead,0,1):0,on=g.pressed.has(k.m),h=held[k.m],bad=wrongOf(g,k.m),gp=k.b?0:2.5;
      const x=k.x+gp+bad,w=k.w-gp*2,y=k.y+(on?5:0),H=k.h-(on?5:0),r=Math.min(16,w*.3),col=COL[k.m%12],full=f>=1;
      box(c,x-2.5,k.y-2.5,w+5,k.h+8,r+2,DARK);box(c,x,y,w,H,r,k.b?'#4b3a78':'#fffdf6');
      const part=(q,al)=>{if(q<=0)return;c.save();c.beginPath();c.roundRect(x,y,w,H,r);c.clip();const yy=y+H*(1-q);c.globalAlpha=al;c.fillStyle=col;c.beginPath();c.moveTo(x,y+H);for(let i=0;i<=6;i++)c.lineTo(x+w*i/6,yy+(q<1?Math.sin(g.now*6+i*1.3)*3:-2));c.lineTo(x+w,y+H);c.closePath();c.fill();c.restore();c.globalAlpha=1};
      if(h&&!n)part(1-(g.pos-h.t)/h.d,.55);part(f,1);if(!k.b)box(c,x+w*.18,y+H-12,w*.64,5,3,col);
      if(full&&!on)line(c,[[x+w/2-7,y+14+Math.sin(g.now*8)*3],[x+w/2,y+21+Math.sin(g.now*8)*3],[x+w/2+7,y+14+Math.sin(g.now*8)*3]],DARK,4);
      face(c,x+w/2,y+H*(k.b?.5:.72),w,on?'glad':bad?'oops':f>0?'awake':'sleep',k.b&&f<.6&&!on?'#fff':DARK,g.now+k.m);
      if(!k.b||f>0||on)text(c,nm(k.m),x+w/2,y+H-(k.b?22:34),Math.min(22,w*.4),k.b&&f<.2?'#fff':DARK)}
    offscreen(c,g,g.ky+30,DARK);count(c,g,g.W/2,g.ky+g.kh*.3,DARK);
  }};
function face(c,x,y,w,how,col,t){const e=w*.2,r=clamp(w*.075,2,5),lw=clamp(w*.055,1.6,3);const arc=(X,Y,R,a,b)=>{c.strokeStyle=col;c.lineWidth=lw;c.lineCap='round';c.beginPath();c.arc(X,Y,R,a,b);c.stroke()};
  for(const s of[-1,1])if(how==='sleep')arc(x+s*e,y,r,.3,2.84);else if(how==='glad')arc(x+s*e,y+r*.5,r*1.2,3.5,5.92);else if(Math.sin(t*1.3)<.97){dot(c,x+s*e,y,r*1.15,col);dot(c,x+s*e+r*.3,y-r*.4,r*.4,'#fff')}else line(c,[[x+s*e-r,y],[x+s*e+r,y]],col,lw);
  if(how==='sleep')line(c,[[x-r*.6,y+r*3],[x+r*.6,y+r*3]],col,lw,.6);else if(how==='oops')arc(x,y+r*3.2,r*.8,0,7);else if(how==='glad'){c.fillStyle=col;c.beginPath();c.arc(x,y+r*2.2,r*1.9,0,3.15);c.fill()}else arc(x,y+r*1.7,r*1.5,.5,2.64)}

/* ---------- 3: the path of notes: real written notes that come along the five lines ---------- */
const path=skin=>({
  size(g,W,H){g.kh=clamp(H*.27,84,190);g.ky=H-g.kh;const n=keyWindow(g,W,38);g.keys=keysAt(g,W,n,g.ky,g.kh);
    const lo=Math.min(35,g.lo)-1,hi=Math.max(46,g.hi+1),top=34,hill=Math.min(46,g.ky*.14);g.dy=Math.min(17,(g.ky-top-hill-14)/(hi-lo));g.y0=(g.ky-hill-14+top+(hi-lo)*g.dy)/2;g.y0i=lo;
    g.r=clamp(g.dy*1.15,8,17);g.px=Math.max(W*.2,g.dy*5+g.r+10);g.sp=clamp(g.r*skin.gap/g.minGap,(W-g.px)/3.2,(W-g.px)/1.4);g.r=clamp(g.minGap*g.sp/(skin.gap-.5),8,g.r);
    const id=W+'x'+H+g.dpr+lo+hi+skin.ready();if(g.sid!==id){g.sid=id;g.pic=still(g,W,g.ky,c=>{skin.paint(c,W,g.ky,hill);clefs(c,g)})}},
  draw(c,g){
    c.drawImage(g.pic,0,0,g.W,g.ky);
    const Y=i=>g.y0-(i-g.y0i)*g.dy,r=g.r,first=new Set(wanted(g)),hits=g.fx.filter(f=>f.k==='hit');
    // the five lines are strings: a hit makes them swing
    const last=hits[hits.length-1],amp=last?Math.max(0,1-(g.now-last.at)/.7)*4:0;
    for(const l of staff(g)){if(amp<.2){line(c,[[0,Y(l)],[g.W,Y(l)]],INK,2);continue}const near=amp*Math.max(0,1-Math.abs(l-wi(last.m))/5),pts=[];for(let x=0;x<=g.W+12;x+=12)pts.push([x,Y(l)+near*Math.exp(-(((x-g.px)/90)**2))*Math.sin(g.now*50+x*.05)]);line(c,pts,INK,2)}
    const glow=.35+.12*Math.sin(g.now*6);box(c,g.px-r*1.5,Y(47),r*3,Y(g.lo<34?23:35)-Y(47),r*1.5,'#fff',glow);
    for(let i=g.notes.length-1;i>=0;i--){const n=g.notes[i];if(n.h>0)continue;const x=g.px+(n.t-g.pos)*g.sp;if(x>g.W+r*3||x<-r*3)continue;const s=wi(n.m),y=Y(s),col=n.h<0?'#a9b4bd':COL[n.m%12];
      for(let l=35;l>=s&&(g.lo>=34||s===35);l-=2)line(c,[[x-r*1.8,Y(l)],[x+r*1.8,Y(l)]],INK,2);for(let l=47;l<=s;l+=2)line(c,[[x-r*1.8,Y(l)],[x+r*1.8,Y(l)]],INK,2);
      const len=Math.min(n.d*g.sp-r,g.W);if(n.d>g.beat*1.3&&len>r*1.6)line(c,[[x+r*1.4,y],[x+len,y]],col,r*.5,.45);
      if(first.has(n))dot(c,x,y,r*1.75+Math.sin(g.now*7)*1.5,'#fff',.9);
      skin.note(c,g,n,x,y,r,col,s);
      if(r<skin.min&&(first.has(n)||g.minGap*g.sp>24))text(c,nm(n.m).replace('#',''),x,y+(s<41||skin.up?r*skin.low+10:-r-9),13,DARK)}
    for(const f of hits){const a=(g.now-f.at)/.8;if(a>1)continue;const y=Y(wi(f.m)),up=Math.sin(a*2.2)*34;for(let j=0;j<6;j++){const t=j*1.05+.3,d=r+a*46;spark(c,g.px+Math.cos(t)*d,y+Math.sin(t)*d,5*(1-a),COL[f.m%12],1-a)}c.globalAlpha=1;skin.note(c,g,f.n,g.px-a*26,y-up,r*(1+.25*Math.sin(a*3.1)),COL[f.m%12],wi(f.m),1-a,true)}
    if(g.over)[37,39,41,43,45,43,41].forEach((l,i)=>skin.note(c,g,{m:[60,62,64,65,67,69,71][i],d:g.beat*[1,.5,2,1,.5,1,2][i]},g.px+(g.W-g.px)*(i+.5)/7,Y(l)-Math.abs(Math.sin(g.now*4+i*.6))*12,Math.min(r,(g.W-g.px)/24),COL[[0,2,4,5,7,9,11][i]],l));
    offscreen(c,g,g.ky-18,INK);keyboard(c,g,{gap:INK,white:'#ffffff',edge:'#b8c9d2',black:INK});count(c,g,g.px+(g.W-g.px)/2,g.ky*.45,INK)}});
const INK='#2b3f55',staff=g=>[37,39,41,43,45,...(g.lo<34?[25,27,29,31,33]:[])];
/* how a length is written: [open head, stem, flags, dot] */
function shape(d,beat){const b=d/.92/beat;return b>=3.5?[1,0,0,0]:b>=2.6?[1,1,0,1]:b>=1.75?[1,1,0,0]:b>=1.3?[0,1,0,1]:b>=.88?[0,1,0,0]:b>=.65?[0,1,1,1]:b>=.4?[0,1,1,0]:[0,1,2,0]}
function oval(c,x,y,rx,ry,fill,al){c.globalAlpha=al;c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,-.28,0,7);c.fill();c.globalAlpha=1}
function written(c,g,n,x,y,r,col,s,al=1){
  const[open,stem,flags,dotted]=shape(n.d,g.beat),up=s<41,k=up?1:-1,sx=x+k*r*1.12,top=y-k*g.dy*5.2,w=Math.max(2.5,r*.24);
  if(stem){line(c,[[sx,y-k*r*.25],[sx,top]],INK,w,al);
    for(let i=0;i<flags;i++){const q=top+k*i*r*.75;c.globalAlpha=al;c.fillStyle=INK;c.beginPath();c.moveTo(sx,q);c.bezierCurveTo(sx+r*.2,q+k*r*.7,sx+r*1.25,q+k*r*.8,sx+r*.85,q+k*r*2);c.bezierCurveTo(sx+r*.95,q+k*r*1.2,sx+r*.4,q+k*r*1.05,sx,q+k*r*.8);c.closePath();c.fill();c.globalAlpha=1}}
  oval(c,x,y,r*1.32,r*1.08,INK,al);oval(c,x,y,r*1.2,r*.96,col,al);if(open)oval(c,x,y,r*.92,r*.68,'#fffdf4',al);
  if(dotted)dot(c,x+r*1.75,y-g.dy*.5,r*.24,INK,al);
  if(r>=11)text(c,nm(n.m).replace('#',''),x,y+1,r*(open?.72:.84),DARK,al);
  if(isB(n.m))sharp(c,x-r*1.85,y,r,al)}
function sharp(c,x,y,r,al){const a=r*.5,b=r*.8;for(const q of[-.22,.22])line(c,[[x+q*r,y-b+q*r*-.4],[x+q*r,y+b+q*r*-.4]],INK,Math.max(1.6,r*.12),al);for(const q of[-.3,.3])line(c,[[x-a,y+q*r+r*.13],[x+a,y+q*r-r*.13]],INK,Math.max(2.2,r*.2),al)}
function spark(c,x,y,r,col,al){if(r>.3)poly(c,[[x,y-r*1.6],[x+r*.5,y-r*.5],[x+r*1.6,y],[x+r*.5,y+r*.5],[x,y+r*1.6],[x-r*.5,y+r*.5],[x-r*1.6,y],[x-r*.5,y-r*.5]],col,al)}
/* a smooth line through points */
function curve(c,p,w,col){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.beginPath();c.moveTo(...p[0]);for(let i=0;i<p.length-1;i++){const a=p[i-1]||p[i],b=p[i],d=p[i+1],e=p[i+2]||d;c.bezierCurveTo(b[0]+(d[0]-a[0])/6,b[1]+(d[1]-a[1])/6,d[0]-(e[0]-b[0])/6,d[1]-(e[1]-b[1])/6,...d)}c.stroke()}
function morning(c,W,H,hill){
  const s=c.createLinearGradient(0,0,0,H);s.addColorStop(0,'#8fd3ee');s.addColorStop(1,'#fff0cf');c.fillStyle=s;c.fillRect(0,0,W,H);
  dot(c,W*.8,H*.2,Math.min(46,H*.13),'#fff3b8');for(const[x,y,k]of[[.34,.12,1],[.62,.3,.8],[.95,.5,1.1],[.42,.62,.7]]){const X=W*x,Y=H*y,u=k*Math.min(26,H*.06);dot(c,X,Y,u,'#fff',.7);dot(c,X+u,Y+u*.3,u*.8,'#fff',.7);dot(c,X-u,Y+u*.35,u*.7,'#fff',.7)}
  c.fillStyle='#a9d7b0';c.beginPath();c.moveTo(0,H);for(let i=0;i<=20;i++)c.lineTo(W*i/20,H-hill*(.75+.35*Math.sin(i*.8)));c.lineTo(W,H);c.fill();
  c.fillStyle='#6fb58c';c.beginPath();c.moveTo(0,H);for(let i=0;i<=20;i++)c.lineTo(W*i/20,H-hill*(.4+.25*Math.sin(i*.65+2)));c.lineTo(W,H);c.fill();
}
function clefs(c,g){
  // the signs at the head of the lines: G on its line, and F for the low notes
  const Y=i=>g.y0-(i-g.y0i)*g.dy,u=g.dy*2,at=(x0,l,p)=>p.map(([x,y])=>[x0+x*u,Y(l)-y*u]),x=u*1.3+4;
  curve(c,at(x,39,[[.3,-.5],[-.35,-.35],[-.42,.25],[.15,.62],[.85,.3],[.9,-.45],[.25,-1],[-.65,-.8],[-1.1,0],[-.85,1],[-.2,1.8],[.4,2.6],[.6,3.5],[.35,4.25],[.02,3.9],[-.12,3],[.05,1.6],[.3,-.4],[.48,-1.7],[.35,-2.45],[-.15,-2.65],[-.5,-2.35]]),u*.2,INK);dot(c,x-.42*u,Y(39)+2.2*u,u*.24,INK);
  if(g.lo<34){curve(c,at(x,31,[[-.7,0],[-.55,.6],[.05,.85],[.6,.45],[.65,-.3],[.2,-1.2],[-.7,-2]]),u*.2,INK);dot(c,x-.6*u,Y(31),u*.24,INK);dot(c,x+1.05*u,Y(31)-u*.45,u*.13,INK);dot(c,x+1.05*u,Y(31)+u*.45,u*.13,INK)}}

/* ---------- birds shaped like notes, drawn in code ---------- */
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(lerp(parseInt(a.slice(i,i+2),16),parseInt(b.slice(i,i+2),16),t)).toString(16).padStart(2,'0')).join('');
function birdNote(c,g,n,x,y,r,col,s,al=1,fly){
  const[open,,flags,dotted]=shape(n.d,g.beat),R=r*1.28,edge=mix(col,'#20143a',.55),deep=mix(col,'#20143a',.22),sx=x+R*.84,top=y-R*3.3,w=R*.24,flap=fly?Math.sin(g.now*30):0;
  if(!fly)for(const q of[-.22,.3]){line(c,[[x+q*R,y+R*.9],[x+q*R-1,y+R*1.32]],'#d9741c',R*.13,al);line(c,[[x+q*R-R*.3,y+R*1.38],[x+q*R-1,y+R*1.3],[x+q*R+R*.16,y+R*1.38]],'#d9741c',R*.12,al)}
  if(fly)oval2(c,x+R*.25,y-R*.85,R*.3,R*(.75+.3*flap),.5,deep,al);
  line(c,[[sx,y],[sx,top]],edge,w+2.4,al);line(c,[[sx,y],[sx,top]],deep,w,al);line(c,[[sx-w*.2,y-R*.7],[sx-w*.2,top+1]],mix(col,'#ffffff',.3),w*.3,al);
  for(let i=0;i<flags;i++){const q=top+i*R*.75-w*.3,f=(k,col)=>{c.globalAlpha=al;c.fillStyle=col;c.beginPath();c.moveTo(sx+k,q+k);c.bezierCurveTo(sx+R*.25,q+R*.75,sx+R*1.35-k,q+R*.85,sx+R*.95-k,q+R*2.1-k*2);c.bezierCurveTo(sx+R*.95-k,q+R*1.45,sx+R*.45,q+R*1.15,sx+k,q+R*.95-k);c.closePath();c.fill();c.globalAlpha=1};f(0,edge);f(1.3,col)}
  dot(c,x,y,R+1.3,edge,al);const b=c.createRadialGradient(x-R*.4,y-R*.5,R*.1,x-R*.1,y-R*.1,R*1.25);b.addColorStop(0,mix(col,'#ffffff',.45));b.addColorStop(.45,col);b.addColorStop(1,deep);dot(c,x,y,R,b,al);
  if(open)dot(c,x+R*.1,y+R*.14,R*.64,'#fffaf0',al);oval2(c,x-R*.3,y-R*.66,R*.32,R*.14,-.45,'#ffffff',al*.6);
  poly(c,[[x-R*.9,y-R*.3],[x-R*1.42,y-R*.04],[x-R*.93,y+R*.18]],'#d9741c',al);poly(c,[[x-R*.9,y-R*.3],[x-R*1.42,y-R*.04],[x-R*.95,y-R*.03]],'#ffb04a',al);
  dot(c,x-R*.58,y-R*.3,R*.17,'#1a1230',al);dot(c,x-R*.63,y-R*.36,R*.06,'#fff',al);
  if(fly)oval2(c,x+R*.5,y-R*.25,R*.36,R*(.8+.3*flap),.75,mix(col,'#ffffff',.25),al);
  if(dotted)dot(c,x+R*1.4,y,R*.2,INK,al);
  if(r>=9&&!fly)text(c,nm(n.m).replace('#',''),x+R*.1,y+R*.2,R*.72,DARK,al);if(isB(n.m))sharp(c,x-R*1.95,y,R*.85,al)}
function oval2(c,x,y,rx,ry,t,fill,al){c.globalAlpha=al;c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,Math.abs(ry),t,0,7);c.fill();c.globalAlpha=1}

/* ---------- the pictures made in Google Flow ---------- */
const PIC={},ok=n=>!!(PIC[n]&&PIC[n].complete&&PIC[n].naturalWidth);
/* the island: all of it is always in view, and the sky and the sea go on above and below it */
const isle=(W,H)=>{const s=Math.max(W/ART.W,Math.min(W/900,H/440));return{s,x:clamp(W/2-676*s,W-ART.W*s,0),y:H<300?H*.5-402*s:H*.57-414*s}};
const flowIsland={ready:()=>ok('island')&&ok('glow')&&ok('island-sky'),
  paint(c,W,H,g){if(!this.ready()){nightIsland(c,W,H,g.lights);return}
    const p=isle(W,H),w=ART.W*p.s,h=ART.H*p.s,I=PIC.island;
    if(p.y>0)c.drawImage(PIC['island-sky'],0,0,40,2,p.x,0,w,p.y+2);if(p.y+h<H)c.drawImage(I,0,ART.H-8,ART.W,8,p.x,p.y+h-1,w,H-p.y-h+2);c.drawImage(I,0,0,ART.W,ART.H,p.x,p.y,w,h);
    for(const l of ART.lights){const x=p.x+l.x*p.s,y=p.y+l.y*p.s;if(x>8&&x<W-8&&y>4&&y<H-12)g.lights.push({x,y,r:3,l})}},
  light(c,g,lit){if(!g.lights.length||!g.lights[0].l){codeLight(c,g,lit);return}
    const p=isle(g.W,g.ky);
    if(!g.lit)g.lit=still(g,g.W,g.ky,()=>{});
    if(g.litN<lit){const q=g.lit.getContext('2d');for(;g.litN<lit;g.litN++){for(const[x0,y0,x1,y1]of g.lights[g.litN].l.b)q.drawImage(PIC.glow,x0,y0,x1-x0,y1-y0,p.x+x0*p.s,p.y+y0*p.s,(x1-x0)*p.s,(y1-y0)*p.s);g.fresh={at:g.now,i:g.litN}}}
    c.drawImage(g.lit,0,0,g.W,g.ky);
    for(let i=0;i<g.litN;i++){const l=g.lights[i],k=l.l.k,b=.7+.3*Math.sin(g.now*2+i*1.7);if(k==='s'){dot(c,l.x,l.y,4*b,'#fff3c4',.28);dot(c,l.x,l.y,1.5,'#fffbe6',b)}else{dot(c,l.x,l.y,k==='l'?26:11,'#ffc861',(g.over?.24:.17)*b);dot(c,l.x,l.y,k==='l'?12:5,'#ffe9a8',.3*b)}}
    if(g.fresh&&g.now-g.fresh.at<.5){const l=g.lights[g.fresh.i],a=(g.now-g.fresh.at)/.5;dot(c,l.x,l.y,6+26*a,'#ffd878',.4*(1-a))}
    if(g.over){g.overAt=g.overAt||g.now;c.globalAlpha=clamp((g.now-g.overAt)*1.2,0,1);c.drawImage(PIC.glow,0,0,ART.W,ART.H,p.x,p.y,ART.W*p.s,ART.H*p.s);c.globalAlpha=1}}};
function codeLight(c,g,lit){for(let i=0;i<lit;i++){const l=g.lights[i],b=.75+.25*Math.sin(g.now*2+i*1.7);dot(c,l.x,l.y,l.r*(g.over?5:3.2),'#ffd878',.2*b);if(l.w)box(c,l.x-l.w/2,l.y-l.w*.6,l.w,l.w*1.2,1.5,'#ffe08a');else dot(c,l.x,l.y,l.r,'#fff0b8',b)}}
/* a wide view: its bottom stays at the bottom, and only the empty sky is stretched */
const view=name=>(c,W,H)=>{const s=Math.max(W/ART.W,Math.min(W/1120,H/560)),w=ART.W*s,h=ART.H*s,x=(W-w)/2,I=PIC[name],sky=190,y=H-(ART.H-sky)*s;
  c.drawImage(PIC[name+'-sky'],0,0,40,16,x,0,w,Math.max(1,y+2));c.drawImage(I,0,sky,ART.W,ART.H-sky,x,y,w,h-sky*s)};
const ROW=[0,0,1,1,2,3,3,4,4,5,5,6];
function sprite(c,name,i,m,x,y,k,al){const a=ART[name],w=a.w*a.s,h=a.h*a.s,sw=Math.round(w),sh=Math.round(h);c.globalAlpha=al;c.drawImage(PIC[name],i*sw,ROW[m%12]*sh,sw,sh,x-a.p[i][0]*k,y-a.p[i][1]*k,a.w*k,a.h*k);c.globalAlpha=1}
function glassNote(c,g,n,x,y,r,col,s,al=1){
  if(!ok('notes')){written(c,g,n,x,y,r,col,s,al);return}
  const[open,stem,flags,dotted]=shape(n.d,g.beat),k=r*1.36/ART.notes.r,up=s<41,i=!stem?3:open?2:flags&&up?1:0;
  if(up||!stem)sprite(c,'notes',i,n.m,x,y,k,al);
  else{c.save();c.translate(x,y);c.rotate(Math.PI);sprite(c,'notes',i,n.m,0,0,k,al);c.restore()}
  for(let q=up?1:0;q<flags;q++){const a=ART.notes,F=[196,8,122,272],e=(up?1:-1)*q*78,sw=Math.round(a.w*a.s),sh=Math.round(a.h*a.s),fx=up?x+(F[0]-a.p[1][0])*k:x-(192-111)*k-12*k,fy=y+(up?1:-1)*(F[1]-a.p[1][1]+Math.abs(e))*k;
    c.save();c.globalAlpha=al;c.translate(fx,fy);if(!up)c.scale(1,-1);c.drawImage(PIC.notes,sw+F[0]*a.s,ROW[n.m%12]*sh+F[1]*a.s,F[2]*a.s,F[3]*a.s,0,0,F[2]*k,F[3]*k);c.restore();c.globalAlpha=1}
  if(dotted)dot(c,x+r*1.85,y-g.dy*.5,r*.24,INK,al);
  if(r>=11)text(c,nm(n.m).replace('#',''),x,y+1,r*(open?.7:.86),DARK,al);
  if(isB(n.m))sharp(c,x-r*2,y,r,al)}
function toyBird(c,g,n,x,y,r,col,s,al=1,fly){
  if(!ok('birds')){birdNote(c,g,n,x,y,r,col,s,al,fly);return}
  const[open,,flags,dotted]=shape(n.d,g.beat),R=r*1.4,k=R/ART.birds.r;
  sprite(c,'birds',fly?3:flags?1:open?2:0,n.m,x,y,k,al);
  if(dotted)dot(c,x+R*1.4,y,R*.2,INK,al);
  if(r>=9&&!fly)text(c,nm(n.m).replace('#',''),x+R*(open?.06:.16),y+R*(open?.12:.24),R*(open?.62:.7),DARK,al);if(isB(n.m))sharp(c,x-R*1.85,y,R*.8,al)}
const yes=()=>true;
const world=night({ready:yes,paint:(c,W,H,g)=>nightIsland(c,W,H,g.lights),light:codeLight}),world2=night(flowIsland);
const scene=(name,f)=>({ready:()=>ok(name)&&ok(name+'-sky'),paint(c,W,H,hill){ok(name)&&ok(name+'-sky')?f(c,W,H):morning(c,W,H,hill)}});
const notes=path({ready:yes,paint:morning,note:written,min:11,low:1,gap:2.7}),birds=path({ready:yes,paint:morning,note:birdNote,min:9,low:1.6,up:true,gap:3.3});
const notes2=path({...scene('clouds',view('clouds')),note:glassNote,min:11,low:1.1,gap:3.2}),birds2=path({...scene('meadow',view('meadow')),note:toyBird,min:9,low:1.8,up:true,gap:3.5});
const LOOKS={today,world,world2,fill,notes,notes2,birds,birds2};
const fit=(g,look,W,H)=>{g.W=W;g.H=H;LOOKS[look].size(g,W,H)};
