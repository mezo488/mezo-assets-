/* ================= خبير التحقيق — مشاهد جديدة ================= */
(function () {
  const A = {};

  const DEFS = `<defs>
    <linearGradient id="aW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17214b"/><stop offset="1" stop-color="#0c1226"/></linearGradient>
    <linearGradient id="aF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2138"/><stop offset="1" stop-color="#10152a"/></linearGradient>
    <linearGradient id="aM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3663"/><stop offset="1" stop-color="#182144"/></linearGradient>
    <linearGradient id="aG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a4a80"/><stop offset="1" stop-color="#202a52"/></linearGradient>
    <radialGradient id="aL" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f0c75e" stop-opacity=".30"/><stop offset="1" stop-color="#f0c75e" stop-opacity="0"/></radialGradient>
    <radialGradient id="aR" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#e06060" stop-opacity=".22"/><stop offset="1" stop-color="#e06060" stop-opacity="0"/></radialGradient>
  </defs>`;

  const S = inner => `<svg viewBox="0 0 360 250" xmlns="http://www.w3.org/2000/svg"><rect width="360" height="250" fill="#0b1122"/>${DEFS}${inner}</svg>`;

  /* ---------- قطع أساسية ---------- */
  const wall = (h) => `<rect width="360" height="${h}" fill="url(#aW)"/><path d="M0 ${h * 0.55} H360" stroke="#1e2848" stroke-width="1"/>`;
  const floor = (y) => `<rect y="${y}" width="360" height="${250 - y}" fill="url(#aF)"/><path d="M0 ${y} H360" stroke="#b8932c" stroke-width="1.3" opacity=".45"/>
    <path d="M0 ${y + 26} H360 M0 ${y + 54} H360" stroke="#1b2340" stroke-width="1"/>`;
  const lamp = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r || 78}" fill="url(#aL)"/>
    <path d="M${x} 0 v${y - 9}" stroke="#8a8fa8" stroke-width="1.2"/><path d="M${x - 8} ${y - 9} h16 l-3 7 h-10 z" fill="#33406f" stroke="#8a6a1c"/>
    <ellipse cx="${x}" cy="${y}" rx="6" ry="2.6" fill="#ffe9a8" opacity=".95"/>`;
  const shadow = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry || 4}" fill="#05080f" opacity=".55"/>`;
  const box = (x, y, w, h, fill, st) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="2" fill="${fill || "url(#aM)"}" stroke="${st || "#b8932c"}" stroke-width="1.1"/>`;
  const shelf = (x, y, w, h, n, cols) => {
    let o = box(x, y, w, h, "#141c34", "#7d6522");
    for (let i = 1; i < n; i++) o += `<path d="M${x} ${y + (h / n) * i} H${x + w}" stroke="#b8932c" stroke-width=".9" opacity=".6"/>`;
    for (let i = 0; i < n; i++) for (let c = 0; c < (cols || 4); c++) {
      const cw = w / (cols || 4);
      o += `<rect x="${x + c * cw + 3}" y="${y + (h / n) * i + 4}" width="${cw - 6}" height="${h / n - 8}" rx="1.5" fill="${["#2c3a68", "#3a3160", "#24405c", "#4a3a26"][(i + c) % 4]}" opacity=".95"/>`;
    }
    return o;
  };
  const table = (x, y, w) => `${shadow(x + w / 2, y + 20, w / 2 + 4, 5)}<rect x="${x}" y="${y}" width="${w}" height="7" rx="2" fill="#2d3a63" stroke="#b8932c" stroke-width="1"/>
    <path d="M${x + 6} ${y + 7} v18 M${x + w - 6} ${y + 7} v18" stroke="#1b2440" stroke-width="3"/>`;
  const door = (x, y, w, h, open) => `${open ? `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#05080f"/>
      <path d="M${x} ${y} l${w * 0.55} ${h * 0.08} v${h * 0.9} l-${w * 0.55} ${h * 0.06} z" fill="#1a2547" stroke="#b8932c" stroke-width="1"/>
      <rect x="${x + w - 6}" y="${y + 4}" width="6" height="${h - 8}" fill="#0a0f1e"/>`
    : `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="url(#aM)" stroke="#b8932c" stroke-width="1.2"/>
      <path d="M${x + w * 0.18} ${y + h * 0.1} h${w * 0.64} v${h * 0.36} h-${w * 0.64} z" fill="#1b2544" stroke="#7d6522" stroke-width=".8"/>
      <circle cx="${x + w * 0.82}" cy="${y + h * 0.55}" r="2.2" fill="#f0c75e"/>`}`;
  const win = (x, y, w, h, lit) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${lit ? "#243a5e" : "#0a1226"}" stroke="#b8932c" stroke-width="1.2"/>
    <path d="M${x + w / 2} ${y} v${h} M${x} ${y + h / 2} h${w}" stroke="#8a6a1c" stroke-width="1"/>
    ${lit ? `<path d="M${x + 4} ${y + h - 4} l${w * 0.3} -${h * 0.5} l${w * 0.24} ${h * 0.3} l${w * 0.2} -${h * 0.2}" stroke="#2f4d78" stroke-width="2" fill="none"/>` : ""}`;
  const crate = (x, y, s) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="1.5" fill="#3a2f22" stroke="#8a6a1c" stroke-width="1.1"/>
    <path d="M${x} ${y + s / 2} h${s} M${x + s / 2} ${y} v${s}" stroke="#6d5218" stroke-width="1"/>`;
  const papers = (x, y) => `<rect x="${x}" y="${y}" width="26" height="18" rx="1" fill="#c9c2ae" opacity=".9" transform="rotate(-6 ${x} ${y})"/>
    <rect x="${x + 5}" y="${y + 3}" width="26" height="18" rx="1" fill="#e6e0cd" opacity=".95"/>`;
  const figure = (x, y, s) => `<g opacity=".9"><circle cx="${x}" cy="${y}" r="${5 * s}" fill="#1d2745" stroke="#8a6a1c" stroke-width=".8"/>
    <path d="M${x - 6 * s} ${y + 26 * s} q${6 * s} -${20 * s} ${12 * s} 0 z" fill="#1d2745" stroke="#8a6a1c" stroke-width=".8"/></g>`;

  /* ---------- ١) غرفة الجمعية ورا البقالة ---------- */
  A.shop = () => ({
    svg: S(`${wall(170)}${floor(170)}${lamp(178, 26, 86)}
      ${shelf(6, 40, 74, 118, 4, 3)}
      ${shelf(284, 40, 70, 96, 3, 3)}
      ${table(140, 150, 96)}
      ${box(152, 126, 52, 26, "url(#aG)", "#d4af37")}
      <path d="M152 132 h52" stroke="#0a0f1e" stroke-width="2"/>
      <circle cx="178" cy="139" r="2.4" fill="#f0c75e"/>
      ${box(112, 128, 26, 22, "#232d54")}
      <path d="M114 138 h22" stroke="#b8932c" stroke-width="1"/>
      ${papers(60, 152)}
      ${door(296, 96, 46, 74, true)}
      <path d="M0 170 h360" stroke="#b8932c" stroke-width="1.2" opacity=".4"/>
      ${shadow(178, 176, 46, 5)}`),
    marks: { safe: [178, 138], drawer: [125, 139], soap: [96, 141], key: [66, 158], ledger: [246, 152], backdoor: [318, 130], trash: [40, 150], lock2: [200, 132] }
  });

  /* ---------- ٢) مخزن محل الأدوات بعد الحريقة ---------- */
  A.store = () => ({
    svg: S(`${wall(172)}${floor(172)}
      <rect width="360" height="172" fill="url(#aR)"/>
      ${crate(16, 118, 40)}${crate(24, 78, 34)}${crate(58, 132, 32)}
      ${crate(276, 124, 44)}${crate(284, 82, 34)}
      ${shelf(150, 34, 92, 58, 2, 4)}
      <path d="M124 40 q14 26 4 52 q-6 16 2 26" stroke="#3b3050" stroke-width="1.6" fill="none" opacity=".9"/>
      <path d="M124 60 l10 -6 M124 84 l9 5" stroke="#3b3050" stroke-width="1.4"/>
      ${win(292, 26, 40, 34, false)}
      <path d="M292 26 h40 v34 h-40 z" fill="#0a1226" opacity=".5"/>
      <path d="M300 20 q10 -14 22 -6 q10 8 2 16" stroke="#e06060" stroke-width="1.4" fill="none" opacity=".5"/>
      ${table(96, 154, 70)}
      <rect x="100" y="146" width="22" height="9" rx="1.5" fill="#c9c2ae" opacity=".85"/>
      <ellipse cx="196" cy="196" rx="26" ry="7" fill="#1d2a1f" opacity=".9"/>
      <ellipse cx="196" cy="196" rx="14" ry="4" fill="#2f4429" opacity=".9"/>
      <path d="M236 200 h20 l-3 12 h-14 z" fill="#2b3550" stroke="#b8932c" stroke-width="1"/>
      ${shadow(196, 204, 34, 5)}`),
    marks: { wire: [124, 66], oil: [196, 196], match: [110, 148], crate1: [34, 96], can: [246, 206], window: [312, 44], shelf: [196, 60], door: [64, 128] }
  });

  /* ---------- ٣) صيدلية الحارة ---------- */
  A.pharmacy = () => ({
    svg: S(`${wall(168)}${floor(168)}${lamp(150, 24, 74)}
      ${shelf(6, 36, 86, 120, 4, 3)}
      ${shelf(268, 36, 86, 120, 4, 3)}
      ${table(120, 150, 116)}
      <rect x="126" y="140" width="34" height="10" rx="1" fill="#e6e0cd"/>
      <rect x="170" y="138" width="26" height="12" rx="1" fill="#c9c2ae"/>
      <circle cx="222" cy="146" r="6" fill="#3a2f22" stroke="#b8932c" stroke-width="1"/>
      ${box(128, 108, 44, 30, "url(#aG)", "#d4af37")}
      <path d="M128 116 h44 M128 126 h44" stroke="#0a0f1e" stroke-width="1.6"/>
      ${door(302, 96, 44, 72, false)}
      <path d="M0 168 h360" stroke="#b8932c" stroke-width="1.2" opacity=".4"/>
      ${shadow(178, 178, 50, 5)}`),
    marks: { rx: [143, 145], stamp: [222, 146], oldrx: [183, 144], cash: [150, 123], shelf: [48, 90], drawer: [196, 123], door: [324, 132], bin: [262, 196] }
  });

  /* ---------- ٤) جراج العمارة ---------- */
  A.garage = () => ({
    svg: S(`${wall(168)}${floor(168)}${lamp(86, 22, 70)}
      <path d="M0 168 h360" stroke="#b8932c" stroke-width="1.2" opacity=".4"/>
      ${shadow(196, 178, 92, 7)}
      <path d="M112 168 q0 -18 14 -18 h140 q16 0 20 18 z" fill="#26314f" stroke="#b8932c" stroke-width="1.2"/>
      <path d="M132 150 q6 -22 34 -22 h56 q30 0 36 22 z" fill="#2f3d61" stroke="#8a6a1c" stroke-width="1.1"/>
      <path d="M146 128 q8 -14 26 -14 h48 q18 0 24 14 z" fill="#16203c" stroke="#8a6a1c" stroke-width=".9"/>
      <circle cx="150" cy="168" r="14" fill="#0d1424" stroke="#8a6a1c" stroke-width="1.4"/>
      <circle cx="150" cy="168" r="5" fill="#2b3550"/>
      <circle cx="258" cy="168" r="14" fill="#0d1424" stroke="#8a6a1c" stroke-width="1.4"/>
      <circle cx="258" cy="168" r="5" fill="#2b3550"/>
      <rect x="150" y="140" width="18" height="7" rx="2" fill="#0a0f1e" stroke="#f0c75e" stroke-width=".9"/>
      <path d="M60 42 h44 v66 h-44 z" fill="#141c34" stroke="#7d6522" stroke-width="1"/>
      <path d="M64 50 h36 M64 62 h36 M64 74 h36" stroke="#2c3a68" stroke-width="3"/>
      <path d="M296 168 v-46 q0 -10 10 -10 h20" stroke="#8a6a1c" stroke-width="1.2" fill="none"/>
      <circle cx="326" cy="112" r="7" fill="#2b3550" stroke="#b8932c" stroke-width="1"/>
      <rect x="24" y="132" width="40" height="34" rx="1.5" fill="#3a2f22" stroke="#8a6a1c" stroke-width="1"/>
      <path d="M44 132 v34" stroke="#6d5218"/>`),
    marks: { odo: [160, 143], tank: [326, 112], ticket: [40, 148], hood: [186, 138], bag: [214, 160], canister: [300, 150], wheel: [258, 168], board: [82, 74] }
  });

  /* ---------- ٥) استوديو التسجيل ---------- */
  A.studio = () => ({
    svg: S(`${wall(170)}${floor(170)}
      <rect width="360" height="170" fill="#0e1428" opacity=".5"/>
      <rect x="238" y="26" width="96" height="70" rx="2" fill="#101a30" stroke="#b8932c" stroke-width="1.2"/>
      <path d="M286 26 v70 M238 61 h96" stroke="#5c4a1c" stroke-width="1"/>
      <rect x="248" y="36" width="76" height="50" fill="#0a1226" opacity=".8"/>
      <path d="M256 86 v-16 h10 v-10 h8 v26" stroke="#2f4d78" stroke-width="2" fill="none" opacity=".8"/>
      <path d="M300 86 v-30 h8 v30" fill="#22304f" opacity=".7"/>
      <path d="M312 20 q-6 -12 4 -18" stroke="#8a8fa8" stroke-width="1.2" fill="none" opacity=".7"/>
      ${lamp(120, 22, 62)}
      ${table(96, 150, 150)}
      <rect x="110" y="128" width="52" height="22" rx="2" fill="#1b2440" stroke="#b8932c" stroke-width="1.1"/>
      <path d="M116 134 h40 M116 140 h40 M116 146 h26" stroke="#3a4a80" stroke-width="1.6"/>
      <circle cx="196" cy="140" r="9" fill="#2b3550" stroke="#d4af37" stroke-width="1.1"/>
      <path d="M196 132 v-16" stroke="#8a8fa8" stroke-width="2"/>
      <ellipse cx="196" cy="112" rx="7" ry="9" fill="#3a4a80" stroke="#b8932c" stroke-width="1"/>
      <path d="M212 152 h34 v16 h-34 z" fill="#232d54" stroke="#7d6522" stroke-width="1"/>
      <circle cx="222" cy="160" r="4" fill="#0a0f1e" stroke="#8a6a1c"/>
      <circle cx="238" cy="160" r="4" fill="#0a0f1e" stroke="#8a6a1c"/>
      <path d="M296 168 v-40 h30 v40" stroke="#8a6a1c" stroke-width="1.2" fill="none"/>
      <rect x="24" y="140" width="46" height="26" rx="2" fill="#2b3550" stroke="#b8932c" stroke-width="1"/>
      <path d="M32 148 h30 M32 156 h18" stroke="#3a4a80" stroke-width="1.4"/>
      ${shadow(170, 178, 60, 5)}`),
    marks: { desk: [136, 138], mic: [196, 118], mixer: [229, 160], window: [286, 61], cable: [296, 148], paper: [46, 152], headset: [206, 138], door: [340, 150] }
  });

  /* ---------- ٦) محل أدوات مكتبية ---------- */
  A.office = () => ({
    svg: S(`${wall(168)}${floor(168)}${lamp(200, 24, 80)}
      ${shelf(6, 34, 92, 122, 4, 3)}
      ${shelf(262, 34, 92, 122, 4, 3)}
      ${table(112, 148, 130)}
      <rect x="122" y="128" width="58" height="20" rx="2" fill="#1b2440" stroke="#b8932c" stroke-width="1.1"/>
      <path d="M128 134 h44 M128 141 h30" stroke="#3a4a80" stroke-width="1.6"/>
      <rect x="196" y="126" width="34" height="22" rx="1.5" fill="#e6e0cd"/>
      <path d="M200 132 h26 M200 137 h26 M200 142 h18" stroke="#8a8574" stroke-width="1"/>
      <rect x="244" y="132" width="22" height="16" rx="1.5" fill="#c9c2ae"/>
      <path d="M112 168 h130" stroke="#1b2440" stroke-width="2"/>
      <rect x="86" y="118" width="18" height="50" rx="2" fill="#2a3663" stroke="#8a6a1c"/>
      ${door(316, 92, 40, 76, false)}
      ${shadow(178, 176, 62, 5)}`),
    marks: { book: [151, 137], cash: [255, 140], slip: [213, 137], drawer: [96, 143], shelf: [52, 92], till: [206, 156], door: [336, 130], floor: [140, 196] }
  });

  /* ---------- ٧) مكتب البريد / الشقة ---------- */
  A.post = () => ({
    svg: S(`${wall(170)}${floor(170)}${lamp(258, 26, 66)}
      <rect x="18" y="40" width="88" height="120" rx="2" fill="#141c34" stroke="#7d6522" stroke-width="1"/>
      <path d="M18 70 h88 M18 100 h88 M18 130 h88" stroke="#b8932c" stroke-width=".9" opacity=".6"/>
      <rect x="24" y="46" width="16" height="18" fill="#2c3a68"/><rect x="46" y="46" width="16" height="18" fill="#3a3160"/>
      <rect x="24" y="76" width="16" height="18" fill="#24405c"/><rect x="46" y="76" width="16" height="18" fill="#2c3a68"/>
      ${table(130, 150, 116)}
      <rect x="142" y="134" width="40" height="16" rx="1" fill="#e6e0cd" transform="rotate(-4 142 134)"/>
      <path d="M142 138 l20 8 l20 -8" stroke="#8a8574" stroke-width="1" fill="none"/>
      <rect x="196" y="132" width="30" height="18" rx="1" fill="#c9c2ae"/>
      <path d="M200 138 h22 M200 143 h14" stroke="#8a8574" stroke-width="1"/>
      <rect x="252" y="128" width="24" height="24" rx="3" fill="#2b3550" stroke="#b8932c" stroke-width="1.1"/>
      <path d="M276 134 q10 6 0 12" stroke="#8a6a1c" stroke-width="1.4" fill="none"/>
      <path d="M264 128 v-6" stroke="#8a8fa8" stroke-width="1.2"/>
      <rect x="300" y="120" width="30" height="34" rx="2" fill="#1b2440" stroke="#8a6a1c"/>
      <path d="M306 130 h18 M306 138 h18" stroke="#3a4a80" stroke-width="1.4"/>
      ${door(96, 96, 40, 72, false)}
      ${shadow(186, 176, 56, 5)}`),
    marks: { env: [162, 142], glue: [211, 141], kettle: [264, 140], postbox: [315, 137], papers: [200, 160], door: [116, 130], shelf: [60, 110], stamp: [246, 152] }
  });

  window.DET_ART_NEW = A;
})();
