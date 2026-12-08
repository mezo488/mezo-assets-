/* ================= خبير التحقيق — محرك رسم المشاهد (خامات وإضاءة) ================= */
window.DET_RICH = (function () {
  let seed = 7;
  const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
  const sr = s => { seed = s; };
  const PAL = ["#2c3a68", "#3a3160", "#24405c", "#4a3a26", "#2f4a44", "#5a3a3a", "#33406f", "#6b5424", "#3d2f52", "#26505a", "#7a5c2a", "#3b4a2f"];
  const pick = () => PAL[Math.floor(rnd() * PAL.length)];

  const DEFS = `<defs>
    <linearGradient id="rW" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="176"><stop offset="0" stop-color="#1a2444"/><stop offset=".55" stop-color="#141c38"/><stop offset="1" stop-color="#0d1326"/></linearGradient>
    <linearGradient id="rF" gradientUnits="userSpaceOnUse" x1="0" y1="168" x2="0" y2="250"><stop offset="0" stop-color="#1b2234"/><stop offset=".45" stop-color="#141a2a"/><stop offset="1" stop-color="#080c16"/></linearGradient>
    <linearGradient id="rSteel" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6d7aa2"/><stop offset=".3" stop-color="#3d4a72"/><stop offset=".66" stop-color="#232d4c"/><stop offset="1" stop-color="#12182a"/></linearGradient>
    <linearGradient id="rSteel2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#55638a"/><stop offset=".5" stop-color="#333d5e"/><stop offset="1" stop-color="#161d30"/></linearGradient>
    <linearGradient id="rWood" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#7a5429"/><stop offset=".42" stop-color="#4d3418"/><stop offset="1" stop-color="#23150a"/></linearGradient>
    <linearGradient id="rWoodL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a57a3f"/><stop offset=".55" stop-color="#7a5628"/><stop offset="1" stop-color="#412a12"/></linearGradient>
    <linearGradient id="rGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fdf0bf"/><stop offset=".4" stop-color="#d9b345"/><stop offset="1" stop-color="#6f5413"/></linearGradient>
    <linearGradient id="rFab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#35456f"/><stop offset=".6" stop-color="#1d2744"/><stop offset="1" stop-color="#10182c"/></linearGradient>
    <linearGradient id="rPaper" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3eedd"/><stop offset=".7" stop-color="#ded7bf"/><stop offset="1" stop-color="#bfb79e"/></linearGradient>
    <linearGradient id="rPaint" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#33456f"/><stop offset=".5" stop-color="#22304e"/><stop offset="1" stop-color="#141d33"/></linearGradient>
    <linearGradient id="rCar" x1="0" y1="0" x2=".2" y2="1"><stop offset="0" stop-color="#4a5f92"/><stop offset=".28" stop-color="#2d3d63"/><stop offset=".62" stop-color="#1b2540"/><stop offset="1" stop-color="#0d1424"/></linearGradient>
    <linearGradient id="rChrome" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cfd8ee"/><stop offset=".5" stop-color="#7e8cb4"/><stop offset="1" stop-color="#2b3552"/></linearGradient>
    <radialGradient id="rCone" cx=".5" cy="0" r=".95"><stop offset="0" stop-color="#ffd88a" stop-opacity=".38"/><stop offset=".45" stop-color="#ffcf7a" stop-opacity=".13"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>
    <radialGradient id="rPool" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd88a" stop-opacity=".34"/><stop offset=".55" stop-color="#ffcf7a" stop-opacity=".10"/><stop offset="1" stop-color="#ffcf7a" stop-opacity="0"/></radialGradient>
    <radialGradient id="rBulb" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fffbe8" stop-opacity=".95"/><stop offset=".4" stop-color="#ffe6a8" stop-opacity=".45"/><stop offset="1" stop-color="#ffd88a" stop-opacity="0"/></radialGradient>
    <radialGradient id="rVig" cx=".5" cy=".42" r=".82"><stop offset=".42" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".62"/></radialGradient>
    <linearGradient id="rGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3c6288" stop-opacity=".9"/><stop offset=".4" stop-color="#0e1830" stop-opacity=".95"/><stop offset="1" stop-color="#2a4a6e" stop-opacity=".8"/></linearGradient>
  </defs>`;

  const S = inner => `<svg viewBox="0 0 360 250" xmlns="http://www.w3.org/2000/svg"><rect width="360" height="250" fill="#070b15"/>${DEFS}${inner}<rect width="360" height="250" fill="url(#rVig)"/></svg>`;

  /* ---------- الحيطة: بانوهات + عتبة خشب + ظل السقف ---------- */
  const wall = h => {
    let o = `<rect width="360" height="${h}" fill="url(#rW)"/>
      <rect width="360" height="16" fill="#04070e" opacity=".5"/>
      <rect width="360" height="16" fill="none" stroke="#2b3550" stroke-width=".8" opacity=".25"/>`;
    const panels = [[16, 94], [130, 100], [250, 92]];
    for (const p of panels) {
      o += `<rect x="${p[0]}" y="30" width="${p[1]}" height="${h - 70}" fill="none" stroke="#070c18" stroke-width="1.6" opacity=".55"/>
        <rect x="${p[0] + 1.4}" y="31.4" width="${p[1] - 2.8}" height="1" fill="#3a4877" opacity=".3"/>
        <rect x="${p[0] + 1.4}" y="31.4" width="1" height="${h - 73}" fill="#3a4877" opacity=".18"/>`;
    }
    o += `<rect y="${h - 11}" width="360" height="11" fill="url(#rWood)"/>${grain(0, h - 11, 360, 11, 5)}
      <rect y="${h - 11}" width="360" height="1.5" fill="#b08544" opacity=".35"/>
      <rect y="${h - 3}" width="360" height="3" fill="#05080f" opacity=".75"/>`;
    return o;
  };

  /* ---------- الأرضية: ألواح بمنظور + بركة نور ---------- */
  const floor = y => {
    let o = `<rect y="${y}" width="360" height="${250 - y}" fill="url(#rF)"/>
      <clipPath id="rFC"><rect y="${y}" width="360" height="${250 - y}"/></clipPath>
      <g clip-path="url(#rFC)">`;
    for (let i = -7; i <= 7; i++) {
      const bx = 180 + i * 62;
      o += `<path d="M180 ${y - 46} L${bx} 250" stroke="#05080f" stroke-width="1.1" opacity=".55"/>`;
      o += `<path d="M${181.2} ${y - 46} L${bx + 1.6} 250" stroke="#26304a" stroke-width=".6" opacity=".3"/>`;
    }
    for (let i = 0; i < 4; i++) {
      const yy = y + 12 + i * i * 5 + i * 8;
      o += `<path d="M0 ${yy} H360" stroke="#05080f" stroke-width="1" opacity="${(0.5 - i * 0.08).toFixed(2)}"/>`;
    }
    o += `</g><path d="M0 ${y} H360" stroke="#d4af37" stroke-width="1.2" opacity=".38"/>`;
    return o;
  };

  /* ---------- النجفة/اللمبة: هالة + مخروط + بركة نور ---------- */
  const lamp = (x, y, ty, spread) => {
    const w = spread || 62;
    return `<ellipse cx="${x}" cy="${y + 26}" rx="52" ry="46" fill="url(#rPool)" opacity=".5"/>
      <path d="M${x} 0 v${y - 12}" stroke="#3c4560" stroke-width="1.4"/>
      <path d="M${x} 0 v${y - 12}" stroke="#8f9dc4" stroke-width=".5" opacity=".5"/>
      <path d="M${x - 14} ${y - 12} h28 l-5 12 h-18 z" fill="url(#rSteel)" stroke="#0a0e1a" stroke-width=".7"/>
      <path d="M${x - 14} ${y - 12} h28" stroke="#aab6d6" stroke-width=".7" opacity=".5"/>
      <ellipse cx="${x}" cy="${y}" rx="9" ry="3.6" fill="#fffdf0"/>
      <circle cx="${x}" cy="${y + 1}" r="17" fill="url(#rBulb)"/>
      <path d="M${x - w} ${ty} L${x - 13} ${y} h26 L${x + w} ${ty} Z" fill="url(#rCone)"/>
      <path d="M${x - w * .55} ${ty} L${x - 9} ${y + 2} h18 L${x + w * .55} ${ty} Z" fill="url(#rCone)" opacity=".7"/>
      <ellipse cx="${x}" cy="${ty + 10}" rx="${w * 1.05}" ry="${w * .34}" fill="url(#rPool)"/>
      <ellipse cx="${x}" cy="${ty + 6}" rx="${w * .5}" ry="${w * .14}" fill="#ffe6a8" opacity=".10"/>`;
  };

  const contact = (x, y, rx, op) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.14}" fill="#04060d" opacity="${(op || .5) * 0.8}"/>
    <ellipse cx="${x}" cy="${y}" rx="${rx * 0.55}" ry="${rx * 0.07}" fill="#000" opacity="${(op || .5) * 0.6}"/>`;

  const grain = (x, y, w, h, s) => {
    sr(s || 11);
    let o = "";
    for (let i = 0; i < 9; i++) {
      const yy = y + 3 + (h - 6) * (i / 9) + rnd() * 2;
      let d = "M" + x + " " + yy.toFixed(1);
      const steps = 4;
      for (let k = 1; k <= steps; k++) {
        const xx = x + (w * k) / steps;
        d += " Q" + (xx - w / (steps * 2)).toFixed(1) + " " + (yy + (rnd() - .5) * 2.4).toFixed(1) + " " + xx.toFixed(1) + " " + (yy + (rnd() - .5) * 1.6).toFixed(1);
      }
      o += `<path d="${d}" stroke="#1a0f06" stroke-width="${(0.5 + rnd() * 0.7).toFixed(1)}" fill="none" opacity="${(0.22 + rnd() * 0.3).toFixed(2)}"/>`;
    }
    for (let i = 0; i < 4; i++) {
      const yy = y + 4 + (h - 8) * rnd();
      o += `<path d="M${x} ${yy.toFixed(1)} H${x + w}" stroke="#c79a52" stroke-width=".4" opacity=".12"/>`;
    }
    return o;
  };

  const wood = (x, y, w, h, s) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#rWood)"/>${grain(x, y, w, h, s)}
    <rect x="${x}" y="${y}" width="${w}" height="1.4" fill="#c79a52" opacity=".35"/>
    <rect x="${x}" y="${y + h - 1.6}" width="${w}" height="1.6" fill="#000" opacity=".4"/>`;

  const steel = (x, y, w, h, rivets) => {
    let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#rSteel)"/>
      <rect x="${x}" y="${y}" width="${w}" height="1.4" fill="#aab6d6" opacity=".4"/>
      <rect x="${x}" y="${y + h - 1.8}" width="${w}" height="1.8" fill="#060a14" opacity=".65"/>
      <rect x="${x + w - 1.6}" y="${y}" width="1.6" height="${h}" fill="#060a14" opacity=".45"/>`;
    if (rivets) {
      o += `<circle cx="${x + 2.6}" cy="${y + 3}" r="1" fill="#c3cee6" opacity=".5"/><circle cx="${x + w - 4}" cy="${y + 3}" r="1" fill="#c3cee6" opacity=".5"/>`;
    }
    return o;
  };

  const fabric = (x, y, w, h) => {
    let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(4, h / 2)}" fill="url(#rFab)"/>`;
    for (let i = 0; i < 14; i++) {
      const yy = y + 2 + (h - 4) * (i / 14);
      o += `<path d="M${x + 1} ${yy.toFixed(1)} H${x + w - 1}" stroke="#5a6f9e" stroke-width=".5" opacity=".15"/>`;
    }
    for (let i = 0; i < 9; i++) {
      const xx = x + 2 + (w - 4) * (i / 9);
      o += `<path d="M${xx.toFixed(1)} ${y + 1} V${y + h - 1}" stroke="#0c1424" stroke-width=".4" opacity=".18"/>`;
    }
    return o + `<rect x="${x}" y="${y}" width="${w}" height="1.4" fill="#8b9cc6" opacity=".25"/>
      <rect x="${x}" y="${y + h - 1.6}" width="${w}" height="1.6" fill="#05080f" opacity=".5"/>`;
  };

  /* ---------- رفوف كتب: ظهر غامق + ذهب + ظل ---------- */
  const books = (x, y, w, h, rows, s) => {
    sr(s || 3);
    let o = `<rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="${h + 6}" fill="#100b06" opacity=".95"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#0d0a07"/>`;
    const rh = h / rows;
    for (let r = 0; r < rows; r++) {
      let bx = x + 3;
      const base = y + rh * (r + 1) - 2;
      o += `<rect x="${x}" y="${(y + rh * r).toFixed(1)}" width="${w}" height="${rh.toFixed(1)}" fill="#08060a" opacity=".55"/>`;
      while (bx < x + w - 5) {
        const bw = 4 + rnd() * 4.5, bh = rh * (0.62 + rnd() * 0.3);
        const col = pick();
        o += `<rect x="${bx.toFixed(1)}" y="${(base - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="${col}"/>`;
        o += `<rect x="${bx.toFixed(1)}" y="${(base - bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${(bh * .18).toFixed(1)}" fill="#000" opacity=".25"/>`;
        o += `<rect x="${bx.toFixed(1)}" y="${(base - bh + 1).toFixed(1)}" width="${bw.toFixed(1)}" height=".9" fill="#e6c86a" opacity=".55"/>`;
        o += `<rect x="${bx.toFixed(1)}" y="${(base - 2.4).toFixed(1)}" width="${bw.toFixed(1)}" height=".9" fill="#e6c86a" opacity=".45"/>`;
        o += `<rect x="${(bx + bw - .9).toFixed(1)}" y="${(base - bh).toFixed(1)}" width=".9" height="${bh.toFixed(1)}" fill="#000" opacity=".45"/>`;
        o += `<rect x="${(bx + .5).toFixed(1)}" y="${(base - bh).toFixed(1)}" width=".5" height="${bh.toFixed(1)}" fill="#fff" opacity=".07"/>`;
        bx += bw + 0.6;
      }
      o += `<rect x="${x}" y="${(y + rh * (r + 1)).toFixed(1)}" width="${w}" height="2.6" fill="url(#rWoodL)"/>
        <rect x="${x}" y="${(y + rh * (r + 1) + 2.6).toFixed(1)}" width="${w}" height="1.4" fill="#000" opacity=".55"/>
        <rect x="${x}" y="${(y + rh * (r + 1)).toFixed(1)}" width="${w}" height=".8" fill="#c79a52" opacity=".35"/>`;
    }
    o += `<rect x="${x - 3}" y="${y - 3}" width="3" height="${h + 6}" fill="url(#rWoodL)"/><rect x="${x + w}" y="${y - 3}" width="3" height="${h + 6}" fill="url(#rWoodL)"/>
      <rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="3" fill="url(#rWoodL)"/>
      <rect x="${x - 3}" y="${y + h}" width="${w + 6}" height="3" fill="#2a1d10"/>
      <rect x="${x - 3}" y="${y - 3}" width="${w + 6}" height="1" fill="#d0a45e" opacity=".45"/>
      <rect x="${x + w - 3}" y="${y - 3}" width="3" height="${h + 6}" fill="#000" opacity=".35"/>`;
    return o;
  };

  const crate = (x, y, s) => `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="url(#rWood)"/>${grain(x, y, s, s, x + y)}
    <path d="M${x} ${y + s * .33} H${x + s} M${x} ${y + s * .66} H${x + s}" stroke="#1c1208" stroke-width="1.2" opacity=".8"/>
    <rect x="${x}" y="${y}" width="${s}" height="1.6" fill="#c79a52" opacity=".35"/>
    <rect x="${x + s - 1.8}" y="${y}" width="1.8" height="${s}" fill="#000" opacity=".4"/>
    <rect x="${x}" y="${y + s - 2}" width="${s}" height="2" fill="#000" opacity=".5"/>`;

  /* ---------- ترابيزة/كاونتر: سطح + صندوق + أرجل معدنية ---------- */
  const table = (x, y, w, panel) => {
    let o = contact(x + w / 2, y + 27, w / 2 + 1, .34);
    o += `<rect x="${x + 7}" y="${y + 8}" width="3.4" height="20" fill="url(#rSteel2)"/><rect x="${x + 7}" y="${y + 8}" width="1" height="20" fill="#aab6d6" opacity=".3"/>
      <rect x="${x + w - 10.4}" y="${y + 8}" width="3.4" height="20" fill="url(#rSteel2)"/><rect x="${x + w - 10.4}" y="${y + 8}" width="1" height="20" fill="#aab6d6" opacity=".3"/>`;
    if (panel) {
      o += `<rect x="${x + 2}" y="${y + 8}" width="${w - 4}" height="20" fill="url(#rWood)"/>${grain(x + 2, y + 8, w - 4, 20, x * 2)}
        <rect x="${x + 2}" y="${y + 8}" width="${w - 4}" height="1.4" fill="#c79a52" opacity=".32"/>
        <rect x="${x + 2}" y="${y + 26}" width="${w - 4}" height="2" fill="#000" opacity=".55"/>
        <path d="M${x + 2 + (w - 4) / 2} ${y + 9} v19" stroke="#0a0e1a" stroke-width="1" opacity=".45"/>
        <rect x="${x + 2}" y="${y + 8}" width="1.4" height="20" fill="#000" opacity=".3"/>`;
    }
    o += `<rect x="${x}" y="${y}" width="${w}" height="8" fill="url(#rWood)"/>${grain(x, y, w, 8, x + 3)}
      <rect x="${x}" y="${y}" width="${w}" height="1.6" fill="#d0a45e" opacity=".4"/>
      <rect x="${x}" y="${y + 6.4}" width="${w}" height="1.8" fill="#000" opacity=".45"/>
      <rect x="${x + w - 1.6}" y="${y}" width="1.6" height="8" fill="#000" opacity=".3"/>`;
    return o;
  };

  /* ---------- باب مرسوم (دهان) بإطار + تعتيم اللي وراه ---------- */
  const door = (x, y, w, h, open) => {
    let fx = Math.max(0, x - 4), fy = Math.max(0, y - 4);
    let fw = Math.min(360 - fx, w + 8), fh = h + 8;
    let o = `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="url(#rW)"/>`;
    if (open) {
      o += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#04060d"/>
        <path d="M${x} ${y} l${w * 0.5} ${h * 0.06} v${h * 0.9} l-${w * 0.5} ${h * 0.05} z" fill="url(#rPaint)" stroke="#0a0e1a" stroke-width=".9"/>
        <path d="M${x + w * .16} ${y + h * .2} h${w * .2} v${h * .5} h-${w * .2} z" fill="#000" opacity=".18"/>
        <path d="M${x + w - 5} ${y + 3} v${h - 6}" stroke="#f0c75e" stroke-width=".9" opacity=".22"/>
        <rect x="${x + w - 7}" y="${y + 2}" width="7" height="${h - 4}" fill="#080d1a"/>
        <rect x="${fx}" y="${fy}" width="${fw}" height="3" fill="url(#rWoodL)"/><rect x="${fx}" y="${fy}" width="3" height="${fh}" fill="url(#rWoodL)"/>
        <rect x="${fx + fw - 3}" y="${fy}" width="3" height="${fh}" fill="#2a1d10"/>
        <rect x="${fx}" y="${fy}" width="${fw}" height="1" fill="#d0a45e" opacity=".45"/>`;
      return o;
    }
    o += `<rect x="${fx}" y="${fy}" width="${fw}" height="${fh}" fill="url(#rWoodL)"/>
      <rect x="${fx}" y="${fy}" width="${fw}" height="1.4" fill="#d0a45e" opacity=".5"/>
      <rect x="${fx}" y="${fy}" width="1.4" height="${fh}" fill="#d0a45e" opacity=".28"/>
      <rect x="${fx + fw - 2}" y="${fy}" width="2" height="${fh}" fill="#1d1208" opacity=".7"/>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#rPaint)"/>
      <rect x="${x}" y="${y}" width="${w}" height="2" fill="#0a0e1a" opacity=".6"/>
      <rect x="${x}" y="${y}" width="${w}" height="1" fill="#8fa3cc" opacity=".22"/>`;
    const pw = w - 8, ph1 = h * 0.34, ph2 = h * 0.42;
    o += `<rect x="${x + 4}" y="${y + 6}" width="${pw}" height="${ph1.toFixed(1)}" fill="#0a0f1e" opacity=".55"/>
      <rect x="${x + 5}" y="${y + 7}" width="${pw - 2}" height="${(ph1 - 2).toFixed(1)}" fill="url(#rPaint)"/>
      <rect x="${x + 4}" y="${(y + 8 + ph1).toFixed(1)}" width="${pw}" height="${ph2.toFixed(1)}" fill="#0a0f1e" opacity=".55"/>
      <rect x="${x + 5}" y="${(y + 9 + ph1).toFixed(1)}" width="${pw - 2}" height="${(ph2 - 2).toFixed(1)}" fill="url(#rPaint)"/>
      <rect x="${x + 5}" y="${(y + 9 + ph1).toFixed(1)}" width="${pw - 2}" height=".8" fill="#8fa3cc" opacity=".18"/>
      <circle cx="${x + w - 7}" cy="${(y + h * 0.56).toFixed(1)}" r="2.6" fill="url(#rGold)"/>
      <circle cx="${x + w - 7}" cy="${(y + h * 0.56).toFixed(1)}" r="1" fill="#0a0e1a" opacity=".6"/>
      <rect x="${x}" y="${y + h - 2.4}" width="${w}" height="2.4" fill="#04060d" opacity=".8"/>
      <ellipse cx="${x + w / 2}" cy="${y + h + 2}" rx="${w * .5}" ry="4" fill="#ffd88a" opacity=".07"/>`;
    return o;
  };

  const win = (x, y, w, h, lit) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${lit ? "url(#rGlass)" : "#060c1a"}" stroke="#0a0e1a" stroke-width="1.6"/>
    <path d="M${x + w * .5} ${y} v${h} M${x} ${y + h * .5} h${w}" stroke="#0a0e1a" stroke-width="2.2"/>
    <path d="M${x + 3} ${y + h - 3} l${w * .26} -${h * .55} l${w * .2} ${h * .3} l${w * .18} -${h * .22}" stroke="#3c6a94" stroke-width="1.6" fill="none" opacity=".5"/>
    <rect x="${x + 2}" y="${y + 2}" width="${w * .34}" height="2" fill="#9fc0dd" opacity=".25"/>
    <rect x="${x - 2}" y="${y - 2}" width="${w + 4}" height="${h + 4}" fill="none" stroke="url(#rWoodL)" stroke-width="2.4"/>
    <rect x="${x - 2}" y="${y - 2}" width="${w + 4}" height="1" fill="#d0a45e" opacity=".4"/>`;

  const papers = (x, y) => `<g transform="rotate(-5 ${x} ${y})"><rect x="${x + 1.5}" y="${y + 2}" width="26" height="18" fill="#000" opacity=".45"/>
    <rect x="${x}" y="${y}" width="26" height="18" fill="url(#rPaper)"/>
    <path d="M${x + 4} ${y + 6} h18 M${x + 4} ${y + 10} h14 M${x + 4} ${y + 14} h16" stroke="#8a8574" stroke-width=".9"/></g>`;

  const glow = (x, y, r, op) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffd88a" opacity="${op || .18}"/>`;

  const wisp = (x, y, s) => `<g opacity=".28" stroke="#e6e0cd" fill="none" stroke-linecap="round">
    <path d="M${x} ${y} q-4 -6 1 -11 q4 -5 -1 -9" stroke-width="1.5"/>
    <path d="M${x + 4} ${y - 2} q-3 -5 1 -9" stroke-width="1.1" opacity=".6"/></g>`;

  const dust = (x, y, s) => {
    sr(s || 21);
    let o = "";
    for (let i = 0; i < 16; i++) o += `<circle cx="${(x + (rnd() - .5) * 92).toFixed(1)}" cy="${(y + (rnd() - .5) * 92).toFixed(1)}" r="${(0.5 + rnd() * 0.8).toFixed(1)}" fill="#ffe9b8" opacity="${(0.10 + rnd() * 0.18).toFixed(2)}"/>`;
    return o;
  };

  /* ---------- عربية كاملة ---------- */
  const car = (cx, base, s) => {
    s = s || 1;
    const L = 150 * s, H = 44 * s;
    let o = `<g transform="translate(${cx} ${base}) scale(${s})">
      <ellipse cx="0" cy="2" rx="82" ry="11" fill="#04060d" opacity=".7"/>
      <ellipse cx="0" cy="0" rx="60" ry="7" fill="#000" opacity=".5"/>
      <path d="M-74 -14 q-4 -14 10 -16 h26 q10 -18 34 -18 h26 q22 0 30 18 h12 q12 2 10 16 q-2 8 -14 8 h-118 q-14 0 -16 -8 z" fill="url(#rCar)"/>
      <path d="M-58 -34 q6 -12 26 -12 h24 q16 0 24 12 z" fill="#0c1526" opacity=".92"/>
      <path d="M-54 -35 q6 -10 24 -10 h22 q14 0 22 10 z" fill="#27405f" opacity=".6"/>
      <path d="M-40 -33 l6 -9 h20 l2 9 z" fill="#3f5f86" opacity=".35"/>
      <path d="M-72 -22 h144" stroke="#9fb0d6" stroke-width="1.2" opacity=".35"/>
      <path d="M-74 -14 q-4 -14 10 -16 h26 q10 -18 34 -18 h26 q22 0 30 18 h12 q12 2 10 16" fill="none" stroke="#0a0e1a" stroke-width="1.2"/>
      <path d="M-70 -30 h16" stroke="url(#rChrome)" stroke-width="1.6"/>
      <path d="M56 -30 h10" stroke="url(#rChrome)" stroke-width="1.6"/>
      <ellipse cx="-66" cy="-24" rx="7" ry="4" fill="#ffe6a8" opacity=".5"/>
      <ellipse cx="-66" cy="-24" rx="4" ry="2.6" fill="#fff6d6" opacity=".85"/>
      <rect x="62" y="-26" width="8" height="5" rx="1" fill="#c0392b" opacity=".7"/>
      <rect x="-30" y="-22" width="26" height="6" rx="2" fill="#0d1526" opacity=".55"/>
      <path d="M-52 0 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0" fill="#080c14" stroke="#1e2740" stroke-width="2.6"/>
      <path d="M-52 0 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0" fill="none" stroke="#4a587e" stroke-width=".8" opacity=".7"/>
      <circle cx="-39" cy="0" r="5" fill="url(#rChrome)"/>
      <path d="M44 0 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0" fill="#080c14" stroke="#1e2740" stroke-width="2.6"/>
      <path d="M44 0 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0" fill="none" stroke="#4a587e" stroke-width=".8" opacity=".7"/>
      <circle cx="57" cy="0" r="5" fill="url(#rChrome)"/>
      <path d="M-74 -16 q-6 4 -2 10" stroke="#0a0e1a" stroke-width="1.4" fill="none"/>
    </g>`;
    return o;
  };

  return { S, wall, floor, lamp, contact, grain, wood, steel, fabric, books, crate, table, door, win, papers, glow, wisp, dust, car, rnd, sr };
})();
