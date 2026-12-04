/* Transfer market between seasons. Works on the career state (career.squad, career.budget, career.market, career.window).
   Money is in millions of Egyptian pounds. Values come from player rating only (no real market data). */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.KFTransfers = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var MAX = 25, MIN = 15;
  function value(p) { var x = Math.max(0, p.rating - 50); return Math.max(0.3, Math.round(x * x / 36 * 10) / 10 + 0.3); }
  function askPrice(p, k) { return Math.round(value(p) * (0.95 + (k % 7) * 0.06) * 10) / 10; }
  function sellPrice(p) { return Math.round(value(p) * 0.8 * 10) / 10; }
  function rng(seed) { var a = seed | 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // season rollover: budget income, rating drift, open window, fresh market
  function openWindow(c, finish, teamsMap, playersOf, squadFor) {
    var r = rng(c.seed * 13 + c.season * 7);
    var prize = Math.max(6, 28 - (finish.pos - 1) * 1.4) * (finish.div === 'egypt_league_d1' ? 1 : finish.div === 'egypt_league_d2' ? 0.5 : 0.3);
    c.budget = Math.round(((c.budget || 0) + prize + (finish.moved === 'up' ? 8 : 0)) * 10) / 10; c.lastIncome = Math.round(prize * 10) / 10;
    c.squad.forEach(function (p) { p.rating = Math.max(40, Math.min(94, p.rating + Math.round(r() * 5 - 2))); });
    c.window = true; c.market = makeMarket(c, teamsMap, playersOf, squadFor, r);
  }
  function makeMarket(c, teamsMap, playersOf, squadFor, r) {
    var ids = Object.keys(teamsMap).filter(function (i) { return i !== c.team; }), out = [], used = {};
    for (var n = 0; n < 60 && out.length < 36; n++) {
      var tid = ids[Math.floor(r() * ids.length)], sq = squadFor(tid, playersOf(tid), (teamsMap[tid] || {}).strength);
      var p = sq[Math.floor(r() * sq.length)], key = tid + ':' + p.id; if (used[key]) continue; used[key] = 1;
      var rate = Math.max(45, Math.min(92, p.rating + Math.round(r() * 6 - 3)));
      var q = { id: 'mk' + c.season + '_' + out.length, name: p.name, pos: p.pos, rating: rate, number: 0, from: tid };
      q.price = askPrice(q, Math.floor(r() * 100)); out.push(q);
    }
    return out.sort(function (a, b) { return b.rating - a.rating; });
  }
  function freeNumber(c, want) { var used = {}; c.squad.forEach(function (p) { used[p.number] = 1; }); if (want && !used[want]) return want; for (var i = 2; i < 100; i++) if (!used[i]) return i; return 99; }
  function buy(c, id) {
    if (!c.window) return { ok: false, msg: 'السوق مقفول' };
    var p = c.market.filter(function (x) { return x.id === id; })[0]; if (!p) return { ok: false, msg: 'اللاعب مش موجود' };
    if (c.squad.length >= MAX) return { ok: false, msg: 'التشكيلة كاملة (' + MAX + ' لاعب)' };
    if (c.budget < p.price) return { ok: false, msg: 'الميزانية مش كفاية' };
    c.budget = Math.round((c.budget - p.price) * 10) / 10; c.market = c.market.filter(function (x) { return x.id !== id; });
    c.squad.push({ id: c.team + ':t' + (c.nextId = (c.nextId || 100) + 1), name: p.name, pos: p.pos, rating: p.rating, number: freeNumber(c, 0) });
    return { ok: true };
  }
  function sell(c, id) {
    if (!c.window) return { ok: false, msg: 'السوق مقفول' };
    var p = c.squad.filter(function (x) { return x.id === id; })[0]; if (!p) return { ok: false, msg: 'اللاعب مش موجود' };
    if (c.squad.length <= MIN) return { ok: false, msg: 'لازم تفضل ' + MIN + ' لاعبين على الأقل' };
    var gks = c.squad.filter(function (x) { return x.pos === 'GK'; }); if (p.pos === 'GK' && gks.length <= 1) return { ok: false, msg: 'لازم يفضل حارس' };
    c.budget = Math.round((c.budget + sellPrice(p)) * 10) / 10; c.squad = c.squad.filter(function (x) { return x.id !== id; });
    return { ok: true };
  }
  function closeWindow(c) { c.window = false; c.market = []; }
  return { value: value, askPrice: askPrice, sellPrice: sellPrice, openWindow: openWindow, buy: buy, sell: sell, closeWindow: closeWindow, makeMarket: makeMarket, rng: rng, MAX: MAX, MIN: MIN };
});
