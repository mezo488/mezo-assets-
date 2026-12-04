// node play_driver.js "URL" OUTDIR PORT "advance,advance,..."  -> screenshots after each cumulative advance (sim seconds)
const { spawn } = require('child_process'); const fs = require('fs');
const [,, URL_PAGE, OUT, PORT='9444', ADV='2,6,10'] = process.argv;
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const profile = '/tmp/chrome-play-' + process.pid; fs.mkdirSync(profile, { recursive: true }); fs.mkdirSync(OUT, { recursive: true });
  const chrome = spawn('/usr/bin/google-chrome', ['--headless=new','--disable-gpu','--enable-unsafe-swiftshader','--hide-scrollbars','--mute-audio','--no-first-run','--disable-extensions','--force-device-scale-factor=1','--window-size=${process.env.W||1280},${process.env.H||720}','--allow-file-access-from-files','--user-data-dir='+profile,'--remote-debugging-port='+PORT,'about:blank'], { stdio: 'ignore' });
  let ws_url; for (let i=0;i<80;i++){ await sleep(250); try{ const l=await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); const p=l.find(t=>t.type==='page'); if(p){ws_url=p.webSocketDebuggerUrl;break;} }catch(e){} }
  const ws = new WebSocket(ws_url); await new Promise(r=>ws.addEventListener('open',r));
  let id=0; const pend=new Map(); ws.addEventListener('message',e=>{const m=JSON.parse(e.data); if(m.id&&pend.has(m.id)){pend.get(m.id)(m.result);pend.delete(m.id);} if(m.method==='Runtime.exceptionThrown') console.log('EXC',JSON.stringify(m.params.exceptionDetails).slice(0,300)); if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error') console.log('CONSOLE',JSON.stringify(m.params.args).slice(0,300));});
  const send=(method,params)=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params:params||{}}));});
  const ev=async ex=>(await send('Runtime.evaluate',{expression:ex,returnByValue:true,awaitPromise:true})).result;
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride',{width:+(process.env.W||1280),height:+(process.env.H||720),deviceScaleFactor:1,mobile:!!process.env.MOB});
  await send('Page.navigate',{url:URL_PAGE});
  for(let i=0;i<100;i++){ const r=await ev('(window.__ready===true&&!!window.__sim)||window.__squadReady===true'); if(r.value) break; await sleep(200); }
  let n=0;
  for (const a of ADV.split(',')) {
    if (a.startsWith('js:')) { await ev(a.slice(3)); continue; }
    if (a.startsWith('jsf:')) { await ev(fs.readFileSync(a.slice(4),'utf8')); continue; }
    if (a.startsWith('wait:')) { await sleep(+a.slice(5)); await ev('1'); } else
    await ev(`window.__advance&&window.__advance(${+a})`); await sleep(400);
    const ri = await ev("window.__scene ? JSON.stringify([window.__scene.renderer.info.render,window.__skinTris]) : 'noscene'"); console.log("RENDERINFO", ri.value);
    const info = await ev('window.__sim ? JSON.stringify({t:__sim.t.toFixed(1),state:__sim.state,score:__sim.G.score,clock:__sim.G.clockText,ctrl:__sim.G.ctrl,err:window.__err||""}) : window.__err||"ok"');
    const shot = await send('Page.captureScreenshot',{format:'png'});
    const f = OUT + '/p' + String(n++).padStart(2,'0') + '.png'; fs.writeFileSync(f, Buffer.from(shot.data,'base64')); console.log(f, info.value);
  }
  ws.close(); chrome.kill('SIGKILL'); await sleep(200); process.exit(0);
})();
