// NODE_PATH-free: node page-check.mjs <built html> <folder with jsdom> -> presses everything on the page and reports errors
import fs from 'fs';import {createRequire} from 'module';const {JSDOM,VirtualConsole}=createRequire(process.argv[3]+'/x.js')('jsdom');
const errs=[],vc=new VirtualConsole();vc.on('jsdomError',e=>errs.push(e.message+' '+(e.detail?.stack||'').split('\n')[1]));vc.on('error',e=>errs.push(String(e)));
let tick=[],size=[376,600],now=0;
const PICS=process.argv[4]!=='nopics';const html=fs.readFileSync(process.argv[2],'utf8').replace('<script src="art/art.js"></script>',()=>'<script>'+fs.readFileSync(process.argv[2].replace('index.html','art/art.js'),'utf8')+'</script>').replace(/<link rel="stylesheet"[^>]*>/,'');
const dom=new JSDOM(html,{runScripts:'dangerously',pretendToBeVisual:false,virtualConsole:vc,url:'https://example.com/',beforeParse(w){
  const ctx=()=>new Proxy({},{get:(o,k)=>k in o?o[k]:k==='createLinearGradient'||k==='createRadialGradient'?()=>({addColorStop(){}}):(...a)=>{for(const v of a)if(typeof v==='number'&&!isFinite(v))throw Error('bad number in '+String(k))},set:(o,k,v)=>(o[k]=v,true)});
  w.HTMLCanvasElement.prototype.getContext=function(){return this._c=this._c||ctx()};
  Object.defineProperty(w.HTMLElement.prototype,'clientWidth',{get(){return size[0]}});Object.defineProperty(w.HTMLElement.prototype,'clientHeight',{get(){return size[1]}});
  w.HTMLElement.prototype.getBoundingClientRect=()=>({left:0,top:0,width:size[0],height:size[1]});
  w.ResizeObserver=class{constructor(f){this.f=f}observe(){this.f()}};w.IntersectionObserver=class{observe(){}};w.matchMedia=()=>({matches:false});w.requestAnimationFrame=f=>tick.push(f);
  Object.defineProperty(w.document,'hidden',{get:()=>false});
  w.Image=class{set src(v){this.complete=PICS;this.naturalWidth=PICS?1375:0;if(PICS)w.setTimeout(()=>this.onload&&this.onload(),0)}};w.AudioContext=class{constructor(){this.state='running';this.currentTime=0}createGain(){return{gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},cancelScheduledValues(){},setTargetAtTime(){}},connect(){}}}createOscillator(){return{frequency:{},connect(){},start(){},stop(){}}}};
}});
const w=dom.window,d=w.document,$=s=>d.querySelector(s),run=n=>{for(let i=0;i<n;i++){now+=16.7;const t=tick;tick=[];t.forEach(f=>f(now))}};let ok=0;const check=(v,t)=>{if(v)ok++;else errs.push('FAILED '+t)};
const tap=(x,y)=>{for(const t of['pointerdown','pointerup']){const e=new w.Event(t,{bubbles:true});Object.assign(e,{clientX:x,clientY:y,pointerId:1});$('#cv').dispatchEvent(e)}};
run(60);check($('#say').textContent.includes('הדגמה'),'opens with the demo');
await new Promise(r=>setTimeout(r,60));for(const l of['world','notes','birds','today'])for(const art of['2',''])for(const z of['p','small','land']){$(art?'#arts [data-k="2"]':'#arts [data-k=""]').click();size=z==='land'?[340,120]:z==='small'?[304,430]:[376,600];
  $(`#sizes [data-k=${z}]`).click();$(`#looks [data-k=${l}]`).click();check($(`#looks [data-k=${l}]`).getAttribute('aria-pressed')==='true',l+' chosen');
  for(const s of['easy','black','fast','wide','hands']){$(`#songs [data-k=${s}]`).click();run(20)}
  $('#modes [data-k=auto]').click();run(40);tap(size[0]*.5,size[1]*.95);run(2);check($('#modes [data-k=learn]').getAttribute('aria-pressed')==='true',l+z+': a tap takes over from the demo');
  for(let i=0;i<20;i++){tap(size[0]*((i*.137)%1),size[1]*.95);run(6)}}
$('#sizes [data-k=p]').click();size=[376,600];$('#looks [data-k=birds]').click();$('#songs [data-k=easy]').click();$('#modes [data-k=tempo]').click();run(60*70);check(!$('#end').hidden&&$('#end').textContent.startsWith('⭐☆☆'),'nothing played: one star, '+$('#end').textContent);
$('#end').click();check($('#end').hidden,'again starts over');
$('#modes [data-k=auto]').click();run(60*70);check($('#end').textContent.startsWith('⭐⭐⭐'),'the demo ends with three stars');$('#end').click();check($('#modes [data-k=learn]').getAttribute('aria-pressed')==='true','after the demo it is the child who plays');
size=[844,340];$('#fs').click();run(5);check($('#ph').className==='full','full screen');d.dispatchEvent(new w.Event('x'));$('#bFull').click();check($('#ph').className==='','leaves full screen');
$('#bPlay').click();run(3);check($('#say').textContent==='עצור','pause');$('#bSnd').click();$('#bRst').click();
$('#pick [data-k=world]').click();check($('#msg').textContent.includes('ראשון: שביל')&&$('#msg').textContent.includes('Flow'),'the first moves on: '+$('#msg').textContent);$('#first [data-k=birds]').click();check($('#msg').textContent.includes('ראשון: ציפורים'),'first chosen');$('#style [data-k=""]').click();check($('#msg').textContent.includes('ציור: בקוד'),'style chosen');
for(const k of['notes','birds'])$(`#pick [data-k=${k}]`).click();check($('#msg').textContent.startsWith('לא לבנות'),'none');check($('#kb')===null,'the size is written');
console.log(ok,'checks passed',errs.length?'\n'+[...new Set(errs)].join('\n'):'no errors');process.exit(errs.length?1:0);
