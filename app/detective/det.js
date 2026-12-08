/* ================= خبير التحقيق — المحرك ================= */
window.DET = (function () {
  const $ = id => document.getElementById(id);
  const D = window.DET_DATA;
  const CASES = D.CASES, ART = D.ART;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  const ICONS = {
    search: '<circle cx="10.5" cy="10.5" r="6.6"/><path d="M15.4 15.4 21 21"/>',
    users: '<circle cx="9" cy="8" r="3.2"/><path d="M3.6 19.4c0-3.1 2.4-5.2 5.4-5.2s5.4 2.1 5.4 5.2"/><circle cx="17.4" cy="9" r="2.3"/><path d="M16.4 14.4c2.4 0 4 1.7 4 4"/>',
    target: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r="1"/>',
    bulb: '<path d="M9.4 18.6h5.2M10.4 21.4h3.2M12 2.6a6.2 6.2 0 0 0-3.6 11.2v2.4h7.2v-2.4A6.2 6.2 0 0 0 12 2.6z"/>',
    check: '<path d="M4.5 12.5 9.6 17.6 19.5 7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    lock: '<rect x="4.8" y="10" width="14.4" height="10.2" rx="2"/><path d="M8.4 10V7.4a3.6 3.6 0 0 1 7.2 0V10"/><circle cx="12" cy="15.2" r="1.3"/>',
    key: '<circle cx="8.2" cy="8.2" r="3.6"/><path d="M10.8 10.8 20 20M17.4 17.4l2-2M14.4 14.4l2-2"/>',
    cup: '<path d="M4.6 8h11.2v6.2a5 5 0 0 1-5 5h-1.2a5 5 0 0 1-5-5z"/><path d="M15.8 9.2h2.2a2.6 2.6 0 0 1 0 5.2h-2.2"/>',
    board: '<rect x="3.6" y="4" width="16.8" height="12" rx="1.4"/><path d="M12 16v4M8 20h8"/><path d="M7 8.5h4M7 11.5h6"/>',
    paper: '<path d="M6.2 3h7.6l4 4v14H6.2z"/><path d="M13.8 3v4h4M9 12h6M9 15.6h4"/>',
    book: '<path d="M4 5h6.6a2.6 2.6 0 0 1 2.6 2.6V20a2.6 2.6 0 0 0-2.6-2.6H4z"/><path d="M20 5h-6.6A2.6 2.6 0 0 0 10.8 7.6V20a2.6 2.6 0 0 1 2.6-2.6H20z"/>',
    foot: '<path d="M9 3.4c1.9 0 2.9 2.1 2.9 4.6s-1.3 4.6-2.9 4.6-2.9-2.1-2.9-4.6S7.1 3.4 9 3.4z"/><path d="M6.4 15.2h5.2v4.4H6.4z"/><path d="M16.4 10.6c1.6 0 2.4 1.8 2.4 3.9s-1.1 3.9-2.4 3.9-2.4-1.8-2.4-3.9"/>',
    cig: '<path d="M3.4 15.6h11.4"/><path d="M14.8 15.6h3.4"/><path d="M17 14.6c1.4-.6 1.4-2.4.2-3.2"/><path d="M19.6 13.4c1.2-1 1.2-3-.2-3.8"/>',
    tool: '<path d="M14.2 3.6 20.4 9.8 18 11 13 6z"/><path d="M13 9.4 4 18.4l1.8 1.8 9-9"/>',
    chain: '<ellipse cx="8.2" cy="8.2" rx="4.2" ry="2.6" transform="rotate(-45 8.2 8.2)"/><ellipse cx="15.8" cy="15.8" rx="4.2" ry="2.6" transform="rotate(-45 15.8 15.8)"/>',
    door: '<path d="M5 3.4h11.4v17.2H5z"/><path d="M5 3.4 16.4 5.6v15"/><circle cx="13" cy="12" r=".9"/>',
    wheel: '<circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="2.6"/><path d="M12 3.8v5.6M12 14.6v5.6M3.8 12h5.6M14.6 12h5.6"/>',
    shirt: '<path d="M8.4 3.6 12 5.6l3.6-2 4.4 3.2-2.6 3.4V20H6.6V10.2L4 6.8z"/>',
    drawer: '<rect x="3.8" y="3.8" width="16.4" height="16.4" rx="1.6"/><path d="M3.8 9.4h16.4M3.8 14.6h16.4"/><path d="M10 6.6h4M10 12h4"/>',
    printer: '<path d="M6.6 3.6h10.8v5.2H6.6z"/><rect x="3.6" y="8.8" width="16.8" height="7.6" rx="1.4"/><path d="M7 16.4h10v4H7z"/>',
    window: '<rect x="4" y="4" width="16" height="16" rx="1.2"/><path d="M12 4v16M4 12h16"/>',
    phone: '<rect x="7" y="2.8" width="10" height="18.4" rx="2.2"/><path d="M10.8 18.4h2.4"/>',
    clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.2V12l3.4 2.2"/>',
    folder: '<path d="M3.6 6.4h6l1.8 2.4h9v9.6H3.6z"/>'
  };
  const ico = n => '<svg class="det-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[n] || ICONS.search) + "</svg>";

  const B = () => window.MEZO || null;
  const showScreen = id => {
    const b = B();
    if (b && b.show) return b.show(id);
    document.querySelectorAll(".screen").forEach(e => e.classList.toggle("on", e.id === id));
  };
  const toast = t => { const b = B(); if (b && b.toast) b.toast(t); };
  const snd = (f, d, ty, v, w) => { const b = B(); if (b && b.snd) b.snd(f, d, ty, v, w); };
  const click = () => snd(520, 0.05, "sine", 0.05);
  const good = () => { snd(659, 0.09, "sine", 0.06); snd(880, 0.12, "sine", 0.06, 0.09); };
  const bad = () => { snd(240, 0.16, "triangle", 0.07); snd(180, 0.2, "triangle", 0.06, 0.14); };

  const SOLVED_KEY = "mezo_det_solved", DIFF_KEY = "mezo_det_diff";
  const solvedMap = () => { try { return JSON.parse(localStorage.getItem(SOLVED_KEY) || "{}"); } catch (e) { return {}; } };
  const markSolved = id => { const m = solvedMap(); m[id] = 1; localStorage.setItem(SOLVED_KEY, JSON.stringify(m)); };
  const DIFFS = [
    { id: "easy", label: "سهل", note: "تلميحات، والدافع مش مطلوب" },
    { id: "medium", label: "متوسط", note: "تلميح واحد، ولازم تحدد الدافع" },
    { id: "hard", label: "صعب", note: "من غير تلميحات، ولازم تكسر كلام الفاعل بالأدلة" }
  ];
  const diffId = () => { const d = localStorage.getItem(DIFF_KEY); return DIFFS.some(x => x.id === d) ? d : "easy"; };
  const diffObj = () => DIFFS.find(x => x.id === diffId());
  const hintBudget = () => (diffId() === "easy" ? 3 : diffId() === "medium" ? 1 : 0);

  let G = null;
  let sheet = null;
  const caseOf = id => CASES.find(c => c.id === id);
  const cur = () => (G ? caseOf(G.id) : null);
  const allStmts = c => Object.keys(c.stmts).reduce((a, k) => a.concat(c.stmts[k]), []);
  const totalContra = c => allStmts(c).filter(s => s.breakBy).length;
  const foundContra = () => Object.keys(G.contra).length;
  const contraFor = sid => (cur().stmts[sid] || []).filter(s => s.breakBy && G.contra[s.id]).length;
  const stmtById = id => allStmts(cur()).find(s => s.id === id);
  const evCount = () => Object.keys(G.ev).length;

  /* ---------------- views ---------------- */
  function topbar(title, extra) {
    return '<div class="det-topbar"><button class="back" data-act="back">‹ رجوع</button>' +
      (title ? '<div style="font-weight:900;font-size:13.5px;color:#f0c75e">' + esc(title) + "</div>" : "") +
      (extra || "") + "</div>";
  }

  function renderMenu() {
    const sv = solvedMap();
    const n = CASES.filter(c => sv[c.id]).length;
    let h = '<div class="det-topbar"><button class="back" data-act="games">‹ رجوع</button>' +
      '<div class="det-chips"><span class="det-chip">محلولة ' + n + "/" + CASES.length + "</span></div></div>";
    h += '<div class="det-h">' + ico("search") + " خبير التحقيق</div>";
    h += '<div class="det-sub">قضايا صغيرة، مشهد وأدلة وشهود.<br>الفاعل بيتحدد بالاستنتاج — مش بالحظ.</div>';
    h += '<div class="det-diffrow">' + DIFFS.map(d =>
      '<button class="det-diff' + (d.id === diffId() ? " on" : "") + '" data-diff="' + d.id + '">' + d.label + "</button>").join("") + "</div>";
    h += '<div class="det-sub" style="margin-top:-8px">' + esc(diffObj().note) + "</div>";
    CASES.forEach(c => {
      h += '<button class="det-casecard" data-case="' + c.id + '">' +
        '<div class="cc-ico">' + ico(c.ic) + "</div>" +
        '<div><div class="cc-t">' + esc(c.title) + '</div><div class="cc-d">' + esc(c.place) + "</div></div>" +
        '<div class="cc-badge' + (sv[c.id] ? "" : " todo") + '">' + (sv[c.id] ? "✓ محلولة" : "لم تُحل") + "</div>" +
        "</button>";
    });
    h += '<div class="det-note">كل قضية حوالي ٥ دقايق. تقدر تغلط — وهنقولك ليه غلط، وتقدر تجرب تاني.</div>';
    return h;
  }

  function renderCase() {
    const c = cur();
    let h = topbar("",
      '<div class="det-chips"><span class="det-chip">' + esc(c.tag) + '</span><span class="det-chip">أدلة ' + evCount() + "/" + c.spots.length + "</span>" +
      '<span class="det-chip red">تعارضات ' + foundContra() + "/" + totalContra(c) + "</span></div>");
    h += '<div class="det-h">' + esc(c.title) + "</div>";
    h += '<div class="det-sub">' + esc(c.place) + "</div>";
    h += '<div class="det-hintbox" style="margin:0 0 10px">' + esc(c.brief) + "</div>";
    h += '<div class="det-scene">' + ART[c.art]() + c.spots.map(s =>
      '<button class="det-spot' + (G.ev[s.ev] ? " found" : "") + '" data-spot="' + s.ev + '" aria-label="' + esc(s.label) + '"' +
      ' style="left:' + (s.x / 360 * 100).toFixed(2) + "%;top:" + (s.y / 250 * 100).toFixed(2) + '%"></button>').join("") + "</div>";
    h += '<div class="det-scenecap">دوس على الدواير الدهبية تفتّش المكان</div>';
    h += '<div class="det-nav">' +
      '<button class="det-navbtn" data-go="ev">' + ico("search") + " الأدلة<small>" + evCount() + " دليل</small></button>" +
      '<button class="det-navbtn" data-go="wit">' + ico("users") + " الشهود<small>" + c.suspects.length + " أشخاص</small></button>" +
      '<button class="det-navbtn gold" data-go="acc">' + ico("target") + " الاستنتاج<small>مين الفاعل؟</small></button>" +
      "</div>";
    if (G.hintUsed < hintBudget()) {
      h += '<button class="det-navbtn" data-act="hint" style="width:100%;margin-top:8px;font-size:13px">' + ico("bulb") + " تلميح (" + (hintBudget() - G.hintUsed) + ")</button>";
    }
    if (G.hint) h += '<div class="det-hintbox">' + ico("bulb") + " " + esc(G.hint) + "</div>";
    return h;
  }

  function renderEvidence() {
    const c = cur();
    const got = c.spots.map(s => s.ev).filter(e => G.ev[e]);
    let h = topbar("دفتر الأدلة", '<div class="det-chips"><span class="det-chip">' + got.length + "/" + c.spots.length + "</span></div>");
    h += '<div class="det-h">' + ico("search") + " الأدلة اللي معاك</div>";
    if (!got.length) h += '<div class="det-note" style="text-align:center">لسه مفيش أدلة. ارجع للمشهد وفتّش المكان.</div>';
    got.forEach(id => {
      const e = c.evidence[id];
      h += '<div class="det-card ev"><div class="ev-ico">' + ico(e.ic) + '</div><div><div class="det-ev-name">' + esc(e.name) +
        '</div><div class="det-ev-desc">' + esc(e.desc) + "</div></div></div>";
    });
    h += '<div class="det-nav"><button class="det-navbtn gold" data-act="back">رجوع للمشهد</button></div>';
    return h;
  }

  function renderWit() {
    const c = cur();
    let h = topbar("الشهود", '<div class="det-chips"><span class="det-chip red">تعارضات ' + foundContra() + "/" + totalContra(c) + "</span></div>");
    h += '<div class="det-h">' + ico("users") + " كلام الشهود</div>";
    h += '<div class="det-sub">كل واحد بيحكي حكايته. لو معاك دليل بيكسر كلامه، واجهه بيه.</div>';
    c.suspects.forEach(s => {
      const n = contraFor(s.id);
      h += '<button class="det-person" data-wit="' + s.id + '"><div class="pp">' + esc(s.ini) + '</div>' +
        '<div><div class="pn">' + esc(s.name) + '</div><div class="pr">' + esc(s.role) + "</div></div>" +
        (n ? '<div class="pn-badge">' + n + " تعارض</div>" : "") + "</button>";
    });
    h += '<div class="det-nav"><button class="det-navbtn gold" data-act="back">رجوع للمشهد</button></div>';
    return h;
  }

  function renderWit1(sid) {
    const c = cur();
    const s = c.suspects.find(x => x.id === sid);
    const list = c.stmts[sid] || [];
    let h = topbar("كلام " + s.name, '<div class="det-chips"><span class="det-chip">' + contraFor(sid) + " تعارض</span></div>");
    h += '<div class="det-person" style="cursor:default"><div class="pp">' + esc(s.ini) + '</div><div><div class="pn">' + esc(s.name) +
      '</div><div class="pr">' + esc(s.role) + "</div></div></div>";
    list.forEach(st => {
      const broken = !!G.contra[st.id];
      h += '<div class="det-stmt' + (broken ? " broken" : "") + '"><div class="txt">«' + esc(st.txt) + "»</div>";
      if (broken) h += '<div class="det-reveal">' + ico("check") + " " + esc(st.reveal) + "</div>";
      else h += '<button class="btnface" data-face="' + st.id + '">' + ico("search") + " واجهه بدليل</button>";
      h += "</div>";
    });
    h += '<div class="det-nav"><button class="det-navbtn gold" data-act="back">رجوع للشهود</button></div>';
    return h;
  }

  function renderAcc() {
    const c = cur();
    const needMotive = diffId() !== "easy";
    const needContra = diffId() === "hard";
    let h = topbar("الاستنتاج", '<div class="det-chips"><span class="det-chip red">تعارضات ' + foundContra() + "/" + totalContra(c) + "</span></div>");
    h += '<div class="det-h">' + ico("target") + " مين الفاعل؟</div>";
    h += '<div class="det-sub">اختار اللي الأدلة بتقول عليه — مش اللي شكله مريب.</div>';
    c.suspects.forEach(s => {
      h += '<button class="det-pick' + (G.suspect === s.id ? " det-sel" : "") + '" data-suspect="' + s.id + '">' +
        '<div class="pk-n">' + esc(s.name) + '</div><div class="pk-d">' + esc(s.role) + "</div></button>";
    });
    if (needMotive) {
      h += '<div class="det-h" style="font-size:17px;margin-top:14px">وبدافع إيه؟</div>';
      c.motives.forEach(m => {
        h += '<button class="det-pick' + (G.motive === m.id ? " det-sel" : "") + '" data-motive="' + m.id + '">' +
          '<div class="pk-d" style="color:#e2e2ea;font-size:13px">' + esc(m.txt) + "</div></button>";
      });
    }
    if (needContra) h += '<div class="det-note">في المستوى الصعب: لازم تكون كسرت كلام الفاعل بتعارضين على الأقل قبل ما تقفل القضية.</div>';
    h += '<div class="det-nav"><button class="det-navbtn gold" data-act="judge">اقفل القضية</button></div>';
    h += '<div class="det-nav"><button class="det-navbtn" data-act="back">رجوع للمشهد</button></div>';
    return h;
  }

  function renderRes() {
    const c = cur(), r = G.result;
    const acc = Math.max(10, 100 - G.wrongFace * 7 - G.wrongAcc * 20);
    let h = "";
    if (r.pass) {
      h += '<div class="det-verdict"><div class="vbig">' + ico("check") + '</div><div class="vt">قفلت القضية</div>' +
        '<div class="vs">الفاعل: ' + esc(c.suspects.find(s => s.id === c.solution.culprit).name) +
        " — دقة استنتاجك " + acc + "%</div></div>";
    } else {
      h += '<div class="det-verdict bad"><div class="vbig">' + ico("x") + '</div><div class="vt">' +
        (r.culpritOk ? "الفاعل صح، بس الدافع غلط" : "لأ… مش هو") + '</div><div class="vs">' +
        (r.culpritOk ? "الأدلة بتقول دافع تاني خالص." : esc(c.solution.clears[G.suspect] || "")) + "</div></div>";
      h += '<div class="det-card" style="border-color:rgba(240,199,94,.7)"><div class="det-ev-name">الفاعل الصح: ' +
        esc(c.suspects.find(s => s.id === c.solution.culprit).name) + '</div><div class="det-ev-desc">' +
        esc(c.suspects.find(s => s.id === c.solution.culprit).role) + "</div></div>";
    }
    h += '<div class="det-h" style="font-size:17px">الحل كامل</div>';
    h += '<div class="det-chain">' + c.solution.chain.map((t, i) =>
      '<div class="row"><div class="n">' + (i + 1) + "</div><div>" + esc(t) + "</div></div>").join("") + "</div>";
    h += '<div class="det-h" style="font-size:15px;margin-top:6px">ليه مش التانيين؟</div>';
    Object.keys(c.solution.clears).forEach(k => {
      const s = c.suspects.find(x => x.id === k);
      h += '<div class="det-card"><div class="det-ev-name">' + esc(s.name) + '</div><div class="det-ev-desc">' + esc(c.solution.clears[k]) + "</div></div>";
    });
    if (r.pass) {
      h += '<div class="det-nav"><button class="det-navbtn gold" data-act="menu">قضايا تانية</button></div>';
    } else {
      h += '<div class="det-nav"><button class="det-navbtn gold" data-act="retry">جرّب القضية تاني</button>' +
        '<button class="det-navbtn" data-act="menu">القايمة</button></div>';
    }
    return h;
  }

  function renderSheet() {
    const c = cur();
    const got = c.spots.map(s => s.ev).filter(e => G.ev[e]);
    let h = '<div class="det-sheet" data-act="closesheet"><div class="sheet-in" data-stop="1">' +
      '<div class="sheet-h">واجهه بأنهي دليل؟</div>';
    if (!got.length) h += '<div class="det-note" style="text-align:center">مفيش أدلة في إيدك.</div>';
    got.forEach(id => {
      const e = c.evidence[id];
      h += '<button class="det-pick" data-ev="' + id + '"><div class="pk-n">' + ico(e.ic) + " " + esc(e.name) + "</div></button>";
    });
    h += '<button class="det-pick" data-act="closesheet" style="text-align:center;border-color:rgba(224,96,96,.5)">إلغاء</button>';
    h += "</div></div>";
    return h;
  }

  function render() {
    const body = $("detBody");
    if (!body) return;
    let h = '<div class="det-wrap">';
    if (!G) h += renderMenu();
    else if (G.view === "res") h += renderRes();
    else if (G.view === "ev") h += renderEvidence();
    else if (G.view === "wit") h += renderWit();
    else if (G.view === "wit1") h += renderWit1(G.sid);
    else if (G.view === "acc") h += renderAcc();
    else h += renderCase();
    h += "</div>";
    if (sheet) h += renderSheet();
    body.innerHTML = h;
    body.scrollTop = 0;
  }

  /* ---------------- actions ---------------- */
  function startCase(id) {
    G = { id: id, ev: {}, contra: {}, wrongFace: 0, wrongAcc: 0, suspect: null, motive: null, view: "case", hintUsed: 0, hint: "", sid: null, result: null };
    sheet = null;
    snd(520, 0.06, "sine", 0.05);
    render();
  }

  function spot(evId) {
    const c = cur();
    if (G.ev[evId]) { toast("الدليل ده معاك: " + c.evidence[evId].name); return; }
    G.ev[evId] = 1;
    good();
    toast("دليل جديد: " + c.evidence[evId].name);
    render();
  }

  function tryBreak(stmtId, evId) {
    const st = stmtById(stmtId);
    if (!st || G.contra[stmtId]) return;
    if (st.breakBy === evId) {
      G.contra[stmtId] = 1;
      snd(523, 0.09, "sine", 0.07); snd(784, 0.12, "sine", 0.07, 0.1);
      toast("تعارض! كلامه اتكسر");
    } else if (!st.breakBy) {
      toast("كلامه متطابق مع اللي في إيدك — مفيش تعارض هنا");
      snd(400, 0.1, "sine", 0.05);
    } else {
      G.wrongFace++;
      bad();
      toast("الدليل ده مش بيكسر كلامه");
    }
    sheet = null;
    render();
  }

  function hint() {
    const c = cur();
    if (G.hintUsed >= hintBudget()) { toast("مفيش تلميحات في المستوى ده"); return; }
    G.hint = c.hints[Math.min(G.hintUsed, c.hints.length - 1)];
    G.hintUsed++;
    click();
    render();
  }

  function judge() {
    const c = cur(), sol = c.solution;
    if (!G.suspect) { toast("اختار مين الفاعل الأول"); return; }
    if (diffId() !== "easy" && !G.motive) { toast("اختار الدافع كمان"); return; }
    if (diffId() === "hard" && contraFor(sol.culprit) < 2) {
      toast("لسه مش معاك اللي يثبت كلامك — واجه كلام المشتبهين بالأدلة الأول");
      bad();
      return;
    }
    const culpritOk = G.suspect === sol.culprit;
    const motiveOk = G.motive === sol.motive;
    const pass = culpritOk && (diffId() === "easy" || motiveOk);
    if (!pass) G.wrongAcc++;
    if (pass) { markSolved(c.id); [523, 659, 784, 1046].forEach((f, i) => snd(f, 0.12, "sine", 0.07, i * 0.11)); }
    else { snd(300, 0.2, "triangle", 0.08); snd(200, 0.26, "triangle", 0.07, 0.18); }
    G.result = { pass: pass, culpritOk: culpritOk, motiveOk: motiveOk };
    G.view = "res";
    render();
  }

  function act(a) {
    click();
    if (a === "games") { G = null; showScreen("games"); return; }
    if (a === "back") {
      if (!G) { showScreen("games"); return; }
      if (G.view === "wit1") { G.view = "wit"; render(); return; }
      if (G.view === "ev" || G.view === "wit" || G.view === "acc") { G.view = "case"; render(); return; }
      G = null; render(); return;
    }
    if (a === "menu") { G = null; render(); return; }
    if (a === "retry") { startCase(G.id); return; }
    if (a === "hint") { hint(); return; }
    if (a === "judge") { judge(); return; }
    if (a === "closesheet") { sheet = null; render(); return; }
  }

  function onClick(ev) {
    const t = ev.target.closest("[data-spot],[data-case],[data-diff],[data-go],[data-wit],[data-face],[data-ev],[data-suspect],[data-motive],[data-act]");
    if (!t) return;
    if (t.hasAttribute("data-stop")) return;
    if (t.hasAttribute("data-spot")) { spot(t.getAttribute("data-spot")); return; }
    if (t.hasAttribute("data-case")) { startCase(t.getAttribute("data-case")); return; }
    if (t.hasAttribute("data-diff")) { localStorage.setItem(DIFF_KEY, t.getAttribute("data-diff")); click(); render(); return; }
    if (t.hasAttribute("data-go")) { G.view = t.getAttribute("data-go"); click(); render(); return; }
    if (t.hasAttribute("data-wit")) { G.view = "wit1"; G.sid = t.getAttribute("data-wit"); click(); render(); return; }
    if (t.hasAttribute("data-face")) { sheet = { stmtId: t.getAttribute("data-face") }; click(); render(); return; }
    if (t.hasAttribute("data-ev")) { const sid = sheet && sheet.stmtId; sheet = null; if (sid) tryBreak(sid, t.getAttribute("data-ev")); return; }
    if (t.hasAttribute("data-suspect")) { G.suspect = t.getAttribute("data-suspect"); click(); render(); return; }
    if (t.hasAttribute("data-motive")) { G.motive = t.getAttribute("data-motive"); click(); render(); return; }
    if (t.hasAttribute("data-act")) { act(t.getAttribute("data-act")); return; }
  }

  function open() {
    G = null; sheet = null;
    render();
    showScreen("det");
  }

  function init() {
    const el = $("det");
    if (el && !el._detWired) { el._detWired = 1; el.addEventListener("click", onClick); }
  }

  return {
    open: open, init: init,
    _start: startCase, _state: () => G, _cases: () => CASES, _spot: spot, _break: tryBreak,
    _judge: judge, _act: act, _render: render
  };
})();
