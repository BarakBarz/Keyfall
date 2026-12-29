// Pixel parrots in the jungle, like a game from the nineties. Everything sits on a grid of square cells.
{
const PX=3,OUT='#1b2233'; // size of a background cell; the outline of the birds
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],rnd=v=>{const z=Math.sin(v*12.9898+4.1)*43758.5453;return z-Math.floor(z)};
const cell=(c,x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))};
/* light sky at the top and thick mist in the middle, so the dark lines are easy to see */
const SKY=['#6fd0d6','#8bdcd6','#abe6d4','#c9efd6','#dff5da','#ecf8dd'];
function sky(c,w,h){for(let y=0;y<h;y++){const t=Math.min(SKY.length-1.001,y/h*SKY.length*1.25),i=Math.floor(t);cell(c,0,y,w,1,SKY[i]);c.fillStyle=SKY[i+1];for(let x=0;x<w;x++)if((t-i)*16>BAYER[(y&3)*4+(x&3)]+.5)c.fillRect(x,y,1,1)}}
/* one round clump of leaves: dark below, light on top, with a dithered edge between */
function clump(c,x,y,r,p){for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const d=i*i+j*j;if(d>r*r+r*.6)continue;const v=(-i*.5-j*.95)/r+(((i+j)&1)?.13:-.13)+(rnd(i*7+j*31+x)>.82?.3:0);c.fillStyle=v>.62?p[0]:v>-.05?p[1]:v>-.7?p[2]:p[3];c.fillRect(Math.round(x)+i,Math.round(y)+j,1,1)}}
function wood(c,w,y,amp,r,p,seed){const n=Math.ceil(w/(r*1.05))+2;for(let k=0;k<2;k++)for(let i=0;i<n;i++){const a=rnd(i+seed+k*50);clump(c,(i-.5+k*.5)*r*1.05,y+k*r*.8-a*amp,Math.round(r*(.75+.5*rnd(i*3+seed))),p)}}
function frond(c,x,y,dx,len,p){let v=-.55;for(let i=0;i<len;i++){const X=x+i*dx,Y=y+i*v*.55;v+=1.9/len;cell(c,X,Y,1,2,p[2]);const l=Math.round(2+Math.sin(i/len*3.1)*len*.3);if(i%2===0)for(let j=1;j<l;j++)cell(c,X+Math.floor(j*.45)*dx,Y+j+1,1,1,j<l*.4?p[1]:p[i%4?2:3]);else cell(c,X,Y-1,1,1,p[0])}}
const G={near:['#7fd04f','#3f9f46','#227043','#154a3b'],mid:['#8fd69a','#69bd90','#4fa488','#429181'],far:['#bfe9cb','#aee0c8','#9fd6c3','#97cfc0']};
const place=(W,H)=>{const w=Math.ceil(W/PX),h=Math.ceil(H/PX),wide=W>H;return{w,h,fx:Math.round(w*(wide?.86:.8)),fy:Math.round(h*(wide?.42:.66)),fw:Math.round(Math.max(9,Math.min(18,w*.075)))}};
function ruin(c,x,y,s){ // a stepped temple, pale from the mist
  const A='#c9d3ae',B='#a9bd9f',D='#86a392',n=5;
  for(let i=0;i<n;i++){const W=(n-i)*s*2+s,Y=y-(i+1)*s;cell(c,x-W/2,Y,W,s,B);cell(c,x-W/2,Y,W,1,A);cell(c,x+W/2-s,Y+1,s,s-1,D);for(let k=0;k<W;k+=5)if(rnd(k+i*9)>.4)cell(c,x-W/2+k+(i&1)*2,Y+2,1,s-3,D)}
  const t=y-n*s;cell(c,x-s,t-s*1.6,s*2,s*1.6,B);cell(c,x-s*1.3,t-s*2,s*2.6,2,A);cell(c,x-1.5,t-s*1.1,3,s*1.1,'#5d8379');cell(c,x-s*.6,t-s*2-2,s*1.2,2,B);
  cell(c,x-2,t,5,n*s,A);for(let k=1;k<n*s;k+=2)cell(c,x-2,t+k,5,1,B);
  for(let k=0;k<9;k++){const a=(rnd(k+3)-.5)*s*8;cell(c,x+a,y-Math.max(0,(n-Math.abs(a)/s)*s)*rnd(k+9),2,3+rnd(k)*4,'#7fbf83')}}
function jungle(c,W,H,hill){
  const p=place(W,H),{w,h,fx,fy,fw}=p,v=document.createElement('canvas');v.width=w;v.height=h;const q=v.getContext('2d'),low=Math.round(hill/PX),wide=W>H;
  sky(q,w,h);const sx=Math.round(w*.56),sy=Math.round(h*(wide?.2:.13)),sr=Math.round(Math.min(11,h*.12));
  for(let j=-sr-3;j<=sr+3;j++)for(let i=-sr-3;i<=sr+3;i++){const d=Math.hypot(i,j);if(d<sr||(d<sr+3&&(i+j&1)))cell(q,sx+i,sy+j,1,1,d<sr?'#fff6c4':'#f3f4c0')}
  const base=h-low;
  wood(q,w,base-(wide?14:26),7,wide?6:9,G.far,3);q.fillStyle='#aee0c8';q.fillRect(0,base-(wide?10:18),w,h);
  ruin(q,Math.round(w*(wide?.46:.42)),base+1,wide?4:6);
  // the cliff with the waterfall
  for(let y=fy;y<h;y++){const o=Math.round(rnd(Math.floor(y/4)+2)*3);cell(q,fx-fw/2-6-o,y,fw+12+o*2,1,(y%5)?'#7fae9a':'#6d9c8d');cell(q,fx-fw/2-6-o,y,2,1,'#a3cbae')}
  cell(q,fx-fw/2,fy,fw,h-fy,'#bfeef0');cell(q,fx-fw/2,fy,2,h-fy,'#8fd3e0');cell(q,fx+fw/2-2,fy,2,h-fy,'#8fd3e0');
  for(const s of[-1,1])for(let k=0;k<3;k++)clump(q,fx+s*(fw/2+3+k*3),fy+k*3,4,G.mid);
  wood(q,w,base+1,4,wide?5:7,G.mid,11);
  for(let i=-12;i<=12;i++)for(let j=0;j<5;j++)if(rnd(i*3+j)>.35)cell(q,fx+i,base-1+j,1,1,j<2?'#f2fffb':'#cdf3ef');
  wood(q,w,h-low*.25,3,wide?5:7,G.near,23);
  for(const[f,d]of[[.03,1],[.3,-1],[.62,1],[.99,-1]])frond(q,w*f,h-low*.55,d,Math.round(low*.95),G.near);
  for(const[f,k,m]of[[.12,0,'#ff6f8f'],[.5,1,'#ffd34e'],[.7,0,'#ff6f8f'],[.9,1,'#ffd34e']]){const X=Math.round(w*f),Y=h-3-k*2;for(const[a,b]of[[0,-1],[1,0],[0,1],[-1,0]])cell(q,X+a,Y+b,1,1,m);cell(q,X,Y,1,1,'#fff6c4')}
  // leaves hanging from above, mostly in the corners
  const top=wide?4:7;for(let i=0;i<w/5+2;i++){const e=Math.abs(i*5/w-.5)*2;clump(q,i*5,-3+e*e*top,Math.round(4+e*3),G.near)}
  frond(q,-1,top*.8,1,wide?14:24,G.near);frond(q,w,top*.8,-1,wide?16:28,G.near);
  for(const[f,l]of[[.3,.05],[.71,.07],[.94,.16]]){const X=Math.round(w*f),n=Math.round(h*l)+6;for(let y=0;y<n;y++){cell(q,X+(y>>2&1),y,1,1,'#227043');if(y%4===1)cell(q,X+(y&4?-1:2),y,1,2,'#5fb84a')}}
  c.imageSmoothingEnabled=false;c.drawImage(v,0,0,w*PX,h*PX)}

/* ---- the parrot, on a grid where the body is 15 cells wide ---- */
function parrot(col,{open,flags,fly,frame}){
  const m=new Map(),put=(x,y,k)=>m.set(x+','+y,k),W='#ffffff',D='#20143a';
  const lite=mix(col,W,.5),base=col,shade=mix(col,D,.22),deep=mix(col,D,.42),pale=mix(col,W,.32),cream='#fff8e2';
  // a wing is five feathers with an outline of its own, so it stands out from the body
  const wing=(ox,oy,ang,len,dir,tones)=>{const w=new Map(),add=(x,y,k)=>w.set(x+','+y,k);
    for(let f=4;f>=0;f--){const a=ang+dir*f*.27,L=len*(1-f*.12);for(let i=0;i<=L;i+=.5){const x=Math.round(ox+Math.cos(a)*i),y=Math.round(oy+Math.sin(a)*i),k=i>L-3?tones[2]:i>L*.5?tones[1]:tones[0];add(x,y,k);add(x+1,y,k);add(x,y+1,k);if(i>L*.3&&i<L-1){add(x+1,y+1,k)}}}
    for(const k of w.keys()){const[x,y]=k.split(',').map(Number);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(!w.has((x+a)+','+(y+b)))put(x+a,y+b,OUT)}
    for(const[k,v]of w)m.set(k,v)};
  const A=[-1.95,-.75,.75,-.2][frame||0],back=[-2.35,-2.75,2.5,-2.95][frame||0];
  if(fly)wing(-1,-3,back,11,frame===2?-1:1,[deep,deep,shade]);
  else for(const x of[-2,2]){put(x,8,'#c8763a');put(x,9,'#c8763a');put(x-1,9,'#e59a52');put(x+1,9,'#c8763a')}
  // the tail feather is the stem
  for(let y=-23;y<=2;y++)for(let x=5;x<=7;x++){if(y===-23&&x!==6)continue;put(x,y,y<-20?(x===7?base:lite):x===5?pale:x===6?base:shade)}
  for(let y=-18;y<-7;y+=4)put(7,y,deep);
  const F=[[8,9],[8,10],[8,12],[9,13],[10,14],[11,14],[12,14],[13,14],[13,14],[13,13]];
  for(let k=0;k<flags;k++)F.forEach(([a,b],j)=>{for(let x=a;x<=b;x++)put(x,-22+k*7+j,x===b?shade:x===a?pale:base)});
  // crest
  [[-4,-8],[-3,-8],[-2,-8],[-1,-8],[0,-8],[1,-8],[-3,-9],[-2,-9],[-1,-9],[0,-9],[2,-9],[-2,-10],[-1,-10],[1,-10],[2,-10],[-1,-11],[0,-11],[0,-12]].forEach(([x,y])=>put(x,y,y<-9?lite:y<-8?pale:base));
  for(let y=-7;y<=7;y++)for(let x=-7;x<=7;x++){const d=x*x+y*y;if(d>54)continue;const v=-x*.45-y;let k=v>5.6?lite:v<-5?shade:base;if(v<-6.6)k=deep;put(x,y,k)}
  const by=open?1:2,br=open?25:19;for(let y=-5;y<=7;y++)for(let x=-6;x<=6;x++){const d=(x-.5)**2*(open?1:.95)+(y-by)**2;if(d<=br)put(x,y,open?cream:pale)}
  for(let y=-8;y<=-4;y++)put(4,y,y<-5?OUT:deep);
  // face, eye and the hooked beak
  for(let y=-6;y<=-3;y++)for(let x=-6;x<=-2;x++)if(!((x===-6)&&(y===-6||y===-5)||(x===-2&&(y===-6||y===-3))))put(x,y,'#fffdf2');
  put(-4,-5,OUT);put(-3,-5,OUT);put(-4,-4,OUT);put(-3,-4,OUT);put(-4,-5,W);
  const O='#f79a2c',Y='#ffd257',B='#b85c1e';
  [[-7,-3,Y],[-8,-3,Y],[-9,-2,Y],[-7,-2,O],[-8,-2,Y],[-6,-2,O],[-6,-1,O],[-7,-1,O],[-8,-1,O],[-9,-1,O],[-10,-1,O],[-10,0,O],[-9,0,B],[-10,1,B],[-7,0,B],[-6,0,B]].forEach(a=>put(...a));
  if(fly)wing(2,-1,A,15,1,[shade,base,lite]);
  else{const rows=[[6,7],[5,7],[5,7],[5,6],[5,6],[4,5]];rows.forEach(([a,b],j)=>{for(let x=a;x<=b;x++)put(x,j,j===1?'#fff0b0':x===a?shade:deep)})}
  const o=[];for(const k of m.keys()){const[x,y]=k.split(',').map(Number);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]])if(!m.has((x+a)+','+(y+b)))o.push([x+a,y+b])}
  for(const[x,y]of o)put(x,y,OUT);return m}
function bird(c,R,col,o){const t=c.getTransform(),s=Math.max(1,Math.round(R/7*t.a)),x0=Math.round(t.e-s/2),y0=Math.round(t.f-s/2);c.save();c.setTransform(1,0,0,1,0,0);
  for(const[k,v]of parrot(col,o)){const[x,y]=k.split(',');c.fillStyle=v;c.fillRect(x0+x*s,y0+y*s,s,s)}c.restore()}

/* a rope of vine: dark, with a light twist and a leaf here and there */
function wire(c,p,i){
  const n=p.length,end=p[n-1][0],at=x=>n===2?p[0][1]:p[Math.min(n-1,Math.max(0,Math.round(x/12)))][1],Y=x=>Math.round(at(x));
  c.fillStyle='#174034';if(n===2)c.fillRect(0,Y(0)-1,end,3);else for(let x=0;x<end;x+=12)c.fillRect(x-6,Y(x)-1,12,3);
  c.fillStyle='#4f9d45';for(let x=3;x<end;x+=12)c.fillRect(x,Y(x)-1,6,1);
  for(let x=70+i*37;x<end;x+=210){const y=Y(x),s=i&1?-1:1;c.fillStyle='#174034';c.fillRect(x,y+(s>0?2:-6),6,5);c.fillStyle='#6cc04e';c.fillRect(x+1,y+(s>0?2:-5),4,3)}}
/* the waterfall runs and a few fireflies go around */
function live(c,g){
  const{h,fx,fy,fw}=place(g.W,g.ky),end=h-Math.round(Math.min(46,g.ky*.14)/PX)-1,L=end-fy;
  c.fillStyle='#ffffff';for(let i=0;i<14;i++){const x=fx-fw/2+2+Math.floor(rnd(i)*(fw-4)),y=Math.floor((rnd(i+40)*L+g.now*(26+rnd(i+9)*16))%L),l=Math.min(3+(i%4),L-y);if(l>0)c.fillRect(Math.round(x)*PX,(fy+y)*PX,PX,l*PX)}
  c.fillStyle='#e9fffb';for(let i=0;i<6;i++){const b=Math.floor(g.now*6+i*2)%4;c.fillRect((Math.round(fx-fw/2)+i*3)*PX,(end-b)*PX,PX*2,PX)}
  for(let i=0;i<6;i++){if(Math.sin(g.now*2.2+i*2)<-.3)continue;const x=Math.round((rnd(i+60)*g.W+Math.sin(g.now*.6+i)*26)/PX)*PX,y=Math.round((g.ky*(.72+.24*rnd(i+70))+Math.sin(g.now*.9+i*2)*12)/PX)*PX;c.fillStyle='#fff7a8';c.fillRect(x-PX,y,PX*3,PX);c.fillRect(x,y-PX,PX,PX*3);c.fillStyle='#fff';c.fillRect(x,y,PX,PX)}}
/* coins and stars jump out of the bird */
function hit(c,g,f,a,x,y,R,col){
  const s=Math.max(2,Math.round(R/6)),sq=(X,Y,w,h,k)=>{c.fillStyle=k;c.fillRect((Math.round((x+X)/s)-(w>>1))*s,(Math.round((y+Y)/s)-(h>>1))*s,w*s,h*s)};
  c.globalAlpha=a<.7?1:(1-a)/.3;
  if(a<.4){const d=R*(1+a*5);for(let i=0;i<12;i++){const t=i*.5236;sq(Math.cos(t)*d,Math.sin(t)*d,a<.2?3:2,a<.2?3:2,i&1?'#ffffff':col)}}
  for(let i=0;i<4;i++){const X=(i-1.5)*R*(1+a*2.4),Y=-R*(6+i%2*3)*a+R*9*a*a-R,w=[5,3,1,3][Math.floor(g.now*14+i)%4];sq(X,Y,w+2,7,OUT);sq(X,Y,w,5,'#ffc933');if(w>1)sq(X,Y,1,3,'#fff3b0')}
  for(let i=0;i<5;i++){const t=i*1.2566-.9,d=R*(1.4+3.4*a),X=Math.cos(t)*d,Y=Math.sin(t)*d,k=a<.55?5:3;sq(X,Y,k,1,'#fff');sq(X,Y,1,k,'#fff');if(k>3)sq(X,Y,3,3,col);sq(X,Y,1,1,'#fff')}}

(globalThis.SKINS??={}).pixel={id:'pixel',name:"תוכים בג'ונגל",ink:'#174034',halo:'#fffbd0',tag:'#12352b',sheet:'#c9efd6',gap:3.4,smooth:false,
  keys:{gap:'#1b2233',white:'#fffbea',edge:'#b9b58f',black:'#1f4a3d'},label:{x:.07,y:.3,s:.78},paint:jungle,live,wire,bird,hit};
}
