/* Career mode: the Egyptian league (3 divisions, home and away) played one matchday at a time, seasons, promotion and relegation, save game.
   State is plain JSON so it saves to localStorage ('kf_career') and exports to a file. */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.KFCareer = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var KEY = 'kf_career';
  function KFTEAMS() { return (typeof module === 'object' && module.exports) ? global.__KFTEAMS : window.KF_TEAMS; }
  function C() { return (typeof module === 'object' && module.exports) ? require('./competitions.js') : window.Competitions; }
  function rngOf(seed) { return C().rng(seed); }

  function schedule(c, comps) {
    c.sched = {};
    comps.egypt_league.divisions.forEach(function (d) { c.sched[d.id] = C().roundRobin(shuffled(c.divs[d.id], c.seed + c.season * 31), true); });
  }
  var CUP_AT = [4, 9, 14, 20, 26, 32];
  var CUP_NAMES = { 64: 'دور ال64', 32: 'دور ال32', 16: 'دور ال16', 8: 'ربع النهائي', 4: 'نصف النهائي', 2: 'النهائي' };
  function cupInit(c, comps, teams) {
    var ids = comps.egypt_cup.teams.slice(), size = 1; while (size < ids.length) size *= 2;
    var seeded = ids.sort(function (x, y) { return teams[y].strength - teams[x].strength || (x < y ? -1 : 1); }), byes = size - seeded.length;
    c.cup = { alive: seeded.slice(), byes: seeded.slice(0, byes), size: size, r: 0, pairs: null, done: -1, rounds: [], champion: null, out: null };
  }
  function cupPairs(c) {
    if (c.cup.pairs) return c.cup.pairs;
    var r = rngOf(c.seed * 17 + c.season * 5 + c.cup.r), pool = c.cup.alive.slice(), bye = [];
    if (c.cup.r === 0) { bye = c.cup.byes; pool = pool.filter(function (t) { return bye.indexOf(t) < 0; }); }
    pool = shuffled(pool, Math.floor(r() * 1e9)); var pairs = []; for (var i = 0; i + 1 < pool.length; i += 2) pairs.push({ home: pool[i], away: pool[i + 1] });
    c.cup.pairs = pairs; c.cup.curBye = bye; return pairs;
  }
  function cupDue(c) { return c.cup && !c.cup.champion && c.cup.r < CUP_AT.length && c.round === CUP_AT[c.cup.r] && c.cup.done !== c.cup.r; }
  function cupName(c) { var n = c.cup.size / Math.pow(2, c.cup.r); return CUP_NAMES[n] || ('دور ال' + n); }
  function playCupRound(c, mine, teams, comps) {
    var r = rngOf(c.seed * 29 + c.season * 3 + c.cup.r), pairs = cupPairs(c), winners = (c.cup.curBye || []).slice(), played = [], myRes = null, name = cupName(c);
    pairs.forEach(function (p) {
      var res = { home: p.home, away: p.away };
      if (mine && (p.home === c.team || p.away === c.team)) { res.hg = mine.hg; res.ag = mine.ag; } else { var s = C().simMatch(teams, p.home, p.away, r); res.hg = s.hg; res.ag = s.ag; }
      var d = C().decide(res, r, comps.egypt_cup, teams); res.winner = d.winner; res.how = d.how; played.push(res); winners.push(d.winner);
      if (p.home === c.team || p.away === c.team) { myRes = res; if (d.winner !== c.team) c.cup.out = name; }
    });
    c.cup.rounds.push({ name: name, ties: played });
    c.cup.alive = winners; c.cup.done = c.cup.r; c.cup.r++; c.cup.pairs = null; c.cup.curBye = null;
    if (winners.length === 1) { c.cup.champion = winners[0]; c.cup.r = CUP_AT.length; }
    return { cupRound: name, mine: myRes, cup: true };
  }

  /* ---------- CAF Champions League (32 clubs: 28 foreign + 4 Egyptian; prelim 2 legs, 4 groups of 4, QF/SF 2 legs, final 1 match) ---------- */
  var CAF_STEPS = ['P1', 'P2', 'G1', 'G2', 'G3', 'G4', 'G5', 'G6', 'Q1', 'Q2', 'S1', 'S2', 'F'];
  var CAF_AT = [2, 6, 7, 11, 16, 18, 23, 25, 28, 29, 30, 31, 33];
  var CAF_NAME = { P1: 'التمهيدي (ذهاب)', P2: 'التمهيدي (إياب)', Q1: 'ربع النهائي (ذهاب)', Q2: 'ربع النهائي (إياب)', S1: 'نصف النهائي (ذهاب)', S2: 'نصف النهائي (إياب)', F: 'النهائي' };
  function KFCOMPS() { return (typeof module === 'object' && module.exports) ? global.__KFCOMPS : window.KF_COMPS; }
  function cafName(st) { return st[0] === 'G' ? 'دور المجموعات · الجولة ' + st[1] : CAF_NAME[st]; }
  function cafInit(c, qual) {
    var comps = KFCOMPS(), teams = KFTEAMS();
    var pool = comps.caf_cl.foreignTeams.concat(qual).filter(function (t) { return !!teams[t]; });
    c.caf = { pool: pool, step: 0, alive: pool.slice(), ties: null, groups: null, hist: [], out: null, champion: null, qual: qual.slice(), user: qual.indexOf(c.team) >= 0 };
  }
  function cafDue(c) { return c.caf && !c.caf.champion && c.caf.step < CAF_STEPS.length && c.round === CAF_AT[c.caf.step] && c.caf.doneRound !== c.caf.step; }
  function cafStepMatches(c) { // matches of the current step as [{home,away,key}] built lazily
    var f = c.caf, st = CAF_STEPS[f.step], r = rngOf(c.seed * 41 + c.season * 11 + f.step), out = [];
    if (st === 'P1' || st === 'Q1' || st === 'S1') {
      if (!f.ties) { var pool = shuffled(f.alive, Math.floor(r() * 1e9)); f.ties = []; for (var i = 0; i + 1 < pool.length; i += 2) f.ties.push({ a: pool[i], b: pool[i + 1], l1: null, l2: null }); }
      f.ties.forEach(function (t, i) { out.push({ home: t.a, away: t.b, ti: i, leg: 1 }); });
    } else if (st === 'P2' || st === 'Q2' || st === 'S2') {
      f.ties.forEach(function (t, i) { out.push({ home: t.b, away: t.a, ti: i, leg: 2 }); });
    } else if (st === 'F') {
      if (!f.ties) { f.ties = [{ a: f.alive[0], b: f.alive[1], l1: null, l2: null }]; }
      out.push({ home: f.ties[0].a, away: f.ties[0].b, ti: 0, leg: 1 });
    } else {
      if (!f.groups) {
        var teams = KFTEAMS(), order = f.alive.slice().sort(function (x, y) { return teams[y].strength - teams[x].strength || (x < y ? -1 : 1); }), gs = [[], [], [], []];
        for (var p = 0; p < 4; p++) shuffled(order.slice(p * 4, p * 4 + 4), Math.floor(r() * 1e9) + p).forEach(function (t, gi) { gs[gi].push(t); });
        f.groups = gs.map(function (ids, gi) { return { name: 'المجموعة ' + String.fromCharCode(65 + gi), ids: ids, sched: C().roundRobin(ids, true), results: [] }; });
      }
      var k = +st[1] - 1; f.groups.forEach(function (g, gi) { g.sched[k].forEach(function (m) { out.push({ home: m.home, away: m.away, gi: gi }); }); });
    }
    return out;
  }
  function cafUserMatch(c) { var ms = cafStepMatches(c); return ms.filter(function (m) { return m.home === c.team || m.away === c.team; })[0] || null; }
  function cafPlay(c, mine, teams, comps) {
    var f = c.caf, st = CAF_STEPS[f.step], r = rngOf(c.seed * 53 + c.season * 7 + f.step), ms = cafStepMatches(c), myRes = null;
    ms.forEach(function (m) {
      var res = { home: m.home, away: m.away };
      if (mine && (m.home === c.team || m.away === c.team)) { res.hg = mine.hg; res.ag = mine.ag; } else { var s = C().simMatch(teams, m.home, m.away, r); res.hg = s.hg; res.ag = s.ag; }
      if (m.gi !== undefined) f.groups[m.gi].results.push(res); else { var t = f.ties[m.ti]; if (m.leg === 1) t.l1 = res; else t.l2 = res; }
      if (m.home === c.team || m.away === c.team) myRes = res;
    });
    // resolve ties after the last leg
    var last = st === 'P2' || st === 'Q2' || st === 'S2' || st === 'F';
    if (last) {
      var win = [];
      f.ties.forEach(function (t) {
        var ga = (t.l1.hg || 0) + (t.l2 ? t.l2.ag : 0), gb = (t.l1.ag || 0) + (t.l2 ? t.l2.hg : 0), w, how = 'agg';
        if (st === 'F') { ga = t.l1.hg; gb = t.l1.ag; }
        if (ga !== gb) w = ga > gb ? t.a : t.b; else {
          var ph = 0, pa = 0; for (var i = 0; i < 5; i++) { if (r() < 0.76) ph++; if (r() < 0.76) pa++; } while (ph === pa) { if (r() < 0.76) ph++; if (r() < 0.76) pa++; }
          w = ph > pa ? t.a : t.b; how = 'pens'; t.pens = [ph, pa];
        }
        t.winner = w; t.how = how; win.push(w);
        if ((t.a === c.team || t.b === c.team) && w !== c.team) f.out = cafName(st).replace(/ \(.*\)/, '');
      });
      f.alive = win; f.ties = null; if (st === 'F') f.champion = win[0];
      f.lastTie = null;
    }
    if (st === 'G6') {
      var q = []; f.groups.forEach(function (g) {
        var T = C().newTable(g.ids); g.results.forEach(function (x) { C().applyResult(T, x, 3, 1); });
        g.table = C().sortTable(T, g.results, ['points', 'headToHead', 'goalDiff', 'goalsFor']); g.table.slice(0, 2).forEach(function (x) { q.push(x.id); });
      });
      if (q.indexOf(c.team) < 0 && f.alive.indexOf(c.team) >= 0) f.out = 'دور المجموعات';
      f.alive = q;
    }
    f.hist.push({ stage: st, name: cafName(st) });
    f.doneRound = f.step; f.step++;
    return { caf: true, cafRound: cafName(st), mine: myRes };
  }
  function cafSettle(c) { // play CAF steps silently while the user is not a participant
    var teams = KFTEAMS(), comps = KFCOMPS(), g = 0;
    while (cafDue(c) && g++ < 20 && !cafUserIn(c)) cafPlay(c, null, teams, comps);
  }
  function cafUserIn(c) { return !!(c.caf && c.caf.alive.indexOf(c.team) >= 0 && cafUserMatch(c)); }
  function shuffled(a, seed) { var r = rngOf(seed), x = a.slice(); for (var i = x.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = x[i]; x[i] = x[j]; x[j] = t; } return x; }

  function create(teamId, seed, comps, squad) {
    var c = { v: 1, squad: squad || null, budget: 40, window: false, market: [], season: 1, seed: seed || 2026, team: teamId, divs: {}, results: {}, round: 0, history: [], log: [] };
    comps.egypt_league.divisions.forEach(function (d) { c.divs[d.id] = d.teams.slice(); c.results[d.id] = []; });
    schedule(c, comps); cupInit(c, comps, KFTEAMS()); cafInit(c, startQual(c, comps)); return c;
  }
  function startQual(c, comps) { var t = KFTEAMS(); return comps.egypt_league.divisions[0].teams.slice().sort(function (x, y) { return t[y].strength - t[x].strength; }).slice(0, 4); }
  function divOf(c, id) { var out = null; Object.keys(c.divs).forEach(function (k) { if (c.divs[k].indexOf(id) >= 0) out = k; }); return out; }
  function totalRounds(c) { return c.sched[Object.keys(c.sched)[0]].length; }
  function table(c, divId, comps) {
    var comp = comps.egypt_league, T = C().newTable(c.divs[divId]);
    c.results[divId].forEach(function (m) { C().applyResult(T, m, comp.pointsWin || 3, comp.pointsDraw || 1); });
    return C().sortTable(T, c.results[divId], comp.tiebreakers);
  }

  // Egyptian Super Cup: one match at the start of a season, league champion v cup winner (runner-up of the league if the same club)
  function supInit(c, champ, runnerUp, cupChamp) {
    var b = cupChamp && cupChamp !== champ ? cupChamp : runnerUp;
    c.sup = champ && b ? { season: c.season, a: champ, b: b, done: false, winner: null, res: null } : null;
  }
  function supDue(c) { return !!(c.sup && !c.sup.done && c.round === 0); }
  function supUser(c) { return supDue(c) && (c.sup.a === c.team || c.sup.b === c.team); }
  function supPlay(c, mine, teams, comps) {
    var s = c.sup, r = rngOf(c.seed * 41 + c.season * 7 + 3), res = { home: s.a, away: s.b };
    if (mine) { res.hg = mine.hg; res.ag = mine.ag; } else { var m = C().simMatch(teams, s.a, s.b, r); res.hg = m.hg; res.ag = m.ag; }
    var d = C().decide(res, r, comps.egypt_cup, teams); res.winner = d.winner; res.how = d.how; s.done = true; s.winner = d.winner; s.res = res;
    return { super: true, mine: (s.a === c.team || s.b === c.team) ? res : null, superRes: res };
  }
  function supSettle(c, teams, comps) { if (supDue(c) && !supUser(c)) supPlay(c, null, teams, comps); }
  function nextFixture(c) {
    supSettle(c, KFTEAMS(), KFCOMPS());
    if (supUser(c)) return { sup: true, name: 'كأس السوبر المصري', home: c.sup.a, away: c.sup.b, div: 'egypt_cup' };
    if (cupDue(c)) {
      var mp = cupPairs(c).filter(function (x) { return x.home === c.team || x.away === c.team; })[0];
      return mp ? { cup: true, name: cupName(c), home: mp.home, away: mp.away, div: 'egypt_cup' } : { cup: true, none: true, name: cupName(c), div: 'egypt_cup' };
    }
    cafSettle(c);
    if (cafDue(c)) { var um = cafUserMatch(c); if (um) return { caf: true, name: cafName(CAF_STEPS[c.caf.step]), home: um.home, away: um.away, div: 'caf_cl' }; }
    var d = divOf(c, c.team), rd = c.sched[d][c.round]; if (!rd) return null;
    var m = rd.filter(function (x) { return x.home === c.team || x.away === c.team; })[0];
    return m ? { div: d, round: c.round + 1, home: m.home, away: m.away } : null;
  }
  // plays the current matchday everywhere. mine = {hg, ag} for the user's match (else simulated).
  function advance(c, mine, teams, comps) {
    supSettle(c, teams, comps); if (supUser(c)) return supPlay(c, mine, teams, comps);
    if (cupDue(c)) return playCupRound(c, mine, teams, comps);
    cafSettle(c);
    if (cafDue(c) && cafUserMatch(c)) return cafPlay(c, mine, teams, comps);
    var r = rngOf(c.seed * 7919 + c.season * 131 + c.round), me = divOf(c, c.team), fx = nextFixture(c), summary = { round: c.round + 1, mine: null, ended: null };
    Object.keys(c.sched).forEach(function (d) {
      c.sched[d][c.round].forEach(function (m) {
        var res;
        if (fx && d === me && m.home === fx.home && m.away === fx.away && mine) res = { home: m.home, away: m.away, hg: mine.hg, ag: mine.ag };
        else res = C().simMatch(teams, m.home, m.away, r);
        res.round = c.round + 1; c.results[d].push(res);
        if (fx && d === me && m.home === fx.home && m.away === fx.away) summary.mine = res;
      });
    });
    c.round++;
    if (c.window && c.round === 1) { c.window = false; c.market = []; }
    if (c.round >= totalRounds(c)) summary.ended = endSeason(c, comps);
    return summary;
  }
  function endSeason(c, comps) {
    var comp = comps.egypt_league, names = Object.keys(c.divs), tabs = {}, mine = divOf(c, c.team);
    names.forEach(function (d) { tabs[d] = table(c, d, comps); });
    var pos = tabs[mine].map(function (x) { return x.id; }).indexOf(c.team) + 1, row = tabs[mine][pos - 1];
    var moves = [];
    for (var i = 0; i < names.length - 1; i++) {
      var up = tabs[names[i + 1]].slice(0, comp.promotion).map(function (x) { return x.id; });
      var down = tabs[names[i]].slice(-comp.relegation).map(function (x) { return x.id; });
      moves.push({ upper: names[i], lower: names[i + 1], promoted: up, relegated: down });
    }
    var rec = { season: c.season, div: mine, pos: pos, pts: row.pts, champion: tabs[names[0]][0].id, d1champion: tabs[names[0]][0].id, moved: null, cup: c.cup ? (c.cup.champion === c.team ? 'بطل' : (c.cup.out || 'لسه')) : null, cupChampion: c.cup && c.cup.champion };
    var nd = {}; names.forEach(function (d) { nd[d] = c.divs[d].slice(); });
    moves.forEach(function (m) {
      nd[m.upper] = nd[m.upper].filter(function (t) { return m.relegated.indexOf(t) < 0; }).concat(m.promoted);
      nd[m.lower] = nd[m.lower].filter(function (t) { return m.promoted.indexOf(t) < 0; }).concat(m.relegated);
      if (m.promoted.indexOf(c.team) >= 0) rec.moved = 'up'; if (m.relegated.indexOf(c.team) >= 0) rec.moved = 'down';
    });
    var d1 = tabs[names[0]].map(function (x) { return x.id; }), q = d1.slice(0, 2); if (c.cup && c.cup.champion && q.indexOf(c.cup.champion) < 0) q.push(c.cup.champion);
    d1.forEach(function (t) { if (q.length < 4 && q.indexOf(t) < 0) q.push(t); });
    rec.caf = c.caf ? (c.caf.champion === c.team ? 'بطل' : c.caf.user ? (c.caf.out || (c.caf.alive.indexOf(c.team) >= 0 ? 'لسه' : 'خرج')) : null) : null; rec.cafChampion = c.caf && c.caf.champion;
    c.history.push(rec); c.divs = nd; c.season++; c.round = 0; supInit(c, tabs[names[0]][0].id, tabs[names[0]][1].id, c.cup && c.cup.champion);
    names.forEach(function (d) { c.results[d] = []; }); schedule(c, comps); cupInit(c, comps, KFTEAMS()); cafInit(c, q);
    return rec;
  }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); return true; } catch (e) { return false; } }
  function load() { try { var c = JSON.parse(localStorage.getItem(KEY)); return c && c.v === 1 ? c : null; } catch (e) { return null; } }
  function clear() { try { localStorage.removeItem(KEY); } catch (e) {} }
  function exportText(c) { return JSON.stringify(c); }
  function importText(t) { var c = JSON.parse(t); if (!c || c.v !== 1 || !c.divs || !c.sched) throw new Error('bad save'); return c; }
  return { superInfo: function (c) { return c.sup || null; }, create: create, nextFixture: nextFixture, advance: advance, table: table, divOf: divOf, totalRounds: totalRounds, save: save, load: load, clear: clear, exportText: exportText, importText: importText };
});
