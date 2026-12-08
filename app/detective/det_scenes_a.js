/* ================= خبير التحقيق — مشاهد ١–٥ (خامات كاملة) ================= */
(function () {
  const A = {};
  const R = window.DET_RICH;

  /* ---------- ١) غرفة الملابس ---------- */
  A.locker = () => {
    let s = R.wall(172) + R.floor(172) + R.lamp(170, 26, 182, 70);
    /* دولاب الخزائن الشمال */
    s += `<rect x="4" y="40" width="126" height="130" fill="#0d1224"/>`;
    for (let i = 0; i < 4; i++) {
      const x = 8 + i * 30;
      s += R.steel(x, 44, 27, 124, true);
      s += `<path d="M${x + 5} 50 h17 M${x + 5} 54 h17 M${x + 5} 58 h17" stroke="#0a0e1a" stroke-width="1.1" opacity=".7"/>`;
      s += `<rect x="${x + 20}" y="104" width="3" height="9" rx="1" fill="url(#rGold)"/>`;
      s += `<rect x="${x}" y="44" width="3" height="124" fill="#0a0e1a" opacity=".5"/>`;
    }
    s += `<rect x="4" y="36" width="126" height="5" fill="url(#rSteel2)"/>`;
    /* خزانة ٩ (اللي اتكسرت) على الحيطة */
    s += R.contact(70, 170, 30, .5);
    /* علاقة الجاكيت */
    s += `<path d="M192 44 v10" stroke="#5d6b8f" stroke-width="1.6"/><path d="M188 54 h8 l-2 4 h-4 z" fill="url(#rSteel)"/>`;
    s += `<path d="M192 58 l-13 14 q-3 12 4 22 l22 0 q7 -10 4 -22 z" fill="url(#rFab)" stroke="#0a0e1a" stroke-width=".8"/>
      <path d="M192 58 l-6 6 M192 58 l6 6" stroke="#0a0e1a" stroke-width=".8"/>
      <path d="M186 78 q6 4 12 0" stroke="#4a5c8c" stroke-width=".7" fill="none" opacity=".5"/>
      <rect x="198" y="80" width="9" height="7" rx="1" fill="#cfc7ae" opacity=".9" transform="rotate(-8 198 80)"/>`;
    /* لوحة التكتيك */
    s += `<rect x="278" y="52" width="46" height="40" fill="url(#rWoodL)"/><rect x="281" y="55" width="40" height="34" fill="#1b2a3f"/>
      <path d="M281 72 h40 M301 55 v34" stroke="#4a6a86" stroke-width=".8" opacity=".7"/>
      <circle cx="291" cy="64" r="2" fill="#e06060" opacity=".7"/><circle cx="312" cy="78" r="2" fill="#96dc96" opacity=".7"/>
      <rect x="278" y="52" width="46" height="40" fill="none" stroke="#0a0e1a" stroke-width="1"/>`;
    /* ترابيزة + كوبايات + علبة مفاتيح */
    s += R.table(146, 150, 116, 1);
    s += `<path d="M204 138 h8 v9 h-8 z" fill="url(#rSteel2)" opacity=".95"/><ellipse cx="208" cy="138" rx="4" ry="1.6" fill="#c9c2ae"/>`;
    s += `<ellipse cx="220" cy="144" rx="4.4" ry="1.6" fill="#c9c2ae"/><path d="M216 144 q4 5 8 0" fill="#8a8574" opacity=".6"/>`;
    s += `<ellipse cx="236" cy="145" rx="4.4" ry="1.6" fill="#c9c2ae"/>`;
    s += `<rect x="248" y="138" width="18" height="11" rx="1.5" fill="url(#rWoodL)"/><path d="M248 143 h18" stroke="#3f2a15" stroke-width=".8"/>
      <circle cx="253" cy="147" r="1.2" fill="url(#rGold)"/><circle cx="261" cy="147" r="1.2" fill="url(#rGold)"/>`;
    /* رف صغير + دفتر الأمن */
    s += `<rect x="228" y="112" width="56" height="3" fill="url(#rWoodL)"/><rect x="230" y="115" width="4" height="12" fill="#1a1208"/>`;
    s += `<rect x="244" y="104" width="22" height="8" rx="1" fill="#1b2440" stroke="#7d5f16" stroke-width=".6"/>
      <rect x="246" y="106" width="18" height="1.2" fill="#cfc7ae" opacity=".6"/>`;
    /* أثر الطين الأحمر */
    s += `<g opacity=".85"><ellipse cx="196" cy="184" rx="13" ry="4" fill="#6b2f1c" opacity=".55"/>
      <ellipse cx="180" cy="180" rx="8" ry="3" fill="#6b2f1c" opacity=".45"/><ellipse cx="212" cy="188" rx="7" ry="2.6" fill="#6b2f1c" opacity=".4"/>
      <path d="M232 176 q-20 4 -34 6" stroke="#5a2415" stroke-width="1.6" opacity=".45" fill="none"/></g>`;
    /* سيجارة */
    s += `<rect x="144" y="183" width="13" height="2.4" rx="1" fill="#e6e0cd" transform="rotate(-6 144 183)"/>
      <rect x="155" y="182" width="3" height="2.4" fill="#c07a2a" transform="rotate(-6 155 182)"/>
      <ellipse cx="150" cy="186" rx="5" ry="1.2" fill="#2a2a2a" opacity=".35"/>`;
    /* شنطة العدّة */
    s += R.contact(58, 232, 26, .5);
    s += `<rect x="30" y="204" width="52" height="24" rx="2" fill="url(#rWood)"/>${R.grain(30, 204, 52, 24, 41)}
      <path d="M30 210 h52" stroke="#0a0e1a" stroke-width="1.2"/><path d="M46 204 q6 -7 12 0" stroke="#3c4560" stroke-width="1.6" fill="none"/>
      <rect x="38" y="199" width="4" height="10" rx="1" fill="url(#rSteel2)" transform="rotate(-12 38 199)"/>`;
    s += R.dust(170, 110, 5);
    return { svg: R.S(s), marks: { lock: [70, 100], keys: [256, 144], cups: [210, 143], board: [301, 72], jacket: [192, 62], log: [253, 114], mud: [196, 184], cig: [150, 185], screw: [44, 214] } };
  };

  /* ---------- ٢) الورشة بالليل ---------- */
  A.workshop = () => {
    let s = R.wall(172) + R.floor(172) + R.lamp(120, 24, 178, 64);
    /* حيطة العدة (بِج بورد) */
    s += `<rect x="14" y="32" width="100" height="66" fill="#101828" stroke="#0a0e1a" stroke-width="1.2"/>
      <rect x="14" y="32" width="100" height="1.2" fill="#2b3550" opacity=".5"/>`;
    for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++)
      s += `<circle cx="${20 + i * 22}" cy="${40 + j * 22}" r=".9" fill="#2b3550" opacity=".55"/>`;
    s += `<path d="M26 60 l10 -12" stroke="#8a6a3a" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M32 42 q6 -4 10 1 l-3 5 q-5 -4 -9 -1 z" fill="url(#rSteel2)" stroke="#0a0e1a" stroke-width=".6"/>`;
    s += `<path d="M52 40 q7 2 6 9 q-1 6 -8 6 q-6 0 -7 -6 q-1 -7 6 -9 z" fill="none" stroke="#9aa8cc" stroke-width="2"/>
      <path d="M52 46 v16" stroke="#9aa8cc" stroke-width="2.4"/>`;
    s += `<path d="M74 38 v10" stroke="#8a6a3a" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M74 48 v9" stroke="#c3cee6" stroke-width="1.8"/><circle cx="74" cy="37" r="1.8" fill="#3a466c"/>`;
    s += `<path d="M92 38 l6 12 M100 38 l-6 12" stroke="#8f9dc4" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M93 50 l-2 12 M99 50 l2 12" stroke="#5d6b8f" stroke-width="2.4" stroke-linecap="round"/>`;
    s += `<path d="M20 78 h34 l-4 6 h-30 z" fill="url(#rSteel2)" opacity=".9"/>
      <path d="M22 84 l3 3 l3 -3 l3 3 l3 -3 l3 3 l3 -3 l3 3 l3 -3 l3 3" stroke="#c3cee6" stroke-width=".9" fill="none"/>`;
    s += `<circle cx="76" cy="80" r="7" fill="url(#rGold)" opacity=".8"/><circle cx="76" cy="80" r="3" fill="#0a0e1a"/>
      <path d="M82 84 q8 4 4 10" stroke="#d4af37" stroke-width="1.2" fill="none"/>`;
    /* تيشيرت على علاقة */
    s += `<path d="M196 44 v10" stroke="#5d6b8f" stroke-width="1.5"/>
      <path d="M192 54 h8 l-2 4 h-4 z" fill="url(#rSteel)"/>
      <path d="M196 58 l-13 6 l-4 8 l6 4 l4 -5 v22 h14 v-22 l4 5 l6 -4 l-4 -8 z" fill="url(#rFab)" stroke="#0a0e1a" stroke-width=".9"/>
      <path d="M190 58 q6 4 12 0" stroke="#0a0e1a" stroke-width="1" fill="none"/>
      <path d="M186 76 q10 5 20 0" stroke="#4a5c8c" stroke-width=".7" fill="none" opacity=".45"/>
      <path d="M199 58 v34" stroke="#0a0e1a" stroke-width=".6" opacity=".35"/>`;
    /* الباب الخلفي مفتوح */
    s += `<rect x="302" y="90" width="52" height="84" fill="#04060d"/>
      <rect x="302" y="90" width="52" height="84" fill="url(#rW)" opacity=".25"/>
      <path d="M302 90 h52 M302 90 v84 M354 90 v84" stroke="url(#rWoodL)" stroke-width="3.4"/>
      <path d="M302 90 h52" stroke="#d0a45e" stroke-width="1" opacity=".45"/>
      <path d="M306 92 l24 5 v66 l-24 5 z" fill="url(#rWood)" stroke="#0a0e1a" stroke-width=".9"/>
      <path d="M310 100 h14 v20 h-14 z" fill="#000" opacity=".22"/>
      <path d="M310 126 h14 v24 h-14 z" fill="#000" opacity=".22"/>
      <path d="M328 96 v70" stroke="#f0c75e" stroke-width=".8" opacity=".22"/>
      <ellipse cx="330" cy="176" rx="26" ry="5" fill="#ffd88a" opacity=".10"/>`;
    /* ترابيزة العمل + دفتر */
    s += R.table(196, 146, 90, 1);
    s += `<rect x="228" y="136" width="20" height="9" rx="1" fill="#1b2440" stroke="#7d5f16" stroke-width=".6"/>
      <rect x="230" y="138" width="16" height="1.1" fill="#cfc7ae" opacity=".55"/>
      <rect x="230" y="141" width="12" height="1" fill="#cfc7ae" opacity=".4"/>`;
    s += `<rect x="206" y="140" width="10" height="6" rx="1" fill="url(#rSteel2)" opacity=".9"/>`;
    /* مكان الموتوسيكل: بقعة زيت وأثر عجل */
    s += `<ellipse cx="288" cy="206" rx="24" ry="7" fill="#0a1220" opacity=".7"/>
      <ellipse cx="288" cy="206" rx="11" ry="3.4" fill="#121a2c" opacity=".9"/>
      <path d="M262 212 q14 -6 30 -4" stroke="#2a3550" stroke-width="2.4" fill="none" opacity=".7"/>`;
    /* سلسلة مقطوعة */
    s += `<g stroke="url(#rSteel2)" stroke-width="2" fill="none" opacity=".95">
      <ellipse cx="138" cy="196" rx="5" ry="2.6" transform="rotate(-20 138 196)"/><ellipse cx="147" cy="199" rx="5" ry="2.6" transform="rotate(15 147 199)"/>
      <ellipse cx="157" cy="196" rx="5" ry="2.6" transform="rotate(-10 157 196)"/></g>
      <path d="M150 197 l4 -3" stroke="#8f9dc4" stroke-width="1"/>`;
    /* جوانتي */
    s += `<path d="M252 194 q6 -6 12 -2 l2 5 q-3 3 -7 3 q-5 0 -7 -6 z" fill="#4a3a26" stroke="#0a0e1a" stroke-width=".7"/>
      <path d="M255 192 q4 3 8 1" stroke="#2a1d10" stroke-width="1" fill="none"/>`;
    /* ساعة الحيطة */
    s += `<circle cx="150" cy="66" r="13" fill="url(#rSteel2)" stroke="#0a0e1a" stroke-width="1.2"/>
      <circle cx="150" cy="66" r="10.6" fill="#0f1526"/>
      <path d="M150 58 v8 l6 4" stroke="#c3cee6" stroke-width="1.4" fill="none" stroke-linecap="round"/>
      <circle cx="150" cy="66" r="1.4" fill="url(#rGold)"/>`;
    /* عجلة مستندة على الحيطة */
    s += R.contact(72, 172, 24, .5);
    s += `<circle cx="72" cy="150" r="23" fill="#0a0f1c" stroke="#1e2740" stroke-width="6"/>
      <circle cx="72" cy="150" r="13" fill="none" stroke="#2b3550" stroke-width="1.4"/>
      <circle cx="72" cy="150" r="7" fill="url(#rSteel2)"/>
      <path d="M60 136 q12 -6 24 0" stroke="#4a5878" stroke-width="1.2" fill="none" opacity=".5"/>`;
    /* سطل */
    s += R.contact(120, 196, 12, .45);
    s += `<path d="M110 176 h20 l-3 20 h-14 z" fill="url(#rSteel2)" stroke="#0a0e1a" stroke-width=".8"/>
      <ellipse cx="120" cy="176" rx="10" ry="3" fill="#0f1526" stroke="#55638a" stroke-width=".7"/>
      <path d="M110 176 q10 -12 20 0" stroke="#3a466c" stroke-width="1.2" fill="none"/>`;
    s += R.dust(120, 100, 9);
    return { svg: R.S(s), marks: { chain: [145, 197], door: [322, 104], empty: [288, 205], glove: [258, 196], shirt: [196, 62], book: [237, 142] } };
  };

  /* ---------- ٣) غرفة المدرسين ---------- */
  A.school = () => {
    let s = R.wall(168) + R.floor(168) + R.lamp(150, 22, 176, 66);
    /* شباك شمال */
    s += R.win(34, 46, 58, 48, true);
    s += `<path d="M34 46 h58 v48 h-58 z" fill="none" stroke="#0a0e1a" stroke-width="1.4"/>`;
    /* رف كتب يمين */
    s += R.books(272, 40, 82, 104, 3, 12);
    /* رف كتب شمال تحت الشباك */
    s += R.books(8, 108, 60, 46, 2, 5);
    /* لوحة المفاتيح */
    s += `<rect x="296" y="56" width="34" height="32" fill="url(#rWoodL)"/><rect x="299" y="59" width="28" height="26" fill="#182036"/>
      <path d="M303 66 h20 M303 72 h14" stroke="#cfc7ae" stroke-width=".9" opacity=".5"/>
      <circle cx="304" cy="80" r="1.6" fill="url(#rGold)"/><circle cx="312" cy="80" r="1.6" fill="url(#rGold)"/>`;
    /* مكتب المدرسين */
    s += R.table(104, 150, 132, 1);
    s += `<rect x="120" y="140" width="60" height="10" rx="1" fill="url(#rWoodL)"/>${R.grain(120, 140, 60, 10, 77)}
      <rect x="120" y="150" width="60" height="2" fill="#000" opacity=".5"/>
      <path d="M152 140 v10" stroke="#0a0e1a" stroke-width="1.2"/><circle cx="150" cy="145" r="1.4" fill="url(#rGold)"/>`;
    /* ماكينة التصوير */
    s += R.contact(250, 168, 26, .5);
    s += `<rect x="226" y="118" width="44" height="34" rx="2" fill="url(#rSteel2)"/>
      <rect x="230" y="112" width="36" height="8" rx="1" fill="#2b3550" stroke="#0a0e1a" stroke-width=".7"/>
      <rect x="232" y="132" width="32" height="3" fill="#0f1526"/><circle cx="236" cy="144" r="2" fill="#96dc96" opacity=".55"/>
      <rect x="226" y="118" width="44" height="1.4" fill="#8f9dc4" opacity=".35"/>`;
    /* كوباية شاي شمال */
    s += `<rect x="42" y="158" width="24" height="3" fill="url(#rWoodL)"/><rect x="44" y="161" width="3" height="10" fill="#1a1208"/>`;
    s += `<ellipse cx="54" cy="158" rx="4.6" ry="1.8" fill="#c9c2ae"/><path d="M49.4 158 q4.6 6 9.2 0" fill="#b7ae95"/>
      <path d="M58 154 q6 1 0 3" stroke="#c9c2ae" stroke-width="1" fill="none"/>
      <path d="M54 152 q-3 -4 0 -7" stroke="#e6e0cd" stroke-width=".8" fill="none" opacity=".4"/>`;
    /* موبايل */
    s += `<rect x="108" y="158" width="14" height="9" rx="1.4" fill="#0d1224" stroke="#3c4560" stroke-width=".7"/>
      <rect x="110" y="160" width="10" height="5" fill="#1b3a5c" opacity=".9"/>`;
    s += R.papers(160, 156);
    s += R.dust(150, 90, 3);
    return { svg: R.S(s), marks: { drawer: [160, 134], copier: [235, 145], window: [63, 70], cup: [54, 170], keyboard: [314, 72], phone: [116, 170] } };
  };

  /* ---------- ٤) غرفة الجمعية ---------- */
  A.shop = () => {
    let s = R.wall(170) + R.floor(170) + R.lamp(178, 26, 180, 74);
    s += R.books(6, 40, 72, 116, 4, 7);
    s += R.books(244, 40, 52, 96, 3, 6);
    /* حوض الحمام + صابون */
    s += `<rect x="76" y="132" width="42" height="6" fill="url(#rSteel2)"/><path d="M84 138 v10 M110 138 v10" stroke="#3a466c" stroke-width="2.4"/>
      <ellipse cx="96" cy="134" rx="10" ry="3" fill="#0f1526" stroke="#5d6b8f" stroke-width=".7"/>
      <rect x="88" y="128" width="14" height="7" rx="2" fill="#e6e0cd"/><rect x="88" y="128" width="14" height="2" fill="#fff" opacity=".5"/>`;
    /* مكتب + صندوق + درج */
    s += R.table(136, 150, 100, 1);
    s += `<rect x="112" y="126" width="26" height="24" rx="1" fill="url(#rWood)"/>${R.grain(112, 126, 26, 24, 31)}
      <path d="M112 138 h26" stroke="#0a0e1a" stroke-width="1.2"/><circle cx="124" cy="140" r="1.2" fill="url(#rGold)"/>`;
    s += R.steel(152, 126, 52, 26, true);
    s += `<rect x="152" y="132" width="52" height="1.2" fill="#0a0e1a" opacity=".6"/>
      <rect x="196" y="138" width="5" height="7" rx="1" fill="url(#rGold)"/><circle cx="198.5" cy="141" r="1" fill="#0a0e1a"/>`;
    /* علاقة مفاتيح */
    s += `<rect x="56" y="150" width="24" height="18" fill="url(#rWoodL)"/><rect x="58" y="152" width="20" height="14" fill="#182036"/>
      <path d="M62 158 q4 -6 8 0" stroke="url(#rGold)" stroke-width="1.2" fill="none"/><path d="M74 156 q4 -6 8 0" stroke="url(#rGold)" stroke-width="1.2" fill="none"/>`;
    /* دفتر الجمعية على طرف المكتب */
    s += `<rect x="238" y="142" width="22" height="10" rx="1" fill="#1b2440" stroke="#7d5f16" stroke-width=".6" transform="rotate(-4 238 142)"/>
      <rect x="240" y="144" width="18" height="1.2" fill="#cfc7ae" opacity=".55" transform="rotate(-4 238 142)"/>`;
    /* كيس زبالة */
    s += R.contact(44, 162, 16, .5);
    s += `<path d="M30 144 q14 -6 26 2 l-3 14 q-10 4 -20 0 z" fill="#2a3350" opacity=".95"/>
      <path d="M34 150 q10 4 18 0" stroke="#4a5c8c" stroke-width=".7" fill="none" opacity=".5"/>
      <rect x="36" y="146" width="10" height="7" fill="url(#rPaper)" transform="rotate(12 36 146)"/>`;
    /* الباب الخلفي مفتوح */
    s += `<rect x="300" y="94" width="52" height="76" fill="#04060d"/>
      <path d="M300 94 l24 5 v66 l-24 5 z" fill="url(#rWood)" stroke="#0a0e1a" stroke-width=".8"/>
      <path d="M318 100 v64" stroke="#f0c75e" stroke-width=".7" opacity=".18"/>`;
    s += R.dust(178, 110, 11);
    return { svg: R.S(s), marks: { safe: [178, 138], drawer: [125, 139], soap: [96, 141], key: [66, 158], ledger: [246, 152], backdoor: [318, 130], trash: [40, 150], lock2: [200, 132] } };
  };

  /* ---------- ٥) مخزن محل الأدوات ---------- */
  A.store = () => {
    let s = R.wall(172) + R.floor(172) + R.lamp(196, 24, 180, 60);
    /* كراتين شمال */
    s += R.contact(24, 152, 26, .5);
    s += R.crate(4, 120, 30) + R.crate(8, 90, 26) + R.crate(6, 148, 26);
    /* رف + دفتر الجرد */
    s += `<rect x="146" y="30" width="100" height="3" fill="url(#rWoodL)"/><rect x="146" y="88" width="100" height="3" fill="url(#rWoodL)"/>
      <rect x="146" y="30" width="100" height="1" fill="#d0a45e" opacity=".4"/>
      <rect x="148" y="33" width="4" height="55" fill="#1a1208"/><rect x="240" y="33" width="4" height="55" fill="#1a1208"/>
      <path d="M152 91 l6 10 M240 91 l-6 10" stroke="#3a466c" stroke-width="2"/>
      <rect x="146" y="86" width="100" height="2" fill="#000" opacity=".4"/>`;
    s += `<rect x="156" y="40" width="22" height="26" fill="url(#rWood)"/>${R.grain(156, 40, 22, 26, 13)}
      <rect x="184" y="46" width="26" height="20" fill="url(#rWood)"/>`;
    s += `<rect x="182" y="52" width="24" height="9" rx="1" fill="#1b2440" stroke="#7d5f16" stroke-width=".6"/>
      <rect x="184" y="54" width="20" height="1.1" fill="#cfc7ae" opacity=".5"/>`;
    /* سلك الكهرباء على الحيطة */
    s += `<path d="M124 30 v112" stroke="#2b3550" stroke-width="3.4"/>
      <path d="M124 30 v112" stroke="#55638a" stroke-width="1" opacity=".5"/>
      <rect x="120" y="46" width="9" height="4" rx="1" fill="#3a466c"/><rect x="120" y="86" width="9" height="4" rx="1" fill="#3a466c"/>
      <rect x="120" y="126" width="9" height="4" rx="1" fill="#3a466c"/>
      <rect x="117" y="70" width="15" height="10" rx="1" fill="#1b2440" stroke="#0a0e1a" stroke-width=".7"/>
      <circle cx="124" cy="75" r="1.6" fill="#96dc96" opacity=".5"/>`;
    /* شباك */
    s += R.win(292, 26, 40, 34, false);
    /* ترابيزة + علبة كبريت */
    s += R.table(92, 156, 74);
    s += `<rect x="104" y="148" width="16" height="8" rx="1" fill="#b8543a"/><rect x="104" y="148" width="16" height="2" fill="#e0a06a" opacity=".8"/>
      <path d="M122 154 l7 2" stroke="#e6e0cd" stroke-width="1.4"/>`;
    /* بقعة تنر على الأرض */
    s += `<ellipse cx="196" cy="196" rx="30" ry="9" fill="#121a24" opacity=".9"/>
      <ellipse cx="196" cy="196" rx="18" ry="5" fill="#1d2a30" opacity=".9"/>
      <ellipse cx="188" cy="193" rx="7" ry="2" fill="#3a4f56" opacity=".35"/>
      <path d="M180 190 q18 -4 34 2" stroke="#4a6a72" stroke-width=".8" fill="none" opacity=".35"/>`;
    /* عبوة التنر */
    s += `<rect x="238" y="192" width="18" height="24" rx="2" fill="url(#rSteel2)"/>
      <rect x="242" y="188" width="10" height="5" rx="1" fill="#3a466c"/>
      <rect x="240" y="198" width="14" height="8" fill="#e6e0cd" opacity=".85"/>
      <path d="M242 201 h10 M242 204 h7" stroke="#3a2f22" stroke-width=".7"/>`;
    /* الباب الجانبي مفتوح */
    s += `<rect x="42" y="86" width="46" height="86" fill="#04060d"/>
      <rect x="42" y="86" width="46" height="86" fill="url(#rW)" opacity=".18"/>
      <path d="M42 86 h46 M42 86 v86 M88 86 v86" stroke="url(#rWoodL)" stroke-width="3.2"/>
      <path d="M42 86 h46" stroke="#d0a45e" stroke-width="1" opacity=".45"/>
      <path d="M88 90 l-24 5 v70 l24 6 z" fill="url(#rWood)" stroke="#0a0e1a" stroke-width=".9"/>
      <path d="M74 102 h10 v18 h-10 z" fill="#000" opacity=".22"/>
      <path d="M74 128 h10 v20 h-10 z" fill="#000" opacity=".22"/>
      <path d="M66 96 v66" stroke="#f0c75e" stroke-width=".7" opacity=".2"/>
      <ellipse cx="66" cy="174" rx="24" ry="4.6" fill="#ffd88a" opacity=".09"/>`;
    s += R.dust(196, 110, 7);
    return { svg: R.S(s), marks: { wire: [124, 66], oil: [196, 196], match: [110, 148], crate1: [34, 96], can: [246, 206], window: [312, 44], shelf: [196, 60], door: [64, 128] } };
  };

  window.DET_ART_RICH_A = A;
})();
