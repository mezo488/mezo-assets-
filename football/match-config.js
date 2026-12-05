/* Applies the selected match (teams, kits, competition label) to the HUD and the scene colours.
   URL: ?home=eg_001&away=eg_002&comp=egypt_league_d1 . Identity pack names come from localStorage kf_identity_pack (optional). */
(function () {
  var Q = new URLSearchParams(location.search);
  var home = Q.get('home'), away = Q.get('away'), comp = Q.get('comp');
  if (!home || !away || typeof KF_TEAMS === 'undefined') return;
  if (home === 'dream') { try { var dm = JSON.parse(localStorage.getItem('kf_dream_match')); KF_TEAMS.dream = { id: 'dream', name: dm.name, short: dm.name, country: 'EG', strength: Math.max(.3, Math.min(1, dm.strength)), kit: dm.kit }; } catch (e) { KF_TEAMS.dream = { id: 'dream', name: 'فريق الأحلام', short: 'فريق الأحلام', strength: .75, kit: { shirt: '#6a2ad8', shorts: '#ffffff', socks: '#6a2ad8' } }; } }
  [home, away].forEach(function (x) { if (x && x.indexOf('w_') === 0 && !KF_TEAMS[x]) { try { if (window.parent.KF_TEAMS[x]) KF_TEAMS[x] = window.parent.KF_TEAMS[x]; } catch (e) {} } });
  var Id = Identity; try { if (window.parent !== window && window.parent.Identity) Id = window.parent.Identity; } catch (e) {}
  var T = function (id) { return Id.team(id, KF_TEAMS[id]); };
  var h = T(home), a = T(away);
  var hex = function (s, d) { var m = /^#?([0-9a-f]{6})$/i.exec(s || ''); return m ? parseInt(m[1], 16) : d; };
  window.KF_KITS = {
    kiraShirt: hex(h.kit.shirt, 0xd8322a), kiraShirtAlt: hex(h.kit.shirt, 0xb02420), kiraShorts: hex(h.kit.shorts, 0xf1f1ef), kiraSocks: hex(h.kit.socks, 0xd8322a),
    nasrShirt: hex(a.kit.shirt, 0x2f5fd8), nasrShorts: hex(a.kit.shorts, 0x18244f), nasrSocks: hex(a.kit.socks, 0x2f5fd8)
  };
  var compInfo = null;
  if (comp) {
    var def = null;
    Object.keys(KF_COMPS).forEach(function (k) { var c = KF_COMPS[k]; if (k === comp) def = c; (c.divisions || []).forEach(function (d) { if (d.id === comp) def = d; }); });
    compInfo = comp === 'dream' ? { id: 'dream', name: 'تحدي فريق الأحلام', logo: null } : Id.competition(comp, def || {});
  }
  window.KF_MATCH = { home: h, away: a, comp: compInfo };
  function css(c) { return '#' + ('000000' + c.toString(16)).slice(-6); }
  document.addEventListener('DOMContentLoaded', function () {
    var q = function (s) { return document.querySelector(s); };
    q('.team.home .name').textContent = h.short; q('.team.away .name').textContent = a.short;
    q('.crest.red').style.background = css(window.KF_KITS.kiraShirt); q('.crest.blue').style.background = css(window.KF_KITS.nasrShirt);
    [[h, '.team.home'], [a, '.team.away']].forEach(function (x) {
      if (x[0].crest) { var c = q(x[1] + ' .crest'); c.style.background = 'url(' + x[0].crest + ') center/cover'; c.style.transform = 'none'; c.style.borderRadius = '4px'; }
    });
    var gl = document.querySelector('.goal .gl'); if (gl) gl.textContent = 'رقم ١٠ · ' + h.short;
    if (compInfo) { var b = q('.clock span:last-child'); if (b) b.textContent = compInfo.name; }
  });
})();
