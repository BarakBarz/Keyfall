# python3 art.py -> art/*.webp and art/art.js, from the pictures in flow/ (made in Google Flow)
import json,os
import numpy as np
from PIL import Image,ImageFilter
C=16 # the captured pictures have rounded corners: cut the edge off
load=lambda n:Image.open(f'flow/{n}.png').convert('RGB')
def cut(n):
    i=load(n);return i.crop((C,C,i.width-C,i.height-C))
os.makedirs('art',exist_ok=True)
def save(i,n,q=82):i.save(f'art/{n}.webp',quality=q,method=6,icc_profile=None,exif=b'');print(n,i.size,os.path.getsize(f'art/{n}.webp')//1024,'KB')
dark,lit=cut('island-dark'),cut('island-lit')
save(dark,'island');save(cut('meadow'),'meadow');save(cut('clouds'),'clouds')
# the part of the sky that is stretched on a tall screen: tiny, so it comes out smooth
for n,i,r in(('meadow-sky',cut('meadow'),190),('clouds-sky',cut('clouds'),190),('island-sky',dark,14)):save(i.crop((0,0,i.width,r)).resize((40,16 if r>20 else 2),Image.BOX),n,95)
# --- the light: what is brighter in the lit picture, with soft edges
a,b=(np.asarray(x.filter(ImageFilter.GaussianBlur(.8)),float) for x in(dark,lit))
d=np.clip((b-a),0,None).max(axis=2);warm=d*(b[...,0]>=b[...,2]*.75)
soft=np.asarray(Image.fromarray(np.uint8(np.clip(d*3.2-22,0,255))).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.6)),float)
glow=np.dstack([np.asarray(lit),np.uint8(np.clip(soft*1.25,0,255))]);save(Image.fromarray(glow),'glow',80)
# --- one light for each bright spot
def spots(m):
    H,W=m.shape;seen=np.zeros(m.shape,bool);out=[]
    for y,x in zip(*np.nonzero(m)):
        if seen[y,x]:continue
        st=[(y,x)];seen[y,x]=True;ys=[];xs=[]
        while st:
            p,q=st.pop();ys.append(p);xs.append(q)
            for u in(-1,0,1):
                for v in(-1,0,1):
                    e,f=p+u,q+v
                    if 0<=e<H and 0<=f<W and m[e,f] and not seen[e,f]:seen[e,f]=True;st.append((e,f))
        out.append((min(xs),min(ys),max(xs)+1,max(ys)+1,len(xs)))
    return out
S=[s for s in spots(d>34) if s[4]>=4]
grow=lambda s,k:[int(max(0,s[0]-k)),int(max(0,s[1]-k)),int(min(dark.width,s[2]+k)),int(min(dark.height,s[3]+k))]
HZ=505-C
sky=[s for s in S if s[3]<HZ-170 or(s[3]<HZ-30 and(s[0]<330 or s[2]>1010))]
house=[s for s in S if s not in sky and s[1]<HZ+110 and 380<(s[0]+s[2])/2<1000]
water=[s for s in S if s not in sky and s not in house]
big=max(S,key=lambda s:(s[2]-s[0])*(s[1]<HZ-150)) # the lighthouse with its beam
beam=[big[0],big[1],big[2],big[3]]
print('spots',len(S),'sky',len(sky),'house',len(house),'water',len(water),'beam',beam)
inside=lambda s,b:s[0]<b[2] and s[2]>b[0] and s[1]<b[3] and s[3]>b[1]
L=[]
def join(list_,gap):
    g=[]
    for s in list_:
        s=list(s[:4]);hit=[o for o in g if s[0]-gap<o[2] and s[2]+gap>o[0] and s[1]-gap<o[3] and s[3]+gap>o[1]]
        for o in hit:g.remove(o);s=[min(s[0],o[0]),min(s[1],o[1]),max(s[2],o[2]),max(s[3],o[3])]
        g.append(s)
    return g
weak=[]
for s in join([s for s in house if s[4]>=10],1):
    cut_=slice(s[1],s[3]),slice(s[0],s[2])
    if (b[cut_].max(axis=2).max()<190 or warm[cut_].max()<62):weak.append(s);continue
    L.append({'x':(s[0]+s[2])//2,'y':(s[1]+s[3])//2,'b':[grow(s,7)],'k':'w'})
mid=dark.width/2;L.sort(key=lambda l:abs(l['x']-mid)*.6+abs(l['y']-460)*.8)
bx=(beam[0]+beam[2])//2
L.insert(int(len(L)*.7),{'x':832-C,'y':262-C,'b':[grow(beam,12)],'k':'l'})
for s in water+weak:
    if L:min(L,key=lambda l:abs(l['x']-(s[0]+s[2])/2))['b'].append(grow(s,6))
star=sorted([s for s in sky if not inside(s,beam)],key=lambda s:-s[4]);cells={}
for s in star:cells.setdefault((s[0]//110,s[1]//90),[]).append(s)
for c in sorted(cells.values(),key=lambda c:-c[0][4]):L.append({'x':(c[0][0]+c[0][2])//2,'y':(c[0][1]+c[0][3])//2,'b':[grow(s,3) for s in c],'k':'s'})
print('weak',len(weak),'lights',len(L),'windows',sum(l['k']=='w' for l in L),'stars',sum(l['k']=='s' for l in L))
# --- the sprites: green out, then every colour
COL=['#ff7f78','#ffa24f','#f6cb35','#62d884','#6db0ff','#ba9bff','#ff8ec8']
rgb=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
def key(n):
    p=np.asarray(load(n),float);ex=p[...,1]-np.maximum(p[...,0],p[...,2]);al=np.clip(1.12-ex/150,0,1);al[ex>120]=0
    q=p.copy();q[...,1]=np.minimum(p[...,1],np.maximum(p[...,0],p[...,2])+6);al[:C]=al[-C:]=0;al[:,:C]=al[:,-C:]=0;return q,al
def tint(q,t):
    r,g,bl=q[...,0],q[...,1],q[...,2];blue=np.clip((bl-r-18)/50,0,1)[...,None]
    lum=(.3*r+.55*g+.15*bl)[...,None];ref=REF;v=lum/ref
    new=np.where(v<1,t*(.16+.84*np.clip(v,0,1)**1.05),t+(255-t)*np.clip((v-1)*.62,0,1));return q*(1-blue)+new*blue
def sheet(n,cells,scale,ref):
    global REF;REF=ref;q,al=key(n);h=max(c[3]-c[1] for c in cells);w=max(c[2]-c[0] for c in cells);cw,ch=round(w*scale),round(h*scale)
    A=Image.new('RGBA',(cw*len(cells),ch*len(COL)))
    for j,t in enumerate(COL):
        im=Image.fromarray(np.dstack([np.uint8(np.clip(tint(q,rgb(t)),0,255)),np.uint8(al*255)]))
        for i,c in enumerate(cells):
            p=im.crop((c[0],c[1],c[0]+w,c[1]+h));pm=np.array(p,float);pm[:,c[2]-c[0]:]=0
            if len(c)>4:x0,y0,x1,y1=c[4];pm[y0:y1,x0:x1]=0
            pm[...,:3]*=pm[...,3:]/255
            p=Image.fromarray(np.uint8(pm)).resize((cw,ch),Image.LANCZOS);z=np.asarray(p,float);z[...,:3]=np.clip(z[...,:3]/np.maximum(z[...,3:]/255,.004),0,255);A.paste(Image.fromarray(np.uint8(z)),(i*cw,j*ch))
    save(A,n.split('-')[0],88);return{'w':w,'h':h,'s':scale}
# cells: left, top, right, bottom in the sheet. The head is at (hx,hy) from the corner, rx its half width.
notes=sheet('notes-sheet',[[88,180,310,612],[398,180,716,612],[767,180,989,612],[1072,180,1320,612]],.42,114);notes['p']=[[199-88,522-180],[508-398,522-180],[877-767,522-180],[1196-1072,522-180]];notes['r']=100
birds=sheet('birds-sheet',[[70,140,332,650],[385,140,731,650,(333,300,353,510)],[720,140,978,650,(0,0,14,260)],[1034,140,1340,650]],.42,116);birds['p']=[[213-70,503-140],[528-385,503-140],[860-720,503-140],[1176-1034,480-140]];birds['r']=108
open('art/art.js','w').write('// made by art.py\nconst ART='+json.dumps({'W':dark.width,'H':dark.height,'lights':L,'notes':notes,'birds':birds},separators=(',',':'),default=int)+';\n')
