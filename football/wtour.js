/* World tournaments: league, knockout cup and the 48-team World Cup format.
   The state is plain JSON so it can be saved. The user plays his own match, every other match is simulated. */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(require('./competitions.js')); else root.KFWTour = factory(root.Competitions); })(typeof self !== 'undefined' ? self : this, function (C) {
  var KO_NAME = { 2: 'النهائي', 4: 'نصف النهائي', 8: 'ربع النهائي', 16: 'دور ال16', 32: 'دور ال32', 64: 'دور ال64' };
  function rnd(st) { st.n = (st.n || 0) + 1; return C.rng((st.seed * 2654435761 + st.n * 40503) >>> 0 || 1); }
  function teams(st) { var t = {}; st.ids.forEach(function (id) { t[id] = { strength: st.str[id] }; }); return t; }
  function shuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function byStr(st, ids) { return ids.slice().sort(function (x, y) { return st.str[y] - st.str[x] || (x < y ? -1 : 1); }); }
  function pow2(n) { var s = 1; while (s < n) s *= 2; return s; }

  // kind: 'league' | 'cup' | 'wc'. ids: team ids. str: {id: strength}. name: label
  function create(kind, ids, str, my, seed, name, opts) {
    opts = opts || {};
    var st = { k: kind, name: name || '', ids: ids.slice(), str: str, my: my, seed: seed || 1, n: 0, round: 0, results: [], stage: kind === 'league' ? 'league' : kind === 'cup' ? 'ko' : 'groups', dbl: !!opts.double, champion: null, log: [] };
    var r = rnd(st);
    if (kind === 'league') st.sched = C.roundRobin(shuffle(ids, r), true);
    else if (kind === 'cup') startKO(st, ids);
    else {
      var order = byStr(st, ids), G = opts.groups || Math.floor(ids.length / 4), pots = [], g = [];
      for (var i = 0; i < G; i++) g.push([]);
      for (var p = 0; p * G < order.length; p++) { var pot = shuffle(order.slice(p * G, (p + 1) * G), r); pot.forEach(function (t, gi) { g[gi].push(t); }); }
      st.groups = g.map(function (m, gi) { return { name: 'المجموعة ' + String.fromCharCode(65 + gi), ids: m, sched: C.roundRobin(m, st.dbl), res: [] }; });
      st.gr = Math.max.apply(null, st.groups.map(function (x) { return x.sched.length; }));
    }
    return st;
  }
  function startKO(st, ids) {
    var seeded = byStr(st, ids), size = pow2(seeded.length), byes = size - seeded.length;
    st.ko = { alive: seeded, size: size, byes: seeded.slice(0, byes), r: 0, last: null };
  }
  function koName(st) { var n = st.ko.size / Math.pow(2, st.ko.r); return KO_NAME[n] || ('دور ال' + n); }
  function koPairs(st) {
    var k = st.ko, pool = byStr(st, k.alive), bye = k.r === 0 ? k.byes : [];
    var play = pool.filter(function (t) { return bye.indexOf(t) < 0; }), out = [];
    for (var i = 0; i < play.length / 2; i++) out.push({ home: play[i], away: play[play.length - 1 - i] });
    return { pairs: out, bye: bye };
  }
  function leagueTable(st) { var T = C.newTable(st.ids); st.results.forEach(function (x) { C.applyResult(T, x, 3, 1); }); return C.sortTable(T, st.results, ['points', 'headToHead', 'goalDiff', 'goalsFor']); }
  function groupTable(g) { var T = C.newTable(g.ids); g.res.forEach(function (x) { C.applyResult(T, x, 3, 1); }); return C.sortTable(T, g.res, ['points', 'headToHead', 'goalDiff', 'goalsFor']); }

  // the matches of the current round, as [{home,away,gi?}]
  function roundMatches(st) {
    if (st.stage === 'league') return st.sched[st.round] || [];
    if (st.stage === 'groups') { var o = []; st.groups.forEach(function (g, gi) { (g.sched[st.round] || []).forEach(function (m) { o.push({ home: m.home, away: m.away, gi: gi }); }); }); return o; }
    if (st.stage === 'ko') return koPairs(st).pairs;
    return [];
  }
  function label(st) {
    if (st.stage === 'league') return 'الجولة ' + (st.round + 1) + ' من ' + st.sched.length;
    if (st.stage === 'groups') return 'دور المجموعات · الجولة ' + (st.round + 1) + ' من ' + st.gr;
    if (st.stage === 'ko') return koName(st);
    return 'انتهت البطولة';
  }
  function nextFixture(st) { var ms = roundMatches(st); for (var i = 0; i < ms.length; i++) if (ms[i].home === st.my || ms[i].away === st.my) return ms[i]; return null; }

  // play the current round. mine = {hg, ag} for the user's match, or null to simulate it. Returns {mine: result|null}
  function advance(st, mine) {
    if (st.stage === 'done') return { done: true };
    var r = rnd(st), T = teams(st), ms = roundMatches(st), myRes = null;
    var res = ms.map(function (m) {
      var isMine = m.home === st.my || m.away === st.my, x;
      if (isMine && mine) x = { home: m.home, away: m.away, hg: mine.hg, ag: mine.ag }; else x = C.simMatch(T, m.home, m.away, r);
      x.gi = m.gi; if (isMine) myRes = x; return x;
    });
    if (st.stage === 'league') { res.forEach(function (x) { st.results.push({ home: x.home, away: x.away, hg: x.hg, ag: x.ag }); }); st.round++; if (st.round >= st.sched.length) { st.stage = 'done'; st.champion = leagueTable(st)[0].id; } }
    else if (st.stage === 'groups') {
      res.forEach(function (x) { st.groups[x.gi].res.push({ home: x.home, away: x.away, hg: x.hg, ag: x.ag }); }); st.round++;
      if (st.round >= st.gr) {
        var firsts = [], thirds = [];
        st.groups.forEach(function (g) { var t = groupTable(g); firsts.push(t[0].id, t[1].id); thirds.push(t[2]); });
        thirds.sort(function (a, b) { return b.pts - a.pts || (b.gf - b.ga) - (a.gf - a.ga) || b.gf - a.gf; });
        var need = pow2(st.groups.length * 2) - st.groups.length * 2; // 32 - 24 = 8 best thirds
        var q = firsts.concat(thirds.slice(0, need).map(function (x) { return x.id; }));
        st.qualified = q; st.stage = 'ko'; st.round = 0; startKO(st, q);
      }
    } else if (st.stage === 'ko') {
      var k = st.ko, winners = k.byes.slice().filter(function () { return k.r === 0; }), played = [];
      res.forEach(function (x) { var d = C.decide(x, r, { extraTime: true }, T); x.winner = d.winner; x.how = d.how; played.push(x); winners.push(d.winner); });
      k.last = played.map(function (x) { return { home: x.home, away: x.away, hg: x.hg, ag: x.ag, winner: x.winner, how: x.how, pens: x.pens }; });
      k.alive = winners; k.r++;
      if (k.alive.length === 1) { st.stage = 'done'; st.champion = k.alive[0]; }
    }
    return { mine: myRes, label: label(st) };
  }
  function userAlive(st) { if (st.stage === 'ko') return st.ko.alive.indexOf(st.my) >= 0 && (st.ko.r > 0 || true); return st.stage !== 'done'; }
  function simToEnd(st) { var g = 0; while (st.stage !== 'done' && g++ < 400) advance(st, null); return st; }
  return { create: create, advance: advance, nextFixture: nextFixture, roundMatches: roundMatches, label: label, leagueTable: leagueTable, groupTable: groupTable, simToEnd: simToEnd, koName: koName, userAlive: userAlive };
});
