/* Live preview (?live=1): plays the scene in real time with ambience + commentary, settings gear and pack selector. */
(function () {
  var Q = new URLSearchParams(location.search);
  if (Q.get('live') !== '1') return;
  var gear = document.getElementById('cmGear'), panel = document.getElementById('cmPanel'), start = document.getElementById('cmStart');
  var sel = document.getElementById('cmSel'), info = document.getElementById('cmInfo');
  gear.style.display = 'block';
  gear.onclick = function () { panel.style.display = panel.style.display === 'block' ? 'none' : 'block'; };
  var player = new Commentary.Player({ base: 'commentary/' });
  var ctx, bedGain, bedSrc, T0 = 0, fired = 0, running = false;
  function setInfo(t) { info.textContent = t; }
  function load(name) {
    return player.loadPackByName(name).then(function (p) {
      setInfo(p ? ('الباقة: ' + p.name + (p.language ? ' (' + p.language + ')' : '')) : 'بدون تعليق (أو الباقة مش لاقيها)');
    });
  }
  player.listPacks().then(function (list) {
    list.forEach(function (n) {
      fetch('commentary/' + n + '/pack.json').then(function (r) { return r.json(); }).then(function (j) {
        var o = document.createElement('option'); o.value = n; o.textContent = j.name || n; sel.appendChild(o);
        if (n === 'default' && sel.value === 'off') { sel.value = 'default'; if (ctx) load('default'); }
      }).catch(function () {});
    });
  });
  sel.onchange = function () { if (ctx) load(sel.value); };
  document.getElementById('cmLoad').onclick = function () { document.getElementById('cmDir').click(); };
  document.getElementById('cmDir').onchange = function (e) {
    if (!ctx) { setInfo('اضغط للتشغيل الأول'); return; }
    player.loadPackFromFiles(e.target.files).then(function (p) {
      var o = document.createElement('option'); o.value = '__local'; o.textContent = p.name + ' (من جهازك)'; sel.appendChild(o); sel.value = '__local';
      setInfo('الباقة: ' + p.name);
    }).catch(function (err) { setInfo('مشكلة: ' + err.message); });
  };
  document.getElementById('cmVol').oninput = function (e) { player.setVolume(parseFloat(e.target.value)); };
  start.style.display = Q.get('panel') === '1' ? 'none' : 'flex'; if (Q.get('panel') === '1') panel.style.display = 'block';
  start.onclick = function () {
    start.style.display = 'none';
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    bedGain = ctx.createGain(); bedGain.connect(ctx.destination);
    player.init(ctx, bedGain);
    fetch('audio/ambience_nocomm.wav').then(function (r) { return r.arrayBuffer(); }).then(function (ab) { return ctx.decodeAudioData(ab); })
      .then(function (buf) { bedSrc = ctx.createBufferSource(); bedSrc.buffer = buf; bedSrc.loop = true; bedSrc.connect(bedGain); bedSrc.start(0, 0); T0 = ctx.currentTime; })
      .catch(function () { T0 = ctx.currentTime; });
    load(sel.value).then(function () { T0 = ctx.currentTime; running = true; requestAnimationFrame(loop); });
  };
  var lastT = 0;
  function loop() {
    if (!running) return;
    var t = (ctx.currentTime - T0) % 16;
    if (t < lastT) { fired = 0; player.core.setPack(player.pack); if (bedSrc) { /* looping bed restarts itself */ } }
    lastT = t;
    var ev = window.MATCH_EVENTS || [];
    while (fired < ev.length && ev[fired].t <= t) { player.emit(ev[fired].key); fired++; }
    player.tick();
    window.renderFrame(t);
    requestAnimationFrame(loop);
  }
})();
