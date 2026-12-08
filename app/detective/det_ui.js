/* ================= خبير التحقيق — الشاشات ================= */
window.DET_MAKE_UI = function (env) {
  const { esc, ico, CASES, ART, DIFFS, solvedMap, diffId, diffObj, hintBudget } = env;
  const G = new Proxy({}, { get: (t, k) => env.G[k], set: (t, k, v) => { env.G[k] = v; return true; }, has: (t, k) => k in env.G }),
    cur = env.cur, evCount = env.evCount, foundContra = env.foundContra,
    totalContra = env.totalContra, contraFor = env.contraFor;

  const topbar = (title, extra) => '<div class="det-topbar"><button class="back" data-act="back">‹ رجوع</button>' +
    (title ? '<div style="font-weight:900;font-size:13.5px;color:#f0c75e">' + esc(title) + "</div>" : "") + (extra || "") + "</div>";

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
    h += '<div class="det-note">كل قضية حوالي ٥ دقايق. دوس على أي دليل أو أي شاهد عشان تقرا النص كامل. تقدر تغلط — وهنقولك ليه غلط، وتقدر تجرب تاني.</div>';
    return h;
  }

  function renderCase() {
    const c = cur();
    const marks = (env.marks(c) || {});
    let h = topbar("",
      '<div class="det-chips"><span class="det-chip">' + esc(c.tag) + '</span><span class="det-chip">أدلة ' + evCount() + "/" + c.spots.length + "</span>" +
      '<span class="det-chip red">تعارضات ' + foundContra() + "/" + totalContra(c) + "</span></div>");
    h += '<div class="det-h">' + esc(c.title) + "</div>";
    h += '<div class="det-sub">' + esc(c.place) + "</div>";
    h += '<div class="det-hintbox" style="margin:0 0 10px">' + esc(c.brief) + "</div>";
    h += '<div class="det-scene">' + env.art(c.art) + c.spots.map(s => {
      const p = marks[s.ev] || [s.x, s.y];
      return '<button class="det-spot' + (G.ev[s.ev] ? " found" : "") + '" data-spot="' + s.ev + '" aria-label="' + esc(s.label) + '"' +
        ' style="left:' + (p[0] / 360 * 100).toFixed(2) + "%;top:" + (p[1] / 250 * 100).toFixed(2) + '%"></button>';
    }).join("") + "</div>";
    h += '<div class="det-scenecap">دوس على الدواير الدهبية تفتّش المكان — والدوس تاني على أي دليل معاك بيفتح نصه كامل</div>';
    h += '<div class="det-nav">' +
      '<button class="det-navbtn" data-go="ev">' + ico("search") + " الأدلة<small>" + evCount() + " دليل</small></button>" +
      '<button class="det-navbtn" data-go="wit">' + ico("users") + " الشهود<small>" + (c.suspects.length + (c.witnesses || []).length) + " أشخاص</small></button>" +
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
      h += '<button class="det-card ev evbtn" data-evd="' + id + '"><div class="ev-ico">' + ico(e.ic) + '</div><div><div class="det-ev-name">' + esc(e.name) +
        '</div><div class="det-ev-desc">' + esc(e.desc) + '</div><div class="det-ev-more">اقرا التفاصيل كاملة ›</div></div></button>';
    });
    h += '<div class="det-nav"><button class="det-navbtn gold" data-act="back">رجوع للمشهد</button></div>';
    return h;
  }

  function renderEvDetail() {
    const c = cur(), e = c.evidence[G.evSel];
    if (!e) return renderEvidence();
    let h = topbar("دليل", '<div class="det-chips"><span class="det-chip">' + esc(c.tag) + "</span></div>");
    h += '<div class="det-evd"><div class="det-evd-h"><span class="det-evd-ico">' + ico(e.ic) + "</span><span>" + esc(e.name) + "</span></div>";
    if (e.doc) {
      h += '<div class="det-doc"><div class="det-doc-h">' + esc(e.doc.title) + "</div>" +
        e.doc.lines.map(l => '<div class="det-doc-l">' + esc(l) + "</div>").join("") + "</div>";
    }
    h += '<div class="det-evd-sub">ملاحظة المحقق</div><div class="det-evd-desc">' + esc(e.desc) + "</div></div>";
    h += '<div class="det-nav"><button class="det-navbtn gold" data-act="back">رجوع</button></div>';
    return h;
  }

  function personRow(s, badge, attr) {
    return '<button class="det-person" ' + attr + '="' + s.id + '"><div class="pp">' + esc(s.ini) + '</div>' +
      '<div><div class="pn">' + esc(s.name) + '</div><div class="pr">' + esc(s.role) + "</div></div>" +
      (badge ? '<div class="pn-badge">' + badge + "</div>" : "") + "</button>";
  }

  function renderWit() {
    const c = cur();
    let h = topbar("الشهود", '<div class="det-chips"><span class="det-chip red">تعارضات ' + foundContra() + "/" + totalContra(c) + "</span></div>");
    h += '<div class="det-h">' + ico("users") + " كلام الشهود</div>";
    h += '<div class="det-sub">دوس على أي شخص تقرا إفادته كاملة. لو معاك دليل بيكسر كلامه، واجهه بيه.</div>';
    c.suspects.forEach(s => {
      const n = contraFor(s.id);
      h += personRow(s, n ? n + " تعارض" : "", "data-wit");
    });
    (c.witnesses || []).forEach(s => {
      const n = contraFor(s.id);
      h += personRow(s, n ? n + " تعارض" : "شاهد", "data-wit");
    });
    h += '<div class="det-nav"><button class="det-navbtn gold" data-act="back">رجوع للمشهد</button></div>';
    return h;
  }

  function renderWit1(sid) {
    const c = cur();
    const s = c.suspects.concat(c.witnesses || []).find(x => x.id === sid);
    const list = c.stmts[sid] || [];
    const say = (c.witSay || {})[sid];
    let h = topbar("إفادة " + s.name, '<div class="det-chips"><span class="det-chip">' + contraFor(sid) + " تعارض</span></div>");
    h += '<div class="det-person" style="cursor:default"><div class="pp">' + esc(s.ini) + '</div><div><div class="pn">' + esc(s.name) +
      '</div><div class="pr">' + esc(s.role) + "</div></div></div>";
    if (say) h += '<div class="det-say">«' + esc(say) + "»</div>";
    list.forEach(st => {
      const broken = !!G.contra[st.id];
      h += '<div class="det-stmt' + (broken ? " broken" : "") + '"><div class="txt">«' + esc(st.txt) + "»</div>";
      if (broken) h += '<div class="det-reveal">' + ico("check") + " " + esc(st.reveal) + "</div>";
      else h += '<button class="btnface" data-face="' + st.id + '">' + ico("search") + " واجهه بدليل أو بشهادة</button>";
      h += "</div>";
    });
    h += '<div class="det-nav"><button class="det-navbtn gold" data-act="back">رجوع للشهود</button></div>';
    return h;
  }

  function renderAcc() {
    const c = cur();
    const needMotive = diffId() !== "easy", needContra = diffId() === "hard";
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
        '<div class="vs">الفاعل: ' + esc(c.suspects.find(s => s.id === c.solution.culprit).name) + " — دقة استنتاجك " + acc + "%</div></div>";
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
    if (r.pass) h += '<div class="det-nav"><button class="det-navbtn gold" data-act="menu">قضايا تانية</button></div>';
    else h += '<div class="det-nav"><button class="det-navbtn gold" data-act="retry">جرّب القضية تاني</button>' +
      '<button class="det-navbtn" data-act="menu">القايمة</button></div>';
    return h;
  }

  function renderSheet() {
    const c = cur();
    const got = c.spots.map(s => s.ev).filter(e => G.ev[e]);
    const heard = env.heardList(c);
    let h = '<div class="det-sheet" data-act="closesheet"><div class="sheet-in" data-stop="1">' +
      '<div class="sheet-h">واجهه بإيه؟</div>';
    h += '<div class="sheet-sec">أدلة معاك</div>';
    if (!got.length) h += '<div class="det-note" style="text-align:center">مفيش أدلة في إيدك.</div>';
    got.forEach(id => {
      const e = c.evidence[id];
      h += '<div class="sheet-row"><button class="det-pick" data-ev="' + id + '"><div class="pk-n">' + ico(e.ic) + " " + esc(e.name) + "</div></button>" +
        '<button class="readbtn" data-evread="' + id + '">اقرا</button></div>';
    });
    if (heard.length) {
      h += '<div class="sheet-sec">شهادات سمعتها</div>';
      heard.forEach(st => {
        const who = env.whoSaid(st.id);
        h += '<div class="sheet-row"><button class="det-pick" data-ev="st:' + st.id + '"><div class="pk-n">' + ico("users") + " " + esc(who) +
          '</div><div class="pk-d">«' + esc(st.txt) + "»</div></button></div>";
      });
    }
    h += '<button class="det-pick" data-act="closesheet" style="text-align:center;border-color:rgba(224,96,96,.5)">إلغاء</button>';
    h += "</div></div>";
    return h;
  }

  function render() {
    const body = document.getElementById("detBody");
    if (!body) return;
    let h = '<div class="det-wrap">';
    if (!G.on) h += renderMenu();
    else if (G.view === "res") h += renderRes();
    else if (G.view === "ev") h += renderEvidence();
    else if (G.view === "evd") h += renderEvDetail();
    else if (G.view === "wit") h += renderWit();
    else if (G.view === "wit1") h += renderWit1(G.sid);
    else if (G.view === "acc") h += renderAcc();
    else h += renderCase();
    h += "</div>";
    if (env.sheetOpen()) h += renderSheet();
    body.innerHTML = h;
    body.scrollTop = 0;
    const w = document.querySelector("#det .det-wrap");
    if (w && w.scrollIntoView) w.scrollIntoView({ block: "start" });
  }

  return { render, renderSheet };
};
