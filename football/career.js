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
  function shuffled(a, seed) { var r = rngOf(seed), x = a.slice(); for (var i = x.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = x[i]; x[i] = x[j]; x[j] = t; } return x; }

  function create(teamId, seed, comps, squad) {
    var c = { v: 1, squad: squad || null, budget: 40, window: false, market: [], season: 1, seed: seed || 2026, team: teamId, divs: {}, results: {}, round: 0, history: [], log: [] };
    comps.egypt_league.divisions.forEach(function (d) { c.divs[d.id] = d.teams.slice(); c.results[d.id] = []; });
    schedule(c, comps); cupInit(c, comps, KFTEAMS()); return c;
  }
  function divOf(c, id) { var out = null; Object.keys(c.divs).forEach(function (k) { if (c.divs[k].indexOf(id) >= 0) out = k; }); return out; }
  function totalRounds(c) { return c.sched[Object.keys(c.sched)[0]].length; }
  function table(c, divId, comps) {
    var comp = comps.egypt_league, T = C().newTable(c.divs[divId]);
    c.results[divId].forEach(function (m) { C().applyResult(T, m, comp.pointsWin || 3, comp.pointsDraw || 1); });
    return C().sortTable(T, c.results[divId], comp.tiebreakers);
  }
  function nextFixture(c) {
    if (cupDue(c)) {
      var mp = cupPairs(c).filter(function (x) { return x.home === c.team || x.away === c.team; })[0];
      return mp ? { cup: true, name: cupName(c), home: mp.home, away: mp.away, div: 'egypt_cup' } : { cup: true, none: true, name: cupName(c), div: 'egypt_cup' };
    }
    var d = divOf(c, c.team), rd = c.sched[d][c.round]; if (!rd) return null;
    var m = rd.filter(function (x) { return x.home === c.team || x.away === c.team; })[0];
    return m ? { div: d, round: c.round + 1, home: m.home, away: m.away } : null;
  }
  // plays the current matchday everywhere. mine = {hg, ag} for the user's match (else simulated).
  function advance(c, mine, teams, comps) {
    if (cupDue(c)) return playCupRound(c, mine, teams, comps);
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
    c.history.push(rec); c.divs = nd; c.season++; c.round = 0;
    names.forEach(function (d) { c.results[d] = []; }); schedule(c, comps); cupInit(c, comps, KFTEAMS());
    return rec;
  }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); return true; } catch (e) { return false; } }
  function load() { try { var c = JSON.parse(localStorage.getItem(KEY)); return c && c.v === 1 ? c : null; } catch (e) { return null; } }
  function clear() { try { localStorage.removeItem(KEY); } catch (e) {} }
  function exportText(c) { return JSON.stringify(c); }
  function importText(t) { var c = JSON.parse(t); if (!c || c.v !== 1 || !c.divs || !c.sched) throw new Error('bad save'); return c; }
  return { create: create, nextFixture: nextFixture, advance: advance, table: table, divOf: divOf, totalRounds: totalRounds, save: save, load: load, clear: clear, exportText: exportText, importText: importText };
});
