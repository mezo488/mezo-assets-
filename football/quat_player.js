/* Quaternius character + animation runtime (CC0: Universal Base Characters + Universal Animation Library, Standard).
   Data is baked by mocap/bake_quat.mjs into quat/quat_char.js (QUAT). One skinned skin mesh + one skinned kit mesh per player. */
(function () {
  'use strict';
  var T = THREE;
  function clamp01(x) { return x < 0 ? 0 : (x > 1 ? 1 : x); }
  function sstep(x) { x = clamp01(x); return x * x * (3 - 2 * x); }
  var D = null, trk = null, trkIdx = null, bindW = null, geoCache = {}, texCache = {}, matCache = {};
  var KIT_ROLES = { shirt: 0, shorts: 1, sock: 2, boot: 3 };

  function init() {
    if (D) return; D = window.QUAT; if (!D) throw new Error('QUAT data missing');
    if (window.QUATLO && new URLSearchParams(location.search).get('q') !== 'hi') { D.skin.p = QUATLO.skin.p; D.skin.n = QUATLO.skin.n; D.skin.uv = QUATLO.skin.uv; D.skin.si = QUATLO.skin.si; D.skin.sw = QUATLO.skin.sw; D.skin.idx = QUATLO.skin.idx; D.kit.p = QUATLO.kit.p; D.kit.n = QUATLO.kit.n; D.kit.c = QUATLO.kit.c; D.kit.si = QUATLO.kit.si; D.kit.sw = QUATLO.kit.sw; D.kit.idx = QUATLO.kit.idx; }
    trk = D.tracked; trkIdx = {}; trk.forEach(function (b, i) { trkIdx[D.bones[b].n] = i; });
    // bind-pose world quaternions (needed for absolute kick / arm overrides)
    bindW = D.bones.map(function () { return new T.Quaternion(); });
    D.bones.forEach(function (b, i) {
      var q = new T.Quaternion().fromArray(b.q);
      bindW[i] = b.p >= 0 ? bindW[b.p].clone().multiply(q) : q;
    });
    D.nameIdx = {}; D.bones.forEach(function (b, i) { D.nameIdx[b.n] = i; });
    D.stride = {}; ['walk', 'jog', 'sprint'].forEach(function (k) { D.stride[k] = D.anims[k].speed * D.anims[k].dur; });
  }
  function hex3(h) { var c = new T.Color(h); return [c.r, c.g, c.b]; }

  function skinGeo() {
    if (geoCache.skin) return geoCache.skin;
    var s = D.skin, g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(s.p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(s.n, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(s.uv, 2));
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(s.si, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(s.sw, 4));
    var hid = {}; ['pelvis','spine_01','spine_02','spine_03','foot_l','foot_r','ball_l','ball_r','ball_leaf_l','ball_leaf_r'].forEach(function (n) { hid[D.nameIdx[n]] = 1; });
    var th = [D.nameIdx.thigh_l, D.nameIdx.thigh_r], cf = [D.nameIdx.calf_l, D.nameIdx.calf_r];
    function cov(v) { var b = s.si[v * 4], y = s.p[v * 3 + 1]; return hid[b] || ((b === th[0] || b === th[1]) && y > 0.68) || ((b === cf[0] || b === cf[1]) && y < 0.34); }
    var ix = []; for (var i = 0; i < s.idx.length; i += 3) { if (!(cov(s.idx[i]) && cov(s.idx[i + 1]) && cov(s.idx[i + 2]))) ix.push(s.idx[i], s.idx[i + 1], s.idx[i + 2]); }
    window.__skinTris = [ix.length / 3, s.idx.length / 3, D.kit.idx.length / 3];
    g.setIndex(ix); return geoCache.skin = g;
  }
  // kit geometry per (team colours, hair variant): vertex colours baked per region, hair appended and bound to the head bone
  function kitGeo(kit, hairKey, hairCol) {
    var key = [kit.shirt, kit.shorts, kit.socks, hairKey, hairCol].join('|'); if (geoCache[key]) return geoCache[key];
    var k = D.kit, cols = { shirt: hex3(kit.shirt), shorts: hex3(kit.shorts), sock: hex3(kit.socks), boot: hex3(0x0c0d10) };
    var P = k.p.slice(), N = k.n.slice(), SI = k.si.slice(), SW = k.sw.slice(), I = k.idx.slice(), C = [];
    k.c.forEach(function (c) { var q = cols[c] || cols.shirt; C.push(q[0], q[1], q[2]); });
    var hc = hex3(hairCol), parts = hairKey ? hairKey.split('+') : [];
    parts.forEach(function (name) {
      var h = D.hair[name]; if (!h) return; var off = P.length / 3;
      for (var i = 0; i < h.p.length; i++) { P.push(h.p[i]); N.push(h.n[i]); }
      for (var v = 0; v < h.p.length / 3; v++) { SI.push(D.headIdx, 0, 0, 0); SW.push(1, 0, 0, 0); C.push(hc[0], hc[1], hc[2]); }
      h.idx.forEach(function (i) { I.push(i + off); });
    });
    var g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(N, 3)); g.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    g.setAttribute('skinIndex', new T.Uint16BufferAttribute(SI, 4)); g.setAttribute('skinWeight', new T.Float32BufferAttribute(SW, 4));
    g.setIndex(I); return geoCache[key] = g;
  }
  function skinMat(tone) {
    if (matCache['s' + tone]) return matCache['s' + tone];
    var file = tone === 'dark' ? 'quat/skin_dark.jpg' : 'quat/skin_light.jpg';
    var tex = texCache[file] || (texCache[file] = new T.TextureLoader().load(file)); tex.flipY = false; tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
    var m = new T.MeshStandardMaterial({ map: tex, roughness: 0.62, metalness: 0 });
    if (tone === 'tan') m.color.setRGB(0.93, 0.72, 0.55);
    return matCache['s' + tone] = m;
  }
  function kitMat() { return matCache.kit || (matCache.kit = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.58, metalness: 0.03, bumpMap: window.__weave || null, bumpScale: 0.25 })); }

  // build bones + meshes on group p
  function attach(p, o) {
    init();
    var bones = D.bones.map(function (b) { var n = new T.Bone(); n.name = b.n; n.position.fromArray(b.pos); n.quaternion.fromArray(b.q); return n; });
    D.bones.forEach(function (b, i) { if (b.p >= 0) bones[b.p].add(bones[i]); else p.add(bones[i]); });
    var inv = D.inv.map(function (e) { return new T.Matrix4().fromArray(e); });
    var skel = new T.Skeleton(bones, inv);
    var sm = new T.SkinnedMesh(skinGeo(), skinMat(o.tone || 'tan')), km = new T.SkinnedMesh(kitGeo(o.kit, o.hair, o.hairColor || 0x14100e), kitMat());
    [sm, km].forEach(function (m) { m.castShadow = (m === km); m.receiveShadow = true; m.frustumCulled = false; p.add(m); });
    p.updateMatrixWorld(true);
    sm.bind(skel, new T.Matrix4()); km.bind(skel, new T.Matrix4());
    var S = o.scale || 0.96; p.userData.qscale = S;
    var ud = p.userData.q = {
      bones: bones, skel: skel, ph: Math.random(), ip: Math.random(), bn: {}, meshes: [sm, km], scale: S,
      q0: new T.Quaternion(), q1: new T.Quaternion(), tq: new T.Quaternion(), tq2: new T.Quaternion(), pq: new T.Quaternion(), wq: new T.Quaternion()
    };
    D.bones.forEach(function (b, i) { ud.bn[b.n] = bones[i]; });
    // scale the visible meshes (bones scale would double-apply); scaling the group would also scale positions, so scale children instead
    bones.forEach(function (b, i) { if (D.bones[i].p < 0) b.scale.setScalar(S); });
    ud.pelvisBase = bones[D.nameIdx.pelvis].position.clone();
    return ud;
  }

  // ---- animation sampling ----
  var NB = 0, bufA = null, bufB = null, bufC = null;
  function sample(name, ph, out) {
    var a = D.anims[name], N = a.N, x = ((ph % 1) + 1) % 1 * N, i = Math.floor(x), u = x - i, f0 = a.frames[i % N], f1 = a.frames[(i + 1) % N];
    for (var k = 0; k < f0.length; k++) out[k] = f0[k] + (f1[k] - f0[k]) * u;
  }
  function blend(a, b, w, out) { // quats at 4*i, pelvis pos at end; nlerp with sign fix
    var n = trk.length;
    for (var i = 0; i < n; i++) {
      var o = i * 4, d = a[o] * b[o] + a[o + 1] * b[o + 1] + a[o + 2] * b[o + 2] + a[o + 3] * b[o + 3], s = d < 0 ? -1 : 1;
      var x = a[o] + (b[o] * s - a[o]) * w, y = a[o + 1] + (b[o + 1] * s - a[o + 1]) * w, z = a[o + 2] + (b[o + 2] * s - a[o + 2]) * w, q = a[o + 3] + (b[o + 3] * s - a[o + 3]) * w;
      var l = Math.hypot(x, y, z, q) || 1; out[o] = x / l; out[o + 1] = y / l; out[o + 2] = z / l; out[o + 3] = q / l;
    }
    for (var k = n * 4; k < n * 4 + 3; k++) out[k] = a[k] + (b[k] - a[k]) * w;
  }
  function ensure() { var n = trk.length * 4 + 3; if (!bufA) { bufA = new Float32Array(n); bufB = new Float32Array(n); bufC = new Float32Array(n); NB = n; } }
  var rotX = new T.Quaternion(), AX = new T.Vector3(1, 0, 0), tmpQ = new T.Quaternion(), tmpQ2 = new T.Quaternion();
  // set bone so that its world rotation = slerp(current world, rotX(ang) * bindWorld, w)  (absolute override in character frame)
  function overrideAbs(ud, name, ang, w, extra) {
    var b = ud.bn[name]; if (!b || w <= 0) return;
    rotX.setFromAxisAngle(AX, ang); tmpQ.copy(rotX).multiply(bindW[D.nameIdx[name]]);
    b.parent.getWorldQuaternion(ud.pq); ud.wq.copy(ud.pq).multiply(b.quaternion);
    ud.wq.slerp(tmpQ, w); b.quaternion.copy(ud.pq).invert().multiply(ud.wq);
  }
  // additive world rotation about the character X axis
  function addX(ud, name, ang, w) {
    var b = ud.bn[name]; if (!b || w <= 0) return;
    rotX.setFromAxisAngle(AX, ang * w);
    b.parent.getWorldQuaternion(ud.pq); ud.wq.copy(ud.pq).multiply(b.quaternion); ud.wq.premultiply(rotX);
    b.quaternion.copy(ud.pq).invert().multiply(ud.wq);
  }
  function addZ(ud, name, ang, w) {
    var b = ud.bn[name]; if (!b || w <= 0) return;
    rotX.setFromAxisAngle(new T.Vector3(0, 0, 1), ang * w);
    b.parent.getWorldQuaternion(ud.pq); ud.wq.copy(ud.pq).multiply(b.quaternion); ud.wq.premultiply(rotX);
    b.quaternion.copy(ud.pq).invert().multiply(ud.wq);
  }
  var CEL_SGN = 1;
  function keyf(t, ks) {
    if (t <= ks[0][0]) return ks[0][1]; var n = ks.length; if (t >= ks[n - 1][0]) return ks[n - 1][1];
    for (var i = 0; i < n - 1; i++) if (t < ks[i + 1][0]) { var u = sstep((t - ks[i][0]) / (ks[i + 1][0] - ks[i][0])); return ks[i][1] + (ks[i + 1][1] - ks[i][1]) * u; }
    return ks[n - 1][1];
  }

  // main pose call. L = { v, dt, kickT, dive, cel, crouch }, returns {dz,dy,roll}
  function pose(p, t, L) {
    var ud = p.userData.q, v = L.v, dt = L.dt || 0; ensure();
    // phase
    var wWalk = 1 - sstep((v - 0.9) / 1.8), hS = sstep((v - 5.4) / 2.4);
    var Lw = D.stride.walk, Lj = D.stride.jog, Ls = D.stride.sprint;
    var cyc = (Lw + (Lj - Lw) * (1 - wWalk)); cyc = cyc + (Ls - cyc) * hS;
    ud.ph += v * dt / cyc; ud.ip += dt / D.anims.idle.dur;
    // locomotion blend: walk <-> jog <-> sprint
    sample('walk', ud.ph, bufA); sample('jog', ud.ph, bufB); blend(bufB, bufA, wWalk, bufC);
    if (hS > 0) { sample('sprint', ud.ph, bufA); blend(bufC, bufA, hS, bufB); var tmp = bufC; bufC = bufB; bufB = tmp; }
    // idle for standing
    var wIdle = 1 - sstep((v - 0.12) / 0.7);
    if (wIdle > 0) { sample('idle', ud.ip, bufA); blend(bufC, bufA, wIdle, bufB); var tmp2 = bufC; bufC = bufB; bufB = tmp2; }
    if (L.crouch > 0) { sample('crouch', ud.ip * 0.8, bufA); blend(bufC, bufA, L.crouch, bufB); var t3 = bufC; bufC = bufB; bufB = t3; }
    if (L.cel > 0.01) { sample('dance', (t * 1.0) % 1, bufA); blend(bufC, bufA, clamp01(L.cel), bufB); var t4 = bufC; bufC = bufB; bufB = t4; }
    // write locals
    var f = bufC, n = trk.length;
    for (var i = 0; i < n; i++) ud.bones[trk[i]].quaternion.set(f[i * 4], f[i * 4 + 1], f[i * 4 + 2], f[i * 4 + 3]);
    var pel = ud.bn.pelvis; pel.position.set(f[n * 4], f[n * 4 + 1], f[n * 4 + 2]);
    p.updateMatrixWorld(true);

    // kick override (right leg)
    var tc = L.kickT;
    if (tc !== undefined && tc !== null) {
      var kw = sstep((t - (tc - 0.5)) / 0.18) * (1 - sstep((t - (tc + 0.45)) / 0.35));
      if (kw > 0.001) {
        var hipK = keyf(t, [[tc - 0.3, 0.25], [tc - 0.12, 0.95], [tc, -0.6], [tc + 0.15, -1.3], [tc + 0.45, -0.5]]);
        var kneeK = keyf(t, [[tc - 0.3, 0.4], [tc - 0.12, 1.7], [tc, 0.3], [tc + 0.15, 0.2], [tc + 0.45, 0.5]]);
        var armA = keyf(t, [[tc - 0.3, 0.0], [tc - 0.12, 0.8], [tc, -0.8], [tc + 0.15, -1.0], [tc + 0.45, -0.3]]);
        overrideAbs(ud, 'thigh_r', hipK, kw); p.updateMatrixWorld(true);
        overrideAbs(ud, 'calf_r', hipK + kneeK, kw); p.updateMatrixWorld(true);
        addX(ud, 'upperarm_l', -armA * 0.7, kw); addX(ud, 'upperarm_r', armA * 0.7, kw);
        addX(ud, 'spine_02', -0.12 * kw, 1);
      }
    }
    var out = { dz: 0, dy: 0, roll: 0 };
    if (L.dive) {
      var dv = L.dive, du = (t - dv.t0) / 0.8;
      if (du > 0) {
        var air = clamp01(du), gu = sstep((t - dv.t0 - 0.5) / 0.7), up = 1 - gu;
        out.dz = 2.6 * sstep(air * 1.05) * dv.dir; out.dy = (0.12 + 0.75 * Math.sin(Math.PI * air)) * (1 - gu);
        out.roll = 1.5 * sstep(air * 1.8) * (1 - gu) * dv.dir * dv.face;
        addX(ud, 'upperarm_l', -2.6, up); addX(ud, 'upperarm_r', -2.6, up);
      }
    }
    // goal celebrations: arms wide ("siu") and the calm-down press ("calma")
    if (L.celOut > 0.01) { var so = L.celOut; addZ(ud, 'upperarm_l', CEL_SGN * 1.25, so); addZ(ud, 'upperarm_r', -CEL_SGN * 1.25, so); addX(ud, 'spine_02', -0.1, so); }
    if (L.celCalm > 0.01) { var sc = L.celCalm, pr = Math.sin(t * 7); addZ(ud, 'upperarm_l', CEL_SGN * (0.75 + 0.12 * pr), sc); addZ(ud, 'upperarm_r', -CEL_SGN * (0.75 + 0.12 * pr), sc); addX(ud, 'upperarm_l', -0.5 - 0.1 * pr, sc); addX(ud, 'upperarm_r', -0.5 - 0.1 * pr, sc); }
    return out;
  }
  window.QuatPlayer = { init: init, attach: attach, pose: pose };
})();
