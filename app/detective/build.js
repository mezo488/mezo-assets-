/* build.js — يدمج لعبة «خبير التحقيق» جوه index.html بتاع تطبيق كيرا جيمز */
const fs = require("fs");
const path = require("path");

const SRC = process.argv[2];
const OUT = process.argv[3];
const dir = __dirname;

let html = fs.readFileSync(SRC, "utf8");
const read = f => fs.readFileSync(path.join(dir, f), "utf8");
const css = read("det.css");

const report = [];

/* 1) CSS قبل أول </style> */
const styleEnd = html.indexOf("</style>");
if (styleEnd < 0) throw new Error("مفيش </style>");
html = html.slice(0, styleEnd) + "\n" + css + "\n" + html.slice(styleEnd);
report.push("css inserted at " + styleEnd);

/* 2) شاشة #det قبل شاشة carsGame */
const anchor = '<div class="screen carsgame" id="carsGame">';
if (html.indexOf(anchor) < 0) throw new Error("مفيش شاشة carsGame");
const screenHtml = '<div class="screen" id="det">\n  <div id="detBody" style="width:100%"></div>\n</div>\n\n';
html = html.replace(anchor, screenHtml + anchor);
report.push("det screen inserted");

/* 3) أضف det لقائمة الشاشات */
const scOld = '"cupEnd", "dnd"]';
if (html.indexOf(scOld) < 0) throw new Error("مفيش SCREENS list");
html = html.replace(scOld, '"cupEnd", "dnd", "det"]');
report.push("SCREENS patched");

/* 4) افتح تاب «خبير التحقيق» في قائمة الألعاب */
const tIdx = html.indexOf('id="gameDetective"');
if (tIdx < 0) throw new Error("مفيش gameDetective tile");
const tileStart = html.lastIndexOf('<div class="gametile', tIdx);
let tile = html.slice(tileStart, tIdx + 1600);
const before = tile;
tile = tile.replace('class="gametile soon"', 'class="gametile"');
tile = tile.replace('<div class="avail soonlbl">قريبًا</div>', '<div class="avail">متاحة الآن</div>');
if (tile === before) throw new Error("tile patch failed");
html = html.slice(0, tileStart) + tile + html.slice(tIdx + 1600);
report.push("tile opened");

/* 5) بدّل معالج الضغط */
const hOld = 'if (_detTile) _detTile.onclick = () => toast("خبير التحقيق قريبًا - بنجهزه 🔎");';
if (html.indexOf(hOld) < 0) throw new Error("مفيش detective handler");
html = html.replace(hOld, 'if (_detTile) _detTile.onclick = () => { if (window.DET) DET.open(); };');
report.push("handler wired");

/* 6) السكربتات قبل </body> */
const data = ['det_rich.js', 'det_scenes_a.js', 'det_scenes_b.js', 'det_cases_a.js', 'det_cases_b.js', 'det_cases_c.js'].map(read).join("\n");
const merge = `
(function(){
  window.DET_DATA = {
    CASES: [].concat(window.DET_CASES_A, window.DET_CASES_B, window.DET_CASES_C),
    ART: Object.assign({}, window.DET_ART_RICH_A, window.DET_ART_RICH_B)
  };
})();`;
const ui = read("det_ui.js");
const core = read("det.js");
const scripts = "\n<script>/* ===== خبير التحقيق (بيانات) ===== */\n" + data + "\n" + merge + "\n</script>\n" +
  "<script>/* ===== خبير التحقيق (محرك) ===== */\n" + ui + "\n" + core + "\nif (window.DET) DET.init();\n</script>\n";
const bodyEnd = html.lastIndexOf("</body>");
html = html.slice(0, bodyEnd) + scripts + html.slice(bodyEnd);
report.push("scripts inserted");

fs.writeFileSync(OUT, html, "utf8");
console.log(report.join("\n"));
console.log("out:", OUT, (html.length / 1024 / 1024).toFixed(2) + " MB");
