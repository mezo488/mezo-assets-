/* Squads and lineups. Players come from the identity pack when it has them, else a generated fictional squad.
   Lineup per team is saved in localStorage (kf_lineup_<teamId>) as { form, xi: [playerId x11 in slot order] }. */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.KFSquad = factory(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var FORMS = {
    '4-4-2': ['GK', 'D', 'D', 'D', 'D', 'M', 'M', 'M', 'M', 'F', 'F'],
    '4-3-3': ['GK', 'D', 'D', 'D', 'D', 'M', 'M', 'M', 'F', 'F', 'F'],
    '3-5-2': ['GK', 'D', 'D', 'D', 'M', 'M', 'M', 'M', 'M', 'F', 'F']
  };
  // pitch layout for the screen: [x%, y%] per slot, y from own goal (bottom) upward; matches game_core FORM order
  var LAYOUT = {
    '4-4-2': [[50, 92], [14, 72], [38, 74], [62, 74], [86, 72], [12, 48], [38, 50], [62, 50], [88, 48], [36, 22], [64, 22]],
    '4-3-3': [[50, 92], [14, 72], [38, 74], [62, 74], [86, 72], [28, 50], [50, 52], [72, 50], [16, 22], [50, 16], [84, 22]],
    '3-5-2': [[50, 92], [24, 74], [50, 76], [76, 74], [10, 48], [30, 52], [50, 54], [70, 52], [90, 48], [36, 22], [64, 22]]
  };
  var GROUP = { GK: 'GK', CB: 'D', LB: 'D', RB: 'D', DM: 'M', CM: 'M', AM: 'M', LM: 'M', RM: 'M', LW: 'F', RW: 'F', SS: 'F', ST: 'F' };
  var POS_AR = { GK: 'حارس', CB: 'مدافع', LB: 'ظهير أيسر', RB: 'ظهير أيمن', DM: 'ارتكاز', CM: 'وسط', AM: 'صانع ألعاب', LM: 'جناح أيسر', RM: 'جناح أيمن', LW: 'جناح أيسر', RW: 'جناح أيمن', SS: 'مهاجم ثاني', ST: 'مهاجم' };
  var FIRST = ['كريم', 'ياسين', 'عمر', 'زياد', 'مروان', 'هشام', 'طارق', 'سامي', 'نبيل', 'وليد', 'رامي', 'شادي', 'فادي', 'إيهاب', 'جمال', 'صبري', 'مدحت', 'عادل', 'هيثم', 'تامر', 'بلال', 'أيمن', 'خالد', 'ماهر', 'سيف', 'حازم', 'رأفت', 'لؤي'];
  var LAST = ['منصور', 'الشاذلي', 'عزمي', 'فؤاد', 'رشدي', 'الجندي', 'سعفان', 'مرتضى', 'كامل', 'ناجي', 'بدير', 'حمزة', 'الصاوي', 'عطية', 'زكي', 'قنديل', 'عبيد', 'شلبي', 'غنيم', 'الدسوقي', 'مبروك', 'نصار', 'سليمان', 'درويش', 'عوض', 'ماضي', 'الفيومي', 'خليل'];
  var TEMPLATE = ['GK', 'GK', 'CB', 'CB', 'CB', 'LB', 'RB', 'DM', 'CM', 'CM', 'AM', 'LM', 'RM', 'LW', 'RW', 'ST', 'ST', 'SS'];
  var NUMS = [1, 22, 4, 5, 15, 3, 2, 6, 8, 14, 10, 11, 7, 17, 19, 9, 20, 18];

  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  function generate(teamId, strength) {
    var r = rng(hash(teamId)), used = {}, base = 50 + (strength || 0.7) * 30, out = [];
    TEMPLATE.forEach(function (pos, i) {
      var nm; do { nm = FIRST[(r() * FIRST.length) | 0] + ' ' + LAST[(r() * LAST.length) | 0]; } while (used[nm]); used[nm] = 1;
      var star = (pos === 'ST' || pos === 'AM' || pos === 'CM') && i < 12 ? 3 : 0;
      out.push({ id: teamId + ':' + i, name: nm, pos: pos, number: NUMS[i], rating: Math.round(Math.max(45, Math.min(92, base + star + (i < 11 ? 2 : -4) + (r() - 0.5) * 12))) });
    });
    return out;
  }
  // players for a team: pack players first (they get ids), else generated
  function squadFor(teamId, packPlayers, strength) {
    try { var cs = JSON.parse(localStorage.getItem('kf_career')); if (cs && cs.team === teamId && Array.isArray(cs.squad) && cs.squad.length) return cs.squad; } catch (e) {}
    return baseSquad(teamId, packPlayers, strength);
  }
  // the team's own squad without any career transfers applied (used for the Dream Team card pool)
  function baseSquad(teamId, packPlayers, strength) {
    var list = packPlayers && packPlayers.length ? packPlayers.map(function (p, i) { return { id: teamId + ':' + i, name: p.name, pos: p.pos || 'CM', number: p.number || (i + 1), rating: p.rating || 60 }; }) : generate(teamId, strength);
    return list;
  }
  function group(p) { return GROUP[p.pos] || 'M'; }
  // effective rating in a slot: out-of-position players lose 12, a keeper outfield (or outfielder in goal) loses 30
  function effective(p, slotGroup) { var g = group(p); if (g === slotGroup) return p.rating; return p.rating - (g === 'GK' || slotGroup === 'GK' ? 30 : 12); }
  function autoPick(squad, form) {
    var slots = FORMS[form] || FORMS['4-4-2'], used = {}, xi = [];
    slots.forEach(function (sg) {
      var best = null; squad.forEach(function (p) { if (used[p.id]) return; var e = effective(p, sg); if (!best || e > best.e) best = { p: p, e: e }; });
      used[best.p.id] = 1; xi.push(best.p.id);
    });
    return xi;
  }
  function load(teamId, squad) {
    var s = null;
    try { s = JSON.parse(localStorage.getItem('kf_lineup_' + teamId)); } catch (e) {}
    var ids = {}; squad.forEach(function (p) { ids[p.id] = 1; });
    if (!s || !FORMS[s.form] || !Array.isArray(s.xi) || s.xi.length !== 11 || s.xi.some(function (i) { return !ids[i]; }) || new Set(s.xi).size !== 11) s = { form: '4-4-2', xi: autoPick(squad, '4-4-2') };
    return s;
  }
  function save(teamId, lineup) { try { localStorage.setItem('kf_lineup_' + teamId, JSON.stringify(lineup)); } catch (e) {} }
  // roster for the sim: slot order matches game_core FORM order
  function roster(squad, lineup) {
    var byId = {}; squad.forEach(function (p) { byId[p.id] = p; });
    var sl = FORMS[lineup.form];
    return lineup.xi.map(function (id, i) { var p = byId[id]; return { name: p.name, number: p.number, rating: effective(p, sl[i]) }; });
  }
  function teamRating(squad, lineup) { var r = roster(squad, lineup); return Math.round(r.reduce(function (a, p) { return a + p.rating; }, 0) / r.length); }
  return { FORMS: FORMS, LAYOUT: LAYOUT, GROUP: GROUP, POS_AR: POS_AR, squadFor: squadFor, baseSquad: baseSquad, group: group, effective: effective, autoPick: autoPick, load: load, save: save, roster: roster, teamRating: teamRating };
});
