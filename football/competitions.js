/* Kira Football competition model. Pure logic, works in browser and node.
   Competition types: league_divisions, cup, caf (qualifying + groups + knockout). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Competitions = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function poisson(r, lam) { var L = Math.exp(-lam), k = 0, p = 1; do { k++; p *= r(); } while (p > L); return k - 1; }
  function shuffle(a, r) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  // Quick sim used for AI-vs-AI matches. A played match supplies its own result instead.
  function simMatch(teams, home, away, r, opts) {
    opts = opts || {};
    var h = teams[home].strength, a = teams[away].strength;
    var q = Math.pow((0.5 + h) / (0.5 + a), 3.2), lh = 1.35 * q * 1.12, la = 1.15 / q;
    var res = { home: home, away: away, hg: poisson(r, lh), ag: poisson(r, la) };
    return res;
  }

  /* ---------- league ---------- */
  function roundRobin(ids, double) {
    var t = ids.slice(); if (t.length % 2) t.push(null);
    var n = t.length, rounds = [];
    for (var rd = 0; rd < n - 1; rd++) {
      var m = [];
      for (var i = 0; i < n / 2; i++) {
        var a = t[i], b = t[n - 1 - i];
        if (a !== null && b !== null) m.push(rd % 2 ? { home: b, away: a } : { home: a, away: b });
      }
      rounds.push(m);
      t.splice(1, 0, t.pop());
    }
    if (double) rounds = rounds.concat(rounds.map(function (rd) { return rd.map(function (m) { return { home: m.away, away: m.home }; }); }));
    return rounds;
  }
  function newTable(ids) { var t = {}; ids.forEach(function (id) { t[id] = { id: id, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }; }); return t; }
  function applyResult(table, res, pw, pd) {
    var H = table[res.home], A = table[res.away];
    H.p++; A.p++; H.gf += res.hg; H.ga += res.ag; A.gf += res.ag; A.ga += res.hg;
    if (res.hg > res.ag) { H.w++; A.l++; H.pts += pw; }
    else if (res.hg < res.ag) { A.w++; H.l++; A.pts += pw; }
    else { H.d++; A.d++; H.pts += pd; A.pts += pd; }
  }
  function sortTable(table, results, tiebreakers) {
    var rows = Object.keys(table).map(function (k) { return table[k]; });
    function h2h(a, b) {
      var pa = 0, pb = 0;
      (results || []).forEach(function (m) {
        if (m.home === a && m.away === b) { pa += m.hg > m.ag ? 3 : m.hg === m.ag ? 1 : 0; pb += m.hg < m.ag ? 3 : m.hg === m.ag ? 1 : 0; }
        if (m.home === b && m.away === a) { pb += m.hg > m.ag ? 3 : m.hg === m.ag ? 1 : 0; pa += m.hg < m.ag ? 3 : m.hg === m.ag ? 1 : 0; }
      });
      return pb - pa;
    }
    tiebreakers = tiebreakers || ['points', 'goalDiff', 'goalsFor', 'headToHead'];
    rows.sort(function (x, y) {
      for (var i = 0; i < tiebreakers.length; i++) {
        var k = tiebreakers[i], d = 0;
        if (k === 'points') d = y.pts - x.pts;
        else if (k === 'goalDiff') d = (y.gf - y.ga) - (x.gf - x.ga);
        else if (k === 'goalsFor') d = y.gf - x.gf;
        else if (k === 'headToHead') d = h2h(x.id, y.id);
        if (d) return d;
      }
      return x.id < y.id ? -1 : 1;
    });
    return rows;
  }
  function playLeague(div, teams, comp, r) {
    var rounds = roundRobin(div.teams, true), table = newTable(div.teams), results = [];
    rounds.forEach(function (rd, i) { rd.forEach(function (m) { var res = simMatch(teams, m.home, m.away, r); res.round = i + 1; results.push(res); applyResult(table, res, comp.pointsWin, comp.pointsDraw); }); });
    return { id: div.id, name: div.name, rounds: rounds.length, results: results, table: sortTable(table, results, comp.tiebreakers) };
  }
  function playLeagueSystem(comp, teams, seed) {
    var r = rng(seed), out = comp.divisions.map(function (d) { return playLeague(d, teams, comp, r); });
    var moves = [];
    for (var i = 0; i < out.length - 1; i++) {
      var up = out[i + 1].table.slice(0, comp.promotion).map(function (x) { return x.id; });
      var down = out[i].table.slice(-comp.relegation).map(function (x) { return x.id; });
      moves.push({ from: out[i + 1].id, to: out[i].id, promoted: up, relegated: down });
    }
    return { divisions: out, moves: moves };
  }

  /* ---------- knockout ---------- */
  function decide(res, r, comp, teams) {
    // single match winner: extra time then penalties on a draw
    var w = res.hg > res.ag ? res.home : res.hg < res.ag ? res.away : null;
    if (w) return { winner: w, how: '90' };
    if (comp.extraTime !== false) {
      var et = simMatch(teams, res.home, res.away, r); var g1 = Math.round(et.hg / 3), g2 = Math.round(et.ag / 3);
      if (g1 !== g2) { res.etHg = g1; res.etAg = g2; return { winner: g1 > g2 ? res.home : res.away, how: 'et' }; }
    }
    var ph = 0, pa = 0; for (var i = 0; i < 5; i++) { if (r() < 0.76) ph++; if (r() < 0.76) pa++; }
    while (ph === pa) { if (r() < 0.76) ph++; if (r() < 0.76) pa++; }
    res.pens = [ph, pa]; return { winner: ph > pa ? res.home : res.away, how: 'pens' };
  }
  function tie(teams, a, b, legs, r, comp) {
    // returns {winner, legsPlayed:[...]}; two legs: aggregate (away goals off by default), then ET/pens in leg 2
    if (legs === 1) { var m = simMatch(teams, a, b, r); var d = decide(m, r, comp, teams); return { a: a, b: b, winner: d.winner, how: d.how, matches: [m] }; }
    var l1 = simMatch(teams, a, b, r), l2 = simMatch(teams, b, a, r);
    var ga = l1.hg + l2.ag, gb = l1.ag + l2.hg;
    if (comp.awayGoals && ga === gb) { var aa = l2.ag, ba = l1.ag; if (aa !== ba) return { a: a, b: b, winner: aa > ba ? a : b, how: 'away', matches: [l1, l2] }; }
    if (ga !== gb) return { a: a, b: b, winner: ga > gb ? a : b, how: 'agg', matches: [l1, l2] };
    var ph = 0, pb = 0; for (var i = 0; i < 5; i++) { if (r() < 0.76) ph++; if (r() < 0.76) pb++; }
    while (ph === pb) { if (r() < 0.76) ph++; if (r() < 0.76) pb++; }
    l2.pens = [pb, ph]; return { a: a, b: b, winner: ph > pb ? a : b, how: 'pens', matches: [l1, l2] };
  }
  function roundName(n) { return n === 2 ? 'النهائي' : n === 4 ? 'نصف النهائي' : n === 8 ? 'ربع النهائي' : 'دور ال' + n; }
  function knockout(ids, teams, comp, r, legsFor) {
    // pad to a power of two with byes for the best seeds
    var seeded = ids.slice().sort(function (x, y) { return teams[y].strength - teams[x].strength; });
    var size = 1; while (size < seeded.length) size *= 2;
    var byes = size - seeded.length, cur = seeded.slice(0, byes), rest = shuffle(seeded.slice(byes), r), rounds = [];
    var first = true; var pool = rest;
    while (true) {
      var pairs = []; for (var i = 0; i + 1 < pool.length; i += 2) pairs.push([pool[i], pool[i + 1]]);
      var winners = []; var played = [];
      pairs.forEach(function (p) { var t = tie(teams, p[0], p[1], legsFor(pool.length + (first ? byes : 0)), r, comp); played.push(t); winners.push(t.winner); });
      var next = (first ? cur : []).concat(winners); if (first) first = false;
      rounds.push({ name: roundName(size / Math.pow(2, rounds.length)), ties: played, byes: rounds.length === 0 ? cur : [] });
      pool = shuffle(next, r);
      if (pool.length === 1) return { champion: pool[0], rounds: rounds };
      if (pool.length === 0) return { champion: null, rounds: rounds };
    }
  }
  function playCup(comp, teams, seed) { var r = rng(seed); var k = knockout(comp.teams, teams, comp, r, function () { return comp.legs || 1; }); return k; }

  /* ---------- CAF Champions League ---------- */
  function playCAF(comp, teams, seed, egyptQualifiers) {
    var r = rng(seed), all = comp.foreignTeams.concat(egyptQualifiers || []);
    // pre-qualifying: if more than 32 teams the weakest play two-leg ties for the last group-stage places
    var need = comp.groupCount * comp.groupSize, pre = [];
    var pool = all.slice().sort(function (x, y) { return teams[y].strength - teams[x].strength; });
    var direct = pool.slice(0, Math.min(need, pool.length)), extra = pool.slice(need);
    if (extra.length) {
      // knock out as many of the weakest direct teams as there are extras, in two-leg preliminary ties
      var contest = direct.splice(-extra.length).concat(extra).reverse();
      var pairs = []; contest = shuffle(contest, r); for (var i = 0; i + 1 < contest.length; i += 2) pairs.push([contest[i], contest[i + 1]]);
      pairs.forEach(function (p) { var t = tie(teams, p[0], p[1], 2, r, comp); pre.push(t); direct.push(t.winner); });
    }
    // draw groups: seeded pots by strength
    var order = direct.slice(0, need).sort(function (x, y) { return teams[y].strength - teams[x].strength; });
    var groups = []; for (var g = 0; g < comp.groupCount; g++) groups.push([]);
    for (var p = 0; p < comp.groupSize; p++) { var potTeams = shuffle(order.slice(p * comp.groupCount, (p + 1) * comp.groupCount), r); potTeams.forEach(function (t, gi) { groups[gi].push(t); }); }
    var groupOut = groups.map(function (ids, gi) {
      var rounds = roundRobin(ids, true), table = newTable(ids), results = [];
      rounds.forEach(function (rd, i) { rd.forEach(function (m) { var res = simMatch(teams, m.home, m.away, r); res.round = i + 1; results.push(res); applyResult(table, res, 3, 1); }); });
      return { name: 'المجموعة ' + String.fromCharCode(65 + gi), results: results, table: sortTable(table, results, ['points', 'headToHead', 'goalDiff', 'goalsFor']) };
    });
    var qualified = []; groupOut.forEach(function (g) { g.table.slice(0, comp.advancePerGroup).forEach(function (x) { qualified.push(x.id); }); });
    // knockout: two legs until the final, which is a single match
    var k = knockout(qualified, teams, comp, r, function (n) { return n === 2 && comp.finalSingleMatch ? 1 : 2; });
    return { preliminary: pre, groups: groupOut, knockout: k };
  }

  /* ---------- season ---------- */
  function playSeason(comps, teams, seed) {
    var league = playLeagueSystem(comps.egypt_league, teams, seed);
    var cup = playCup(comps.egypt_cup, teams, seed + 1);
    var d1 = league.divisions[0].table.map(function (x) { return x.id; });
    var q = d1.slice(0, 2); if (cup.champion && q.indexOf(cup.champion) < 0) q.push(cup.champion);
    var runner = d1.filter(function (x) { return q.indexOf(x) < 0; })[0]; if (q.length < comps.caf_cl.qualifiers.fromEgypt && runner) q.push(runner);
    while (q.length < comps.caf_cl.qualifiers.fromEgypt) { var nx = d1.filter(function (x) { return q.indexOf(x) < 0; })[0]; if (!nx) break; q.push(nx); }
    var caf = playCAF(comps.caf_cl, teams, seed + 2, q.slice(0, comps.caf_cl.qualifiers.fromEgypt));
    return { league: league, cup: cup, caf: caf, cafEgyptQualifiers: q };
  }

  return { decide: decide, rng: rng, simMatch: simMatch, roundRobin: roundRobin, playLeagueSystem: playLeagueSystem, playCup: playCup, playCAF: playCAF, playSeason: playSeason, sortTable: sortTable, newTable: newTable, applyResult: applyResult };
});
