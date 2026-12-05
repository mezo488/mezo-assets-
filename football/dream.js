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
  // بطاقة خاصة: نسخة أقوى من نفس اللاعب بإطار مختلف، وممكن تمتلكها مع النسخة العادية
  var SPECIAL = [
    { id: 'gold', ar: 'خاصة', min: 74, boost: 3, ch: { bronze: 0.03, silver: 0.05, gold: 0.09, elite: 0.14 } },
    { id: 'icon', ar: 'أيقونة', min: 84, boost: 4, ch: { bronze: 0.0, silver: 0.01, gold: 0.03, elite: 0.07 } }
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
    var st = { v: 1, seed: seed || (Date.now() % 1e9), coins: 3000, cards: {}, form: '4-4-2', xi: [], bench: [], level: 1, best: 0, wins: 0, draws: 0, losses: 0, gf: 0, ga: 0, streak: 0, packsOpened: 0, cleared: {}, log: [], tac: 'balanced', lg: null, lgHist: [], mi: null };
    var r = rng(st.seed), need = { GK: 2, D: 6, M: 5, F: 4 }, G = window_KFSquad().GROUP;
    Object.keys(need).forEach(function (g) {
      var n = need[g], tries = 0;
      while (n > 0 && tries++ < 500) { var c = pool[(r() * pool.length) | 0]; if (G[c.pos] === g && rarOf(c.rating) <= 1 && !st.cards[c.id]) { st.cards[c.id] = { c: c, n: 1 }; n--; } }
    });
    autoXI(st); return st;
  }
  var SQ = null; function window_KFSquad() { return SQ; }
  function init(squadMod, p) { SQ = squadMod; pool = p; }
  function boost(e) { var lv = e.lv || 0; return lv ? Object.assign({}, e.c, { rating: e.c.rating + lv, base: e.c.rating, lv: lv }) : e.c; }
  function owned(st) { return Object.keys(st.cards).map(function (k) { return boost(st.cards[k]); }); }
  function cardOf(st, id) { return st.cards[id] ? boost(st.cards[id]) : null; }
  function autoXI(st) {
    var slots = SQ.FORMS[st.form], used = {}, xi = [];
    slots.forEach(function (sg) { var best = null; owned(st).forEach(function (c) { if (used[c.id]) return; var e = SQ.effective(c, sg); if (!best || e > best.e) best = { c: c, e: e }; }); if (best) { used[best.c.id] = 1; xi.push(best.c.id); } });
    st.xi = xi; return st;
  }
  // chemistry per player 0..3: +1 per clubmate in the XI (max 2), +1 when 6 or more of the XI are from the same country
  function chem(st) {
    var cs = st.xi.map(function (id) { return st.cards[id] && st.cards[id].c; }), cn = {};
    cs.forEach(function (c) { if (c) { var k = c.ctry || c.team.slice(0, 2); cn[k] = (cn[k] || 0) + 1; } });
    return cs.map(function (c, i) { if (!c) return 0; var l = 0; cs.forEach(function (d, j) { if (j !== i && d && d.team === c.team) l++; }); return Math.min(3, Math.min(2, l) + (cn[c.ctry || c.team.slice(0, 2)] >= 6 ? 1 : 0)); });
  }

  // managers: fictional first names only. Each one fixes the team style and adds line bonuses. One active at a time. Prices are estimates.
  var MGR = [
    { id: 'm0', real: 'Carlo Ancelotti', ar: 'سالم', style: 'متوازن', tac: 'balanced', price: 0, bonus: { GK: 1, D: 1, M: 1, F: 1 }, rar: 'عادي' },
    { id: 'm1', real: 'Jurgen Klopp', ar: 'أدهم', style: 'ضغط عالي', tac: 'press', price: 4000, bonus: { M: 2, F: 1 }, rar: 'نادر' },
    { id: 'm2', real: 'Jose Mourinho', ar: 'رامي', style: 'هجمات مرتدة', tac: 'counter', price: 4500, bonus: { F: 3 }, rar: 'نادر' },
    { id: 'm3', real: 'Pep Guardiola', ar: 'تامر', style: 'استحواذ', tac: 'poss', price: 5000, bonus: { M: 3 }, rar: 'ملحمي' },
    { id: 'm4', real: 'Diego Simeone', ar: 'ساهر', style: 'دفاع متأخر', tac: 'deep', price: 4000, bonus: { GK: 2, D: 2 }, rar: 'نادر' }
  ];
  function mgrState(st) { if (!st.mgr) st.mgr = { own: ['m0'], act: null }; return st.mgr; }
  function mgrOf(st) { var s = mgrState(st); return s.act ? MGR.filter(function (m) { return m.id === s.act; })[0] || null : null; }
  function effTac(st) { var m = mgrOf(st); return m ? m.tac : (st.tac || 'balanced'); }
  function buyMgr(st, id) { var m = MGR.filter(function (x) { return x.id === id; })[0], s = mgrState(st); if (!m || s.own.indexOf(id) >= 0) return { ok: false, why: 'owned' }; if (st.coins < m.price) return { ok: false, why: 'coins' }; st.coins -= m.price; s.own.push(id); return { ok: true }; }
  function setMgr(st, id) { var s = mgrState(st); if (id && s.own.indexOf(id) < 0) return false; s.act = id || null; return true; }
  function roster(st) {
    var slots = SQ.FORMS[st.form], per = chem(st);
    return st.xi.map(function (id, i) { var c = boost(st.cards[id]); return { name: c.name, number: c.number, rating: Math.min(99, SQ.effective(c, slots[i]) + per[i] + ((mgrOf(st) && mgrOf(st).bonus[slots[i]]) || 0)), team: c.team }; });
  }
  function teamRating(st) { var r = roster(st); return r.length ? Math.round(r.reduce(function (a, p) { return a + p.rating; }, 0) / r.length) : 0; }
  function valid(st) { return st.xi.length === 11 && new Set(st.xi).size === 11 && st.xi.every(function (i) { return st.cards[i]; }); }
  function openPack(st, packId, free) {
    var pk = PACKS.filter(function (p) { return p.id === packId; })[0]; if (!pk) return null; if (!free && st.coins < pk.price) return null;
    if (!free) st.coins -= pk.price; st.packsOpened++; track(st, 'packs', 1);
    var r = rng(hash(st.seed + ':' + st.packsOpened + ':' + packId)), got = [];
    for (var i = 0; i < pk.cards; i++) { var rar = roll(r, pk.w, i === pk.cards - 1 ? pk.min : 0); got.push(specialise(r, pick(r, rar), pk.id)); }
    // order cheap to rare so the best card is revealed last
    got.sort(function (a, b) { return a.rating - b.rating; });
    return got.map(function (c) { var had = st.cards[c.id]; if (had) had.n++; else st.cards[c.id] = { c: c, n: 1 }; return { card: c, dup: !!had }; });
  }
  function specialise(r, c, packId) {
    var t = null;
    for (var i = SPECIAL.length - 1; i >= 0; i--) { var sp = SPECIAL[i]; if (c.rating >= sp.min && r() < (sp.ch[packId] || 0)) { t = sp; break; } }
    if (!t) return c;
    var o = {}; Object.keys(c).forEach(function (k) { o[k] = c[k]; });
    o.rating = Math.min(95, c.rating + t.boost); o.base = c.rating; o.sp = t.id; o.spAr = t.ar; o.id = c.id + ':' + t.id;
    return o;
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
    out.coins = Math.round(((out.res === 'W' ? li.win : out.res === 'D' ? li.draw : li.loss) + gf * 50 + (ga === 0 ? 150 : 0)) * (1 + STAD.bonus * stadLv(st)));
    if (out.res === 'W') { st.wins++; st.streak++; if (st.streak >= 3) out.coins += 100 * Math.min(5, st.streak - 2); if (!st.cleared[level]) { st.cleared[level] = 1; out.pack = li.bonus; if (level === st.level && st.level < LEVELS) st.level++; } }
    else { if (out.res === 'D') st.draws++; else st.losses++; st.streak = 0; }
    track(st, 'matches', 1); track(st, 'goals', gf); if (ga === 0) track(st, 'cs', 1); if (out.res === 'W') track(st, 'wins', 1);
    st.gf += gf; st.ga += ga; st.coins += out.coins; st.log.unshift({ l: level, gf: gf, ga: ga, c: out.coins }); st.log.length = Math.min(st.log.length, 10);
    return out;
  }

  // ---------- batch 1: tactics, upgrades, missions, league ----------
  var TACS = [{ id: 'balanced', ar: 'متوازن' }, { id: 'press', ar: 'ضغط عالي' }, { id: 'deep', ar: 'دفاع متأخر' }, { id: 'counter', ar: 'هجمات مرتدة' }, { id: 'poss', ar: 'استحواذ' }];
  function aiTac(id) { return TACS[hash('tac' + id) % 5].id; }
  function upgCost(e) { var lv = e.lv || 0, base = 400 * (lv + 1) * (lv + 1); return e.n > 1 ? Math.round(base / 2) : base; }
  function upgrade(st, id) {
    var e = st.cards[id]; if (!e) return { ok: false, why: 'no' }; var lv = e.lv || 0; if (lv >= 5) return { ok: false, why: 'max' };
    var cost = upgCost(e); if (st.coins < cost) return { ok: false, why: 'coins', cost: cost };
    st.coins -= cost; if (e.n > 1) e.n--; e.lv = lv + 1; track(st, 'upg', 1); return { ok: true, cost: cost, lv: e.lv };
  }
  var MIS = [
    { id: 'd1', p: 'd', key: 'matches', t: 3, ar: 'العب 3 مباريات', coins: 600 },
    { id: 'd2', p: 'd', key: 'goals', t: 4, ar: 'اسجل 4 أهداف', coins: 500 },
    { id: 'd3', p: 'd', key: 'packs', t: 1, ar: 'افتح باكدج', coins: 300 },
    { id: 'w1', p: 'w', key: 'wins', t: 8, ar: 'اكسب 8 مباريات', pack: 'silver' },
    { id: 'w2', p: 'w', key: 'goals', t: 20, ar: 'اسجل 20 هدف', pack: 'gold' },
    { id: 'w3', p: 'w', key: 'cs', t: 3, ar: 'نضّف شباكك 3 مرات', coins: 2000 },
    { id: 'w4', p: 'w', key: 'upg', t: 2, ar: 'رقّي كارت مرتين', coins: 1500 }
  ];
  // تحديات التشكيل: بتتقاس على الـ11 اللي في الملعب، وكل واحدة بتتستلم مرة واحدة
  var SBC = [
    { id: 's1', ar: 'تقييم الفريق 78 أو أكتر', t: 78, coins: 1200 },
    { id: 's2', ar: '5 لاعبين من نفس البلد في التشكيلة', t: 5, coins: 1500 },
    { id: 's3', ar: '3 مهاجمين في التشكيلة', t: 3, pack: 'silver' },
    { id: 's4', ar: 'حارس بتقييم 82 أو أكتر', t: 82, coins: 1000 },
    { id: 's5', ar: 'كارت خاص واحد في التشكيلة', t: 1, pack: 'gold' },
    { id: 's6', ar: 'كل الـ11 بتقييم 76 أو أكتر', t: 76, coins: 2500 }
  ];
  // الملعب والأكاديمية
  var STAD = { costs: [1500, 4000, 9000], bonus: 0.05 };
  var ACAD = { costs: [2000, 5000, 12000], every: 6 * 3600 * 1000, band: [[60, 72], [65, 76], [70, 80], [75, 84]] };
  function stadLv(st) { return st.stad || 0; }
  function acadLv(st) { return st.acad || 0; }
  function stadUp(st) {
    var lv = stadLv(st); if (lv >= 3) return null;
    var c = STAD.costs[lv]; if (st.coins < c) return null;
    st.coins -= c; st.stad = lv + 1; return st.stad;
  }
  function acadUp(st) {
    var lv = acadLv(st); if (lv >= 3) return null;
    var c = ACAD.costs[lv]; if (st.coins < c) return null;
    st.coins -= c; st.acad = lv + 1; return st.acad;
  }
  function acadInfo(st) {
    var lv = acadLv(st), last = st.acadAt || 0, wait = Math.max(0, last + ACAD.every - Date.now());
    return { lv: lv, ready: wait <= 0, wait: wait, band: ACAD.band[lv], nextCost: lv < 3 ? ACAD.costs[lv] : 0 };
  }
  function acadTake(st) {
    var i = acadInfo(st); if (!i.ready) return null;
    var b = i.band, all = pool || [], cand = all.filter(function (c) { return c.rating >= b[0] && c.rating <= b[1]; });
    if (!cand.length) cand = all.slice();
    if (!cand.length) return null;
    var pick = cand[Math.floor(Math.random() * cand.length)], c = {};
    Object.keys(pick).forEach(function (k) { c[k] = pick[k]; });
    c.id = pick.id + ':acad' + Date.now(); c.rating = Math.min(88, pick.rating + 2);
    st.cards[c.id] = { c: c, n: 1 }; st.acadAt = Date.now();
    return c;
  }
  // إنجازات: بتتحسب من الإحصائيات الموجودة أصلا، مفيش عداد جديد
  var ACH = [
    { id: 'a1', ar: 'أول فوز', t: 1, f: function (st) { return st.wins; } },
    { id: 'a2', ar: '10 انتصارات', t: 10, f: function (st) { return st.wins; } },
    { id: 'a3', ar: '50 انتصار', t: 50, f: function (st) { return st.wins; } },
    { id: 'a4', ar: '25 هدف', t: 25, f: function (st) { return st.gf; } },
    { id: 'a5', ar: '100 هدف', t: 100, f: function (st) { return st.gf; } },
    { id: 'a6', ar: '10 باكدجات', t: 10, f: function (st) { return st.packsOpened; } },
    { id: 'a7', ar: '50 باكدج', t: 50, f: function (st) { return st.packsOpened; } },
    { id: 'a8', ar: 'خلصت الـ10 درجات', t: 10, f: function (st) { return Object.keys(st.cleared || {}).length; } },
    { id: 'a9', ar: 'كارت خاص', t: 1, f: function (st) { return Object.keys(st.cards || {}).filter(function (k) { return !!st.cards[k].c.sp; }).length; } },
    { id: 'a10', ar: '5 كروت خاصة', t: 5, f: function (st) { return Object.keys(st.cards || {}).filter(function (k) { return !!st.cards[k].c.sp; }).length; } },
    { id: 'a11', ar: '3 تحديات تشكيل', t: 3, f: function (st) { return Object.keys(st.sbc || {}).length; } },
    { id: 'a12', ar: 'تقييم الفريق 80', t: 80, f: function (st) { return teamRating(st); } }
  ];
  function achList(st) {
    return ACH.map(function (a) { var v = a.f(st) || 0; return { id: a.id, ar: a.ar, have: Math.min(v, a.t), t: a.t, done: v >= a.t }; });
  }
  // تشكيلات محفوظة: بتحفظ الـ11 والخطة، وبترجعهم لو الكروت لسه معاك
  function lineupSave(st, name) {
    if (!st.xi.length) return null;
    st.ln = st.ln || [];
    var nm = name || ('تشكيلة ' + (st.ln.length + 1));
    st.ln.push({ n: nm, f: st.form, x: st.xi.slice() });
    if (st.ln.length > 8) st.ln.shift();
    return nm;
  }
  function lineupLoad(st, i) {
    var l = (st.ln || [])[i]; if (!l) return null;
    var have = l.x.filter(function (id) { return !!st.cards[id]; }).length;
    if (have < 11) return { ok: false, have: have };
    st.form = l.f; st.xi = l.x.slice();
    return { ok: true, n: l.n };
  }
  function lineupDel(st, i) { if (st.ln && st.ln[i]) st.ln.splice(i, 1); }
  function sbcCtx(st) {
    var cs = st.xi.map(function (id) { return st.cards[id] ? boost(st.cards[id]) : null; }).filter(Boolean), by = {};
    cs.forEach(function (c) { var k = c.ctry || c.team.slice(0, 2); by[k] = (by[k] || 0) + 1; });
    var maxC = 0; Object.keys(by).forEach(function (k) { if (by[k] > maxC) maxC = by[k]; });
    var gk = cs.filter(function (c) { return c.pos === 'GK'; }), fw = cs.filter(function (c) { return c.pos === 'ST' || c.pos === 'LW' || c.pos === 'RW'; });
    return { n: cs.length, tr: teamRating(st), maxC: maxC,
      fw: fw.length, gkMax: gk.reduce(function (a, c) { return Math.max(a, c.rating); }, 0),
      sp: cs.filter(function (c) { return !!c.sp; }).length,
      minR: cs.length ? cs.reduce(function (a, c) { return Math.min(a, c.rating); }, 99) : 0 };
  }
  function sbcInfo(st) {
    var x = sbcCtx(st), full = x.n >= 11;
    var prog = { s1: full ? x.tr : 0, s2: full ? x.maxC : 0, s3: full ? x.fw : 0, s4: full ? x.gkMax : 0, s5: full ? x.sp : 0, s6: full ? x.minR : 0 };
    return SBC.map(function (s) {
      var p = prog[s.id] || 0;
      return { id: s.id, ar: s.ar, prog: Math.min(p, s.t), t: s.t, done: p >= s.t, claimed: !!(st.sbc && st.sbc[s.id]), coins: s.coins || 0, pack: s.pack || null };
    });
  }
  function sbcClaim(st, id) {
    var x = sbcInfo(st).filter(function (y) { return y.id === id; })[0];
    if (!x || !x.done || x.claimed) return null;
    st.sbc = st.sbc || {}; st.sbc[id] = 1; if (x.coins) st.coins += x.coins;
    return { coins: x.coins || 0, pack: x.pack || null };
  }
  function dayKey() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  function weekKey() { return String(Math.floor((Date.now() - new Date().getTimezoneOffset() * -60000 + 3 * 864e5) / (7 * 864e5))); }
  function miSync(st) {
    var m = st.mi; if (!m) m = st.mi = { d: dayKey(), w: weekKey(), pd: {}, pw: {}, cd: {}, cw: {} };
    if (m.d !== dayKey()) { m.d = dayKey(); m.pd = {}; m.cd = {}; }
    if (m.w !== weekKey()) { m.w = weekKey(); m.pw = {}; m.cw = {}; }
    return m;
  }
  function track(st, key, n) { var m = miSync(st); m.pd[key] = (m.pd[key] || 0) + n; m.pw[key] = (m.pw[key] || 0) + n; }
  function missions(st) {
    var m = miSync(st); return MIS.map(function (x) { var pr = (x.p === 'd' ? m.pd : m.pw)[x.key] || 0, cl = !!(x.p === 'd' ? m.cd : m.cw)[x.id]; return Object.assign({}, x, { prog: Math.min(pr, x.t), done: pr >= x.t, claimed: cl }); });
  }
  function claim(st, id) {
    var x = missions(st).filter(function (y) { return y.id === id; })[0]; if (!x || !x.done || x.claimed) return null;
    (x.p === 'd' ? st.mi.cd : st.mi.cw)[id] = 1; if (x.coins) st.coins += x.coins; return { coins: x.coins || 0, pack: x.pack || null };
  }
  // league: 5 tiers (5 = lowest), 10 matches per season vs the tier's club band, top 3 of 11 promoted, bottom 3 relegated
  var TIER_AR = { 5: 'الدرجة الخامسة', 4: 'الدرجة الرابعة', 3: 'الدرجة التالتة', 2: 'الدرجة التانية', 1: 'الدرجة الأولى' };
  function bandOf(teams, tier) {
    var ids = Object.keys(teams).sort(function (a, b) { return teams[a].strength - teams[b].strength || (a < b ? -1 : 1); }), n = ids.length, st0 = Math.round((5 - tier) / 4 * (n - 12));
    return ids.slice(st0, st0 + 12);
  }
  function lgNew(st, teams, tier, season) {
    var r = rng(hash(st.seed + ':lg:' + season + ':' + tier)), band = bandOf(teams, tier), arr = band.slice();
    for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    var opp = arr.slice(0, 10), lo = teams[band[0]].strength, hi = teams[band[band.length - 1]].strength || lo + 1;
    var riv = opp.map(function (id) { var sn = (teams[id].strength - lo) / Math.max(0.001, hi - lo); return Math.max(2, Math.round(9 + 11 * sn + (r() - 0.5) * 8)); });
    st.lg = { tier: tier, season: season, i: 0, pts: 0, gf: 0, ga: 0, opp: opp, riv: riv, res: [] };
    return st.lg;
  }
  function lgInit(st, teams) { if (!st.lg) lgNew(st, teams, 5, 1); return st.lg; }
  function lgInfo(tier) { return { tier: tier, ar: TIER_AR[tier], diff: Math.min(0.9, 0.2 + (5 - tier) * 0.15), win: 250 + (5 - tier) * 150, draw: 100 + (5 - tier) * 40, loss: 50, season: 800 * (6 - tier) }; }
  function lgTable(st) {
    var L = st.lg, k = L.i / 10, rows = L.opp.map(function (id, ix) { return { id: id, pts: Math.floor(L.riv[ix] * k), you: false }; });
    rows.push({ id: 'you', pts: L.pts, you: true });
    rows.sort(function (a, b) { return b.pts - a.pts || (a.you ? -1 : 1); }); return rows;
  }
  function lgResult(st, teams, gf, ga) {
    var L = st.lg, li = lgInfo(L.tier), res = gf > ga ? 'W' : gf === ga ? 'D' : 'L', coins = (res === 'W' ? li.win : res === 'D' ? li.draw : li.loss) + gf * 30 + (ga === 0 ? 100 : 0);
    L.pts += res === 'W' ? 3 : res === 'D' ? 1 : 0; L.gf += gf; L.ga += ga; L.i++; L.res.push([gf, ga]);
    track(st, 'matches', 1); track(st, 'goals', gf); if (res === 'W') track(st, 'wins', 1); if (ga === 0) track(st, 'cs', 1);
    st.gf += gf; st.ga += ga; if (res === 'W') st.wins++; else if (res === 'D') st.draws++; else st.losses++;
    var out = { coins: Math.round(coins * (1 + STAD.bonus * stadLv(st))), res: res, pack: null, note: null };
    if (L.i >= 10) {
      var rows = lgTable(st), pos = 1 + rows.filter(function (x) { return !x.you && x.pts > L.pts; }).length;
      var move = pos <= 3 && L.tier > 1 ? 'up' : pos >= 9 && L.tier < 5 ? 'down' : 'stay', nt = move === 'up' ? L.tier - 1 : move === 'down' ? L.tier + 1 : L.tier;
      out.coins += li.season + (pos === 1 ? 1500 : 0); if (pos === 1) out.pack = L.tier <= 2 ? 'elite' : L.tier <= 4 ? 'gold' : 'silver';
      out.note = 'خلص الموسم ' + L.season + ': المركز ' + pos + ' من 11 برصيد ' + L.pts + ' نقطة. ' + (move === 'up' ? 'صعدت لـ ' + TIER_AR[nt] : move === 'down' ? 'هبطت لـ ' + TIER_AR[nt] : 'فضلت في ' + TIER_AR[nt]) + '. جايزة الموسم ' + (li.season + (pos === 1 ? 1500 : 0)) + ' كوين';
      st.lgHist.unshift({ s: L.season, t: L.tier, pos: pos, pts: L.pts }); st.lgHist.length = Math.min(st.lgHist.length, 10);
      st.coins += out.coins; lgNew(st, teams, nt, L.season + 1); return out;
    }
    st.coins += out.coins; return out;
  }
  function load() { try { var s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1 && s.cards) return s; } catch (e) {} return null; }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }
  function wipe() { try { localStorage.removeItem(KEY); } catch (e) {} }
  return { STAD: STAD, ACAD: ACAD, stadLv: stadLv, acadLv: acadLv, stadUp: stadUp, acadUp: acadUp, acadInfo: acadInfo, acadTake: acadTake, ACH: ACH, achList: achList, lineupSave: lineupSave, lineupLoad: lineupLoad, lineupDel: lineupDel, SBC: SBC, sbcInfo: sbcInfo, sbcClaim: sbcClaim, SPECIAL: SPECIAL, MGR: MGR, mgrState: mgrState, mgrOf: mgrOf, effTac: effTac, buyMgr: buyMgr, setMgr: setMgr, TACS: TACS, aiTac: aiTac, upgCost: upgCost, upgrade: upgrade, MIS: MIS, missions: missions, claim: claim, track: track, TIER_AR: TIER_AR, lgInit: lgInit, lgInfo: lgInfo, lgTable: lgTable, lgResult: lgResult, cardOf: cardOf, RAR: RAR, PACKS: PACKS, FORMS: FORMS, LEVELS: LEVELS, init: init, buildPool: buildPool, fresh: fresh, rarOf: rarOf, sellValue: sellValue, owned: owned, autoXI: autoXI, chem: chem, roster: roster, teamRating: teamRating, valid: valid, openPack: openPack, sell: sell, sellDupes: sellDupes, ladder: ladder, levelInfo: levelInfo, result: result, load: load, save: save, wipe: wipe, pool: function () { return pool; } };
});
