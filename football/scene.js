/* Kira Football 3D - scripted prototype scene
   Deterministic: window.renderFrame(t) renders the scene at time t (seconds).
*/
(function () {
  'use strict';

  // deterministic PRNG so every render pass matches
  var _seed = 1337;
  function rnd() {
    _seed = (_seed + 0x6D2B79F5) | 0;
    var x = Math.imul(_seed ^ (_seed >>> 15), 1 | _seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  }

  var Q = new URLSearchParams(location.search);
  var STYLE = Q.get('style') || 'plain';
  window.__style = STYLE;

  var _toonTex = null;
  function toonGradient() {
    if (_toonTex) return _toonTex;
    var data = new Uint8Array([120, 120, 120, 255, 255, 255, 255, 255]);
    var t = new THREE.DataTexture(data, 2, 1, THREE.RGBAFormat);
    t.minFilter = THREE.NearestFilter; t.magFilter = THREE.NearestFilter;
    t.needsUpdate = true;
    _toonTex = t;
    return t;
  }

  var W = 1280, H = 720, FPS = 30, DURATION = 16.0;
  var PL = 105, PW = 68, MARGIN = 5;
  var PLANE_L = PL + MARGIN * 2, PLANE_W = PW + MARGIN * 2; // 115 x 78

  var COL = {
    kiraShirt: 0xd8322a, kiraShirtAlt: 0xb02420, kiraShorts: 0xf1f1ef, kiraSocks: 0xd8322a,
    nasrShirt: 0x2f5fd8, nasrShorts: 0x18244f, nasrSocks: 0x2f5fd8,
    skin: [0x9a6642, 0x7d4f31, 0xb07a51, 0x6d4326]
  };

  if (window.KF_KITS) Object.keys(window.KF_KITS).forEach(function (k) { COL[k] = window.KF_KITS[k]; });

  var canvas = document.getElementById('c');
  var renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = STYLE === 'cinematic' ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = STYLE === 'stylized' ? 1.16 : (STYLE === 'cinematic' ? 1.02 : 1.08);

  var scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x9fb8cf, 190, 420);

  var camera = new THREE.PerspectiveCamera(34, W / H, 0.5, 900);
  camera.position.set(0, 27, 66);

  var maxAniso = renderer.capabilities.getMaxAnisotropy();

  /* ------------------------------------------------------------------ sky */
  (function sky() {
    var c = document.createElement('canvas');
    c.width = 16; c.height = 256;
    var g = c.getContext('2d');
    var grd = g.createLinearGradient(0, 0, 0, 256);
    if (STYLE === 'stylized') {
      grd.addColorStop(0.0, '#4f86c8');
      grd.addColorStop(0.55, '#8fb9dd');
      grd.addColorStop(0.78, '#c8d9e6');
      grd.addColorStop(1.0, '#dfd3bd');
    } else if (STYLE === 'cinematic') {
      grd.addColorStop(0.0, '#3f6f9e');
      grd.addColorStop(0.45, '#8fb0cc');
      grd.addColorStop(0.66, '#d9cdb6');
      grd.addColorStop(0.85, '#efd9b4');
      grd.addColorStop(1.0, '#a89a86');
    } else {
      grd.addColorStop(0.0, '#5d8fc4');
      grd.addColorStop(0.42, '#9dc0dd');
      grd.addColorStop(0.62, '#cfdbe4');
      grd.addColorStop(0.80, '#e8dcc9');
      grd.addColorStop(1.0, '#b9ae9c');
    }
    g.fillStyle = grd; g.fillRect(0, 0, 16, 256);
    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    var dome = new THREE.Mesh(
      new THREE.SphereGeometry(520, 24, 16),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false })
    );
    scene.add(dome);
  })();

  /* ---------------------------------------------------------------- lights */
  var LIGHT = {
    plain:     { hemi: 0.62, sun: 2.9, fill: 0.55, shadow: 2048 },
    stylized:  { hemi: 0.95, sun: 2.0, fill: 0.30, shadow: 2048 },
    cinematic: { hemi: 0.6, sun: 2.75, fill: 0.8, shadow: 4096 }
  }[STYLE];

  var hemi = new THREE.HemisphereLight(0xbcd6f2, 0x2c3a26, LIGHT.hemi);
  scene.add(hemi);

  var sun = new THREE.DirectionalLight(STYLE === 'cinematic' ? 0xffdcae : 0xfff0d8, LIGHT.sun);
  sun.position.set(62, 78, 58);
  sun.castShadow = true;
  if (window.__LIVE && Q.get("q") !== "hi") LIGHT.shadow = Math.min(LIGHT.shadow, 2048);
  sun.shadow.mapSize.set(LIGHT.shadow, LIGHT.shadow);
  sun.shadow.camera.left = -78; sun.shadow.camera.right = 78;
  sun.shadow.camera.top = 62; sun.shadow.camera.bottom = -62;
  sun.shadow.camera.near = 20; sun.shadow.camera.far = 240;
  if (STYLE === 'cinematic') { sun.shadow.camera.left = -30; sun.shadow.camera.right = 30; sun.shadow.camera.top = 24; sun.shadow.camera.bottom = -24; sun.shadow.camera.far = 200; sun.shadow.radius = 3.5; }
  sun.shadow.bias = -0.0008;
  sun.shadow.normalBias = 0.035;
  scene.add(sun);
  scene.add(sun.target);

  var fill = new THREE.DirectionalLight(0x9fc2ff, LIGHT.fill);
  fill.position.set(-60, 40, -50);
  scene.add(fill);

  /* ---------------------------------------------------------------- pitch */
  function pitchTexture() {
    var PXW = 2048, PXH = Math.round(2048 * PLANE_W / PLANE_L);
    var c = document.createElement('canvas'); c.width = PXW; c.height = PXH;
    var g = c.getContext('2d');
    var sx = PXW / PLANE_L, sz = PXH / PLANE_W;
    var X = function (x) { return (x + PLANE_L / 2) * sx; };
    var Z = function (z) { return (z + PLANE_W / 2) * sz; };

    var PCOL = {
      plain:     { base: '#2f6f36', a: '#357a3d', b: '#2b6732', line: 'rgba(255,255,255,0.90)', lw: 3.2 },
      stylized:  { base: '#46b04f', a: '#58c85c', b: '#349a42', line: 'rgba(255,255,255,1.0)', lw: 6.0 },
      cinematic: { base: '#2c6b34', a: '#33793c', b: '#25602c', line: 'rgba(255,255,255,0.80)', lw: 2.4 }
    }[STYLE];

    g.fillStyle = PCOL.base; g.fillRect(0, 0, PXW, PXH);

    var band = STYLE === 'stylized' ? 6.0 : 7.0, i = 0;
    for (var x = -PLANE_L / 2; x < PLANE_L / 2; x += band, i++) {
      g.fillStyle = (i % 2) ? PCOL.a : PCOL.b;
      g.fillRect(X(x), 0, band * sx + 1, PXH);
    }

    if (STYLE === 'cinematic') {
      for (var n = 0; n < 9000; n++) {
        var rx = rnd() * PXW, ry = rnd() * PXH, rr = 1 + rnd() * 3.5;
        g.fillStyle = 'rgba(' + (rnd() < 0.5 ? '0,0,0,' : '255,255,255,') + (0.015 + rnd() * 0.05).toFixed(3) + ')';
        g.fillRect(rx, ry, rr, rr * (0.5 + rnd()));
      }
      for (var p2 = 0; p2 < 26; p2++) {
        var cx2 = rnd() * PXW, cy2 = rnd() * PXH, cr = 40 + rnd() * 150;
        var rg2 = g.createRadialGradient(cx2, cy2, 2, cx2, cy2, cr);
        rg2.addColorStop(0, 'rgba(120,150,80,0.10)');
        rg2.addColorStop(1, 'rgba(120,150,80,0)');
        g.fillStyle = rg2; g.beginPath(); g.arc(cx2, cy2, cr, 0, Math.PI * 2); g.fill();
      }
    }
    // soft light falloff at the plane edges
    var vg = g.createLinearGradient(0, 0, 0, PXH);
    vg.addColorStop(0, 'rgba(0,0,0,0.18)');
    vg.addColorStop(0.18, 'rgba(0,0,0,0)');
    vg.addColorStop(0.82, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,0.18)');
    g.fillStyle = vg; g.fillRect(0, 0, PXW, PXH);
    var hg = g.createLinearGradient(0, 0, PXW, 0);
    hg.addColorStop(0, 'rgba(0,0,0,0.22)');
    hg.addColorStop(0.10, 'rgba(0,0,0,0)');
    hg.addColorStop(0.90, 'rgba(0,0,0,0)');
    hg.addColorStop(1, 'rgba(0,0,0,0.22)');
    g.fillStyle = hg; g.fillRect(0, 0, PXW, PXH);

    // markings
    g.strokeStyle = PCOL.line;
    g.lineWidth = PCOL.lw;
    g.lineCap = 'butt';
    var L = PL / 2, Wd = PW / 2;
    // boundary
    g.strokeRect(X(-L), Z(-Wd), 2 * L * sx, 2 * Wd * sz);
    // halfway line
    g.beginPath(); g.moveTo(X(0), Z(-Wd)); g.lineTo(X(0), Z(Wd)); g.stroke();
    // centre circle + spot
    g.beginPath(); g.arc(X(0), Z(0), 9.15 * sx, 0, Math.PI * 2); g.stroke();
    g.beginPath(); g.arc(X(0), Z(0), 0.55 * sx, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fill();
    // boxes + spots + arcs, both ends
    [-1, 1].forEach(function (s) {
      var gx = s * L;
      // penalty area
      g.beginPath();
      g.rect(X(s > 0 ? L - 16.5 : -L), Z(-20.16), 16.5 * sx, 40.32 * sz);
      g.stroke();
      // six yard box
      g.beginPath();
      g.rect(X(s > 0 ? L - 5.5 : -L), Z(-9.16), 5.5 * sx, 18.32 * sz);
      g.stroke();
      // penalty spot
      var spotX = s * (L - 11);
      g.beginPath(); g.arc(X(spotX), Z(0), 0.5 * sx, 0, Math.PI * 2); g.fill();
      // penalty arc (outside the box)
      var ang = Math.acos((16.5 - 11) / 9.15);
      g.beginPath();
      if (s > 0) g.arc(X(spotX), Z(0), 9.15 * sx, Math.PI - ang, Math.PI + ang);
      else g.arc(X(spotX), Z(0), 9.15 * sx, -ang, ang);
      g.stroke();
      // corner arcs
      [1, -1].forEach(function (cz) {
        g.beginPath();
        g.arc(X(s * L), Z(cz * Wd), 1.1 * sx, 0, Math.PI * 2);
        g.stroke();
      });
    });

    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, maxAniso);
    return tex;
  }

  var pitch = new THREE.Mesh(
    new THREE.PlaneGeometry(PLANE_L, PLANE_W),
    new THREE.MeshStandardMaterial({ map: pitchTexture(), roughness: 0.95, metalness: 0.0 })
  );
  // CC0 grass detail (ambientCG Grass004, see tex/LICENSE_grass.txt): fine blade relief on top of the mowing stripes
  (function () {
    if (location.search.indexOf('plain=1') >= 0) return;
    new THREE.TextureLoader().load('tex/grass_normal_512.jpg', function (t) {
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(52, 34); t.anisotropy = 4;
      pitch.material.normalMap = t; pitch.material.normalScale = new THREE.Vector2(0.55, 0.55); pitch.material.needsUpdate = true;
    }, undefined, function () {});
  })();
  pitch.rotation.x = -Math.PI / 2;
  pitch.receiveShadow = true;
  scene.add(pitch);

  // surrounding ground
  var ground = new THREE.Mesh(
    new THREE.PlaneGeometry(520, 420),
    new THREE.MeshStandardMaterial({ color: 0x1e2a20, roughness: 1.0 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.05;
  ground.receiveShadow = true;
  scene.add(ground);

  /* ---------------------------------------------------------------- goals */
  function makeGoal(side) {
    var grp = new THREE.Group();
    var postMat = new THREE.MeshStandardMaterial({ color: 0xf7f9fb, roughness: 0.55, flatShading: true });
    var R = 0.09, GH = 2.44, GW = 7.32, GD = 2.1;
    var post = new THREE.CylinderGeometry(R, R, GH, 8);
    [-1, 1].forEach(function (s) {
      var p = new THREE.Mesh(post, postMat);
      p.position.set(0, GH / 2, s * GW / 2);
      p.castShadow = true; grp.add(p);
    });
    var bar = new THREE.Mesh(new THREE.CylinderGeometry(R, R, GW, 8), postMat);
    bar.rotation.x = Math.PI / 2;
    bar.position.set(0, GH, 0);
    bar.castShadow = true; grp.add(bar);

    // net
    var nc = document.createElement('canvas'); nc.width = 128; nc.height = 128;
    var ng = nc.getContext('2d');
    ng.clearRect(0, 0, 128, 128);
    ng.strokeStyle = 'rgba(255,255,255,0.75)'; ng.lineWidth = 1.6;
    for (var i = 0; i <= 128; i += 12) {
      ng.beginPath(); ng.moveTo(i, 0); ng.lineTo(i, 128); ng.stroke();
      ng.beginPath(); ng.moveTo(0, i); ng.lineTo(128, i); ng.stroke();
    }
    var netTex = new THREE.CanvasTexture(nc);
    netTex.wrapS = netTex.wrapT = THREE.RepeatWrapping;
    netTex.colorSpace = THREE.SRGBColorSpace;
    var netMat = new THREE.MeshStandardMaterial({
      map: netTex, transparent: true, opacity: 0.55, side: THREE.DoubleSide,
      roughness: 1, depthWrite: false
    });
    var backTex = netTex.clone(); backTex.needsUpdate = true;
    backTex.wrapS = backTex.wrapT = THREE.RepeatWrapping;
    backTex.repeat.set(GW / 1.2, GH / 1.2);

    var back = new THREE.Mesh(new THREE.PlaneGeometry(GW, GH), netMat.clone());
    back.material.map = backTex;
    back.position.set(side > 0 ? GD : -GD, GH / 2, 0);
    back.rotation.y = Math.PI / 2;
    grp.add(back);

    var sideTex = netTex.clone(); sideTex.needsUpdate = true;
    sideTex.wrapS = sideTex.wrapT = THREE.RepeatWrapping;
    sideTex.repeat.set(GD / 1.2, GH / 1.2);
    [-1, 1].forEach(function (s) {
      var m = new THREE.Mesh(new THREE.PlaneGeometry(GD, GH), netMat.clone());
      m.material.map = sideTex;
      m.position.set((side > 0 ? GD : -GD) / 2, GH / 2, s * GW / 2);
      grp.add(m);
    });
    var topTex = netTex.clone(); topTex.needsUpdate = true;
    topTex.wrapS = topTex.wrapT = THREE.RepeatWrapping;
    topTex.repeat.set(GW / 1.2, GD / 1.2);
    var top = new THREE.Mesh(new THREE.PlaneGeometry(GW, GD), netMat.clone());
    top.material.map = topTex;
    top.rotation.x = -Math.PI / 2;
    top.position.set((side > 0 ? GD : -GD) / 2, GH, 0);
    grp.add(top);

    grp.position.set(side * PL / 2, 0, 0);
    grp.userData.netGroup = back;
    return grp;
  }
  var goalR = makeGoal(1);
  var goalL = makeGoal(-1);
  scene.add(goalR, goalL);

  /* --------------------------------------------------------------- stands */
  var crowdPalette = [
    0x8f2b24, 0x2a3550, 0x1b2029, 0x3b434f, 0x585e68, 0x8e939a,
    0x24406e, 0x4a2f2c, 0x2f4a3a, 0x6d4038, 0x141920, 0x7d838c
  ];

  function makeStand(length, rows, rowDepth, rowRise, seatsPerRow, colorFn) {
    seatsPerRow = Math.round(seatsPerRow * (location.search.indexOf("crowd=lo") >= 0 ? 1 : 1.5));
    var grp = new THREE.Group();
    var stepMat = new THREE.MeshStandardMaterial({ color: 0x2b3139, roughness: 0.95, flatShading: true });
    for (var r = 0; r < rows; r++) {
      var h = (r + 1) * rowRise;
      var step = new THREE.Mesh(new THREE.BoxGeometry(length, h, rowDepth), stepMat);
      step.position.set(0, h / 2, r * rowDepth + rowDepth / 2);
      step.receiveShadow = true;
      grp.add(step);
    }
    // back wall
    var topY = rows * rowRise;
    var wallH = topY + 2.4;
    var wall = new THREE.Mesh(new THREE.BoxGeometry(length, wallH, 1.0),
      new THREE.MeshStandardMaterial({ color: 0x252c36, roughness: 1 }));
    wall.position.set(0, wallH / 2, rows * rowDepth + 0.5);
    grp.add(wall);
    // roof canopy over the back rows
    var roof = new THREE.Mesh(new THREE.BoxGeometry(length, 0.7, rowDepth * 4.2),
      new THREE.MeshStandardMaterial({ color: 0x1a2028, roughness: 0.95 }));
    roof.position.set(0, topY + 7.2, rows * rowDepth - rowDepth * 1.4);
    roof.rotation.x = -0.16;
    grp.add(roof);

    // crowd
    var geo = new THREE.BoxGeometry(0.34, 0.52, 0.30);
    var mat = STYLE === 'stylized'
      ? new THREE.MeshToonMaterial({ gradientMap: toonGradient() })
      : new THREE.MeshStandardMaterial({ roughness: 0.92, flatShading: STYLE !== 'cinematic' });
    var total = rows * seatsPerRow;
    var inst = new THREE.InstancedMesh(geo, mat, total);
    inst.castShadow = false;
    inst.receiveShadow = false;
    var m4 = new THREE.Matrix4(), col = new THREE.Color();
    var idx = 0, stepX = length / seatsPerRow;
    for (var r2 = 0; r2 < rows; r2++) {
      for (var s = 0; s < seatsPerRow; s++) {
        var x = -length / 2 + stepX * (s + 0.5) + (rnd() - 0.5) * stepX * 0.22;
        var z = r2 * rowDepth + rowDepth / 2 + (rnd() - 0.5) * 0.2;
        var y = (r2 + 1) * rowRise + 0.28 + (rnd() - 0.5) * 0.06;
        m4.makeTranslation(x, y, z);
        inst.setMatrixAt(idx, m4);
        var c = colorFn ? colorFn() : crowdPalette[(rnd() * crowdPalette.length) | 0];
        col.setHex(c);
        col.multiplyScalar(0.30 + rnd() * 0.42);
        inst.setColorAt(idx, col);
        idx++;
      }
    }
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    grp.add(inst);
    return grp;
  }

  function homeBias() {
    var r = rnd();
    if (r < 0.52) return 0xd8322a;
    if (r < 0.62) return 0xf2f2f0;
    return crowdPalette[(rnd() * crowdPalette.length) | 0];
  }

  // far side stand
  var farStand = makeStand(126, 14, 1.55, 0.8, 182, homeBias);
  farStand.position.set(0, 0, -40.5);
  farStand.rotation.y = Math.PI;
  scene.add(farStand);

  // end stands
  var endA = makeStand(92, 11, 1.55, 0.8, 128, null);
  endA.position.set(-58, 0, 0);
  endA.rotation.y = -Math.PI / 2;
  scene.add(endA);
  var endB = makeStand(92, 11, 1.55, 0.8, 128, null);
  endB.position.set(58, 0, 0);
  endB.rotation.y = Math.PI / 2;
  scene.add(endB);

  // near side low wall + ad boards (camera side)
  (function perimeter() {
    var adMat = new THREE.MeshStandardMaterial({ color: 0x14181f, roughness: 0.6 });
    var accentMat = new THREE.MeshStandardMaterial({ color: 0xd8322a, roughness: 0.5, emissive: 0x3a0d08 });
    var defs = [
      { w: 118, d: 0.5, x: 0, z: -37.4 },
      { w: 118, d: 0.5, x: 0, z: 37.4 },
      { w: 0.5, d: 78, x: -56.4, z: 0 },
      { w: 0.5, d: 78, x: 56.4, z: 0 }
    ];
    defs.forEach(function (d) {
      var b = new THREE.Mesh(new THREE.BoxGeometry(d.w, 1.15, d.d), adMat);
      b.position.set(d.x, 0.58, d.z);
      b.castShadow = true; b.receiveShadow = true;
      scene.add(b);
      var a = new THREE.Mesh(new THREE.BoxGeometry(d.w > d.d ? d.w : 0.52, 0.14, d.w > d.d ? 0.52 : d.d), accentMat);
      a.position.set(d.x, 1.05, d.z);
      scene.add(a);
    });
  })();

  /* ---------------------------------------------------------- floodlights */
  function makePylon(x, z) {
    var g = new THREE.Group();
    var poleMat = new THREE.MeshStandardMaterial({ color: 0x2a3038, roughness: 0.8, metalness: 0.3 });
    var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, 34, 8), poleMat);
    pole.position.y = 17;
    g.add(pole);
    var head = new THREE.Mesh(new THREE.BoxGeometry(9, 3.4, 1.1),
      new THREE.MeshStandardMaterial({ color: 0x151a20, roughness: 0.7 }));
    head.position.set(0, 34.6, 0);
    g.add(head);
    var lampMat = new THREE.MeshStandardMaterial({
      color: 0xffffff, emissive: 0xfff6e0, emissiveIntensity: 3.2, roughness: 0.4
    });
    for (var i = -1; i <= 1; i++) {
      var lamp = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.4, 0.35), lampMat);
      lamp.position.set(i * 2.9, 34.6, 0.6);
      g.add(lamp);
    }
    // glow sprite
    var gc = document.createElement('canvas'); gc.width = gc.height = 128;
    var gg = gc.getContext('2d');
    var rg = gg.createRadialGradient(64, 64, 2, 64, 64, 62);
    rg.addColorStop(0, 'rgba(255,248,225,0.95)');
    rg.addColorStop(0.35, 'rgba(255,238,190,0.35)');
    rg.addColorStop(1, 'rgba(255,238,190,0)');
    gg.fillStyle = rg; gg.fillRect(0, 0, 128, 128);
    var gtex = new THREE.CanvasTexture(gc);
    var sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: gtex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false
    }));
    sprite.scale.set(34, 34, 1);
    sprite.position.set(0, 34.6, 0.8);
    g.add(sprite);
    g.position.set(x, 0, z);
    return g;
  }
  [[-64, -56], [64, -56], [-64, 56], [64, 56]].forEach(function (p) {
    scene.add(makePylon(p[0], p[1]));
  });

  /* ---------------------------------------------------------------- player */
  function mat(color, rough) {
    if (STYLE === 'stylized') {
      return new THREE.MeshToonMaterial({ color: color, gradientMap: toonGradient() });
    }
    return new THREE.MeshStandardMaterial({
      color: color,
      roughness: rough === undefined ? 0.85 : rough,
      flatShading: STYLE !== 'cinematic'
    });
  }

  function numberPlane(num, color) {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var g = c.getContext('2d');
    g.clearRect(0, 0, 128, 128);
    g.font = '900 92px Cairo, Arial, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 8; g.strokeStyle = 'rgba(0,0,0,0.35)';
    g.strokeText(String(num), 64, 70);
    g.fillStyle = color; g.fillText(String(num), 64, 70);
    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return new THREE.Mesh(new THREE.PlaneGeometry(0.27, 0.27),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
  }

  function SG(n, lo) { var f = window.__LIVE ? (window.__SEGF || 0.5) : 1; return Math.max(lo, Math.round(n * f)); }
  function buildPlayerHD(o) {
    var root = new THREE.Group();
    var body = new THREE.Group();
    root.add(body);
    function M(color, r) { return new THREE.MeshStandardMaterial({ color: color, roughness: r === undefined ? 0.7 : r }); }
    var shirtM = M(o.shirt, 0.6), shortsM = M(o.shorts, 0.68), sockM = M(o.socks, 0.75);
    var skinM = M(o.skin, 0.55), hairM = M(o.hair || 0x14100e, 0.9), bootM = M(0x0c0d10, 0.3), trimM = M(o.trim, 0.6);
    if (!window.__weave) {
      var wc = document.createElement('canvas'); wc.width = wc.height = 64;
      var wg = wc.getContext('2d'); wg.fillStyle = '#808080'; wg.fillRect(0, 0, 64, 64);
      for (var wy = 0; wy < 64; wy += 4) for (var wx = 0; wx < 64; wx += 4) { wg.fillStyle = ((wx + wy) / 4) % 2 ? '#9a9a9a' : '#6c6c6c'; wg.fillRect(wx, wy, 4, 4); }
      var wt = new THREE.CanvasTexture(wc); wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(10, 10);
      window.__weave = wt;
    }
    shirtM.bumpMap = window.__weave; shirtM.bumpScale = 0.6; shortsM.bumpMap = window.__weave; shortsM.bumpScale = 0.5;
    shirtM.roughness = 0.52; shirtM.metalness = 0.05;
    function add(par, geo, m, x, y, z, sx, sy, sz) {
      var me = new THREE.Mesh(geo, m);
      me.position.set(x || 0, y || 0, z || 0);
      if (sx !== undefined) me.scale.set(sx, sy, sz);
      par.add(me); return me;
    }
    // torso (chest wider than waist), shirt hem, pelvis in shorts
    add(body, new THREE.CapsuleGeometry(0.19, 0.2, SG(8, 2), SG(16, 6)), shirtM, 0, 1.2, 0, 1.22, 1, 0.72);
    add(body, new THREE.CapsuleGeometry(0.165, 0.12, SG(8, 2), SG(14, 6)), shirtM, 0, 1.0, 0, 1.12, 1, 0.74);
    add(body, new THREE.CapsuleGeometry(0.16, 0.06, SG(8, 2), SG(14, 6)), shortsM, 0, 0.88, 0, 1.18, 1, 0.82);
    // shoulders + collar + neck + head + hair
    add(body, new THREE.SphereGeometry(0.075, SG(12, 6), SG(10, 4)), shirtM, -0.255, 1.35, 0);
    add(body, new THREE.SphereGeometry(0.075, SG(12, 6), SG(10, 4)), shirtM, 0.255, 1.35, 0);
    add(body, new THREE.CylinderGeometry(0.058, 0.066, 0.1, SG(12, 6)), skinM, 0, 1.46, 0);
    var collar = add(body, new THREE.TorusGeometry(0.075, 0.016, SG(8, 4), SG(16, 8)), trimM, 0, 1.425, 0);
    collar.rotation.x = Math.PI / 2;
    add(body, new THREE.SphereGeometry(0.118, SG(18, 6), SG(14, 4)), skinM, 0, 1.58, 0.005, 0.95, 1.12, 1.0);
    add(body, new THREE.SphereGeometry(0.124, SG(16, 6), SG(12, 4)), hairM, 0, 1.615, -0.02, 1.0, 0.82, 1.02);
    // number on the back
    var np = numberPlane(o.number, o.numColor);
    np.position.set(0, 1.22, -0.151); np.rotation.y = Math.PI;
    body.add(np);

    var parts = { body: body, legs: [], arms: [], knees: [] };
    [-1, 1].forEach(function (s) {
      // leg
      var hip = new THREE.Group();
      hip.position.set(s * 0.1, 0.83, 0);
      body.add(hip);
      add(hip, new THREE.CapsuleGeometry(0.083, 0.22, SG(6, 2), SG(12, 6)), skinM, 0, -0.2, 0);
      add(hip, new THREE.CylinderGeometry(0.105, 0.112, 0.22, SG(14, 6)), shortsM, 0, -0.11, 0);
      var knee = new THREE.Group(); knee.position.y = -0.4; hip.add(knee);
      add(knee, new THREE.SphereGeometry(0.075, SG(10, 6), SG(8, 4)), skinM, 0, 0, 0);
      add(knee, new THREE.CapsuleGeometry(0.066, 0.2, SG(6, 2), SG(12, 6)), sockM, 0, -0.19, 0);
      var cuff = add(knee, new THREE.CylinderGeometry(0.07, 0.07, 0.035, SG(12, 6)), trimM, 0, -0.04, 0);
      var boot = add(knee, new THREE.CapsuleGeometry(0.058, 0.14, SG(6, 2), SG(10, 6)), bootM, 0, -0.395, 0.07);
      boot.rotation.x = Math.PI / 2; boot.scale.set(1, 1, 0.8);
      add(knee, new THREE.BoxGeometry(0.1, 0.02, 0.09), bootM, 0, -0.44, -0.0);
      parts.legs.push(hip); parts.knees.push(knee);
      // arm: sleeve + skin
      var shoulder = new THREE.Group();
      shoulder.position.set(s * 0.225, 1.33, 0);
      body.add(shoulder);
      add(shoulder, new THREE.SphereGeometry(0.083, SG(14, 6), SG(12, 4)), shirtM, 0, 0, 0);
      add(shoulder, new THREE.CapsuleGeometry(0.066, 0.09, SG(6, 2), SG(10, 6)), shirtM, 0, -0.09, 0);
      add(shoulder, new THREE.CylinderGeometry(0.066, 0.066, 0.02, SG(10, 6)), trimM, 0, -0.16, 0);
      add(shoulder, new THREE.CapsuleGeometry(0.05, 0.12, SG(6, 2), SG(10, 6)), skinM, 0, -0.22, 0);
      var elbow = new THREE.Group(); elbow.position.y = -0.3; shoulder.add(elbow);
      add(elbow, new THREE.SphereGeometry(0.052, SG(10, 6), SG(8, 4)), skinM, 0, 0, 0);
      add(elbow, new THREE.CapsuleGeometry(0.044, 0.15, SG(6, 2), SG(10, 6)), skinM, 0, -0.12, 0);
      add(elbow, new THREE.SphereGeometry(0.05, SG(10, 6), SG(8, 4)), skinM, 0, -0.26, 0);
      parts.arms.push({ shoulder: shoulder, elbow: elbow });
    });
    root.traverse(function (m) { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    root.userData.parts = parts;
    return root;
  }

  function buildPlayer(o) {
    if (STYLE === 'cinematic') return buildPlayerHD(o);

    var root = new THREE.Group();
    var body = new THREE.Group();
    root.add(body);

    var shirtM = mat(o.shirt), shortsM = mat(o.shorts, 0.9), sockM = mat(o.socks, 0.9);
    var skinM = mat(o.skin, 0.95), hairM = mat(0x161010, 0.98), bootM = mat(0x111417, 0.7);

    var CINE = STYLE === 'cinematic';
    var torso = new THREE.Mesh(CINE ? new THREE.CapsuleGeometry(0.21, 0.3, 6, 12) : new THREE.BoxGeometry(0.46, 0.54, 0.27), shirtM);
    torso.position.y = 1.13; body.add(torso);
    // sleeves
    [-1, 1].forEach(function (s) {
      var sl = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.24), shirtM);
      sl.position.set(s * 0.27, 1.34, 0);
      body.add(sl);
    });
    // neck + head
    var neck = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.1, 0.13), skinM);
    neck.position.y = 1.44; body.add(neck);
    var head = new THREE.Mesh(CINE ? new THREE.SphereGeometry(0.145, 18, 14) : new THREE.IcosahedronGeometry(0.145, 1), skinM);
    head.position.y = 1.57; body.add(head);
    var hair = new THREE.Mesh(CINE ? new THREE.SphereGeometry(0.152, 18, 14) : new THREE.IcosahedronGeometry(0.152, 1), hairM);
    hair.position.set(0, 1.60, -0.02);
    hair.scale.set(1.0, 0.72, 1.0);
    body.add(hair);

    var shorts = new THREE.Mesh(CINE ? new THREE.CapsuleGeometry(0.2, 0.06, 5, 12) : new THREE.BoxGeometry(0.42, 0.26, 0.29), shortsM);
    shorts.position.y = 0.87; body.add(shorts);

    var parts = { body: body, legs: [], arms: [], knees: [] };
    [-1, 1].forEach(function (s, i) {
      // leg
      var hip = new THREE.Group();
      hip.position.set(s * 0.115, 0.83, 0);
      body.add(hip);
      var thigh = new THREE.Mesh(CINE ? new THREE.CapsuleGeometry(0.085, 0.24, 5, 10) : new THREE.BoxGeometry(0.17, 0.4, 0.19), sockM);
      thigh.position.y = -0.2;
      hip.add(thigh);
      var knee = new THREE.Group();
      knee.position.y = -0.4;
      hip.add(knee);
      var shin = new THREE.Mesh(CINE ? new THREE.CapsuleGeometry(0.072, 0.22, 5, 10) : new THREE.BoxGeometry(0.145, 0.36, 0.165), sockM);
      shin.position.y = -0.18;
      knee.add(shin);
      var boot = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.1, 0.28), bootM);
      boot.position.set(0, -0.4, 0.05);
      knee.add(boot);
      parts.legs.push(hip); parts.knees.push(knee);

      // arm
      var shoulder = new THREE.Group();
      shoulder.position.set(s * 0.28, 1.34, 0);
      body.add(shoulder);
      var upper = new THREE.Mesh(CINE ? new THREE.CapsuleGeometry(0.055, 0.19, 4, 8) : new THREE.BoxGeometry(0.11, 0.3, 0.11), skinM);
      upper.position.y = -0.15;
      shoulder.add(upper);
      var elbow = new THREE.Group();
      elbow.position.y = -0.3;
      shoulder.add(elbow);
      var fore = new THREE.Mesh(CINE ? new THREE.CapsuleGeometry(0.05, 0.18, 4, 8) : new THREE.BoxGeometry(0.1, 0.28, 0.1), skinM);
      fore.position.y = -0.14;
      elbow.add(fore);
      parts.arms.push({ shoulder: shoulder, elbow: elbow });
    });

    root.traverse(function (m) { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } });
    root.userData.parts = parts;
    return root;
  }

  /* -------------------------------------------------------------- timeline */
  // Kira attacks +X. Near touchline is +Z (camera side).
  var TRACKS = {
    k1:  [[0, -48, 0], [8, -46, 1], [12, -44, -1], [16, -43, 0]],
    k2:  [[0, -18, -19], [6, -12, -18], [11, 6, -14], [16, 14, -12]],
    k3:  [[0, -20, 15], [3, -14, 15], [6, 4, 16], [9, 24, 16], [11, 36, 15], [12.6, 41, 12], [16, 40, 13]],
    k5:  [[0, -22, -6], [4, -14, -4], [8, 8, 0], [11, 26, 4], [12.4, 38, 6], [16, 44, 9]],
    k6:  [[0, -22, 7], [5, -12, 8], [9, 10, 9], [12, 30, 9], [16, 38, 10]],
    k8:  [[0, -8, -10], [3.4, -8, -10], [4.6, -4, -8], [8, 8, -6], [12, 20, -7], [16, 26, -9]],
    k4:  [[0, -6, 4], [2.9, -4, 4], [4.4, 2, 5], [7, 16, 6], [9.8, 28, 7], [11.4, 39, 5], [16, 43, 8]],
    k7:  [[0, 0, 14], [2.9, 2, 14.5], [4.4, 19, 15], [6, 27, 14], [8, 35, 12.5], [9.6, 40, 10], [10.4, 40, 9], [12, 38, 13], [16, 42, 16]],
    k9:  [[0, -1, 0], [1.6, 0, 0.3], [2.4, -1.4, 1.6], [4.5, -0.5, 0], [6.5, 4, -2], [9.5, 11, -3], [12.5, 18, -2], [16, 24, -6]],
    k10: [[0, -4, 4], [2.9, -4, 4], [4.4, 3, 5], [7, 15, 6], [9.8, 28, 6], [11.0, 40, 3.5], [11.5, 43, 2], [12.6, 45, 6], [14.2, 47, 12], [16, 48, 19]],
    k11: [[0, 0, -20], [5, 6, -20], [10, 20, -18], [16, 28, -17]],

    n1:  [[0, 48, 0], [11.6, 47.6, 0], [12.4, 47.0, 1.2], [13.2, 46.4, 2.2], [16, 46, 1.5]],
    n2:  [[0, 18, -18], [6, 22, -16], [11, 30, -12], [16, 34, -10]],
    n5:  [[0, 20, -7], [4.4, 22, 0], [8, 26, 6], [11, 34, 6], [12.6, 40, 5], [16, 42, 6]],
    n4:  [[0, 20, 6], [4.4, 22, 10], [8, 28, 11], [11, 36, 9], [12.8, 41, 8], [16, 43, 9]],
    n3:  [[0, 18, 15], [4.4, 21, 17], [8, 32, 18], [9.6, 38, 15], [10.6, 41, 12], [12, 42, 10], [16, 41, 11]],
    n6:  [[0, 2, -2], [6, 8, 0], [10, 18, 4], [12, 30, 6], [16, 36, 7]],
    n8:  [[0, 6, -14], [6, 10, -12], [11, 22, -10], [16, 28, -9]],
    n10: [[0, 4, 12], [6, 10, 12], [11, 24, 12], [16, 30, 13]],
    n9:  [[0, 12, 0], [6, 16, 2], [11, 28, 4], [16, 34, 5]],
    n11: [[0, 10, 16], [6, 16, 17], [11, 28, 16], [16, 33, 15]],
    n7:  [[0, 10, -16], [6, 14, -15], [11, 26, -14], [16, 31, -13]]
  };

  var HOME = { k1: 1, k2: 1, k3: 1, k5: 1, k6: 1, k8: 1, k4: 1, k7: 1, k9: 1, k10: 1, k11: 1 };
  var AWAY = { n1: 1, n2: 1, n5: 1, n4: 1, n3: 1, n6: 1, n8: 1, n10: 1, n9: 1, n11: 1, n7: 1 };

  function hermite(tr, t) {
    if (t <= tr[0][0]) return [tr[0][1], tr[0][2]];
    var n = tr.length;
    if (t >= tr[n - 1][0]) return [tr[n - 1][1], tr[n - 1][2]];
    var i = 0;
    while (i < n - 2 && t > tr[i + 1][0]) i++;
    var a = tr[i], b = tr[i + 1];
    var pm = tr[Math.max(0, i - 1)], pp = tr[Math.min(n - 1, i + 2)];
    var dt = b[0] - a[0];
    if (dt <= 0) return [b[1], b[2]];
    var u = (t - a[0]) / dt;
    var u2 = u * u, u3 = u2 * u;
    var h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    function comp(k) {
      var m1 = (b[k] - pm[k]) / Math.max(0.001, b[0] - pm[0]) * dt;
      var m2 = (pp[k] - a[k]) / Math.max(0.001, pp[0] - a[0]) * dt;
      return h00 * a[k] + h10 * m1 + h01 * b[k] + h11 * m2;
    }
    return [comp(1), comp(2)];
  }

  function posOf(id, t) {
    var tr = TRACKS[id];
    if (!tr) return [0, 0];
    return hermite(tr, t);
  }

  // ball script
  var BALL = [
    { type: 'held', t0: 0.0, t1: 1.65, who: 'k9' },
    { type: 'fly', t0: 1.65, t1: 2.65, from: [0, 0.2], to: [-4, 4], h: 0.55 },
    { type: 'held', t0: 2.65, t1: 2.95, who: 'k4' },
    { type: 'fly', t0: 2.95, t1: 4.35, from: [-4, 4], to: [19, 15], h: 3.4 },
    { type: 'held', t0: 4.35, t1: 10.45, who: 'k7' },
    { type: 'fly', t0: 10.45, t1: 11.05, from: [40, 9], to: [43, 2.2], h: 0.7 },
    { type: 'held', t0: 11.05, t1: 11.45, who: 'k10' },
    { type: 'fly', t0: 11.45, t1: 12.45, from: [43.2, 2.2], to: [53.2, 2.4], h: 2.0 },
    { type: 'rest', t0: 12.45, t1: 99, at: [53.4, 2.4] }
  ];

  function ballAt(t) {
    for (var i = 0; i < BALL.length; i++) {
      var s = BALL[i];
      if (t >= s.t0 && t < s.t1) {
        if (s.type === 'held') {
          var p = posOf(s.who, t);
          var q = posOf(s.who, t + 0.06);
          var dx = q[0] - p[0], dz = q[1] - p[1];
          var len = Math.hypot(dx, dz) || 1;
          var spd = Math.min(1, len / 0.09);
          var off = 0.34 + 0.06 * spd;
          return {
            x: p[0] + (dx / len) * off,
            z: p[1] + (dz / len) * off,
            y: 0.11 + Math.abs(Math.sin(t * 9)) * 0.07 * spd,
            spin: t * 6
          };
        }
        if (s.type === 'fly') {
          var u = (t - s.t0) / (s.t1 - s.t0);
          return {
            x: s.from[0] + (s.to[0] - s.from[0]) * u,
            z: s.from[1] + (s.to[1] - s.from[1]) * u,
            y: 0.11 + s.h * Math.sin(Math.PI * u),
            spin: t * 10
          };
        }
        return { x: s.at[0], z: s.at[1], y: 0.11, spin: 0 };
      }
    }
    var last = BALL[BALL.length - 1];
    return { x: last.at[0], z: last.at[1], y: 0.11, spin: 0 };
  }

  /* --------------------------------------------------------------- objects */
  var players = [];
  function addPlayer(id, team, number) {
    var isHome = !!HOME[id];
    var p = buildPlayer({
      shirt: isHome ? COL.kiraShirt : COL.nasrShirt,
      shorts: isHome ? COL.kiraShorts : COL.nasrShorts,
      socks: isHome ? COL.kiraSocks : COL.nasrSocks,
      skin: COL.skin[(number + (isHome ? 0 : 1)) % COL.skin.length],
      number: number, trim: isHome ? 0xf1f1ef : 0xf5c518, numColor: isHome ? '#ffffff' : '#f5c518',
      hair: [0x14100e, 0x1d1511, 0x0c0a09, 0x2a1c12][(number * 3 + (isHome?0:2)) % 4]
    });
    if (!isHome) {
      // yellow trim on sleeves/collar
      p.traverse(function (m) {
        if (m.isMesh && m.geometry && m.geometry.parameters && m.geometry.parameters.width === 0.12 && m.geometry.parameters.height === 0.16) {
          m.material = mat(0xf5c518, 0.8);
        }
      });
    }
    if (window.QuatPlayer && window.__LIVE && Q.get('quat') !== '0') {
      p.children.slice().forEach(function (c) { p.remove(c); });
      var tones = ['light', 'tan', 'dark']; 
      var hairs = ['Hair_Buzzed', 'Hair_SimpleParted', 'Hair_Buzzed+Hair_Beard', 'Hair_SimpleParted+Hair_Beard'];
      QuatPlayer.attach(p, { kit: { shirt: isHome ? COL.kiraShirt : COL.nasrShirt, shorts: isHome ? COL.kiraShorts : COL.nasrShorts, socks: isHome ? COL.kiraSocks : COL.nasrSocks },
        tone: tones[(number * 7 + (isHome ? 0 : 3)) % 3], hair: hairs[(number * 5 + (isHome ? 1 : 0)) % 4], hairColor: [0x14100e, 0x1d1511, 0x0c0a09, 0x2a1c12][(number * 3) % 4] });
      var np2 = numberPlane(number, isHome ? '#ffffff' : '#f5c518'); np2.position.set(0, 1.22, -0.17); np2.rotation.y = Math.PI; p.add(np2);
      p.userData.isQuat = true;
    }
    p.userData.id = id;
    p.userData.team = isHome ? 'home' : 'away';
    p.userData.number = number;
    p.userData.isGK = number === 1;
    p.userData.phase = rnd() * Math.PI * 2;
    scene.add(p);
    players.push(p);
    return p;
  }
  addPlayer('k1', 'home', 1); addPlayer('k2', 'home', 2); addPlayer('k3', 'home', 3);
  addPlayer('k5', 'home', 5); addPlayer('k6', 'home', 6); addPlayer('k4', 'home', 4);
  addPlayer('k8', 'home', 8); addPlayer('k7', 'home', 7); addPlayer('k9', 'home', 9);
  addPlayer('k10', 'home', 10); addPlayer('k11', 'home', 11);
  addPlayer('n1', 'away', 1); addPlayer('n2', 'away', 2); addPlayer('n5', 'away', 5);
  addPlayer('n4', 'away', 4); addPlayer('n3', 'away', 3); addPlayer('n6', 'away', 6);
  addPlayer('n8', 'away', 8); addPlayer('n10', 'away', 10); addPlayer('n9', 'away', 9);
  addPlayer('n11', 'away', 11); addPlayer('n7', 'away', 7);


  /* ---- performance: merge each player's ~37 rigid parts into ONE skinned mesh (1 draw call instead of ~37) ---- */
  function bakePlayer(p, lowSeg) {
    var parts = p.userData.parts, bones = [p, parts.body];
    parts.legs.forEach(function (h) { bones.push(h); }); parts.knees.forEach(function (h) { bones.push(h); });
    parts.arms.forEach(function (a) { bones.push(a.shoulder); bones.push(a.elbow); });
    p.updateMatrixWorld(true);
    var inv = new THREE.Matrix4().copy(p.matrixWorld).invert();
    var pos = [], nor = [], uvs = [], col = [], si = [], sw = [], victims = [];
    p.traverse(function (m) {
      if (!m.isMesh || m.material.transparent) return;
      var bi = bones.indexOf(m.parent); if (bi < 0) return;
      var g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      g.applyMatrix4(new THREE.Matrix4().multiplyMatrices(inv, m.matrixWorld));
      var P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, c = m.material.color;
      for (var i = 0; i < P.count; i++) {
        pos.push(P.getX(i), P.getY(i), P.getZ(i)); nor.push(N.getX(i), N.getY(i), N.getZ(i)); uvs.push(U ? U.getX(i) : 0, U ? U.getY(i) : 0);
        col.push(c.r, c.g, c.b); si.push(bi, 0, 0, 0); sw.push(1, 0, 0, 0);
      }
      g.dispose(); victims.push(m);
    });
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    if (!window.__bakeMat) window.__bakeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.03, bumpMap: window.__weave, bumpScale: 0.3 });
    var sm = new THREE.SkinnedMesh(geo, window.__bakeMat);
    sm.castShadow = true; sm.receiveShadow = true; sm.frustumCulled = false;
    p.add(sm); p.updateMatrixWorld(true);
    sm.bind(new THREE.Skeleton(bones), sm.matrixWorld);
    victims.forEach(function (m) { m.parent.remove(m); m.geometry.dispose(); });
  }
  window.__bakeStats = { before: 0 };
  if (window.__LIVE && Q.get('bake') !== '0') players.forEach(function (p) { if (!p.userData.isQuat) bakePlayer(p); });

  if (STYLE === 'stylized') {
    var outlineMat = new THREE.MeshBasicMaterial({ color: 0x05070a, side: THREE.BackSide });
    players.forEach(function (p) {
      var meshes = [];
      p.traverse(function (m) { if (m.isMesh) meshes.push(m); });
      meshes.forEach(function (m) {
        var o = new THREE.Mesh(m.geometry, outlineMat);
        o.scale.setScalar(1.32);
        o.castShadow = false; o.receiveShadow = false;
        m.add(o);
      });
    });
  }

  if (STYLE === 'cinematic') {
    var aoC = document.createElement('canvas'); aoC.width = aoC.height = 64;
    var ag = aoC.getContext('2d');
    var arg = ag.createRadialGradient(32, 32, 2, 32, 32, 30);
    arg.addColorStop(0, 'rgba(0,0,0,0.55)');
    arg.addColorStop(0.55, 'rgba(0,0,0,0.28)');
    arg.addColorStop(1, 'rgba(0,0,0,0)');
    ag.fillStyle = arg; ag.fillRect(0, 0, 64, 64);
    var aoTex = new THREE.CanvasTexture(aoC);
    var aoMat = new THREE.MeshBasicMaterial({ map: aoTex, transparent: true, depthWrite: false, opacity: 0.9 });
    players.forEach(function (p) {
      var d = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), aoMat);
      d.rotation.x = -Math.PI / 2;
      d.position.y = 0.02;
      p.add(d);
    });
  }

  // ball
  var ballTex = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 256;
    var g = c.getContext('2d');
    g.fillStyle = '#f6f7f9'; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#20242c';
    for (var i = 0; i < 12; i++) {
      var a = i * Math.PI / 6, r = 78;
      g.beginPath();
      g.arc(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 22, 0, Math.PI * 2);
      g.fill();
    }
    g.beginPath(); g.arc(128, 128, 26, 0, Math.PI * 2); g.fill();
    var tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  })();
  var ball = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 12),
    new THREE.MeshStandardMaterial({ map: ballTex, roughness: 0.55 }));
  ball.castShadow = true;
  scene.add(ball);

  // selected-player ring
  var ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.72, 28),
    new THREE.MeshBasicMaterial({ color: 0xff4436, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.03;
  scene.add(ring);

  /* --------------------------------------------------------------- animate */

  /* ---------- skeletal gait: speed-driven phase, rate-limited turning ---------- */
  var TS = 120, TN = Math.ceil(16.8 * TS) + 2;
  function clamp01(x) { return x < 0 ? 0 : (x > 1 ? 1 : x); }
  function sstep(x) { x = clamp01(x); return x * x * (3 - 2 * x); }
  function key(t, ks) {
    if (t <= ks[0][0]) return ks[0][1];
    var n = ks.length;
    if (t >= ks[n - 1][0]) return ks[n - 1][1];
    for (var i = 0; i < n - 1; i++) {
      if (t < ks[i + 1][0]) {
        var u = sstep((t - ks[i][0]) / (ks[i + 1][0] - ks[i][0]));
        return ks[i][1] + (ks[i + 1][1] - ks[i][1]) * u;
      }
    }
    return ks[n - 1][1];
  }
  function ampOf(v) { return 0.2 + 0.5 * clamp01(v / 6); }
  var LEGR = 0.85;

  players.forEach(function (p) {
    var id = p.userData.id;
    var sp = new Float32Array(TN), yw = new Float32Array(TN), ph = new Float32Array(TN);
    var dt = 1 / TS, hx = 0, hz = 0;
    for (var i = 0; i < TN; i++) {
      var t = i * dt;
      var a = posOf(id, t + 0.1), c = posOf(id, t - 0.1), m = posOf(id, t);
      var vx = (a[0] - c[0]) / 0.2, vz = (a[1] - c[1]) / 0.2;
      var v = Math.hypot(vx, vz);
      sp[i] = v;
      var target;
      if (v > 1.0) target = Math.atan2(vx, vz);
      else { var bb = ballAt(Math.min(t, 16)); target = Math.atan2(bb.x - m[0], bb.z - m[1]); }
      if (i === 0) { yw[i] = target; ph[i] = p.userData.phase / (Math.PI * 2); }
      else {
        var diff = ((target - yw[i - 1] + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        var step = diff * (1 - Math.exp(-dt * 9));
        var mx = 8.0 * dt;
        step = Math.max(-mx, Math.min(mx, step));
        yw[i] = yw[i - 1] + step;
        ph[i] = ph[i - 1] + v * dt / gaitStride(v).len;
      }
    }
    p.userData.tab = { sp: sp, yw: yw, ph: ph };
  });
  function tab(arr, t) {
    var f = Math.max(0, Math.min(TN - 2, t * TS)), i = Math.floor(f), u = f - i;
    return arr[i] + (arr[i + 1] - arr[i]) * u;
  }


  // ---- mocap gait (Mixamo/Xbot run, walk, idle clips baked to joint angles) ----
  function gaitStride(v) {
    var w = sstep((v - 1.5) / 1.1);
    var s = Math.max(0.78, Math.min(1.5, Math.sqrt(Math.max(v, 0.01) / MOCAP.run.V)));
    var walkLen = MOCAP.walk.V * MOCAP.walk.dur;
    var runLen = MOCAP.run.V * MOCAP.run.dur * s;
    return { w: w, s: s, len: Math.max(0.4, walkLen + (runLen - walkLen) * w) };
  }
  var CENTER = {};
  ['run', 'walk', 'idle'].forEach(function (k) {
    var c = MOCAP[k], m = new Array(14).fill(0);
    c.f.forEach(function (r) { for (var q = 0; q < 14; q++) m[q] += r[q] / c.N; });
    CENTER[k] = m;
  });
  function sampleClip(k, f, out) {
    var c = MOCAP[k], N = c.N;
    var x = ((f * N + c.fwdIdx) % N + N) % N, i = Math.floor(x), u = x - i;
    var a = c.f[i], b = c.f[(i + 1) % N];
    for (var q = 0; q < 14; q++) out[q] = a[q] + (b[q] - a[q]) * u;
    return out;
  }
  var _ra = new Array(14), _wa = new Array(14), _ia = new Array(14), _G = new Array(14);

  var KICKS = { k9: 1.65, k4: 2.95, k7: 10.45, k10: 11.45 };

  function posePlayer(p, t) {
    var id = p.userData.id, parts = p.userData.parts, T = p.userData.tab;
    var L = p.userData.live; var v = L ? L.v : tab(T.sp, t), phi = L ? L.ph : tab(T.ph, t);
    var amp = clamp01(v / 6), wRun = sstep((v - 0.15) / 1.05), A = ampOf(v);
    var legs = parts.legs, knees = parts.knees, arms = parts.arms, body = parts.body;
    var idleS = Math.sin(t * 1.9 + p.userData.phase);

    var hip = [0, 0], knee = [0, 0], sh = [0, 0], el = [0, 0], shz = [0, 0];
    var gs = gaitStride(v);
    sampleClip('run', phi, _ra); sampleClip('walk', phi, _wa);
    sampleClip('idle', t / MOCAP.idle.dur + p.userData.phase / 6.283, _ia);
    var cr = CENTER.run, cw = CENTER.walk, ampS = gs.s;
    var wIdle = 1 - sstep((v - 0.25) / 0.9);
    for (var q = 0; q < 14; q++) {
      var rv = q === 10 || q === 12 || q === 13 || q === 11 ? _ra[q] : cr[q] + (_ra[q] - cr[q]) * ampS;
      var wv = _wa[q];
      var g0 = wv + (rv - wv) * gs.w;
      _G[q] = _ia[q] + (g0 - _ia[q]) * (1 - wIdle);
    }
    hip[0] = _G[0]; hip[1] = _G[1]; knee[0] = _G[2]; knee[1] = _G[3];
    sh[0] = _G[4]; sh[1] = _G[5]; el[0] = _G[6]; el[1] = _G[7];
    shz[0] = -Math.max(0.06, _G[8]) * 0.9; shz[1] = Math.max(0.06, _G[9]) * 0.9;
    var lean = _G[10] + 0.1 * clamp01((v - 3) / 4) * (1 - wIdle);
    var twist = _G[11], roll = _G[12];
    var bob = _G[13] * (1 + 0.5 * (ampS - 1) * gs.w);

    // kick: wind-up, contact, follow-through, weight shift onto the standing leg
    var tc = L ? L.kickT : KICKS[id];
    if (tc !== undefined && tc !== null) {
      var kw = sstep((t - (tc - 0.5)) / 0.18) * (1 - sstep((t - (tc + 0.45)) / 0.35));
      if (kw > 0) {
        var hipK = key(t, [[tc - 0.3, 0.2], [tc - 0.12, 0.95], [tc, -0.55], [tc + 0.15, -1.35], [tc + 0.45, -0.7]]);
        var kneeK = key(t, [[tc - 0.3, 0.4], [tc - 0.12, 1.75], [tc, 0.35], [tc + 0.15, 0.2], [tc + 0.45, 0.5]]);
        var leanK = key(t, [[tc - 0.3, 0.1], [tc - 0.12, 0.14], [tc, 0.1], [tc + 0.15, -0.06], [tc + 0.45, 0.04]]);
        var twK = key(t, [[tc - 0.3, 0.0], [tc - 0.12, -0.38], [tc, 0.05], [tc + 0.15, 0.42], [tc + 0.45, 0.1]]);
        var armA = key(t, [[tc - 0.3, 0.0], [tc - 0.12, 0.9], [tc, -0.9], [tc + 0.15, -1.1], [tc + 0.45, -0.3]]);
        hip[1] += (hipK - hip[1]) * kw; knee[1] += (kneeK - knee[1]) * kw;
        hip[0] += (-0.12 - hip[0]) * kw * 0.85; knee[0] += (0.32 - knee[0]) * kw * 0.9;
        lean += (leanK - lean) * kw; twist += (twK - twist) * kw;
        sh[0] += (armA - sh[0]) * kw; sh[1] += (-armA * 0.8 - sh[1]) * kw;
        shz[0] += (-0.2 - shz[0]) * kw * 0.6; shz[1] += (0.2 - shz[1]) * kw * 0.6;
        roll += (-0.07 * sstep((t - tc + 0.2) / 0.2) * (1 - sstep((t - tc - 0.3) / 0.3)) - roll) * kw;
        bob -= 0.03 * kw;
      }
    }
    // celebration
    var cel = 0;
    if (L) cel = L.cel || 0;
    else { if (id === 'k10') cel = sstep((t - 12.5) / 0.5);
    if (id === 'k7') cel = sstep((t - 12.9) / 0.6) * 0.9; }
    if (cel > 0) {
      for (var j2 = 0; j2 < 2; j2++) {
        sh[j2] += (-2.7 - sh[j2]) * cel; el[j2] += (-0.25 - el[j2]) * cel;
        shz[j2] += ((j2 === 0 ? -0.4 : 0.4) - shz[j2]) * cel;
      }
      bob += 0.05 * cel * Math.abs(Math.sin(t * 7));
    }

    for (var k = 0; k < 2; k++) {
      legs[k].rotation.x = hip[k]; knees[k].rotation.x = knee[k];
      arms[k].shoulder.rotation.x = sh[k]; arms[k].shoulder.rotation.z = shz[k];
      arms[k].elbow.rotation.x = el[k];
    }
    body.rotation.x = lean; body.rotation.y = twist; body.rotation.z = roll;
    body.position.y = bob;
    p.userData.dz = 0; p.userData.dy = 0; p.userData.roll = 0;

    // keeper: ready crouch, then a full dive with arc, landing, get-up
    if (L && L.crouch) {
      var cr0 = L.crouch;
      knee[0] = knee[1] = 0.45 * cr0; for (var q = 0; q < 2; q++) { legs[q].rotation.x = -0.3 * cr0; knees[q].rotation.x = 0.45 * cr0; arms[q].shoulder.rotation.x = -0.5 * cr0; arms[q].shoulder.rotation.z = (q ? 0.5 : -0.5) * cr0; arms[q].elbow.rotation.x = -0.6 * cr0; }
      body.rotation.x = 0.3 * cr0; body.position.y = -0.18 * cr0;
    }
    if (L && L.dive) {
      var dv = L.dive, du2 = (t - dv.t0) / 0.8;
      if (du2 > 0) {
        var air2 = clamp01(du2), gu2 = sstep((t - dv.t0 - 0.5) / 0.7);
        var dz2 = 2.6 * sstep(air2 * 1.05) * dv.dir;
        var dy2 = (0.12 + 0.75 * Math.sin(Math.PI * air2)) * (1 - gu2);
        var rl2 = 1.5 * sstep(air2 * 1.8) * (1 - gu2) * dv.dir * dv.face, up2 = 1 - gu2;
        for (var r2 = 0; r2 < 2; r2++) {
          legs[r2].rotation.x = (-0.35 + 0.25 * r2) * up2; knees[r2].rotation.x = (0.35 + 0.25 * r2) * up2;
          arms[r2].shoulder.rotation.x = -2.75 * up2; arms[r2].shoulder.rotation.z = (r2 ? 0.2 : -0.2) * up2;
          arms[r2].elbow.rotation.x = -0.1 * up2;
        }
        body.rotation.x = 0; body.position.y = 0;
        p.userData.dz = dz2; p.userData.dy = dy2; p.userData.roll = rl2;
      }
    }
    if (!L && id === 'n1') {
      var ready = sstep((t - 10.6) / 0.5) * (1 - sstep((t - 11.8) / 0.1));
      if (ready > 0) {
        knee[0] = knee[1] = 0.45 * ready; hip[0] = hip[1] = -0.3 * ready;
        for (var q = 0; q < 2; q++) {
          legs[q].rotation.x = hip[q]; knees[q].rotation.x = knee[q];
          arms[q].shoulder.rotation.x = -0.5 * ready; arms[q].shoulder.rotation.z = (q ? 0.5 : -0.5) * ready;
          arms[q].elbow.rotation.x = -0.6 * ready;
        }
        body.rotation.x = 0.3 * ready; body.position.y = -0.18 * ready;
      }
      var du = (t - 11.85) / 0.8;
      if (du > 0) {
        var air = clamp01(du), roll2 = 0, dz = 0, dy = 0;
        var gu = sstep((t - 13.3) / 1.0);
        dz = 2.6 * sstep(air * 1.05) * (1 - 0.0 * gu);
        dy = 0.12 + 0.75 * Math.sin(Math.PI * air) * (1 - gu) + 0.0;
        roll2 = -1.5 * sstep(air * 1.8) * (1 - gu);
        dy = dy * (1 - gu) + 0.0;
        var up = 1 - gu;
        for (var r = 0; r < 2; r++) {
          legs[r].rotation.x = (-0.35 + 0.25 * r) * up; knees[r].rotation.x = (0.35 + 0.25 * r) * up;
          arms[r].shoulder.rotation.x = -2.75 * up; arms[r].shoulder.rotation.z = (r ? 0.2 : -0.2) * up;
          arms[r].elbow.rotation.x = -0.1 * up;
        }
        body.rotation.x = 0; body.position.y = 0;
        p.userData.dz = dz * (1 - 0.0); p.userData.dy = dy; p.userData.roll = roll2;
      }
    }
  }

  function update(t) {
    if (window.__LIVE) return updateLive(t);
    var b = ballAt(t);
    players.forEach(function (p) {
      var id = p.userData.id;
      var pos = posOf(id, t);
      p.rotation.y = tab(p.userData.tab.yw, t);
      posePlayer(p, t);
      p.position.x = pos[0];
      p.position.z = pos[1] + p.userData.dz;
      p.position.y = p.userData.dy;
      p.rotation.z = p.userData.roll;
    });

    // ball
    ball.position.set(b.x, b.y, b.z);
    ball.rotation.x = b.spin * 0.9;
    ball.rotation.z = b.spin * 0.35;

    // selection ring follows k10
    var sel = posOf('k10', t);
    ring.position.x = sel[0];
    ring.position.z = sel[1];
    ring.scale.setScalar(1 + 0.04 * Math.sin(t * 6));

    // net ripple after the goal
    var ripple = 0;
    if (t > 12.45 && t < 14.2) {
      var d = (t - 12.45);
      ripple = Math.sin(d * 18) * Math.exp(-d * 2.2) * 0.12;
    }
    goalR.userData.netGroup.position.x = 2.1 + ripple * 2;

    // camera follow
    var camX = 0, camZb = 0, wsum = 0;
    for (var i = 0; i < 24; i++) {
      var tt = Math.max(0, t - i * 0.045);
      var w = Math.exp(-i / 5.5);
      var bb = ballAt(tt);
      camX += bb.x * w; camZb += bb.z * w; wsum += w;
    }
    camX /= wsum; camZb /= wsum;
    var easeX = Math.max(-26, Math.min(47.5, camX));

    // during the celebration push in a little
    var closeT = Math.max(0, Math.min(1, (t - 12.6) / 1.6));
    var camY = 9.6 - 1.0 * closeT - camZb * 0.03;
    var camZ = 23.0 - 3.0 * closeT + camZb * 0.55;

    camera.position.set(easeX, camY + Math.sin(t * 0.8) * 0.12, camZ);
    camera.lookAt(easeX + 1.0, 1.5 + closeT * 0.3, camZb * 0.45 - 1.0);
    if (STYLE === 'cinematic') {
      var sq = 60 / LIGHT.shadow, fx = Math.round((easeX + 3) / sq) * sq, fz = Math.round((camZb * 0.45) / sq) * sq;
      sun.target.position.set(fx, 0, fz); sun.target.updateMatrixWorld();
      sun.position.set(fx + 62, 78, fz + 58);
    }
    camera.fov = 27.0 - 2.5 * closeT;
    camera.updateProjectionMatrix();

    updateHUD(t, b);
  }

  /* ------------------------------------------------------------------- HUD */
  var elS1 = document.getElementById('s1');
  var elS2 = document.getElementById('s2');
  var elClock = document.getElementById('clock');
  var elGoal = document.getElementById('goal');
  var elGoalSpan = elGoal.querySelector('span');
  var elKnob = document.getElementById('knob');
  var mm = document.getElementById('mm');
  var mmc = mm.getContext('2d');

  function updateHUD(t, b) {
    var scored = t >= 12.45;
    elS1.textContent = scored ? '1' : '0';
    elS2.textContent = '0';
    elClock.textContent = (67 + Math.floor(t * 0.55)) + "'";

    // joystick knob drifts as if being pushed
    var kx = Math.sin(t * 1.7) * 9 + 6;
    var ky = Math.cos(t * 1.3) * 7 + 5;
    elKnob.style.transform = 'translate(' + kx.toFixed(1) + 'px,' + ky.toFixed(1) + 'px)';

    // goal overlay
    if (t > 12.5 && t < 14.3) {
      var a = Math.min(1, (t - 12.5) / 0.25) * Math.min(1, (15.4 - t) / 0.5);
      var u = (t - 12.5) / 1.8, ein = 1 - Math.pow(1 - Math.min(1, u / 0.22), 3);
      var aa = Math.min(1, u / 0.15) * Math.min(1, (1 - u) / 0.25);
      elGoal.style.opacity = Math.max(0, aa).toFixed(3);
      elGoal.firstElementChild.style.transform = 'translateY(' + ((1 - ein) * -26).toFixed(1) + 'px)';
    } else {
      elGoal.style.opacity = '0';
    }

    drawMinimap(t, b);
  }

  var MMW = 432, MMH = 152, MMP = 11;
  function mmX(x) { return MMP + (x + PL / 2) / PL * (MMW - MMP * 2); }
  function mmZ(z) { return MMP + (z + PW / 2) / PW * (MMH - MMP * 2); }

  function drawMinimap(t, b) {
    var g = mmc;
    g.clearRect(0, 0, MMW, MMH);
    // pitch
    g.fillStyle = 'rgba(38,104,54,0.55)';
    g.fillRect(MMP, MMP, MMW - MMP * 2, MMH - MMP * 2);
    g.strokeStyle = 'rgba(255,255,255,0.28)';
    g.lineWidth = 2;
    g.strokeRect(MMP, MMP, MMW - MMP * 2, MMH - MMP * 2);
    g.beginPath();
    g.moveTo(mmX(0), MMP); g.lineTo(mmX(0), MMH - MMP);
    g.stroke();
    g.beginPath(); g.arc(mmX(0), mmZ(0), 19, 0, Math.PI * 2); g.stroke();
    // boxes
    g.strokeRect(mmX(-PL / 2), mmZ(-20.16), mmX(-PL / 2 + 16.5) - mmX(-PL / 2), mmZ(20.16) - mmZ(-20.16));
    g.strokeRect(mmX(PL / 2 - 16.5), mmZ(-20.16), mmX(PL / 2) - mmX(PL / 2 - 16.5), mmZ(20.16) - mmZ(-20.16));

    // players
    players.forEach(function (p) {
      var pos = window.__LIVE && window.__G ? [window.__G.byId[p.userData.id].x, window.__G.byId[p.userData.id].z] : posOf(p.userData.id, t);
      g.beginPath();
      g.arc(mmX(pos[0]), mmZ(pos[1]), 3.9, 0, Math.PI * 2);
      g.fillStyle = p.userData.team === 'home' ? '#f0453a' : '#4a7bf0';
      g.fill();
      g.lineWidth = 1.5;
      g.strokeStyle = 'rgba(0,0,0,0.35)';
      g.stroke();
    });
    // ball
    g.beginPath();
    g.arc(mmX(b.x), mmZ(b.z), 3.2, 0, Math.PI * 2);
    g.fillStyle = '#fff';
    g.fill();
    g.lineWidth = 2;
    g.strokeStyle = 'rgba(0,0,0,0.55)';
    g.stroke();
  }


  /* ------------------------------------------------------- live (playable) mode */
  var liveById = null, camLX = 0, camLZ = 0, camInit = false, lastLT = null;
  function updateLive(t) {
    var G = window.__replayG || window.__G; if (!G) return;
    if (!liveById) { liveById = {}; players.forEach(function (p) { liveById[p.userData.id] = p; }); }
    var dt = lastLT === null ? 0 : Math.max(0, Math.min(0.1, t - lastLT)); lastLT = t;
    G.players.forEach(function (g) {
      var p = liveById[g.id]; if (!p) return;
      var L = p.userData.live;
      if (!L) L = p.userData.live = { v: 0, ph: p.userData.phase / (Math.PI * 2), kickT: null, dive: null, cel: 0, crouch: 0 };
      L.v = g.v; L.ph += g.v * dt / gaitStride(g.v).len;
      L.kickT = g.kickT; L.dive = g.dive; L.cel = g.cel; L.crouch = g.crouch; L.celDy = g.celDy || 0; L.celYaw = g.celYaw || 0; L.celOut = g.celOut || 0; L.celCalm = g.celCalm || 0;
      p.rotation.y = g.yaw + (g.celYaw || 0);
      if (p.userData.isQuat) { var qo = QuatPlayer.pose(p, t, { v: g.v, dt: dt, kickT: g.kickT, dive: g.dive, cel: g.cel, crouch: g.crouch, celOut: g.celOut || 0, celCalm: g.celCalm || 0 }); p.userData.dz = qo.dz; p.userData.dy = qo.dy; p.userData.roll = qo.roll; }
      else posePlayer(p, t);
      p.position.x = g.x; p.position.z = g.z + p.userData.dz * (g.dive ? 1 : 0); p.position.y = p.userData.dy + (g.celDy || 0); p.rotation.z = p.userData.roll;
    });
    var b = G.ball;
    ball.position.set(b.x, b.y, b.z); ball.rotation.x = b.spin * 0.9; ball.rotation.z = b.spin * 0.35;
    var cp = G.byId[G.ctrl]; ring.position.x = cp.x; ring.position.z = cp.z; ring.scale.setScalar(1 + 0.04 * Math.sin(t * 6));
    var rip = 0; if (G.netT !== undefined && t - G.netT < 1.7) { var d = t - G.netT; rip = Math.sin(d * 18) * Math.exp(-d * 2.2) * 0.12; }
    goalR.userData.netGroup.position.x = 2.1 + rip * 2 * (G.netSide || 1);
    // camera: smooth follow with look-ahead
    if (G.camSnap) { camInit = false; G.camSnap = false; }
    var tx = b.x + Math.max(-8, Math.min(8, b.vx * 0.5)), tz = b.z;
    if (!camInit) { camLX = tx; camLZ = tz; camInit = true; }
    var k = 1 - Math.exp(-dt * 3.2); camLX += (tx - camLX) * k; camLZ += (tz - camLZ) * k;
    var cx = Math.max(-44, Math.min(44, camLX));
    var CZ = window.__camZoom || 1; camera.position.set(cx, (11.2 - camLZ * 0.03) * (0.8 + 0.2 * CZ), (27.0 + camLZ * 0.55) * (0.76 + 0.24 * CZ));
    camera.lookAt(cx + 0.5, 1.5, camLZ * 0.45 - 1.0);
    camera.fov = 30;
    if (G.isReplay) { var rbx = Math.max(-44, Math.min(44, b.x)); camera.position.set(rbx - 9, 3.2, b.z * 0.6 + 15); camera.lookAt(rbx + 3, 1.2, b.z); camera.fov = 34; }
    var gtS = (window.__G && window.__G.goalT !== undefined) ? t - window.__G.goalT : 99;
    if (gtS > 0 && gtS < 0.8) { var sh = Math.exp(-gtS * 4.5) * 0.28; camera.position.x += Math.sin(t * 61) * sh; camera.position.y += Math.sin(t * 47 + 1) * sh * 0.8; camera.rotation.z = Math.sin(t * 53) * sh * 0.02; }
    if (window.__closeId && liveById[window.__closeId]) { var cpp = liveById[window.__closeId].position; camera.position.set(cpp.x + 3.2, 1.7, cpp.z + 6.2); camera.lookAt(cpp.x, 1.0, cpp.z); camera.fov = 32; }
    camera.updateProjectionMatrix();
    if (STYLE === 'cinematic') {
      var sq = 60 / LIGHT.shadow, fx = Math.round((cx + 3) / sq) * sq, fz = Math.round((camLZ * 0.45) / sq) * sq;
      sun.target.position.set(fx, 0, fz); sun.target.updateMatrixWorld(); sun.position.set(fx + 62, 78, fz + 58);
    }
    elS1.textContent = G.score[0]; elS2.textContent = G.score[1];
    elClock.textContent = G.clockText;
    elKnob.style.transform = 'translate(' + (G.stick[0] * 14).toFixed(1) + 'px,' + (G.stick[1] * 14).toFixed(1) + 'px)';
    if (!G.isReplay && G.goalT !== undefined && t - G.goalT < 2.6) {
      var u = (t - G.goalT) / 2.6, aa = Math.min(1, u / 0.1) * Math.min(1, (1 - u) / 0.2);
      elGoal.style.opacity = Math.max(0, aa).toFixed(3);
      elGoal.querySelector('.gl').textContent = G.goalText || ''; elGoal.querySelector('.gs').textContent = G.score[0] + ' - ' + G.score[1];
      var gcE = elGoal.querySelector('.gc'); if (gcE) { gcE.textContent = G.celText || ''; gcE.style.opacity = (t - G.goalT > 0.8 && t - G.goalT < 2.6) ? '1' : '0'; }
    } else elGoal.style.opacity = '0';
    drawMinimap(t, b);
  }
  window.__camZoom = parseFloat((location.search.match(/[?&]zoom=([0-9.]+)/) || [0, 0])[1]) || 0.5;
  window.__scene = { renderer: renderer, scene: scene, camera: camera, render: function (t) { update(t); renderer.render(scene, camera); } };

  /* ---------------------------------------------------------------- driver */
  window.renderFrame = function (t) {
    update(t);
    renderer.render(scene, camera);
    return true;
  };
  // match events for the commentary engine (time in seconds, same clock as the scene)
  window.MATCH_EVENTS = [
    { t: 0.9, key: 'kickoff' }, { t: 4.4, key: 'through_ball' },
    { t: 11.2, key: 'shot' }, { t: 12.75, key: 'goal' }
  ];
  window.__info = { w: W, h: H, fps: FPS, duration: DURATION };
  window.__ready = false;
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { window.__ready = true; });
  } else {
    window.__ready = true;
  }
  if (!window.__LIVE) { update(0); renderer.render(scene, camera); }
})();
