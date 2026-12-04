/* Transfer market between seasons. Works on the career state (career.squad, career.budget, career.market, career.window).
   Money is in millions of Egyptian pounds. Values come from player rating only (no real market data). */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.KFTransfers = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var MAX = 25, MIN = 15;
  // Prices are my estimates, not sourced player data. Idea: Transfermarkt-style market values (top Egyptian league player about 5M euro,
  // league average about 0.26M euro) turned into EGP at about 62 EGP per euro. Money below is in millions of EGP.
  var EUR = 62, POSF = { GK: 0.8, DF: 0.9, MF: 1, FW: 1.15 };
  function grp(pos) { return pos === 'GK' ? 'GK' : /^(CB|LB|RB|LWB|RWB|DF)/.test(pos) ? 'DF' : /^(ST|CF|LW|RW|FW|SS)/.test(pos) ? 'FW' : 'MF'; }
  function value(p) { var eur = 0.05 * Math.exp((p.rating - 50) * 0.1166) * (POSF[grp(p.pos)] || 1); var m = eur * EUR; return m >= 100 ? Math.round(m) : m >= 10 ? Math.round(m * 2) / 2 : Math.round(m * 10) / 10 || 0.5; }
  function askPrice(p, k) { var v = value(p) * (0.95 + (k % 7) * 0.06); return v >= 20 ? Math.round(v) : Math.round(v * 10) / 10; }
  function sellPrice(p) { var v = value(p) * 0.8; return v >= 20 ? Math.round(v) : Math.round(v * 10) / 10; }
  function loanFee(p) { return Math.max(0.3, Math.round(value(p) * 0.15 * 10) / 10); }
  function loanIncome(p) { return Math.max(0.2, Math.round(value(p) * 0.1 * 10) / 10); }
  function startBudget(strength) { var s = Math.max(0, (strength || 0.6) - 0.45); return Math.round(60 + 800 * s * s); }
  var USD = 54;
  // prize money for a finished season (rec from career.endSeason). league: champion 50M EGP (EPL announcement for 2026/27), the rest is my scale.
  function prizes(rec) {
    var d = rec.div, f = d === 'egypt_league_d1' ? 1 : d === 'egypt_league_d2' ? 0.16 : 0.05;
    var league = Math.max(8 * f, 50 * f * Math.pow(0.8, rec.pos - 1)), tv = d === 'egypt_league_d1' ? 30 : d === 'egypt_league_d2' ? 8 : 3;
    var cup = 0, ct = rec.cup || ''; if (ct === 'بطل') cup = 2; else if (ct === 'النهائي') cup = 1; else if (ct) cup = 0.1;
    var caf = 0, cf = rec.caf || ''; if (cf === 'بطل') caf = 6 * USD; else if (/نصف/.test(cf)) caf = 1.2 * USD; else if (/ربع/.test(cf)) caf = 0.9 * USD; else if (/المجموعات/.test(cf)) caf = 0.7 * USD; else if (/النهائي/.test(cf)) caf = 2 * USD;
    var r1 = function (x) { return Math.round(x * 10) / 10; };
    return { league: r1(league), tv: tv, cup: r1(cup), caf: r1(caf), promo: rec.moved === 'up' ? 8 : 0, total: r1(league + tv + cup + caf + (rec.moved === 'up' ? 8 : 0)) };
  }
  function rng(seed) { var a = seed | 0; return function () { a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  // season rollover: budget income, rating drift, open window, fresh market
  function openWindow(c, finish, teamsMap, playersOf, squadFor) {
    var r = rng(c.seed * 13 + c.season * 7);
    var pz = prizes(Object.assign({}, finish, { div: finish.div })); c.lastPrizes = pz;
    c.budget = Math.round(((c.budget || 0) + pz.total) * 10) / 10; c.lastIncome = pz.total;
    returnLoans(c);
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
    if (p.loan) return { ok: false, msg: 'ده لاعب معار ليك، مينفعش تبيعه' };
    if (c.squad.length <= MIN) return { ok: false, msg: 'لازم تفضل ' + MIN + ' لاعبين على الأقل' };
    var gks = c.squad.filter(function (x) { return x.pos === 'GK'; }); if (p.pos === 'GK' && gks.length <= 1) return { ok: false, msg: 'لازم يفضل حارس' };
    c.budget = Math.round((c.budget + sellPrice(p)) * 10) / 10; c.squad = c.squad.filter(function (x) { return x.id !== id; });
    return { ok: true };
  }
  function returnLoans(c) {
    c.squad = c.squad.filter(function (p) { return !p.loan; });
    (c.loanedOut || []).forEach(function (l) { var p = l.p; p.rating = Math.min(94, p.rating + 1); p.number = freeNumber(c, p.number); delete p.loanedTo; c.squad.push(p); });
    c.loanedOut = [];
  }
  function loanIn(c, id) {
    if (!c.window) return { ok: false, msg: 'السوق مقفول' };
    var p = c.market.filter(function (x) { return x.id === id; })[0]; if (!p) return { ok: false, msg: 'اللاعب مش موجود' };
    if (c.squad.length >= MAX) return { ok: false, msg: 'التشكيلة كاملة (' + MAX + ' لاعب)' };
    if (c.squad.filter(function (x) { return x.loan; }).length >= 5) return { ok: false, msg: 'أقصى حاجة 5 لاعبين معارين' };
    var fee = loanFee(p); if (c.budget < fee) return { ok: false, msg: 'الميزانية مش كفاية' };
    c.budget = Math.round((c.budget - fee) * 10) / 10; c.market = c.market.filter(function (x) { return x.id !== id; });
    c.squad.push({ id: c.team + ':l' + (c.nextId = (c.nextId || 100) + 1), name: p.name, pos: p.pos, rating: p.rating, number: freeNumber(c, 0), loan: true, from: p.from });
    return { ok: true };
  }
  function loanOut(c, id) {
    if (!c.window) return { ok: false, msg: 'السوق مقفول' };
    var p = c.squad.filter(function (x) { return x.id === id; })[0]; if (!p) return { ok: false, msg: 'اللاعب مش موجود' };
    if (p.loan) return { ok: false, msg: 'ده لاعب معار ليك، مينفعش تعيره' };
    c.loanedOut = c.loanedOut || []; if (c.loanedOut.length >= 5) return { ok: false, msg: 'أقصى حاجة 5 لاعبين معارين بره' };
    if (c.squad.length <= MIN) return { ok: false, msg: 'لازم تفضل ' + MIN + ' لاعبين على الأقل' };
    var gks = c.squad.filter(function (x) { return x.pos === 'GK'; }); if (p.pos === 'GK' && gks.length <= 1) return { ok: false, msg: 'لازم يفضل حارس' };
    var inc = loanIncome(p); c.budget = Math.round((c.budget + inc) * 10) / 10;
    c.squad = c.squad.filter(function (x) { return x.id !== id; }); c.loanedOut.push({ p: p, income: inc });
    return { ok: true };
  }
  function closeWindow(c) { c.window = false; c.market = []; }
  return { loanIn: loanIn, loanOut: loanOut, loanFee: loanFee, loanIncome: loanIncome, prizes: prizes, startBudget: startBudget, value: value, askPrice: askPrice, sellPrice: sellPrice, openWindow: openWindow, buy: buy, sell: sell, closeWindow: closeWindow, makeMarket: makeMarket, rng: rng, MAX: MAX, MIN: MIN };
});
