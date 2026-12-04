/* Kira Football: playable match wiring (input, loop, audio, commentary, banners). Simulation lives in game_core.js. */
(function () {
  var Q = new URLSearchParams(location.search);
  var auto = Q.get('auto') === '1';
  var teams = window.KF_TEAMS || {};
  var homeId = Q.get('home'), awayId = Q.get('away');
  function strOf(id, d) { return teams[id] && teams[id].strength || d; }
  var roster = {}, homeForm = '4-4-2', awayForm = '4-4-2';
  try {
    var Id = window.Identity; try { if (window.parent !== window && window.parent.Identity) Id = window.parent.Identity; } catch (e) {}
    if (Id && homeId && awayId && window.KFSquad) {
      ['home', 'away'].forEach(function (side) {
        var tid = side === 'home' ? homeId : awayId, sq = KFSquad.squadFor(tid, Id.players(tid), strOf(tid, 0.75));
        var lu = side === 'home' ? KFSquad.load(tid, sq) : { form: '4-4-2', xi: KFSquad.autoPick(sq, '4-4-2') };
        if (side === 'home') homeForm = lu.form; else awayForm = lu.form;
        roster[side] = KFSquad.roster(sq, lu);
        if (side === 'home' && homeId === 'dream') { try { var dm = JSON.parse(localStorage.getItem('kf_dream_match')); if (dm && dm.roster && dm.roster.length === 11) { roster.home = dm.roster; homeForm = dm.form; window.__tacH = dm.tac; } } catch (e2) {} }
      });
    }
  } catch (e) { window.__rosterErr = String(e); }
  var diff = parseFloat(Q.get('diff') || '0.5');
  var sim = new KFGame.Sim({ seed: parseInt(Q.get('seed') || String(Date.now() % 100000), 10), halfLen: parseFloat(Q.get('len') || '120'), human: auto ? null : 'home',
    homeStr: strOf(homeId, 0.8), awayStr: strOf(awayId, 0.76), difficulty: diff, tacH: window.__tacH, tacA: Q.get('atac') || 'balanced', roster: roster, homeForm: homeForm, awayForm: awayForm });
  window.__sim = sim; window.__G = sim.G;

  /* ---- fit the fixed 1280x720 stage to any screen ---- */
  var stage = document.getElementById('stage');
  function fit() {
    var s = Math.min(innerWidth / 1280, innerHeight / 720);
    stage.style.transformOrigin = '0 0'; stage.style.transform = 'scale(' + s + ')';
    stage.style.position = 'absolute'; stage.style.left = ((innerWidth - 1280 * s) / 2) + 'px'; stage.style.top = ((innerHeight - 720 * s) / 2) + 'px';
    document.body.style.margin = '0'; document.body.style.background = '#05070a'; document.body.style.overflow = 'hidden';
  }
  addEventListener('resize', fit); fit();
  function stagePt(e) { var r = stage.getBoundingClientRect(), s = r.width / 1280; return [(e.clientX - r.left) / s, (e.clientY - r.top) / s]; }

  /* ---- input ---- */
  var inp = sim.input, keys = {}, touchStick = [0, 0];
  function recompute() {
    var mx = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
    var mz = (keys.ArrowDown || keys.KeyS ? 1 : 0) - (keys.ArrowUp || keys.KeyW ? 1 : 0);
    if (mx || mz) { inp.mx = mx; inp.mz = mz; } else { inp.mx = touchStick[0]; inp.mz = touchStick[1]; }
    inp.sprint = !!(keys.ShiftLeft || keys.ShiftRight || sprintTouch);
  }
  var sprintTouch = false;
  addEventListener('keydown', function (e) {
    if (e.repeat) return; keys[e.code] = true;
    if (e.code === 'Space' || e.code === 'KeyJ') { inp.passPress = true; e.preventDefault(); }
    if (e.code === 'KeyF') inp.skillPress = true; if (e.code === 'KeyQ') inp.lobPress = true; if (e.code === 'KeyE') inp.thruLobPress = true; if (e.code === 'KeyV') inp.thruPress = true;
    if (e.code === 'KeyK' || e.code === 'KeyL') { inp.shootDown = true; if (!sim.shootHold) sim.shootHold = 0.001; }
    if (e.code === 'KeyC') inp.switchPress = true;
    recompute();
  });
  addEventListener('keyup', function (e) {
    keys[e.code] = false;
    if (e.code === 'KeyK' || e.code === 'KeyL') { inp.shootDown = false; inp.shootUp = true; }
    recompute();
  });
  var stick = document.querySelector('.stick'), knob = document.getElementById('knob'), stickId = null, stickC = null;
  stick.addEventListener('pointerdown', function (e) { stickId = e.pointerId; stick.setPointerCapture(e.pointerId); var r = stick.getBoundingClientRect(); stickC = [r.left + r.width / 2, r.top + r.height / 2]; moveStick(e); });
  stick.addEventListener('pointermove', function (e) { if (e.pointerId === stickId) moveStick(e); });
  function endStick(e) { if (e.pointerId === stickId) { stickId = null; touchStick = [0, 0]; recompute(); } }
  stick.addEventListener('pointerup', endStick); stick.addEventListener('pointercancel', endStick);
  function moveStick(e) {
    var r = stick.getBoundingClientRect(), rad = r.width / 2;
    var dx = (e.clientX - stickC[0]) / rad, dz = (e.clientY - stickC[1]) / rad, m = Math.hypot(dx, dz);
    if (m > 1) { dx /= m; dz /= m; }
    touchStick = Math.abs(dx) < 0.12 && Math.abs(dz) < 0.12 ? [0, 0] : [dx, dz]; recompute();
  }
  function bindBtn(el, down, up) {
    el.addEventListener('pointerdown', function (e) { el.setPointerCapture(e.pointerId); down(); el.style.transform = 'scale(.93)'; });
    var u = function () { up && up(); el.style.transform = ''; };
    el.addEventListener('pointerup', u); el.addEventListener('pointercancel', u);
  }
  // tap = ground ball, drag up on the button = high ball (fires as soon as the finger has moved far enough up)
  function swipeBtn(el, tap, swipe) {
    var id = null, y0 = 0, fired = false;
    el.addEventListener('pointerdown', function (e) { id = e.pointerId; y0 = e.clientY; fired = false; el.setPointerCapture(e.pointerId); el.classList.add('pressed'); });
    el.addEventListener('pointermove', function (e) { if (e.pointerId !== id || fired) return; var sc = stage.getBoundingClientRect().width / 1280 || 1; if ((y0 - e.clientY) / sc > 34) { fired = true; swipe(); el.classList.add('swiped'); } });
    var up = function (e) { if (e.pointerId !== id) return; id = null; if (!fired) tap(); el.classList.remove('pressed'); setTimeout(function () { el.classList.remove('swiped'); }, 160); };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', function (e) { if (e.pointerId === id) { id = null; el.classList.remove('pressed'); } });
  }
  swipeBtn(document.querySelector('.btn.pass'), function () { inp.passPress = true; }, function () { inp.lobPress = true; });
  bindBtn(document.querySelector('.btn.skill'), function () { inp.skillPress = true; });
  swipeBtn(document.querySelector('.btn.thru'), function () { inp.thruPress = true; }, function () { inp.thruLobPress = true; });
  bindBtn(document.querySelector('.btn.shoot'), function () { inp.shootDown = true; if (!sim.shootHold) sim.shootHold = 0.001; }, function () { inp.shootDown = false; inp.shootUp = true; });
  bindBtn(document.querySelector('.btn.sprint'), function () { sprintTouch = true; recompute(); }, function () { sprintTouch = false; recompute(); });

  /* ---- audio + commentary ---- */
  var ctx = null, bed = null, bedGain = null, cm = null, running = false, started = false;
  function noiseBuf(len) { var b = ctx.createBuffer(1, ctx.sampleRate * len, ctx.sampleRate), d = b.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; return b; }
  function sfx(kind) {
    if (!ctx) return; var t = ctx.currentTime, g = ctx.createGain(), o;
    g.connect(ctx.destination);
    if (kind === 'kick' || kind === 'kick_hard' || kind === 'tackle') {
      o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(kind === 'kick_hard' ? 170 : 130, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.12);
      g.gain.setValueAtTime(kind === 'kick_hard' ? 0.7 : 0.4, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16); o.connect(g); o.start(t); o.stop(t + 0.2);
    } else if (kind === 'whistle') {
      o = ctx.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(2900, t); var lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 28; lg.gain.value = 90; lfo.connect(lg); lg.connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.03); g.gain.setValueAtTime(0.18, t + 0.5); g.gain.exponentialRampToValueAtTime(0.001, t + 0.62);
      o.connect(g); o.start(t); lfo.start(t); o.stop(t + 0.65); lfo.stop(t + 0.65);
    } else if (kind === 'cheer') {
      var s = ctx.createBufferSource(); s.buffer = noiseBuf(2.8); var f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.6;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.4); g.gain.exponentialRampToValueAtTime(0.001, t + 2.8); s.connect(f); f.connect(g); s.start(t);
    }
  }
  sim.sfx = sfx;
  var cmSel = document.getElementById('cmSel'), cmInfo = document.getElementById('cmInfo'), cmPanel = document.getElementById('cmPanel'), cmGear = document.getElementById('cmGear');
  cmGear.style.display = 'block'; cmGear.onclick = function () { cmPanel.style.display = cmPanel.style.display === 'block' ? 'none' : 'block'; };
  function loadPack(name) { return cm.loadPackByName(name).then(function (p) { cmInfo.textContent = p ? ('الباقة: ' + p.name) : 'بدون تعليق'; }); }
  function startAudio() {
    if (ctx) return;
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      bedGain = ctx.createGain(); bedGain.gain.value = 1; bedGain.connect(ctx.destination);
      cm = new Commentary.Player({ base: 'commentary/' }); cm.init(ctx, bedGain);
      fetch('audio/ambience_nocomm.wav').then(function (r) { return r.arrayBuffer(); }).then(function (ab) { return ctx.decodeAudioData(ab); })
        .then(function (buf) { bed = ctx.createBufferSource(); bed.buffer = buf; bed.loop = true; bed.connect(bedGain); bed.start(0); }).catch(function () {});
      cm.listPacks().then(function (list) { list.forEach(function (n) { fetch('commentary/' + n + '/pack.json').then(function (r) { return r.json(); }).then(function (j) { var o = document.createElement('option'); o.value = n; o.textContent = j.name || n; cmSel.appendChild(o); if (n === 'default') { cmSel.value = 'default'; loadPack('default'); } }).catch(function () {}); }); });
      cmSel.onchange = function () { loadPack(cmSel.value); };
      document.getElementById('cmLoad').onclick = function () { document.getElementById('cmDir').click(); };
      document.getElementById('cmDir').onchange = function (e) { cm.loadPackFromFiles(e.target.files).then(function (p) { var o = document.createElement('option'); o.value = '__local'; o.textContent = p.name + ' (من جهازك)'; cmSel.appendChild(o); cmSel.value = '__local'; cmInfo.textContent = 'الباقة: ' + p.name; }).catch(function (er) { cmInfo.textContent = 'مشكلة: ' + er.message; }); };
      document.getElementById('cmVol').oninput = function (e) { cm.setVolume(parseFloat(e.target.value)); };
    } catch (e) { ctx = null; }
  }

  /* ---- banners ---- */
  var banner = document.getElementById('banner'), endBtn = document.getElementById('endBtn'), halfLbl = document.getElementById('halfLbl');
  function showBanner(html, ms) { banner.innerHTML = html; banner.style.opacity = 1; if (ms) setTimeout(function () { banner.style.opacity = 0; }, ms); }
  var names = { h: document.querySelector('.team.home .name').textContent, a: document.querySelector('.team.away .name').textContent };
  var embedded = window.parent !== window;
  if (embedded) endBtn.textContent = 'تسجيل النتيجة والرجوع';
  endBtn.onclick = function () { if (embedded) { try { window.parent.postMessage('kf-match-close', '*'); } catch (e) {} } else location.reload(); };

  var stamEl = document.createElement('div'); stamEl.style.cssText = 'position:absolute;left:50%;bottom:74px;width:180px;height:8px;margin-left:-90px;background:#0007;border-radius:5px;overflow:hidden;z-index:5;pointer-events:none';
  var stamIn = document.createElement('div'); stamIn.style.cssText = 'height:100%;width:100%;background:#37e07a;transition:background .15s'; stamEl.appendChild(stamIn); stage.appendChild(stamEl);
  var powEl = document.createElement('div'); powEl.style.cssText = 'position:absolute;left:50%;bottom:88px;width:180px;height:10px;margin-left:-90px;background:#0007;border-radius:5px;overflow:hidden;z-index:5;pointer-events:none;display:none'; var powIn = document.createElement('div'); powIn.style.cssText = 'height:100%;width:0'; powEl.appendChild(powIn); stage.appendChild(powEl);
  function updStam() { var pw = sim.G.shootPow || 0; powEl.style.display = pw > 0 ? 'block' : 'none'; powIn.style.width = Math.round(pw * 100) + '%'; powIn.style.background = pw > 0.9 ? '#e05a37' : '#ffcf4d'; var G = sim.G, v = G.stam === undefined ? 1 : G.stam; stamIn.style.width = Math.round(v * 100) + '%'; stamIn.style.background = G.tired ? '#e05a37' : v < 0.35 ? '#e0c437' : '#37e07a'; }
  var tagEl = document.createElement('div'); tagEl.style.cssText = 'position:absolute;left:0;top:0;z-index:4;pointer-events:none;display:none;white-space:nowrap;transform:translate(-50%,-100%);font:800 17px/1 Tajawal,system-ui,sans-serif;color:#fff;background:rgba(8,14,24,.82);border:2px solid rgba(255,255,255,.7);border-radius:10px;padding:4px 10px 5px;text-shadow:0 1px 2px #000;box-shadow:0 3px 10px #0008';
  stage.appendChild(tagEl);
  var tagV = null;
  function updTag() {
    var G = sim.G, p = G.byId[G.ctrl], sc = window.__scene; if (!p || !sc || !window.THREE || REP.on || sim.state === 'goal') { tagEl.style.display = 'none'; return; }
    if (!tagV) tagV = new THREE.Vector3(); tagV.set(p.x, 2.35, p.z).project(sc.camera);
    if (tagV.z > 1 || Math.abs(tagV.x) > 1.05 || Math.abs(tagV.y) > 1.05) { tagEl.style.display = 'none'; return; }
    var nm = p.name || ''; tagEl.textContent = p.num + (nm ? '  ' + nm : '');
    tagEl.style.display = 'block'; tagEl.style.left = ((tagV.x + 1) * 640).toFixed(0) + 'px'; tagEl.style.top = ((1 - tagV.y) * 360).toFixed(0) + 'px';
  }
  function handleEvents() {
    var ev = sim.events; sim.events = [];
    ev.forEach(function (e) {
      if (cm && ctx) cm.emit(e.key);
      if (e.key === 'kickoff') sfx('whistle');
      if (e.key === 'goal' || e.key === 'great_goal') { sfx('cheer'); }
      if (e.key === 'half_time') { sfx('whistle'); showBanner('نهاية الشوط الأول<small>' + sim.G.score[0] + ' - ' + sim.G.score[1] + '</small>', 2400); }
      if (e.key === 'full_time') {
        sfx('whistle'); sfx('cheer');
        var s = sim.G.score, r = s[0] > s[1] ? 'فوز ' + names.h : (s[0] < s[1] ? 'فوز ' + names.a : 'تعادل');
        showBanner('نهاية المباراة<small>' + names.h + ' ' + s[0] + ' - ' + s[1] + ' ' + names.a + ' · ' + r + '</small>');
        endBtn.style.display = 'block'; window.__result = { home: homeId, away: awayId, score: s.slice(), goals: sim.goals || [], stats: sim.stats };
        try { window.parent !== window && window.parent.postMessage({ type: 'kf_result', result: window.__result }, '*'); } catch (er) {}
      }
    });
  }

  /* ---- loop ---- */
  var startOverlay = document.getElementById('cmStart');
  (function () {
    function nm(id) { var t = teams[id] || {}; return t.name || t.short || id || ''; }
    function ovr(side, id) { var r = roster[side]; if (r && r.length) return Math.round(r.reduce(function (a, p) { return a + p.rating; }, 0) / r.length); return Math.round(50 + strOf(id, 0.75) * 40); }
    var emb = window.parent !== window;
    startOverlay.style.cssText += ';flex-direction:column;gap:18px;background:radial-gradient(ellipse at 50% 40%,rgba(18,40,28,.92),rgba(4,8,12,.96))';
    var btn = function (cls, txt, col) { return '<button data-a="' + cls + '" style="font:900 26px Tajawal,system-ui,sans-serif;color:#fff;border:3px solid rgba(255,255,255,.6);border-radius:16px;padding:16px 34px;min-width:230px;cursor:pointer;background:' + col + ';box-shadow:0 8px 20px #0009,inset 0 3px 0 rgba(255,255,255,.4);text-shadow:0 2px 3px #0008">' + txt + '</button>'; };
    startOverlay.innerHTML = '<div style="font-size:20px;opacity:.75">مباراة ودية</div><div style="display:flex;align-items:center;gap:46px;direction:rtl"><div style="text-align:center"><div style="font-size:44px">' + nm(homeId) + '</div><div style="font-size:22px;color:#ffcf4d">OVR ' + ovr('home', homeId) + ' · ' + homeForm + '</div></div><div style="font-size:50px;color:#ffcf4d">ضد</div><div style="text-align:center"><div style="font-size:44px">' + nm(awayId) + '</div><div style="font-size:22px;color:#ffcf4d">OVR ' + ovr('away', awayId) + ' · ' + awayForm + '</div></div></div>' +
      '<div style="display:flex;gap:16px;margin-top:10px">' + btn('go', '▶ ابدأ المباراة', 'linear-gradient(#ffd84d,#e0a010)') + (emb ? btn('squad', 'تشكيلة', 'linear-gradient(#35c46a,#17803f)') + btn('exit', 'خروج', 'linear-gradient(#ff5a4a,#b01c14)') : '') + '</div>';
    startOverlay.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('[data-a]'); a = a && a.dataset.a; if (a === 'squad') { e.stopPropagation(); try { window.parent.postMessage('kf-open-squad', '*'); } catch (x) {} } else if (a === 'exit') { e.stopPropagation(); try { window.parent.postMessage('kf-match-close', '*'); } catch (x) {} } }, true);
  })();
  startOverlay.style.display = auto ? 'none' : 'flex';
  var last = 0, acc = 0, t0 = performance.now();
  function begin() { if (started) return; started = true; startOverlay.style.display = 'none'; startAudio(); sim.sfx = sfx; running = true; last = performance.now(); sfx('whistle'); }
  startOverlay.onclick = begin;
  if (auto) { started = running = true; last = performance.now(); }
  var speed = parseFloat(Q.get('speed') || '1');
  /* ---- goal replay: ring buffer of the last 6 s, played back at 0.6x from a low side camera ---- */
  var REP = { buf: [], on: false, done: false, i: 0, frames: null, lbl: null };
  function record() {
    if (sim.state !== 'play' && sim.state !== 'goal') return;
    var G = sim.G, s = { t: sim.t, pl: G.players.map(function (p) { return { id: p.id, x: p.x, z: p.z, v: p.v, yaw: p.yaw, kickT: p.kickT, dive: p.dive, cel: p.cel, crouch: p.crouch }; }), b: { x: G.ball.x, y: G.ball.y, z: G.ball.z, vx: G.ball.vx, vz: G.ball.vz, spin: G.ball.spin } };
    REP.buf.push(s); if (REP.buf.length > 360) REP.buf.shift();
  }
  function startReplay() {
    var gt = sim.G.goalT, fr = REP.buf.filter(function (s) { return s.t >= gt - 3.4 && s.t <= gt + 0.6; });
    if (fr.length < 30) { REP.done = true; return; }
    REP.frames = fr; REP.i = 0; REP.on = true; REP.done = true;
    if (!REP.lbl) { REP.lbl = document.createElement('div'); REP.lbl.style.cssText = 'position:fixed;left:50%;top:15%;transform:translateX(-50%);padding:6px 18px;background:rgba(0,0,0,.6);border:2px solid #fff;color:#fff;font:900 22px Cairo,Arial,sans-serif;border-radius:8px;z-index:30;pointer-events:none'; REP.lbl.textContent = '\u25B6 إعادة اللقطة'; document.body.appendChild(REP.lbl); }
    REP.lbl.style.display = 'block';
  }
  function replayTick(dt) {
    REP.i += dt * 60 * 0.6;
    var i = Math.floor(REP.i);
    if (i >= REP.frames.length - 1) { REP.on = false; window.__replayG = null; if (REP.lbl) REP.lbl.style.display = 'none'; return; }
    var s = REP.frames[i], G = sim.G, R = Object.create(G); R.isReplay = true; R.players = s.pl.map(function (p) { return Object.assign({}, p, { r: 0 }); });
    R.byId = {}; R.players.forEach(function (p) { R.byId[p.id] = p; }); R.ball = s.b; R.simT = s.t;
    window.__replayG = R;
  }
  window.__skipReplay = function () { if (REP.on) REP.i = 1e9; };
  document.addEventListener('pointerdown', function () { window.__skipReplay(); });

  /* ---- render interpolation: the sim steps at a fixed 60 Hz, the picture is blended between the last two steps ---- */
  var PREV = { p: [], b: null };
  function snapPrev() { var G = sim.G; PREV.p = G.players.map(function (p) { return [p.x, p.z, p.yaw]; }); var b = G.ball; PREV.b = [b.x, b.y, b.z]; }
  function lerpState(a) {
    var G = sim.G, ps = G.players; if (!PREV.b || PREV.p.length !== ps.length || a >= 0.999) return null;
    var saved = ps.map(function (p) { return [p.x, p.z, p.yaw]; }), b = G.ball, sb = [b.x, b.y, b.z];
    ps.forEach(function (p, i) { var q = PREV.p[i]; if (Math.abs(p.x - q[0]) + Math.abs(p.z - q[1]) > 3) return; p.x = q[0] + (p.x - q[0]) * a; p.z = q[1] + (p.z - q[1]) * a; var d = ((p.yaw - q[2] + Math.PI * 3) % (Math.PI * 2)) - Math.PI; p.yaw = q[2] + d * a; });
    var pb = PREV.b; if (Math.abs(b.x - pb[0]) + Math.abs(b.z - pb[2]) <= 3) { b.x = pb[0] + (b.x - pb[0]) * a; b.y = pb[1] + (b.y - pb[1]) * a; b.z = pb[2] + (b.z - pb[2]) * a; }
    return function () { ps.forEach(function (p, i) { p.x = saved[i][0]; p.z = saved[i][1]; p.yaw = saved[i][2]; }); b.x = sb[0]; b.y = sb[1]; b.z = sb[2]; };
  }
  /* ---- frame-time governor: if the phone cannot hold ~30 fps, drop render resolution, then shadows, step by step ---- */
  var GOV = { lvl: 0, ema: 16, n: 0, lastT: 0, bad: 0, fps: 60, shown: Q.get('fps') === '1', el: null };
  var RES = [1, 0.75, 0.6, 0.5];
  function setLevel(l) {
    GOV.lvl = l; var sc = window.__scene, r = sc.renderer;
    var w = Math.round(1280 * RES[l]), h = Math.round(720 * RES[l]); r.setSize(w, h, false);
    if (l >= 2 && r.shadowMap.enabled) { r.shadowMap.enabled = false; sc.scene.traverse(function (o) { if (o.material) { (Array.isArray(o.material) ? o.material : [o.material]).forEach(function (m) { m.needsUpdate = true; }); } }); }
  }
  window.__setQuality = setLevel;
  function govern(now) {
    if (!GOV.lastT) { GOV.lastT = now; return; }
    var dt = now - GOV.lastT; GOV.lastT = now; if (dt > 1000) return; // tab was hidden
    GOV.ema += (dt - GOV.ema) * 0.08; GOV.n++; GOV.fps = Math.round(1000 / GOV.ema);
    if (GOV.shown) { if (!GOV.el) { GOV.el = document.createElement('div'); GOV.el.style.cssText = 'position:fixed;left:4px;bottom:4px;z-index:99;color:#0f0;font:12px monospace;background:#0008;padding:2px 5px'; document.body.appendChild(GOV.el); } if (GOV.n % 20 === 0) GOV.el.textContent = GOV.fps + ' fps · q' + GOV.lvl; }
    if (!running || REP.on || GOV.n < 90) return;
    if (GOV.ema > 36) GOV.bad++; else GOV.bad = Math.max(0, GOV.bad - 1);
    if (GOV.bad > 45 && GOV.lvl < 3) { GOV.bad = 0; GOV.ema = 20; setLevel(GOV.lvl + 1); }
  }
  var touchDev = (('ontouchstart' in window) || navigator.maxTouchPoints > 0) && Q.get('q') !== 'hi';
  if (touchDev) setTimeout(function () { setLevel(1); }, 0);
  function loop(now) {
    requestAnimationFrame(loop);
    if (running) {
      var rdt = Math.min(0.1, (now - last) / 1000); last = now;
      if (REP.on) { replayTick(rdt); }
      else {
      var slow = (sim.state === 'goal' && sim.stateT < 1.5) ? 0.45 : 1;
      var dt = rdt * speed * slow; acc += dt;
      var n = 0; while (acc >= 1 / 60 && n++ < 8) { snapPrev(); sim.step(1 / 60); acc -= 1 / 60; record(); }
      handleEvents(); updStam();
      if (sim.state === 'goal' && sim.stateT >= 1.5 && !REP.done && REP.buf.length > 60 && Q.get('replay') !== '0') startReplay();
      if (sim.state !== 'goal') REP.done = false;
      }
      if (cm) cm.tick();
      halfLbl.textContent = sim.half === 1 ? 'الشوط الأول' : 'الشوط الثاني';
    }
    govern(now);
    var rep = REP.on && window.__replayG, rest = null;
    if (!rep && running) rest = lerpState(Math.min(1, acc * 60));
    window.__scene.render(rep ? window.__replayG.simT : sim.t);
    updTag();
    if (rest) rest();
  }
  window.__ready = true;
  requestAnimationFrame(loop);
  // deterministic stepping for tests: __advance(seconds)
  window.__advance = function (s) { var n = Math.round(s * 60); for (var i = 0; i < n; i++) { sim.step(1 / 60); record(); } handleEvents(); sim.G.camSnap = true; };
})();
