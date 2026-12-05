/* World clubs (England, Spain, Italy, Germany, France, Saudi, Portugal, Netherlands).
   The data file is big, so it loads only when asked. Clubs are added to KF_TEAMS only for the moment a match uses them. */
var KFWorld = (function () {
  // السطر اللي تحت هو المفتاح: للداتا الحقيقية 'data/world_clubs.js'، وللخيالية 'data/fiction_clubs.js'
  var SRC = 'data/world_clubs.js';
  var loading = null, byId = null;
  function index() {
    if (byId || typeof KF_WORLD === 'undefined') return;
    byId = {}; KF_WORLD.leagues.forEach(function (l) { l.clubs.forEach(function (c) { byId[c.id] = { club: c, league: l }; }); });
  }
  function load(cb) {
    if (typeof KF_WORLD !== 'undefined') { index(); cb(true); return; }
    if (loading) { loading.push(cb); return; }
    loading = [cb];
    var s = document.createElement('script'); s.src = SRC;
    s.onload = function () { index(); var l = loading; loading = null; l.forEach(function (f) { f(true); }); };
    s.onerror = function () { var l = loading; loading = null; l.forEach(function (f) { f(false); }); };
    document.head.appendChild(s);
  }
  function isWorld(id) { return typeof id === 'string' && id.indexOf('w_') === 0; }
  function club(id) { index(); return byId && byId[id] ? byId[id].club : null; }
  function install(ids) {
    index(); ids.forEach(function (id) {
      var e = byId && byId[id]; if (!e || !window.KF_TEAMS) return;
      KF_TEAMS[id] = { id: id, name: e.club.ar || e.club.en, short: e.club.ar || e.club.en, country: 'W', strength: e.club.strength, kit: e.club.kit };
    });
  }
  function uninstall(ids) { ids.forEach(function (id) { if (isWorld(id) && window.KF_TEAMS) delete KF_TEAMS[id]; }); }
  function uninstallAll() { if (!window.KF_TEAMS) return; Object.keys(KF_TEAMS).forEach(function (id) { if (isWorld(id)) delete KF_TEAMS[id]; }); }
  function players(id) { var c = club(id); return c ? c.players : []; }
  // Dream Team cards for every world player (team id is the club, ctry is the league country)
  function dreamCards() {
    index(); var out = []; if (typeof KF_WORLD === 'undefined') return out;
    KF_WORLD.leagues.forEach(function (l) { if (l.code === 'NAT') return; l.clubs.forEach(function (c) { c.players.forEach(function (p, i) { out.push({ id: c.id + ':' + p.number + ':' + i, team: c.id, number: p.number, name: p.name, pos: p.pos, rating: p.rating, ctry: l.country, club: c.en }); }); }); });
    return out;
  }
  return { load: load, isWorld: isWorld, club: club, install: install, uninstall: uninstall, uninstallAll: uninstallAll, players: players, dreamCards: dreamCards, leagues: function () { return (typeof KF_WORLD !== 'undefined') ? KF_WORLD.leagues : []; } };
})();
