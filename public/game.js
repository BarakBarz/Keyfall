function showErr(t){let b=document.getElementById('err');if(!b){b=document.createElement('div');b.id='err';b.dir='auto';b.style.cssText='position:fixed;left:8px;right:8px;bottom:8px;z-index:30;background:#7a1f1f;color:#fff;padding:10px 12px;border-radius:12px;font-size:13px;white-space:pre-wrap';document.body.append(b)}b.textContent=t}
addEventListener('error',e=>showErr('שגיאה: '+e.message+' (שורה '+(e.lineno||'?')+')'));
addEventListener('unhandledrejection',e=>{const m=String(e.reason&&e.reason.message||e.reason);if(!/NotAllowed|NotFound|Permission|AbortError/i.test(m))showErr('שגיאה: '+m)});
const $=s=>document.querySelector(s),cv=$('#cv'),cx=cv.getContext('2d');
const NAMES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'],isB=m=>[1,3,6,8,10].includes(m%12);
let notes=[],lo=48,hi=83,pos=0,total=0,playing=false,speed=1,mode='learn',kbBase=60,last=0,lastHud='';
let pressed=new Set(),score,fb=null,W,H,kh,hitY,kx={},C={},ac,voices={};
function theme(){const s=getComputedStyle(document.documentElement);for(const k of['bg','lane','ink','dim','L','R','ok','bad','white','black'])C[k]=s.getPropertyValue('--'+k).trim()}
matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);

/* sound */
function on(m,dur){ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume();
 const t=ac.currentTime,f=440*2**((m-69)/12),g=ac.createGain(),a=ac.createOscillator(),b=ac.createOscillator(),gb=ac.createGain();
 a.type='triangle';a.frequency.value=f;b.type='sine';b.frequency.value=f*2;gb.gain.value=.3;
 a.connect(g);b.connect(gb);gb.connect(g);g.connect(ac.destination);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.3,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+3);
 a.start(t);b.start(t);
 const v={off(){const n=ac.currentTime;g.gain.cancelScheduledValues(n);g.gain.setValueAtTime(g.gain.value,n);g.gain.setTargetAtTime(0,n,.08);a.stop(n+.6);b.stop(n+.6)}};
 if(dur)setTimeout(v.off,dur*1000);return v}

/* MIDI file parser */
function parseMidi(buf){
 const d=new DataView(buf);let p=0;
 const u32=()=>{const v=d.getUint32(p);p+=4;return v},u16=()=>{const v=d.getUint16(p);p+=2;return v};
 const str=()=>{let s='';for(let i=0;i<4;i++)s+=String.fromCharCode(d.getUint8(p++));return s};
 const vlq=()=>{let v=0,b;do{b=d.getUint8(p++);v=v<<7|b&127}while(b&128);return v};
 if(str()!=='MThd')throw Error('This is not a MIDI file.');u32();u16();const nt=u16(),div=u16();
 if(div&0x8000)throw Error('This MIDI file uses timecode timing. Not supported yet.');
 const ev=[],tempos=[[0,500000]];
 for(let t=0;t<nt;t++){
  if(str()!=='MTrk')break;const len=u32(),end=p+len;let tick=0,run=0;const o={};
  while(p<end){
   tick+=vlq();let s=d.getUint8(p);if(s&128){p++;if(s<0xf0)run=s}else s=run;
   if(s===0xff){const ty=d.getUint8(p++),l=vlq();if(ty===0x51)tempos.push([tick,d.getUint8(p)<<16|d.getUint8(p+1)<<8|d.getUint8(p+2)]);p+=l}
   else if(s===0xf0||s===0xf7){p+=vlq()}
   else{const c=s&0xf0,a=d.getUint8(p++),v=(c===0xc0||c===0xd0)?0:d.getUint8(p++),k=(s&15)*128+a;
    if((s&15)===9)continue;
    if(c===0x90&&v>0){if(o[k]===undefined)o[k]=tick}
    else if(c===0x80||c===0x90){if(o[k]!==undefined){ev.push([o[k],tick,a,t]);delete o[k]}}}
  }
  p=end;
 }
 tempos.sort((a,b)=>a[0]-b[0]);
 const secs=tk=>{let s=0,lt=0,tp=500000;for(const[t,v]of tempos){if(t>=tk)break;s+=(t-lt)*tp/div/1e6;lt=t;tp=v}return s+(tk-lt)*tp/div/1e6};
 const tr={};for(const e of ev)(tr[e[3]]=tr[e[3]]||[]).push(e[2]);
 const ks=Object.keys(tr);let rt=null;
 if(ks.length>=2){const av=k=>tr[k].reduce((x,y)=>x+y,0)/tr[k].length;ks.sort((x,y)=>av(x)-av(y));rt=new Set(ks.slice(Math.ceil(ks.length/2)))}
 return ev.map(([a,b,m,t])=>{const n=mk(m,secs(a),Math.max(.08,secs(b)-secs(a)));if(rt)n.r=rt.has(String(t));return n});
}
const mk=(m,t,d)=>({m,t,d,h:0,s:0,r:m>=60});

/* song loading */
function load(ns,name){
 if(!ns.length){alert('No notes found in that file.');return}
 notes=ns.sort((a,b)=>a.t-b.t);let a=999,b=0;total=0;
 for(const n of notes){if(n.m<a)a=n.m;if(n.m>b)b=n.m;if(n.t+n.d>total)total=n.t+n.d}
 lo=isB(a)?a-1:a;hi=isB(b)?b+1:b;
 for(let i=0;i<20&&hi-lo<17;i++){if(i%2===0){hi++;if(isB(hi))hi++}else{lo--;if(isB(lo))lo--}}
 kbBase=Math.floor((a+b)/24)*12;
 $('#song').textContent=name+' ('+notes.length+' notes).';
 $('#hint').textContent='Computer keys: A S D F G H J K L play white keys from '+NAMES[0]+(kbBase/12-1)+'. W E T Y U O P play black keys. [ and ] move octave.';
 layout();restart(false);
}
function demo(){
 const bt=.6,r1=[[64,1],[64,1],[65,1],[67,1],[67,1],[65,1],[64,1],[62,1],[60,1],[60,1],[62,1],[64,1],[64,1.5],[62,.5],[62,2]],
 r2=[[64,1],[64,1],[65,1],[67,1],[67,1],[65,1],[64,1],[62,1],[60,1],[60,1],[62,1],[64,1],[62,1.5],[60,.5],[60,2]],ns=[];let t=0;
 [...r1,...r2].forEach(([m,b])=>{ns.push(mk(m,t*bt,b*bt*.95));t+=b});
 [48,43,48,43,48,43,48,48].forEach((m,i)=>ns.push(mk(m,i*4*bt,3.6*bt)));
 load(ns,'Ode to Joy (demo)');
}
function restart(go=true){
 for(const n of notes){n.h=0;n.s=0}
 score={hit:0,miss:0,wrong:0,combo:0,best:0};pos=-2;$('#res').style.display='none';
 playing=go&&notes.length>0;$('#go').textContent=playing?'Pause':'Start';
}
function finish(){
 playing=false;$('#go').textContent='Start';
 const tot=score.hit+score.miss+score.wrong,acc=tot?score.hit/tot:0,st=acc>=.95?3:acc>=.8?2:1;
 const r=$('#res');r.innerHTML='Song done<br>'+'\u2605'.repeat(st)+'\u2606'.repeat(3-st)+'<br>Accuracy '+Math.round(acc*100)+'%<br>Best combo '+score.best+'<br><small>Tap to close</small>';r.style.display='flex';
}

/* hitting notes */
function flash(t,c){fb={t,c,at:performance.now()}}
let lagNow=0;
function press(m,q){
 if(pressed.has(m))return;pressed.add(m);if(!q)voices[m]=on(m);const P=pos-lagNow*speed;lastAct=performance.now();
 let best=null;
 for(const n of notes){if(n.m!==m||n.h)continue;const d=n.t-P;
  if(mode==='learn'?d<=(q?.3:.25)*Math.max(1,speed):Math.abs(d)<=(q?.45:.25)*Math.max(1,speed)){if(!best||Math.abs(d)<Math.abs(best.t-P))best=n}}
 if(!best){if(!q&&!notes.some(n=>!n.h&&n.m===m)){score.wrong++;score.combo=0;flash('נסה שוב','dim')}return}
 const d=Math.abs(best.t-P);best.h=1;navigator.vibrate&&navigator.vibrate(12);score.hit++;score.combo++;score.best=Math.max(score.best,score.combo);
 flash(mode==='learn'||d<.08?'מעולה!':'יפה!','ok');
}
function release(m){pressed.delete(m);voices[m]&&voices[m].off();delete voices[m]}

/* layout and drawing */
function layout(){
 const dpr=devicePixelRatio||1;W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0);
 kh=Math.min(200,H*.3);hitY=H-kh;kx={};
 const ws=[];for(let m=lo;m<=hi;m++)if(!isB(m))ws.push(m);
 const ww=W/ws.length;ws.forEach((m,i)=>kx[m]={x:i*ww,w:ww,b:false});
 for(let m=lo;m<=hi;m++)if(isB(m)&&kx[m-1])kx[m]={x:kx[m-1].x+ww*.61,w:ww*.78,b:true};
}
function rr(x,y,w,h,c,al){cx.globalAlpha=al;cx.fillStyle=c;cx.beginPath();cx.roundRect?cx.roundRect(x,y,w,h,Math.min(12,w/2)):cx.rect(x,y,w,h);cx.fill();cx.globalAlpha=1}
function draw(){
 cx.fillStyle=C.bg;cx.fillRect(0,0,W,H);
 for(const m in kx){const k=kx[m];if(k.b){cx.fillStyle=C.lane;cx.fillRect(k.x,0,k.w,hitY)}else if(m%12==0){cx.globalAlpha=.3;cx.fillStyle=C.dim;cx.fillRect(k.x,0,1,hitY);cx.globalAlpha=1}}
 const pxs=hitY/3.2,want={};
 for(const n of notes){
  if(!n.h&&n.t<=pos+.4&&n.t+n.d>=pos-.1)want[n.m]=n.r?'R':'L';
  const k=kx[n.m];if(!k)continue;
  const yb=hitY-(n.t-pos)*pxs,yt=yb-n.d*pxs;if(yt>hitY||yb<0)continue;
  const top=Math.max(0,yt),bot=Math.min(hitY,yb)-1,h=Math.max(18,bot-top);if(bot<0)continue;
  const x=k.x+(k.b?1:2),w=k.w-(k.b?2:4);
  rr(x,bot-h,w,h,n.h<0?C.dim:n.h>0?C.ok:NC[n.m%12],n.h?.3:1);
  if($('#lbl').checked&&h>20&&w>14){cx.fillStyle='#fff';cx.font='700 14px system-ui';cx.textAlign='center';cx.fillText(nm(n.m),x+w/2,bot-h/2+5)}
 }
 for(const m in want){const k=kx[m];if(!k)continue;cx.globalAlpha=.16;cx.fillStyle=NC[m%12];cx.fillRect(k.x,0,k.w,hitY);cx.globalAlpha=1;const bx=k.x+k.w/2,by=hitY-6+Math.sin(performance.now()/130)*4;cx.beginPath();cx.moveTo(bx-10,by-18);cx.lineTo(bx+10,by-18);cx.lineTo(bx,by);cx.fill()}
cx.strokeStyle=C.dim;cx.lineWidth=2;cx.beginPath();cx.moveTo(0,hitY);cx.lineTo(W,hitY);cx.stroke();
 const lbl=$('#lbl').checked;cx.textAlign='center';
 for(const m in kx){const k=kx[m];if(k.b)continue;
  cx.fillStyle=pressed.has(+m)?C.ok:C.white;cx.fillRect(k.x,hitY,k.w-1,kh);cx.fillStyle=NC[m%12];cx.fillRect(k.x,hitY,k.w-1,7);
  if(want[m]){cx.globalAlpha=.7;cx.fillStyle=NC[m%12];cx.fillRect(k.x,hitY,k.w-1,kh);cx.globalAlpha=1}
  if(lbl||m%12==0){cx.fillStyle='#333';cx.font='700 13px system-ui';cx.fillText(nm(m),k.x+k.w/2,H-10)}
  {const o=Math.floor(m/12)-Math.floor(lo/12)+1;cx.fillStyle='#333';for(let i=0;i<o;i++){cx.beginPath();cx.arc(k.x+k.w/2+(i-(o-1)/2)*7,H-30,2.5,0,7);cx.fill()}}}
 for(const m in kx){const k=kx[m];if(!k.b)continue;
  cx.fillStyle=pressed.has(+m)?C.ok:C.black;cx.fillRect(k.x,hitY,k.w,kh*.6);
  if(want[m]){cx.globalAlpha=.85;cx.fillStyle=NC[m%12];cx.fillRect(k.x,hitY,k.w,kh*.6);cx.globalAlpha=1}}
 if(pos<0&&notes.length&&playing){cx.fillStyle=C.ink;cx.font='700 64px Georgia,serif';cx.fillText(Math.ceil(-pos),W/2,hitY/2)}
 if(fb){const a=1-(performance.now()-fb.at)/700;if(a>0){cx.globalAlpha=a;cx.fillStyle=C[fb.c];cx.font='700 36px system-ui';cx.fillText(fb.t,W/2,hitY-24);cx.globalAlpha=1}}
 if(!notes.length){cx.fillStyle=C.dim;cx.font='600 18px system-ui';cx.fillText('Open a MIDI file or tap Demo song',W/2,hitY/2)}
}
function hud(){
 if(!score)return;const t=score.hit+score.miss+score.wrong,s='Combo '+score.combo+'|Best '+score.best+'|Accuracy '+(t?Math.round(score.hit/t*100):100)+'%';
 if(s!==lastHud){lastHud=s;$('#hud').innerHTML=s.split('|').map(x=>'<span>'+x+'</span>').join('')}
}
function frame(ts){
 const dt=Math.min(.05,(ts-last)/1000||0);last=ts;micTick(ts);tick(dt,ts);
 if(playing){
  let np=pos+dt*speed;
  if(mode==='learn'){let b=1e9;for(const n of notes)if(!n.h&&n.t<b)b=n.t;const g=an?.3:0;if(b<1e9&&np>b+g)np=Math.max(pos,b+g)}
  pos=np;
  const hear=$('#hear').checked;
  for(const n of notes){
   if(mode==='play'&&!n.h&&pos>n.t+(.25+(an?.3:0))*Math.max(1,speed)){n.h=-1;score.miss++;score.combo=0}
   if(!n.s&&n.t<=pos){n.s=1;if(hear&&!n.h)on(n.m,n.d/speed)}}
  if(pos>total+.6)finish();
 }
 draw();hud();requestAnimationFrame(frame);
}

/* controls */
$('#go').onclick=()=>{if(!notes.length)return;ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(pos>total)restart();else{playing=!playing;$('#go').textContent=playing?'Pause':'Start'}};
$('#rst').onclick=()=>restart();
$('#demo').onclick=demo;
$('#mode').onchange=e=>{mode=e.target.value;S.mode=mode;save();e.target.blur();restart(false)};
$('#spd').oninput=e=>{speed=e.target.value/100;S.speed=+e.target.value;save();$('#spv').textContent=e.target.value+'%'};
$('#res').onclick=e=>e.currentTarget.style.display='none';
async function openFile(f){if(!f)return;try{load(parseMidi(await f.arrayBuffer()),f.name.replace(/\.midi?$/i,''))}catch(e){alert(e.message)}}
$('#file').onchange=e=>openFile(e.target.files[0]);
addEventListener('dragover',e=>e.preventDefault());
addEventListener('drop',e=>{e.preventDefault();openFile(e.dataTransfer.files[0])});
addEventListener('resize',()=>{layout();theme()});

/* inputs: pointer, computer keys, MIDI keyboard */
function keyAt(x,y){if(y<hitY)return null;const ms=Object.keys(kx).map(Number);
 if(y<hitY+kh*.6)for(const m of ms){const k=kx[m];if(k.b&&x>=k.x-4&&x<k.x+k.w+4)return m}
 for(const m of ms){const k=kx[m];if(!k.b&&x>=k.x&&x<k.x+k.w)return m}return null}
const ptr={};
cv.addEventListener('pointerdown',e=>{const r=cv.getBoundingClientRect(),m=keyAt(e.clientX-r.left,e.clientY-r.top);if(m!=null){ptr[e.pointerId]=m;cv.setPointerCapture(e.pointerId);press(m)}});
const up=e=>{if(ptr[e.pointerId]!=null){release(ptr[e.pointerId]);delete ptr[e.pointerId]}};
cv.addEventListener('pointermove',e=>{const o=ptr[e.pointerId];if(o==null)return;const r=cv.getBoundingClientRect(),m=keyAt(e.clientX-r.left,e.clientY-r.top);if(m!=null&&m!==o){release(o);ptr[e.pointerId]=m;press(m)}});
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
const KM={a:0,w:1,s:2,e:3,d:4,f:5,t:6,g:7,y:8,h:9,u:10,j:11,k:12,o:13,l:14,p:15,';':16,"'":17},held={};
addEventListener('keydown',e=>{
 if(e.target.matches('input,select')||e.repeat||e.ctrlKey||e.metaKey)return;
 if(e.code==='BracketLeft'){kbBase-=12;return}if(e.code==='BracketRight'){kbBase+=12;return}
 const CODE={KeyA:0,KeyW:1,KeyS:2,KeyE:3,KeyD:4,KeyF:5,KeyT:6,KeyG:7,KeyY:8,KeyH:9,KeyU:10,KeyJ:11,KeyK:12,KeyO:13,KeyL:14,KeyP:15,Semicolon:16,Quote:17};const o=CODE[e.code];if(o!=null){held[e.code]=kbBase+o;press(kbBase+o)}});
addEventListener('keyup',e=>{const k=e.code;if(held[k]!=null){release(held[k]);delete held[k]}});
function bind(a){let n=[];a.inputs.forEach(i=>{n.push(i.name);i.onmidimessage=e=>{const[s,d1,d2]=e.data,c=s&0xf0;if(c===0x90&&d2>0)press(d1);else if(c===0x80||c===0x90)release(d1)}});
 $('#midi').textContent=n.length?'MIDI keyboard: '+n.join(', ')+'.':'Plug in a MIDI keyboard to use it.'}
if(navigator.requestMIDIAccess)navigator.requestMIDIAccess().then(a=>{bind(a);a.onstatechange=()=>bind(a)}).catch(()=>{});

/* settings, saved in browser storage */
const KEY='keyfall.settings',DEF={mode:'learn',speed:100,labels:true,hear:false,mic:false,octave:0,sens:50};
let S={...DEF};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){return false}}
function apply(){
 mode=S.mode;speed=S.speed/100;
 $('#mode').value=S.mode;$('#spd').value=S.speed;$('#spv').textContent=S.speed+'%';
 $('#lbl').checked=S.labels;$('#hear').checked=S.hear&&!S.mic;$('#hear').disabled=S.mic;
 $('#mic').checked=S.mic;$('#sens').value=S.sens;$('#oct').textContent=(S.octave>0?'+':'')+S.octave;
}
$('#lbl').onchange=e=>{S.labels=e.target.checked;save()};
$('#hear').onchange=e=>{S.hear=e.target.checked;save()};
$('#sens').oninput=e=>{S.sens=+e.target.value;save()};
$('#octm').onclick=()=>{S.octave--;apply();save()};
$('#octp').onclick=()=>{S.octave++;apply();save()};
$('#reset').onclick=()=>{S={...S,...DEF};save();micStop();apply();restart(false);msg('ההגדרות אופסו.')};
$('#mic').onchange=e=>{S.mic=e.target.checked;S.micOff=!S.mic;save();apply();S.mic?micStart():micStop()};
$('#cal').onclick=()=>{cal=true;S.mic=true;save();apply();micStart();msg('נגן את הדו שבאמצע הפסנתר והחזק אותו.')};

/* microphone input: one note at a time */
let an,mb,micStream,micNote=null,cand=null,candN=0,rPrev=0,mt=0,cal=false,ons=false,starting=false;
const lvl=$('#lvl'),msg=t=>$('#mstat').textContent=t;
async function micStart(){
 if(an||starting)return;starting=true;
 try{const st=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}});
  ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume&&ac.resume().catch(()=>{});
  const src=ac.createMediaStreamSource(st),a=ac.createAnalyser();a.fftSize=16384;a.smoothingTimeConstant=.5;src.connect(a);mb=new Float32Array(16384);micStream=st;an=a;msg('המיקרופון פועל. נגן תו.'),$('#mb')&&$('#mb').remove()}
 catch(e){S.mic=false;save();apply();micHelp(e)}
 starting=false}
function micStop(){micStream&&micStream.getTracks().forEach(t=>t.stop());micStream=null;an=null;if(micNote!=null){release(micNote);micNote=null}msg('המיקרופון כבוי.')}
function pitch(b,sr){
 const N=b.length,max=Math.min(Math.floor(sr/55),N>>1),W=N-max,P=new Float32Array(N+1);
 for(let i=0;i<N;i++)P[i+1]=P[i]+b[i]*b[i];
 const ea=P[W],ns=new Float32Array(max+2);
 for(let l=1;l<=max;l++){let s=0;for(let i=0;i<W;i++)s+=b[i]*b[i+l];ns[l]=2*s/(ea+P[l+W]-P[l]+1e-12)}
 let l=1;while(l<max&&ns[l]>0)l++;
 const pk=[];let bl=0,bv=0;
 for(;l<=max;l++){if(ns[l]>0){if(ns[l]>bv){bv=ns[l];bl=l}}else if(bl){pk.push([bl,bv]);bl=0;bv=0}}
 if(bl)pk.push([bl,bv]);
 let g=0;for(const p of pk)if(p[1]>g)g=p[1];
 if(g<.8)return 0;
 for(const p of pk)if(p[1]>=.9*g){const L=p[0];let d=0;if(L>1&&L<max){const a=ns[L-1],c=ns[L+1],q=a-2*p[1]+c;if(q)d=(a-c)/(2*q)}return sr/(L+d)}
 return 0}
function micTick(now){
 if(!an||now-mt<30)return;mt=now;an.getFloatTimeDomainData(mb);
 let r=0;for(let i=0;i<mb.length;i++)r+=mb[i]*mb[i];r=Math.sqrt(r/mb.length);lvl.value=r;
 const th=.003+.03*(1-S.sens/100);let m=null;
 if(cl){calStep();return}
 if(playing&&!cal&&notes.length){listen2();return}
 if(r>th){const f=pitch(mb.subarray(mb.length-4096),ac.sampleRate);if(f)m=Math.round(69+12*Math.log2(f/440))}
 if(r>th&&r>rPrev*1.6)ons=true;rPrev=r;
 if(m!==null&&m===cand)candN++;else{cand=m;candN=m===null?0:1}
 if(r<th*.7){if(micNote!=null){release(micNote);micNote=null}return}
 if(cand===null||candN<3)return;
 if(cal){if(candN<5)return;const pc=((cand%12)+12)%12;if(pc!==0){msg('שמעתי '+nm(60+pc)+'. נגן דו.');return}
  S.octave=Math.round((60-cand)/12);cal=false;save();apply();msg('האוקטבה הוגדרה ל-'+S.octave+' ונשמרה.');return}
 const t=cand+S.octave*12;
 if(t!==micNote||ons){if(micNote!=null)release(micNote);micNote=t;ons=false;lagNow=.1;press(t,true);lagNow=0}
}
addEventListener('pointerdown',()=>{if(S.mic)micStart()},{once:true});

/* kid UI */
const NC=['#ef4444','#ef4444','#f97316','#f97316','#d99a00','#22c55e','#22c55e','#3b82f6','#3b82f6','#8b5cf6','#8b5cf6','#ec4899'],HEB=['דו','דו#','רה','רה#','מי','פה','פה#','סול','סול#','לה','לה#','סי'],nm=m=>HEB[m%12];
let cur='';
document.querySelectorAll('body>header').forEach(h=>[...h.children].forEach(c=>{if(c.tagName!=='STRONG')$('#pmb').append(c)}));
const SONGS=[['יונתן הקטן','🐣','67 64 64:2 65 62 62:2 60 62 64 65 67 67 67:2 67 64 64:2 65 62 62:2 60 64 67 67 60:4 62 62 62 62 62 64 65:2 64 64 64 64 64 65 67:2 67 64 64:2 65 62 62:2 60 64 67 67 60:4'],['נצנץ נצנץ כוכב קטן','⭐','60 60 67 67 69 69 67:2 65 65 64 64 62 62 60:2 67 67 65 65 64 64 62:2 67 67 65 65 64 64 62:2 60 60 67 67 69 69 67:2 65 65 64 64 62 62 60:2'],['שיר השמחה','🎶','64 64 65 67 67 65 64 62 60 60 62 64 64:1.5 62:.5 62:2 64 64 65 67 67 65 64 62 60 60 62 64 62:1.5 60:.5 60:2 62 62 64 60 62 64:.5 65:.5 64 60 62 64:.5 65:.5 64 62 60 62 55:2 64 64 65 67 67 65 64 62 60 60 62 64 62:1.5 60:.5 60:2'],['השה הקטן','🐑','64 62 60 62 64 64 64:2 62 62 62:2 64 67 67:2 64 62 60 62 64 64 64 64 62 62 64 62 60:4'],['יום הולדת שמח','🎂','67:.75 67:.25 69 67 72 71:2 67:.75 67:.25 69 67 74 72:2 67:.75 67:.25 79 76 72 71 69 77:.75 77:.25 76 72 74 72:2'],['פר ז׳אק','🔔','60 62 64 60 60 62 64 60 64 65 67:2 64 65 67:2 67:.5 69:.5 67:.5 65:.5 64 60 67:.5 69:.5 67:.5 65:.5 64 60 60 55 60:2 60 55 60:2'],['ג׳ינגל בלס','🛷','64 64 64:2 64 64 64:2 64 67 60:1.5 62:.5 64:4 65 65 65:1.5 65:.5 65 64 64 64:.5 64:.5 67 67 65 62 60:4'],['לחמניות חמות','🍞','64 62 60:2 64 62 60:2 60:.5 60:.5 60:.5 60:.5 62:.5 62:.5 62:.5 62:.5 64 62 60:2'],['חתרו בסירה','🚣','60 60 60:.75 62:.25 64:2 64:.75 62:.25 64:.75 65:.25 67:2 72:.33 72:.33 72:.34 67:.33 67:.33 67:.34 64:.33 64:.33 64:.34 60:.33 60:.33 60:.34 67:.75 65:.25 64:.75 62:.25 60:2'],['גשר לונדון','🌉','67:1.5 69:.5 67 65 64 65 67:2 62 64 65:2 64 65 67:2 67:1.5 69:.5 67 65 64 65 67:2 62 67 64 60:2'],['בחווה של מקדונלד','🐄','60 60 60 67 69 69 67:2 64 64 62 62 60:2'],['לאור הירח','🌙','60 60 60 62 64:2 62:2 60 64 62 62 60:4'],['לאליז','🎹','76:.5 75:.5 76:.5 75:.5 76:.5 71:.5 74:.5 72:.5 69:1.5 60:.5 64:.5 69:.5 71:1.5 64:.5 68:.5 71:.5 72:1.5 64:.5 76:.5 75:.5 76:.5 75:.5 76:.5 71:.5 74:.5 72:.5 69:1.5 60:.5 64:.5 69:.5 71:1.5 64:.5 72:.5 71:.5 69:2']];
function build(s){let t=0;return s.split(' ').map(x=>{const[m,b=1]=x.split(':').map(Number),n=mk(m,t*.7,b*.7*.92);t+=b;return n})}
function startSong(i){cur=SONGS[i][0];load(build(SONGS[i][2]),cur);$('#home').innerHTML='';restart(true)}
function showHome(){playing=false;$('#res').style.display='none';const h=$('#home');h.innerHTML='<h1>בוא נשחק בפסנתר! 🎹</h1><div id="cards"></div>';SONGS.forEach((s,i)=>{const b=document.createElement('button'),st=(S.songs||{})[s[0]]||0;b.className='card';b.innerHTML='<span class="em">'+s[1]+'</span><b>'+s[0]+'</b><span>'+'⭐'.repeat(st)+'☆'.repeat(3-st)+'</span>';b.onclick=()=>startSong(i);$('#cards').append(b)})}
function finish(){
 playing=false;const tot=score.hit+score.miss+score.wrong,acc=tot?score.hit/tot:0,st=acc>=.9?3:acc>=.7?2:1;
 S.songs=S.songs||{};S.songs[cur]=Math.max(S.songs[cur]||0,st);S.stars=(S.stars||0)+st;save();
 const r=$('#res');r.innerHTML='<div class="big">'+'⭐'.repeat(st)+'☆'.repeat(3-st)+'</div><div>כל הכבוד!</div><div>'+Math.round(acc*100)+'% נכון</div><button id="again">עוד פעם</button><button id="toHome">לשירים</button>';r.style.display='flex';
 $('#again').onclick=()=>restart(true);$('#toHome').onclick=showHome}
function hud(){const b=$('#bPlay'),t=playing?'⏸':'▶';if(b.textContent!==t)b.textContent=t;$('#kstars').textContent='⭐ '+(S.stars||0);$('#kcombo').textContent=score&&score.combo>1?'🔥 '+score.combo:'';const km=$('#kmic');if(km)km.textContent=an?'🎤'+'▮'.repeat(Math.min(5,Math.round(lvl.value*80))):''}
function openPM(){playing=false;$('#go').textContent='Start';const a=3+Math.floor(Math.random()*6),b=3+Math.floor(Math.random()*6);
 $('#gate').innerHTML='<p>שאלה להורים: כמה זה '+a+' + '+b+'?</p><input id="ans" type="number" inputmode="numeric"><button id="chk">אישור</button>';
 $('#pmb').hidden=true;$('#pm').hidden=false;
 $('#chk').onclick=()=>{if(+$('#ans').value===a+b){$('#gate').innerHTML='';$('#pmb').hidden=false}else $('#ans').value=''}}
$('#bPlay').onclick=()=>$('#go').click();
$('#bHome').onclick=showHome;
$('#bGear').onclick=openPM;
$('#pclose').onclick=()=>$('#pm').hidden=true;

/* chord-friendly mic: listens only for the notes the song expects */
let fd,lis={};
function listen(){
 if(!fd||fd.length!==an.frequencyBinCount)fd=new Float32Array(an.frequencyBinCount);
 an.getFloatFrequencyData(fd);
 const sr=ac.sampleRate,bw=sr/an.fftSize,v=f=>fd[Math.round(f/bw)],s=[];
 for(let i=Math.round(150/bw);i<1500/bw;i+=3)s.push(fd[i]);s.sort((a,b)=>a-b);const fl=s[Math.floor(s.length*.3)];
 const ks=new Set(Object.keys(lis).map(Number));
 for(const n of notes)if(!n.h&&n.t<=pos+.8&&n.t>=pos-.4)ks.add(n.m);
 for(const m of ks){
  const f=440*2**((m-S.octave*12-69)/12),p=v(f),ok=p>fl+12&&p>v(f*.9439)+2&&p>v(f*1.0595)+2&&p>v(f/2)+3;
  const e=lis[m]||(lis[m]={c:0,on:false,off:0,p:-200});
  if(ok){e.c++;e.off=0;
   if(e.on&&p>e.p+6){release(m);lagNow=.12;press(m,true);lagNow=0}
   else if(e.c>=2&&!e.on){e.on=true;lagNow=.12;press(m,true);lagNow=0}}
  else{e.c=0;if(++e.off>=3){if(e.on)release(m);delete lis[m]}}
  e.p=p}
}
/* saved songs */
const md=document.createElement('div');md.id='mysongs';$('#pmb').append(md);
const allSongs=()=>[...SONGS.slice(0,1).map(s=>({n:s[0],e:s[1],f:()=>build(s[2])})),...fileSongs(),...SONGS.slice(1).map(s=>({n:s[0],e:s[1],f:()=>build(s[2])})),...mySongs().map(s=>({n:s[0],e:'🎵',f:()=>s[1].map(a=>{const n=mk(a[0],a[1],a[2]);if(a[3]!==undefined)n.r=!!a[3];return n})}))];
let pvT=[],pvOn=false;
function stopPv(){pvT.forEach(clearTimeout);pvT=[];pvOn=false;const b=$('#pvl');if(b)b.textContent='קודם תשמע'}
function preview(){
 if(pvOn){stopPv();return}
 pvOn=true;$('#pvl').textContent='⏹ עצור';
 const t0=notes[0].t,cap=25;
 for(const n of notes){if(n.t-t0>cap)break;pvT.push(setTimeout(()=>on(n.m,n.d),(n.t-t0)*1000))}
 pvT.push(setTimeout(stopPv,(Math.min(total-t0,cap))*1000+600))}
function startSong(i){const s=allSongs()[i];cur=s.n;curS=s;loadHand();keepAwake();stopPv();
 $('#home').innerHTML='<h1>'+s.e+' '+s.n+'</h1><div id="cards"><button class="card" id="pvb"><span class="em">🔊</span><b id="pvl">קודם תשמע</b></button><button class="card" id="pvg"><span class="em">▶️</span><b>בוא נתחיל!</b></button></div>'+handsHtml()+'<button id="pvh">חזרה לשירים</button>';
 $('#pvb').onclick=preview;bindHands();
 $('#pvg').onclick=()=>{stopPv();$('#home').innerHTML='';restart(true)};
 $('#pvh').onclick=()=>{stopPv();showHome()}}
function showHome(){playing=false;$('#res').style.display='none';const h=$('#home');h.innerHTML='<h1>בוא נשחק בפסנתר! 🎹</h1><button id="bk" class="card" style="width:100%;max-width:420px;min-height:60px"></button><div id="cards"></div>';bookBtn();allSongs().forEach((s,i)=>{const b=document.createElement('button'),st=(S.songs||{})[s.n]||0;b.className='card';b.innerHTML='<span class="em">'+s.e+'</span><b>'+s.n+'</b><span>'+'⭐'.repeat(st)+'☆'.repeat(3-st)+'</span>';b.onclick=()=>startSong(i);$('#cards').append(b)})}
function renderMy(){const d=$('#mysongs');d.innerHTML='<h3>שירים שמורים</h3>';(S.my||[]).forEach((s,i)=>{const b=document.createElement('button');b.textContent='🗑 '+s[0];b.onclick=()=>{S.my.splice(i,1);save();renderMy()};d.append(b)});if(!(S.my||[]).length)d.append('עדיין אין שירים. פתח קובץ MIDI כדי להוסיף.')}
async function openFile(f){if(!f)return;try{const ns=parseMidi(await f.arrayBuffer());if(!ns.length)throw Error('לא נמצאו תווים בקובץ.');
 S.my=S.my||[];S.my.push([f.name.replace(/\.midi?$/i,''),ns.map(n=>[n.m,Math.round(n.t*100)/100,Math.round(n.d*100)/100,n.r?1:0])]);
 if(!save()){S.my.pop();alert('אין מקום לשמור את השיר.');return}
 $('#pm').hidden=true;startSong(allSongs().length-1)}catch(e){alert(e.message)}}
function openPM(){playing=false;$('#go').textContent='Start';const a=3+Math.floor(Math.random()*6),b=3+Math.floor(Math.random()*6);
 $('#gate').innerHTML='<p>שאלה להורים: כמה זה '+a+' + '+b+'?</p><input id="ans" type="number" inputmode="numeric"><button id="chk">אישור</button>';
 $('#pmb').hidden=true;$('#pm').hidden=false;
 $('#chk').onclick=()=>{if(+$('#ans').value===a+b){$('#gate').innerHTML='';$('#pmb').hidden=false;renderMy()}else $('#ans').value=''}}

/* stricter mic listening: no double hits, no harmonic mix-ups */
function listen(){
 if(!fd||fd.length!==an.frequencyBinCount)fd=new Float32Array(an.frequencyBinCount);
 an.getFloatFrequencyData(fd);
 const sr=ac.sampleRate,bw=sr/an.fftSize,W=2**(35/1200),v=f=>{let a=Math.round(f/W/bw),b=Math.round(f*W/bw),x=-300;for(let i=a;i<=b;i++)if(fd[i]>x)x=fd[i];return x},s=[],mg=14-(S.sens-50)/10,now=performance.now(),ws=new Set();
 for(let i=Math.round(150/bw);i<1500/bw;i+=3)s.push(fd[i]);s.sort((a,b)=>a-b);const fl=s[Math.floor(s.length*.3)];
 for(const n of notes)if(!n.h&&n.t<=pos+.35*Math.max(1,speed)&&n.t>=pos-.6*Math.max(1,speed))ws.add(n.m);
 for(const m of new Set([...ws,...Object.keys(lis).map(Number)])){
  const c=S.cal&&S.cal.o===S.octave?S.cal.n[m]:null,f=440*2**((m-S.octave*12-69)/12+(c?c.c/1200:0)),p=v(f);
  const ok=p>fl+(c?Math.max(8,Math.min(mg,c.l-8)):mg)&&p>v(f*.9439)+3&&p>v(f*1.0595)+3&&[2,3,4,5,6,7,8].every(k=>p>v(f/k)+3)&&v(f*2)>fl+5;
  const e=lis[m]||(lis[m]={c:0,on:false,off:0,min:p,t:0});
  if(ok){e.c++;e.off=0}else{e.c=0;e.off++}
  (e.h=e.h||[]).push(p);if(e.h.length>10)e.h.shift();e.k=p>Math.min(...e.h)+9?(e.k||0)+1:0;if(e.on&&e.off>=6){e.on=false;release(m)}
  if(ws.has(m)&&ok&&now-e.t>350/Math.max(1,speed)&&(e.on?e.k>=2:e.c>=3)){if(e.on)release(m);e.on=true;e.t=now;e.h=[p];e.k=0;lagNow=.2;press(m,true);lagNow=0}
  if(!e.on&&!ws.has(m)&&!ok)delete lis[m]}
}

/* mobile helpers */
addEventListener('pointerdown',()=>{try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume();const b=ac.createBuffer(1,1,22050),s=ac.createBufferSource();s.buffer=b;s.connect(ac.destination);s.start(0)}catch(e){}},{once:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden)playing=false});
let wl=null;async function keepAwake(){try{wl=await navigator.wakeLock.request('screen')}catch(e){}}
const kmic=document.createElement('span');kmic.id='kmic';$('#kstat').append(kmic);

/* longer songs: repeat the verses */
const REPS={'יונתן הקטן':2,'השה הקטן':2,'חתרו בסירה':3,'לחמניות חמות':3,'גשר לונדון':2,'בחווה של מקדונלד':3,'לאור הירח':2,'פר ז\u05f3אק':2,'יום הולדת שמח':2,'ג\u05f3ינגל בלס':2};
SONGS.forEach(s=>{const n=REPS[s[0]];if(n)s[2]=Array(n).fill(s[2]).join(' ')});
{const K=['יונתן הקטן','נצנץ נצנץ כוכב קטן','השה הקטן','יום הולדת שמח','פר ז׳אק','לאור הירח','שיר השמחה'];const by=Object.fromEntries(SONGS.map(s=>[s[0],s]));SONGS.splice(0,SONGS.length,...K.filter(k=>by[k]).map(k=>by[k]))}

/* personal piano calibration: learns each note's real pitch and loudness */
let cl=null;
async function calStart(){
 if(!an){S.mic=true;save();apply();await micStart()}
 if(!an)return;
 cl={i:0,n:{},acc:[],until:0,list:[]};for(let m=60;m<=84;m++)cl.list.push(m);
 $('#pm').hidden=true;playing=false;showCal()}
function showCal(){
 const m=cl.list[cl.i];
 $('#home').innerHTML='<h1>כיול הפסנתר</h1><div style="font-size:64px;font-weight:700">'+nm(m)+'</div><p>'+NAMES[m%12]+(Math.floor(m/12)-1)+' – נגן את התו וחכה.</p><p>'+(cl.i+1)+' / '+cl.list.length+'</p><div><button id="cskip">דלג</button> <button id="cstop">סיום</button></div>';
 $('#cskip').onclick=calNext;$('#cstop').onclick=calEnd}
function calNext(){cl.i++;cl.acc=[];cl.until=performance.now()+1400;if(cl.i>=cl.list.length)calEnd();else showCal()}
function calEnd(){const k=Object.keys(cl.n).length;S.cal=k?{o:S.octave,n:cl.n}:null;save();cl=null;showHome();msg(k?'הכיול נשמר ל-'+k+' תווים.':'לא נשמר כיול.')}
function calStep(){
 if(performance.now()<cl.until)return;
 if(!fd||fd.length!==an.frequencyBinCount)fd=new Float32Array(an.frequencyBinCount);
 an.getFloatFrequencyData(fd);
 const m=cl.list[cl.i],bw=ac.sampleRate/an.fftSize,s=[];
 for(let i=Math.round(150/bw);i<1500/bw;i+=3)s.push(fd[i]);s.sort((a,b)=>a-b);const fl=s[Math.floor(s.length*.3)];
 const f0=440*2**((m-S.octave*12-69)/12),a=Math.round(f0*2**(-60/1200)/bw),b=Math.round(f0*2**(60/1200)/bw);
 let pk=a;for(let i=a;i<=b;i++)if(fd[i]>fd[pk])pk=i;
 const y1=fd[pk-1],y2=fd[pk],y3=fd[pk+1],q=y1-2*y2+y3,d=q?.5*(y1-y3)/q:0,cents=1200*Math.log2((pk+d)*bw/f0),lv=y2-fl;
 let low=-300;for(let i=Math.round(100/bw);i<Math.round(f0*.93/bw);i++)if(fd[i]>low)low=fd[i];
 const good=lv>14&&low<y2-3&&Math.abs(cents)<45&&pk>a&&pk<b&&y2>fd[Math.round(f0*.9439/bw)]+6&&y2>fd[Math.round(f0*1.0595/bw)]+6;
 if(!good){cl.acc=[];return}
 cl.acc.push([cents,lv]);if(cl.acc.length<7)return;
 const cs=cl.acc.map(x=>x[0]);
 if(Math.max(...cs)-Math.min(...cs)>20){cl.acc.shift();return}
 cl.n[m]={c:Math.round(cs.reduce((x,y)=>x+y)/cs.length),l:Math.round(cl.acc.reduce((x,y)=>x+y[1],0)/cl.acc.length)};
 navigator.vibrate&&navigator.vibrate(30);calNext()}
const cb=document.createElement('button');cb.id='ccal';cb.textContent='כיול הפסנתר (תו אחד בכל פעם)';cb.onclick=calStart;$('#pmb').append(cb);

/* ask for the microphone right on entry, and explain clearly when it is blocked */
function showMicBanner(t){let b=$('#mb');if(!b){b=document.createElement('div');b.id='mb';b.style.cssText='background:#ffd9a8;color:#3a2a5c;padding:10px 14px;display:flex;gap:10px;align-items:center;font-size:15px;flex-wrap:wrap';$('#kb').after(b)}
 b.innerHTML='<span style="flex:1">'+t+'</span><button id="mbr">נסה שוב</button><button id="mbx" aria-label="סגור">✕</button>';
 $('#mbr').onclick=()=>{b.remove();S.micOff=false;S.mic=true;save();apply();micStart()};$('#mbx').onclick=()=>b.remove()}
function micHelp(e){
 const pol=document.permissionsPolicy||document.featurePolicy,blocked=pol&&pol.allowsFeature&&!pol.allowsFeature('microphone');
 let t='המיקרופון חסום. לחץ על סמל המנעול ליד הכתובת, אשר מיקרופון, ורענן.';
 if(blocked||(window.self!==window.top&&e&&e.name==='NotAllowedError'))t='הדפדפן חוסם מיקרופון בתוך החלון הזה. אפשר להמשיך בלי מיקרופון ולנגן על המסך.';
 else if(e&&e.name==='NotFoundError')t='לא נמצא מיקרופון במכשיר.';
 msg(t);showMicBanner(t)}
function tryMic(){if(S.micOff||an||starting)return;S.mic=true;save();apply();micStart()}
async function autoMic(){
 let denied=false;
 try{const q=await navigator.permissions.query({name:'microphone'});denied=q.state==='denied'}catch(e){}
 if(denied){showMicBanner('המיקרופון חסום לאתר הזה. לחץ על סמל המנעול ליד הכתובת, אשר מיקרופון, ורענן.');return}
 tryMic();
 addEventListener('pointerdown',()=>{if(!an&&!starting&&!$('#mb'))tryMic()},{once:true})}

/* practice time, daily goal, treasure chest, sticker book */
const STK=[['🐣',0],['🦖',5],['🚀',10],['🐱',15],['🦄',20],['🐬',30],['🌈',40],['🐼',50],['🦁',65],['🐙',80],['🤖',100],['🦋',120],['🐢',140],['🎈',160],['🐧',180],['🦊',200],['🐸',225],['🛸',250],['🏆',300],['👑',400],['🐝',450],['🦉',500],['🐨',550],['🍦',600],['🦒',650],['🐳',700],['🎸',750],['🦜',800],['🌻',850],['🐯',900],['🎠',1000],['🦩',1100],['🐲',1200],['🪐',1300],['🍩',1400],['🦔',1500],['🎡',1650],['🐞',1800],['🦭',1950],['🌋',2100],['🧸',2300],['🦚',2500],['🚂',2750],['🐘',3000],['🎪',3300],['🦈',3600],['🌟',4000],['🏰',4500],['💎',5000],['🐉',6000]];
let lastAct=0,tSave=0,wp=false,uiK='';
const dayKey=(o=0)=>{const d=new Date(Date.now()+o*864e5);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const goalSec=()=>(S.goal||10)*60,unlocked=()=>STK.filter(s=>(S.stars||0)>=s[1]).length,streakNow=()=>S.lastGoal===dayKey()||S.lastGoal===dayKey(-1)?S.streak||0:0;
function rollDay(){if(S.day!==dayKey()){S.day=dayKey();S.today=0;save()}}
const kp=document.createElement('div');kp.id='kprog';kp.innerHTML='<i></i>';$('#kb').after(kp);
const kt=document.createElement('span');kt.id='ktime';$('#kstat').prepend(kt);
function ui(){const g=goalSec(),t=Math.min(S.today||0,g),k=Math.floor(t/5)+'|'+(S.stars||0)+'|'+streakNow()+'|'+g;if(k===uiK)return;uiK=k;
 $('#kprog i').style.width=(t/g*100)+'%';$('#ktime').textContent='⏱ '+Math.floor(t/60)+'/'+Math.round(g/60)+(streakNow()?' 📅'+streakNow():'')}
function tick(dt,ts){ui();if(playing&&!wp)lastAct=ts;wp=playing;if(!playing||ts-lastAct>20000)return;
 rollDay();S.today=(S.today||0)+dt;if(ts-tSave>5000){tSave=ts;save()}
 if(S.today>=goalSec()&&S.chest!==S.day){S.chest=S.day;S.streak=(S.lastGoal===dayKey(-1)?S.streak||0:0)+1;S.lastGoal=S.day;S.stars=(S.stars||0)+5;save();chestOpen()}}
function chestOpen(){playing=false;navigator.vibrate&&navigator.vibrate([80,60,80]);const r=$('#res');
 r.innerHTML='<div class="big">🎁</div><div>הגעת ליעד של היום!</div><div>קיבלת ⭐ 5</div><button id="chc">להמשיך</button>';r.style.display='flex';
 $('#chc').onclick=()=>{playing=true}}
function bookBtn(){const n=unlocked(),b=$('#bk');b.innerHTML='<span class="em">📒</span><b>האוסף שלי</b><span>'+(n>(S.seen||0)?'🆕 ':'')+n+'/'+STK.length+'</span>';b.onclick=showBook}
function showBook(){S.seen=unlocked();save();
 $('#home').innerHTML='<h1>האוסף שלי</h1><p>⭐ '+(S.stars||0)+' &nbsp; 📅 '+streakNow()+' ימים ברצף</p><div id="stk">'+STK.map(s=>(S.stars||0)>=s[1]?'<div>'+s[0]+'</div>':'<div>🔒<small>⭐ '+s[1]+'</small></div>').join('')+'</div><button id="bkb">חזרה</button>';
 $('#bkb').onclick=showHome}
const gl=document.createElement('label');gl.innerHTML='יעד יומי (דקות) <input id="goal" type="number" min="1" max="60" style="width:70px">';$('#pmb').append(gl);
$('#goal').value=S.goal||10;$('#goal').onchange=e=>{S.goal=Math.max(1,Math.min(60,+e.target.value||10));save()};

/* choose which hand to practice (songs that use both hands) */
let curS=null;
function handFilter(ns,h){return h==='R'?ns.filter(n=>n.r):h==='L'?ns.filter(n=>!n.r):ns}
function hasTwoHands(ns){const r=ns.filter(n=>n.r).length,l=ns.length-r;return r>=ns.length*.1&&l>=ns.length*.1}
function loadHand(){const all=curS.f();curS.two=hasTwoHands(all);const h=curS.two?(S.hands&&S.hands[curS.n])||'both':'both';load(handFilter(all,h),cur)}
function handsHtml(){if(!curS.two)return '';const h=(S.hands&&S.hands[curS.n])||'both',b=(k,t)=>'<button class="hb" data-h="'+k+'" style="'+(h===k?'background:var(--ok);color:#fff':'')+'">'+t+'</button>';
 return '<div id="hands">'+b('both','🙌 שתי ידיים')+b('R','🤚 ימין')+b('L','✋ שמאל')+'</div>'}
function bindHands(){document.querySelectorAll('.hb').forEach(b=>b.onclick=()=>{stopPv();S.hands=S.hands||{};S.hands[curS.n]=b.dataset.h;save();loadHand();
 document.querySelectorAll('.hb').forEach(x=>{x.style.background=x===b?'var(--ok)':'';x.style.color=x===b?'#fff':''})})}

/* database: each account keeps its own uploaded songs (falls back to this device when no database) */
let DBU=null,UID=null,remote=[];
const goodSong=l=>Array.isArray(l)&&typeof l[0]==='string'&&Array.isArray(l[1]);
const mySongs=()=>{try{const loc=(Array.isArray(S.my)?S.my:[]).filter(goodSong);return DBU?[...remote.filter(goodSong),...loc.filter(l=>!remote.some(r=>r[0]===l[0]))]:loc}catch(e){return []}};
const unpack=f=>{const o=[];for(let i=0;i<f.length;i+=4)o.push([f[i],f[i+1],f[i+2],f[i+3]]);return o};
const newId=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
async function initDb(){
 try{
  if(!window.claude||!window.claude.use)return;
  const db=await claude.use('db'),user=await claude.use('user');if(!db||!user)return;
  UID=await user.id();if(!UID)return;
  const col=db.collection('data/users/'+UID);
  if(S.my&&S.my.length&&!S.migrated){try{let i=0;for(const s of S.my)await col.doc(newId('m')).set({name:s[0],n:s[1].flat(),at:Date.now()+(i++)});S.migrated=true;save()}catch(e){}}
  DBU=col;
  col.orderBy('at','asc').onSnapshot(snap=>{remote=snap.docs.map(d=>{const x=d.data()||{};return [x.name||'שיר',unpack(x.n||[]),d.id]});
   if($('#bk'))showHome();if(!$('#pm').hidden&&!$('#pmb').hidden)renderMy()},()=>{});
 }catch(e){}}
async function addMy(name,arr){
 if(DBU){const flat=arr.flat();if(JSON.stringify(flat).length>240000)throw Error('השיר גדול מדי לשמירה.');
  const id=newId('s');
  try{await DBU.doc(id).set({name,n:flat,at:Date.now()});remote.push([name,arr,id]);return}
  catch(e){alert('אין הרשאה לשמור בחשבון. השיר נשמר רק במכשיר הזה.')}}
 S.my=S.my||[];S.my.push([name,arr]);if(!save()){S.my.pop();throw Error('אין מקום לשמור את השיר.')}}
async function openFile(f){if(!f)return;try{
 const ns=parseMidi(await f.arrayBuffer());if(!ns.length)throw Error('לא נמצאו תווים בקובץ.');
 await addMy(f.name.replace(/\.midi?$/i,''),ns.map(n=>[n.m,Math.round(n.t*100)/100,Math.round(n.d*100)/100,n.r?1:0]));
 $('#pm').hidden=true;startSong(allSongs().length-1)}catch(e){alert(e.message)}}
function renderMy(){const d=$('#mysongs'),L=mySongs();
 d.innerHTML='<h3>שירים שמורים</h3><p>'+(DBU?'☁️ נשמרים בחשבון שלך':'📱 נשמרים במכשיר הזה בלבד')+'</p>';
 L.forEach(s=>{const b=document.createElement('button');b.textContent='🗑 '+s[0];
  b.onclick=async()=>{if(DBU&&s[2]){try{await DBU.doc(s[2]).delete()}catch(e){alert('לא ניתן למחוק.');return}remote=remote.filter(x=>x[2]!==s[2])}else{S.my.splice(S.my.indexOf(s),1);save()}renderMy()};d.append(b)});
 if(!L.length)d.append('עדיין אין שירים. פתח קובץ MIDI כדי להוסיף.')}

/* attack-based listening: a note counts only when it is newly struck, so a ringing note never blocks the next one */
let hist=[],hp=0;
function listen2(){
 if(!fd||fd.length!==an.frequencyBinCount){fd=new Float32Array(an.frequencyBinCount);hist=[];hp=0}
 an.getFloatFrequencyData(fd);
 const bw=ac.sampleRate/an.fftSize,W=2**(35/1200),now=performance.now(),sp=Math.max(1,speed);
 const wm=(a,f)=>{let x=-300;for(let i=Math.round(f/W/bw),b=Math.round(f*W/bw);i<=b;i++)if(a[i]>x)x=a[i];return x};
 const s=[];for(let i=Math.round(150/bw);i<1500/bw;i+=3)s.push(fd[i]);s.sort((a,b)=>a-b);const fl=s[Math.floor(s.length*.3)];
 const ws=new Set();for(const n of notes)if(!n.h&&n.t<=pos+.35*sp&&n.t>=pos-.6*sp)ws.add(n.m);
 const rise=f=>{let lo=1e9;for(const a of hist){const v=wm(a,f);if(v<lo)lo=v}return wm(fd,f)-lo};
 if(hist.length>=3){
  const mg=14-(S.sens-50)/10,R=6+(50-S.sens)/20;
  for(const m of ws){
   const c=S.cal&&S.cal.o===S.octave?S.cal.n[m]:null,f=440*2**((m-S.octave*12-69)/12+(c?c.c/1200:0)),p=wm(fd,f),need=c?Math.max(8,Math.min(mg,c.l-8)):mg;
   const ok=p>fl+need&&rise(f)>=R&&p>=wm(fd,f*.9439)+1&&p>=wm(fd,f*1.0595)+1&&[2,3,4,5,6,7,8].every(k=>p>=wm(fd,f/k)+1);
   const e=lis[m]||(lis[m]={c:0,t:0});e.c=ok?e.c+1:0;
   if(e.c>=2&&now-e.t>300/sp){e.t=now;e.c=0;lagNow=.2;press(m,true);lagNow=0;setTimeout(()=>release(m),250/sp)}}}
 if(hist.length<6)hist.push(Float32Array.from(fd));else{hist[hp].set(fd);hp=(hp+1)%6}
 for(const m in lis)if(!ws.has(+m)&&now-lis[m].t>1000)delete lis[m]}
$('#bRst').onclick=()=>{if(notes.length&&$('#home').innerHTML===''){stopPv();restart(true)}};
/* special code: set the star count (to restore progress on a new phone) */
const sz=document.createElement('div');sz.style.width='100%';
sz.innerHTML='<h3>קוד מיוחד</h3><input id="spc" type="password" inputmode="numeric" placeholder="קוד" style="width:100px"> <button id="spb">אישור</button><div id="spx" hidden style="margin-top:8px">כוכבים: <input id="spn" type="number" min="0" max="99999" style="width:100px"> <button id="sps">שמור</button></div>';
$('#pmb').append(sz);
$('#spb').onclick=()=>{if($('#spc').value==='2428'){$('#spx').hidden=false;$('#spn').value=S.stars||0}else $('#spx').hidden=true;$('#spc').value=''};
$('#sps').onclick=()=>{S.stars=Math.max(0,Math.min(99999,Math.floor(+$('#spn').value||0)));save();$('#spx').hidden=true;msg('הכוכבים עודכנו: '+S.stars)};
const hideSz=()=>{$('#spx').hidden=true;$('#spc').value=''};
$('#pclose').addEventListener('click',hideSz);$('#bGear').addEventListener('click',hideSz);
/* backup: save and restore stars, settings and songs as a file */
let noStore=false;try{localStorage.setItem('kf.t','1');localStorage.removeItem('kf.t')}catch(e){noStore=true}
if(noStore)showErr('האתר הזה לא מאפשר שמירה. שירים וכוכבים לא יישמרו אחרי סגירה.');
const bkp=document.createElement('div');bkp.style.width='100%';
bkp.innerHTML='<h3>גיבוי</h3><p>ההתקדמות נשמרת בכתובת של האתר. אם האתר נותן כתובת חדשה בכל העלאה, השתמש בגיבוי.</p><button id="bkx">שמור גיבוי (קובץ)</button> <label class="btn">שחזר מגיבוי<input id="bki" type="file" accept=".json,application/json" hidden></label>';
$('#pmb').append(bkp);
$('#bkx').onclick=()=>{try{const u=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='keyfall-backup.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000)}catch(e){alert('לא ניתן להוריד קובץ באתר הזה.')}};
$('#bki').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const j=JSON.parse(await f.text());if(!j||typeof j!=='object')throw 0;S=Object.assign({},DEF,j);save();apply();showHome();msg('הגיבוי שוחזר.')}catch(x){alert('הקובץ לא תקין.')}};
/* safe home screen: one bad song can never hide the others, and problems are shown on screen */
function showHome(){
 playing=false;$('#res').style.display='none';const h=$('#home');
 h.innerHTML='<h1>בוא נשחק בפסנתר! 🎹</h1><button id="bk" class="card" style="width:100%;max-width:420px;min-height:60px"></button><div id="cards"></div>';
 try{bookBtn()}catch(e){showErr('אוסף: '+e.message)}
 let L=[];try{L=allSongs()}catch(e){showErr('שגיאת שירים: '+e.message);L=SONGS.map(s=>({n:s[0],e:s[1],f:()=>build(s[2])}))}
 L.forEach((s,i)=>{try{const b=document.createElement('button'),st=Math.max(0,Math.min(3,Math.floor(+((S.songs||{})[s.n])||0)));
  b.className='card';b.innerHTML='<span class="em">'+s.e+'</span><b>'+s.n+'</b><span>'+'⭐'.repeat(st)+'☆'.repeat(3-st)+'</span>';b.onclick=()=>startSong(i);$('#cards').append(b)}catch(e){showErr('שיר '+i+': '+e.message)}});
 const v=document.createElement('p');v.style.cssText='font-size:11px;opacity:.6;text-align:center';v.textContent='גרסה 16.11-ד';h.append(v)}
/* songs from a folder next to index.html: songs/songs.json + .mid files */
let FILES=[];
const fileSongs=()=>FILES.map(x=>({n:x.name,e:x.emoji||'🎼',f:()=>x.notes.map(n=>({...n,h:0,s:0}))}));
async function loadManifest(){
 try{const r=await fetch('songs/songs.json',{cache:'no-cache'});if(!r.ok)return;const j=await r.json();if(!Array.isArray(j))return;
  const out=[];
  for(const x of j){if(!x||typeof x.name!=='string'||typeof x.file!=='string')continue;
   try{const rb=await fetch('songs/'+x.file.replace(/^\/+/,''));if(!rb.ok)continue;const notes=parseMidi(await rb.arrayBuffer());if(notes.length)out.push({name:x.name,emoji:x.emoji,notes})}catch(e){}}
  FILES=out;if($('#bk'))showHome()}catch(e){}}

/* home screen as responsive, colourful song cards */
function showHome(){
 playing=false;$('#res').style.display='none';const h=$('#home');
 h.innerHTML='<h1>בוא נשחק בפסנתר! 🎹</h1><button id="bk" class="card" style="width:100%;max-width:520px;min-height:60px"></button><div id="cards" class="sgrid"></div>';
 try{bookBtn()}catch(e){showErr('אוסף: '+e.message)}
 let L=[];try{L=allSongs()}catch(e){showErr('שגיאת שירים: '+e.message);L=SONGS.map(s=>({n:s[0],e:s[1],f:()=>build(s[2])}))}
 L.forEach((s,i)=>{try{const b=document.createElement('button'),st=Math.max(0,Math.min(3,Math.floor(+((S.songs||{})[s.n])||0)));
  b.className='sc';b.style.setProperty('--h',(i*53+10)%360);
  b.innerHTML='<span class="em">'+s.e+'</span><b>'+s.n+'</b><span class="stars">'+'⭐'.repeat(st)+'☆'.repeat(3-st)+'</span>';
  b.onclick=()=>startSong(i);$('#cards').append(b)}catch(e){showErr('שיר '+i+': '+e.message)}});
 const v=document.createElement('p');v.style.cssText='font-size:11px;opacity:.6;text-align:center';v.textContent='גרסה 2.0';h.append(v)}
loadManifest();

rollDay();apply();theme();layout();showHome();requestAnimationFrame(frame);autoMic();initDb();
