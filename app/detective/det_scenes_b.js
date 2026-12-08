/* ================= خبير التحقيق — مشاهد ٦–١٠ (خامات كاملة) ================= */
(function () {
  const A = {};
  const R = window.DET_RICH;

  /* ---------- ٦) الصيدلية ---------- */
  A.pharmacy = () => {
    let s = R.wall(170) + R.floor(170) + R.lamp(150, 24, 178, 74);
    s += R.books(6, 36, 84, 120, 4, 21);
    s += R.books(238, 36, 58, 120, 4, 22);
    /* كاونتر */
    s += R.table(118, 150, 120, 1);
    /* كاشير */
    s += `<rect x="126" y="108" width="48" height="34" rx="1.5" fill="url(#rSteel)"/>
      <rect x="130" y="112" width="40" height="16" rx="1" fill="#0f1526"/>
      <path d="M133 117 h34 M133 121 h26" stroke="#96dc96" stroke-width=".8" opacity=".45"/>
      <rect x="126" y="126" width="48" height="1.4" fill="#0a0e1a"/>
      <rect x="126" y="108" width="48" height="1.4" fill="#aab6d6" opacity=".4"/>
      <circle cx="150" cy="132" r="2.4" fill="url(#rGold)"/>`;
    /* روشتة + روشتة قديمة + ختم على الكاونتر */
    s += `<g transform="rotate(-5 138 136)"><rect x="139" y="137" width="24" height="14" fill="#000" opacity=".4"/>
      <rect x="137" y="135" width="24" height="14" fill="url(#rPaper)"/>
      <path d="M141 140 h16 M141 143 h12 M141 146 h14" stroke="#8a8574" stroke-width=".7"/></g>`;
    s += `<g transform="rotate(6 176 136)"><rect x="177" y="137" width="24" height="14" fill="#000" opacity=".4"/>
      <rect x="175" y="135" width="24" height="14" fill="url(#rPaper)"/>
      <path d="M179 140 h16 M179 143 h10" stroke="#8a8574" stroke-width=".7"/></g>`;
    s += `<rect x="216" y="136" width="13" height="13" rx="1" fill="url(#rWoodL)"/>
      <rect x="216" y="136" width="13" height="1" fill="#d0a45e" opacity=".5"/>
      <rect x="219" y="139" width="7" height="7" fill="#1b2440"/><rect x="216" y="145" width="13" height="4" fill="#2a1d10"/>`;
    /* دفتر الصرف */
    s += `<rect x="184" y="110" width="28" height="24" rx="1" fill="url(#rWood)"/>${R.grain(184, 110, 28, 24, 9)}
      <path d="M184 122 h28" stroke="#0a0e1a" stroke-width="1.2"/>
      <rect x="194" y="123" width="8" height="2.4" rx="1" fill="url(#rGold)"/>`;
    /* سلة الزبالة */
    s += R.contact(262, 178, 14, .5);
    s += `<path d="M252 168 h20 l-3 18 h-14 z" fill="url(#rSteel2)"/>
      <rect x="248" y="164" width="28" height="4" rx="1" fill="#3a466c"/>
      <rect x="248" y="164" width="28" height="1" fill="#aab6d6" opacity=".4"/>
      <rect x="254" y="159" width="12" height="8" fill="url(#rPaper)" transform="rotate(-14 254 159)"/>`;
    s += R.door(304, 94, 44, 76, false);
    s += R.dust(150, 100, 15);
    return { svg: R.S(s), marks: { rx: [143, 145], stamp: [222, 146], oldrx: [183, 144], cash: [150, 123], shelf: [48, 90], drawer: [196, 123], door: [324, 132], bin: [262, 196] } };
  };

  /* ---------- ٧) الجراج ---------- */
  A.garage = () => {
    let s = R.wall(172) + R.floor(172) + R.lamp(86, 22, 176, 62);
    /* لوحة الجراج */
    s += `<rect x="54" y="44" width="58" height="60" fill="url(#rWoodL)"/>
      <rect x="54" y="44" width="58" height="1.4" fill="#d0a45e" opacity=".5"/>
      <rect x="57" y="47" width="52" height="54" fill="#141c30"/>
      <path d="M61 58 h44 M61 68 h32 M61 78 h38" stroke="#cfc7ae" stroke-width=".9" opacity=".4"/>
      <path d="M61 88 q7 4 7 -5" stroke="url(#rGold)" stroke-width="1.1" fill="none"/>
      <rect x="78" y="52" width="16" height="12" fill="url(#rPaper)" opacity=".85" transform="rotate(-6 78 52)"/>
      <circle cx="94" cy="90" r="1.8" fill="url(#rGold)"/><circle cx="86" cy="90" r="1.8" fill="url(#rGold)"/>`;
    /* العربية (منظر جانبي، بتبص يمين) */
    s += `<ellipse cx="188" cy="176" rx="94" ry="12" fill="#04060d" opacity=".72"/>
      <ellipse cx="188" cy="174" rx="66" ry="7" fill="#000" opacity=".55"/>`;
    s += `<path d="M104 168 q-2 -18 12 -20 h24 l14 -18 h34 l14 18 h60 q10 2 10 12 v10 q0 4 -6 4 h-158 q-4 0 -4 -6 z" fill="url(#rCar)"/>
      <path d="M104 168 q-2 -18 12 -20 h24 l14 -18 h34 l14 18 h60 q10 2 10 12 v10 q0 4 -6 4 h-158 q-4 0 -4 -6 z" fill="none" stroke="#0a0e1a" stroke-width="1.2"/>`;
    /* الكبوت */
    s += `<path d="M176 148 h84 q10 2 10 10 l-2 8 h-92 z" fill="url(#rCar)" opacity=".85"/>
      <path d="M178 147 h82 q10 2 10 9" fill="none" stroke="#8fa3cc" stroke-width="1" opacity=".35"/>
      <path d="M180 136 h70 q8 1 10 8 l-82 0 z" fill="url(#rCar)"/>
      <path d="M180 136 h70" stroke="#aab6d6" stroke-width="1" opacity=".3"/>`;
    /* القزاز + التابلوه */
    s += `<path d="M152 130 h34 l12 16 h-56 z" fill="#0b1424"/>
      <path d="M155 131 h30 l10 14 h-48 z" fill="#2b4468" opacity=".55"/>
      <path d="M158 131 l-9 14" stroke="#0a0e1a" stroke-width="1.4" opacity=".8"/>
      <rect x="156" y="136" width="24" height="10" rx="2" fill="#0a1220"/>
      <circle cx="163" cy="141" r="3" fill="none" stroke="#96dc96" stroke-width=".9" opacity=".75"/>
      <circle cx="173" cy="141" r="2.4" fill="none" stroke="#e0a06a" stroke-width=".8" opacity=".6"/>`;
    /* الباب المفتوح + الشنطة */
    s += `<path d="M196 146 h40 l4 24 h-44 z" fill="#0a1120"/>
      <path d="M196 146 h40 l4 24 h-44 z" fill="none" stroke="#0a0e1a" stroke-width="1"/>
      <path d="M196 146 l-6 22 h44" fill="none" stroke="url(#rCar)" stroke-width="3" opacity=".9"/>
      <path d="M204 152 h18 q3 0 3 4 v8 q0 3 -3 3 h-18 q-3 0 -3 -3 v-8 q0 -4 3 -4 z" fill="#101a2c" stroke="#0a0e1a" stroke-width=".8"/>
      <path d="M206 152 q6 -6 14 0" fill="none" stroke="#2b3550" stroke-width="1.6"/>
      <rect x="206" y="156" width="14" height="2" fill="#3a466c"/>`;
    /* عجل */
    s += `<circle cx="148" cy="170" r="14" fill="#070b14" stroke="#1e2740" stroke-width="3"/>
      <circle cx="148" cy="170" r="5.4" fill="url(#rChrome)"/><circle cx="148" cy="170" r="2" fill="#0a0e1a"/>
      <circle cx="252" cy="170" r="14" fill="#070b14" stroke="#1e2740" stroke-width="3"/>
      <circle cx="252" cy="170" r="5.4" fill="url(#rChrome)"/><circle cx="252" cy="170" r="2" fill="#0a0e1a"/>`;
    /* ورق في الركن */
    s += `<rect x="22" y="130" width="44" height="36" fill="url(#rWood)"/>${R.grain(22, 130, 44, 36, 27)}
      <rect x="22" y="130" width="44" height="1.4" fill="#c79a52" opacity=".4"/>
      <rect x="29" y="137" width="28" height="18" fill="url(#rPaper)" transform="rotate(-5 29 137)"/>
      <path d="M32 142 h22 M32 146 h16" stroke="#8a8574" stroke-width=".7" transform="rotate(-5 29 137)"/>`;
    /* خرطوم + جركن */
    s += `<rect x="312" y="150" width="14" height="24" fill="url(#rSteel2)" opacity=".9"/>
      <ellipse cx="319" cy="150" rx="7" ry="2.4" fill="#3a466c"/>
      <ellipse cx="319" cy="150" rx="3" ry="1.2" fill="#0a0e1a"/>
      <ellipse cx="326" cy="112" rx="13" ry="13" fill="none" stroke="#1b2436" stroke-width="3.4"/>
      <ellipse cx="326" cy="112" rx="8" ry="8" fill="none" stroke="#2b3550" stroke-width="2.8"/>
      <ellipse cx="326" cy="112" rx="3.4" ry="3.4" fill="none" stroke="#3a466c" stroke-width="2"/>
      <path d="M313 148 q-4 -22 6 -30" stroke="#1b2436" stroke-width="3.2" fill="none"/>
      <path d="M319 122 q4 -6 4 -10" stroke="#1b2436" stroke-width="2.8" fill="none"/>`;
    s += `<rect x="288" y="140" width="22" height="30" rx="2" fill="#22304e" stroke="#0a0e1a" stroke-width=".8"/>
      <rect x="292" y="136" width="14" height="5" rx="1" fill="#3a466c"/>
      <rect x="290" y="148" width="18" height="9" fill="#e6e0cd" opacity=".75"/>
      <rect x="288" y="140" width="22" height="1" fill="#8fa3cc" opacity=".3"/>`;
    /* رف حيطة بعلب زيت */
    s += `<rect x="196" y="76" width="86" height="3.4" fill="url(#rWoodL)"/><rect x="196" y="76" width="86" height="1" fill="#d0a45e" opacity=".4"/>
      <path d="M206 80 l5 9 M272 80 l-5 9" stroke="#3a466c" stroke-width="2"/>
      <rect x="204" y="60" width="16" height="16" rx="2" fill="#2b3550"/><rect x="204" y="66" width="16" height="6" fill="#e6e0cd" opacity=".7"/>
      <rect x="226" y="56" width="14" height="20" rx="2" fill="#1b2440"/><rect x="226" y="64" width="14" height="6" fill="#c0b89e" opacity=".6"/>
      <rect x="246" y="62" width="18" height="14" rx="2" fill="#22304e"/><rect x="246" y="67" width="18" height="5" fill="#d8d2bc" opacity=".6"/>
      <rect x="196" y="76" width="86" height="2" fill="#000" opacity=".45"/>`;
    s += R.dust(86, 90, 19);
    return { svg: R.S(s), marks: { odo: [160, 143], tank: [326, 112], ticket: [40, 148], hood: [186, 138], bag: [214, 160], canister: [300, 150], wheel: [258, 168], board: [82, 74] } };
  };

  /* ---------- ٨) الاستوديو ---------- */
  A.studio = () => {
    let s = R.wall(172) + R.floor(172) + R.lamp(120, 22, 178, 62);
    /* شباك على المصنع */
    s += `<rect x="210" y="22" width="100" height="76" fill="#060c1a"/>
      <path d="M214 94 v-20 h10 v-12 h8 v32" fill="#0e1a2c"/>
      <path d="M272 94 v-36 h10 v36" fill="#0e1a2c"/>
      <path d="M288 94 v-16 h8 v16" fill="#0e1a2c"/>
      <rect x="210" y="22" width="100" height="76" fill="url(#rGlass)" opacity=".55"/>
      <path d="M260 22 v76 M210 60 h100" stroke="#0a0e1a" stroke-width="2.4"/>
      <rect x="206" y="18" width="108" height="84" fill="none" stroke="url(#rWoodL)" stroke-width="3"/>
      <rect x="206" y="18" width="108" height="1.2" fill="#d0a45e" opacity=".4"/>
      <rect x="214" y="26" width="34" height="2" fill="#9fc0dd" opacity=".18"/>`;
    /* ترابيزة الميكسر */
    s += R.table(94, 150, 156, 1);
    /* جهاز التسجيل */
    s += `<rect x="104" y="122" width="60" height="28" rx="2" fill="url(#rSteel)"/>
      <rect x="104" y="122" width="60" height="1.4" fill="#aab6d6" opacity=".4"/>
      <rect x="108" y="126" width="52" height="14" rx="1" fill="#0d1a2c"/>
      <path d="M112 131 h20 M112 135 h34" stroke="#96dc96" stroke-width=".8" opacity=".55"/>
      <circle cx="112" cy="145" r="2.2" fill="url(#rGold)"/><circle cx="121" cy="145" r="2.2" fill="#3a466c"/><circle cx="130" cy="145" r="2.2" fill="#3a466c"/>`;
    /* مايك */
    s += `<path d="M196 128 v-14" stroke="#5d6b8f" stroke-width="2.2"/>
      <path d="M196 128 v-14" stroke="#aab6d6" stroke-width=".7" opacity=".5"/>
      <rect x="189" y="102" width="14" height="18" rx="7" fill="url(#rSteel)" stroke="#0a0e1a" stroke-width=".9"/>
      <path d="M192 106 h8 M192 110 h8 M192 114 h8" stroke="#0a0e1a" stroke-width=".6" opacity=".5"/>
      <ellipse cx="196" cy="128" rx="10" ry="3" fill="#1a2137"/>
      <ellipse cx="196" cy="127" rx="10" ry="3" fill="none" stroke="#8fa3cc" stroke-width=".6" opacity=".4"/>`;
    /* ميكسر */
    s += `<rect x="212" y="150" width="38" height="18" rx="1.5" fill="url(#rSteel2)"/>
      <rect x="212" y="150" width="38" height="1.2" fill="#aab6d6" opacity=".4"/>
      <circle cx="221" cy="159" r="4.6" fill="#0a0e1a" stroke="#8f9dc4" stroke-width=".8"/>
      <circle cx="241" cy="159" r="4.6" fill="#0a0e1a" stroke="#8f9dc4" stroke-width=".8"/>
      <path d="M221 159 l2 -3 M241 159 l-2 -3" stroke="#d4af37" stroke-width=".9"/>`;
    /* سماعة */
    s += `<path d="M198 134 q10 -9 19 0" stroke="#2b3550" stroke-width="2.6" fill="none"/>
      <path d="M198 134 q10 -9 19 0" stroke="#8f9dc4" stroke-width=".7" fill="none" opacity=".5"/>
      <ellipse cx="199" cy="136" rx="3.6" ry="4.6" fill="#232d4c" stroke="#0a0e1a" stroke-width=".7"/>
      <ellipse cx="216" cy="136" rx="3.6" ry="4.6" fill="#232d4c" stroke="#0a0e1a" stroke-width=".7"/>`;
    /* ورق الحجز */
    s += `<g transform="rotate(-5 36 146)"><rect x="37" y="148" width="30" height="20" fill="#000" opacity=".4"/>
      <rect x="34" y="145" width="30" height="20" fill="url(#rPaper)"/>
      <path d="M38 151 h22 M38 155 h18 M38 159 h12" stroke="#8a8574" stroke-width=".7"/></g>`;
    /* موبايل + كابل */
    s += `<rect x="288" y="140" width="17" height="11" rx="1.6" fill="#0d1224" stroke="#3c4560" stroke-width=".8"/>
      <rect x="290" y="142" width="13" height="7" fill="#1b3a5c" opacity=".9"/>
      <path d="M305 145 q12 5 6 20" stroke="#2b3550" stroke-width="1.3" fill="none"/>`;
    s += R.door(316, 96, 42, 74, false);
    s += R.dust(160, 100, 23);
    return { svg: R.S(s), marks: { desk: [136, 138], mic: [196, 118], mixer: [229, 160], window: [286, 61], cable: [296, 148], paper: [46, 152], headset: [206, 138], door: [340, 150] } };
  };

  /* ---------- ٩) محل الأدوات المكتبية ---------- */
  A.office = () => {
    let s = R.wall(170) + R.floor(170) + R.lamp(200, 24, 178, 74);
    s += R.books(6, 34, 90, 124, 4, 31);
    s += R.books(238, 34, 58, 124, 4, 32);
    /* كاونتر */
    s += R.table(110, 148, 132, 1);
    /* دفتر الفواتير */
    s += `<rect x="134" y="132" width="34" height="18" rx="1" fill="#1b2440" stroke="#7d5f16" stroke-width=".7"/>
      <rect x="134" y="132" width="34" height="1" fill="#d4af37" opacity=".5"/>
      <rect x="138" y="136" width="26" height="1.2" fill="#cfc7ae" opacity=".55"/>
      <rect x="138" y="139" width="26" height="1" fill="#cfc7ae" opacity=".4"/>
      <rect x="138" y="142" width="18" height="1" fill="#cfc7ae" opacity=".3"/>
      <path d="M166 132 v18" stroke="#0a0e1a" stroke-width="1"/>`;
    /* ورقة على الترابيزة */
    s += `<g transform="rotate(7 202 136)"><rect x="203" y="138" width="28" height="14" fill="#000" opacity=".4"/>
      <rect x="200" y="135" width="28" height="14" fill="url(#rPaper)"/>
      <path d="M204 140 h20 M204 144 h14" stroke="#8a8574" stroke-width=".7"/></g>`;
    /* درج الفلوس (ماكينة) */
    s += `<rect x="240" y="116" width="32" height="30" rx="2" fill="url(#rSteel)"/>
      <rect x="240" y="116" width="32" height="1.4" fill="#aab6d6" opacity=".4"/>
      <rect x="244" y="120" width="24" height="11" rx="1" fill="#0f1526"/>
      <path d="M246 124 h20" stroke="#96dc96" stroke-width=".8" opacity=".45"/>
      <path d="M240 132 h32" stroke="#0a0e1a" stroke-width="1.2"/>
      <circle cx="256" cy="140" r="2.2" fill="url(#rGold)"/>`;
    /* درج الكاشير مفتوح */
    s += `<rect x="82" y="120" width="30" height="30" rx="1" fill="url(#rWood)"/>${R.grain(82, 120, 30, 30, 17)}
      <rect x="82" y="120" width="30" height="1.4" fill="#c79a52" opacity=".4"/>
      <rect x="80" y="134" width="34" height="7" fill="#0a0f1c"/>
      <path d="M80 141 h34" stroke="#2b3550" stroke-width=".9"/>
      <rect x="88" y="126" width="8" height="2" rx="1" fill="url(#rGold)"/>`;
    /* ماكينة الفكة */
    s += `<rect x="188" y="150" width="34" height="16" rx="1.5" fill="url(#rSteel2)"/>
      <rect x="188" y="150" width="34" height="1.2" fill="#aab6d6" opacity=".4"/>
      <rect x="192" y="153" width="26" height="7" fill="#0a0e1a"/><circle cx="199" cy="162" r="1.8" fill="url(#rGold)"/>`;
    /* كربون على الأرض */
    s += `<g transform="rotate(-8 128 192)"><rect x="129" y="193" width="22" height="15" fill="#000" opacity=".5"/>
      <rect x="128" y="192" width="22" height="14" fill="#1b2a4a"/>
      <path d="M131 197 h16 M131 201 h10" stroke="#5d7bb0" stroke-width=".7" opacity=".55"/></g>`;
    s += R.door(314, 92, 42, 78, false);
    s += R.dust(200, 100, 27);
    return { svg: R.S(s), marks: { book: [151, 137], cash: [255, 140], slip: [213, 137], drawer: [96, 143], shelf: [52, 92], till: [206, 156], door: [336, 130], floor: [140, 196] } };
  };

  /* ---------- ١٠) مكتب الاستقبال ---------- */
  A.post = () => {
    let s = R.wall(172) + R.floor(172) + R.lamp(258, 26, 180, 66);
    /* خانات البريد */
    s += `<rect x="12" y="34" width="78" height="132" fill="url(#rWood)"/>${R.grain(12, 34, 78, 132, 37)}
      <rect x="12" y="34" width="78" height="1.6" fill="#c79a52" opacity=".4"/>
      <rect x="16" y="38" width="70" height="124" fill="#101828"/>`;
    for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) {
      const x = 19 + c * 34, y = 41 + r * 40;
      s += `<rect x="${x}" y="${y}" width="30" height="34" rx="1" fill="#1b2440" stroke="#0a0e1a" stroke-width=".9"/>
        <rect x="${x + 2}" y="${y + 2}" width="26" height="13" fill="#0b1322"/>
        <rect x="${x + 2}" y="${y + 2}" width="26" height="1" fill="#3a4877" opacity=".4"/>
        <rect x="${x + 2}" y="${y + 23}" width="26" height="2" fill="#2b3550"/>
        <circle cx="${x + 15}" cy="${y + 19}" r="1.5" fill="url(#rGold)" opacity=".85"/>`;
    }
    s += `<rect x="12" y="34" width="3" height="132" fill="url(#rWoodL)"/><rect x="87" y="34" width="3" height="132" fill="url(#rWoodL)"/>
      <rect x="87" y="34" width="3" height="132" fill="#000" opacity=".35"/>`;
    /* باب الشقة */
    s += R.door(94, 96, 42, 74, false);
    /* ترابيزة */
    s += R.table(126, 150, 122, 1);
    /* مظروف */
    s += `<g transform="rotate(-4 142 134)"><rect x="143" y="136" width="40" height="19" fill="#000" opacity=".45"/>
      <rect x="142" y="134" width="40" height="19" fill="url(#rPaper)" stroke="#b7ae95" stroke-width=".7"/>
      <path d="M142 135 l20 9 l20 -9" stroke="#8a8574" stroke-width=".9" fill="none"/>
      <rect x="142" y="134" width="40" height="2.6" fill="#f6f2e4" opacity=".9"/></g>`;
    /* شريط لاصق */
    s += `<circle cx="208" cy="139" r="7.4" fill="url(#rSteel2)"/><circle cx="208" cy="139" r="7.4" fill="none" stroke="#aab6d6" stroke-width=".6" opacity=".5"/>
      <circle cx="208" cy="139" r="2.6" fill="#0a0e1a"/>
      <path d="M214 137 q9 -4 13 3" stroke="#9fc0dd" stroke-width="1.5" fill="none" opacity=".45"/>`;
    /* براد الشاي */
    s += R.wisp(266, 128);
    s += `<path d="M252 140 q0 -13 12 -13 q12 0 12 13 v10 q0 7 -12 7 q-12 0 -12 -7 z" fill="url(#rSteel2)"/>
      <path d="M254 140 q0 -11 10 -11 q10 0 10 11" fill="none" stroke="#aab6d6" stroke-width=".7" opacity=".4"/>
      <path d="M276 134 q9 4 0 13" stroke="#3a466c" stroke-width="2.2" fill="none"/>
      <rect x="258" y="125" width="12" height="3" rx="1.5" fill="#0a0e1a"/>`;
    /* صندوق البريد */
    s += `<rect x="298" y="116" width="38" height="38" rx="2" fill="url(#rSteel)"/>
      <rect x="298" y="116" width="38" height="1.4" fill="#aab6d6" opacity=".4"/>
      <rect x="302" y="122" width="30" height="3" fill="#0a0e1a"/>
      <rect x="302" y="130" width="30" height="16" fill="#0b1322"/>
      <circle cx="317" cy="138" r="1.8" fill="url(#rGold)"/>`;
    /* ختم الاستلام + ورق */
    s += `<rect x="238" y="146" width="13" height="13" rx="1" fill="url(#rWoodL)"/>
      <rect x="241" y="149" width="7" height="7" fill="#1b2440"/>
      <rect x="238" y="146" width="13" height="1" fill="#d0a45e" opacity=".5"/>`;
    s += R.papers(186, 156);
    s += R.dust(258, 110, 33);
    return { svg: R.S(s), marks: { env: [162, 142], glue: [211, 141], kettle: [264, 140], postbox: [315, 137], papers: [200, 160], door: [116, 130], shelf: [60, 110], stamp: [246, 152] } };
  };

  window.DET_ART_RICH_B = A;
})();
