/* ================= خبير التحقيق — البيانات والرسومات ================= */
(function () {
  const A = {};

  /* ---------- مشهد ١: غرفة الملابس ---------- */
  A.locker = () => `
<svg viewBox="0 0 360 250" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="dWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#17214b"/><stop offset="1" stop-color="#0c1226"/></linearGradient>
    <radialGradient id="dLamp" cx=".5" cy=".05" r=".75"><stop offset="0" stop-color="#f0c75e" stop-opacity=".26"/><stop offset="1" stop-color="#f0c75e" stop-opacity="0"/></radialGradient>
    <linearGradient id="dLk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a3663"/><stop offset="1" stop-color="#182144"/></linearGradient>
    <linearGradient id="dFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a2138"/><stop offset="1" stop-color="#10152a"/></linearGradient>
  </defs>
  <rect width="360" height="250" fill="#0b1122"/>
  <rect width="360" height="172" fill="url(#dWall)"/>
  <rect width="360" height="172" fill="url(#dLamp)"/>
  <path d="M0 200 H360 M0 226 H360" stroke="#1e2848" stroke-width="1"/>
  <rect y="170" width="360" height="80" fill="url(#dFloor)"/>
  <path d="M0 170 H360" stroke="#b8932c" stroke-width="1.4" opacity=".5"/>

  <!-- لمبة -->
  <path d="M170 0 v16" stroke="#8a8fa8" stroke-width="1.2"/>
  <path d="M162 16 h16 l-3 7 h-10 z" fill="#33406f" stroke="#8a6a1c" stroke-width="1"/>
  <ellipse cx="170" cy="26" rx="7" ry="3" fill="#ffe9a8" opacity=".95"/>
  <ellipse cx="170" cy="26" rx="16" ry="7" fill="#ffe9a8" opacity=".13"/>

  <!-- الخزائن -->
  <g>
    <rect x="8" y="44" width="25" height="126" rx="2" fill="url(#dLk)" stroke="#b8932c" stroke-width="1.1"/>
    <rect x="33" y="44" width="25" height="126" rx="2" fill="url(#dLk)" stroke="#b8932c" stroke-width="1.1"/>
    <rect x="58" y="44" width="25" height="126" rx="2" fill="#39477a" stroke="#f0c75e" stroke-width="2.2"/>
    <rect x="83" y="44" width="25" height="126" rx="2" fill="url(#dLk)" stroke="#b8932c" stroke-width="1.1"/>
    <rect x="108" y="44" width="25" height="126" rx="2" fill="url(#dLk)" stroke="#b8932c" stroke-width="1.1"/>
    <!-- فتحات تهوية -->
    <g stroke="#0d1329" stroke-width="1.4" opacity=".9">
      <path d="M15 54 h11 M15 58 h11 M40 54 h11 M40 58 h11 M90 54 h11 M90 58 h11 M115 54 h11 M115 58 h11"/>
      <path d="M65 52 h11 M65 56 h11"/>
    </g>
    <!-- يدات -->
    <g fill="#f0c75e"><rect x="27" y="100" width="2.4" height="9" rx="1"/><rect x="52" y="100" width="2.4" height="9" rx="1"/>
      <rect x="77" y="100" width="2.4" height="9" rx="1"/><rect x="102" y="100" width="2.4" height="9" rx="1"/><rect x="127" y="100" width="2.4" height="9" rx="1"/></g>
    <!-- الخزانة ٩ مفتوحة والكالون متكسر -->
    <path d="M58 44 l-7 9 v-9 z" fill="#0b1122"/>
    <path d="M70 100 l7 6" stroke="#f0c75e" stroke-width="2"/>
    <path d="M77 106 l5 4" stroke="#e06060" stroke-width="2.4"/>
    <circle cx="84" cy="112" r="2" fill="#e06060"/>
    <text x="70" y="163" font-size="10" fill="#f0c75e" text-anchor="middle" font-family="Changa">٩</text>
    <text x="20" y="163" font-size="8" fill="#7b83a0" text-anchor="middle" font-family="Changa">٧</text>
    <text x="45" y="163" font-size="8" fill="#7b83a0" text-anchor="middle" font-family="Changa">٨</text>
    <text x="95" y="163" font-size="8" fill="#7b83a0" text-anchor="middle" font-family="Changa">١٠</text>
    <text x="120" y="163" font-size="8" fill="#7b83a0" text-anchor="middle" font-family="Changa">١١</text>
  </g>

  <!-- دكة -->
  <g>
    <rect x="26" y="176" width="126" height="5" rx="1.5" fill="#3d3225" stroke="#8a6a1c" stroke-width=".9"/>
    <rect x="26" y="184" width="126" height="4" rx="1.5" fill="#2e2519" stroke="#8a6a1c" stroke-width=".8"/>
    <rect x="34" y="188" width="4" height="12" fill="#241d13"/><rect x="140" y="188" width="4" height="12" fill="#241d13"/>
  </g>

  <!-- باب الحمام -->
  <g>
    <rect x="140" y="52" width="42" height="118" rx="2" fill="#080d1c" stroke="#b8932c" stroke-width="1.4"/>
    <rect x="147" y="60" width="28" height="11" rx="2" fill="#1b2447" stroke="#8a6a1c" stroke-width="1"/>
    <text x="161" y="68.5" font-size="7" fill="#f0c75e" text-anchor="middle" font-family="Changa">حمام</text>
    <circle cx="176" cy="112" r="1.8" fill="#f0c75e"/>
  </g>

  <!-- ترابيزة + شاي + علبة مفاتيح -->
  <g>
    <rect x="196" y="150" width="76" height="6" rx="1.5" fill="#3d3225" stroke="#8a6a1c" stroke-width=".9"/>
    <rect x="202" y="156" width="4" height="15" fill="#241d13"/><rect x="262" y="156" width="4" height="15" fill="#241d13"/>
    <path d="M200 140 h11 v8 h-11 z" fill="#f4e9c8" stroke="#8a6a1c" stroke-width=".9"/>
    <path d="M211 142 q4 2 0 4" fill="none" stroke="#8a6a1c" stroke-width=".9"/>
    <path d="M220 141 h11 v7 h-11 z" fill="#efe2c4" stroke="#8a6a1c" stroke-width=".9"/>
    <path d="M231 143 q4 2 0 3" fill="none" stroke="#8a6a1c" stroke-width=".9"/>
    <path d="M224 138 q3 -4 0 -7" fill="none" stroke="#e8e2d0" stroke-width="1.3" opacity=".65"/>
    <rect x="246" y="138" width="19" height="12" rx="2" fill="#3a2f18" stroke="#f0c75e" stroke-width="1.2"/>
    <path d="M249 138 v-3 M253 138 v-3 M257 138 v-3" stroke="#f0c75e" stroke-width="1"/>
  </g>

  <!-- لوحة التكتيك -->
  <g>
    <rect x="272" y="38" width="58" height="68" rx="3" fill="#0f2a20" stroke="#b8932c" stroke-width="2"/>
    <path d="M301 38 v68 M272 72 h58" stroke="#4f8a63" stroke-width=".8" opacity=".85"/>
    <circle cx="301" cy="72" r="9" fill="none" stroke="#4f8a63" stroke-width=".8"/>
    <g fill="#e8e8ee" opacity=".85"><circle cx="285" cy="54" r="2.3"/><circle cx="292" cy="88" r="2.3"/><circle cx="316" cy="58" r="2.3"/><circle cx="310" cy="92" r="2.3"/><circle cx="301" cy="48" r="2.3"/></g>
    <g fill="#e06060" opacity=".85"><circle cx="318" cy="88" r="2.3"/><circle cx="288" cy="68" r="2.3"/></g>
    <path d="M272 112 h58" stroke="#b8932c" stroke-width="2.4" opacity=".45"/>
    <path d="M276 36 q26 -6 52 0" fill="none" stroke="#6b5a2a" stroke-width=".8" opacity=".7"/>
  </g>

  <!-- جاكيت على علاقة -->
  <g>
    <path d="M192 30 v10" stroke="#8a8fa8" stroke-width="1.8"/>
    <path d="M192 40 l-4 3 h8 z" fill="#8a8fa8"/>
    <path d="M178 48 q14 -8 28 0 l5 10 -6 4 1 34 q-14 5 -28 0 l1 -34 -6 -4 z" fill="#243055" stroke="#b8932c" stroke-width="1.2"/>
    <path d="M192 46 v50" stroke="#3c4a76" stroke-width="1"/>
    <path d="M178 48 l-3 22 5 2 3 -20 z" fill="#1e2947" stroke="#b8932c" stroke-width=".9"/>
    <path d="M206 48 l3 22 -5 2 -3 -20 z" fill="#1e2947" stroke="#b8932c" stroke-width=".9"/>
    <path d="M195 72 h9 v8 h-9 z" fill="#f4e9c8" stroke="#8a6a1c" stroke-width=".8" transform="rotate(-4 199 76)"/>
  </g>

  <!-- دفتر الأمن -->
  <g>
    <rect x="240" y="98" width="27" height="34" rx="2" fill="#f4e9c8" stroke="#8a6a1c" stroke-width="1.3"/>
    <path d="M245 106 h17 M245 112 h17 M245 118 h12 M245 124 h14" stroke="#26336e" stroke-width="1.1"/>
    <rect x="249" y="94" width="8" height="5" rx="1" fill="#8a8fa8"/>
  </g>

  <!-- باب النجيلة -->
  <g>
    <rect x="336" y="52" width="24" height="118" fill="#070c1a" stroke="#b8932c" stroke-width="1.3"/>
    <path d="M336 52 l24 11 v107 l-24 -11 z" fill="#0d1830"/>
    <path d="M340 58 l17 8 v58 l-17 -8 z" fill="#1d3a2a" opacity=".65"/>
    <path d="M340 128 l17 8 v18 l-17 -8 z" fill="#16233d" opacity=".8"/>
  </g>

  <!-- آثار طين من الباب لحد الخزائن -->
  <g fill="#8a5a34" opacity=".62">
    <ellipse cx="332" cy="178" rx="7" ry="4.4" transform="rotate(-6 332 178)"/>
    <ellipse cx="318" cy="184" rx="6.4" ry="4"/>
    <ellipse cx="300" cy="180" rx="6.6" ry="4.1"/>
    <ellipse cx="284" cy="186" rx="6" ry="3.8"/>
    <ellipse cx="266" cy="181" rx="6.6" ry="4.1"/>
    <ellipse cx="250" cy="187" rx="6" ry="3.8"/>
    <ellipse cx="232" cy="182" rx="6.6" ry="4.1"/>
    <ellipse cx="214" cy="188" rx="6" ry="3.8"/>
    <ellipse cx="196" cy="183" rx="6.6" ry="4.1"/>
    <ellipse cx="178" cy="188" rx="6" ry="3.8"/>
    <ellipse cx="160" cy="183" rx="6.6" ry="4.1"/>
    <ellipse cx="142" cy="188" rx="6" ry="3.8"/>
    <ellipse cx="124" cy="183" rx="6.6" ry="4.1"/>
    <ellipse cx="106" cy="188" rx="6" ry="3.8"/>
    <ellipse cx="92" cy="184" rx="7" ry="4.4"/>
  </g>
  <g fill="#b07a4a" opacity=".35">
    <ellipse cx="331" cy="177" rx="4" ry="2.4"/><ellipse cx="283" cy="185" rx="3.6" ry="2.2"/><ellipse cx="231" cy="181" rx="3.8" ry="2.3"/><ellipse cx="177" cy="187" rx="3.6" ry="2.2"/><ellipse cx="123" cy="182" rx="3.8" ry="2.3"/>
  </g>

  <!-- سيجارة -->
  <g>
    <path d="M145 185 h10" stroke="#efe9d8" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M155 185 h3.5" stroke="#c9a227" stroke-width="3.4" stroke-linecap="round"/>
    <path d="M159 184 q3 -4 1 -7" fill="none" stroke="#c8c8d0" stroke-width="1.1" opacity=".5"/>
  </g>

  <!-- شنطة العدّة -->
  <g>
    <path d="M20 200 q28 -7 54 0 l-4 28 q-24 5 -46 0 z" fill="#2b3550" stroke="#b8932c" stroke-width="1.5"/>
    <path d="M20 206 q28 -5 54 0" stroke="#b8932c" stroke-width=".9" opacity=".7"/>
    <path d="M40 197 q11 -9 20 0" fill="none" stroke="#b8932c" stroke-width="2"/>
    <rect x="38" y="212" width="20" height="9" rx="2" fill="#1b2447" stroke="#8a6a1c" stroke-width=".8"/>
    <path d="M52 207 l11 -13" stroke="#b9bec9" stroke-width="3" stroke-linecap="round"/>
    <path d="M63 194 l7 -8" stroke="#e6e8ee" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M20 218 h54" stroke="#0f1526" stroke-width="1"/>
  </g>
</svg>`;

  /* ---------- مشهد ٢: الورشة بالليل ---------- */
  A.workshop = () => `
<svg viewBox="0 0 360 250" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="wNight" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a1226"/><stop offset="1" stop-color="#121b36"/></linearGradient>
    <radialGradient id="wLamp" cx=".5" cy=".08" r=".8"><stop offset="0" stop-color="#ffd98a" stop-opacity=".26"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient>
    <linearGradient id="wShut" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1b2440"/><stop offset="1" stop-color="#151d34"/></linearGradient>
  </defs>
  <rect width="360" height="250" fill="url(#wNight)"/>
  <rect width="360" height="250" fill="url(#wLamp)"/>
  <rect y="176" width="360" height="74" fill="#191b26"/>
  <path d="M0 176 H360" stroke="#b8932c" stroke-width="1.2" opacity=".45"/>
  <path d="M0 206 H360 M0 232 H360" stroke="#22242f" stroke-width="1"/>

  <!-- لمبة -->
  <path d="M180 0 v16" stroke="#8a8fa8" stroke-width="1.2"/>
  <ellipse cx="180" cy="24" rx="6.5" ry="7.5" fill="#ffe9a8" opacity=".95"/>
  <ellipse cx="180" cy="24" rx="15" ry="16" fill="#ffe9a8" opacity=".12"/>

  <!-- بوابة حديد مموّجة نص مفتوحة -->
  <g>
    <rect x="6" y="24" width="122" height="152" rx="2" fill="url(#wShut)" stroke="#8a6a1c" stroke-width="2"/>
    <g stroke="#26325c" stroke-width="1.5" opacity=".9">
      <path d="M16 26 V174 M27 26 V174 M38 26 V174 M49 26 V174 M60 26 V174 M71 26 V174 M82 26 V174 M93 26 V174 M104 26 V174 M115 26 V174"/>
    </g>
    <rect x="6" y="18" width="122" height="7" rx="2" fill="#2a355c" stroke="#8a6a1c" stroke-width="1"/>
    <path d="M128 30 v140" stroke="#070c1a" stroke-width="5"/>
    <rect x="100" y="96" width="16" height="12" rx="2" fill="#3a2f18" stroke="#f0c75e" stroke-width="1.2"/>
    <path d="M108 96 v-6" stroke="#8a8fa8" stroke-width="1.6"/>
  </g>

  <!-- شباك القهوة قصاد الورشة -->
  <g>
    <rect x="148" y="40" width="44" height="48" rx="2" fill="#1c2a44" stroke="#b8932c" stroke-width="1.3"/>
    <path d="M170 40 v48 M148 64 h44" stroke="#0a1020" stroke-width="2"/>
    <rect x="152" y="68" width="15" height="16" fill="#f0c75e" opacity=".30"/>
    <rect x="176" y="44" width="12" height="14" fill="#f0c75e" opacity=".16"/>
  </g>

  <!-- تيشيرت على علاقة -->
  <g>
    <path d="M196 34 v8" stroke="#8a8fa8" stroke-width="1.8"/>
    <path d="M196 42 l-4 3 h8 z" fill="#8a8fa8"/>
    <path d="M184 50 q12 -6 24 0 l4 8 -5 4 1 30 q-12 4 -24 0 l1 -30 -5 -4 z" fill="#2b3550" stroke="#b8932c" stroke-width="1.2"/>
    <path d="M196 48 v44" stroke="#3c4a76" stroke-width="1"/>
    <path d="M188 80 h10 v10 h-10 z" fill="#f4e9c8" stroke="#8a6a1c" stroke-width=".8" transform="rotate(-5 193 85)"/>
    <path d="M190 84 h6 M190 87 h4" stroke="#26336e" stroke-width=".7" transform="rotate(-5 193 85)"/>
  </g>

  <!-- طربيزة شغل -->
  <g>
    <rect x="140" y="148" width="122" height="7" rx="1.5" fill="#3d3225" stroke="#8a6a1c" stroke-width=".9"/>
    <rect x="146" y="155" width="5" height="22" fill="#241d13"/><rect x="252" y="155" width="5" height="22" fill="#241d13"/>
    <path d="M150 142 l18 -2 2 7 -18 2 z" fill="#8a8fa8" stroke="#5c6270" stroke-width="1"/>
    <rect x="176" y="140" width="12" height="6" rx="1" fill="#c9a227" stroke="#8a6a1c" stroke-width=".9"/>
    <path d="M198 146 l10 -13" stroke="#b9bec9" stroke-width="3" stroke-linecap="round"/>
    <path d="M208 133 l6 -7" stroke="#e6e8ee" stroke-width="4" stroke-linecap="round"/>
    <rect x="224" y="136" width="27" height="12" rx="1" fill="#f4e9c8" stroke="#8a6a1c" stroke-width="1.1" transform="rotate(-6 237 142)"/>
    <path d="M228 141 h17 M228 145 h11" stroke="#26336e" stroke-width="1" transform="rotate(-6 237 142)"/>
  </g>

  <!-- مكان الموتوسيكل الفاضي -->
  <g>
    <ellipse cx="288" cy="206" rx="50" ry="15" fill="#0c1120" opacity=".9"/>
    <ellipse cx="288" cy="205" rx="34" ry="9" fill="#1c1a12" opacity=".55"/>
    <path d="M244 199 q22 -7 44 -3 q20 4 32 9" fill="none" stroke="#5c6b3f" stroke-width="8" opacity=".45" stroke-linecap="round"/>
    <path d="M244 199 q22 -7 44 -3 q20 4 32 9" fill="none" stroke="#8fa86a" stroke-width="1.6" opacity=".4" stroke-dasharray="3 7"/>
    <ellipse cx="262" cy="203" rx="3" ry="1.6" fill="#2a2416" opacity=".8"/>
    <ellipse cx="300" cy="207" rx="3" ry="1.6" fill="#2a2416" opacity=".8"/>
  </g>

  <!-- سلسلة مقطوعة على الأرض -->
  <g>
    <path d="M118 196 q10 6 21 2 q10 -4 19 2 q8 5 17 1" fill="none" stroke="#9aa0ae" stroke-width="3.2" stroke-linecap="round"/>
    <g stroke="#c3c8d2" stroke-width="1" opacity=".8">
      <path d="M126 197 v5 M136 196 v5 M146 197 v5 M156 199 v5 M166 200 v5"/>
    </g>
    <path d="M175 201 l9 3" stroke="#e06060" stroke-width="2.6" stroke-linecap="round"/>
  </g>

  <!-- باب خلفي مفتوح -->
  <g>
    <rect x="300" y="42" width="52" height="134" fill="#060a16" stroke="#8a6a1c" stroke-width="2"/>
    <path d="M300 42 l15 9 v125 l-15 9 z" fill="#1a2340" stroke="#b8932c" stroke-width="1.2"/>
    <path d="M303 60 q8 30 0 60" fill="none" stroke="#3a4a7a" stroke-width="1" opacity=".8"/>
    <rect x="306" y="104" width="7" height="3.4" rx="1.7" fill="#f0c75e"/>
  </g>

  <!-- جوانتي -->
  <g>
    <path d="M252 188 q11 -7 15 3 q2 9 -7 11 q-10 2 -8 -14 z" fill="#8a6a3a" stroke="#5c4522" stroke-width="1.2"/>
    <path d="M256 189 v7 M261 188 v7" stroke="#5c4522" stroke-width="1"/>
    <ellipse cx="259" cy="199" rx="3" ry="2" fill="#3b2c14" opacity=".6"/>
  </g>
</svg>`;

  /* ---------- مشهد ٣: غرفة المدرسين ---------- */
  A.school = () => `
<svg viewBox="0 0 360 250" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="sWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2552"/><stop offset="1" stop-color="#0d142c"/></linearGradient>
    <linearGradient id="sFloor" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b2138"/><stop offset="1" stop-color="#101527"/></linearGradient>
  </defs>
  <rect width="360" height="250" fill="url(#sWall)"/>
  <rect y="168" width="360" height="82" fill="url(#sFloor)"/>
  <path d="M0 168 H360" stroke="#b8932c" stroke-width="1.3" opacity=".45"/>
  <path d="M0 200 H360 M0 228 H360" stroke="#1e2848" stroke-width="1"/>

  <!-- شباك بستارة -->
  <g>
    <rect x="16" y="32" width="94" height="78" rx="2" fill="#1b3350" stroke="#b8932c" stroke-width="1.5"/>
    <path d="M63 32 v78 M16 71 h94" stroke="#0a1020" stroke-width="2"/>
    <rect x="20" y="36" width="20" height="18" fill="#2a4a6a" opacity=".8"/>
    <rect x="66" y="75" width="40" height="31" fill="#254260" opacity=".7"/>
    <path d="M16 32 q20 12 17 78" fill="none" stroke="#4a3a24" stroke-width="8" opacity=".95"/>
    <path d="M110 32 q-17 12 -14 78" fill="none" stroke="#4a3a24" stroke-width="8" opacity=".95"/>
    <rect x="12" y="26" width="102" height="6" rx="2" fill="#2a355c" stroke="#8a6a1c" stroke-width="1"/>
  </g>

  <!-- دولاب ملفات والدرج مفتوح -->
  <g>
    <rect x="128" y="94" width="64" height="74" rx="2" fill="#222c50" stroke="#b8932c" stroke-width="1.5"/>
    <rect x="132" y="100" width="56" height="20" rx="1" fill="#2c3863" stroke="#8a6a1c" stroke-width="1"/>
    <rect x="132" y="124" width="56" height="20" rx="1" fill="#2c3863" stroke="#8a6a1c" stroke-width="1"/>
    <rect x="132" y="148" width="56" height="16" rx="1" fill="#2c3863" stroke="#8a6a1c" stroke-width="1"/>
    <rect x="140" y="130" width="40" height="13" fill="#070c1a" stroke="#e0e0e8" stroke-width="1"/>
    <path d="M178 136 h12" stroke="#f0c75e" stroke-width="2.2"/>
    <rect x="150" y="130" width="6" height="4" rx="1" fill="#f0c75e"/>
    <rect x="136" y="106" width="10" height="4" rx="1" fill="#8a8fa8"/>
  </g>

  <!-- ماكينة تصوير -->
  <g>
    <rect x="206" y="116" width="58" height="52" rx="3" fill="#26304f" stroke="#b8932c" stroke-width="1.5"/>
    <rect x="212" y="106" width="46" height="10" rx="2" fill="#33406f" stroke="#8a6a1c" stroke-width="1"/>
    <rect x="216" y="124" width="30" height="8" rx="1" fill="#070c1a" stroke="#5c6270" stroke-width="1"/>
    <path d="M214 158 h40" stroke="#4a5680" stroke-width="2"/>
    <circle cx="256" cy="148" r="4" fill="#96dc96" opacity=".85"/>
    <rect x="212" y="136" width="16" height="14" rx="1" fill="#1b2447" stroke="#8a6a1c" stroke-width=".8"/>
  </g>

  <!-- لوحة مفاتيح على الحيطة -->
  <g>
    <rect x="288" y="42" width="54" height="60" rx="2" fill="#222c50" stroke="#b8932c" stroke-width="1.5"/>
    <g fill="#f0c75e"><circle cx="302" cy="56" r="2.6"/><circle cx="316" cy="56" r="2.6"/><circle cx="330" cy="56" r="2.6"/><circle cx="302" cy="74" r="2.6"/><circle cx="316" cy="74" r="2.6"/></g>
    <g stroke="#9aa0ae" stroke-width="1.4"><path d="M302 58 v9 M316 58 v9 M330 58 v9 M302 76 v9"/></g>
    <rect x="312" y="86" width="9" height="12" rx="1" fill="#c9a227" stroke="#8a6a1c" stroke-width="1"/>
    <text x="316" y="98" font-size="6" fill="#3a2c00" text-anchor="middle" font-family="Changa">٩</text>
  </g>

  <!-- باب -->
  <g>
    <rect x="270" y="116" width="42" height="52" fill="#080d1c" stroke="#b8932c" stroke-width="1.3"/>
    <circle cx="276" cy="142" r="1.8" fill="#f0c75e"/>
  </g>

  <!-- ترابيزة المدرسين -->
  <g>
    <rect x="28" y="174" width="156" height="7" rx="1.5" fill="#3d3225" stroke="#8a6a1c" stroke-width=".9"/>
    <rect x="36" y="181" width="5" height="22" fill="#241d13"/><rect x="172" y="181" width="5" height="22" fill="#241d13"/>
    <path d="M48 166 h12 v8 h-12 z" fill="#f4e9c8" stroke="#8a6a1c" stroke-width=".9"/>
    <path d="M60 168 q4 2 0 4" fill="none" stroke="#8a6a1c" stroke-width=".9"/>
    <path d="M54 162 q3 -4 0 -7" fill="none" stroke="#e8e2d0" stroke-width="1.2" opacity=".6"/>
    <path d="M96 170 l26 -2 1 7 -26 2 z" fill="#efe9d8" stroke="#8a6a1c" stroke-width=".9"/>
    <rect x="112" y="162" width="9" height="15" rx="2" fill="#1b2447" stroke="#8a6a1c" stroke-width="1"/>
    <rect x="113.5" y="165" width="6" height="8" fill="#96dc96" opacity=".35"/>
  </g>

  <!-- ورق على الأرض -->
  <g>
    <path d="M118 198 l22 -3 2 8 -22 3 z" fill="#f4e9c8" stroke="#8a6a1c" stroke-width=".9" opacity=".9"/>
    <path d="M150 204 l16 -2 1 6 -16 2 z" fill="#f4e9c8" stroke="#8a6a1c" stroke-width=".9" opacity=".7"/>
    <path d="M84 206 l18 -2 1 6 -18 2 z" fill="#f4e9c8" stroke="#8a6a1c" stroke-width=".9" opacity=".55"/>
  </g>
</svg>`;

  /* ---------- القضايا ---------- */
  const CASES = [
    {
      id: "watch", tag: "قضية ١", ic: "clock", art: "locker",
      title: "ساعة الكابتن",
      place: "غرفة ملابس نادي نجوم المطار — قبل النهائي",
      brief: "الكابتن سيد ساب ساعته الذهبية في خزانته رقم ٩ الساعة ٧:٢٥ وطلع يسخّن. رجع ٧:٤٥ لقى الكالون مكسور والساعة اختفت. أربعة كانوا حوالين الغرفة في الوقت ده.",
      spots: [
        { ev: "lock", x: 70, y: 100, label: "خزانة ٩" },
        { ev: "keys", x: 256, y: 144, label: "علبة المفاتيح" },
        { ev: "cups", x: 210, y: 143, label: "الترابيزة" },
        { ev: "board", x: 301, y: 72, label: "لوحة التكتيك" },
        { ev: "jacket", x: 192, y: 62, label: "جاكيت على علاقة" },
        { ev: "log", x: 253, y: 114, label: "دفتر الأمن" },
        { ev: "mud", x: 196, y: 184, label: "أثر على الأرض" },
        { ev: "cig", x: 150, y: 185, label: "حاجة على الأرض" },
        { ev: "screw", x: 44, y: 214, label: "شنطة عدّة" }
      ],
      evidence: {
        lock: { ic: "lock", name: "كالون مكسور", desc: "خزانة ٩ اتفتحت بالعافية. الكالون متكسر من بره، والخدوش على المعدن من أداة مدببة. اللي عملها مش معاه مفتاح." },
        keys: { ic: "key", name: "علبة المفاتيح الاحتياطية", desc: "كل مفاتيح الخزائن موجودة، حتى مفتاح ٩. مفيش مفتاح ناقص ولا واحد مبلوع." },
        cups: { ic: "cup", name: "كوبايتين شاي", desc: "كوبايتين شاي على الترابيزة: واحدة لسه سخنة والتانية مشروبة لنصها. يعني اللي كان هنا قعد أكتر من دقيقتين، وكان في حد معاه." },
        board: { ic: "board", name: "لوحة التكتيك", desc: "اللوحة لسه معلّقة في مكانها ومغطاة تراب من فوق. محدش شالها من ساعة ما علّقوها." },
        jacket: { ic: "paper", name: "إيصال في جيب الجاكيت", desc: "جاكيت الكابتن مدحت على العلاقة، وفي جيبه إيصال من معرض عربيات: ٣ أقساط متأخرة، ١١,٤٠٠ جنيه، آخر ميعاد النهاردة." },
        log: { ic: "book", name: "دفتر الأمن", desc: "بصمات الدخول: حسن الشوباشي ٧:١٢ — رامي المصور ٧:١٨ — الكابتن مدحت ٧:٢٨." },
        mud: { ic: "foot", name: "أثر طين أحمر", desc: "خط طين أحمر جاي من باب النجيلة، داخل الغرفة، وواقف قدام خزانة ٩ بالظبط. الطين الأحمر ده موجود بس في ملعب التدريب القديم." },
        cig: { ic: "cig", name: "سيجارة في الحمام", desc: "سيجارة «كليوباترا» مدعوسة على أرضية الحمام، لسه طازة. التدخين في الغرفة ممنوع وعليه خصم." },
        screw: { ic: "tool", name: "شنطة العدّة", desc: "شنطة عدّة النادي في الركن. المفك الكبير ناقص منها، والباقي عليه شحم." }
      },
      suspects: [
        { id: "abdo", name: "عبده", role: "عامل غرفة الملابس — ٢٠ سنة في النادي", ini: "ع" },
        { id: "hassan", name: "حسن الشوباشي", role: "جناح احتياطي — زعلان من التشكيلة", ini: "ح" },
        { id: "medhat", name: "الكابتن مدحت", role: "المدرب المساعد", ini: "م" },
        { id: "rami", name: "رامي", role: "المصور", ini: "ر" }
      ],
      stmts: {
        abdo: [
          { id: "ab1", txt: "أنا قفلت كل الخزائن الساعة ٧:١٥، ومفتاح ٩ حطيته في علبة المفاتيح زي كل يوم." },
          { id: "ab2", txt: "من ٧:٢٠ لـ ٧:٥٠ كنت في غرفة الغسيل بغسل بدل الفريق. مشفتش حد." },
          { id: "ab3", txt: "بس قبل ما أنزل، الكابتن مدحت طلب مني كوبايتين شاي وقالي هقعد في الغرفة أرتاح شوية." }
        ],
        hassan: [
          { id: "hs1", txt: "أنا وصلت النادي ٧:٥٠، يعني بعد ما الساعة اتسرقت أصلاً.", breakBy: "log",
            reveal: "حسن كذب. دفتر الأمن بيقول إنه بصم دخول ٧:١٢ — يعني كان في النادي وقت السرقة." },
          { id: "hs2", txt: "وقعدت في المدرجات من ساعة ما وصلت لحد التسخين. عمري ما دخلت غرفة الملابس.", breakBy: "cig",
            reveal: "حسن كان في غرفة الملابس فعلاً — بس في الحمام بيدخن مستخبي، والتدخين ممنوع وعليه خصم. عشان كده كذب على وقته. كذبه مش عن السرقة." }
        ],
        medhat: [
          { id: "md1", txt: "دخلت الغرفة ٧:٣٠ دقيقتين بس، عشان آخد لوحة التكتيك للفريق.", breakBy: "board",
            reveal: "لوحة التكتيك مكانها ما اتحركتش ومغطاة تراب. يعني مدحت ما دخلش عشان اللوحة — دخل عشان حاجة تانية، وقعد أكتر من دقيقتين (كوبايتين شاي على الترابيزة)." },
          { id: "md2", txt: "أنا دخلت من البوابة الرئيسية زي كل يوم. عمري ما بستخدم باب النجيلة.", breakBy: "mud",
            reveal: "أثر الطين الأحمر جاي من باب النجيلة وواقف قدام خزانة ٩. والطين الأحمر موجود بس في ملعب التدريب القديم — اللي مدحت كان فيه الصبح. يعني دخل من الباب اللي بيقول إنه ما بيستخدموش." },
          { id: "md3", txt: "وأنا الحمد لله معنديش أي مشكلة فلوس. مرتبي ماشي تمام.", breakBy: "jacket",
            reveal: "في جيب جاكيته إيصال: ١١,٤٠٠ جنيه أقساط عربية متأخرة، آخر ميعاد النهاردة. ده الدافع." }
        ],
        rami: [
          { id: "rm1", txt: "صورت الكابتن سيد وهو بيحط الساعة في الخزانة ٧:٢٤، ومدحت كان واقف جنبي وبيقول «ساعة غالية يا سيد»." },
          { id: "rm2", txt: "بعد كده طلعت المنصة أصور التسخين، ومشفتش حاجة تاني." }
        ]
      },
      motives: [
        { id: "m_debt_car", txt: "عليه أقساط عربية متأخرة ومحتاج فلوس النهاردة" },
        { id: "m_old", txt: "خلاف قديم مع الكابتن سيد" },
        { id: "m_groc", txt: "عليه دين لبقال الحارة" },
        { id: "m_show", txt: "عايز يثبت إنه يقدر ياخد حاجة من غير ما حد ياخد باله" }
      ],
      solution: {
        culprit: "medhat", motive: "m_debt_car",
        chain: [
          "الخزانة اتكسرت بمفك مش بمفتاح — والمفاتيح الاحتياطية كلها موجودة. يعني اللي عملها مش محتاج يفتحها بمفتاح، ولا هو صاحب المفاتيح.",
          "أثر الطين الأحمر جاي من باب النجيلة لحد خزانة ٩. والطين الأحمر ده موجود بس في ملعب التدريب القديم، ومدحت هو الوحيد اللي كان هناك الصبح — وهو اللي أنكر إنه بيدخل من الباب ده.",
          "دخل الغرفة ٧:٣٠ وقعد أكتر من دقيقتين (كوبايتين شاي)، وحجة «لوحة التكتيك» كذبة — اللوحة ما اتحركتش من مكانها.",
          "والدافع في جيبه: إيصال ١١,٤٠٠ جنيه أقساط متأخرة، آخر ميعاد النهاردة."
        ],
        clears: {
          abdo: "عبده معاه كل المفاتيح — لو هو اللي عملها كان فتح الخزانة عادي. والكالون اتكسر من بره، وعلبة المفاتيح كاملة.",
          hassan: "حسن كذب فعلاً، بس كذبه عن التدخين في الحمام (السيجارة اللي لقيتها)، مش عن السرقة. والطين الأحمر ما لوش دعوة بيه.",
          rami: "رامي كان على المنصة بيصور، وشهادته هي اللي حطّت مدحت جنب الكابتن بالظبط وقت ما حط الساعة."
        }
      },
      hints: [
        "ابدأ من الخزانة نفسها: إزاي اتفتحت؟ ده بيقولك الفاعل كان معاه مفتاح ولا لأ.",
        "فيه حاجة على الأرض جاية من بره الغرفة — اتبعها لحد آخرها.",
        "واجه مدحت بالأدلة اللي بتكسر كلامه: اللوحة، الطين، والإيصال اللي في جيبه."
      ]
    },

    {
      id: "bike", tag: "قضية ٢", ic: "wheel", art: "workshop",
      title: "موتوسيكل الأسطى",
      place: "ورشة أسطى سيد — الحارة، بعد نص الليل",
      brief: "موتوسيكل كان بيتصلّح في الورشة اختفى بين ٢:٠٠ و٢:٣٠. السلسلة اللي كان مربوط بيها اتقطعت، والباب الخلفي للورشة مفتوح من جوه.",
      spots: [
        { ev: "chain", x: 145, y: 197, label: "سلسلة على الأرض" },
        { ev: "door", x: 322, y: 104, label: "الباب الخلفي" },
        { ev: "empty", x: 288, y: 205, label: "مكان الموتوسيكل" },
        { ev: "glove", x: 258, y: 196, label: "حاجة على الأرض" },
        { ev: "shirt", x: 196, y: 62, label: "تيشيرت على علاقة" },
        { ev: "book", x: 237, y: 142, label: "دفتر الورشة" }
      ],
      evidence: {
        chain: { ic: "chain", name: "سلسلة مقطوعة", desc: "السلسلة اتقطعت بقصافة حديد — والقصافة موجودة في الورشة نفسها، عليها بودرة معدن طازة. يعني اللي قطعها كان جوه الورشة." },
        door: { ic: "door", name: "الباب الخلفي", desc: "مفتوح من جوه بالترباس، مفيش أي كسر. اللي طلع منه كان جوه ومعاه مفتاح." },
        empty: { ic: "wheel", name: "مكان الموتوسيكل", desc: "أثر عجل الموتوسيكل في الطين لبره باب الورشة، بيتجه ناحية السوق." },
        glove: { ic: "tool", name: "جوانتي شغل", desc: "جوانتي شغل مرمي جانب الباب الخلفي، مقاس صغير (مقاس ولد)، وعليه شحم." },
        shirt: { ic: "paper", name: "ورقة في التيشيرت", desc: "في جيب التيشيرت المعلّق ورقة من محل قطع غيار: «عليك ٢٨٠٠ جنيه، آخر ميعاد بكرة». التيشيرت بتاع حمادة." },
        book: { ic: "book", name: "دفتر الورشة", desc: "حمادة كاتب إنه خرج ١١:٥٥ بالليل. بس القهوجي اللي قاعد قصاد الورشة بيقول إنه شافه راجع الورشة تاني ٢:٠٥." }
      },
      suspects: [
        { id: "hamada", name: "حمادة", role: "مساعد الورشة — ١٧ سنة", ini: "ح" },
        { id: "rushdy", name: "عم رشدي", role: "جار الورشة — ٦٥ سنة", ini: "ر" },
        { id: "sherif", name: "شريف", role: "صاحب الموتوسيكل", ini: "ش" }
      ],
      stmts: {
        hamada: [
          { id: "hm1", txt: "أنا قفلت الورشة الساعة ١٢ وروحت أنام. طول الليل مكنتش هنا.", breakBy: "book",
            reveal: "حمادة كذب. القهوجي شافه راجع الورشة ٢:٠٥ — يعني كان هنا في وقت السرقة." },
          { id: "hm2", txt: "وأنا عمري ما لمست قصافة الحديد، ومش عارف هي فين أصلاً.", breakBy: "glove",
            reveal: "القصافة في الورشة وعليها أثر قطع طازة، والجوانتي المقاس الصغير اللي جانب الباب الخلفي عليه شحم — مقاس حمادة، ومحدش غيره في الورشة مقاسه صغير." }
        ],
        rushdy: [
          { id: "rs1", txt: "أنا قاعد على القهوة من ١٢ لحد ٣ الفجر، والقهوجي شايفني." },
          { id: "rs2", txt: "وسمعت صوت حديدة بتتكسر حوالي ٢:١٠، بس افتكرته صوت صفيحة زبالة." }
        ],
        sherif: [
          { id: "sf1", txt: "أنا جبت الموتوسيكل الورشة الساعة ١٠ بالليل وروحت أنام." },
          { id: "sf2", txt: "الموتوسيكل بتاعي مفيش حد بيركبه غيري، ومفتاحه معايا." }
        ]
      },
      motives: [
        { id: "m_parts", txt: "عليه ٢٨٠٠ جنيه لمحل قطع غيار ومحتاج فلوس بكرة" },
        { id: "m_sell", txt: "عايز يبيع الموتوسيكل وياخد هو الفلوس" },
        { id: "m_fight", txt: "خلاف مع الأسطى على الأجرة" }
      ],
      solution: {
        culprit: "hamada", motive: "m_parts",
        chain: [
          "الباب الخلفي مفتوح من جوه من غير كسر: اللي عملها كان جوه الورشة ومعاه مفتاح — يعني من أهل الورشة.",
          "السلسلة اتقطعت بقصافة الورشة نفسها، والجوانتي المقاس الصغير اللي عليه شحم جانب الباب بيخص حمادة.",
          "حمادة قال إنه خرج ١٢ ونام، والقهوجي شافه راجع الورشة ٢:٠٥ — كلامه مكذوب.",
          "والدافع: ورقة ٢٨٠٠ جنيه في جيب التيشيرت بتاعه، آخر ميعاد بكرة."
        ],
        clears: {
          rushdy: "عم رشدي قاعد على القهوة من ١٢ لـ ٣ الفجر قدام القهوجي والناس، ومش من أهل الورشة.",
          sherif: "شريف صاحب الموتوسيكل نفسه، ومفتاحه معاه، ومفيش ليه داعي يقطّع سلسلة في ورشة فيها ناس شغالة."
        }
      },
      hints: [
        "بص على الباب الخلفي: مكسور ولا متفتح من جوه؟ ده يحدد الفاعل من جوه الورشة ولا من بره.",
        "فيه حاجة على الأرض جانب الباب بتقولك مين كان واقف هناك.",
        "حمادة قال إنه مشي ١٢ — مين يقدر يقول غير كده؟"
      ]
    },

    {
      id: "exam", tag: "قضية ٣", ic: "paper", art: "school",
      title: "ورقة الامتحان",
      place: "غرفة المدرسين — مدرسة، فسحة الظهر",
      brief: "ورقة امتحان العلوم للصف الثالث كانت في درج مقفول في غرفة المدرسين. بين ١٢:٤٠ و١:١٠ الدرج اتفتح والورقة اختفت.",
      spots: [
        { ev: "drawer", x: 160, y: 134, label: "الدرج" },
        { ev: "copier", x: 235, y: 145, label: "ماكينة التصوير" },
        { ev: "window", x: 63, y: 70, label: "الشباك" },
        { ev: "cup", x: 54, y: 170, label: "كوباية على الترابيزة" },
        { ev: "keyboard", x: 314, y: 72, label: "لوحة المفاتيح" },
        { ev: "phone", x: 116, y: 170, label: "موبايل على الترابيزة" }
      ],
      evidence: {
        drawer: { ic: "drawer", name: "الدرج", desc: "الدرج اتفتح بمفتاحه، مفيش أي كسر ولا خدوش على القفل. يعني اللي فتحه معاه مفتاح." },
        copier: { ic: "printer", name: "ماكينة التصوير", desc: "عداد الماكينة بيقول: نسخة واحدة اتطبع عليها الساعة ١٢:٥٥." },
        window: { ic: "window", name: "الشباك", desc: "الشباك مقفول من جوه والستارة مسحوبة. محدش دخل من بره." },
        cup: { ic: "cup", name: "كوباية شاي", desc: "كوباية شاي بتاعت أ. هدى على الترابيزة، لسه سخنة الساعة ١:١٥." },
        keyboard: { ic: "key", name: "لوحة المفاتيح", desc: "مفاتيح غرفة المدرسين: نسخة عند أ. سمير ونسخة عند أ. هدى — هي اللي بتقفل وتفتح الغرفة." },
        phone: { ic: "phone", name: "رسالة على الموبايل", desc: "موبايل أ. هدى على الترابيزة، وآخر رسالة من ابنها: «ماما لو مجبتيش الأسئلة مش هعرف أنجح»." }
      },
      suspects: [
        { id: "hoda", name: "أ. هدى", role: "مدرسة في المدرسة — ابنها في نفس الصف", ini: "ه" },
        { id: "karim", name: "كريم", role: "طالب في الصف الثالث", ini: "ك" },
        { id: "ragab", name: "عم رجب", role: "عامل المدرسة", ini: "ر" }
      ],
      stmts: {
        hoda: [
          { id: "hd1", txt: "أنا قعدت في الفصل اللي جنب من ١٢:٣٠ لـ ١:٢٠، ومش دخلت غرفة المدرسين خالص.", breakBy: "cup",
            reveal: "كوباية شايها على ترابيزة غرفة المدرسين ولسه سخنة ١:١٥ — يعني كانت قاعدة في الغرفة في نفس وقت السرقة." },
          { id: "hd2", txt: "وأنا مش عارفة الدرج بيتقفل إزاي أصلاً. المفاتيح كلها مع أ. سمير.", breakBy: "keyboard",
            reveal: "لوحة المفاتيح فيها نسخة معاها هي كمان — وأ. هدى هي اللي بتفتح وتقفل الغرفة. الدرج اتفتح بمفتاح، مش بكسر." }
        ],
        karim: [
          { id: "kr1", txt: "أنا كنت في الحوش مع أصحابي طول الفسحة، ومحدش شافني طلعت." },
          { id: "kr2", txt: "وأنا أصلاً مبعرفش غرفة المدرسين فين." }
        ],
        ragab: [
          { id: "rg1", txt: "أنا كنت بغسل سلم الدور الأرضي من ١٢:٣٠ لـ ١:٣٠، والناس شايفاني." },
          { id: "rg2", txt: "ومفاتيح غرفة المدرسين مش معايا خالص." }
        ]
      },
      motives: [
        { id: "m_son", txt: "ابنها في نفس الصف ومحتاج الأسئلة" },
        { id: "m_sell", txt: "عايزة تبيع الورقة" },
        { id: "m_grudge", txt: "خلاف مع أ. سمير" }
      ],
      solution: {
        culprit: "hoda", motive: "m_son",
        chain: [
          "الدرج اتفتح بمفتاح من غير كسر، والشباك مقفول من جوه: الفاعل معاه مفتاح ومكانش جاي من بره.",
          "لوحة المفاتيح: النسخة التانية مع أ. هدى، وهي اللي بتقفل وتفتح الغرفة.",
          "ماكينة التصوير طلعت نسخة ١٢:٥٥ — وكوباية شايّها لسه سخنة في الغرفة ١:١٥، يعني كانت هناك في الوقت ده بالظبط.",
          "والرسالة على موبايلها من ابنها هي الدافع."
        ],
        clears: {
          karim: "كريم كان في الحوش مع أصحابه طول الفسحة، ومش معاه مفتاح ولا دخل الغرفة.",
          ragab: "عم رجب كان بيغسل سلم الدور الأرضي والناس شايفاه، ومفاتيح الغرفة مش معاه."
        }
      },
      hints: [
        "الدرج مفتوح من غير كسر — يعني مين معاه مفتاح؟",
        "ماكينة التصوير سجلت وقت. قارن الوقت بالكوباية اللي على الترابيزة.",
        "الموبايل اللي على الترابيزة فيه رسالة بتقول الدافع."
      ]
    }
  ];

  window.DET_DATA = { CASES, ART: A };
})();
