// node build.mjs [repo] [out] -> one html file. The songs come from the repo.
import fs from 'fs';import path from 'path';import {songs} from './songs.mjs';
const R=path.resolve(process.argv[2]||'../..'),O=process.argv[3]||'out/index.html';
const L=(await songs(R)).map(s=>JSON.stringify(s)).join(',\n');
const h=fs.readFileSync('page.html','utf8').replace('/*ENGINE*/',()=>fs.readFileSync('engine.js','utf8')).replace('/*LOOKS*/',()=>fs.readFileSync('looks.js','utf8')).replace('/*SONGS*/[]',()=>`[${L}]`);
const D=path.dirname(O)+'/art';fs.mkdirSync(D,{recursive:true});let kb=0;for(const f of fs.readdirSync('art')){fs.copyFileSync('art/'+f,D+'/'+f);kb+=fs.statSync('art/'+f).size/1024}
fs.writeFileSync(O,h.replace('<p id="kb"></p>',`<p>כל התמונות יחד הן ${Math.round(kb)} קילובייט, פחות מתמונה אחת שהטלפון מצלם. הן נטענות פעם אחת ונשמרות.</p>`));console.log(O,h.length);
