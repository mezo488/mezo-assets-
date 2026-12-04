globalThis.self = globalThis;
import * as THREE from './three.module.js';
import {GLTFLoader} from './jsm/loaders/GLTFLoader.js';
import fs from 'fs';
const b = fs.readFileSync('Xbot.glb');
const ab = b.buffer.slice(b.byteOffset, b.byteOffset+b.byteLength);
const g = await new Promise((res,rej)=>new GLTFLoader().parse(ab,'',res,rej));
const root = g.scene; root.updateMatrixWorld(true);
const B = {}; root.traverse(o=>{ if(o.isBone) B[o.name.replace('mixamorig','')] = o; });
const P = n => { const v = new THREE.Vector3(); B[n].getWorldPosition(v); return v; };
const sc = new THREE.Vector3(); root.getWorldScale(sc);
// bind pose
const hip0 = P('Hips').y, foot0 = Math.min(P('LeftFoot').y,P('RightFoot').y);
console.log('scale', sc.x, 'hipsY', hip0, 'footY', foot0, 'legLen', P('LeftUpLeg').y-P('LeftFoot').y);
const MYHIP = 0.83;
const mixer = new THREE.AnimationMixer(root);
function ang(a, bb){ const d = bb.clone().sub(a); return Math.atan2(d.z, -d.y); } // forward swing of a downward limb
function angUp(a, bb){ const d = bb.clone().sub(a); return Math.atan2(d.z, -d.y); }
function bake(name, N){
  const clip = g.animations.find(c=>c.name===name);
  mixer.stopAllAction(); const act = mixer.clipAction(clip); act.play();
  const frames = []; const feet=[];
  // standing reference hips height from first frame mean
  for (let i=0;i<N;i++){
    mixer.setTime(clip.duration*i/N); root.updateMatrixWorld(true);
    const hips=P('Hips'), sp2=P('Spine2'), hd=P('Head');
    const out = {};
    const side = (S)=>{
      const ul=P(S+'UpLeg'), lg=P(S+'Leg'), ft=P(S+'Foot');
      const th=ang(ul,lg), sh=ang(lg,ft);
      const ar=P(S+'Arm'), fa=P(S+'ForeArm'), hn=P(S+'Hand');
      // arm hangs down: forward angle
      const a1=ang(ar,fa), a2=ang(fa,hn);
      const latUp = (fa.x-ar.x)*(S==='Left'?1:-1); // outward lateral
      return {hip:-th, knee:-(sh-th), sh:-a1, el:-(a2-a1), shz: Math.atan2(latUp, -(fa.y-ar.y)), foot: ft, ftY: ft.y};
    };
    const L=side('Left'), R=side('Right');
    // lean: spine direction hips->spine2 forward
    const d = sp2.clone().sub(hips); const lean = Math.atan2(d.z, d.y);
    // twist: shoulder line vs hip line yaw
    const sL=P('LeftArm'), sR=P('RightArm'), hL=P('LeftUpLeg'), hR=P('RightUpLeg');
    const yawS=Math.atan2(sL.z-sR.z, sL.x-sR.x), yawH=Math.atan2(hL.z-hR.z, hL.x-hR.x);
    const roll = Math.atan2(sL.y-sR.y, sL.x-sR.x);
    frames.push({R,L,lean, twist: yawH-yawS, roll, hipsY: hips.y, hipsZ: hips.z, hipsX: hips.x});
  }
  // ground speed: stance foot z motion relative to hips
  let sum=0, cnt=0; const dtF = clip.duration/N;
  for (let i=0;i<N;i++){ const a=frames[i], c=frames[(i+1)%N];
    for (const S of ['L','R']){
      const f0=a[S].foot, f1=c[S].foot; const y0=a[S].ftY;
      const minY=Math.min(...frames.map(f=>f[S].ftY));
      if (y0 < minY+0.04){ const dz=(f1.z-c.hipsZ)-(f0.z-a.hipsZ); sum += -dz/dtF; cnt++; }
    }
  }
  const V = (sum/cnt)*(MYHIP/hip0*1.0);
  const meanHips = frames.reduce((s,f)=>s+f.hipsY,0)/N;
  // phase offset: forward-most right thigh
  let best=0; for(let i=0;i<N;i++) if(frames[i].R.hip < frames[best].R.hip) best=i; // most negative = forward
  console.log(name, 'dur', clip.duration, 'V(my units m/s)', V.toFixed(2), 'meanHips', meanHips.toFixed(3), 'fwdIdx', best);
  const rnd = x=>Math.round(x*1000)/1000;
  return { dur: clip.duration, V, fwdIdx: best, N,
    f: frames.map(f=>[ f.R.hip,f.L.hip,f.R.knee,f.L.knee,f.R.sh,f.L.sh,f.R.el,f.L.el,f.R.shz,f.L.shz, f.lean, f.twist, f.roll, (f.hipsY-meanHips)*(MYHIP/hip0) ].map(rnd)) };
}
const out = { run: bake('run',40), walk: bake('walk',40), idle: bake('idle',40) };
fs.writeFileSync('mocap.json', JSON.stringify(out));
const r = out.run.f; console.log('run hipR range', Math.min(...r.map(x=>x[0])), Math.max(...r.map(x=>x[0])), 'kneeR', Math.min(...r.map(x=>x[2])), Math.max(...r.map(x=>x[2])), 'sh', Math.min(...r.map(x=>x[4])), Math.max(...r.map(x=>x[4])), 'lean', r[0][10], 'bob', Math.min(...r.map(x=>x[13])), Math.max(...r.map(x=>x[13])));
