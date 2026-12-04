// node capture.js START COUNT PORT OUTDIR  : deterministic 30 fps capture (fixed timestep), replays the scripted match from frame 0 each run
const { spawn } = require('child_process'); const fs = require('fs');
const [,, START='0', COUNT='20', PORT='9500', OUT='/tmp/capf'] = process.argv; const S0 = +START, N = +COUNT;
const W = +(process.env.W||1280), H = +(process.env.H||720);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL = 'file:///downloads/football3d/play.html?home=eg_001&away=eg_003&auto=1&speed=0&seed=21&diff=0.25&style=cinematic';
const BOT = (R) => `(function(){
 var sim=__sim,G=sim.G,inp=sim.input,b=G.ball;
 if(!window.__bt){window.__bt={shoot:0,passAt:0,f:0};sim.human='home';sim.autoCtrl(true);}
 var T=window.__bt;T.f++;var me=G.byId[G.ctrl],own=b.owner===me.idx,t=sim.t;
 inp.sprint=false;inp.passPress=false;inp.shootUp=false;
 if(sim.state==='restart'){ if(T.f>45) inp.passPress=true; }
 else if(sim.state==='play'){
  var gx=52.5,tx=gx,tz=0;
  if(!own){tx=b.x;tz=b.z;}
  else{ var best=null,bd=99;G.players.forEach(function(p){if(p.team==='away'&&p.role!=='GK'){var d=Math.hypot(p.x-me.x,p.z-me.z);if(p.x>me.x-1&&d<bd){bd=d;best=p;}}});
    if(best&&bd<7){tz=me.z+(best.z>me.z?-1:1)*8;tx=me.x+6;}
    else{tz=me.z*0.7;}
  }
  var dx=tx-me.x,dz=tz-me.z,L=Math.hypot(dx,dz)||1;inp.mx=dx/L;inp.mz=dz/L;inp.sprint=L>3&&sim.G.stam>0.2;
  if(own){
    var dg=Math.hypot(gx-me.x,me.z);
    if(!inp.shootDown&&dg<26&&me.x>20&&!me.pend){inp.shootDown=true;T.shoot=0;}
    if(inp.shootDown){T.shoot++;if(T.shoot>14){inp.shootDown=false;inp.shootUp=true;}}
    else if(T.f-T.passAt>110&&dg>32){var mates=G.players.filter(function(p){return p.team==='home'&&p!==me&&p.role!=='GK'&&p.x>me.x+4});if(mates.length){inp.mx=mates[0].x-me.x;inp.mz=mates[0].z-me.z;var ll=Math.hypot(inp.mx,inp.mz)||1;inp.mx/=ll;inp.mz/=ll;inp.passPress=true;T.passAt=T.f;}}
  }
 } else {inp.mx=inp.mz=0;}
 var q=function(c,on){var e=document.querySelector('.btn.'+c);if(e)e.classList.toggle('pressed',!!on)};
 q('shoot',inp.shootDown);q('pass',inp.passPress);q('sprint',inp.sprint);
 window.__advance(1/30); if(T.f>1) G.camSnap=false;
 if(${R}) window.__scene.render(sim.t);
 return JSON.stringify([T.f,sim.state,G.score,G.clockText]);
})()`;
(async () => {
  const profile = '/tmp/chrome-cap-' + process.pid; fs.mkdirSync(profile, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });
  const chrome = spawn('/usr/bin/google-chrome', ['--headless=new','--disable-gpu','--enable-unsafe-swiftshader','--hide-scrollbars','--mute-audio','--no-first-run','--disable-extensions','--force-device-scale-factor=1',`--window-size=${W},${H}`,'--allow-file-access-from-files','--user-data-dir='+profile,'--remote-debugging-port='+PORT,'about:blank'], { stdio: 'ignore' });
  let ws_url; for (let i=0;i<80;i++){ await sleep(250); try{ const l=await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p=l.find(t=>t.type==='page'); if(p){ws_url=p.webSocketDebuggerUrl;break;} }catch(e){} }
  const ws = new WebSocket(ws_url); await new Promise(r=>ws.addEventListener('open',r));
  let id=0; const pend=new Map(); ws.addEventListener('message',e=>{const m=JSON.parse(e.data); if(m.id&&pend.has(m.id)){pend.get(m.id)(m.result);pend.delete(m.id);}});
  const send=(method,params)=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params:params||{}}));});
  const ev=async ex=>(await send('Runtime.evaluate',{expression:ex,returnByValue:true,awaitPromise:true})).result;
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:W,height:H,deviceScaleFactor:1,mobile:!!process.env.MOB});
  await send('Page.addScriptToEvaluateOnNewDocument',{source:'window.requestAnimationFrame=function(){return 0};'});
  await send('Page.navigate',{url:URL});
  for(let i=0;i<100;i++){ const r=await ev('window.__ready===true&&!!window.__sim'); if(r.value) break; await sleep(200); }
  await ev('document.getElementById("cmStart").style.display="none"'); await sleep(500);
  let last='';
  for (let f=0; f<S0+N; f++) {
    const r = await ev(BOT(f>=S0)); last = r.value;
    if (f >= S0) { await new Promise(r=>setTimeout(r,30)); const shot = await send('Page.captureScreenshot',{format:'jpeg',quality:88}); fs.writeFileSync(OUT+'/f'+String(f).padStart(4,'0')+'.jpg', Buffer.from(shot.data,'base64')); }
  }
  console.log('done', S0, N, last);
  ws.close(); chrome.kill('SIGKILL'); await sleep(200); process.exit(0);
})();
