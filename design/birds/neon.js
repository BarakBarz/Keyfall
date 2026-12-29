// Neon birds: glowing glass tubes that sit on the power cables of a rainy city at night.
{
const rnd=v=>{const z=Math.sin(v*12.9898+4.1)*43758.5453;return z-Math.floor(z)};
const PINK='#ff5fb4',TEAL='#3fe0e6';
/* one bent tube: glow, glass, light, white core. p(c) makes the path */
function tube(c,p,w,col,on=1){
  c.lineCap='round';c.lineJoin='round';
  const s=(k,q,a)=>{c.globalAlpha=a;c.strokeStyle=q;c.lineWidth=k;c.beginPath();p(c);c.stroke()};
  if(on<.5){s(w*1.3,mix(col,'#0b1030',.35),.75);s(w*.45,mix(col,'#ffffff',.2),.5);c.globalAlpha=1;return}
  s(w*4.6,col,.07);s(w*3.3,col,.12);s(w*2.2,col,.2);s(w*1.25,col,1);s(w*.5,mix(col,'#ffffff',.82),1);c.globalAlpha=1}
const body=R=>c=>{ // a sparrow that looks left: beak, round head, long back, forked tail
  c.moveTo(-1.42*R,-.3*R);c.lineTo(-1.02*R,-.52*R);
  c.bezierCurveTo(-.84*R,-1.02*R,-.2*R,-1.02*R,.06*R,-.7*R);
  c.bezierCurveTo(.34*R,-.42*R,.6*R,-.34*R,.84*R,-.16*R);
  c.lineTo(1.72*R,.16*R);c.lineTo(1.4*R,.36*R);c.lineTo(1.6*R,.66*R);c.lineTo(.84*R,.5*R);
  c.bezierCurveTo(.5*R,.94*R,-.3*R,1.02*R,-.68*R,.6*R);
  c.bezierCurveTo(-.94*R,.32*R,-1*R,.06*R,-1.02*R,-.12*R);c.closePath()};
function bird(c,R,col,{open,flags,fly,frame=0}){
  const w=Math.max(1.7,R*.15),sx=.84*R,top=-3.3*R,B=body(R),dim=fly&&frame===3;
  // a soft halo, so the bird also stands out from the city
  const h=c.createRadialGradient(0,0,R*.5,0,0,R*2.5);h.addColorStop(0,col+'55');h.addColorStop(1,col+'00');c.fillStyle=h;c.fillRect(-R*2.5,-R*2.5,R*5,R*5);
  if(!fly)for(const q of[-.16,.26])tube(c,c=>{c.moveTo(q*R,.86*R);c.lineTo(q*R,1.22*R);c.lineTo((q-.22)*R,1.3*R)},w*.55,'#ffb25e');
  c.fillStyle='#0d1233';c.globalAlpha=open?.95:1;c.beginPath();B(c);c.fill();
  if(!open){const f=c.createLinearGradient(0,-R,0,R);f.addColorStop(0,mix(col,'#0d1233',.3));f.addColorStop(1,mix(col,'#0d1233',.68));c.fillStyle=f;c.beginPath();B(c);c.fill()}
  c.globalAlpha=1;
  // the stem grows out of the back; every flag is the same tube, bent
  tube(c,c=>{c.moveTo(sx,-.16*R);c.lineTo(sx,top)},w*1.1,col,dim?0:1);
  for(let i=0;i<flags;i++){const q=top+i*.8*R;tube(c,c=>{c.moveTo(sx,q);c.bezierCurveTo(sx+.2*R,q+.75*R,sx+1.3*R,q+.8*R,sx+.92*R,q+1.9*R)},w*1.1,col,dim?0:1)}
  tube(c,B,w,col);
  if(fly){const wing=(k,on)=>tube(c,c=>{c.moveTo(-.3*R,-.1*R);c.quadraticCurveTo(-.1*R,k*1.5*R,.55*R,k*2*R);c.quadraticCurveTo(.5*R,k*1.1*R,.98*R,k*1.15*R);c.quadraticCurveTo(.62*R,k*.4*R,.4*R,.12*R)},w*.95,mix(col,'#ffffff',.25),on);
    const up=frame%2===0;wing(.8,up?0:1);wing(-.95,up?1:0)}
  // eye, and a warm beak
  tube(c,c=>{c.moveTo(-1.02*R,-.52*R);c.lineTo(-1.42*R,-.3*R);c.lineTo(-1.02*R,-.12*R)},w*.8,'#ffb25e');
  dot(c,-.62*R,-.42*R,R*.15,'#fff');dot(c,-.62*R,-.42*R,R*.3,col,.35)}

/* the houses, the same for every frame: {x,y,w,h, windows} */
let plan={};
function city(W,H){
  const id=W+'x'+H;if(plan.id===id)return plan;
  const u=clamp(Math.min(W/390,H/330),.7,1.25),ground=H-Math.min(34,H*.09),low=H<330?.55:1,near=[],far=[],win=[];
  for(let x=-10,i=0;x<W;i++){const w=(34+rnd(i+50)*40)*u;far.push({x,w,y:ground-(88+rnd(i+90)*62)*u*low});x+=w+2}
  for(let x=-14,i=0;x<W;i++){const w=(56+rnd(i)*46)*u,h=(34+rnd(i+20)*42)*u*low,o={x,w,y:ground-h,i};near.push(o);
    const n=Math.max(2,Math.floor(w/(17*u))),m=Math.floor((h-8*u)/(15*u));
    for(let a=0;a<n;a++)for(let b=0;b<m;b++){const k=i*31+a*7+b*3;if(rnd(k)>.5)win.push({x:x+w*(a+.5)/n-3.5*u,y:ground-h+9*u+b*15*u,w:7*u,h:8*u,col:rnd(k+5)>.75?'#8feaf0':'#ffc873',k})}
    x+=w+rnd(i+7)*9*u}
  return plan={id,u,low,ground,near,far,win,blink:win.filter((_,i)=>i%7===3).slice(0,7)}}
function paint(c,W,H){
  const P=city(W,H),{u,ground:G}=P,s=c.createLinearGradient(0,0,0,H);
  s.addColorStop(0,'#090d2b');s.addColorStop(.45,'#122250');s.addColorStop(.8,'#472a6e');s.addColorStop(1,'#8a3478');c.fillStyle=s;c.fillRect(0,0,W,H);
  const glow=(x,y,r,col,a)=>{const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col+'00');c.globalAlpha=a;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.globalAlpha=1};
  glow(W*.12,G,Math.max(170,W*.36),'#1fb3c4',.42);glow(W*.82,G,Math.max(170,W*.36),'#ff4fa6',.36);
  // the moon behind thin clouds
  const mx=W*.84,my=Math.max(24,H*.1),mr=Math.min(19,H*.05);glow(mx,my,mr*4,'#b9d8ff',.28);dot(c,mx,my,mr,'#dcebff',.85);
  for(const[a,b,l]of[[-1.7,.25,2.6],[-.6,.75,2.4]])box(c,mx+a*mr,my+b*mr,l*mr,mr*.3,mr,'#24376c',.7);
  for(const b of P.far){box(c,b.x,b.y,b.w,G-b.y,0,'#1c2657',.9);if(rnd(b.x)>.6)line(c,[[b.x+b.w*.5,b.y],[b.x+b.w*.5,b.y-13*u]],'#1c2657',1.5,.9)}
  for(let i=0;i<P.far.length;i++){const b=P.far[i];for(let j=0;j<5;j++)if(rnd(i*9+j)>.5)box(c,b.x+b.w*(.2+.55*rnd(i+j*3)),b.y+8*u+j*12*u,2.5*u,4*u,0,'#93a9ee',.32)}
  const haze=c.createLinearGradient(0,G-110*u,0,G);haze.addColorStop(0,'#6a358600');haze.addColorStop(1,'#a43f8f88');c.fillStyle=haze;c.fillRect(0,G-110*u,W,110*u);
  for(const b of P.near){box(c,b.x,b.y,b.w,G-b.y,0,'#0c1031');box(c,b.x-2,b.y-3*u,b.w+4,4*u,1,'#171c49');box(c,b.x,b.y,2,G-b.y,0,b.x<W/2?TEAL:PINK,.45);
    const x=b.x+b.w*.62,y=b.y-3*u;
    if(b.i%3===1){for(const q of[-7,0,7])line(c,[[x+q*u,y],[x+q*.8*u,y-12*u]],'#0c1031',1.8*u);box(c,x-10*u,y-27*u,20*u,16*u,2,'#141a45');poly(c,[[x-12*u,y-27*u],[x,y-36*u],[x+12*u,y-27*u]],'#0c1031');box(c,x-10*u,y-20*u,20*u,1.5,0,'#2c367a')}
    else if(b.i%3===2){line(c,[[x,y],[x,y-22*u]],'#0c1031',1.8*u);for(const[q,l]of[[20,8],[15,6]])line(c,[[x-l*u,y-q*u],[x+l*u,y-q*u]],'#0c1031',1.5*u)}
    else{box(c,x-8*u,y-8*u,16*u,8*u,1,'#141a45');line(c,[[x-4*u,y-4*u],[x+4*u,y-4*u]],'#2c367a',1.5)}}
  for(const w of P.win)box(c,w.x,w.y,w.w,w.h,1,w.col,P.low<1?.5:.85);
  // the wet street gives the lights back
  const wet=c.createLinearGradient(0,G,0,H);wet.addColorStop(0,'#232a63');wet.addColorStop(1,'#0b0f2e');c.fillStyle=wet;c.fillRect(0,G,W,H-G);
  for(const w of P.win)box(c,w.x-1,G+2,w.w+2,(H-G)*(.35+.6*rnd(w.k+2)),2,w.col,.16);
  for(let i=0;i<Math.ceil(W/46);i++)box(c,W*rnd(i+300),G+(H-G)*(.15+.75*rnd(i+400)),(18+30*rnd(i+500))*u,1.4,1,i%2?TEAL:PINK,.5);
  signs(c,P,0,true)}
/* two signs on the roofs: a note and an arrow made of tube */
function signs(c,P,now,all){
  const{u}=P,put=(i,col,p)=>{const b=P.near[i];if(!b)return;const x=b.x+b.w*.24,y=b.y-14*u;const on=all?0:Math.sin(now*1.7+i*2)>-.75&&Math.sin(now*23+i)>-.93;if(all||on)tube(c,c=>p(c,x,y),2*u,col,on?1:0)};
  put(1,TEAL,(c,x,y)=>{c.moveTo(x+4*u,y+4*u);c.lineTo(x+4*u,y-9*u);c.lineTo(x+10*u,y-5*u);c.moveTo(x+4*u,y+4*u);c.arc(x,y+4*u,4*u,0,6.28)});
  put(P.near.length>4?P.near.length-2:3,PINK,(c,x,y)=>{c.moveTo(x,y+7*u);c.bezierCurveTo(x-16*u,y-4*u,x-5*u,y-13*u,x,y-4*u);c.bezierCurveTo(x+5*u,y-13*u,x+16*u,y-4*u,x,y+7*u)})}
function live(c,g){
  const P=city(g.W,g.ky);
  for(const w of P.blink)if(Math.sin(g.now*.7+w.k)>.2)box(c,w.x,w.y,w.w,w.h,1,'#0c1031',.85);
  signs(c,P,g.now);
  // light rain, all of it in one path
  c.globalAlpha=.2;c.strokeStyle='#bfe4ff';c.lineWidth=1.1;c.beginPath();const n=Math.min(46,g.W/10|0);
  for(let i=0;i<n;i++){const y=(rnd(i+3)*g.ky+g.now*(230+90*rnd(i)))%(g.ky+20)-10,x=(rnd(i+70)*(g.W+40)-y*.12+g.W+40)%(g.W+40);c.moveTo(x,y);c.lineTo(x-1.6,y+12)}
  c.stroke();c.globalAlpha=1}
/* a power cable: dark rubber, and light on top of it */
function wire(c,p){line(c,p,'#070a22',4.4,.75);line(c,p,'#a9bdf0',1.9);}
function hit(c,g,f,a,x,y,R,col){
  const go=1-(1-a)**2,al=1-a;
  if(a<.35){dot(c,x,y,R*(1.2+a*5),col,.4*(1-a/.35));dot(c,x,y,R*(.7+a*2),'#fff',.55*(1-a/.35))}
  // the spark runs both ways along the cable
  for(const d of[-1,1]){const X=x+d*go*g.W*.5,p=[];for(let i=0;i<=7;i++)p.push([X-d*i*8,y+(i%7?(rnd(i+Math.floor(g.now*22))-.5)*15:0)]);
    line(c,p,col,7,.28*al);line(c,p,col,3,al);line(c,p,'#fff',1.3,al);dot(c,X,y,8*al,col,.4);dot(c,X,y,3.4*al,'#fff',al)}
  for(let i=0;i<7;i++){const t=i*.9+.4,d=R+go*R*2.6,q=d+R*.6*al;line(c,[[x+Math.cos(t)*d,y+Math.sin(t)*d+a*a*20],[x+Math.cos(t)*q,y+Math.sin(t)*q+a*a*20]],i%2?'#fff':col,2.2,al)}}
(globalThis.SKINS??={}).neon={id:'neon',name:'ציפורי ניאון',ink:'#d5e0ff',halo:'#7cb8ff',tag:'#fff',sheet:'#10173f',gap:3.6,
  keys:{gap:'#070a22',white:'#eef2ff',edge:'#8f9ccb',black:'#1b2256'},label:{x:.08,y:.16,s:.86,col:'#ffffff'},paint,live,wire,bird,hit};
}
