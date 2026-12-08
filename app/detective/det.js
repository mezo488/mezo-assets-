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
    folder: '<path d="M3.6 6.4h6l1.8 2.4h9v9.6H3.6z"/>',
    money: '<rect x="2.8" y="6.6" width="18.4" height="11" rx="1.8"/><circle cx="12" cy="12" r="2.8"/><path d="M6.4 9.6v4.8M17.6 9.6v4.8"/>'
  };
  const ico = n => '<svg class="det-i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[n] || ICONS.search) + "</svg>";

  const B = () => window.MEZO || null;
  const showScreen = id => { const b = B(); if (b && b.show) return b.show(id); document.querySelectorAll(".screen").forEach(e => e.classList.toggle("on", e.id === id)); };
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
    { id: "hard", label: "صعب", note: "من غير تلميحات، ولازم تكسر كلام الفاعل بتعارضين" }
  ];
  const diffId = () => { const d = localStorage.getItem(DIFF_KEY); return DIFFS.some(x => x.id === d) ? d : "easy"; };
  const diffObj = () => DIFFS.find(x => x.id === diffId());
  const hintBudget = () => (diffId() === "easy" ? 3 : diffId() === "medium" ? 1 : 0);

  let G = { on: false, view: "menu" };
  let sheet = null;
  const caseOf = id => CASES.find(c => c.id === id);
  const cur = () => caseOf(G.id);
  const allStmts = c => Object.keys(c.stmts).reduce((a, k) => a.concat(c.stmts[k]), []);
  const totalContra = c => allStmts(c).filter(s => s.breakBy).length;
  const foundContra = () => Object.keys(G.contra || {}).length;
  const contraFor = sid => ((cur().stmts[sid] || []).filter(s => s.breakBy && G.contra[s.id])).length;
  const stmtById = id => allStmts(cur()).find(s => s.id === id);
  const evCount = () => Object.keys(G.ev).length;
  const allPeople = c => c.suspects.concat(c.witnesses || []);
  const ownerOf = sid => { const c = cur(); return allPeople(c).find(p => (c.stmts[p.id] || []).some(s => s.id === sid)); };
  const whoSaid = sid => { const p = ownerOf(sid); return p ? p.name : ""; };

  const artCache = {};
  function artOf(name) {
    if (!artCache[name]) {
      const a = ART[name] ? ART[name]() : "";
      artCache[name] = (typeof a === "string") ? { svg: a, marks: {} } : (a || { svg: "", marks: {} });
    }
    return artCache[name];
  }
  const artSvg = name => artOf(name).svg;
  const artMarks = c => artOf(c.art).marks || {};

  function heardList(c) {
    const out = [];
    allStmts(c).forEach(st => {
      if (!G.heard[st.id]) return;
      if (st.breakBy && G.contra[st.id]) return;
      const owner = allPeople(c).find(p => (c.stmts[p.id] || []).some(s => s.id === st.id));
      if (!owner || owner.id === G.sid) return;
      out.push(st);
    });
    return out;
  }

  const env = {
    esc, ico, CASES, ART, DIFFS, solvedMap, diffId, diffObj, hintBudget,
    get G() { return G; }, cur, evCount, foundContra, totalContra, contraFor,
    art: artSvg, marks: artMarks, heardList, whoSaid,
    sheetOpen: () => !!sheet
  };
  const UI = window.DET_MAKE_UI(env);
  const render = () => UI.render();

  /* ---------------- actions ---------------- */
  function startCase(id) {
    G = { on: true, id: id, ev: {}, contra: {}, heard: {}, wrongFace: 0, wrongAcc: 0, suspect: null, motive: null,
      view: "case", hintUsed: 0, hint: "", sid: null, evSel: null, evdBack: null, result: null };
    sheet = null;
    snd(520, 0.06, "sine", 0.05);
    render();
  }

  function openEv(id, back) {
    G.evSel = id; G.view = "evd"; G.evdBack = back || "case"; sheet = null; click(); render();
  }

  function spot(evId) {
    const c = cur();
    if (G.ev[evId]) { openEv(evId, "case"); return; }
    G.ev[evId] = 1;
    good();
    toast("دليل جديد: " + c.evidence[evId].name + " — دوس عليه تاني تقرا نصه");
    G.evSel = evId; G.view = "evd"; G.evdBack = "case"; sheet = null;
    render();
  }

  function tryBreak(stmtId, ref) {
    const st = stmtById(stmtId);
    if (!st || G.contra[stmtId]) return;
    if (st.breakBy === ref) {
      G.contra[stmtId] = 1;
      snd(523, 0.09, "sine", 0.07); snd(784, 0.12, "sine", 0.07, 0.1);
      toast("تعارض! كلامه اتكسر");
    } else if (!st.breakBy) {
      toast("كلامه متطابق مع اللي في إيدك — مفيش تعارض هنا");
      snd(400, 0.1, "sine", 0.05);
    } else {
      G.wrongFace++;
      bad();
      toast("ده مش بيكسر كلامه");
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
      bad(); return;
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
    if (a === "games") { G = { on: false, view: "menu" }; showScreen("games"); return; }
    if (a === "back") {
      if (!G.on) { showScreen("games"); return; }
      if (G.view === "evd") {
        if (G.evdBack === "sheet" && G.sheetStmt) { G.view = "wit1"; G.evdBack = null; sheet = { stmtId: G.sheetStmt }; render(); return; }
        G.view = G.evdBack || "case"; G.evdBack = null; render(); return;
      }
      if (G.view === "wit1") { G.view = "wit"; G.sid = null; render(); return; }
      if (G.view === "ev" || G.view === "wit" || G.view === "acc") { G.view = "case"; render(); return; }
      G = { on: false, view: "menu" }; render(); return;
    }
    if (a === "menu") { G = { on: false, view: "menu" }; sheet = null; render(); return; }
    if (a === "retry") { startCase(G.id); return; }
    if (a === "hint") { hint(); return; }
    if (a === "judge") { judge(); return; }
    if (a === "closesheet") { sheet = null; render(); return; }
  }

  function openWit(sid) {
    G.view = "wit1"; G.sid = sid;
    (cur().stmts[sid] || []).forEach(s => { G.heard[s.id] = 1; });
    click(); render();
  }

  function onClick(ev) {
    const t = ev.target.closest("[data-spot],[data-case],[data-diff],[data-go],[data-wit],[data-face],[data-ev],[data-evread],[data-evd],[data-suspect],[data-motive],[data-act]");
    if (!t) return;
    if (t.hasAttribute("data-stop")) return;
    if (t.hasAttribute("data-spot")) { spot(t.getAttribute("data-spot")); return; }
    if (t.hasAttribute("data-case")) { startCase(t.getAttribute("data-case")); return; }
    if (t.hasAttribute("data-diff")) { localStorage.setItem(DIFF_KEY, t.getAttribute("data-diff")); click(); render(); return; }
    if (t.hasAttribute("data-go")) { G.view = t.getAttribute("data-go"); click(); render(); return; }
    if (t.hasAttribute("data-wit")) { openWit(t.getAttribute("data-wit")); return; }
    if (t.hasAttribute("data-evd")) { openEv(t.getAttribute("data-evd"), "ev"); return; }
    if (t.hasAttribute("data-face")) { sheet = { stmtId: t.getAttribute("data-face") }; click(); render(); return; }
    if (t.hasAttribute("data-evread")) {
      G.sheetStmt = sheet && sheet.stmtId;
      openEv(t.getAttribute("data-evread"), "sheet"); return;
    }
    if (t.hasAttribute("data-ev")) {
      const sid = sheet && sheet.stmtId; sheet = null;
      if (sid) tryBreak(sid, t.getAttribute("data-ev"));
      return;
    }
    if (t.hasAttribute("data-suspect")) { G.suspect = t.getAttribute("data-suspect"); click(); render(); return; }
    if (t.hasAttribute("data-motive")) { G.motive = t.getAttribute("data-motive"); click(); render(); return; }
    if (t.hasAttribute("data-act")) { act(t.getAttribute("data-act")); return; }
  }

  function open() { G = { on: false, view: "menu" }; sheet = null; render(); showScreen("det"); }

  function init() {
    const el = $("det");
    if (el && !el._detWired) { el._detWired = 1; el.addEventListener("click", onClick); }
  }

  return {
    open: open, init: init,
    _start: startCase, _state: () => G, _cases: () => CASES, _spot: spot, _break: tryBreak,
    _judge: judge, _act: act, _render: render, _openWit: openWit, _openEv: openEv,
    _sheet: () => sheet, _setSheet: s => { sheet = s; }
  };
})();
