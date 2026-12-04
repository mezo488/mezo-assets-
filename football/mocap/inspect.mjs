import * as THREE from './three.module.js';
import {GLTFLoader} from './jsm/loaders/GLTFLoader.js';
import fs from 'fs';
for (const f of ['Xbot.glb','Soldier.glb']) {
  const b = fs.readFileSync(f);
  const ab = b.buffer.slice(b.byteOffset, b.byteOffset+b.byteLength);
  await new Promise((res,rej)=>new GLTFLoader().parse(ab,'',g=>{
    console.log(f, g.animations.map(a=>a.name+':'+a.duration.toFixed(2)+'s/'+a.tracks.length));
    const bones=[]; g.scene.traverse(o=>{if(o.isBone)bones.push(o.name)}); console.log(bones.slice(0,70).join(' '));
    res();},rej));
}
