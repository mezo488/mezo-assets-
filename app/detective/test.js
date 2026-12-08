const puppeteer = require("puppeteer-core");
const path = require("path");

const FILE = process.argv[2] || "/downloads/kira/build/index.det.html";
const OUTDIR = process.argv[3] || "/downloads/kira/build/shots";
const fs = require("fs");
fs.mkdirSync(OUTDIR, { recursive: true });

const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const b = await puppeteer.launch({
    executablePath: "/usr/bin/google-chrome", headless: "new",
    args: ["--no-sandbox", "--disable-dev-shm-usage", "--font-render-hinting=none", "--lang=ar-EG", "--mute-audio"]
  });
  const p = await b.newPage();
  const errs = [];
  p.on("console", m => { if (m.type() === "error") errs.push("CONSOLE: " + m.text()); });
  p.on("pageerror", e => errs.push("PAGEERROR: " + e.message));
  await p.setViewport({ width: 412, height: 869, deviceScaleFactor: 2 });
  await p.evaluateOnNewDocument(() => {
    try { localStorage.setItem("mezo_name", "كيرا"); localStorage.setItem("mezo_sound", "0"); localStorage.removeItem("mezo_det_solved"); } catch (e) {}
  });
  await p.goto("file://" + FILE, { waitUntil: "load", timeout: 90000 });
  await sleep(2000);

  const dismiss = async () => {
    for (const sel of ["#wnOk", "#ntcX"]) {
      const el = await p.$(sel);
      if (el) {
        const vis = await p.evaluate(s => { const e = document.querySelector(s); return e && e.offsetParent !== null; }, sel);
        if (vis) { await el.click(); await sleep(400); }
      }
    }
  };
  const shot = async name => { await p.screenshot({ path: path.join(OUTDIR, name + ".png") }); console.log("shot:", name); };
  const click = async sel => { await p.waitForSelector(sel, { timeout: 8000 }); await p.click(sel); await sleep(450); };

  console.log("global show?", await p.evaluate(() => typeof show));
  console.log("global DET?", await p.evaluate(() => typeof window.DET));

  await dismiss();
  await p.evaluate(() => { window.MEZO && window.MEZO.show("games"); });
  await sleep(600);
  await shot("01-games-list");
  await p.evaluate(() => { const g = document.getElementById("games"); if (g) g.scrollTop = g.scrollHeight; });
  await sleep(400);
  await shot("01b-games-detective-tile");
  await p.evaluate(() => { const g = document.getElementById("games"); if (g) g.scrollTop = 0; });

  await click("#gameDetective");
  await sleep(500);
  await shot("02-det-menu");

  // صعب؟ لأ — سهل عشان نشوف التلميحات
  await click('[data-diff="medium"]');
  await click('[data-case="watch"]');
  await sleep(500);
  await shot("03-case-scene");

  // افتح كل الأدلة
  const spots = await p.$$eval("[data-spot]", els => els.map(e => e.getAttribute("data-spot")));
  for (const s of spots) { await p.click('[data-spot="' + s + '"]'); await sleep(220); }
  await sleep(400);
  await shot("04-scene-all-found");

  await click('[data-go="ev"]');
  await sleep(400);
  await shot("05-evidence");

  await p.evaluate(() => { window.scrollTo(0, 0); });
  await click('[data-act="back"]');
  await click('[data-go="wit"]');
  await sleep(400);
  await shot("06-witnesses");

  await click('[data-wit="medhat"]');
  await sleep(400);
  await shot("07-medhat-statements");

  // واجه كلامه بلوحة التكتيك
  await click('[data-face="md1"]');
  await sleep(400);
  await shot("08-face-sheet");
  await click('[data-ev="board"]');
  await sleep(600);
  await shot("09-contradiction");

  // باقي التعارضات
  await click('[data-face="md2"]'); await sleep(300); await click('[data-ev="mud"]'); await sleep(500);
  await click('[data-face="md3"]'); await sleep(300); await click('[data-ev="jacket"]'); await sleep(500);
  await shot("10-all-contradictions");

  await click('[data-act="back"]');
  await sleep(300);
  await click('[data-act="back"]');
  await sleep(300);
  await click('[data-go="acc"]');
  await sleep(400);
  await shot("11-accuse");

  await click('[data-suspect="medhat"]');
  await click('[data-motive="m_debt_car"]');
  await sleep(300);
  await shot("12-accuse-selected");

  await click('[data-act="judge"]');
  await sleep(700);
  await shot("13-result-correct");
  console.log("solved after judge:", await p.evaluate(() => localStorage.getItem("mezo_det_solved")));

  // قضية غلط: من القايمة
  await click('[data-act="menu"]');
  await sleep(400);
  await shot("14-menu-solved");
  await click('[data-case="bike"]');
  await sleep(500);
  await shot("15-case2-scene");
  const spots2 = await p.$$eval("[data-spot]", els => els.map(e => e.getAttribute("data-spot")));
  for (const s of spots2) { await p.click('[data-spot="' + s + '"]'); await sleep(160); }
  await click('[data-go="acc"]');
  await sleep(300);
  await click('[data-suspect="rushdy"]');
  await click('[data-motive="m_sell"]');
  await click('[data-act="judge"]');
  await sleep(700);
  await shot("16-result-wrong");

  // سلامة باقي التطبيق: افتح XO وشاشة المتجر
  await p.evaluate(() => { window.MEZO.show("games"); });
  await sleep(300);
  await click("#gameXO");
  await sleep(500);
  await shot("17-other-game-ok");

  // حالة الـ localStorage والقضايا
  const st = await p.evaluate(() => ({ solved: localStorage.getItem("mezo_det_solved"), err: window.__err || null }));
  console.log("state:", JSON.stringify(st));
  console.log("ERRORS(" + errs.length + "):");
  errs.slice(0, 20).forEach(e => console.log(" - " + e));
  await b.close();
})();
