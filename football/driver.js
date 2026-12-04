// Headless render driver: drives the scene page over CDP and captures PNG frames.
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const URL_PAGE = process.argv[2];
const START = parseInt(process.argv[3], 10);
const END = parseInt(process.argv[4], 10);     // exclusive
const OUTDIR = process.argv[5];
const PORT = parseInt(process.argv[6] || '9333', 10);
const FPS = 30;

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

class CDP {
  constructor(ws) {
    this.ws = ws; this.id = 0; this.pending = new Map(); this.events = new Map();
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(JSON.stringify(msg.error)));
        else resolve(msg.result);
      } else if (msg.method) {
        const h = this.events.get(msg.method);
        if (h) h(msg.params);
      }
    });
  }
  send(method, params) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params: params || {} }));
    });
  }
  once(method) {
    return new Promise((resolve) => { this.events.set(method, resolve); });
  }
}

async function main() {
  const profile = '/tmp/chrome-prof-' + process.pid;
  fs.mkdirSync(profile, { recursive: true });
  const chrome = spawn('/usr/bin/google-chrome', [
    '--headless=new',
    '--disable-gpu',
    '--enable-unsafe-swiftshader',
    '--hide-scrollbars',
    '--mute-audio',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-extensions',
    '--disable-background-timer-throttling',
    '--disable-renderer-backgrounding',
    '--force-device-scale-factor=1',
    '--window-size=1280,720',
    '--allow-file-access-from-files',
    '--user-data-dir=' + profile,
    '--remote-debugging-port=' + PORT,
    'about:blank'
  ], { stdio: ['ignore', 'ignore', 'ignore'] });

  let wsUrl = null;
  for (let i = 0; i < 80; i++) {
    await sleep(250);
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/list`);
      const list = await res.json();
      const page = list.find(t => t.type === 'page');
      if (page && page.webSocketDebuggerUrl) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch (e) { /* not up yet */ }
  }
  if (!wsUrl) { console.error('FAIL: chrome devtools not reachable'); chrome.kill('SIGKILL'); process.exit(1); }

  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.addEventListener('open', res); ws.addEventListener('error', rej); });
  const cdp = new CDP(ws);

  await cdp.send('Page.enable');
  await cdp.send('Runtime.enable');
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1280, height: 720, deviceScaleFactor: 1, mobile: false
  });

  const loaded = cdp.once('Page.loadEventFired');
  await cdp.send('Page.navigate', { url: URL_PAGE });
  await Promise.race([loaded, sleep(15000)]);

  // wait for the scene + fonts
  let ready = false;
  for (let i = 0; i < 100; i++) {
    const r = await cdp.send('Runtime.evaluate', {
      expression: 'window.__ready === true && typeof window.renderFrame === "function"',
      returnByValue: true
    });
    if (r.result && r.result.value === true) { ready = true; break; }
    await sleep(200);
  }
  if (!ready) {
    const err = await cdp.send('Runtime.evaluate', { expression: 'String(window.__err||"not ready")', returnByValue: true });
    console.error('FAIL: page not ready: ' + (err.result && err.result.value));
    chrome.kill('SIGKILL'); process.exit(1);
  }

  // console errors surface here
  const errCheck = await cdp.send('Runtime.evaluate', {
    expression: 'String(window.__err||"")', returnByValue: true
  });
  if (errCheck.result.value) console.error('PAGE ERROR: ' + errCheck.result.value);

  const list = String(process.argv[4]).includes(',') ? String(process.argv[4]).split(',').map(Number) : null;
  const frames = list || Array.from({ length: END - START }, (_, i) => START + i);
  const t0 = Date.now();
  let n = 0;
  for (const f of frames) {
    const t = f / FPS;
    await cdp.send('Runtime.evaluate', { expression: `window.renderFrame(${t})`, returnByValue: true });
    const shot = await cdp.send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
    const file = path.join(OUTDIR, 'f' + String(f).padStart(5, '0') + '.png');
    fs.writeFileSync(file, Buffer.from(shot.data, 'base64'));
    n++;
  }
  const dt = (Date.now() - t0) / 1000;
  console.log(`rendered ${n} frames in ${dt.toFixed(1)}s (${(dt / n * 1000).toFixed(0)} ms/frame)`);

  ws.close();
  chrome.kill('SIGKILL');
  await sleep(300);
  process.exit(0);
}

main().catch(e => { console.error('FAIL', e); process.exit(1); });
