globalThis.self = globalThis;
globalThis.ProgressEvent = class extends Event { constructor(t,i){ super(t); Object.assign(this,i||{}); } };
import * as THREE from './three.module.js';
import {GLTFLoader} from './jsm/loaders/GLTFLoader.js';
import fs from 'fs';
const Q='../quat/';
// strip images/textures so node can parse the character without decoding PNGs
const cj = JSON.parse(fs.readFileSync(Q+'Superhero_Male_FullBody.gltf','utf8'));
delete cj.images; delete cj.textures; delete cj.samplers;
cj.materials.forEach(m=>{ const p=m.pbrMetallicRoughness||{}; delete p.baseColorTexture; delete p.metallicRoughnessTexture; delete m.normalTexture; });
const bin = fs.readFileSync(Q+'Superhero_Male_FullBody.bin');
cj.buffers[0].uri = 'data:application/octet-stream;base64,'+bin.toString('base64');
const parse = (ab)=>new Promise((res,rej)=>new GLTFLoader().parse(ab,'',res,rej));
const chG = await parse(JSON.stringify(cj));
const ub = fs.readFileSync(Q+'UAL1_Standard.glb');
const anG = await parse(ub.buffer.slice(ub.byteOffset, ub.byteOffset+ub.byteLength));
// ---- skeleton from character
let skinned=[]; chG.scene.traverse(o=>{ if(o.isSkinnedMesh) skinned.push(o); });
console.log('skinned meshes', skinned.map(s=>s.name+':'+s.geometry.attributes.position.count));
const sk = skinned[0].skeleton; const bones = sk.bones;
const idx = {}; bones.forEach((b,i)=>idx[b.name]=i);
chG.scene.updateMatrixWorld(true);
const bind = bones.map(b=>({n:b.name, p: b.parent && b.parent.isBone ? idx[b.parent.name] : -1, pos:b.position.toArray().map(v=>+v.toFixed(5)), q:b.quaternion.toArray().map(v=>+v.toFixed(5))}));
const inv = sk.boneInverses.map(m=>m.elements.map(v=>+v.toFixed(5)));
// world rest positions (in the skinned mesh space)
const wpos = bones.map(b=>{const v=new THREE.Vector3(); b.getWorldPosition(v); return v;});
const rootScale = new THREE.Vector3(); chG.scene.getWorldScale(rootScale);
console.log('bones', bones.length, 'scale', rootScale.x, 'pelvisY', wpos[idx['pelvis']].y, 'footY', wpos[idx['foot_l']].y);
// ---- geometry regions
const KNEE=0.5, SHORTS_Y=0.64, SOCK_Y=0.36;
const cls = (bn, y)=>{
  if(/^(foot|ball)_/.test(bn)) return 'boot';
  if(/^calf_/.test(bn)) return y<SOCK_Y ? 'sock':'skin';
  if(/^thigh_/.test(bn)) return y>SHORTS_Y ? 'shorts':'skin';
  if(bn==='pelvis') return 'shorts';
  if(/^(spine_0|clavicle_|upperarm_)/.test(bn)) return 'shirt';
  return 'skin';
};
const regs = { skin:{p:[],n:[],uv:[],si:[],sw:[],idx:[],map:new Map()}, kit:{p:[],n:[],c:[],si:[],sw:[],idx:[],map:new Map()} };
const mesh = skinned.find(s=>s.geometry.attributes.position.count>5000);
function dump(m, hairMode){
  const g=m.geometry, P=g.attributes.position, N=g.attributes.normal, U=g.attributes.uv, SI=g.attributes.skinIndex, SW=g.attributes.skinWeight;
  const ix=g.index.array, names = m.skeleton.bones.map(b=>b.name);
  const dom = (v)=>{ let bi=0,bw=-1; for(let k=0;k<4;k++){ if(SW.getComponent(v,k)>bw){bw=SW.getComponent(v,k);bi=SI.getComponent(v,k);} } return names[bi]; };
  const vcls = []; for(let v=0;v<P.count;v++) vcls.push(cls(dom(v), P.getY(v)));
  const cnt={};
  for(let t=0;t<ix.length;t+=3){
    const cs=[vcls[ix[t]],vcls[ix[t+1]],vcls[ix[t+2]]];
    let c=cs[0]; if(cs[1]===cs[2]) c=cs[1];
    cnt[c]=(cnt[c]||0)+1;
    const R = c==='skin'?regs.skin:regs.kit;
    for(let k=0;k<3;k++){ const v=ix[t+k], key=(R===regs.skin)?v:v+':'+c;
      let id=R.map.get(key);
      if(id===undefined){ id=R.p.length/3; R.map.set(key,id);
        R.p.push(P.getX(v),P.getY(v),P.getZ(v)); R.n.push(N.getX(v),N.getY(v),N.getZ(v));
        if(R===regs.skin) R.uv.push(U.getX(v),U.getY(v)); else R.c.push(c);
        for(let q=0;q<4;q++){ R.si.push(idx[names[SI.getComponent(v,q)]]); R.sw.push(SW.getComponent(v,q)); } }
      R.idx.push(id);
    }
  }
  console.log(m.name, cnt, 'verts skin/kit', regs.skin.p.length/3, regs.kit.p.length/3);
}
dump(mesh,false);
const r5=a=>a.map(v=>+v.toFixed(4));
const R=(o)=>({p:r5(o.p),n:r5(o.n),si:o.si,sw:r5(o.sw),idx:o.idx,...(o.uv?{uv:r5(o.uv)}:{}),...(o.c?{c:o.c}:{})});
// ---- animations from UAL, retargeted by bone name
const ar = anG.scene; let ask=null; ar.traverse(o=>{ if(o.isSkinnedMesh) ask=o; });
const aB = {}; ask.skeleton.bones.forEach(b=>aB[b.name]=b);
const mixer = new THREE.AnimationMixer(ar);
const WANT = {idle:'Idle_Loop', walk:'Walk_Loop', jog:'Jog_Fwd_Loop', sprint:'Sprint_Loop', dance:'Dance_Loop', roll:'Roll', jumpStart:'Jump_Start', jumpLoop:'Jump_Loop', jumpLand:'Jump_Land', hit:'Hit_Chest', crouch:'Crouch_Idle_Loop'};
const FPS=30, anims={};
const TRACKED = bones.map(b=>b.name).filter(n=>!/^(index|middle|pinky|ring|thumb)_/.test(n) && aB[n]);
for (const [k,name] of Object.entries(WANT)) {
  const clip = anG.animations.find(c=>c.name===name); if(!clip){ console.log('missing',name); continue; }
  const N = Math.max(2, Math.round(clip.duration*FPS));
  mixer.stopAllAction(); const act=mixer.clipAction(clip); act.play();
  const frames=[];
  for(let i=0;i<N;i++){
    mixer.setTime(clip.duration*i/N);
    const f=[]; for(const n of TRACKED){ const b=aB[n]; f.push(...b.quaternion.toArray().map(v=>+v.toFixed(4))); }
    const pel=aB['pelvis']; f.push(...pel.position.toArray().map(v=>+v.toFixed(4)));
    frames.push(f);
  }
  anims[k]={dur:+clip.duration.toFixed(4),N,frames};
  // stride speed estimate: foot travel
}
const rmB = fs.readFileSync(Q+'UAL1_Standard_RM.glb'); const rmG = await parse(rmB.buffer.slice(rmB.byteOffset, rmB.byteOffset+rmB.byteLength));
let rsk=null; rmG.scene.traverse(o=>{ if(o.isSkinnedMesh) rsk=o; }); const rB={}; rsk.skeleton.bones.forEach(b=>rB[b.name]=b); const rmix=new THREE.AnimationMixer(rmG.scene);
for (const [k,name] of Object.entries(WANT)) { const clip=rmG.animations.find(c=>c.name===name); if(!clip||!anims[k]) continue; rmix.stopAllAction(); rmix.clipAction(clip).play(); rmix.setTime(0); const a0=rB['root'].position.clone(); rmix.setTime(clip.duration*0.999); const a1=rB['root'].position.clone(); const d=a1.clone().sub(a0); anims[k].speed=+(Math.hypot(d.x,d.z)/(clip.duration*0.999)).toFixed(3); console.log(k,'speed',anims[k].speed,'dur',clip.duration.toFixed(2)); }
const hairParts = {};
for (const hn of ['Hair_Buzzed','Hair_SimpleParted','Hair_Beard']) {
  const hj = JSON.parse(fs.readFileSync(Q+'hair/'+hn+'.gltf','utf8')); delete hj.images; delete hj.textures; delete hj.samplers;
  hj.materials.forEach(m=>{ const p=m.pbrMetallicRoughness||{}; delete p.baseColorTexture; delete m.normalTexture; });
  hj.buffers[0].uri='data:application/octet-stream;base64,'+fs.readFileSync(Q+'hair/'+hn+'.bin').toString('base64');
  const hg = await parse(JSON.stringify(hj)); const ps=[]; hg.scene.updateMatrixWorld(true);
  hg.scene.traverse(o=>{ if(o.isMesh) ps.push(o); });
  const P=[],Nn=[],I=[]; let off=0;
  ps.forEach(m=>{ const g=m.geometry.clone(); g.applyMatrix4(m.matrixWorld); const p=g.attributes.position,n=g.attributes.normal; for(let v=0;v<p.count;v++){P.push(p.getX(v),p.getY(v),p.getZ(v));Nn.push(n.getX(v),n.getY(v),n.getZ(v));} const ix=g.index?Array.from(g.index.array):[...Array(p.count).keys()]; ix.forEach(i=>I.push(i+off)); off+=p.count; });
  hairParts[hn]={p:r5(P),n:r5(Nn),idx:I}; console.log(hn, P.length/3, 'verts', I.length/3,'tris');
}
const outObj = { bones:bind, inv, tracked:TRACKED.map(n=>idx[n]), skin:R(regs.skin), kit:R(regs.kit), anims, pelvisBind: bind[idx['pelvis']].pos, hair: hairParts, headIdx: idx['Head'] };
fs.writeFileSync(Q+'quat_char.json', JSON.stringify(outObj)); fs.writeFileSync(Q+'quat_char.js', 'var QUAT='+JSON.stringify(outObj)+';');
console.log('written', (fs.statSync(Q+'quat_char.json').size/1024).toFixed(0)+' KB', 'tracked', TRACKED.length);
