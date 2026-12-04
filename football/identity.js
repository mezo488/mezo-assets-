/* Identity packs: real names, crests, kits and player looks supplied by the user. Nothing here is shipped for real clubs.
   Every lookup falls back to the shipped defaults, so a missing pack, field or image never breaks the game. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Identity = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var pack = null, files = null, base = 'identity/';

  function validate(j) {
    if (!j || typeof j !== 'object') throw new Error('pack.json is not an object');
    return {
      name: String(j.name || 'pack'), language: String(j.language || ''),
      teams: j.teams && typeof j.teams === 'object' ? j.teams : {},
      competitions: j.competitions && typeof j.competitions === 'object' ? j.competitions : {},
      players: j.players && typeof j.players === 'object' ? j.players : {}
    };
  }
  function asset(rel, dir) {
    if (!rel || typeof rel !== 'string') return null;
    if (files) { var f = files[rel] || files[rel.split('/').pop()]; return f ? (f._url || (f._url = URL.createObjectURL(f))) : null; }
    return (dir || '') + rel;
  }
  var api = {
    validate: validate,
    list: function () { return fetch(base + 'index.json').then(function (r) { return r.json(); }).then(function (j) { return j.packs || []; }).catch(function () { return []; }); },
    loadByName: function (name) {
      files = null;
      if (!name || name === 'default') { pack = null; return Promise.resolve(null); }
      return fetch(base + name + '/pack.json').then(function (r) { if (!r.ok) throw 0; return r.json(); })
        .then(function (j) { pack = validate(j); pack.dir = base + name + '/'; return pack; })
        .catch(function () { pack = null; return null; });
    },
    loadFromFiles: function (list) {
      var map = {}, pj = null;
      Array.prototype.forEach.call(list, function (f) {
        var rel = (f.webkitRelativePath || f.name).split('/').slice(1).join('/') || f.name;
        map[rel] = f; map[f.name] = map[f.name] || f; if (f.name === 'pack.json' || (!pj && /\.json$/i.test(f.name))) pj = (f.name === 'pack.json') ? f : (pj || f);
      });
      if (!pj) return Promise.reject(new Error('pack.json not found'));
      return pj.text().then(function (t) { pack = validate(JSON.parse(t)); pack.dir = ''; files = map; return pack; });
    },
    unload: function () { pack = null; files = null; },
    current: function () { return pack; },
    // merged views: pack value wins when it is a non-empty string / valid colour, else the default
    team: function (id, defaults) {
      var p = pack && pack.teams[id] || {}, d = defaults || {};
      var kit = Object.assign({}, d.kit || {}, p.kit && typeof p.kit === 'object' ? p.kit : {});
      return { id: id, name: p.name || d.name || id, short: p.short || p.name || d.short || d.name || id, kit: kit, crest: asset(p.crest, pack && pack.dir), strength: d.strength };
    },
    competition: function (id, defaults) {
      var p = pack && pack.competitions[id] || {}, d = defaults || {};
      return { id: id, name: p.name || d.name || id, logo: asset(p.logo, pack && pack.dir) };
    },
    players: function (teamId) { var l = pack && pack.players[teamId]; return Array.isArray(l) ? l : []; }
  };
  return api;
});
