/* Dream Team mode (Ultimate-Team style). Own save (localStorage kf_dream), separate from the career save.
   Cards come from the squads of all clubs (names from the identity pack when loaded). Ratings/prices are game numbers, not real data. */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.KFDream = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var KEY = 'kf_dream';
  var RAR = [{ id: 0, ar: 'برونزي', min: 0 }, { id: 1, ar: 'فضي', min: 62 }, { id: 2, ar: 'دهبي', min: 70 }, { id: 3, ar: 'نادر', min: 76 }, { id: 4, ar: 'أسطورة', min: 81 }];
  RAR[2].ar = 'ذهبي';
  var PACKS = [
    { id: 'bronze', ar: 'باكدج برونزي', price: 600, cards: 5, w: [66, 28, 6, 0, 0], min: 0, note: 'أغلبه برونزي وفضي' },
    { id: 'silver', ar: 'باكدج فضي', price: 1800, cards: 5, w: [20, 52, 25, 3, 0], min: 1, note: 'كارت فضي على الأقل' },
    { id: 'gold', ar: 'باكدج ذهبي', price: 5000, cards: 5, w: [0, 22, 56, 19, 3], min: 2, note: 'كارت ذهبي على الأقل وفرصة للنادر' },
    { id: 'elite', ar: 'باكدج النجوم', price: 14000, cards: 5, w: [0, 0, 40, 48, 12], min: 3, note: 'كارت نادر على الأقل وفرصة للأسطورة' }
  ];
  var FORMS = ['4-4-2', '4-3-3', '3-5-2'];
  var LEVELS = 10;
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = (t + Math.imul(t ^ t >>> 7, 61 | t)) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function rarOf(r) { var o = 0; RAR.forEach(function (x) { if (r >= x.min) o = x.id; }); return o; }
  function sellValue(c) { return Math.round(25 * Math.pow(1.19, c.rating - 50) / 10) * 10 + 20; }
  var pool = null;
  // pool of every club player as a self-contained card
  function buildPool(teams, playersOf, squadMod) {
    var out = []; Object.keys(teams).forEach(function (tid) {
      var t = teams[tid]; var sq = squadMod.baseSquad(tid, playersOf(tid), t.strength);
      sq.forEach(function (p, i) { out.push({ id: tid + ':' + p.number + ':' + i, team: tid, number: p.number, name: p.name, pos: p.pos, rating: p.rating }); });
    }); return out;
  }
  function setPool(p) { pool = p; }
  function pick(r, rar, groupPos) { var l = pool.filter(function (c) { return rarOf(c.rating) === rar && (!groupPos || groupPos(c)); }); if (!l.length) l = pool; return l[(r() * l.length) | 0]; }
  function roll(r, w, min) { var tot = w.reduce(function (a, b) { return a + b; }, 0), x = r() * tot, k = 0; for (var i = 0; i < w.length; i++) { x -= w[i]; if (x < 0) { k = i; break; } } return Math.max(k, min); }
  function fresh(seed) {
    var st = { v: 1, seed: seed || (Date.now() % 1e9), coins: 3000, cards: {}, form: '4-4-2', xi: [], bench: [], level: 1, best: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0, streak: 0, packsOpened: 0, cleared: {}, log: [] };
    var r = rng(st.seed), need = { GK: 2, D: 6, M: 5, F: 4 }, G = window_KFSquad().GROUP;
    Object.keys(need).forEach(function (g) {
      var n = need[g], tries = 0;
      while (n > 0 && tries++ < 500) { var c = pool[(r() * pool.length) | 0]; if (G[c.pos] === g && rarOf(c.rating) <= 1 && !st.cards[c.id]) { st.cards[c.id] = { c: c, n: 1 }; n--; } }
    });
    autoXI(st); return st;
  }
  var SQ = null; function window_KFSquad() { return SQ; }
  function init(squadMod, p) { SQ = squadMod; pool = p; }
  function owned(st) { return Object.keys(st.cards).map(function (k) { return st.cards[k].c; }); }
  function autoXI(st) {
    var slots = SQ.FORMS[st.form], used = {}, xi = [];
    slots.forEach(function (sg) { var best = null; owned(st).forEach(function (c) { if (used[c.id]) return; var e = SQ.effective(c, sg); if (!best || e > best.e) best = { c: c, e: e }; }); if (best) { used[best.c.id] = 1; xi.push(best.c.id); } });
    st.xi = xi; return st;
  }
  // chemistry per player 0..3: +1 per clubmate in the XI (max 2), +1 when 6 or more of the XI are from the same country
  function chem(st) {
    var cs = st.xi.map(function (id) { return st.cards[id] && st.cards[id].c; }), cn = {};
    cs.forEach(function (c) { if (c) { var k = c.team.slice(0, 2); cn[k] = (cn[k] || 0) + 1; } });
    return cs.map(function (c, i) { if (!c) return 0; var l = 0; cs.forEach(function (d, j) { if (j !== i && d && d.team === c.team) l++; }); return Math.min(3, Math.min(2, l) + (cn[c.team.slice(0, 2)] >= 6 ? 1 : 0)); });
  }
  function roster(st) {
    var slots = SQ.FORMS[st.form], per = chem(st);
    return st.xi.map(function (id, i) { var c = st.cards[id].c; return { name: c.name, number: c.number, rating: Math.min(99, SQ.effective(c, slots[i]) + per[i]), team: c.team }; });
  }
  function teamRating(st) { var r = roster(st); return r.length ? Math.round(r.reduce(function (a, p) { return a + p.rating; }, 0) / r.length) : 0; }
  function valid(st) { return st.xi.length === 11 && new Set(st.xi).size === 11 && st.xi.every(function (i) { return st.cards[i]; }); }
  function openPack(st, packId, free) {
    var pk = PACKS.filter(function (p) { return p.id === packId; })[0]; if (!pk) return null; if (!free && st.coins < pk.price) return null;
    if (!free) st.coins -= pk.price; st.packsOpened++;
    var r = rng(hash(st.seed + ':' + st.packsOpened + ':' + packId)), got = [];
    for (var i = 0; i < pk.cards; i++) { var rar = roll(r, pk.w, i === pk.cards - 1 ? pk.min : 0); got.push(pick(r, rar)); }
    // order cheap to rare so the best card is revealed last
    got.sort(function (a, b) { return a.rating - b.rating; });
    return got.map(function (c) { var had = st.cards[c.id]; if (had) had.n++; else st.cards[c.id] = { c: c, n: 1 }; return { card: c, dup: !!had }; });
  }
  function sell(st, id, all) {
    var e = st.cards[id]; if (!e) return 0; if (st.xi.indexOf(id) >= 0 && e.n <= 1) return -1;
    var cnt = all ? (st.xi.indexOf(id) >= 0 ? e.n - 1 : e.n) : 1; if (cnt <= 0) return 0;
    var gain = sellValue(e.c) * cnt; e.n -= cnt; if (e.n <= 0) delete st.cards[id]; st.coins += gain; return gain;
  }
  function sellDupes(st) { var g = 0; Object.keys(st.cards).forEach(function (id) { var e = st.cards[id]; if (e.n > 1) { var k = e.n - 1; g += sellValue(e.c) * k; e.n = 1; } }); st.coins += g; return g; }
  // ladder: level 1 = weakest team ... level 10 = strongest
  function ladder(teams) {
    var ids = Object.keys(teams).filter(function (t) { return teams[t].country === 'EG' || true; }).sort(function (a, b) { return teams[a].strength - teams[b].strength; });
    var out = []; for (var l = 0; l < LEVELS; l++) { var idx = Math.round(l / (LEVELS - 1) * (ids.length - 1)); out.push(ids[idx]); } return out;
  }
  function levelInfo(l) { return { level: l, diff: Math.min(0.9, 0.18 + l * 0.075), win: 500 + l * 250, draw: 200 + l * 60, loss: 100 + l * 20, bonus: l >= 8 ? 'elite' : l >= 5 ? 'gold' : l >= 3 ? 'silver' : 'bronze' }; }
  function result(st, level, gf, ga) {
    var li = levelInfo(level), out = { coins: 0, pack: null, res: gf > ga ? 'W' : gf === ga ? 'D' : 'L' };
    out.coins = (out.res === 'W' ? li.win : out.res === 'D' ? li.draw : li.loss) + gf * 50 + (ga === 0 ? 150 : 0);
    if (out.res === 'W') { st.wins++; st.streak++; if (st.streak >= 3) out.coins += 100 * Math.min(5, st.streak - 2); if (!st.cleared[level]) { st.cleared[level] = 1; out.pack = li.bonus; if (level === st.level && st.level < LEVELS) st.level++; } }
    else { if (out.res === 'D') st.draws++; else st.losses++; st.streak = 0; }
    st.gf += gf; st.ga += ga; st.coins += out.coins; st.log.unshift({ l: level, gf: gf, ga: ga, c: out.coins }); st.log.length = Math.min(st.log.length, 10);
    return out;
  }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1 && s.cards) return s; } catch (e) {} return null; }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function wipe() { try { localStorage.removeItem(KEY); } catch (e) {} }
  return { RAR: RAR, PACKS: PACKS, FORMS: FORMS, LEVELS: LEVELS, init: init, buildPool: buildPool, fresh: fresh, rarOf: rarOf, sellValue: sellValue, owned: owned, autoXI: autoXI, chem: chem, roster: roster, teamRating: teamRating, valid: valid, openPack: openPack, sell: sell, sellDupes: sellDupes, ladder: ladder, levelInfo: levelInfo, result: result, load: load, save: save, wipe: wipe, pool: function () { return pool; } };
});
