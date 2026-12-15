import * as tf from '@tensorflow/tfjs';
import fs from 'fs';
import { BasicPitch, outputToNotesPoly, addPitchBendsToNoteEvents, noteFramesToTime } from '@spotify/basic-pitch';
import { simplify, removeOvertones, topNotes } from '/home/claude/keyfall/src/simplify.js';
const S=process.argv[2], dir='/home/claude/keyfall/node_modules/@spotify/basic-pitch/model/';
const mj=JSON.parse(fs.readFileSync(dir+'model.json'));
const bin=fs.readFileSync(dir+mj.weightsManifest[0].paths[0]);
const model=tf.loadGraphModel(tf.io.fromMemory({modelTopology:mj.modelTopology,weightSpecs:mj.weightsManifest[0].weights,weightData:bin.buffer.slice(bin.byteOffset,bin.byteOffset+bin.length),format:mj.format,generatedBy:mj.generatedBy,convertedBy:mj.convertedBy}));
const bp=new BasicPitch(model);
const songs=JSON.parse(fs.readFileSync(S+'/songs7.json','utf8'));
function f1(ref,est){let hit=0;const used=new Set();for(const [m,t] of ref){const j=est.findIndex((e,i)=>!used.has(i)&&e.m===m&&Math.abs(e.t-t)<.08);if(j>=0){used.add(j);hit++}}const p=hit/Math.max(1,est.length),r=hit/ref.length;return{p,r,f:2*p*r/Math.max(1e-9,p+r)}}
for(const [file,name] of [['sheep','השה הקטן'],['joy','שיר השמחה']]){
  const raw=fs.readFileSync(`${S}/${file}.f32`);const audio=new Float32Array(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.length));
  const frames=[],onsets=[],contours=[];const t0=Date.now();
  await bp.evaluateModel(audio,(f,o,c)=>{frames.push(...f);onsets.push(...o);contours.push(...c)},()=>{});
  const ev=noteFramesToTime(addPitchBendsToNoteEvents(contours,outputToNotesPoly(frames,onsets,0.5,0.3,7)));
  const notes=ev.map(e=>({m:e.pitchMidi,t:e.startTimeSeconds,d:e.durationSeconds,a:e.amplitude}));
  const ref=songs[name];
  const mel=topNotes(removeOvertones(notes));
  const raw1=f1(ref,notes),m1=f1(ref,mel);
  console.log(file,'secs',((Date.now()-t0)/1000).toFixed(0),'| raw F1',raw1.f.toFixed(2),'| melody F1',m1.f.toFixed(2),'P',m1.p.toFixed(2),'R',m1.r.toFixed(2),
   '| easy notes',simplify(notes,'easy').length,'range',(a=>Math.min(...a)+'-'+Math.max(...a))(simplify(notes,'easy').map(n=>n.m)));
}
