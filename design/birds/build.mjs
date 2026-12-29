// node build.mjs [out folder] -> the page, with the old birds next to the new ones
import fs from 'fs';import {songs} from '../play/songs.mjs';
const O=process.argv[2]||'out',P='../play/',rd=f=>fs.readFileSync(f,'utf8');
const L=(await songs(process.cwd()+'/../..')).map(s=>JSON.stringify(s)).join(',\n');
const code=[P+'engine.js',P+'looks.js','base.js','origami.js','neon.js','flamingo.js','pixel.js'].map(rd).join('\n');
fs.mkdirSync(O+'/art',{recursive:true});for(const f of['art.js','birds.webp','meadow.webp','meadow-sky.webp'])fs.copyFileSync(P+'art/'+f,O+'/art/'+f);
fs.writeFileSync(O+'/index.html',rd('page.html').replace('/*CODE*/',()=>code).replace('/*SONGS*/[]',()=>`[${L}]`));console.log(O);
