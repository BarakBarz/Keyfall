// Flamingos in a lagoon at sunset: the body is the head of the note, the long neck is its stem, a plume is its flag.
{
const INKF='#43305c',rnd=i=>{const z=Math.sin(i*127.1+11.7)*43758.5453;return z-Math.floor(z)};
const shapeIn=(c,fill,al,f)=>{c.globalAlpha=al;c.fillStyle=fill;c.beginPath();f();c.closePath();c.fill();c.globalAlpha=1};
const blob=(c,x,y,rx,ry,t,fill,al=1)=>{c.globalAlpha=al;c.fillStyle=fill;c.beginPath();c.ellipse(x,y,rx,ry,t,0,7);c.fill();c.globalAlpha=1};
/* one soft feather: from x,y, length l, half width w, turned by t */
const feather=(c,x,y,l,w,t,fill,al=1)=>{c.save();c.translate(x,y);c.rotate(t);shapeIn(c,fill,al,()=>{c.moveTo(0,-w*.35);c.bezierCurveTo(l*.35,-w*1.25,l*.8,-w,l,0);c.bezierCurveTo(l*.75,w*.9,l*.3,w,0,w*.35)});c.restore()};
const vgrad=(c,y0,y1,stops)=>{const g=c.createLinearGradient(0,y0,0,y1);stops.forEach(([a,b])=>g.addColorStop(a,b));return g};

/* ---------- the bird ---------- */
function wing(c,R,col,flap,back){ // flap: 1 up .. -1 down
  const root=back?[R*.25,-R*.35]:[-R*.02,-R*.3],lean=(back?.35:0)-1.75,a=lean-(flap-1)*(back?-.62:-.68)*-1,dark=mix(col,'#1d1233',.78),deep=mix(col,'#5a1f55',back?.38:.22),pale=mix(col,'#ffffff',.3);
  for(let i=0;i<7;i++)feather(c,root[0],root[1],R*(2.4-i*.17),R*.23,a-i*.215,dark,back?.8:1);
  for(let i=0;i<7;i++)feather(c,root[0],root[1],R*(1.5-i*.1),R*.25,a-i*.215,deep);
  if(!back)for(let i=0;i<6;i++)feather(c,root[0],root[1],R*(1.02-i*.05),R*.23,a-.06-i*.215,i%2?col:pale,.95);
}
function bird(c,R,col,{open,flags,fly,frame=0}){
  const deep=mix(col,'#5a1f55',.3),mid=mix(col,'#5a1f55',.12),pale=mix(col,'#ffffff',.42),leg=mix(col,'#6b2348',.45),flap=[1,.15,-.8,.1][frame];
  // legs
  if(fly){for(const q of[0,.17])line(c,[[-R*.45,R*(.35+q)],[-R*1.5,R*(.72+q)],[-R*2.35,R*(.8+q)]],leg,R*.1);wing(c,R,col,flap,true)}
  else{line(c,[[R*.12,R*.6],[R*.14,R*1.86]],leg,R*.115);line(c,[[R*.14,R*1.86],[R*.42,R*1.9]],leg,R*.1);line(c,[[-R*.2,R*.6],[-R*.34,R*1.2],[R*.08,R*1.3]],leg,R*.1);dot(c,-R*.34,R*1.2,R*.085,leg)}
  // tail
  for(const[t,l,k]of[[2.75,1.0,mix(col,'#1d1233',.6)],[2.95,1.08,deep],[3.2,1.02,mid]])feather(c,-R*.35,R*.02,R*l,R*.24,t,k);
  // plumes: the flags of the note. Behind the neck, from the back of its top
  for(let i=0;i<flags;i++){const y=-R*(3.02-i*.82),x=R*.93,p=(k,fill,al)=>shapeIn(c,fill,al,()=>{c.moveTo(x,y+k*.4);c.bezierCurveTo(x+R*.35,y+R*.62,x+R*1.42-k,y+R*.72,x+R*1.04-k*.4,y+R*1.92-k*2);c.bezierCurveTo(x+R*1.0-k,y+R*1.38,x+R*.5,y+R*1.12,x,y+R*.88-k)});
    p(0,deep,1);p(R*.09,col,1);curve(c,[[x+R*.1,y+R*.42],[x+R*.62,y+R*.82],[x+R*1.03,y+R*1.5]],R*.05,pale);
    for(const[a,b,l]of[[.4,.68,.3],[.62,.84,.34],[.82,1.06,.36],[.96,1.32,.34]]){line(c,[[x+a*R,y+b*R],[x+(a-.06)*R,y+(b+l*.8)*R]],deep,R*.045,.55);line(c,[[x+a*R,y+b*R],[x+(a+l*.5)*R,y+(b+.05)*R]],pale,R*.04,.6)}}
  // neck: one brush stroke, thicker at the base, with a small S
  const N=[[.42,-.12],[.86,-.3],[1.0,-.75],[.92,-1.3],[.9,-2.1],[.9,-2.95]].map(([x,y])=>[x*R,y*R]);
  const neck=(d,k,fill)=>shapeIn(c,fill,1,()=>{const X=v=>R*(v+d),Q=v=>v*k*R;c.moveTo(X(.9)-Q(.13),-R*3);c.bezierCurveTo(X(.88)-Q(.13),-R*1.7,X(.98)-Q(.16),-R*1.1,X(.3),-R*.62);c.lineTo(X(.72),R*.3);c.bezierCurveTo(X(1.14)+Q(.14),-R*.2,X(1.02)+Q(.16),-R*1.1,X(.9)+Q(.14),-R*3)});
  neck(0,1,deep);neck(-.03,.72,col);
  // head, small, looking right
  blob(c,R*.98,-R*3.05,R*.27,R*.22,.15,deep);blob(c,R*.96,-R*3.08,R*.25,R*.2,.15,col);
  shapeIn(c,'#fff1dc',1,()=>{c.moveTo(R*1.14,-R*3.2);c.bezierCurveTo(R*1.42,-R*3.18,R*1.52,-R*3.02,R*1.5,-R*2.84);c.lineTo(R*1.3,-R*2.86);c.bezierCurveTo(R*1.28,-R*2.95,R*1.2,-R*2.95,R*1.12,-R*2.94)});
  shapeIn(c,'#2a1a3a',1,()=>{c.moveTo(R*1.45,-R*3.04);c.bezierCurveTo(R*1.56,-R*2.9,R*1.52,-R*2.72,R*1.4,-R*2.64);c.bezierCurveTo(R*1.36,-R*2.74,R*1.32,-R*2.82,R*1.26,-R*2.9)});
  dot(c,R*1.03,-R*3.11,R*.065,'#1a1230');dot(c,R*1.05,-R*3.13,R*.022,'#fff');
  // body
  blob(c,0,R*.03,R,R*.8,-.1,deep);blob(c,-R*.02,-R*.03,R*.97,R*.75,-.1,col);
  blob(c,R*.1,-R*.32,R*.68,R*.36,-.15,pale,.45);blob(c,R*.2,-R*.44,R*.4,R*.18,-.2,'#ffffff',.28);
  if(open)blob(c,R*.06,R*.08,R*.7,R*.5,-.1,'#fff6e2');
  else for(const[x,y,l,t]of[[-.2,-.42,.75,2.75],[-.1,-.18,.85,2.9],[-.15,.42,.62,3.2]])feather(c,x*R,y*R,l*R,R*.12,t,mid,.5);
  if(open)blob(c,R*.12,R*.3,R*.5,R*.2,-.1,'#f3d9b8',.45);
  if(fly)wing(c,R,col,flap,false);
}

/* ---------- the lagoon ---------- */
const horizon=H=>H*(H<300?.2:.25);
function palm(c,x,y,h,lean,seed,col,lit){
  const tx=x+lean*h,ty=y-h,P=t=>[x+(tx-x)*t*t,y-h*t],p=[];for(let i=0;i<=10;i++)p.push(P(i/10));
  for(let i=0;i<10;i++)line(c,[p[i],p[i+1]],col,h*(.062-.0033*i));for(let i=1;i<10;i++)line(c,[[p[i][0]+h*.004,p[i][1]],[p[i][0]+h*.018,p[i][1]-h*.012]],lit,h*.012,.6);
  for(let i=0;i<10;i++){const a=-3.45+i*.41+rnd(seed+i)*.14,L=h*(.42+.14*rnd(seed+i*3)),ex=tx+Math.cos(a)*L,ey=ty+Math.sin(a)*L*.62+L*.36,mx=tx+Math.cos(a)*L*.55,my=ty+Math.sin(a)*L*.75;
    const q=t=>[(1-t)**2*tx+2*t*(1-t)*mx+t*t*ex,(1-t)**2*ty+2*t*(1-t)*my+t*t*ey],w=[];for(let j=0;j<=12;j++)w.push(q(j/12));
    shapeIn(c,col,1,()=>{w.forEach((b,j)=>j?c.lineTo(...b):c.moveTo(...b));for(let j=12;j>=0;j--)c.lineTo(w[j][0],w[j][1]+L*.2*Math.sin(j/12*2.8+.2))});for(let j=1;j<=12;j++){const b=w[j],l=L*.27*Math.sin(j/12*2.7+.35),d=Math.cos(a)<0?-1:1;line(c,[b,[b[0]+d*l*.28,b[1]+l]],i%3?col:lit,h*.017,i%3?1:.85)}}
}
function reeds(c,x,y,h,n,seed,col){for(let i=0;i<n;i++){const X=x+(rnd(seed+i)-.5)*h*.75,l=h*(.55+.45*rnd(seed+i*7)),b=(rnd(seed+i*5)-.5)*l*.45;shapeIn(c,i%3?col:mix(col,'#ffc27a',.22),.95,()=>{c.moveTo(X-h*.02,y);c.bezierCurveTo(X,y-l*.5,X+b*.4,y-l*.8,X+b,y-l);c.bezierCurveTo(X+b*.55,y-l*.7,X+h*.04,y-l*.4,X+h*.025,y)});
  if(i%4===1){c.save();c.translate(X+b*.75,y-l*.93);c.rotate(b/l*.9);blob(c,0,0,h*.025,h*.1,0,'#7a3f45');c.restore()}}}
/* flat horizontal brush strokes */
function strokes(c,n,seed,y0,y1,W,cols,al,size){for(let i=0;i<n;i++){const t=rnd(seed+i),y=y0+(y1-y0)*t,l=W*(.08+.22*rnd(seed+i*3))*(.5+t),x=W*(rnd(seed+i*5)*1.2-.1);blob(c,x,y,l/2,size*(.35+t*1.1),0,cols[i%cols.length],al*(.5+.5*rnd(seed+i*9)))}}
function paint(c,W,H,hill){
  const hz=horizon(H),sx=W*.46,u=Math.min(W,H*1.3)/390,sr=Math.min(hz*.44,62);
  c.fillStyle=vgrad(c,0,hz,[[0,'#8a6cb4'],[.4,'#e58aa6'],[.75,'#ffb58c'],[1,'#ffdf9e']]);c.fillRect(0,0,W,hz+1);
  strokes(c,34,3,hz*.05,hz*.72,W,['#ffc3a0','#b77fbd','#ff9e9e','#ffd9b0'],.3,hz*.045);
  {const q=c.createRadialGradient(sx,hz-sr*.45,sr*.8,sx,hz-sr*.45,sr*3.2);q.addColorStop(0,'rgba(255,240,180,.85)');q.addColorStop(.35,'rgba(255,220,150,.4)');q.addColorStop(1,'rgba(255,200,150,0)');c.fillStyle=q;c.fillRect(0,0,W,hz)}dot(c,sx,hz-sr*.45,sr,'#fff0b5');dot(c,sx-sr*.12,hz-sr*.55,sr*.78,'#fffbe0',.7);
  strokes(c,5,41,hz*.6,hz*.82,W,['#ffa38f','#f7bba0'],.6,hz*.025);
  const ridge=(h,seed,col)=>shapeIn(c,col,1,()=>{c.moveTo(0,hz+1);for(let i=0;i<=40;i++){const t=i/40;c.lineTo(W*t,hz-h*(.3+.35*Math.sin(t*5.3+seed)**2+.28*Math.sin(t*11+seed*2)**2+.05*rnd(seed*9+i)))}c.lineTo(W,hz+1)});
  ridge(hz*.42,1.9,'#c987ab');ridge(hz*.24,4.1,'#94659b');
  // water: rose and gold far away, pale turquoise behind the lines, deeper near the keys
  c.fillStyle=vgrad(c,hz,H,[[0,'#ffd2a0'],[.1,'#f6cfbb'],[.26,'#c3e6dc'],[.6,'#a4dfdb'],[.85,'#62bfc6'],[1,'#3a9caf']]);c.fillRect(0,hz,W,H-hz);
  strokes(c,46,70,hz+2,hz+(H-hz)*.24,W,['#ffb4a0','#ffe5a8','#e79db4','#b8e4dc'],.4,2.2*u);
  strokes(c,60,140,hz+(H-hz)*.2,hz+(H-hz)*.84,W,['#e6f8ee','#8fd4d5','#fff0cf','#f8d3cc'],.26,3.4*u);
  strokes(c,30,230,hz+(H-hz)*.8,H,W,['#2f8ba3','#7fd4d0','#ffd6a8'],.34,4*u);
  for(let i=0;i<26;i++){const t=i/26,y=hz+3+(H-hz)*.72*t**1.25;blob(c,sx+(rnd(i+500)-.5)*sr*.8,y,sr*(.95-.4*t)*(.5+.6*rnd(i+520)),1.4*u+2.6*u*t,0,i%3?'#fff0b0':'#ffcf8c',.62*(1-t*.75))}
  // the far shore, with small palms
  shapeIn(c,'#6d4a80',1,()=>{c.moveTo(W,hz+4*u);c.lineTo(W,hz-9*u);c.bezierCurveTo(W*.88,hz-13*u,W*.78,hz-4*u,W*.62,hz+2*u);c.lineTo(W*.66,hz+4*u)});
  const ph=Math.min(hz*.7,100);palm(c,W*.79,hz-3*u,ph*.66,-.16,12,'#5d3f74','#9a6489');palm(c,W*.92,hz-5*u,ph,-.13,31,'#4a3266','#a8617f');
  blob(c,W*.85,hz+8*u,W*.17,4*u,0,'#8d6a94',.35);
  // near: reeds in the corners and lily leaves, all under the lines
  const h=Math.max(hill*1.5,34);blob(c,W*.05,H+2,h*1.3,h*.34,0,'#245f78',.9);blob(c,W*.96,H+2,h*1.4,h*.36,0,'#245f78',.9);
  reeds(c,W*.05,H,h*1.25,13,600,'#2c5a6b');reeds(c,W*.95,H,h*1.35,15,660,'#2c5a6b');
  for(const[x,y,r]of[[.3,.4,1],[.4,.22,.7],[.72,.32,.85]]){const X=W*x,Y=H-hill*y,q=r*13*u;blob(c,X,Y+q*.12,q*1.5,q*.42,0,'#226a78',.6);shapeIn(c,'#5aa886',1,()=>{c.moveTo(X,Y);c.ellipse(X,Y,q*1.4,q*.38,0,.35,6.0)});blob(c,X-q*.35,Y-q*.08,q*.7,q*.12,0,'#a5d79c',.6);if(r!==.7)for(const t of[-2.5,-2.05,-1.57,-1.1,-.65])feather(c,X+q*.4,Y,q*.75,q*.16,t,t===-1.57?'#fff3ee':'#ffb8c4')}
}
function live(c,g){
  const W=g.W,H=g.ky,hz=horizon(H),d=H-hz,sx=W*.46;
  for(let i=0;i<18;i++){const t=rnd(i+900),b=Math.sin(g.now*(.7+rnd(i+930)*.8)+i*2.1);if(b<0)continue;const sun=i<8,y=hz+4+d*(sun?t*.5:.15+t*.8);blob(c,(sun?sx+(rnd(i+950)-.5)*70:W*rnd(i+970))+Math.sin(g.now*.4+i)*8,y,(8+18*t)*(.6+.4*b),1+1.3*t,0,sun?'#fff6cc':'#f4fff8',b*(sun?.75:.5))}
}
/* a line: a dark reed fibre with a light edge under it, so it stays clear over the water */
function wire(c,p){line(c,p.map(([x,y])=>[x,y+1.7]),'#fff6e0',1.3,.55);line(c,p,INKF,2)}
function hit(c,g,f,a,x,y,R,col){
  const e=1-(1-a)**2;c.lineCap='round';
  for(let i=0;i<3;i++){const q=e-i*.2;if(q<=0)continue;for(const[k,w,s]of[[1,3.2,'#ffffff'],[.9,2,col]]){c.globalAlpha=(1-a)*.85;c.strokeStyle=s;c.lineWidth=w*(1-a*.6);c.beginPath();c.ellipse(x,y+R*1.5,R*4.2*q*k,R*1.25*q*k,0,0,7);c.stroke()}}
  for(let i=0;i<8;i++){const t=-2.7+i*.32,v=R*(2.6+1.6*rnd(i+40)),X=x+Math.cos(t)*v*a*1.5,Y=y+R*1.3+Math.sin(t)*v*a*1.7+R*4.4*a*a;blob(c,X,Y,R*.13*(1.2-a),R*.2*(1.2-a),0,i%2?'#ffffff':'#4fb9c9',1-a)}
  for(let i=0;i<2;i++){c.globalAlpha=1;feather(c,x+(i?-1:.7)*R*(1+a*1.6)+Math.sin(a*7+i*2)*R*.4,y-R*(.6-a*1.5+i*.5),R*.85,R*.17,.5+Math.sin(a*7+i*2)*.7,i?mix(col,'#ffffff',.4):col,1-a*a)}
}
(globalThis.SKINS??={}).flamingo={id:'flamingo',name:'פלמינגו בלגונה',ink:INKF,halo:'#fff8dc',tag:INKF,gap:3.4,sheet:'#bfe6de',
  keys:{gap:'#43305c',white:'#fffaf0',edge:'#e2bfae',black:'#4b3468'},label:{x:.06,y:.08,s:.8},paint,live,wire,bird,hit};
}
