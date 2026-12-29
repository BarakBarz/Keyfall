// The five lines with birds on them, without a style. A style ("skin") is one file: origami.js, neon.js, flamingo.js, pixel.js.
// It uses engine.js and the small helpers of looks.js from ../play.
// A skin: { id, name, ink, halo, tag, keys:{gap,white,edge,black}, gap,            colours and spacing
//   paint(c,W,H,hill)             the still background, painted once per size
//   live(c,g)                     optional: a few moving things behind the lines, cheap
//   wire(c,pts,i,g)               optional: one of the five lines. pts is 2 points at rest, many while it swings
//   bird(c,R,col,{open,flags,fly,frame})  one bird. Body centre at 0,0, body half width R, stem on the right side up to about -3.3R
//   label:{x,y,s,col}             where the note's name sits on the body, in R
//   hit(c,g,f,a,x,y,R,col)        what happens on a right note, a goes 0..1
//   smooth:false                  optional: no smoothing when copying (pixels) }
const stamps=new Map();
/* a bird is drawn once for each size, colour and kind, and then only copied */
function stamp(skin,g,R,col,o){
  const q=g.dpr||1,r=Math.round(R*2)/2,key=[skin.id,q,r,col,o.open,o.flags,o.fly?1:0,o.frame||0].join();let s=stamps.get(key);
  if(!s){if(stamps.size>400)stamps.clear();const w=Math.ceil(r*7),h=Math.ceil(r*8.4),v=document.createElement('canvas');v.width=Math.ceil(w*q);v.height=Math.ceil(h*q);const c=v.getContext('2d');c.scale(q,q);c.translate(r*3.2,r*5.4);skin.bird(c,r,col,o);s={v,w,h,x:r*3.2,y:r*5.4};stamps.set(key,s)}
  return s}
function sharpIn(c,x,y,r,ink,al){const a=r*.5,b=r*.8;for(const q of[-.22,.22])line(c,[[x+q*r,y-b+q*r*-.4],[x+q*r,y+b+q*r*-.4]],ink,Math.max(1.6,r*.12),al);for(const q of[-.3,.3])line(c,[[x-a,y+q*r+r*.13],[x+a,y+q*r-r*.13]],ink,Math.max(2.2,r*.2),al)}
function putBird(c,g,skin,n,x,y,r,col,al=1,fly=false){
  const[open,,flags,dotted]=shape(n.d,g.beat),R=r*1.28,s=stamp(skin,g,R,col,{open:!!open,flags,fly,frame:fly?Math.floor(g.now*14)%4:0}),L=skin.label;
  c.globalAlpha=al;c.drawImage(s.v,x-s.x,y-s.y,s.w,s.h);c.globalAlpha=1;
  if(dotted)dot(c,x+R*1.45,y,R*.2,skin.ink,al);
  if(r>=9&&!fly)text(c,nm(n.m).replace('#',''),x+R*L.x,y+R*L.y,R*L.s,L.col||DARK,al);
  if(isB(n.m))sharpIn(c,x-R*1.95,y,R*.85,skin.ink,al)}
function clefsIn(c,g,ink){
  const Y=i=>g.y0-(i-g.y0i)*g.dy,u=g.dy*2,at=(x0,l,p)=>p.map(([x,y])=>[x0+x*u,Y(l)-y*u]),x=u*1.3+4;
  curve(c,at(x,39,[[.3,-.5],[-.35,-.35],[-.42,.25],[.15,.62],[.85,.3],[.9,-.45],[.25,-1],[-.65,-.8],[-1.1,0],[-.85,1],[-.2,1.8],[.4,2.6],[.6,3.5],[.35,4.25],[.02,3.9],[-.12,3],[.05,1.6],[.3,-.4],[.48,-1.7],[.35,-2.45],[-.15,-2.65],[-.5,-2.35]]),u*.2,ink);dot(c,x-.42*u,Y(39)+2.2*u,u*.24,ink);
  if(g.lo<34){curve(c,at(x,31,[[-.7,0],[-.55,.6],[.05,.85],[.6,.45],[.65,-.3],[.2,-1.2],[-.7,-2]]),u*.2,ink);dot(c,x-.6*u,Y(31),u*.24,ink);for(const q of[-.45,.45])dot(c,x+1.05*u,Y(31)+q*u,u*.13,ink)}}
const birdPath=skin=>({
  size(g,W,H){g.kh=clamp(H*.27,84,190);g.ky=H-g.kh;const n=keyWindow(g,W,38);g.keys=keysAt(g,W,n,g.ky,g.kh);
    const lo=Math.min(35,g.lo)-1,hi=Math.max(46,g.hi+1),top=34,hill=Math.min(46,g.ky*.14);g.dy=Math.min(17,(g.ky-top-hill-14)/(hi-lo));g.y0=(g.ky-hill-14+top+(hi-lo)*g.dy)/2;g.y0i=lo;
    g.r=clamp(g.dy*1.15,8,17);g.px=Math.max(W*.2,g.dy*5+g.r+10);g.sp=clamp(g.r*skin.gap/g.minGap,(W-g.px)/3.2,(W-g.px)/1.4);g.r=clamp(g.minGap*g.sp/(skin.gap-.5),8,g.r);
    const id=skin.id+W+'x'+H+g.dpr+lo+hi;if(g.sid!==id){g.sid=id;g.pic=still(g,W,g.ky,c=>{skin.paint(c,W,g.ky,hill);clefsIn(c,g,skin.ink)})}},
  draw(c,g){
    c.imageSmoothingEnabled=skin.smooth!==false;c.drawImage(g.pic,0,0,g.W,g.ky);if(skin.live){c.save();skin.live(c,g);c.restore()}
    const Y=i=>g.y0-(i-g.y0i)*g.dy,r=g.r,ink=skin.ink,first=new Set(wanted(g)),hits=g.fx.filter(f=>f.k==='hit'),wire=skin.wire||((c,p)=>line(c,p,ink,2));
    const last=hits[hits.length-1],amp=last?Math.max(0,1-(g.now-last.at)/.7)*4:0;
    staff(g).forEach((l,i)=>{if(amp<.2){wire(c,[[0,Y(l)],[g.W,Y(l)]],i,g);return}const near=amp*Math.max(0,1-Math.abs(l-wi(last.m))/5),pts=[];for(let x=0;x<=g.W+12;x+=12)pts.push([x,Y(l)+near*Math.exp(-(((x-g.px)/90)**2))*Math.sin(g.now*50+x*.05)]);wire(c,pts,i,g)});
    box(c,g.px-r*1.5,Y(47),r*3,Y(g.lo<34?23:35)-Y(47),r*1.5,skin.halo,.24+.1*Math.sin(g.now*6));
    for(let i=g.notes.length-1;i>=0;i--){const n=g.notes[i];if(n.h>0)continue;const x=g.px+(n.t-g.pos)*g.sp;if(x>g.W+r*3||x<-r*3)continue;const s=wi(n.m),y=Y(s),col=n.h<0?'#a9b4bd':COL[n.m%12];
      for(let l=35;l>=s&&(g.lo>=34||s===35);l-=2)line(c,[[x-r*1.8,Y(l)],[x+r*1.8,Y(l)]],ink,2);for(let l=47;l<=s;l+=2)line(c,[[x-r*1.8,Y(l)],[x+r*1.8,Y(l)]],ink,2);
      const len=Math.min(n.d*g.sp-r,g.W);if(n.d>g.beat*1.3&&len>r*1.6)line(c,[[x+r*1.4,y],[x+len,y]],col,r*.5,.45);
      if(first.has(n))dot(c,x,y,r*1.85+Math.sin(g.now*7)*1.5,skin.halo,.75);
      putBird(c,g,skin,n,x,y,r,col);
      if(r<9&&(first.has(n)||g.minGap*g.sp>24))text(c,nm(n.m).replace('#',''),x,y+r*1.6+10,13,skin.tag||ink)}
    for(const f of hits){const a=(g.now-f.at)/.9;if(a>1)continue;const y=Y(wi(f.m)),col=COL[f.m%12];c.save();skin.hit(c,g,f,a,g.px,y,r*1.28,col);c.restore();c.globalAlpha=1;
      putBird(c,g,skin,f.n,g.px+a*a*g.W*.22,y-a*(50+a*60),r*(1+.15*Math.sin(a*3.1)),col,1-a*a,true)}
    if(g.over)[37,39,41,43,45,43,41].forEach((l,i)=>putBird(c,g,skin,{m:[60,62,64,65,67,69,71][i],d:g.beat*[1,.5,2,1,.5,1,2][i]},g.px+(g.W-g.px)*(i+.5)/7,Y(l)-Math.abs(Math.sin(g.now*4+i*.6))*12,Math.min(r,(g.W-g.px)/24),COL[[0,2,4,5,7,9,11][i]]));
    c.imageSmoothingEnabled=true;offscreen(c,g,g.ky-18,ink);keyboard(c,g,skin.keys);count(c,g,g.px+(g.W-g.px)/2,g.ky*.45,skin.tag||ink)}});
