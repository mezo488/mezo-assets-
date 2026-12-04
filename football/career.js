/* Career mode: the Egyptian league (3 divisions, home and away) played one matchday at a time, seasons, promotion and relegation, save game.
   State is plain JSON so it saves to localStorage ('kf_career') and exports to a file. */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.KFCareer = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var KEY = 'kf_career';
  function C() { return (typeof module === 'object' && module.exports) ? require('./competitions.js') : window.Competitions; }
  function rngOf(seed) { return C().rng(seed); }

  function schedule(c, comps) {
    c.sched = {};
    comps.egypt_league.divisions.forEach(function (d) { c.sched[d.id] = C().roundRobin(shuffled(c.divs[d.id], c.seed + c.season * 31), true); });
  }
  function shuffled(a, seed) { var r = rngOf(seed), x = a.slice(); for (var i = x.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = x[i]; x[i] = x[j]; x[j] = t; } return x; }

  function create(teamId, seed, comps, squad) {
    var c = { v: 1, squad: squad || null, budget: 40, window: false, market: [], season: 1, seed: seed || 2026, team: teamId, divs: {}, results: {}, round: 0, history: [], log: [] };
    comps.egypt_league.divisions.forEach(function (d) { c.divs[d.id] = d.teams.slice(); c.results[d.id] = []; });
    schedule(c, comps); return c;
  }
  function divOf(c, id) { var out = null; Object.keys(c.divs).forEach(function (k) { if (c.divs[k].indexOf(id) >= 0) out = k; }); return out; }
  function totalRounds(c) { return c.sched[Object.keys(c.sched)[0]].length; }
  function table(c, divId, comps) {
    var comp = comps.egypt_league, T = C().newTable(c.divs[divId]);
    c.results[divId].forEach(function (m) { C().applyResult(T, m, comp.pointsWin || 3, comp.pointsDraw || 1); });
    return C().sortTable(T, c.results[divId], comp.tiebreakers);
  }
  function nextFixture(c) {
    var d = divOf(c, c.team), rd = c.sched[d][c.round]; if (!rd) return null;
    var m = rd.filter(function (x) { return x.home === c.team || x.away === c.team; })[0];
    return m ? { div: d, round: c.round + 1, home: m.home, away: m.away } : null;
  }
  // plays the current matchday everywhere. mine = {hg, ag} for the user's match (else simulated).
  function advance(c, mine, teams, comps) {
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
    var rec = { season: c.season, div: mine, pos: pos, pts: row.pts, champion: tabs[names[0]][0].id, d1champion: tabs[names[0]][0].id, moved: null };
    var nd = {}; names.forEach(function (d) { nd[d] = c.divs[d].slice(); });
    moves.forEach(function (m) {
      nd[m.upper] = nd[m.upper].filter(function (t) { return m.relegated.indexOf(t) < 0; }).concat(m.promoted);
      nd[m.lower] = nd[m.lower].filter(function (t) { return m.promoted.indexOf(t) < 0; }).concat(m.relegated);
      if (m.promoted.indexOf(c.team) >= 0) rec.moved = 'up'; if (m.relegated.indexOf(c.team) >= 0) rec.moved = 'down';
    });
    c.history.push(rec); c.divs = nd; c.season++; c.round = 0;
    names.forEach(function (d) { c.results[d] = []; }); schedule(c, comps);
    return rec;
  }
  function save(c) { try { localStorage.setItem(KEY, JSON.stringify(c)); return true; } catch (e) { return false; } }
  function load() { try { var c = JSON.parse(localStorage.getItem(KEY)); return c && c.v === 1 ? c : null; } catch (e) { return null; } }
  function clear() { try { localStorage.removeItem(KEY); } catch (e) {} }
  function exportText(c) { return JSON.stringify(c); }
  function importText(t) { var c = JSON.parse(t); if (!c || c.v !== 1 || !c.divs || !c.sched) throw new Error('bad save'); return c; }
  return { create: create, nextFixture: nextFixture, advance: advance, table: table, divOf: divOf, totalRounds: totalRounds, save: save, load: load, clear: clear, exportText: exportText, importText: importText };
});
