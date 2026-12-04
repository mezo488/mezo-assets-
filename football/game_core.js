/* Kira Football: match simulation core (no DOM). Home attacks +x, away attacks -x. Units are metres and seconds.
   Used by game.js in the browser and by data/test_match.js in node. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.KFGame = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var HX = 52.5, HZ = 34, GW = 3.66, GH = 2.44, BOX = 16.5, BOXZ = 20.16;
  function clamp(x, a, b) { return x < a ? a : (x > b ? b : x); }
  function sstep(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function angDiff(a, b) { return ((a - b + Math.PI * 3) % (Math.PI * 2)) - Math.PI; }

  // base positions in "own" coordinates: x relative to own goal at -HX, attack towards +x
  var FORM = {
    '4-4-2': [['GK', -49, 0], ['D', -34, -22], ['D', -36, -7.5], ['D', -36, 7.5], ['D', -34, 22], ['M', -14, -24], ['M', -17, -8], ['M', -17, 8], ['M', -14, 24], ['F', 5, -9], ['F', 5, 9]],
    '4-3-3': [['GK', -49, 0], ['D', -34, -22], ['D', -36, -7.5], ['D', -36, 7.5], ['D', -34, 22], ['M', -18, -12], ['M', -20, 0], ['M', -18, 12], ['F', 2, -22], ['F', 8, 0], ['F', 2, 22]],
    '3-5-2': [['GK', -49, 0], ['D', -36, -13], ['D', -38, 0], ['D', -36, 13], ['M', -16, -26], ['M', -19, -9], ['M', -21, 0], ['M', -19, 9], ['M', -16, 26], ['F', 5, -8], ['F', 5, 8]]
  };
  var HOME_IDS = ['k1', 'k2', 'k5', 'k6', 'k3', 'k7', 'k4', 'k8', 'k11', 'k9', 'k10'];
  var AWAY_IDS = ['n1', 'n2', 'n5', 'n4', 'n3', 'n7', 'n6', 'n8', 'n11', 'n9', 'n10'];
  var NUMS = { 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9, 10: 10, 11: 11 };

  function Sim(opts) {
    opts = opts || {};
    this.rnd = mulberry(opts.seed || 7);
    this.halfLen = opts.halfLen || 120;           // real seconds per half
    this.human = opts.human === undefined ? 'home' : opts.human; // 'home' | 'away' | null (AI vs AI)
    this.strH = opts.homeStr || 0.8; this.strA = opts.awayStr || 0.78;
    this.formH = FORM[opts.homeForm] || FORM['4-4-2']; this.formA = FORM[opts.awayForm] || FORM['4-4-2'];
    this.difficulty = opts.difficulty === undefined ? 0.5 : opts.difficulty;
    this.tac = { home: opts.tacH || 'balanced', away: opts.tacA || 'balanced' }; // balanced | press | deep | counter
    this.roster = opts.roster || {};              // optional {home:[{number,name,rating}], away:[...]} by slot order
    this.t = 0; this.state = 'ready'; this.stateT = 0; this.half = 1; this.clock = 0; // clock = game seconds 0..5400
    this.events = []; this.stats = { shots: [0, 0], onTarget: [0, 0], passes: [0, 0], saves: [0, 0], tackles: [0, 0] };
    this.input = { mx: 0, mz: 0, sprint: false, passPress: false, shootDown: false, shootUp: false, switchPress: false };
    this.shootHold = 0;
    var self = this, G = this.G = { players: [], byId: {}, score: [0, 0], ctrl: 'k10', stick: [0, 0], clockText: "0'", half: 1, ball: null, dt: 0 };
    ['home', 'away'].forEach(function (team) {
      var ids = team === 'home' ? HOME_IDS : AWAY_IDS, form = team === 'home' ? self.formH : self.formA, str = team === 'home' ? self.strH : self.strA;
      ids.forEach(function (id, i) {
        var f = form[i], num = parseInt(id.slice(1), 10), r = clamp(str * (0.9 + 0.2 * self.rnd()), 0.4, 1);
        var ro = self.roster[team] && self.roster[team][i];
        if (ro && typeof ro.rating === 'number') r = clamp(0.45 + (ro.rating - 50) / 60, 0.45, 1);
        var g = { id: id, team: team, idx: G.players.length, slot: i, role: f[0], base: [f[1], f[2]], num: num, name: ro && ro.name || '', r: r,
          x: 0, z: 0, vx: 0, vz: 0, v: 0, yaw: team === 'home' ? Math.PI / 2 : -Math.PI / 2, kickT: null, pend: null, dive: null, cel: 0, crouch: 0,
          noPick: 0, tackleCd: 0, protect: 0, aiT: self.rnd(), recv: null, sprint: false, holdT: 0, human: false };
        G.players.push(g); G.byId[id] = g;
      });
    });
    G.ball = { x: 0, y: 0.11, z: 0, vx: 0, vy: 0, vz: 0, spin: 0, owner: -1, lastTouch: 'home', lastToucher: null, noGoal: 0, shotBy: null };
    this.kickoff('home', true);
  }
  var P = Sim.prototype;
  P.dirOf = function (team) { return team === 'home' ? 1 : -1; };
  P.emit = function (key, extra) { this.events.push({ key: key, t: this.t, extra: extra }); };
  P.team = function (team) { return this.G.players.filter(function (p) { return p.team === team; }); };

  P.placeFormation = function (team, kickTeam) {
    var d = this.dirOf(team);
    this.team(team).forEach(function (p) {
      var bx = p.base[0], bz = p.base[1];
      if (p.role === 'F' && team === kickTeam) { bx = p.slot === 9 ? -1.5 : -3; bz = p.slot === 9 ? -2.5 : 3; }
      else if (p.role === 'F') { bx = Math.min(bx, -8); }
      else if (p.role === 'M') bx = Math.min(bx, -8);
      p.x = d * bx; p.z = bz; p.vx = p.vz = p.v = 0; p.yaw = d * Math.PI / 2; p.dive = null; p.kickT = null; p.pend = null; p.recv = null; p.noPick = 0; p.crouch = 0; p.cel = 0;
    });
  };
  P.kickoff = function (team, first) {
    var G = this.G, b = G.ball;
    this.placeFormation('home', team); this.placeFormation('away', team);
    var k = this.team(team).filter(function (p) { return p.slot === 10; })[0];
    k.x = this.dirOf(team) * -0.6; k.z = 0;
    b.x = 0; b.z = 0; b.y = 0.11; b.vx = b.vy = b.vz = 0; b.owner = -1; b.lastTouch = team; b.shotBy = null;
    this.giveBall(k); this.restart = { team: team, p: k.id, wait: 1.3, arrived: true, yaw: k.yaw, targets: {} };
    this.setState('restart');
    if (first) this.emit('kickoff');
    if (this.human === team) this.setCtrl(k.id); else if (this.human) this.autoCtrl(true);
  };
  P.setState = function (s) { this.state = s; this.stateT = 0; };
  P.giveBall = function (p) { var b = this.G.ball; b.owner = p.idx; b.lastTouch = p.team; b.lastToucher = p.id; p.protect = 0.35; };
  P.setCtrl = function (id) { var G = this.G; if (G.byId[G.ctrl]) G.byId[G.ctrl].human = false; G.ctrl = id; G.byId[id].human = true; this.switchCd = 0.35; };
  P.autoCtrl = function (force) {
    var G = this.G, b = G.ball, ht = this.human; if (!ht) return;
    var cur = G.byId[G.ctrl];
    if (b.owner >= 0 && G.players[b.owner].team === ht) { if (G.ctrl !== G.players[b.owner].id) this.setCtrl(G.players[b.owner].id); return; }
    if (!force && this.switchCd > 0) return;
    var best = null, bd = 1e9, bp = this.predictBall(0.35);
    this.team(ht).forEach(function (p) { if (p.role === 'GK') return; var d = Math.hypot(p.x - bp.x, p.z - bp.z); if (d < bd) { bd = d; best = p; } });
    if (best && best.id !== G.ctrl) {
      var dc = Math.hypot(cur.x - bp.x, cur.z - bp.z);
      if (force || bd < dc - 0.8) this.setCtrl(best.id);
    }
  };
  P.predictBall = function (s) { var b = this.G.ball; if (b.owner >= 0) { var o = this.G.players[b.owner]; return { x: o.x, z: o.z }; } return { x: clamp(b.x + b.vx * s * 0.85, -HX, HX), z: clamp(b.z + b.vz * s * 0.85, -HZ, HZ) }; };

  /* ------------------------------------------------------------ actions */
  P.kick = function (p, dx, dz, speed, lift, kind) {
    var b = this.G.ball, L = Math.hypot(dx, dz) || 1;
    p.pend = { t: this.t + 0.14, dx: dx / L, dz: dz / L, speed: speed, lift: lift, kind: kind || 'pass' };
    p.kickT = this.t + 0.14; p.noPick = 0.55; p.holdT = 0;
    // face the kick direction while winding up
    p.faceTo = Math.atan2(dx, dz); p.faceT = 0.3;
  };
  P.doKick = function (p) {
    var b = this.G.ball, k = p.pend; p.pend = null;
    if (b.owner !== p.idx && Math.hypot(b.x - p.x, b.z - p.z) > 1.4) return; // lost the ball during wind-up
    var err = 0;
    if (k.kind === 'shot') {
      var dist = Math.hypot(p.x - this.dirOf(p.team) * HX, p.z);
      err = (0.06 + dist * 0.0028) * (1.25 - 0.5 * p.r) * (p.human ? 1 : (1.1 - 0.4 * this.difficulty)) * (1 + (p.pressure || 0) * 0.5);
    } else err = (0.025 + 0.02 * (1 - p.r)) * (1 + Math.min(2, k.speed / 20));
    var a = Math.atan2(k.dz, k.dx) + (this.rnd() - 0.5) * 2 * err;
    b.owner = -1; b.vx = Math.cos(a) * k.speed; b.vz = Math.sin(a) * k.speed; b.vy = k.lift;
    b.x = p.x + Math.cos(a) * 0.5; b.z = p.z + Math.sin(a) * 0.5; b.y = Math.max(b.y, 0.15);
    b.lastTouch = p.team; b.lastToucher = p.id; p.noPick = 0.5; p.kickT = this.t;
    var ti = p.team === 'home' ? 0 : 1;
    if (k.kind === 'shot') {
      this.stats.shots[ti]++; b.shotBy = p.id; b.shotT = this.t;
      this.emit('shot', { by: p.id });
      this.sfx && this.sfx('kick_hard');
    } else {
      this.stats.passes[ti]++;
      if (k.long) this.emit('through_ball'); else if (this.rnd() < 0.12) this.emit('pass');
      this.sfx && this.sfx('kick');
    }
    if (k.target) { var tg = this.G.byId[k.target]; tg.recv = { until: this.t + 2.2 }; if (p.team === this.human) this.recvTarget = tg.id; }
  };

  P.bestPass = function (p, ax, az, human) {
    var G = this.G, d = this.dirOf(p.team), best = null, bs = -1e9, self = this;
    var opps = this.team(p.team === 'home' ? 'away' : 'home');
    this.team(p.team).forEach(function (q) {
      if (q === p) return;
      var dx = q.x - p.x, dz = q.z - p.z, dist = Math.hypot(dx, dz);
      if (dist < 4 || dist > 42) return;
      var cosA = (dx * ax + dz * az) / (dist * Math.hypot(ax, az) || 1);
      if (human && cosA < 0.55) return;
      var score = (human ? cosA * 14 : 0) + (dx * d) * 0.12 - Math.abs(dist - 17) * 0.12;
      if (q.role === 'GK') score -= 25;
      // open? distance of nearest opponent to the receiver and to the pass lane
      var open = 99, lane = 99;
      opps.forEach(function (o) {
        open = Math.min(open, Math.hypot(o.x - q.x, o.z - q.z));
        var t = clamp(((o.x - p.x) * dx + (o.z - p.z) * dz) / (dist * dist), 0, 1);
        lane = Math.min(lane, Math.hypot(o.x - (p.x + dx * t), o.z - (p.z + dz * t)));
      });
      score += Math.min(open, 9) * 0.9 + Math.min(lane, 6) * 1.6;
      if (lane < 1.3) score -= 20;
      if (Math.abs(q.x) > HX - 2 || Math.abs(q.z) > HZ - 1) score -= 6;
      if (score > bs) { bs = score; best = q; }
    });
    return best;
  };
  P.passTo = function (p, q) {
    var b = this.G.ball, dx = q.x - p.x, dz = q.z - p.z, dist = Math.hypot(dx, dz);
    var speed = clamp(9 + dist * 0.85, 11, 25);
    var tt = dist / speed * 0.85, tx = q.x + q.vx * tt, tz = q.z + q.vz * tt;
    var lift = dist > 28 ? 4.2 : (dist > 20 ? 1.4 : 0);
    this.kick(p, tx - p.x, tz - p.z, speed, lift, 'pass');
    p.pend.target = q.id; p.pend.long = dist > 26 && (q.x - p.x) * this.dirOf(p.team) > 14;
  };
  P.shoot = function (p, aimz, power) {
    var d = this.dirOf(p.team), gx = d * HX, dist = Math.hypot(gx - p.x, p.z);
    var tz = clamp(aimz, -1, 1) * 3.0; if (Math.abs(aimz) < 0.15) tz = (this.rnd() < 0.5 ? -1 : 1) * (1.2 + this.rnd() * 1.8);
    var speed = 17 + 13 * power, lift = 1.2 + power * 3.2 + (dist > 25 ? 1.5 : 0);
    this.kick(p, gx - p.x, tz - p.z, speed, lift, 'shot');
  };

  /* --------------------------------------------------------------- step */
  P.step = function (dt) {
    var G = this.G; G.dt = dt; this.t += dt; this.stateT += dt;
    if (this.switchCd > 0) this.switchCd -= dt;
    var b = G.ball, self = this;
    if (this.state === 'ready' || this.state === 'ended') { this.syncHUD(); return; }
    if (this.state === 'restart') {
      var R = this.restart, rp = G.byId[R.p], humanTakes = this.human && rp.team === this.human;
      G.players.forEach(function (p) {
        if (p === rp && !R.arrived) return;
        var tg = R.targets && R.targets[p.id];
        if (tg) { self.seek(p, tg[0], tg[1], 'run', dt); } else { p.des = { vx: 0, vz: 0 }; }
      });
      if (!R.arrived) {
        // the taker walks to the spot (no teleport); the ball waits there
        self.seek(rp, R.spot[0], R.spot[1], 'sprint', dt); var dd0 = Math.hypot(rp.x - R.spot[0], rp.z - R.spot[1]), want = Math.min(15, Math.max(1.35 * Math.hypot(rp.des.vx, rp.des.vz), dd0 / 3)), cur = Math.hypot(rp.des.vx, rp.des.vz); if (cur > 0.01 && dd0 > 2) { rp.des.vx *= want / cur; rp.des.vz *= want / cur; }
        b.x = R.spot[0]; b.z = R.spot[1]; b.y = 0.11; b.vx = b.vz = 0;
        if (Math.hypot(rp.x - R.spot[0], rp.z - R.spot[1]) < 0.9 || this.stateT > 12) {
          R.arrived = true; rp.yaw = R.yaw; rp.vx = rp.vz = 0; rp.des = { vx: 0, vz: 0 };
          b.x = rp.x + Math.sin(rp.yaw) * 0.5; b.z = rp.z + Math.cos(rp.yaw) * 0.5; this.giveBall(rp);
        }
      } else { R.wait -= dt; b.x = rp.x + Math.sin(rp.yaw) * 0.5; b.z = rp.z + Math.cos(rp.yaw) * 0.5; b.y = 0.11; rp.des = { vx: 0, vz: 0 }; }
      if (R.arrived && R.wait <= 0 && (!humanTakes || R.wait < -2.5 || this.input.passPress || this.input.shootUp)) { this.setState('play'); }
      else {
        G.players.forEach(function (p) { self.tickTimers(p, dt); });
        this.movePlayers(dt); if (R.arrived) { rp.yaw = R.yaw; }
        this.input.passPress = this.input.shootUp = false; this.syncHUD(); return;
      }
    }
    if (this.state === 'goal') {
      if (this.stateT > 3.4) { this.kickoff(this.concede, false); }
      else { this.celebrate(dt); this.updateBall(dt); this.syncHUD(); return; }
    }
    if (this.state === 'half') { if (this.stateT > 2.8) { this.half = 2; this.clock = 2700; this.kickoff('away', false); this.emit('kickoff'); } else { this.syncHUD(); return; } }
    // clock
    var rate = 2700 / this.halfLen;
    this.clock += dt * rate;
    if (this.half === 1 && this.clock >= 2700) { this.clock = 2700; this.setState('half'); this.emit('half_time'); this.input.mx = this.input.mz = 0; this.syncHUD(); return; }
    if (this.half === 2 && this.clock >= 5400) { this.clock = 5400; this.setState('ended'); this.emit('full_time'); this.syncHUD(); return; }
    this.autoCtrl(false);
    this.ai(dt);
    this.movePlayers(dt);
    this.updateBall(dt);
    this.keepers(dt);
    this.pickups(dt);
    this.checkOut();
    this.syncHUD();
    this.input.passPress = false; this.input.shootUp = false; this.input.switchPress = false;
  };
  P.tickTimers = function (p, dt) {
    if (p.noPick > 0) p.noPick -= dt; if (p.tackleCd > 0) p.tackleCd -= dt; if (p.protect > 0) p.protect -= dt;
    if (p.faceT > 0) p.faceT -= dt;
    if (p.pend && this.t >= p.pend.t) this.doKick(p);
    if (p.dive && this.t - p.dive.t0 > 2.0) p.dive = null;
    if (p.kickT !== null && this.t - p.kickT > 1.0) p.kickT = null;
    if (p.recv && this.t > p.recv.until) p.recv = null;
  };
  P.faceBall = function (p, dt) {
    var b = this.G.ball, tgt = Math.atan2(b.x - p.x, b.z - p.z);
    if (p.faceT > 0) tgt = p.faceTo;
    var diff = angDiff(tgt, p.yaw), st = clamp(diff * (1 - Math.exp(-dt * 9)), -8 * dt, 8 * dt); p.yaw += st;
  };
  P.celebrate = function (dt) {
    var self = this, G = this.G;
    G.players.forEach(function (p) {
      self.tickTimers(p, dt);
      if (p.id === self.scorer) {
        p.cel = sstep(self.stateT / 0.5); p.v *= 0.9; var T0 = self.stateT;
        if (self.celKind === 'calm') { p.celCalm = sstep((T0 - 0.9) / 0.35) * (1 - sstep((T0 - 2.9) / 0.3)); p.cel = Math.min(p.cel, 1 - p.celCalm); p.celDy = 0; p.celYaw = 0; p.celOut = 0; }
        else { var u = (T0 - 0.8) / 0.7; p.celDy = (u > 0 && u < 1) ? 1.15 * Math.sin(Math.PI * u) : 0; p.celYaw = Math.PI * sstep(u); p.celOut = sstep((T0 - 1.45) / 0.3); if (T0 > 1.45) p.cel = Math.max(0, 1 - p.celOut); p.celCalm = 0; }
        p.yaw += 0;
      }
      else if (p.team === self.scoringTeam && Math.hypot(p.x - G.byId[self.scorer].x, p.z - G.byId[self.scorer].z) < 20 && self.stateT > 0.6) {
        var s = G.byId[self.scorer], dx = s.x - p.x, dz = s.z - p.z, L = Math.hypot(dx, dz);
        if (L > 2.2) { p.vx += (dx / L * 6 - p.vx) * Math.min(1, dt * 4); p.vz += (dz / L * 6 - p.vz) * Math.min(1, dt * 4); } else { p.vx *= 0.9; p.vz *= 0.9; p.cel = sstep((self.stateT - 1.2) / 0.5) * 0.8; }
        p.x += p.vx * dt; p.z += p.vz * dt; p.v = Math.hypot(p.vx, p.vz);
        if (p.v > 1) p.yaw += angDiff(Math.atan2(p.vx, p.vz), p.yaw) * Math.min(1, dt * 8);
      } else { p.vx *= 0.9; p.vz *= 0.9; p.v = Math.hypot(p.vx, p.vz); self.faceBall(p, dt); }
    });
  };

  /* ---------------------------------------------------------------- AI */
  P.ai = function (dt) {
    var G = this.G, b = G.ball, self = this, inp = this.input;
    var owner = b.owner >= 0 ? G.players[b.owner] : null;
    var hasTeam = owner ? owner.team : null;
    var chasers = {};
    ['home', 'away'].forEach(function (team) {
      var arr = self.team(team).filter(function (p) { return p.role !== 'GK' && !p.pend; });
      var bp = self.predictBall(0.5);
      arr.sort(function (a, c) { return Math.hypot(a.x - bp.x, a.z - bp.z) - Math.hypot(c.x - bp.x, c.z - bp.z); });
      chasers[team] = arr;
    });
    G.players.forEach(function (p) {
      self.tickTimers(p, dt);
      p.des = null; p.sprint = false; p.pressure = 0;
      if (p.pend) { p.des = { vx: 0, vz: 0 }; return; }
      var d = self.dirOf(p.team), opp = p.team === 'home' ? 'away' : 'home';
      if (owner && owner !== p) { // tackle / press pressure
        if (owner.team !== p.team) { var dd = Math.hypot(owner.x - p.x, owner.z - p.z); if (dd < 4) owner.pressure = Math.max(owner.pressure || 0, 1 - dd / 4); }
      }
      if (p.human) { self.humanControl(p, dt); return; }
      if (p.role === 'GK') { self.gkAI(p, dt, owner); return; }
      if (owner === p) { self.carrierAI(p, dt); return; }
      var tx, tz, speedMax = 'run';
      var isChaser = chasers[p.team].indexOf(p) < (hasTeam === p.team ? 0 : (hasTeam === opp ? 2 : 1));
      if (hasTeam !== p.team && hasTeam !== null && chasers[p.team][0] === p) {
        var bp = self.predictBall(0.25); tx = bp.x; tz = bp.z; speedMax = 'sprint';
      } else if (hasTeam === null && chasers[p.team].indexOf(p) < 1) {
        var bp2 = self.predictBall(0.4); tx = bp2.x; tz = bp2.z; speedMax = 'sprint';
      } else if (p.recv) {
        var bp3 = self.predictBall(0.5); tx = bp3.x; tz = bp3.z; speedMax = 'sprint';
      } else {
        var has = hasTeam === p.team;
        var tc = (self.tac && self.tac[p.team]) || 'balanced';
        var rel = p.base[0] + d * b.x * 0.42 + (has ? ({ press: 10, deep: 6, counter: 5, poss: 7 }[tc] || 9) : ({ press: 3, deep: -9, counter: -7, poss: 0 }[tc] || -3));
        if (tc === 'counter' && !has && p.role === 'F') rel = Math.max(rel, 4 + p.base[0] * 0.2);
        var lo = -46, hi = p.role === 'D' ? (has ? 16 : 2) : (p.role === 'M' ? (has ? 38 : 22) : 46);
        if (p.role === 'F' && has) rel = Math.max(rel, d * b.x + 10);
        rel = clamp(rel, lo, hi);
        tx = d * rel; tz = p.base[1] * (has ? 1.08 : 0.78) + b.z * (p.role === 'D' ? 0.3 : 0.2);
        if (has && owner && chasers[p.team][0] === p) { tx = owner.x + d * 9; tz = owner.z + (p.base[1] > 0 ? 9 : -9); }
        tz = clamp(tz, -HZ + 2, HZ - 2);
        if (!has && hasTeam !== null && chasers[p.team][1] === p && p.role !== 'D') { tx = (owner.x + tx) * 0.5; tz = (owner.z + tz) * 0.5; if (tc === 'press') { tx = owner.x; tz = owner.z; speedMax = 'sprint'; } }
        // pressing a loose ball when close
        if (hasTeam === null) { var dd2 = Math.hypot(b.x - p.x, b.z - p.z); if (dd2 < 7) { tx = b.x; tz = b.z; speedMax = 'sprint'; } }
      }
      self.seek(p, tx, tz, speedMax, dt);
    });
    this.input.switchPress && this.humanSwitch();
  };
  P.humanSwitch = function () {
    var G = this.G, b = G.ball, ht = this.human; if (!ht) return;
    var best = null, bd = 1e9, cur = G.ctrl;
    this.team(ht).forEach(function (p) { if (p.id === cur || p.role === 'GK') return; var d = Math.hypot(p.x - b.x, p.z - b.z); if (d < bd) { bd = d; best = p; } });
    if (best) this.setCtrl(best.id);
  };
  P.maxSpeed = function (p, mode) { return mode === 'sprint' ? 6.7 + 1.5 * p.r : 4.9 + 1.0 * p.r; };
  P.seek = function (p, tx, tz, mode, dt) {
    var dx = tx - p.x, dz = tz - p.z, dist = Math.hypot(dx, dz), vmax = this.maxSpeed(p, mode);
    var sp = Math.min(vmax, dist * 1.6); if (dist < 0.4) sp = 0;
    p.des = { vx: dist > 1e-3 ? dx / dist * sp : 0, vz: dist > 1e-3 ? dz / dist * sp : 0 };
  };
  P.gkAI = function (p, dt, owner) {
    var G = this.G, b = G.ball, d = this.dirOf(p.team), gx = -d * HX, self = this;
    if (owner === p) {
      p.holdT += dt;
      p.des = { vx: 0, vz: 0 };
      if (p.holdT > 1.0 + this.rnd() * 0.6 && !p.pend) {
        var cand = this.team(p.team).filter(function (q) { return q.role === 'D' || q.role === 'M'; });
        var q = cand[Math.floor(this.rnd() * cand.length)];
        p.holdT = 0;
        if (this.rnd() < 0.5) this.passTo(p, q); else { this.kick(p, d * 30, (this.rnd() - 0.5) * 30, 21, 5.5, 'pass'); }
      }
      return;
    }
    var ballRel = Math.abs(b.x - gx);
    var stand = clamp(2 + (ballRel > 40 ? 5 : ballRel > 25 ? 3 : 0), 1.5, 8);
    var tx = gx + d * stand, tz = clamp(b.z * 0.16, -3.2, 3.2) * (1 + (ballRel < 25 ? 0.6 : 0));
    if (p.dive) { p.des = { vx: 0, vz: 0 }; return; }
    // loose ball inside the box near the keeper: come out
    if (!owner && Math.abs(b.x - gx) < BOX && Math.abs(b.z) < BOXZ && Math.hypot(b.vx, b.vz) < 4 && Math.hypot(b.x - p.x, b.z - p.z) < 11) { tx = b.x; tz = b.z; }
    this.seek(p, tx, tz, 'run', dt);
    p.crouch = (ballRel < 28 && !owner && Math.hypot(b.vx, b.vz) > 8) ? 1 : 0;
  };
  P.carrierAI = function (p, dt) {
    var G = this.G, b = G.ball, d = this.dirOf(p.team), gx = d * HX, self = this;
    var opps = this.team(p.team === 'home' ? 'away' : 'home');
    p.aiT -= dt;
    // steering: toward goal, away from close opponents
    var ax = gx - p.x, az = -p.z * 0.5, L = Math.hypot(ax, az); ax /= L; az /= L;
    var near = null, nd = 99;
    opps.forEach(function (o) {
      var dd = Math.hypot(o.x - p.x, o.z - p.z); if (dd < 7) { var w = (7 - dd) / 7; ax += (p.x - o.x) / (dd + 0.1) * w * 1.3; az += (p.z - o.z) / (dd + 0.1) * w * 1.3; }
      if (dd < nd) { nd = dd; near = o; }
    });
    if (Math.abs(p.x) > HX - 3) ax -= Math.sign(p.x) * 1.5; if (Math.abs(p.z) > HZ - 3) az -= Math.sign(p.z) * 1.5;
    var L2 = Math.hypot(ax, az) || 1; ax /= L2; az /= L2;
    var vmax = nd < 3.5 ? this.maxSpeed(p, 'sprint') * 0.93 : this.maxSpeed(p, 'sprint') * 0.8;
    p.des = { vx: ax * vmax, vz: az * vmax };
    if (p.aiT > 0 || p.pend || this.state !== 'play') return;
    p.aiT = 0.22 + this.rnd() * 0.12;
    var distG = Math.hypot(gx - p.x, p.z);
    // shot?
    var laneClear = true;
    opps.forEach(function (o) {
      var t = clamp(((o.x - p.x) * (gx - p.x) + (o.z - p.z) * (0 - p.z)) / (distG * distG), 0, 1);
      var px = p.x + (gx - p.x) * t, pz = p.z + (0 - p.z) * t; if (o.role !== 'GK' && Math.hypot(o.x - px, o.z - pz) < 1.3) laneClear = false;
    });
    var shootP = distG < 14 ? 0.6 : distG < 20 ? 0.34 : distG < 27 ? 0.1 : 0;
    if (!laneClear) shootP *= 0.3;
    if (this.rnd() < shootP * (0.7 + 0.5 * this.difficulty)) { this.shoot(p, (this.rnd() - 0.5) * 2, 0.45 + this.rnd() * 0.5); return; }
    // pass?
    var pressure = nd < 3 ? 1 : 0, wantPass = pressure ? 0.7 : 0.2;
    if (p.role === 'D' && (p.x * d) < -15) wantPass += 0.1;
    if (this.tac && this.tac[p.team] === 'poss') wantPass += 0.25;
    if (this.rnd() < wantPass) {
      var q = this.bestPass(p, d, 0, false);
      if (q && (q.x - p.x) * d > -8) { this.passTo(p, q); }
    }
  };
  P.humanControl = function (p, dt) {
    var inp = this.input, G = this.G, d = this.dirOf(p.team), b = G.ball;
    var mx = inp.mx, mz = inp.mz, m = Math.hypot(mx, mz);
    G.stick = [mx, mz];
    if (m > 1) { mx /= m; mz /= m; m = 1; }
    // stamina: sprint drains, walking/standing refills; at zero you are locked out of sprint until 25% is back
    if (p.stam === undefined) p.stam = 1;
    var wantSp = inp.sprint && m > 0.3 && !p.tired;
    if (wantSp) p.stam = Math.max(0, p.stam - 0.2 * dt); else p.stam = Math.min(1, p.stam + (m > 0.3 ? 0.07 : 0.16) * dt);
    if (p.stam <= 0.01) p.tired = true; else if (p.tired && p.stam > 0.25) p.tired = false;
    G.stam = p.stam; G.tired = !!p.tired;
    if (inp.skillPress && p.skillCd <= 0 || (inp.skillPress && p.skillCd === undefined)) { inp.skillPress = false; if (p.stam > 0.12) { p.stam -= 0.1; p.dashT = 0.32; p.skillCd = 1.1; p.protect = Math.max(p.protect, 0.45); } }
    inp.skillPress = false; if (p.skillCd > 0) p.skillCd -= dt; if (p.dashT > 0) p.dashT -= dt;
    var vmax = this.maxSpeed(p, wantSp ? 'sprint' : 'run') * (p.tired ? 0.92 : 1) * (p.dashT > 0 ? 1.4 : 1);
    if (b.owner === p.idx) vmax *= 0.94;
    if (m > 0.15) p.des = { vx: mx * vmax * Math.min(1, m * 1.2), vz: mz * vmax * Math.min(1, m * 1.2) }; else p.des = { vx: 0, vz: 0 };
    if (p.pend) p.des = { vx: 0, vz: 0 };
    var hasBall = b.owner === p.idx;
    var ax = m > 0.2 ? mx : Math.sin(p.yaw), az = m > 0.2 ? mz : Math.cos(p.yaw);
    if (inp.shootDown && !this.shootHold) this.shootHold = 0.001; if (this.shootHold > 0) this.shootHold += dt; G.shootPow = this.shootHold > 0 && hasBall ? clamp(this.shootHold / 0.7, 0, 1) : 0;
    if (inp.passPress && hasBall && !p.pend) {
      var q = this.bestPass(p, ax, az, true);
      if (q) this.passTo(p, q); else this.kick(p, ax, az, 13, 0, 'pass');
    } else if (inp.passPress && !hasBall) {
      // no ball: short sprint burst / switch
      this.humanSwitch();
    }
    if ((inp.lobPress || inp.thruPress || inp.thruLobPress) && hasBall && !p.pend) {
      var lob = inp.lobPress, tl = inp.thruLobPress, q2 = this.bestPass(p, ax, az, true);
      if (q2) {
        var ddx = q2.x - p.x, ddz = q2.z - p.z, dst = Math.hypot(ddx, ddz), spd = lob ? clamp(10 + dst * 0.55, 12, 22) : clamp(11 + dst * 0.9, 13, 26);
        var tt2 = dst / spd * (lob ? 1.0 : tl ? 1.5 : 1.35), tx2 = q2.x + q2.vx * tt2 + (lob ? 0 : d * (tl ? 9 : 5)), tz2 = q2.z + q2.vz * tt2;
        this.kick(p, tx2 - p.x, tz2 - p.z, tl ? spd * 1.1 : spd, lob ? 7 + dst * 0.08 : tl ? 6 + dst * 0.07 : 0.3, 'pass'); p.pend.target = q2.id; p.pend.long = !lob;
      } else this.kick(p, ax, az, lob || tl ? 16 : 18, lob || tl ? 6.2 : 0.3, 'pass');
    }
    inp.lobPress = inp.thruPress = inp.thruLobPress = false;
    if (inp.shootUp && this.shootHold > 0) {
      var power = clamp(this.shootHold / 0.7, 0.4, 1); this.shootHold = 0;
      if (hasBall && !p.pend) {
        // aim: z component of stick towards the goal side
        var aimz = m > 0.2 ? mz * 1.4 : 0; this.shoot(p, aimz, power);
      }
    }
    if (inp.shootUp) this.shootHold = 0;
    if (inp.switchPress) this.humanSwitch();
  };

  P.movePlayers = function (dt) {
    var G = this.G, self = this, ps = G.players;
    ps.forEach(function (p) {
      var des = p.des || { vx: 0, vz: 0 };
      var ax = des.vx - p.vx, az = des.vz - p.vz, am = Math.hypot(ax, az), amax = 13 * dt;
      if (am > amax) { ax *= amax / am; az *= amax / am; }
      p.vx += ax; p.vz += az;
      if (p.dive) { p.vx = p.vz = 0; }
      p.x += p.vx * dt; p.z += p.vz * dt;
      p.x = clamp(p.x, -HX - 3, HX + 3); p.z = clamp(p.z, -HZ - 2.5, HZ + 2.5);
      p.v = Math.hypot(p.vx, p.vz);
      // facing
      var tgt;
      if (p.faceT > 0) tgt = p.faceTo;
      else if (p.v > 1.0) tgt = Math.atan2(p.vx, p.vz);
      else { var b = G.ball; tgt = Math.atan2(b.x - p.x, b.z - p.z); }
      if (p.dive) tgt = p.dive.face > 0 ? Math.PI / 2 : -Math.PI / 2;
      var diff = angDiff(tgt, p.yaw), st = clamp(diff * (1 - Math.exp(-dt * 9)), -8 * dt, 8 * dt); p.yaw += st;
      if (self.state !== 'goal') { if (p.cel > 0) p.cel = 0; p.celDy = p.celYaw = p.celOut = p.celCalm = 0; }
    });
    // separation
    for (var i = 0; i < ps.length; i++) for (var j = i + 1; j < ps.length; j++) {
      var a = ps[i], c = ps[j], dx = c.x - a.x, dz = c.z - a.z, dd = dx * dx + dz * dz;
      if (dd < 0.55 && dd > 1e-6) { var D = Math.sqrt(dd), push = (0.74 - D) * 0.5; a.x -= dx / D * push; a.z -= dz / D * push; c.x += dx / D * push; c.z += dz / D * push; }
    }
  };

  /* ------------------------------------------------------------- ball */
  P.updateBall = function (dt) {
    var G = this.G, b = G.ball;
    if (b.owner >= 0) {
      var o = G.players[b.owner];
      var sp = o.v, off = 0.5 + 0.3 * Math.min(1, sp / 7);
      var tx = o.x + Math.sin(o.yaw) * off, tz = o.z + Math.cos(o.yaw) * off;
      var k = 1 - Math.exp(-dt * (sp > 5 ? 13 : 20));
      b.x += (tx - b.x) * k; b.z += (tz - b.z) * k;
      var ex = b.x - o.x, ez = b.z - o.z, ed = Math.hypot(ex, ez); if (ed > 0.95) { b.x = o.x + ex / ed * 0.95; b.z = o.z + ez / ed * 0.95; }
      b.y = 0.11 + Math.abs(Math.sin(this.t * 9)) * 0.06 * Math.min(1, sp / 4);
      b.vx = o.vx; b.vz = o.vz; b.vy = 0;
      b.spin += sp * dt / 0.22;
      return;
    }
    b.vy -= 9.8 * dt;
    b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    if (b.y <= 0.11) {
      b.y = 0.11;
      if (b.vy < -1.2) { b.vy = -b.vy * 0.55; var f = 0.85; b.vx *= f; b.vz *= f; } else b.vy = 0;
    }
    var sp = Math.hypot(b.vx, b.vz);
    if (b.y <= 0.115) { var fr = Math.exp(-(sp > 6 ? 0.6 : 1.2) * dt); b.vx *= fr; b.vz *= fr; if (sp < 0.15) { b.vx = b.vz = 0; } }
    else { var ad = Math.exp(-0.05 * dt); b.vx *= ad; b.vz *= ad; }
    b.spin += sp * dt / 0.22;
    // crossbar / posts
    var gx = HX;
    if (Math.abs(Math.abs(b.x) - gx) < 0.25) {
      if (Math.abs(b.y - GH) < 0.2 && Math.abs(b.z) < GW + 0.1 && b.vy * 1 !== 0 && !b.hitBar) { b.vy = -Math.abs(b.vy) * 0.5; b.vx *= -0.5; b.hitBar = true; this.emit('near_miss'); }
      if (Math.abs(Math.abs(b.z) - GW) < 0.2 && b.y < GH && !b.hitPost) { b.vz *= -0.6; b.vx *= 0.6; b.hitPost = true; this.emit('near_miss'); }
    } else { b.hitBar = false; b.hitPost = false; }
  };

  P.pickups = function (dt) {
    var G = this.G, b = G.ball, self = this;
    if (b.owner >= 0) {
      var o = G.players[b.owner];
      // tackles
      this.team(o.team === 'home' ? 'away' : 'home').forEach(function (p) {
        if (p.role === 'GK' || p.tackleCd > 0 || b.owner < 0 || p.pend) return;
        var dd = Math.hypot(o.x - p.x, o.z - p.z);
        if (dd < 1.25 && o.protect <= 0) {
          p.tackleCd = 0.7;
          var ch = (p.human ? 0.5 : 0.28 + 0.2 * self.difficulty) + (p.r - o.r) * 0.4 - (o.v > 6.5 ? 0.12 : 0) - (o.human ? 0.08 : 0);
          if (self.rnd() < ch) {
            self.stats.tackles[p.team === 'home' ? 0 : 1]++;
            b.owner = -1; var a = Math.atan2(b.z - p.z, b.x - p.x) + (self.rnd() - 0.5) * 1.2;
            b.vx = Math.cos(a) * 4.5 + p.vx * 0.5; b.vz = Math.sin(a) * 4.5 + p.vz * 0.5; b.vy = 1.2; b.lastTouch = p.team; b.lastToucher = p.id;
            o.noPick = 0.7; p.noPick = 0; o.pend = null; if (self.sfx) self.sfx('tackle');
          }
        }
      });
      return;
    }
    var sp = Math.hypot(b.vx, b.vz), best = null, bd = 1e9;
    G.players.forEach(function (p) {
      if (p.noPick > 0 || p.pend || p.dive || p.role === 'GK') return;
      var dd = Math.hypot(b.x - p.x, b.z - p.z);
      var reach = 0.8 + (p.recv ? 0.25 : 0);
      if (dd < reach && b.y < 1.0 && sp < 24 && dd < bd) { bd = dd; best = p; }
    });
    if (best) {
      var was = b.lastTouch;
      this.giveBall(best);
      best.recv = null;
      if (this.human && best.team === this.human && this.recvTarget) this.recvTarget = null;
    }
  };
  P.keepers = function (dt) {
    var G = this.G, b = G.ball, self = this;
    ['home', 'away'].forEach(function (team) {
      var gk = G.byId[team === 'home' ? 'k1' : 'n1'], d = self.dirOf(team), gx = -d * HX, opp = team === 'home' ? 1 : 0;
      if (b.owner >= 0) return;
      var toward = (b.vx * -d) < -3 ? false : true; // ball moving toward this goal when vx has sign of gx
      var movingToGoal = b.vx * Math.sign(gx) > 3;
      var tx = (gx - b.x) / (b.vx || 1e-6);
      if (!gk.dive && movingToGoal && b.shotBy && G.byId[b.shotBy].team !== team && tx > 0 && tx < 0.62) {
        var zp = b.z + b.vz * tx, yp = b.y + b.vy * tx - 4.9 * tx * tx;
        if (Math.abs(zp) < GW + 1.5 && yp < GH + 0.6 && yp > -0.2) {
          var dir = zp >= gk.z ? 1 : -1;
          gk.dive = { t0: self.t, dir: dir, face: -d, zp: zp };
          self.sfx && 0;
        }
      }
      // save attempt
      var reachZ = gk.dive ? 0.9 + 3.0 * sstep((self.t - gk.dive.t0) / 0.5) : 1.0;
      var gz = gk.z + (gk.dive ? gk.dive.dir * 2.6 * sstep((self.t - gk.dive.t0) / 0.8 * 1.05) : 0);
      var inGoalX = Math.abs(b.x - gk.x) < 1.15;
      if (inGoalX && b.y < 2.4 && Math.abs(b.z - gz) < reachZ && b.shotBy !== gk.id && (!gk.noPick || gk.noPick <= 0)) {
        var s = Math.hypot(b.vx, b.vz);
        if (G.byId[b.shotBy || gk.id] && G.byId[b.shotBy || gk.id].team !== team || !b.shotBy) {
          if (b.shotBy) { self.stats.onTarget[opp]++; self.stats.saves[team === 'home' ? 0 : 1]++; }
          if (s < 19 + gk.r * 5 && self.rnd() < 0.9 - self.difficulty * 0.15) { self.giveBall(gk); gk.dive = gk.dive; gk.protect = 1; self.emit('save'); }
          else { // parry
            b.vx = -b.vx * 0.3 + (self.rnd() - 0.4) * 2; b.vz = (self.rnd() < 0.5 ? -1 : 1) * (3 + self.rnd() * 3); b.vy = 2.5; b.lastTouch = team; b.lastToucher = gk.id; b.shotBy = null; gk.noPick = 0.4; self.emit('save');
          }
          if (b.owner === gk.idx) b.shotBy = null;
        }
      }
    });
  };
  P.checkOut = function () {
    var G = this.G, b = G.ball, self = this;
    if (b.owner >= 0) { var o = G.players[b.owner]; if (Math.abs(b.x) > HX + 0.3 || Math.abs(b.z) > HZ + 0.3) { b.x = clamp(b.x, -HX, HX); b.z = clamp(b.z, -HZ, HZ); } return; }
    // goal
    if (Math.abs(b.x) > HX && Math.abs(b.z) < GW && b.y < GH) {
      var side = b.x > 0 ? 'home' : 'away'; // team that scored
      var scorer = b.lastToucher && G.byId[b.lastToucher] && G.byId[b.lastToucher].team === side ? G.byId[b.lastToucher] : this.team(side).filter(function (p) { return p.slot === 9; })[0];
      var own = b.lastToucher && G.byId[b.lastToucher].team !== side;
      G.score[side === 'home' ? 0 : 1]++;
      if (b.shotBy) this.stats.onTarget[side === 'home' ? 0 : 1]++;
      this.celKind = (this.goals ? this.goals.length : 0) % 2 ? 'calm' : 'siu'; this.scorer = scorer.id; this.scoringTeam = side; this.concede = side === 'home' ? 'away' : 'home';
      G.goalT = this.t; G.netT = this.t; G.netSide = b.x > 0 ? 1 : -1;
      G.goalText = 'هدف! · رقم ' + scorer.num + (scorer.name ? ' ' + scorer.name : ''); G.celText = this.celKind === 'calm' ? 'كالما كالما' : 'سييييي';
      var mins = Math.floor(this.clock / 60);
      this.goals = this.goals || []; this.goals.push({ min: mins, team: side, id: scorer.id, num: scorer.num });
      this.emit(b.shotT !== undefined && this.t - b.shotT > 0 && Math.hypot(b.x - 0, 0) > 0 && this.stats.shots[0] >= 0 && (scorer && Math.hypot(scorer.x - b.x, scorer.z - b.z) > 22) ? 'great_goal' : 'goal', { side: side });
      this.setState('goal'); b.vx *= 0.15; b.vz *= 0.15; return;
    }
    var out = null;
    if (Math.abs(b.x) > HX + 0.4) {
      var defTeam = b.x > 0 ? 'away' : 'home';
      if (b.shotBy && G.byId[b.shotBy] && G.byId[b.shotBy].team !== defTeam && Math.abs(b.z) < GW + 6) this.emit('near_miss');
      if (b.lastTouch === defTeam) out = { type: 'corner', team: defTeam === 'home' ? 'away' : 'home', x: Math.sign(b.x) * (HX - 0.6), z: Math.sign(b.z || 1) * (HZ - 0.6) };
      else out = { type: 'goalkick', team: defTeam, x: Math.sign(b.x) * (HX - 5.5), z: (this.rnd() - 0.5) * 12 };
    } else if (Math.abs(b.z) > HZ + 0.4) {
      out = { type: 'throw', team: b.lastTouch === 'home' ? 'away' : 'home', x: clamp(b.x, -HX + 3, HX - 3), z: Math.sign(b.z) * (HZ - 0.4) };
    }
    if (out) this.restartAt(out);
  };
  P.restartAt = function (o) {
    var G = this.G, b = G.ball, self = this;
    var cand = this.team(o.team).filter(function (p) { return o.type === 'goalkick' ? p.role === 'GK' : p.role !== 'GK'; });
    cand.sort(function (a, c) { return Math.hypot(a.x - o.x, a.z - o.z) - Math.hypot(c.x - o.x, c.z - o.z); });
    var taker = cand[0], d = this.dirOf(o.team);
    var sx = o.x - Math.sign(o.x) * (o.type === 'corner' || o.type === 'goalkick' ? 0.5 : 0), sz = o.z - Math.sign(o.z) * (o.type === 'throw' || o.type === 'corner' ? 0.5 : 0), yaw;
    if (o.type === 'throw') yaw = Math.atan2(d * 0.7, -Math.sign(o.z) * 0.7);
    else if (o.type === 'goalkick') yaw = Math.atan2(d, 0);
    else yaw = Math.atan2(-Math.sign(o.x) * 0.9, -Math.sign(o.z) * 0.3);
    b.vx = b.vy = b.vz = 0; b.x = sx; b.z = sz; b.y = 0.11; b.shotBy = null; b.owner = -1;
    var targets = {};
    if (o.type === 'corner') {
      var k = 0; this.team(o.team).forEach(function (p) { if (p !== taker && (p.role === 'F' || (p.role === 'M' && p.slot % 2 === 0))) { targets[p.id] = [Math.sign(o.x) * (HX - 8 - (k % 3) * 3), (k - 1.5) * 3.2]; k++; } });
    }
    taker.vx = taker.vz = 0;
    this.restart = { team: o.team, p: taker.id, wait: o.type === 'throw' ? 0.8 : 1.0, spot: [sx, sz], yaw: yaw, arrived: false, targets: targets };
    this.setState('restart');
    if (this.human === o.team) this.setCtrl(taker.id); else if (this.human) this.autoCtrl(true);
  };
  P.syncHUD = function () {
    var G = this.G, m = Math.min(90, Math.floor(this.clock / 60));
    G.clockText = (this.state === 'half' ? 45 : m) + "'" + (this.half === 2 && m < 90 ? '' : '');
    G.half = this.half; G.state = this.state;
    G.t = this.t;
  };
  P.start = function () { if (this.state === 'ready') this.setState('restart'); };

  return { Sim: Sim, FORM: FORM, HX: HX, HZ: HZ };
});
