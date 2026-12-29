// Paper birds: folded origami over a paper-cut landscape in daylight.
{
const INKP='#4b2a45',WHITE='#fffaf1';
const rnd=i=>{const z=Math.sin(i*127.1+11.7)*43758.5;return z-Math.floor(z)};
const shape2=(c,pts)=>{c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath()};
/* one flat piece of paper; the hairline in its own colour closes the gap between two pieces */
const piece=(c,pts,col)=>{shape2(c,pts);c.fillStyle=col;c.fill();c.strokeStyle=col;c.lineWidth=.5;c.lineJoin='round';c.stroke()};
const paper=(c,on,blur,dy,al=.3)=>{c.shadowColor=on?`rgba(92,38,52,${al})`:'transparent';c.shadowBlur=on?blur*(c.getTransform().a||1):0;c.shadowOffsetX=0;c.shadowOffsetY=on?dy*(c.getTransform().a||1):0};
const cloud=[[-1,.3],[-.78,-.08],[-.46,-.14],[-.22,-.5],[.16,-.56],[.4,-.22],[.72,-.2],[1,.3]];

function bird(c,R,col,{open,flags,fly,frame}){
  const t=[mix(col,'#ffffff',.52),mix(col,'#ffffff',.26),col,mix(col,'#5a1f4a',.17),mix(col,'#4a1a48',.34)],P=a=>a.map(([x,y])=>[x*R,y*R]);
  const body=P([[-.98,-.12],[-.66,-.7],[0,-.94],[.66,-.74],[1,-.1],[.76,.6],[.12,.92],[-.62,.66]]);
  const plate=P([[-.52,-.02],[-.3,-.42],[.1,-.54],[.5,-.42],[.7,.02],[.54,.46],[.1,.66],[-.34,.46]]);
  const tones=[1,0,1,2,4,4,3,2],edge=Math.max(1.1,R*.075),sx=.84,w=.13,top=-3.3;
  const stem=P([[sx-w,0],[sx-w,top+.14],[sx+w,top-.1],[sx+w,0]]);
  const flag=q=>P([[sx+w*.4,top+q],[sx+1.12,top+.86+q],[sx+.74,top+1.62+q],[sx+w*.4,top+.86+q]]);
  const beak=P([[-.86,-.34],[-1.46,-.02],[-.88,.2]]),tail=P([[.7,.28],[1.36,.62],[.86,.74],[.5,.7]]);
  const up=[-1.1,-.4,.65,-.4][frame||0],far=P([[-.5,-.6],[.3,-.8],[-.1,-.7-Math.abs(up)*1.5]]),near=P([[-.4,.02],[.6,.12],[1.75,up*1.75],[.55,up*1.15]]);
  const all=[stem,tail,beak,body];for(let i=0;i<flags;i++)all.push(flag(i*.8));if(fly)all.push(far,near);
  // the white edge of the sheet, with the shadow under all of it
  c.lineJoin='round';c.fillStyle=c.strokeStyle=WHITE;c.lineWidth=edge*2;
  c.beginPath();for(const a of all){a.forEach((p,i)=>i?c.lineTo(...p):c.moveTo(...p));c.closePath()}
  paper(c,true,R*.2,R*.13,.42);c.stroke();paper(c,false);c.fill('nonzero');
  if(fly){piece(c,far,t[3])}
  piece(c,tail,t[4]);piece(c,[tail[0],tail[1],tail[3]],t[3]);
  // the stem is a strip with a fold along it
  piece(c,stem,t[4]);piece(c,P([[sx-w,0],[sx-w,top+.14],[sx,top+.02],[sx,0]]),t[2]);
  for(let i=0;i<flags;i++){const f=flag(i*.8);piece(c,f,t[2]);piece(c,[f[0],f[1],[f[3][0]+(f[1][0]-f[0][0])*.36,f[3][1]+(f[1][1]-f[3][1])*.2]],t[1]);piece(c,[f[3],f[2],[f[3][0]+(f[1][0]-f[0][0])*.36,f[3][1]+(f[1][1]-f[3][1])*.2]],t[4])}
  piece(c,beak,'#ffb545');piece(c,[beak[1],beak[2],P([[-.86,-.06]])[0]],'#dd7a25');
  for(let i=0;i<8;i++){const j=(i+1)%8;piece(c,[body[i],body[j],plate[j],plate[i]],t[tones[i]])}
  if(open){shape2(c,plate);c.fillStyle=WHITE;c.fill();piece(c,[plate[0],plate[1],plate[2],plate[3],P([[.42,-.3]])[0],P([[-.22,-.3]])[0]],'#e6d8cc')}
  else{piece(c,plate,t[1]);piece(c,[plate[3],plate[4],plate[5],plate[6]],mix(t[1],t[2],.6))}
  // creases catch the light
  c.strokeStyle=WHITE;c.lineCap='round';c.lineWidth=Math.max(.6,R*.03);c.globalAlpha=.75;c.beginPath();for(const i of[0,1,2,3,7]){c.moveTo(...body[i]);c.lineTo(...plate[i])}c.stroke();c.globalAlpha=1;
  dot(c,-.56*R,-.33*R,R*.145,'#2b1530');dot(c,-.6*R,-.38*R,R*.05,'#fff');
  if(fly){paper(c,true,R*.14,R*.1,.4);shape2(c,near);c.fillStyle=t[1];c.fill();c.lineWidth=edge;c.strokeStyle=WHITE;c.stroke();paper(c,false);piece(c,near,t[1]);piece(c,[near[1],near[2],near[3]],t[3]);piece(c,[near[0],near[3],P([[.3,up*.4]])[0]],t[0])}
}

function paint(c,W,H,hill){
  const s=c.createLinearGradient(0,0,0,H);s.addColorStop(0,'#ffbfa6');s.addColorStop(.45,'#ffdcc2');s.addColorStop(1,'#fff0d6');c.fillStyle=s;c.fillRect(0,0,W,H);
  const u=Math.min(W,H*1.3),X=W*.76,Y=H*.25;
  // the sun: rings cut from paper, one over the other
  for(const[k,col]of[[.36,'#ffd3b4'],[.27,'#ffdfbb'],[.185,'#ffecc0'],[.115,'#fff6d2']]){paper(c,true,u*.018,u*.007,.17);dot(c,X,Y,u*k,col)}
  paper(c,false);
  // ranges: [height above the ground, peaks, light side, dark side]
  const n=Math.max(3,Math.round(W/130));
  const range=(base,amp,k,seed,a,b)=>{
    const pts=[[-30,H+20]],N=n*k,st=W/N,tops=[];
    for(let i=-1;i<=N+1;i++){const x=(i+rnd(seed+i)*.35)*st,y=H-base-amp*(.55+.45*rnd(seed+i*3));pts.push([x,y],[x+st*.52,H-base+amp*.12]);tops.push([x,y])}
    pts.push([W+st*2,H+20]);paper(c,true,9,-2,.26);shape2(c,pts);c.fillStyle=a;c.fill();paper(c,false);
    tops.forEach(([x,y],i)=>{const e=pts[2+i*2];poly(c,[[x,y],e,[e[0],H+20],[x+st*.13,H+20],[x-st*.07,y+(H-y)*.42]],b)});
    line(c,pts.slice(1,-1),'#fff8ea',1.2,.75)};
  range(hill*1.7,hill*1.5,1,3,'#f9c9ae','#f4bca2');
  range(hill*.95,hill*1.1,1,21,'#ef9f8d','#e48d80');
  range(hill*.42,hill*.62,2,47,'#8dbfa6','#76ab95');
  // the nearest strip: hills with paper firs
  const G=x=>H-hill*(.3+.12*Math.sin(x/W*7+1));
  const fir=(x,h)=>{const y=G(x)+3;for(let i=0;i<3;i++){const q=y-h*(.12+i*.27),z=h*(.33-i*.075);paper(c,true,3,1.5,.3);poly(c,[[x-z,q],[x,q-h*.42],[x+z,q]],'#4f9682');paper(c,false);poly(c,[[x,q],[x,q-h*.42],[x+z,q]],'#3b7a6e')}};
  for(let i=0;i<n*2;i++){const x=(i+.15+rnd(i+80)*.7)*W/(n*2);fir(x,hill*(.55+.35*rnd(i+60)))}
  const near=[[-20,H+20]];for(let x=-20;x<=W+20;x+=W/24)near.push([x,G(x)]);near.push([W+40,H+20]);paper(c,true,7,-2,.3);shape2(c,near);c.fillStyle='#5fa88d';c.fill();paper(c,false);line(c,near.slice(1,-1),'#e6f3dc',1.2,.7);
  // the grain of the paper: light and dark fibres
  for(let i=0,N=Math.min(7000,W*H/42);i<N;i++){const x=rnd(i)*W,y=rnd(i+.37)*H,l=1+rnd(i+.71)*2.4;c.globalAlpha=.05+.07*rnd(i+.9);c.fillStyle=i%2?'#fff':'#8a4038';c.fillRect(x,y,i%3?l:.8,i%3?.8:l)}
  c.globalAlpha=1;
}

function live(c,g){
  const W=g.W,u=Math.min(34,g.ky*.085);
  for(const[v,off,y,k]of[[5,.2,.085,1],[3.4,.68,.14,.78]]){
    const span=W+u*6,x=((off*span-g.now*v)%span+span)%span-u*3,yy=g.ky*y+Math.sin(g.now*.7+off*9)*2,s=u*k,at=(dx,dy)=>cloud.map(([a,b])=>[x+a*s*1.25+dx,yy+b*s+dy]);
    line(c,[[x-s*.45,0],[x-s*.45,yy-s*.1]],'#b5705f',1,.6);line(c,[[x+s*.35,0],[x+s*.35,yy-s*.2]],'#b5705f',1,.6);
    poly(c,at(1,4),'#a5493f',.16);poly(c,at(0,0),'#fffaf0');poly(c,[[x-s*.2,yy-s*.5],[x+s*.24,yy+s*.3],[x+s*1.25,yy+s*.3],[x+s*.9,yy-s*.2],[x+s*.5,yy-s*.22],[x+s*.2,yy-s*.56]],'#f7e4d6')}
}

/* baker's twine: a thread with a second colour wound around it, and its shadow on the paper */
function wire(c,p,i,g){
  line(c,p.map(([x,y])=>[x,y+3]),'#8a3f3a',2,.16);const k=Math.min(1,g.dy/14);line(c,p,'#fff7ea',1.4+1.6*k);
  c.lineCap='butt';c.strokeStyle='#8d4a5c';c.lineWidth=.9+1.3*k;c.setLineDash([4,3]);c.beginPath();p.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke();c.setLineDash([])}

function hit(c,g,f,a,x,y,R,col){
  const e=1-(1-a)**3;
  // the sheet opens: a creased square that grows and fades
  if(a<.55){const q=a/.55,s=R*(1.1+2.1*(1-(1-q)**3)),al=.8*(1-q),z=[[x,y-s],[x+s,y],[x,y+s],[x-s,y]];
    poly(c,z,'#fffaf1',al*.75);z.forEach((p,i)=>{if(i%2)poly(c,[p,z[(i+1)%4],[x,y]],mix(col,'#ffffff',.45),al*.6);line(c,[p,[x,y]],col,1.3,al)})}
  const cols=[col,mix(col,'#ffffff',.5),'#fffaf1','#ffb545',mix(col,'#4a1a48',.25)];
  for(let i=0;i<16;i++){const t=i*.3927+rnd(i+f.i)*.5,d=R*.8+e*R*(2.2+2.6*rnd(i*3+f.i)),s=R*(.2+.2*rnd(i+5))*(1-a*.5),q=t*3+a*9*(i%2?1:-1),tx=x+Math.cos(t)*d,ty=y+Math.sin(t)*d+a*a*R*3,fl=Math.abs(Math.cos(a*8+i))*.8+.2;
    poly(c,[0,2.1,4.2].map(o=>[tx+Math.cos(q+o)*s,ty+Math.sin(q+o)*s*fl]),cols[i%5],Math.min(1,2.2*(1-a)))}
}
(globalThis.SKINS??={}).origami={id:'origami',name:'ציפורי נייר',ink:INKP,halo:'#fffaf0',tag:INKP,gap:3.4,sheet:'#ffe2cb',
  keys:{gap:'#5a3350',white:'#fffaf1',edge:'#e3c6b4',black:'#5a3350'},label:{x:.1,y:.09,s:.78,col:'#2b1530'},paint,live,wire,bird,hit};
}
