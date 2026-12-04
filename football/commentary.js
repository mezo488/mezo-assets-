/* Kira Games commentary engine. Pure logic + WebAudio player. No dependencies.
   Works in the browser and in node (for offline mixing). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Commentary = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Event keys the game can emit. Priority: higher interrupts / queues, lower is dropped when busy.
  var EVENTS = {
    kickoff: 3, pass: 1, through_ball: 2, shot: 2, shot_on_target: 3, save: 3,
    goal: 4, great_goal: 4, near_miss: 3, foul: 2, offside: 2,
    half_time: 3, full_time: 3, crowd_swell: 1
  };
  // Per-key cooldown in seconds (same key will not fire again sooner than this).
  var KEY_COOLDOWN = { pass: 7, through_ball: 6, shot: 4, crowd_swell: 12, foul: 6, offside: 6,
    near_miss: 5, save: 4, shot_on_target: 4, goal: 2, great_goal: 2, kickoff: 5, half_time: 5, full_time: 5 };
  var GAP = 0.35;          // silence between lines (s)
  var QUEUE_TTL = 2.0;     // a queued line is dropped if it cannot start within this many seconds
  var INTERRUPT_DELTA = 2; // new priority must beat the playing one by this much to cut it off

  /* ---- core: decides which line plays when. `now` is any monotonic clock in seconds. ---- */
  function Core(pack, opts) {
    opts = opts || {};
    this.pack = pack || null;                 // { name, language, events: {key: file | [files]} }
    this.durations = opts.durations || {};    // file -> seconds (filled in once known)
    this.defaultDur = opts.defaultDur || 2.5;
    this.playing = null;                      // { file, key, prio, start, end }
    this.queued = null;
    this.lastKey = {};
    this.rr = {};
    this.lastFile = null;
    this.log = [];
  }
  Core.prototype.setPack = function (pack) { this.pack = pack; this.playing = null; this.queued = null; this.rr = {}; };
  Core.prototype.files = function (key) {
    var v = this.pack && this.pack.events && this.pack.events[key];
    if (!v) return [];
    return (Array.isArray(v) ? v : [v]).filter(function (f) { return typeof f === 'string' && f; });
  };
  Core.prototype.pick = function (key) {
    var fs = this.files(key);
    if (!fs.length) return null;                       // no file for this event -> stay silent
    var i = (this.rr[key] || 0) % fs.length;
    if (fs.length > 1 && fs[i] === this.lastFile) i = (i + 1) % fs.length;   // never the same line back to back
    this.rr[key] = i + 1;
    return fs[i];
  };
  Core.prototype.dur = function (f) { return this.durations[f] || this.defaultDur; };
  // returns an action: {play:{file,key}} | {stop:true, play:...} | null
  Core.prototype.emit = function (key, now) {
    var prio = EVENTS[key];
    if (prio === undefined) return null;               // unknown event key
    this.tick(now);
    var cd = KEY_COOLDOWN[key] || 3;
    if (this.lastKey[key] !== undefined && now - this.lastKey[key] < cd) return null;
    var file = this.pick(key);
    if (!file) return null;
    var act = null;
    if (!this.playing) {
      act = this.start(file, key, prio, now);
    } else if (prio >= this.playing.prio + INTERRUPT_DELTA) {
      if (this.queued && this.queued.prio < prio) this.queued = null;
      act = this.start(file, key, prio, now); act.stop = true;
    } else if (prio >= 3 || prio > this.playing.prio) {
      if (!this.queued || prio > this.queued.prio) this.queued = { file: file, key: key, prio: prio, at: now };
      return null;
    } else return null;
    this.lastKey[key] = now;
    return act;
  };
  Core.prototype.start = function (file, key, prio, now) {
    this.playing = { file: file, key: key, prio: prio, start: now, end: now + this.dur(file) };
    this.lastFile = file;
    this.log.push({ t: now, key: key, file: file });
    return { play: { file: file, key: key } };
  };
  // call regularly; starts a queued line once the current one has finished
  Core.prototype.tick = function (now) {
    if (this.playing && now >= this.playing.end + GAP) this.playing = null;
    if (!this.playing && this.queued) {
      var q = this.queued; this.queued = null;
      if (now - q.at <= QUEUE_TTL) { this.lastKey[q.key] = now; return this.start(q.file, q.key, q.prio, now); }
    }
    return null;
  };
  Core.prototype.setDuration = function (f, d) { this.durations[f] = d; if (this.playing && this.playing.file === f) this.playing.end = this.playing.start + d; };

  /* ---- pack loading ---- */
  function validatePack(json) {
    if (!json || typeof json !== 'object' || !json.events || typeof json.events !== 'object') throw new Error('pack.json: missing "events"');
    return { name: String(json.name || 'pack'), language: String(json.language || ''), events: json.events };
  }

  /* ---- browser player: WebAudio, ducking, selector hooks ---- */
  function Player(opts) {
    opts = opts || {};
    this.base = opts.base || 'commentary/';
    this.volume = opts.volume !== undefined ? opts.volume : 1;
    this.duckDb = opts.duckDb !== undefined ? opts.duckDb : -6;
    this.ctx = null; this.core = new Core(null); this.buffers = {}; this.src = null;
    this.pack = null; this.crowdGain = null; this.master = null; this.cmGain = null; this.blobs = {};
  }
  Player.prototype.init = function (ctx, crowdGainNode) {
    this.ctx = ctx; this.crowdGain = crowdGainNode || null;
    this.cmGain = ctx.createGain(); this.cmGain.gain.value = this.volume; this.cmGain.connect(ctx.destination);
  };
  Player.prototype.listPacks = function () {
    return fetch(this.base + 'index.json').then(function (r) { return r.json(); }).then(function (j) { return j.packs || []; }).catch(function () { return []; });
  };
  Player.prototype.loadPackByName = function (name) {
    var self = this;
    if (!name || name === 'off') { this.pack = null; this.core.setPack(null); return Promise.resolve(null); }
    return fetch(this.base + name + '/pack.json').then(function (r) { if (!r.ok) throw new Error('pack not found'); return r.json(); })
      .then(function (j) { var p = validatePack(j); p.dir = self.base + name + '/'; return self.useLoaded(p, null); })
      .catch(function () { self.pack = null; self.core.setPack(null); return null; });   // broken pack -> silent
  };
  // files: FileList from <input webkitdirectory>
  Player.prototype.loadPackFromFiles = function (files) {
    var self = this, byName = {}, packFile = null;
    Array.prototype.forEach.call(files, function (f) {
      var rel = (f.webkitRelativePath || f.name).split('/'); var nm = rel.slice(1).join('/') || f.name;
      byName[nm] = f; byName[f.name] = byName[f.name] || f;
      if (f.name === 'pack.json') packFile = f;
    });
    if (!packFile) return Promise.reject(new Error('pack.json not found in that folder'));
    return packFile.text().then(function (txt) {
      var p = validatePack(JSON.parse(txt)); p.dir = ''; return self.useLoaded(p, byName);
    });
  };
  Player.prototype.useLoaded = function (pack, byName) {
    var self = this; this.pack = pack; this.buffers = {}; this.core.setPack(pack);
    var all = {};
    Object.keys(pack.events).forEach(function (k) {
      var v = pack.events[k]; (Array.isArray(v) ? v : [v]).forEach(function (f) { if (typeof f === 'string') all[f] = 1; });
    });
    var jobs = Object.keys(all).map(function (f) {
      var p = byName ? (byName[f] ? byName[f].arrayBuffer() : Promise.reject()) : fetch(pack.dir + f).then(function (r) { if (!r.ok) throw 0; return r.arrayBuffer(); });
      return p.then(function (ab) { return self.ctx.decodeAudioData(ab); })
        .then(function (buf) { self.buffers[f] = buf; self.core.setDuration(f, buf.duration); })
        .catch(function () { /* missing or undecodable file: that event stays silent */ });
    });
    return Promise.all(jobs).then(function () {
      // drop references to files that did not load, so they are never picked
      Object.keys(pack.events).forEach(function (k) {
        var v = pack.events[k], arr = (Array.isArray(v) ? v : [v]).filter(function (f) { return self.buffers[f]; });
        pack.events[k] = arr;
      });
      self.core.setPack(pack); return pack;
    });
  };
  Player.prototype.setVolume = function (v) { this.volume = v; if (this.cmGain) this.cmGain.gain.value = v; };
  Player.prototype.emit = function (key, now) {
    if (!this.ctx) return;
    this.apply(this.core.emit(key, now !== undefined ? now : this.ctx.currentTime));
  };
  Player.prototype.tick = function () {
    if (!this.ctx) return;
    this.apply(this.core.tick(this.ctx.currentTime));
    if (!this.core.playing) this.unduck();
  };
  Player.prototype.apply = function (act) {
    if (!act) return;
    if (act.stop && this.src) { try { var g0 = this.src._g, tt = this.ctx.currentTime; if (g0) { g0.gain.setTargetAtTime(0, tt, 0.02); } this.src.stop(tt + 0.1); } catch (e) {} }
    if (!act.play) return;
    var buf = this.buffers[act.play.file]; if (!buf) return;
    var s = this.ctx.createBufferSource(); s.buffer = buf; var g = this.ctx.createGain(); s._g = g; s.connect(g); g.connect(this.cmGain); s.start();
    this.src = s; this.duck();
    var self = this; s.onended = function () { if (self.src === s) setTimeout(function () { self.tick(); }, 400); };
  };
  Player.prototype.duck = function () {
    if (!this.crowdGain) return; var g = this.crowdGain.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t); g.setTargetAtTime(Math.pow(10, this.duckDb / 20), t, 0.06);
  };
  Player.prototype.unduck = function () {
    if (!this.crowdGain) return; var g = this.crowdGain.gain, t = this.ctx.currentTime;
    g.cancelScheduledValues(t); g.setTargetAtTime(1, t, 0.25);
  };

  return { EVENTS: EVENTS, KEY_COOLDOWN: KEY_COOLDOWN, Core: Core, Player: Player, validatePack: validatePack };
});
