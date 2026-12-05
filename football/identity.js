/* Identity packs: real names, crests, kits and player looks supplied by the user. Nothing here is shipped for real clubs.
   Every lookup falls back to the shipped defaults, so a missing pack, field or image never breaks the game. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Identity = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  var pack = null, files = null, base = 'identity/', imgs = null, urls = {}, store = { pack: null, imgs: {} };

  function validate(j) {
    if (!j || typeof j !== 'object') throw new Error('pack.json is not an object');
    return {
      name: String(j.name || 'pack'), language: String(j.language || ''),
      teams: j.teams && typeof j.teams === 'object' ? j.teams : {},
      competitions: j.competitions && typeof j.competitions === 'object' ? j.competitions : {},
      players: j.players && typeof j.players === 'object' ? j.players : {}
    };
  }
  function ikey(fn) { return String(fn || '').split('/').pop().replace(/\.(png|jpe?g|webp|gif)$/i, '').toLowerCase().replace(/[:\-\s]+/g, '_'); }
  function imgUrl(k) {
    if (!imgs || !k) return null; k = ikey(k); var b = imgs[k]; if (!b) return null;
    return urls[k] || (urls[k] = URL.createObjectURL(b));
  }
  function asset(rel, dir) {
    if (!rel || typeof rel !== 'string') return null;
    if (imgs && imgs[ikey(rel)]) return imgUrl(rel);
    if (files) { var f = files[rel] || files[rel.split('/').pop()]; return f ? (f._url || (f._url = URL.createObjectURL(f))) : null; }
    return (dir || '') + rel;
  }
  function mergePack(a, b) {
    return { name: b.name || a.name, language: b.language || a.language, teams: Object.assign({}, a.teams, b.teams), competitions: Object.assign({}, a.competitions, b.competitions), players: Object.assign({}, a.players, b.players) };
  }
  // effective pack = shipped real-names text (when switched on in settings) under the user's imported pack
  function applyBuiltin() {
    var b = null; try { if (api.realNames() && typeof KF_REAL_NAMES !== 'undefined') b = validate(KF_REAL_NAMES); } catch (e) {}
    var s = store.pack ? validate(store.pack) : null;
    var m = b && s ? mergePack(b, s) : (b || s); pack = m ? validate(m) : null; if (pack) pack.dir = '';
  }
  function idb(mode, fn) {
    return new Promise(function (res, rej) {
      if (typeof indexedDB === 'undefined') return rej(new Error('المتصفح مش بيدعم التخزين المحلي'));
      var rq = indexedDB.open('kf_identity', 1);
      rq.onupgradeneeded = function () { rq.result.createObjectStore('kv'); };
      rq.onerror = function () { rej(rq.error || new Error('idb')); };
      rq.onsuccess = function () {
        var db = rq.result, tx = db.transaction('kv', mode), out;
        tx.oncomplete = function () { db.close(); res(out); }; tx.onerror = tx.onabort = function () { db.close(); rej(tx.error || new Error('idb')); };
        fn(tx.objectStore('kv'), function (v) { out = v; });
      };
    });
  }
  // minimal zip reader (stored + deflate) using the browser's DecompressionStream
  function unzip(buf) {
    var dv = new DataView(buf), u8 = new Uint8Array(buf), e = buf.byteLength - 22;
    while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) return Promise.reject(new Error('ملف الـ zip مش سليم'));
    var n = dv.getUint16(e + 10, true), p = dv.getUint32(e + 16, true), dec = new TextDecoder('utf-8'), jobs = [];
    for (var i = 0; i < n; i++) {
      if (dv.getUint32(p, true) !== 0x02014b50) break;
      var method = dv.getUint16(p + 10, true), cs = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lho = dv.getUint32(p + 42, true);
      var name = dec.decode(u8.subarray(p + 46, p + 46 + nl)); p += 46 + nl + el + cl;
      if (/\/$/.test(name)) continue;
      var st = lho + 30 + dv.getUint16(lho + 26, true) + dv.getUint16(lho + 28, true), data = u8.subarray(st, st + cs);
      (function (name, method, data) {
        if (method === 0) jobs.push(Promise.resolve({ name: name, blob: new Blob([data]) }));
        else if (method === 8 && typeof DecompressionStream !== 'undefined') jobs.push(new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob().then(function (b) { return { name: name, blob: b }; }));
      })(name, method, data);
    }
    return Promise.all(jobs);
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
      return { id: id, name: p.name || d.name || id, short: p.short || p.name || d.short || d.name || id, kit: kit, crest: asset(p.crest, pack && pack.dir) || imgUrl(id), strength: d.strength };
    },
    competition: function (id, defaults) {
      var p = pack && pack.competitions[id] || {}, d = defaults || {};
      return { id: id, name: p.name || d.name || id, logo: asset(p.logo, pack && pack.dir) || imgUrl(id) };
    },
    photo: function (teamId, number, file) { return imgUrl(teamId + '_' + number) || (file && imgs && imgUrl(file)) || null; },
    // ---- local storage on the device (IndexedDB): names json + crest/photo images survive reloads ----
    _ikey: ikey,
    hasStored: function () { return !!(store.pack || Object.keys(store.imgs).length); },
    stats: function () {
      var k = Object.keys(store.imgs), cr = 0, ph = 0;
      k.forEach(function (x) { if (/^(eg|af)_\d+$/.test(x) || /^(egypt_|caf_)/.test(x)) cr++; else if (/^(eg|af)_\d+_\d+$/.test(x)) ph++; });
      var t = store.pack ? Object.keys(store.pack.teams || {}).length : 0, pl = 0;
      if (store.pack) Object.keys(store.pack.players || {}).forEach(function (x) { pl += (store.pack.players[x] || []).length; });
      return { name: store.pack ? store.pack.name : '', teams: t, players: pl, images: k.length, crests: cr, photos: ph };
    },
    // coverage of the shipped real-names text over a list of team ids: which teams have a real club name and a full player list
    coverage: function (ids) {
      var R = (typeof KF_REAL_NAMES !== 'undefined' && KF_REAL_NAMES) || { teams: {}, players: {} }, tm = 0, pl = 0, miss = [];
      ids.forEach(function (id) { var t = R.teams && R.teams[id], p = R.players && R.players[id]; if (t) tm++; if (p && p.length >= 11) pl++; if (!t || !p || p.length < 11) miss.push(id); });
      return { total: ids.length, teams: tm, players: pl, missing: miss };
    },
    realNames: function () { try { return localStorage.getItem('kf_realnames') === '1'; } catch (e) { return false; } },
    setRealNames: function (on) {
      try { localStorage.setItem('kf_realnames', on ? '1' : '0'); } catch (e) {}
      applyBuiltin(); return api.stats();
    },
    restore: function () {
      return idb('readonly', function (os, done) {
        var r1 = os.get('pack'), r2 = os.get('imgs');
        r2.onsuccess = function () { done({ pack: r1.result || null, imgs: r2.result || {} }); };
      }).then(function (v) {
        store = v || store; applyBuiltin();
        imgs = Object.keys(store.imgs).length ? store.imgs : null; urls = {}; return api.stats();
      }).catch(function () { applyBuiltin(); return api.stats(); });
    },
    importFiles: function (list) {
      var arr = Array.prototype.slice.call(list), jobs = [], newImgs = {}, jsons = [], bad = [];
      function addImg(name, blob) { if (/^(__macosx|\.)/i.test(name.split('/').pop()) || name.indexOf('__MACOSX') >= 0) return; var m = /\.(png|jpe?g|webp|gif)$/i.exec(name); if (!m) return; var t = m[1].toLowerCase(); newImgs[ikey(name)] = blob.type ? blob : new Blob([blob], { type: t === 'png' ? 'image/png' : t === 'webp' ? 'image/webp' : t === 'gif' ? 'image/gif' : 'image/jpeg' }); }
      arr.forEach(function (f) {
        if (/\.zip$/i.test(f.name)) jobs.push(f.arrayBuffer().then(unzip).then(function (es) { es.forEach(function (e) { if (/\.json$/i.test(e.name) && e.name.indexOf('__MACOSX') < 0) jobs2.push(e.blob.text().then(function (t) { jsons.push(t); })); else addImg(e.name, e.blob); }); }));
        else if (/\.json$/i.test(f.name)) jobs.push(f.text().then(function (t) { jsons.push(t); }));
        else addImg(f.name, f);
      });
      var jobs2 = [];
      return Promise.all(jobs).then(function () { return Promise.all(jobs2); }).then(function () {
        var np = null;
        jsons.forEach(function (t) { try { var j = validate(JSON.parse(t)); np = np ? mergePack(np, j) : j; } catch (e) { bad.push(e.message); } });
        if (!np && !Object.keys(newImgs).length) throw new Error(bad.length ? 'ملف الأسماء مش JSON سليم' : 'ملقيتش ملف أسماء (.json) ولا صور (png/jpg/webp)');
        var merged = np ? (store.pack ? mergePack(validate(store.pack), np) : np) : store.pack;
        var allImgs = Object.assign({}, store.imgs, newImgs);
        return idb('readwrite', function (os, done) { os.put(merged, 'pack'); os.put(allImgs, 'imgs'); done(1); }).then(function () {
          store = { pack: merged, imgs: allImgs }; files = null; applyBuiltin();
          imgs = Object.keys(allImgs).length ? allImgs : null; urls = {};
          var s = api.stats(); s.added = Object.keys(newImgs).length; s.badJson = bad.length; return s;
        });
      });
    },
    reset: function () {
      return idb('readwrite', function (os, done) { os.clear(); done(1); }).then(function () { store = { pack: null, imgs: {} }; files = null; imgs = null; urls = {}; applyBuiltin(); return true; });
    },
    players: function (teamId) { if (window.KFWorld && KFWorld.isWorld(teamId)) return KFWorld.players(teamId); var l = pack && pack.players[teamId]; return Array.isArray(l) ? l : []; }
  };
  return api;
});
