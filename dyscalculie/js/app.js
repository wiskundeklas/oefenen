(() => {
  // src/crypto.js
  var subtle = globalThis.crypto.subtle, enc = new TextEncoder(), dec = new TextDecoder();
  function b64(bytes) {
    let u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), s = "";
    for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768));
    return btoa(s);
  }
  function unb64(str) {
    let s = atob(str), out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }
  var normalizeCode = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
  async function deriveKey(code, saltB64, iterations) {
    let base = await subtle.importKey("raw", enc.encode(normalizeCode(code)), "PBKDF2", !1, ["deriveKey"]);
    return subtle.deriveKey({ name: "PBKDF2", salt: unb64(saltB64), iterations, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, !1, ["encrypt", "decrypt"]);
  }
  async function decryptWith(key, box) {
    try {
      return new Uint8Array(await subtle.decrypt({ name: "AES-GCM", iv: unb64(box.iv) }, key, unb64(box.data)));
    } catch {
      return null;
    }
  }
  var importContentKey = (raw) => subtle.importKey("raw", raw, "AES-GCM", !1, ["encrypt", "decrypt"]);
  async function login(input, codes) {
    let code = normalizeCode(input);
    if (code.length < 8) return null;
    let key = await deriveKey(code, codes.salt, codes.iterations);
    if (codes.admin) {
      let raw = await decryptWith(key, codes.admin);
      if (raw) {
        let admin = JSON.parse(dec.decode(raw));
        return { role: "beheer", slot: 0, contentKey: unb64(admin.contentKey), codes: admin.codes };
      }
    }
    for (let s of codes.slots) {
      let raw = await decryptWith(key, s);
      if (raw) return { role: "docent", slot: s.slot, contentKey: raw };
    }
    return null;
  }
  async function decryptContent(contentKeyRaw, box) {
    let key = await importContentKey(contentKeyRaw), plain = await decryptWith(key, box);
    if (!plain) throw new Error("De lesinhoud kon niet worden geopend.");
    let stream = new Blob([plain]).stream().pipeThrough(new DecompressionStream("gzip"));
    return JSON.parse(await new Response(stream).text());
  }

  // src/visuals.js
  var STROKE = "#2b2b2b", FILL = "#86b6ef", FONT = 'font-family="system-ui, -apple-system, Segoe UI, sans-serif"', esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]), num = (v) => (Math.round(v * 1e3) / 1e3).toString().replace("-", "\u2212").replace(".", ",");
  function renderVisual(v) {
    if (!v) return "";
    let svg = "";
    if (v.type === "breuk-rechthoek") {
      let w = 360 / v.parts, s = "";
      for (let i = 0; i < v.parts; i++) s += `<rect x="${10 + i * w}" y="10" width="${w}" height="90" fill="${i < v.shaded ? FILL : "#fff"}" stroke="${STROKE}" stroke-width="2"/>`;
      svg = `<svg viewBox="0 0 380 110" width="380" role="img" aria-label="Rechthoek in ${v.parts} gelijke delen, waarvan ${v.shaded} gekleurd">${s}</svg>`;
    } else if (v.type === "breuk-cirkel") {
      let s = "";
      for (let i = 0; i < v.parts; i++) {
        let a0 = i / v.parts * 2 * Math.PI - Math.PI / 2, a1 = (i + 1) / v.parts * 2 * Math.PI - Math.PI / 2, p0 = [95 + 80 * Math.cos(a0), 95 + 80 * Math.sin(a0)], p1 = [95 + 80 * Math.cos(a1), 95 + 80 * Math.sin(a1)];
        s += `<path d="M95,95 L${p0[0].toFixed(1)},${p0[1].toFixed(1)} A80,80 0 0 1 ${p1[0].toFixed(1)},${p1[1].toFixed(1)} Z" fill="${i < v.shaded ? FILL : "#fff"}" stroke="${STROKE}" stroke-width="2"/>`;
      }
      svg = `<svg viewBox="0 0 190 190" width="190" role="img" aria-label="Cirkel in ${v.parts} gelijke delen, waarvan ${v.shaded} gekleurd">${s}</svg>`;
    } else if (v.type === "klok") {
      let s = `<circle cx="100" cy="100" r="88" fill="#fff" stroke="${STROKE}" stroke-width="3"/>`;
      for (let i = 1; i <= 12; i++) {
        let a = i / 12 * 2 * Math.PI - Math.PI / 2;
        s += `<text x="${(100 + 70 * Math.cos(a)).toFixed(1)}" y="${(100 + 70 * Math.sin(a) + 6).toFixed(1)}" text-anchor="middle" font-size="17" ${FONT} fill="${STROKE}">${i}</text>`;
      }
      for (let i = 0; i < 60; i++) {
        let a = i / 60 * 2 * Math.PI, len = i % 5 === 0 ? 7 : 3;
        s += `<line x1="${(100 + 87 * Math.sin(a)).toFixed(1)}" y1="${(100 - 87 * Math.cos(a)).toFixed(1)}" x2="${(100 + (87 - len) * Math.sin(a)).toFixed(1)}" y2="${(100 - (87 - len) * Math.cos(a)).toFixed(1)}" stroke="${STROKE}" stroke-width="${i % 5 === 0 ? 2 : 1}"/>`;
      }
      let ha = (v.h % 12 + v.m / 60) / 12 * 2 * Math.PI, ma = v.m / 60 * 2 * Math.PI;
      s += `<line x1="100" y1="100" x2="${(100 + 46 * Math.sin(ha)).toFixed(1)}" y2="${(100 - 46 * Math.cos(ha)).toFixed(1)}" stroke="${STROKE}" stroke-width="6" stroke-linecap="round"/>`, s += `<line x1="100" y1="100" x2="${(100 + 70 * Math.sin(ma)).toFixed(1)}" y2="${(100 - 70 * Math.cos(ma)).toFixed(1)}" stroke="#1c5cab" stroke-width="3.5" stroke-linecap="round"/>`, s += `<circle cx="100" cy="100" r="5" fill="${STROKE}"/>`, svg = `<svg viewBox="0 0 200 200" width="200" role="img" aria-label="Klok met wijzers">${s}</svg>`;
    } else if (v.type === "rechthoek") {
      let scale = Math.min(300 / v.w, 170 / v.h), w = v.w * scale, h = v.h * scale;
      svg = `<svg viewBox="0 0 ${w + 110} ${h + 60}" width="${w + 110}" role="img" aria-label="Rechthoek van ${num(v.w)} bij ${num(v.h)} ${esc(v.unit)}">
      <rect x="20" y="15" width="${w}" height="${h}" fill="#eef4fc" stroke="${STROKE}" stroke-width="2"/>
      <text x="${20 + w / 2}" y="${h + 42}" text-anchor="middle" font-size="17" ${FONT}>${num(v.w)} ${esc(v.unit)}</text>
      <text x="${w + 30}" y="${15 + h / 2 + 6}" font-size="17" ${FONT}>${num(v.h)} ${esc(v.unit)}</text></svg>`;
    } else if (v.type === "balk") {
      let L = v.l * 4.2, H = v.h * 4.2, D = v.b * 4.2 * 0.55, x0 = 20, y0 = 20 + D;
      svg = `<svg viewBox="0 0 ${L + D + 140} ${H + D + 70}" width="${L + D + 140}" role="img" aria-label="Balk van ${v.l} bij ${v.b} bij ${v.h} ${esc(v.unit)}">
      <path d="M${x0},${y0} h${L} v${H} h${-L} z" fill="#eef4fc" stroke="${STROKE}" stroke-width="2"/>
      <path d="M${x0},${y0} l${D},${-D} h${L} l${-D},${D} z" fill="#dbe8f8" stroke="${STROKE}" stroke-width="2"/>
      <path d="M${x0 + L},${y0} l${D},${-D} v${H} l${-D},${D} z" fill="#c9dcf3" stroke="${STROKE}" stroke-width="2"/>
      <text x="${x0 + L / 2}" y="${y0 + H + 26}" text-anchor="middle" font-size="16" ${FONT}>${v.l} ${esc(v.unit)}</text>
      <text x="${x0 + L + D + 10}" y="${y0 - D + H / 2 + 6}" font-size="16" ${FONT}>${v.h} ${esc(v.unit)}</text>
      <text x="${x0 + L + D / 2 + 10}" y="${y0 + H - D / 2 + 22}" font-size="16" ${FONT}>${v.b} ${esc(v.unit)}</text></svg>`;
    } else if (v.type === "thermometer")
      svg = thermometer(v);
    else {
      if (v.type === "tabel")
        return `<div class="q-visual"><table class="q-table"><caption>${esc(v.title)}</caption><thead><tr>${v.head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead>
      <tbody>${v.rows.map((r) => `<tr>${r.map((c, i) => i === 0 ? `<th scope="row">${esc(c)}</th>` : `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      v.type === "staaf" ? svg = barChart(v) : v.type === "cirkel" ? svg = pieChart(v) : v.type === "lijn" && (svg = lineChart(v));
    }
    return svg ? `<div class="q-visual">${svg}</div>` : "";
  }
  function thermometer(v) {
    let y = (t) => 300 - (t - v.min) / (v.max - v.min) * 280, s = `<rect x="61" y="12" width="18" height="296" rx="9" fill="#fff" stroke="${STROKE}" stroke-width="2"/>`;
    s += `<circle cx="70" cy="322" r="16" fill="#d03b3b" stroke="${STROKE}" stroke-width="2"/>`, s += `<rect x="66" y="${y(Math.max(...v.marks))}" width="8" height="${310 - y(Math.max(...v.marks))}" fill="#d03b3b"/>`;
    for (let t = v.min; t <= v.max; t++) {
      let big = t % 5 === 0;
      s += `<line x1="79" y1="${y(t)}" x2="${70 + (big ? 22 : 15)}" y2="${y(t)}" stroke="${STROKE}" stroke-width="${big ? 2 : 1}"/>`, big && (s += `<text x="97" y="${y(t) + 5}" font-size="14" ${FONT}>${num(t)}</text>`);
    }
    s += `<line x1="40" y1="${y(0)}" x2="60" y2="${y(0)}" stroke="#1c5cab" stroke-width="2"/><text x="36" y="${y(0) + 5}" text-anchor="end" font-size="13" ${FONT} fill="#1c5cab">0 \xB0C</text>`;
    for (let m of v.marks) s += `<circle cx="70" cy="${y(m)}" r="5" fill="#1c5cab" stroke="#fff" stroke-width="1.5"/>`;
    return `<svg viewBox="0 0 150 345" width="150" role="img" aria-label="Thermometer van ${num(v.min)} tot ${num(v.max)} graden">${s}</svg>`;
  }
  function barChart(v) {
    let y = (val) => 260 - val / v.max * 226, s = `<text x="50" y="20" font-size="16" font-weight="600" ${FONT}>${esc(v.title)}</text>`;
    for (let g = 0; g <= v.max; g += v.step)
      s += `<line x1="50" y1="${y(g)}" x2="510" y2="${y(g)}" stroke="${g === 0 ? STROKE : "#d6d6d0"}" stroke-width="${g === 0 ? 1.5 : 1}"/>`, s += `<text x="42" y="${y(g) + 5}" text-anchor="end" font-size="13" ${FONT}>${g}</text>`;
    let bw = 460 / v.labels.length * 0.55;
    return v.labels.forEach((lab, i) => {
      let cx = 50 + 460 / v.labels.length * (i + 0.5), top = y(v.values[i]);
      s += `<path d="M${cx - bw / 2},${y(0)} V${top + 4} Q${cx - bw / 2},${top} ${cx - bw / 2 + 4},${top} H${cx + bw / 2 - 4} Q${cx + bw / 2},${top} ${cx + bw / 2},${top + 4} V${y(0)} Z" fill="#2a78d6"/>`, s += `<text x="${cx}" y="286" text-anchor="middle" font-size="14" ${FONT}>${esc(lab)}</text>`;
    }), s += `<text x="12" y="${34 + 226 / 2}" font-size="12" ${FONT} transform="rotate(-90 12 ${34 + 226 / 2})" text-anchor="middle">${esc(v.unit)}</text>`, `<svg viewBox="0 0 520 300" width="520" role="img" aria-label="Staafgrafiek: ${esc(v.title)}">${s}</svg>`;
  }
  var PIE_COLORS = ["#86b6ef", "#f2c14e", "#9dd4a8", "#e8a0bf"];
  function pieChart(v) {
    let s = "", start = -Math.PI / 2;
    return v.slices.forEach((sl, i) => {
      let ang = sl.parts / v.total * 2 * Math.PI, end = start + ang, p0 = [130 + 110 * Math.cos(start), 130 + 110 * Math.sin(start)], p1 = [130 + 110 * Math.cos(end), 130 + 110 * Math.sin(end)], large = ang > Math.PI ? 1 : 0;
      s += `<path d="M130,130 L${p0[0].toFixed(1)},${p0[1].toFixed(1)} A110,110 0 ${large} 1 ${p1[0].toFixed(1)},${p1[1].toFixed(1)} Z" fill="${PIE_COLORS[i % PIE_COLORS.length]}" stroke="#fff" stroke-width="2"/>`;
      let mid = start + ang / 2, lr = sl.parts <= 1 ? 110 * 0.72 : 110 * 0.58;
      s += `<text x="${(130 + lr * Math.cos(mid)).toFixed(1)}" y="${(130 + lr * Math.sin(mid) + 5).toFixed(1)}" text-anchor="middle" font-size="${sl.parts <= 1 ? 12 : 15}" font-weight="600" ${FONT} fill="#16161a">${esc(sl.label)}</text>`, start = end;
    }), `<svg viewBox="0 0 260 290" width="260" role="img" aria-label="Cirkeldiagram: ${esc(v.title)}"><text x="130" y="282" text-anchor="middle" font-size="14" font-weight="600" ${FONT}>${esc(v.title)}</text>${s}</svg>`;
  }
  function lineChart(v) {
    let n = v.values.length, x = (i) => 50 + 490 / (n - 1) * i, y = (val) => 280 - (val - v.yMin) / (v.yMax - v.yMin) * 246, s = `<text x="50" y="20" font-size="16" font-weight="600" ${FONT}>${esc(v.title)}</text>`;
    v.highlight && (s += `<rect x="${x(v.highlight[0])}" y="34" width="${x(v.highlight[1]) - x(v.highlight[0])}" height="246" fill="#fff3d6"/>`);
    let labelStep = v.yLabelStep || v.yStep;
    for (let g = v.yMin; g <= v.yMax; g += v.yStep)
      s += `<line x1="50" y1="${y(g)}" x2="540" y2="${y(g)}" stroke="${g === v.yMin ? STROKE : "#d6d6d0"}" stroke-width="${g === v.yMin ? 1.5 : 1}"/>`, (g - v.yMin) % labelStep === 0 && (s += `<text x="42" y="${y(g) + 5}" text-anchor="end" font-size="13" ${FONT}>${g}</text>`);
    return v.xLabels.forEach((lab, i) => {
      s += `<line x1="${x(i)}" y1="34" x2="${x(i)}" y2="280" stroke="#ececE6" stroke-width="1"/>`, s += `<text x="${x(i)}" y="306" text-anchor="middle" font-size="13" ${FONT}${v.highlight && (i === v.highlight[0] || i === v.highlight[1]) ? ' font-weight="700"' : ""}>${esc(lab)}</text>`;
    }), s += `<path d="${v.values.map((val, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(val).toFixed(1)}`).join(" ")}" fill="none" stroke="#2a78d6" stroke-width="2.5"/>`, v.values.forEach((val, i) => {
      s += `<circle cx="${x(i).toFixed(1)}" cy="${y(val).toFixed(1)}" r="4.5" fill="#2a78d6" stroke="#fff" stroke-width="1.5"/>`;
    }), s += `<text x="12" y="${34 + 246 / 2}" font-size="12" ${FONT} transform="rotate(-90 12 ${34 + 246 / 2})" text-anchor="middle">${esc(v.unit)}</text>`, `<svg viewBox="0 0 560 320" width="560" role="img" aria-label="Lijngrafiek: ${esc(v.title)}">${s}</svg>`;
  }
  function numberLineSvg(c) {
    let pos = (val) => 30 + (val - c.min) / (c.max - c.min) * 580, s = `<line x1="30" y1="40" x2="610" y2="40" stroke="${STROKE}" stroke-width="3"/>`;
    for (let l of c.labels) s += `<line x1="${pos(l)}" y1="28" x2="${pos(l)}" y2="52" stroke="${STROKE}" stroke-width="3"/><text x="${pos(l)}" y="78" text-anchor="middle" font-size="20" ${FONT}>${num(l)}</text>`;
    return s += `<circle class="nl-marker" cx="${640 / 2}" cy="40" r="11" fill="#1c5cab" stroke="#fff" stroke-width="3" opacity="0"/>`, `<svg class="nl-svg" viewBox="0 0 640 90" width="100%" role="img" aria-label="Lege getallenlijn van ${num(c.min)} tot ${num(c.max)}" data-x0="30" data-x1="610">${s}</svg>`;
  }

  // src/model.js
  // Manier 2: uitleg met een plaatje. Bij elke opgave een model op een lager handelingsniveau
  // (Protocol ERWD: abstract en concreet voorstellen; SLO: getallenlijn, strook, verhoudingstabel, positieschema).
  var MC = { a: "#2a78d6", b: "#e8890c", c: "#2f9e5b", d: "#8a5cc7", soft: "#eef4fc", hl: "#fff1c9", red: "#c22f2f", grey: "#9b9a94" }, MCOL = [MC.a, MC.b, MC.c, MC.d], unminus = (s) => String(s ?? "").replace(/−/g, "-"), nlv = (s) => Number(unminus(s).replace(/[\s ]/g, "").replace("€", "").replace(",", ".")), fmtN = (v) => {
    let r = Math.round(v * 1e3) / 1e3, s = num(r);
    return Number.isInteger(r) && Math.abs(r) >= 1e4 && (s = s.replace(/\B(?=(\d{3})+(?!\d))/g, " ")), s;
  }, money2 = (v) => (Math.round(v * 100) / 100).toFixed(2).replace(".", ","), fmtE = (v) => `€ ${(Math.round(v * 100) / 100).toFixed(Number.isInteger(Math.round(v * 100) / 100) ? 0 : 2).replace(".", ",")}`, sign = (d) => `${d >= 0 ? "+" : "−"}${fmtN(Math.abs(d))}`, decs = (...vs) => Math.max(0, ...vs.map((v) => {
    let s = String(Math.round(Math.abs(v) * 1e6) / 1e6);
    return s.includes(".") ? s.split(".")[1].length : 0;
  })), mtext = (x, y, s, o = {}) => `<text x="${x.toFixed ? x.toFixed(1) : x}" y="${y.toFixed ? y.toFixed(1) : y}" text-anchor="${o.anchor || "middle"}" font-size="${o.size || 16}" ${FONT}${o.bold ? ' font-weight="700"' : ""} fill="${o.color || STROKE}">${esc(s)}</text>`, msvg = (w, h, body, label) => `<svg viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="${esc(label)}">${body}</svg>`, figure = (inner, caption) => `<figure class="model">${inner}${caption ? `<figcaption>${caption}</figcaption>` : ""}</figure>`, mstrong = (s) => `<strong>${esc(s)}</strong>`;
  function arrowHead(x, y, fromX, fromY, col) {
    let a = Math.atan2(y - fromY, x - fromX), l = 11, w = 6, p1 = [x - l * Math.cos(a) + w * Math.sin(a), y - l * Math.sin(a) - w * Math.cos(a)], p2 = [x - l * Math.cos(a) - w * Math.sin(a), y - l * Math.sin(a) + w * Math.cos(a)];
    return `<path d="M${x.toFixed(1)},${y.toFixed(1)} L${p1[0].toFixed(1)},${p1[1].toFixed(1)} L${p2[0].toFixed(1)},${p2[1].toFixed(1)} Z" fill="${col}"/>`;
  }
  function jumpLine({ jumps = [], points = [], ticks = [], min = null, max = null, zero = !1, label = "Getallenlijn met sprongen", unit = "", money = !1 }) {
    let tl = (v) => money ? fmtE(v) : `${fmtN(v)}${unit}`, jl = (d) => money ? `${d >= 0 ? "+" : "\u2212"} ${fmtE(Math.abs(d))}` : sign(d);
    let vals = [...jumps.flatMap((j) => [j[0], j[1]]), ...points.map((p) => p.v), ...ticks, ...zero ? [0] : []], lo = min ?? Math.min(...vals), hi = max ?? Math.max(...vals);
    if (min === null || max === null) {
      let pad = Math.max((hi - lo) * 0.07, 1e-9);
      min === null && (lo -= pad), max === null && (hi += pad);
    }
    hi === lo && (hi = lo + 1);
    let W = 520, Y = 118, x = (v) => 24 + (v - lo) / (hi - lo) * (W - 48), s = `<line x1="10" y1="${Y}" x2="${W - 10}" y2="${Y}" stroke="${STROKE}" stroke-width="2.5"/>`, tickSet = [...new Set([...jumps.flatMap((j) => [j[0], j[1]]), ...ticks, ...zero ? [0] : []].map((v) => Math.round(v * 1e6) / 1e6))].sort((a, b) => a - b), lastX = -1e3, row = 0;
    for (let t of tickSet) {
      let tx = x(t);
      row = tx - lastX < 46 ? 1 - row : 0, lastX = tx, s += `<line x1="${tx.toFixed(1)}" y1="${Y - 9}" x2="${tx.toFixed(1)}" y2="${Y + 9}" stroke="${t === 0 && zero ? MC.red : STROKE}" stroke-width="2.5"/>` + mtext(tx, Y + 30 + row * 20, tl(t), { size: 15, bold: t === 0 && zero, color: t === 0 && zero ? MC.red : STROKE });
    }
    jumps.forEach((j, i) => {
      let x1 = x(j[0]), x2 = x(j[1]), mid = (x1 + x2) / 2, h = Math.min(92, 30 + Math.abs(x2 - x1) * 0.42), cy = Y - h * 2, col = j[3] || MCOL[i % MCOL.length], apex = Y - h;
      s += `<path d="M${x1.toFixed(1)},${Y - 3} Q${mid.toFixed(1)},${cy.toFixed(1)} ${x2.toFixed(1)},${Y - 3}" fill="none" stroke="${col}" stroke-width="3"/>`, s += arrowHead(x2, Y - 3, mid + (x2 - mid) * 0.5, (Y + cy) / 2, col), s += mtext(mid, apex - 9, j[2] ?? jl(j[1] - j[0]), { bold: !0, color: col, size: 16 });
    });
    let lastP = -1e3, prow = 0;
    return [...points].sort((a, b) => a.v - b.v).forEach((p) => {
      let px = x(p.v);
      prow = px - lastP < 54 ? prow + 1 : 0, lastP = px, s += `<circle cx="${px.toFixed(1)}" cy="${Y}" r="7" fill="${p.color || MC.red}" stroke="#fff" stroke-width="2"/>`, p.label && (prow && (s += `<line x1="${px.toFixed(1)}" y1="${Y - 8}" x2="${px.toFixed(1)}" y2="${Y - 14 - prow * 20}" stroke="${p.color || MC.red}" stroke-width="1.5"/>`), s += mtext(px, Y - 16 - prow * 20, p.label, { bold: !0, color: p.color || MC.red, size: 15 }));
    }), msvg(W, 182, s, label);
  }
  function aanvulJumps(from, to, bases = null) {
    let d = decs(from, to), f = 10 ** d, a = Math.round(from * f), b = Math.round(to * f), out = [], cur = a;
    bases = bases || Array.from({ length: d + 5 }, (_, i) => 10 ** (i - d + 1));
    for (let base of bases) {
      let bs = Math.round(base * f);
      if (bs >= 1 && cur % bs !== 0) {
        let nxt = Math.ceil(cur / bs) * bs;
        nxt <= b && nxt !== cur && (out.push([cur, nxt]), cur = nxt);
      }
    }
    return cur < b && out.push([cur, b]), out.map(([p, q]) => [p / f, q / f]);
  }
  function rijgPlus(a, b) {
    let out = [], cur = a;
    if (a % 100 >= 95 && b >= 10) {
      let n = (Math.floor(a / 100) + 1) * 100;
      out.push([cur, n]), b -= n - a, cur = n;
    }
    let tens = b - b % 10, ones = b % 10;
    if (tens) {
      let nextH = Math.ceil((cur + 1) / 100) * 100;
      b % 10 === 0 && cur + tens > nextH && cur < nextH && tens < 100 ? (out.push([cur, nextH]), out.push([nextH, cur + tens])) : out.push([cur, cur + tens]), cur += tens;
    }
    if (ones) {
      let nextT = Math.ceil((cur + 1) / 10) * 10;
      cur + ones > nextT && cur % 10 !== 0 ? (out.push([cur, nextT]), out.push([nextT, cur + ones])) : out.push([cur, cur + ones]);
    }
    return out;
  }
  function rijgMin(a, b) {
    let out = [], cur = a, tens = b - b % 10, ones = b % 10;
    if (tens) {
      let prevH = Math.floor((cur - 1) / 100) * 100;
      b % 10 === 0 && cur - tens < prevH && cur > prevH && cur % 100 !== 0 ? (out.push([cur, prevH]), out.push([prevH, cur - tens])) : out.push([cur, cur - tens]), cur -= tens;
    }
    if (ones) {
      let prevT = Math.floor((cur - 1) / 10) * 10;
      cur - ones < prevT && cur % 10 !== 0 ? (out.push([cur, prevT]), out.push([prevT, cur - ones])) : out.push([cur, cur - ones]);
    }
    return out;
  }
  var jumpText = (jumps, start) => `Begin bij ${mstrong(fmtN(start))}. ${jumps.map((j) => `Spring ${mstrong(sign(j[1] - j[0]))} naar ${fmtN(j[1])}.`).join(" ")}`;
  function placeTable(cols, rows, hl = -1) {
    return `<div class="model-wrap"><table class="model-table"><thead><tr>${rows.some((r) => r.label !== void 0) ? "<th></th>" : ""}${cols.map((c, i) => `<th scope="col"${i === hl ? ' class="hl"' : ""}><span>${esc(c[0])}</span><small>${esc(c[1])}</small></th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr${r.cls ? ` class="${r.cls}"` : ""}>${r.label !== void 0 ? `<th scope="row">${esc(r.label)}</th>` : ""}${r.cells.map((v, i) => `<td class="${[i === hl ? "hl" : "", String(v).startsWith("~") ? "pad" : "", v === "0" && r.zero ? "zero" : ""].join(" ").trim()}">${esc(String(v).replace(/^~/, ""))}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  }
  var PLACE_COLS = { TD: ["TD", "tienduizend\xADtallen"], D: ["D", "duizend\xADtallen"], H: ["H", "honderd\xADtallen"], T: ["T", "tientallen"], E: ["E", "eenheden"], t: ["t", "tienden"], h: ["h", "honderdsten"], d: ["d", "duizendsten"] }, PLACE_KEYS = ["TD", "D", "H", "T", "E"];
  function digitsOf(v, intLen, decLen) {
    let s = Math.abs(v).toFixed(decLen), [ip, dp = ""] = s.split(".");
    return { int: ip.padStart(intLen, "~").split(""), dec: dp.split("") };
  }
  function compareTable(nums) {
    let da = decs(...nums), ia = Math.max(...nums.map((v) => String(Math.floor(Math.abs(v))).length)), keys = [...PLACE_KEYS.slice(Math.max(0, 5 - ia)), ...["t", "h", "d"].slice(0, da)], cols = keys.map((k) => PLACE_COLS[k]), rows = nums.map((v) => {
      let D = digitsOf(v, ia, da);
      return [...D.int, ...D.dec.map((c, i) => i >= decs(v) ? `~${c}` : c)];
    }), clean = (c) => c.replace("~", ""), first = rows.length === 2 ? rows[0].findIndex((c, i) => clean(c) !== clean(rows[1][i])) : -1;
    return { html: placeTable(cols, nums.map((v, i) => ({ label: fmtN(v), cells: rows[i] })), first), col: first >= 0 ? cols[first][1].replace("\xAD", "") : null, digits: first >= 0 ? [clean(rows[0][first]), clean(rows[1][first])] : null, padNote: new Set(nums.map((v) => decs(v))).size > 1 };
  }
  function stripSvg(parts, shades, { label = "Strook", texts = [], width = 460, height = 64, y = 14, bracket = null, topLabels = null } = {}) {
    let w = width / parts, s = "";
    for (let i = 0; i < parts; i++) {
      let sh = shades.find((q) => i >= q.from && i < q.to);
      s += `<rect x="${(20 + i * w).toFixed(1)}" y="${y}" width="${w.toFixed(1)}" height="${height}" fill="${sh ? sh.color : "#fff"}" stroke="${STROKE}" stroke-width="2"/>`, texts[i] && (s += mtext(20 + (i + 0.5) * w, y + height / 2 + 6, texts[i], { size: parts > 12 ? 11 : 15, bold: !0, color: sh ? "#fff" : STROKE }));
    }
    return topLabels && topLabels.forEach((t) => {
      s += `<line x1="${(20 + t.at * w).toFixed(1)}" y1="${y - 6}" x2="${(20 + t.at * w).toFixed(1)}" y2="${y + height + 6}" stroke="${STROKE}" stroke-width="2.5"/>` + mtext(20 + t.at * w, y + height + 24, t.text, { size: 15, bold: !!t.bold, color: t.color || STROKE });
    }), bracket && (s += `<path d="M${20 + bracket.from * w},${y + height + 10} v10 H${20 + bracket.to * w} v-10" fill="none" stroke="${bracket.color || STROKE}" stroke-width="2"/>` + mtext(20 + (bracket.from + bracket.to) / 2 * w, y + height + 40, bracket.text, { bold: !0, color: bracket.color || STROKE })), msvg(width + 40, y + height + (bracket || topLabels ? 50 : 14), s, label);
  }
  function doubleStrip({ topLeft = "0%", topRight = "100%", bottomLeft, bottomRight, marks = [], shade = null, label = "Dubbele strook" }) {
    let W = 460, T = 50, x = (f) => 30 + f * W, s = `<rect x="30" y="${T}" width="${W}" height="50" fill="#fff" stroke="${STROKE}" stroke-width="2"/>`;
    shade && (s += `<rect x="${x(shade.from)}" y="${T}" width="${(shade.to - shade.from) * W}" height="50" fill="${shade.color || MC.a}" opacity="0.85"/>`), shade?.second && (s += `<rect x="${x(shade.second.from)}" y="${T}" width="${(shade.second.to - shade.second.from) * W}" height="50" fill="${shade.second.color}" opacity="0.85"/>`), s += mtext(30, T - 10, topLeft, { size: 14 }) + mtext(30 + W, T - 10, topRight, { size: 14 }), bottomLeft !== void 0 && (s += mtext(30, T + 72, bottomLeft, { size: 14 })), bottomRight !== void 0 && (s += mtext(30 + W, T + 72, bottomRight, { size: 14, bold: !0 }));
    let last = -1e3, row = 0;
    for (let m of [...marks].sort((a, b) => a.f - b.f)) {
      let mx = x(m.f);
      row = mx - last < 44 ? 1 - row : 0, last = mx, s += `<line x1="${mx}" y1="${T - 6 - row * 18}" x2="${mx}" y2="${T + 56 + row * 18}" stroke="${m.color || STROKE}" stroke-width="${m.bold ? 3 : 1.5}"${m.dash ? ' stroke-dasharray="4 3"' : ""}/>`, m.top && (s += mtext(mx, T - 10 - row * 18, m.top, { size: 14, bold: !!m.bold, color: m.color || STROKE })), m.bottom && (s += mtext(mx, T + 72 + row * 18, m.bottom, { size: 14, bold: !!m.bold, color: m.color || STROKE }));
    }
    return msvg(W + 60, T + 96, s, label);
  }
  function ratioTable(head, rows, arrows) {
    let n = rows[0].length, html = `<div class="rcol head"><span>${esc(head[0])}</span><span>${esc(head[1])}</span></div>`;
    for (let i = 0; i < n; i++) {
      html += `<div class="rcol${i === n - 1 ? " hl" : ""}"><span>${esc(rows[0][i])}</span><span>${esc(rows[1][i])}</span></div>`;
      let a = arrows.find((x) => x[0] === i);
      i < n - 1 && (html += a ? `<div class="rarrow" aria-hidden="true"><span>${esc(a[2])} →</span><span>${esc(a[2])} →</span></div>` : '<div class="rarrow" aria-hidden="true"><span>→</span><span>→</span></div>');
    }
    return `<div class="ratio-flex" role="table" aria-label="Verhoudingstabel">${html}</div>`;
  }
  function dotArray(rows, cols, { label = "Stippen in rijen", colorRows = null } = {}) {
    let r = 13, gap = 6, gx = (c) => 24 + c * (2 * r + gap) + Math.floor(c / 5) * 10, gy = (q) => 20 + q * (2 * r + gap) + Math.floor(q / 5) * 10, s = "";
    for (let q = 0; q < rows; q++) for (let c = 0; c < cols; c++) s += `<circle cx="${gx(c) + r}" cy="${gy(q) + r}" r="${r}" fill="${colorRows ? MCOL[q % 2 === 0 ? 0 : 2] : MC.a}"/>`;
    let w = gx(cols - 1) + 2 * r + 60, h = gy(rows - 1) + 2 * r + 20;
    for (let q = 0; q < rows; q++) s += mtext(gx(cols - 1) + 2 * r + 30, gy(q) + r + 6, cols, { size: 14, color: MC.grey });
    return msvg(w, h, s, label);
  }
  function areaModel(a, parts, label) {
    let total = parts.reduce((x, y) => x + Math.abs(y), 0), W = 420, H = 120, x0 = 50, s = "", x = x0;
    parts.forEach((p, i) => {
      let w = Math.max(130, W * Math.abs(p) / total);
      s += `<rect x="${x}" y="30" width="${w}" height="${H}" fill="${MCOL[i % MCOL.length]}" opacity="0.18" stroke="${STROKE}" stroke-width="2"/>`, s += mtext(x + w / 2, 22, fmtN(p), { bold: !0, size: 16 }), s += mtext(x + w / 2, 30 + H / 2 + 6, `${fmtN(a)} \xD7 ${fmtN(p)} = ${fmtN(a * p)}`, { bold: !0, size: 15, color: MCOL[i % MCOL.length] }), x += w;
    }), s += mtext(30, 30 + H / 2 + 6, fmtN(a), { bold: !0, size: 16 });
    return msvg(x + 20, H + 50, s, label);
  }
  function chain(steps) {
    return `<div class="model-chain">${steps.map((st, i) => i % 2 === 0 ? `<span class="chain-box">${esc(st)}</span>` : `<span class="chain-arrow"><small>${esc(st)}</small>→</span>`).join("")}</div>`;
  }
  function busRow(total, size) {
    let full = Math.floor(total / size), rest = total % size, n = full + (rest ? 1 : 0), shown = Math.min(n, 12), bw = 38, s = "";
    for (let i = 0; i < shown; i++) {
      let isRest = rest && i === shown - 1, x = 14 + i * (bw + 6);
      s += `<rect x="${x}" y="20" width="${bw}" height="44" rx="7" fill="${isRest ? MC.hl : MC.soft}" stroke="${isRest ? MC.b : MC.a}" stroke-width="2.5"/>` + mtext(x + bw / 2, 48, isRest ? rest : size, { bold: !0, size: 15, color: isRest ? MC.b : MC.a });
    }
    return msvg(14 + shown * (bw + 6) + 10, 80, s, `${n} groepen`);
  }
  var timeStr = (m) => `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, "0")}`, parseT = (s) => {
    let m = String(s).match(/(\d{1,2}):(\d{2})/);
    return m ? Number(m[1]) * 60 + Number(m[2]) : null;
  };
  function timeJumps(from, to) {
    let out = [], cur = from;
    if (cur % 60) {
      let n = Math.ceil(cur / 60) * 60;
      n <= to && (out.push([cur, n]), cur = n);
    }
    let hrs = Math.floor((to - cur) / 60) * 60;
    return hrs && (out.push([cur, cur + hrs]), cur += hrs), cur < to && out.push([cur, to]), out;
  }
  function timeLine(jumps, caption) {
    let lo = jumps[0][0], hi = jumps[jumps.length - 1][1], W = 520, Y = 112, x = (v) => 30 + (v - lo) / (hi - lo || 1) * (W - 60), s = `<line x1="16" y1="${Y}" x2="${W - 16}" y2="${Y}" stroke="${STROKE}" stroke-width="2.5"/>`, last = -1e3, row = 0;
    for (let t of [lo, ...jumps.map((j) => j[1])]) {
      let tx = x(t);
      row = tx - last < 50 ? 1 - row : 0, last = tx, s += `<line x1="${tx}" y1="${Y - 9}" x2="${tx}" y2="${Y + 9}" stroke="${STROKE}" stroke-width="2.5"/>` + mtext(tx, Y + 30 + row * 20, timeStr(t), { size: 15, bold: !0 });
    }
    return jumps.forEach((j, i) => {
      let x1 = x(j[0]), x2 = x(j[1]), mid = (x1 + x2) / 2, h = Math.min(86, 30 + (x2 - x1) * 0.4), col = MCOL[i % MCOL.length];
      s += `<path d="M${x1},${Y - 3} Q${mid},${Y - 2 * h} ${x2},${Y - 3}" fill="none" stroke="${col}" stroke-width="3"/>` + arrowHead(x2, Y - 3, mid + (x2 - mid) * 0.5, Y - h, col) + mtext(mid, Y - h - 9, `+${j[1] - j[0]} min`, { bold: !0, color: col, size: 15 });
    }), figure(msvg(W, 176, s, "Tijdlijn"), caption);
  }
  var METRIC = {
    lengte: ["km", "hm", "dam", "m", "dm", "cm", "mm"],
    gewicht: ["kg", "hg", "dag", "g"],
    inhoud: ["L", "dL", "cL", "mL"]
  }, UNIT_ALIAS = { kilometer: "km", meter: "m", centimeter: "cm", millimeter: "mm", decimeter: "dm", kilogram: "kg", kilo: "kg", gram: "g", liter: "L", milliliter: "mL", deciliter: "dL", centiliter: "cL" };
  function stairs(kind, fromU, toU, value) {
    let units = METRIC[kind], i1 = units.indexOf(fromU), i2 = units.indexOf(toU), sw = 62, sh = 30, s = "", n = units.length;
    units.forEach((u, i) => {
      let x = 16 + i * sw, y = 16 + i * sh, on = i === i1 || i === i2;
      s += `<rect x="${x}" y="${y}" width="${sw}" height="${sh}" fill="${on ? i === i1 ? MC.a : MC.c : MC.soft}" stroke="${STROKE}" stroke-width="1.5"/>` + mtext(x + sw / 2, y + 21, u, { bold: !0, size: 15, color: on ? "#fff" : STROKE });
    });
    let lo = Math.min(i1, i2), hi = Math.max(i1, i2);
    for (let i = lo; i < hi; i++) s += mtext(16 + (i + 1) * sw + 6, 16 + i * sh + sh / 2 + 6, i1 < i2 ? "\xD7 10" : ": 10", { size: 14, bold: !0, color: i1 < i2 ? MC.c : MC.b, anchor: "start" });
    return msvg(16 + n * sw + 70, 16 + n * sh + 24, s, `Metriek trapje van ${fromU} naar ${toU}`);
  }
  function overlayChart(svg, extra, textsOnTop = !1) {
    if (!textsOnTop) return svg.replace(/<\/svg>$/, `${extra}</svg>`);
    let texts = [], body = svg.replace(/<text\b[^>]*>[^<]*<\/text>/g, (t) => (texts.push(t), ""));
    return body.replace(/<\/svg>$/, `${extra}${texts.join("")}</svg>`);
  }
  var fracParse = (t) => {
    let m = unminus(t).match(/^\s*(\d+)\s*\/\s*(\d+)\s*$/);
    return m ? { n: Number(m[1]), d: Number(m[2]), v: Number(m[1]) / Number(m[2]) } : null;
  }, anyParse = (t) => {
    let s = unminus(t).trim();
    if (/%$/.test(s)) return { text: s, v: nlv(s.replace("%", "")) / 100 };
    let f = fracParse(s);
    return f ? { text: s, v: f.v, f } : /^-?[\d\s.,]+$/.test(s) ? { text: s, v: nlv(s) } : null;
  }, optNums = (it) => (it.content.options || []).filter((o) => o.id !== "x").map((o) => ({ id: o.id, text: o.text, p: anyParse(o.text) })).filter((o) => o.p);
  function chartLabelIndex(labels, prompt) {
    let p = prompt.toLowerCase().replace("lopend", "lopen");
    return labels.map((l, i) => ({ i, at: p.indexOf(l.toLowerCase()) })).filter((x) => x.at >= 0).sort((a, b) => a.at - b.at).map((x) => x.i);
  }
  var MODELS = {
    "GB-PLAATS"(it) {
      let p = it.prompt;
      if (/tiende|honderdste/.test(p)) {
        let m = unminus(p).match(/(\d+) (tiende|tienden|honderdste|honderdsten) \(([\d,]+)\) (groter|kleiner) dan ([\d,]+)/);
        if (!m) return "";
        let step = nlv(m[3]) * (m[4] === "kleiner" ? -1 : 1), start = nlv(m[5]), res = Math.round((start + step) * 1e3) / 1e3, d = decs(start, res, step), ia = String(Math.floor(Math.max(start, res))).length, keys = [...PLACE_KEYS.slice(5 - ia), ...["t", "h", "d"].slice(0, d)], A = digitsOf(start, ia, d), R = digitsOf(res, ia, d), stepCells = keys.map((k, i) => {
          let pos = i - ia;
          return k === (m[2].startsWith("tiend") ? "t" : "h") ? `${step < 0 ? "−" : "+"}${m[1]}` : "";
        });
        return figure(placeTable(keys.map((k) => PLACE_COLS[k]), [{ label: fmtN(start), cells: [...A.int, ...A.dec] }, { label: m[4] === "kleiner" ? "eraf" : "erbij", cells: stepCells, cls: "step" }, { label: "=", cells: [...R.int, ...R.dec], cls: "sum" }], keys.indexOf(m[2].startsWith("tiend") ? "t" : "h")), `Zet ${mstrong(fmtN(start))} in het schema. Tel ${m[1]} ${m[2].startsWith("tiend") ? "tiende" : "honderdste"} ${m[4] === "kleiner" ? "eraf" : "erbij"} in de kolom ${mstrong(m[2].startsWith("tiend") ? "t (tienden)" : "h (honderdsten)")}. Wordt het 10 of meer? Dan gaat er 1 naar de kolom links. Je krijgt ${mstrong(fmtN(res))}.`);
      }
      let found = [...p.matchAll(/(\d+) (tienduizendtal(?:len)?|duizendtal(?:len)?|honderdtal(?:len)?|tiental(?:len)?|eenhe(?:id|den))/g)];
      if (!found.length) return "";
      let idx = (w) => w.startsWith("tienduizend") ? 0 : w.startsWith("duizend") ? 1 : w.startsWith("honderd") ? 2 : w.startsWith("tient") ? 3 : 4, dig = [0, 0, 0, 0, 0];
      found.forEach((f) => dig[idx(f[2])] += Number(f[1]));
      let top = Math.min(...found.map((f) => idx(f[2]))), keys = PLACE_KEYS.slice(top), cells = dig.slice(top).map(String), value = dig.reduce((s, d, i) => s + d * 10 ** (4 - i), 0), sumText = keys.map((k, i) => `${cells[i]} \xD7 ${fmtN(10 ** (4 - top - i))}`).join(" + ");
      return figure(placeTable(keys.map((k) => PLACE_COLS[k]), [{ cells, zero: !0 }]), `Zet elk cijfer in de goede kolom. Staat er niets in een kolom? Schrijf dan een ${mstrong("0")}. ${esc(sumText)} = ${mstrong(fmtN(value))}.`);
    },
    "GB-VERGELIJK"(it) {
      let o = optNums(it);
      if (o.length < 2) return "";
      let [a, b] = [o[0].p.v, o[1].p.v], t = compareTable([Math.max(a, b), Math.min(a, b)]);
      return figure(t.html, `${t.padNote ? `Maak de getallen even lang: zet ${mstrong("0")} erachter (grijs). ` : ""}${String(Math.floor(Math.max(a, b))).length !== String(Math.floor(Math.min(a, b))).length ? `${mstrong(fmtN(Math.max(a, b)))} heeft meer cijfers voor de komma. Dus dat getal is groter.` : t.col ? `Kijk van links naar rechts. Het eerste verschil zit bij de ${mstrong(t.col)}: ${t.digits[0]} is meer dan ${t.digits[1]}. Dus ${mstrong(fmtN(Math.max(a, b)))} is groter.` : "De getallen zijn gelijk."}`);
    },
    "GB-ORDENEN"(it) {
      let vals = it.content.items.map((t) => nlv(t)), sorted = [...vals].sort((a, b) => a - b), dec = decs(...vals) > 0;
      if (!dec) {
        let t = compareTable(sorted);
        return figure(t.html, `Zet de getallen onder elkaar in een ${mstrong("positieschema")}, de eenheden recht onder elkaar. Tel eerst de cijfers: meer cijfers is groter. Bij evenveel cijfers kijk je van links naar rechts. Van klein naar groot: ${mstrong(sorted.map(fmtN).join(" – "))}.`);
      }
      let lo = Math.floor(sorted[0] * 10 + 1e-9) / 10, hi = Math.ceil(sorted[3] * 10 - 1e-9) / 10;
      hi - lo < 0.1 + 1e-9 && (hi = Math.round((lo + 0.1) * 10) / 10);
      let tstep = hi - lo <= 0.31 ? 0.05 : 0.1, ticks = Array.from({ length: Math.round((hi - lo) / tstep) + 1 }, (_, i) => Math.round((lo + i * tstep) * 1e3) / 1e3);
      return figure(jumpLine({ min: lo, max: hi, ticks, points: sorted.map((v, i) => ({ v, label: fmtN(v), color: MCOL[i % MCOL.length], up: i % 2 ? 22 : 0 })), label: "Getallen op de getallenlijn" }), `Zet de getallen op de getallenlijn van ${fmtN(lo)} tot ${fmtN(hi)}. Hoe verder naar rechts, hoe groter. Van links naar rechts: ${mstrong(sorted.map(fmtN).join(" – "))}.`);
    },
    "GB-LIJN"(it) {
      let c = it.content, v = Number(it.answer.value), mid = (c.min + c.max) / 2, q1 = c.min + (c.max - c.min) / 4, q3 = c.min + 3 * (c.max - c.min) / 4, near = [c.min, q1, mid, q3, c.max].reduce((b, x) => Math.abs(x - v) < Math.abs(b - v) ? x : b, c.min), ticks = [c.min, mid, c.max, q1, q3];
      return figure(jumpLine({ min: c.min, max: c.max, ticks, zero: c.min < 0 && c.max > 0, points: [{ v, label: fmtN(v) }], label: "Getallenlijn met ijkpunten" }), `Zoek eerst het midden: ${mstrong(fmtN(mid))}. Een kwart van de lijn is ${mstrong(fmtN(q1))}, driekwart is ${mstrong(fmtN(q3))}. ${fmtN(v)} ligt ${v === near ? `precies bij ${fmtN(near)}` : `vlak bij ${mstrong(fmtN(near))}`}.`);
    },
    "GR-SPLITSEN"(it) {
      let m = unminus(it.prompt).match(/([\d,.]+)\s*=\s*([\d,.]+)\s*\+/);
      if (!m) return "";
      let total = nlv(m[1]), start = nlv(m[2]), jumps = aanvulJumps(start, total), res = Math.round((total - start) * 1e3) / 1e3;
      return figure(jumpLine({ jumps, label: "Aanvullen op de getallenlijn" }), `${jumpText(jumps, start)} Tel de sprongen op: ${jumps.map((j) => fmtN(Math.round((j[1] - j[0]) * 1e3) / 1e3)).join(" + ")} = ${mstrong(fmtN(res))}.`);
    },
    "AU-PLUSMIN"(it) {
      let m = unminus(it.prompt).match(/(\d+)\s*([+-])\s*(\d+)/);
      if (!m) return "";
      let a = Number(m[1]), b = Number(m[3]), plus = m[2] === "+", jumps = plus ? rijgPlus(a, b) : rijgMin(a, b), res = plus ? a + b : a - b;
      return figure(jumpLine({ jumps, label: "Sprongen op de getallenlijn" }), `${jumpText(jumps, a)} Je komt uit op ${mstrong(fmtN(res))}.`);
    },
    "ST-OPTELLEN"(it) {
      return MODELS["AU-PLUSMIN"](it);
    },
    "ST-AFTREKKEN"(it) {
      let m = unminus(it.prompt).match(/(\d+)\s*-\s*(\d+)/);
      if (!m) return "";
      let a = Number(m[1]), b = Number(m[2]);
      if (it.level === "B" || b > a / 2) {
        let jumps = aanvulJumps(b, a);
        return figure(jumpLine({ jumps, label: "Aftrekken door aanvullen" }), `Aftrekken door ${mstrong("aanvullen")}: hoeveel is het van ${fmtN(b)} naar ${fmtN(a)}? ${jumps.map((j) => `Spring ${mstrong(sign(j[1] - j[0]))} naar ${fmtN(j[1])}.`).join(" ")} Samen ${mstrong(fmtN(a - b))}.`);
      }
      return MODELS["AU-PLUSMIN"](it);
    },
    "GR-SCHATTEN"(it) {
      let m = unminus(it.prompt).match(/(\d+)\s*([+-])\s*(\d+)/);
      if (!m) return "";
      let a = Number(m[1]), b = Number(m[3]), base = Math.max(a, b) >= 200 ? 100 : 10, ra = Math.round(a / base) * base, rb = Math.round(b / base) * base, res = m[2] === "+" ? ra + rb : ra - rb;
      return figure(`<div class="model-round">${[[a, ra], [b, rb]].map(([v, r]) => `<div><span class="r-from">${fmtN(v)}</span><span class="r-arrow">≈</span><span class="r-to">${fmtN(r)}</span></div>`).join("")}</div>`, `Maak er ronde getallen van: ${fmtN(a)} is ongeveer ${mstrong(fmtN(ra))} en ${fmtN(b)} is ongeveer ${mstrong(fmtN(rb))}. Dan is het ongeveer ${fmtN(ra)} ${m[2] === "+" ? "+" : "−"} ${fmtN(rb)} = ${mstrong(fmtN(res))}.`);
    },
    "AU-TAFELS"(it) {
      let m = unminus(it.prompt).match(/(\d+)\s*\xD7\s*(\d+)/);
      if (!m) return "";
      let a = Number(m[1]), b = Number(m[2]);
      if (a <= 10 && b <= 10) {
        let easy = [10, 5, 2].find((k) => k < a && a > 2), help = easy && a > 5 ? ` Handig: ${easy} \xD7 ${b} = ${easy * b}, en ${a - easy} \xD7 ${b} = ${(a - easy) * b} erbij: ${mstrong(fmtN(a * b))}.` : "";
        return figure(dotArray(a, b, { colorRows: !1 }), `${a} rijen van ${b} stippen. Tel per rij: ${Array.from({ length: Math.min(a, 4) }, (_, i) => (i + 1) * b).join(", ")}${a > 4 ? ", …" : ""} Samen ${mstrong(fmtN(a * b))}.${help}`);
      }
      let [s1, big] = a <= b ? [a, b] : [b, a], z = String(big).match(/0+$/)?.[0].length || 0, core = big / 10 ** z;
      return figure(chain([`${s1} \xD7 ${core}`, "=", `${fmtN(s1 * core)}`, `\xD7 ${fmtN(10 ** z)}`, `${fmtN(s1 * big)}`]), `Reken eerst zonder de nullen: ${s1} \xD7 ${core} = ${s1 * core}. Zet de ${z === 1 ? "0" : `${z} nullen`} er weer achter: ${mstrong(fmtN(s1 * big))}.`);
    },
    "AU-DELEN"(it) {
      let m = unminus(it.prompt).match(/(\d+)\s*:\s*(\d+)/);
      if (!m) return "";
      let a = Number(m[1]), b = Number(m[2]), q = a / b;
      if (a <= 100 && b <= 10 && q <= 10) return figure(dotArray(b, q), `Verdeel ${a} stippen over ${b} rijen. In elke rij komen ${mstrong(q)} stippen. Controle: ${b} \xD7 ${q} = ${a}.`);
      let z = String(a).match(/0+$/)?.[0].length || 0, core = a / 10 ** z;
      for (; z > 0 && core % b !== 0; ) core = core * 10, z--;
      return figure(chain([fmtN(a), `: ${fmtN(10 ** z)}`, fmtN(core), `: ${b}`, fmtN(core / b), `\xD7 ${fmtN(10 ** z)}`, fmtN(q)]), `Haal de nullen eraf: ${fmtN(core)} : ${b} = ${fmtN(core / b)} (tafel van ${b}). Zet de nullen er weer achter: ${mstrong(fmtN(q))}.`);
    },
    "GR-KEERDEEL"(it) {
      let m = unminus(it.prompt).match(/(\d+)\s*\xD7\s*(\d+)\s*=\s*(\d+)[^\d]+(\d+)\s*:\s*(\d+)/);
      if (!m) return "";
      let [x, y, prod, a, b] = m.slice(1).map(Number), q = a / b;
      return figure(dotArray(b, q), `${a} stippen in ${b} rijen: in elke rij ${mstrong(q)}. Want ${q} \xD7 ${b} = ${a}. Delen is terugrekenen met de keersom.`);
    },
    "ST-KEERDEEL"(it) {
      let m = unminus(it.prompt).match(/(\d+)\s*\xD7\s*(\d+)/);
      if (!m) return "";
      let a = Number(m[1]), b = Number(m[2]), [s1, big] = a <= b ? [a, b] : [b, a], parts;
      big >= 100 ? parts = [Math.floor(big / 100) * 100, big % 100].filter(Boolean) : big % 10 === 9 && big > 10 ? parts = [big + 1, -1] : parts = [Math.floor(big / 10) * 10, big % 10].filter(Boolean);
      let ps = parts.filter((p) => p > 0), neg = parts.find((p) => p < 0), total = s1 * big;
      return neg ? figure(areaModel(s1, [big + 1]), `Handig: ${big} is bijna ${big + 1}. Reken ${s1} \xD7 ${big + 1} = ${fmtN(s1 * (big + 1))}. Je hebt ${s1} \xD7 1 = ${s1} te veel: ${fmtN(s1 * (big + 1))} − ${s1} = ${mstrong(fmtN(total))}.`) : figure(areaModel(s1, ps), `Splits ${fmtN(big)} in ${ps.map(fmtN).join(" en ")}. Reken elk deel uit: ${ps.map((p) => `${s1} \xD7 ${fmtN(p)} = ${fmtN(s1 * p)}`).join(" en ")}. Samen ${mstrong(fmtN(total))}.`);
    },
    "CX-VERDELEN"(it) {
      let m = unminus(it.story || "").match(/(\d+)[^.]*?\.\s*In elk[^.]*?(\d+)/);
      if (!m) return "";
      let total = Number(m[1]), size = Number(m[2]), full = Math.floor(total / size), rest = total % size, n = full + (rest ? 1 : 0);
      return figure(busRow(total, size), `${total} : ${size} = ${full}, en er blijven er ${rest} over. ${rest ? `Ook voor die ${rest} is er nog een groep nodig. Samen ${mstrong(n)}.` : `Dat past precies: ${mstrong(n)}.`}${n > 12 ? " (Niet alle groepen staan op het plaatje.)" : ""}`);
    },
    "GR-VERDUBBEL"(it) {
      let m = unminus(it.prompt).match(/helft van ([\d,]+)/);
      if (!m) return "";
      let v = nlv(m[1]), w = Math.floor(v), d = Math.round((v - w) * 1e3) / 1e3, a = w % 2 ? w - 1 : w, b = Math.round((v - a) * 1e3) / 1e3;
      return figure(`<div class="model-tree"><div class="t-top">${fmtN(v)}</div><div class="t-row"><span>${fmtN(a)}</span><span>${fmtN(b)}</span></div><div class="t-half"><span>helft: ${fmtN(a / 2)}</span><span>helft: ${fmtN(b / 2)}</span></div><div class="t-sum">${fmtN(a / 2)} + ${fmtN(b / 2)} = ${fmtN(v / 2)}</div></div>`, `Splits ${fmtN(v)} in twee handige delen: ${fmtN(a)} en ${fmtN(b)}. Neem van elk deel de helft. Samen ${mstrong(fmtN(v / 2))}.`);
    },
    "BR-HERKEN"(it) {
      let v = it.content.visual;
      if (v && v.parts) {
        let g = gcd(v.shaded, v.parts), texts = Array.from({ length: v.parts }, (_, i) => String(i + 1)), groups = g > 1 && it.level === "B" ? Array.from({ length: v.parts / g + 1 }, (_, i) => ({ at: i * g, text: "" })) : null;
        return figure(stripSvg(v.parts, [{ from: 0, to: v.shaded, color: MC.a }], { texts, topLabels: groups, label: "Breukenstrook" }), `Leg het geheel plat als een ${mstrong("strook")}. Het geheel heeft ${v.parts} gelijke stukken (de noemer). ${v.shaded === 1 ? "Er is 1 stuk" : `Er zijn ${v.shaded} stukken`} gekleurd (de teller): ${mstrong(`${v.shaded}/${v.parts}`)}.${g > 1 && it.level === "B" ? ` Neem steeds ${g} stukken samen (dikke streep): dan zijn er ${v.parts / g} groepen, en ${v.shaded / g === 1 ? "1 groep is" : `${v.shaded / g} groepen zijn`} gekleurd. ${v.shaded}/${v.parts} = ${mstrong(`${v.shaded / g}/${v.parts / g}`)}.` : ""}`);
      }
      let o = optNums(it).filter((x) => x.p.f);
      if (o.length < 2) return "";
      return figure(o.map((x, i) => stripSvg(x.p.f.d, [{ from: 0, to: x.p.f.n, color: MCOL[i % MCOL.length] }], { height: 34, y: 6, label: `Strook ${x.text}` }) + `<p class="strip-label">${esc(x.text)}</p>`).join(""), `Teken elke breuk als een strook, allemaal even lang. Welke strook is het verst gekleurd? ${mstrong(o.reduce((b, x) => x.p.v > b.p.v ? x : b).text)} is het grootst.`);
    },
    "BR-REKENEN"(it) {
      let p = unminus(it.prompt), m = p.match(/(\d+)\/(\d+)\s*\+\s*(\d+)\/(\d+)/);
      if (m) {
        let [n1, d1, n2, d2] = m.slice(1).map(Number), D = d1 * d2 / gcd(d1, d2), a = n1 * D / d1, b = n2 * D / d2, total = a + b, whole = total >= D;
        if (D > 24 || total > D * 2) return "";
        let parts = whole ? D * Math.ceil(total / D) : D;
        let conv = [[n1, d1, a], [n2, d2, b]].filter((q) => q[1] !== D).map((q) => `${q[0]}/${q[1]} = ${q[2]}/${D}`);
        return figure((conv.length ? `<p class="strip-label">Maak eerst gelijknamig: ${conv.join(" en ")}.</p>` : "") + stripSvg(parts, [{ from: 0, to: a, color: MC.a }, { from: a, to: a + b, color: MC.b }], { label: "Breukenstrook", topLabels: whole ? [{ at: D, text: "1 geheel", bold: !0 }] : null }), `Een strook in ${mstrong(D)} gelijke stukken. Kleur eerst ${a} stukken (blauw), dan nog ${b} stukken (oranje). Samen ${mstrong(`${total}/${D}`)}${whole ? `, dat is ${total === D ? "1 geheel" : `meer dan 1 geheel`}` : ""}.`);
      }
      let q = p.match(/(\d+)\/(\d+) van (\d+)/);
      if (!q) return "";
      let [n, d, N] = q.slice(1).map(Number), each = N / d;
      return figure(stripSvg(d, [{ from: 0, to: n, color: MC.a }], { texts: Array.from({ length: d }, () => fmtN(each)), label: "Strook verdeeld in gelijke delen" }), `Verdeel ${fmtN(N)} in ${mstrong(d)} gelijke stukken: ${fmtN(N)} : ${d} = ${fmtN(each)}. Je hebt er ${n} nodig: ${n} \xD7 ${fmtN(each)} = ${mstrong(fmtN(n * each))}.`);
    },
    "BR-OMZETTEN"(it) {
      let p = unminus(it.prompt), m = p.match(/procent is ([\d,/]+)\?/);
      if (m) {
        let x = anyParse(m[1]);
        if (!x) return "";
        let pc = Math.round(x.v * 1e3) / 10;
        return figure(doubleStrip({ topLeft: "0", topRight: "1", bottomLeft: "0%", bottomRight: "100%", shade: { from: 0, to: x.v }, marks: [{ f: x.v, top: m[1], bottom: `${fmtN(pc)}%`, bold: !0, color: MC.red }, ...[0.25, 0.5, 0.75].map((f) => ({ f, dash: !0, color: MC.grey }))], label: "Dubbele strook: getal en procent" }), `Boven staat het getal (van 0 tot 1), onder de procenten (van 0% tot 100%). 1 geheel = 100%. ${esc(m[1])} staat op dezelfde plek als ${mstrong(`${fmtN(pc)}%`)}.`);
      }
      let k = p.match(/Schrijf (\d+)\/(\d+) als kommagetal/);
      if (k) {
        let [n, d] = [Number(k[1]), Number(k[2])];
        if (d > 20) {
          if (100 % d) return "";
          let per = 100 / d, filled = n * per, c = 26, sv = "";
          for (let i = 0; i < 100; i++) sv += `<rect x="${16 + i % 10 * c}" y="${10 + Math.floor(i / 10) * c}" width="${c}" height="${c}" fill="${i < filled ? MC.a : "#fff"}" stroke="#9c9b95" stroke-width="1"/>`;
          return figure(msvg(10 * c + 32, 10 * c + 20, sv, "Honderdveld"), `Een ${mstrong("honderdveld")}: 1 geheel = 100 hokjes. ${d} \xD7 ${per} = 100, dus 1/${d} is ${per} hokjes. ${n}/${d} is ${n} \xD7 ${per} = ${filled} hokjes van de 100 = ${filled}/100 = ${mstrong(fmtN(filled / 100))}.`);
        }
        let lbl = Array.from({ length: d + 1 }, (_, i) => ({ at: i, text: i === n ? fmtN(i / d) : i === 0 ? "0" : i === d ? "1" : d <= 10 ? fmtN(i / d) : "", bold: i === n, color: i === n ? MC.red : STROKE }));
        return figure(stripSvg(d, [{ from: 0, to: n, color: MC.a }], { topLabels: lbl, label: "Strook van 0 tot 1" }), `Een strook van 0 tot 1 in ${d} gelijke stukken. Elk stuk is 1 : ${d} = ${fmtN(1 / d)}. ${n} stukken is ${n} \xD7 ${fmtN(1 / d)} = ${mstrong(fmtN(n / d))}.`);
      }
      let o = optNums(it);
      if (o.length < 2) return "";
      return figure(jumpLine({ min: 0, max: 1, ticks: [0, 0.25, 0.5, 0.75, 1], points: o.map((x, i) => ({ v: x.p.v, label: x.text, color: MCOL[i % MCOL.length], up: i % 2 ? 22 : 0 })), label: "Getallenlijn van 0 tot 1" }), `Zet alles op dezelfde getallenlijn van 0 tot 1 (0% tot 100%). ${o.map((x) => `${esc(x.text)} = ${fmtN(Math.round(x.p.v * 1e3) / 10)}%`).join(", ")}. Het grootste getal staat het meest rechts.`);
    },
    "BR-PROCENT"(it) {
      let p = unminus(it.prompt), m = p.match(/(\d+)% van ([\d\s.,]+)\?/);
      if (m) {
        let pc = Number(m[1]), N = nlv(m[2]), ten = N / 10, res = N * pc / 100, marks = [{ f: 0.1, top: "10%", bottom: fmtN(ten), color: MC.c }, ...pc !== 10 ? [{ f: pc / 100, top: `${pc}%`, bottom: fmtN(res), bold: !0, color: MC.red }] : [], ...[50].filter((q) => q !== pc).map((q) => ({ f: q / 100, top: `${q}%`, bottom: fmtN(N * q / 100), dash: !0, color: MC.grey }))];
        let how = pc === 50 ? `50% is de helft: ${fmtN(N)} : 2 = ${fmtN(res)}.` : pc === 25 ? `25% is een kwart: ${fmtN(N)} : 4 = ${fmtN(res)}.` : pc === 10 ? `10% is een tiende: ${fmtN(N)} : 10 = ${fmtN(res)}.` : pc % 10 === 0 ? `10% = ${fmtN(ten)}. ${pc}% is ${pc / 10} \xD7 zo veel: ${pc / 10} \xD7 ${fmtN(ten)} = ${fmtN(res)}.` : `10% = ${fmtN(ten)}, 5% = ${fmtN(ten / 2)}. Samen ${pc}% = ${fmtN(res)}.`;
        return figure(doubleStrip({ bottomLeft: "0", bottomRight: fmtN(N), shade: { from: 0, to: pc / 100 }, marks, label: "Procentenstrook" }), `Boven de procenten, onder de getallen. 100% = ${mstrong(fmtN(N))}. ${how}`);
      }
      let k = (it.story || "") + " " + p, mm = unminus(k).match(/kost €\s*([\d.,]+)[^%]*?(\d+)% korting/);
      if (!mm) return "";
      let price = nlv(mm[1]), pc = Number(mm[2]), off = price * pc / 100, pay = price - off;
      return figure(doubleStrip({ bottomLeft: "€ 0", bottomRight: fmtE(price), shade: { from: 0, to: 1 - pc / 100, color: MC.c, second: { from: 1 - pc / 100, to: 1, color: MC.b } }, marks: [{ f: 1 - pc / 100, top: `${100 - pc}% betalen`, bottom: fmtE(pay), bold: !0, color: MC.c }], label: "Procentenstrook met korting" }), `De hele prijs is 100% = ${fmtE(price)}. De korting is ${pc}% (oranje): ${fmtE(off)}. Jij betaalt de rest, ${100 - pc}% (groen): ${fmtE(price)} − ${fmtE(off)} = ${mstrong(fmtE(pay))}.`);
    },
    "CX-GELD"(it) {
      let s = unminus(it.story || ""), m = s.match(/(\d+) [^.]*? van €\s*([\d,]+) per stuk\. [^.]*?€\s*([\d,]+)/);
      if (m) {
        let n = Number(m[1]), each = nlv(m[2]), paid = nlv(m[3]), cost = n * each, jumps = aanvulJumps(cost, paid, [1, 10, 100]);
        return figure(jumpLine({ jumps, label: "Wisselgeld: aanvullen", money: !0 }), `Eerst wat het kost: ${n} \xD7 ${fmtE(each)} = ${mstrong(fmtE(cost))}. Tel dan terug zoals in de winkel: van ${fmtE(cost)} naar ${fmtE(paid)}. ${jumps.map((j) => `+ ${fmtE(j[1] - j[0])}`).join(", ")}. Samen ${mstrong(fmtE(paid - cost))}.`);
      }
      let k = s.match(/kost €\s*([\d,]+)\.[^€]*€\s*([\d,]+) korting[^€]*€\s*([\d,]+)/);
      if (k) {
        let [price, off, bon] = k.slice(1, 4).map(nlv), rest = price - off - bon, parts = [{ v: off, t: "korting", c: MC.b }, { v: bon, t: "bon", c: MC.d }, { v: rest, t: "zelf betalen", c: MC.c }], W = 460, x = 20, sv = "";
        for (let q of parts) {
          let w = W * q.v / price;
          sv += `<rect x="${x}" y="18" width="${w}" height="54" fill="${q.c}" opacity="0.85" stroke="#fff" stroke-width="2"/>` + mtext(x + w / 2, 50, fmtE(q.v), { bold: !0, color: "#fff", size: 15 }) + mtext(x + w / 2, 92, q.t, { size: 13 }), x += w;
        }
        return figure(msvg(W + 40, 104, sv, "Strook van de prijs"), `De hele strook is de prijs: ${fmtE(price)}. Haal de korting (${fmtE(off)}) en de bon (${fmtE(bon)}) eraf. Wat overblijft betaal je zelf: ${mstrong(fmtE(rest))}.`);
      }
      let pv = [...s.matchAll(/Provider (\w) kost €\s*([\d,]+) per maand(?: plus eenmalig €\s*([\d,]+))?/g)];
      if (pv.length < 2) return "";
      let months = 12, rows = pv.map((q) => ({ name: q[1], per: nlv(q[2]), once: q[3] ? nlv(q[3]) : 0 }));
      rows.forEach((r) => r.total = r.per * months + r.once);
      let best = rows.reduce((a, b) => a.total <= b.total ? a : b), other = rows.find((r) => r !== best);
      return figure(`<div class="model-wrap"><table class="model-table"><thead><tr><th></th><th scope="col">12 maanden</th><th scope="col">eenmalig</th><th scope="col">totaal</th></tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">Provider ${esc(r.name)}</th><td>12 \xD7 ${fmtE(r.per)} = ${fmtE(r.per * months)}</td><td>${r.once ? fmtE(r.once) : "–"}</td><td class="${r === best ? "hl" : ""}">${fmtE(r.total)}</td></tr>`).join("")}</tbody></table></div>`, `Zet alles in een tabel. Reken per provider het totaal voor een jaar uit. Verschil: ${fmtE(other.total)} − ${fmtE(best.total)} = ${mstrong(fmtE(other.total - best.total))}.`);
    },
    "CX-TIJD"(it) {
      let s = unminus(`${it.story || ""} ${it.prompt}`), times = [...s.matchAll(/(\d{1,2}):(\d{2})/g)].map((x) => Number(x[1]) * 60 + Number(x[2])), dur = s.match(/duurt (\d+) minuten/);
      if (times.length >= 1 && dur) {
        let from = times[0], to = from + Number(dur[1]), jumps = timeJumps(from, to);
        return timeLine(jumps, `Begin om ${mstrong(timeStr(from))}. Spring eerst naar het hele uur. ${jumps.map((j) => `+${j[1] - j[0]} minuten: ${timeStr(j[1])}.`).join(" ")} Je komt aan om ${mstrong(timeStr(to))}.`);
      }
      if (times.length >= 2) {
        let [from, to] = times, jumps = timeJumps(from, to);
        return timeLine(jumps, `Van ${timeStr(from)} naar ${timeStr(to)}: spring eerst naar het hele uur. Tel de sprongen op: ${jumps.map((j) => j[1] - j[0]).join(" + ")} = ${mstrong(`${to - from} minuten`)}. Let op: een uur heeft 60 minuten.`);
      }
      return "";
    },
    "ME-TIJD"(it) {
      let v = it.content.visual;
      if (v && v.type === "klok") {
        let m = v.m, nxt = m > 15, hr = (nxt ? v.h % 12 + 1 : v.h % 12) || 12, W = ["", "een", "twee", "drie", "vier", "vijf", "zes", "zeven", "acht", "negen", "tien", "elf", "twaalf", "dertien", "veertien"], mw = m === 0 ? "heel" : m < 15 ? `${W[m]} over` : m === 15 ? "kwart over" : m < 30 ? `${W[30 - m]} voor half` : m === 30 ? "half" : m < 45 ? `${W[m - 30]} over half` : m === 45 ? "kwart voor" : `${W[60 - m]} voor`, phrase = m === 0 ? `${hr} uur` : `${mw} ${hr}`, svg = renderVisual(v).replace('<div class="q-visual">', "").replace(/<\/div>$/, ""), extra = `${mtext(100, 3, "heel uur", { size: 14, bold: !0, color: MC.c })}${mtext(196, 105, "kwart over", { size: 14, bold: !0, color: MC.c, anchor: "start" })}${mtext(100, 208, "half", { size: 14, bold: !0, color: MC.c })}${mtext(4, 105, "kwart voor", { size: 14, bold: !0, color: MC.c, anchor: "end" })}`;
        return figure(overlayChart(svg.replace('viewBox="0 0 200 200" width="200"', 'viewBox="-84 -12 368 226" width="368"'), extra), `Kijk eerst naar de ${mstrong("grote wijzer")} (blauw): die staat op ${m === 0 ? 12 : m / 5}. Dat is ${mstrong(m === 0 ? "het hele uur" : mw)}. Kijk dan naar de ${mstrong("kleine wijzer")}. ${nxt ? `Na kwart over noem je het ${mstrong("volgende")} uur: ${hr}.` : `Het uur is ${hr}.`} Het is ${mstrong(phrase)}.`);
      }
      return MODELS["CX-TIJD"](it);
    },
    "TE-TEMP"(it) {
      let s = unminus(`${it.story || ""} ${it.prompt}`), m = s.match(/Het is (-?\d+) \xB0C\. Het wordt (\d+) graden (warmer|kouder)/);
      if (m) {
        let a = Number(m[1]), d = Number(m[2]) * (m[3] === "warmer" ? 1 : -1), b = a + d, jumps = a < 0 && b > 0 || a > 0 && b < 0 ? [[a, 0], [0, b]] : [[a, b]];
        return figure(jumpLine({ jumps, zero: !0, label: "Temperatuur op de getallenlijn", unit: "\xB0" }), `Begin bij ${mstrong(`${fmtN(a)} \xB0C`)}. ${jumps.length > 1 ? `Spring eerst naar ${mstrong("0")}: dat is ${Math.abs(a)} graden. Dan nog ${Math.abs(b)} graden verder.` : `Spring ${Math.abs(d)} graden.`} Je komt uit op ${mstrong(`${fmtN(b)} \xB0C`)}.`);
      }
      let v = s.match(/(-?\d+) \xB0C\. Overdag was het (-?\d+) \xB0C/);
      if (v) {
        let a = Number(v[1]), b = Number(v[2]), jumps = a < 0 && b > 0 ? [[a, 0], [0, b]] : [[a, b]];
        return figure(jumpLine({ jumps, zero: !0, label: "Verschil op de getallenlijn", unit: "\xB0" }), `Het verschil is de afstand op de getallenlijn. ${jumps.length > 1 ? `Van ${fmtN(a)} naar 0 is ${Math.abs(a)}. Van 0 naar ${fmtN(b)} is ${b}. Samen ${mstrong(Math.abs(a) + b)} graden.` : `${mstrong(Math.abs(b - a))} graden.`}`);
      }
      let o = optNums({ content: { options: (it.content.options || []).map((x) => ({ ...x, text: x.text.replace(/\s*\xB0C/, "") })) } });
      if (o.length < 2) return "";
      let lo = Math.min(...o.map((x) => x.p.v)), hi = Math.max(...o.map((x) => x.p.v));
      return figure(jumpLine({ min: Math.min(lo, 0) - 2, max: Math.max(hi, 0) + 2, ticks: [0], zero: !0, points: o.map((x, i) => ({ v: x.p.v, label: `${fmtN(x.p.v)}\xB0`, color: MCOL[i % MCOL.length], up: i % 2 ? 22 : 0 })), label: "Temperaturen op de getallenlijn" }), `Zet de temperaturen op een getallenlijn (een liggende thermometer). Links is het kouder, rechts warmer. Het koudst: ${mstrong(`${fmtN(lo)} \xB0C`)}. Het warmst: ${fmtN(hi)} \xB0C.`);
    },
    "VH-TABEL"(it) {
      let s = unminus(`${it.story || ""} ${it.prompt}`), m = s.match(/(\d+(?:,\d+)?)\s+([a-zé ]+?)\s+kost(?:en)?\s+€\s*([\d,]+)\.\s*(?:Hoeveel|Wat)\s+kost(?:en)?\s+(\d+(?:,\d+)?)\s+([a-zé ]+?)(?:\s+van dezelfde [a-z]+)?\?/i);
      if (!m) return "";
      return ratioModel(nlv(m[1]), nlv(m[3]), nlv(m[4]), m[2].trim(), "prijs (\u20ac)", money2);
    },
    "VH-RECEPT"(it) {
      let m = unminus(it.prompt).match(/voor (\d+) personen gebruikt (\d+) (gram|ml|milliliter|stuks?) ([a-zé]+).*?voor (\d+) personen/i);
      if (!m) return "";
      return ratioModel(Number(m[1]), Number(m[2]), Number(m[5]), "personen", `${m[4]} (${m[3]})`, fmtN);
    },
    "VH-PRIJS"(it) {
      let p = unminus(it.prompt), offers = [...p.matchAll(/Aanbieding (\d): (\d+) ([a-z ]+?) voor €\s*([\d,]+)/g)];
      if (offers.length >= 2) {
        let rows = offers.map((o) => ({ nr: o[1], n: Number(o[2]), what: o[3], price: nlv(o[4]) }));
        rows.forEach((r) => r.each = r.price / r.n);
        let best = rows.reduce((a, b) => a.each <= b.each ? a : b);
        return figure(`<div class="model-wrap"><table class="model-table"><thead><tr><th></th><th scope="col">aantal</th><th scope="col">prijs</th><th scope="col">→ 1 stuk</th></tr></thead><tbody>${rows.map((r) => `<tr><th scope="row">Aanbieding ${r.nr}</th><td>${r.n}</td><td>${fmtE(r.price)}</td><td class="${r === best ? "hl" : ""}">${fmtE(r.price)} : ${r.n} = ${fmtE(r.each)}</td></tr>`).join("")}</tbody></table></div>`, `Reken voor elke aanbieding uit wat ${mstrong("1 stuk")} kost (delen door het aantal). Het laagste bedrag per stuk is het goedkoopst: ${mstrong(`aanbieding ${best.nr}`)}.`);
      }
      let m = p.match(/(\d+(?:,\d+)?) (kilo|liter|meter|stuks?) ([a-zé]+) kost €\s*([\d,]+)\. Wat kost (\d+(?:,\d+)?) /i);
      return m ? ratioModel(nlv(m[1]), nlv(m[4]), nlv(m[5]), m[2], "prijs (\u20ac)", money2) : "";
    },
    "ME-EENHEDEN"(it) {
      let p = unminus(it.prompt), m = p.match(/Hoeveel (\w+) is ([\d,]+) (\w+)\?/);
      if (!m) return "";
      let toW = m[1], v = nlv(m[2]), fromW = m[3];
      if (/minuten/.test(toW) && /uur/.test(fromW)) {
        let mins = v * 60, whole = Math.floor(v), frac = Math.round((v - whole) * 1e3) / 1e3;
        return figure(ratioTable(["uren", "minuten"], [["1", ...whole > 1 ? [String(whole)] : [], ...frac ? [fmtN(frac)] : [], fmtN(v)], ["60", ...whole > 1 ? [String(whole * 60)] : [], ...frac ? [fmtN(frac * 60)] : [], fmtN(mins)]], []), `1 uur = ${mstrong("60 minuten")} (niet 100!). ${whole > 1 ? `${whole} uur = ${whole * 60} minuten. ` : ""}${frac ? `${fmtN(frac)} uur is ${{ 0.25: "een kwart uur", 0.5: "een half uur", 0.75: "driekwart uur" }[frac] || `${fmtN(frac)} \xD7 60 minuten`} = ${fmtN(frac * 60)} minuten. ` : ""}Samen ${mstrong(`${fmtN(mins)} minuten`)}.`);
      }
      let fu = UNIT_ALIAS[fromW] || fromW, tu = UNIT_ALIAS[toW] || toW, kind = Object.keys(METRIC).find((k) => METRIC[k].includes(fu) && METRIC[k].includes(tu));
      if (!kind) return "";
      let steps = METRIC[kind].indexOf(tu) - METRIC[kind].indexOf(fu), factor = 10 ** Math.abs(steps), res = steps > 0 ? v * factor : v / factor;
      return figure(stairs(kind, fu, tu, v), `Het ${mstrong("metriek trapje")}: van ${fu} naar ${tu} is ${Math.abs(steps)} ${Math.abs(steps) === 1 ? "stap" : "stappen"} ${steps > 0 ? "omlaag. Elke stap omlaag is \xD7 10" : "omhoog. Elke stap omhoog is : 10"}. Dus ${steps > 0 ? "\xD7" : ":"} ${fmtN(factor)}: ${fmtN(v)} ${steps > 0 ? "\xD7" : ":"} ${fmtN(factor)} = ${mstrong(`${fmtN(Math.round(res * 1e3) / 1e3)} ${tu}`)}.`);
    },
    "ME-OMTREK"(it) {
      let v = it.content.visual;
      if (!v) return "";
      if (v.type === "balk") {
        let f = v.unit === "cm" ? 10 : 1, l = v.l / f, b = v.b / f, h = v.h / f, vol = Math.round(l * b * h * 1e3) / 1e3;
        return figure(`<div class="model-chain">${[["lengte", v.l, l], ["breedte", v.b, b], ["hoogte", v.h, h]].map(([n, a, d]) => `<span class="chain-box"><small>${n}</small> ${fmtN(a)} ${esc(v.unit)} = ${fmtN(d)} dm</span>`).join("")}</div>`, `Een bakje van 10 bij 10 bij 10 cm (1 dm\xB3) is precies ${mstrong("1 liter")}. Reken daarom eerst om naar dm. Dan: lengte \xD7 breedte \xD7 hoogte = ${fmtN(l)} \xD7 ${fmtN(b)} \xD7 ${fmtN(h)} = ${mstrong(`${fmtN(vol)} liter`)}.`);
      }
      let w = v.w, h = v.h, area = /oppervlakte/i.test(it.prompt);
      if (w > 14 || h > 10 || !Number.isInteger(w * 2) || !Number.isInteger(h * 2)) return "";
      let c = 34, s = "", cols = Math.ceil(w), rows = Math.ceil(h);
      for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) {
        let cw = Math.min(1, w - j) * c, ch = Math.min(1, h - i) * c;
        s += `<rect x="${30 + j * c}" y="${24 + i * c}" width="${cw}" height="${ch}" fill="${area ? cw < c || ch < c ? MC.b : MC.a : "#fff"}" opacity="${area ? 0.35 : 1}" stroke="#bdbcb5" stroke-width="1"/>`;
      }
      let half = !Number.isInteger(w) || !Number.isInteger(h);
      return s += `<rect x="30" y="24" width="${w * c}" height="${h * c}" fill="none" stroke="${area ? STROKE : MC.red}" stroke-width="${area ? 2 : 4}"/>`, s += mtext(30 + w * c / 2, 17, `${fmtN(w)} ${v.unit}`, { bold: !0, size: 14 }) + mtext(30 + w * c + 8, 24 + h * c / 2 + 5, `${fmtN(h)} ${v.unit}`, { bold: !0, size: 14, anchor: "start" }), figure(msvg(w * c + 110, h * c + 40, s, area ? "Rooster met hokjes" : "Rand van de rechthoek"), area ? `De ${mstrong("oppervlakte")} is de vloer binnenin: tel de hokjes van 1 ${v.unit}\xB2. ${half ? "Oranje is een half hokje. " : ""}${fmtN(h)} rijen van ${fmtN(w)} hokjes = ${fmtN(h)} \xD7 ${fmtN(w)} = ${mstrong(`${fmtN(w * h)} ${v.unit}\xB2`)}.` : `De ${mstrong("omtrek")} is de rand eromheen (rood). Loop er met je vinger omheen: ${fmtN(w)} + ${fmtN(h)} + ${fmtN(w)} + ${fmtN(h)} = ${mstrong(`${fmtN(2 * (w + h))} ${v.unit}`)}.`);
    },
    "TB-TABEL"(it) {
      let v = it.content.visual;
      if (!v || v.type !== "tabel") return "";
      let p = unminus(it.prompt), hl = new Set(), how = "";
      let m = p.match(/om (\d{1,2}:\d{2}) in de bus bij ([^.]+)\. Hoe laat ben je bij ([^?]+)\?/);
      if (m) {
        let r1 = v.rows.findIndex((r) => r[0] === m[2]), col = r1 >= 0 ? v.rows[r1].indexOf(m[1]) : -1, r2 = v.rows.findIndex((r) => r[0] === m[3].trim());
        if (col < 1 || r2 < 0) return "";
        hl.add(`${r1},${col}`), hl.add(`${r2},${col}`), how = `Zoek de rij ${mstrong(m[2])} en daarin ${m[1]}. Blijf in die kolom (${esc(v.head[col])}) en ga omlaag naar de rij ${mstrong(m[3].trim())}: ${mstrong(v.rows[r2][col])}.`;
      } else {
        let k = p.match(/op (\w+) meer [a-z]+ dan op (\w+)\?/i);
        if (!k) return "";
        let r1 = v.rows.findIndex((r) => r[0].toLowerCase() === k[1].toLowerCase()), r2 = v.rows.findIndex((r) => r[0].toLowerCase() === k[2].toLowerCase());
        if (r1 < 0 || r2 < 0) return "";
        hl.add(`${r1},1`), hl.add(`${r2},1`), how = `Zoek de twee rijen: ${esc(v.rows[r1][0])} (${v.rows[r1][1]}) en ${esc(v.rows[r2][0])} (${v.rows[r2][1]}). Het verschil: ${v.rows[r1][1]} − ${v.rows[r2][1]} = ${mstrong(fmtN(nlv(v.rows[r1][1]) - nlv(v.rows[r2][1])))}.`;
      }
      return figure(`<div class="model-wrap"><table class="model-table"><caption>${esc(v.title)}</caption><thead><tr>${v.head.map((h) => `<th scope="col">${esc(h)}</th>`).join("")}</tr></thead><tbody>${v.rows.map((r, ri) => `<tr>${r.map((cell, ci) => ci === 0 ? `<th scope="row">${esc(cell)}</th>` : `<td class="${hl.has(`${ri},${ci}`) ? "hl" : ""}">${esc(cell)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`, `Gebruik een ${mstrong("liniaal of je vinger")}: eerst de goede rij, dan de goede kolom. ${how}`);
    },
    "TB-STAAF"(it) {
      let v = it.content.visual;
      if (!v || v.type !== "staaf") return "";
      let idx = chartLabelIndex(v.labels, it.prompt);
      if (!idx.length) return "";
      let y = (val) => 260 - val / v.max * 226, cx = (i) => 50 + 460 / v.labels.length * (i + 0.5), extra = idx.slice(0, 2).map((i, k) => `<line x1="50" y1="${y(v.values[i])}" x2="${cx(i)}" y2="${y(v.values[i])}" stroke="${k ? MC.b : MC.red}" stroke-width="2.5" stroke-dasharray="6 4"/><circle cx="50" cy="${y(v.values[i])}" r="5" fill="${k ? MC.b : MC.red}"/>`).join("");
      return figure(overlayChart(barChart(v), extra, !0), idx.length >= 2 ? `Trek bij beide staven een lijn naar de kant (stippellijn). ${esc(v.labels[idx[0]])}: ${v.values[idx[0]]}, ${esc(v.labels[idx[1]])}: ${v.values[idx[1]]}. Het verschil: ${v.values[idx[0]]} − ${v.values[idx[1]]} = ${mstrong(v.values[idx[0]] - v.values[idx[1]])}.` : `Trek een lijn van de bovenkant van de staaf ${esc(v.labels[idx[0]])} naar de kant (stippellijn). Lees daar af: ${mstrong(v.values[idx[0]])}. Tip: elk hokje is ${v.step}.`);
    },
    "TB-CIRKEL"(it) {
      let v = it.content.visual;
      if (!v || v.type !== "cirkel") return "";
      let idx = chartLabelIndex(v.slices.map((s) => s.label), it.prompt);
      if (!idx.length) return "";
      let sl = v.slices[idx[0]], frac = sl.parts / v.total, word = { 0.5: "de helft (1/2 = 50%)", 0.25: "een kwart (1/4 = 25%)", 0.75: "driekwart (3/4 = 75%)", 0.125: "een achtste (1/8 = 12,5%)" }[frac] || `${sl.parts}/${v.total}`, extra = `<line x1="130" y1="20" x2="130" y2="240" stroke="${STROKE}" stroke-width="2" stroke-dasharray="5 4"/><line x1="20" y1="130" x2="240" y2="130" stroke="${STROKE}" stroke-width="2" stroke-dasharray="5 4"/>`, N = unminus(it.prompt).match(/Er zijn ([\d\s.]+) /);
      let g = gcd(sl.parts, v.total);
      return figure(overlayChart(pieChart(v), extra, !0), `De stippellijnen verdelen de cirkel in ${mstrong("4 kwarten")}. ${esc(sl.label)} is ${mstrong(word)}.${N ? ` Van ${fmtN(nlv(N[1]))} is dat ${fmtN(nlv(N[1]))} : ${v.total / g}${sl.parts / g > 1 ? ` \xD7 ${sl.parts / g}` : ""} = ${mstrong(fmtN(nlv(N[1]) * frac))}.` : ""}`);
    },
    "TB-LIJN"(it) {
      let v = it.content.visual;
      if (!v || v.type !== "lijn") return "";
      let n = v.values.length, x = (i) => 50 + 490 / (n - 1) * i, y = (val) => 280 - (val - v.yMin) / (v.yMax - v.yMin) * 246, p = unminus(it.prompt), extra = "", cap = "";
      if (/warmst|hoogst/i.test(p)) {
        let i = v.values.indexOf(Math.max(...v.values));
        extra = `<line x1="${x(i)}" y1="${y(v.values[i])}" x2="${x(i)}" y2="280" stroke="${MC.red}" stroke-width="2.5" stroke-dasharray="6 4"/><circle cx="${x(i)}" cy="${y(v.values[i])}" r="8" fill="none" stroke="${MC.red}" stroke-width="3"/>`, cap = `Zoek het ${mstrong("hoogste punt")} van de lijn (rode cirkel). Ga recht naar beneden naar de tijd: ${mstrong(v.xLabels[i])}.`;
      } else if (/tussen ([\d:]+) en ([\d:]+)/.test(p)) {
        let [, t1, t2] = p.match(/tussen ([\d:]+) en ([\d:]+)/), i1 = v.xLabels.indexOf(t1), i2 = v.xLabels.indexOf(t2);
        if (i1 < 0 || i2 < 0) return "";
        let up = v.values[i2] > v.values[i1];
        extra = `<path d="M${x(i1)},${y(v.values[i1])} ${v.values.slice(i1, i2 + 1).map((val, k) => `L${x(i1 + k)},${y(val)}`).join(" ")}" fill="none" stroke="${MC.red}" stroke-width="5" opacity="0.7"/>`, cap = `Volg de lijn met je vinger van ${t1} naar ${t2} (rood). ${up ? `De lijn gaat ${mstrong("omhoog")}: het wordt warmer.` : v.values[i2] < v.values[i1] ? `De lijn gaat ${mstrong("omlaag")}: het wordt kouder.` : "De lijn blijft gelijk."}`;
      } else {
        let t = p.match(/om ([\d:]+)/);
        if (!t) return "";
        let i = v.xLabels.indexOf(t[1]);
        if (i < 0) return "";
        extra = `<line x1="${x(i)}" y1="280" x2="${x(i)}" y2="${y(v.values[i])}" stroke="${MC.red}" stroke-width="2.5" stroke-dasharray="6 4"/><line x1="50" y1="${y(v.values[i])}" x2="${x(i)}" y2="${y(v.values[i])}" stroke="${MC.red}" stroke-width="2.5" stroke-dasharray="6 4"/><circle cx="50" cy="${y(v.values[i])}" r="5" fill="${MC.red}"/>`, cap = `Begin onderaan bij ${mstrong(t[1])}. Ga recht omhoog tot de lijn, en dan opzij naar de kant (stippellijnen). Lees af: ${mstrong(`${v.values[i]} ${v.unit}`)}.`;
      }
      return figure(overlayChart(lineChart(v), extra, !0), cap);
    }
  };
  function ratioModel(a, pa, b, headA, headB, f) {
    let cols, arrows, how;
    if (b % a === 0 && b !== a) {
      let k = b / a;
      cols = [[a, pa], [b, pa * k]], arrows = [[0, 1, `\xD7 ${k}`]], how = `${fmtN(b)} is ${k} keer zo veel als ${fmtN(a)}. Dan doe je de onderste rij ook \xD7 ${k}.`;
    } else if (a % b === 0 && a !== b) {
      let k = a / b;
      cols = [[a, pa], [b, pa / k]], arrows = [[0, 1, `: ${k}`]], how = `${fmtN(b)} is ${fmtN(a)} gedeeld door ${k}. Dan deel je de onderste rij ook door ${k}.`;
    } else {
      let g = gcd(Math.round(a * 100), Math.round(b * 100)) / 100;
      g >= 1 && Number.isInteger(a / g) && Number.isInteger(b / g) && g !== 1 && a !== g ? (cols = [[a, pa], [g, pa * g / a], [b, pa * b / a]], arrows = [[0, 1, `: ${fmtN(a / g)}`], [1, 2, `\xD7 ${fmtN(b / g)}`]], how = `Reken eerst terug naar ${fmtN(g)} (: ${fmtN(a / g)}), daarna naar ${fmtN(b)} (\xD7 ${fmtN(b / g)}).`) : (cols = [[a, pa], [1, pa / a], [b, pa * b / a]], arrows = [[0, 1, `: ${fmtN(a)}`], [1, 2, `\xD7 ${fmtN(b)}`]], how = `Reken eerst uit hoeveel het is voor ${mstrong("1")} (: ${fmtN(a)}), daarna voor ${fmtN(b)} (\xD7 ${fmtN(b)}).`);
    }
    let res = cols[cols.length - 1][1];
    return figure(ratioTable([headA, headB], [cols.map((c) => fmtN(c[0])), cols.map((c) => f(Math.round(c[1] * 1e3) / 1e3))], arrows), `Een ${mstrong("verhoudingstabel")}: wat je boven doet, doe je ook onder. ${how} Je krijgt ${mstrong(f(Math.round(res * 1e3) / 1e3))}.`);
  }
  function modelVisual(it) {
    try {
      let fn = MODELS[it?.templateId];
      return fn ? fn(it) || "" : "";
    } catch {
      return "";
    }
  }

  // src/chapters.js
  var CHAPTERS = [
    {
      nr: 1,
      title: "Getalbegrip",
      slo: "Doelenlijst 1: Getallen \u2013 getalbegrip",
      domain: "Getallen",
      materiaal: "een getallenlijn op papier, geld (munten en briefjes van 1, 10 en 100 euro) of blokjes van 1, 10 en 100",
      parts: [
        { id: "1.1", title: "Plaatswaarde", intro: "Je leert wat elk cijfer in een getal waard is: honderdtallen (H), tientallen (T) en eenheden (E).", use: [["GB-PLAATS", "A"], ["GB-PLAATS", "B"]] },
        { id: "1.2", title: "Getallen vergelijken en ordenen", intro: "Je leert welk getal groter is, en je zet getallen op volgorde van klein naar groot.", use: [["GB-VERGELIJK", "A"], ["GB-ORDENEN", "A"]] },
        { id: "1.3", title: "De getallenlijn", intro: "Je leert waar een getal ligt op de getallenlijn.", use: [["GB-LIJN", "A"], ["GB-LIJN", "B"]] },
        { id: "1.4", title: "Splitsen en aanvullen", intro: "Je leert hoeveel je nog nodig hebt tot een rond getal, zoals 100 of 1000.", use: [["GR-SPLITSEN", "A"], ["GR-SPLITSEN", "B"]] }
      ],
      test: [["GB-PLAATS", "A"], ["GB-VERGELIJK", "A"], ["GB-LIJN", "A"], ["GR-SPLITSEN", "A"], ["GB-PLAATS", "B"], ["GB-ORDENEN", "A"]]
    },
    {
      nr: 2,
      title: "Optellen en aftrekken",
      slo: "Doelenlijst 2: Getallen \u2013 optellen en aftrekken",
      domain: "Getallen",
      materiaal: "een rekenrek, een getallenlijn of geld",
      parts: [
        { id: "2.1", title: "Snel optellen en aftrekken", intro: "Je oefent sommen die je snel uit je hoofd moet kunnen, zoals 8 + 7 en 60 \u2212 20.", use: [["AU-PLUSMIN", "A"], ["AU-PLUSMIN", "B"]] },
        { id: "2.2", title: "Optellen over het tiental", intro: "Je leert optellen als je over het tiental gaat, en handig optellen met ronde getallen.", use: [["ST-OPTELLEN", "A"], ["ST-OPTELLEN", "B"]] },
        { id: "2.3", title: "Aftrekken over het tiental", intro: "Je leert aftrekken als je over het tiental gaat, en aftrekken door aan te vullen.", use: [["ST-AFTREKKEN", "A"], ["ST-AFTREKKEN", "B"]] },
        { id: "2.4", title: "Hoofdrekenen en schatten", intro: "Je rekent sommen tot 100 uit je hoofd, en je leert schatten of een antwoord kan kloppen.", use: [["AU-PLUSMIN", "C"], ["GR-SCHATTEN", "A"]] }
      ],
      test: [["AU-PLUSMIN", "A"], ["ST-OPTELLEN", "A"], ["ST-AFTREKKEN", "A"], ["AU-PLUSMIN", "C"], ["AU-PLUSMIN", "B"], ["GR-SCHATTEN", "A"]]
    },
    {
      nr: 3,
      title: "Vermenigvuldigen en delen",
      slo: "Doelenlijsten 3 en 4: Getallen \u2013 vermenigvuldigen en delen",
      domain: "Getallen",
      materiaal: "een tafelkaart als steun, rijtjes en groepjes van voorwerpen, of geld",
      parts: [
        { id: "3.1", title: "De tafels", intro: "Je oefent de tafels van vermenigvuldigen.", use: [["AU-TAFELS", "A"], ["AU-TAFELS", "B"]] },
        { id: "3.2", title: "Delen met de tafels", intro: "Je leert delen met een tafel: 56 : 7 = 8, want 8 \xD7 7 = 56.", use: [["AU-DELEN", "A"], ["AU-DELEN", "B"], ["GR-KEERDEEL", "A"]] },
        { id: "3.3", title: "Handig vermenigvuldigen", intro: "Je leert grotere keersommen handig uitrekenen, bijvoorbeeld door te splitsen.", use: [["ST-KEERDEEL", "A"], ["ST-KEERDEEL", "B"], ["AU-TAFELS", "C"]] },
        { id: "3.4", title: "Delen met grotere getallen", intro: "Je leert delen met grotere getallen, en wat je doet als er iets overblijft.", use: [["AU-DELEN", "C"], ["CX-VERDELEN", "A"]] }
      ],
      test: [["AU-TAFELS", "A"], ["AU-DELEN", "A"], ["ST-KEERDEEL", "A"], ["CX-VERDELEN", "A"], ["AU-TAFELS", "B"], ["AU-DELEN", "B"]]
    },
    {
      nr: 4,
      title: "Kommagetallen",
      slo: "Doelenlijst 5: Getallen \u2013 kommagetallen",
      domain: "Getallen",
      materiaal: "geld (euro's en centen), een liniaal of een maatbeker",
      parts: [
        { id: "4.1", title: "Kommagetallen vergelijken", intro: "Je leert welk kommagetal groter is. Een getal met meer cijfers is niet altijd groter!", use: [["GB-VERGELIJK", "B"]] },
        { id: "4.2", title: "Tienden en honderdsten", intro: "Je leert wat de cijfers achter de komma waard zijn: tienden en honderdsten.", use: [["GB-PLAATS", "C"]] },
        { id: "4.3", title: "Kommagetallen op volgorde", intro: "Je zet kommagetallen op volgorde, en je zoekt hun plek op de getallenlijn.", use: [["GB-ORDENEN", "B"], ["GB-LIJN", "C"]] },
        { id: "4.4", title: "Rekenen met kommagetallen", intro: "Je vult kommagetallen aan tot 1, en je neemt de helft van een kommagetal.", use: [["GR-SPLITSEN", "C"], ["GR-VERDUBBEL", "B"]] }
      ],
      test: [["GB-VERGELIJK", "B"], ["GB-PLAATS", "C"], ["GB-ORDENEN", "B"], ["GR-SPLITSEN", "C"], ["GB-LIJN", "C"], ["GR-VERDUBBEL", "B"]]
    },
    {
      nr: 5,
      title: "Breuken",
      slo: "Doelenlijst 6: Verhoudingen \u2013 breuken",
      domain: "Verhoudingen",
      materiaal: "stroken papier om te vouwen, plaatjes van een pizza of taart, of een reep chocola",
      parts: [
        { id: "5.1", title: "Breuken herkennen", intro: "Je leert welke breuk bij een plaatje hoort. De noemer (onder) zegt in hoeveel gelijke stukken het geheel is verdeeld, de teller (boven) hoeveel stukken je hebt.", use: [["BR-HERKEN", "A"]] },
        { id: "5.2", title: "Breuken vergelijken", intro: "Je leert dat breuken gelijk kunnen zijn (1/2 = 2/4), en welke breuk groter is.", use: [["BR-HERKEN", "B"], ["BR-HERKEN", "C"]] },
        { id: "5.3", title: "Breuken optellen", intro: "Je leert breuken bij elkaar optellen.", use: [["BR-REKENEN", "A"], ["BR-REKENEN", "B"]] },
        { id: "5.4", title: "Een deel van een hoeveelheid", intro: "Je rekent een deel van een hoeveelheid uit, zoals 1/4 van 20, en je schrijft een breuk als kommagetal.", use: [["BR-REKENEN", "C"], ["BR-OMZETTEN", "B"]] }
      ],
      test: [["BR-HERKEN", "A"], ["BR-HERKEN", "B"], ["BR-REKENEN", "A"], ["BR-REKENEN", "C"], ["BR-HERKEN", "C"], ["BR-OMZETTEN", "B"]]
    },
    {
      nr: 6,
      title: "Procenten",
      slo: "Doelenlijst 7: Verhoudingen \u2013 procenten",
      domain: "Verhoudingen",
      materiaal: "een procentenstrook (0% tot 100%) of folders met kortingen",
      parts: [
        { id: "6.1", title: "Procenten met steunpunten", intro: 'Je leert dat procent "van de 100" betekent. Je rekent met 50%, 25% en 10%.', use: [["BR-PROCENT", "A"]] },
        { id: "6.2", title: "Procent van een hoeveelheid", intro: "Je rekent uit hoeveel een percentage van een bedrag of een aantal is.", use: [["BR-PROCENT", "B"]] },
        { id: "6.3", title: "Korting", intro: "Je rekent uit wat iets kost als je korting krijgt.", use: [["BR-PROCENT", "C"], ["CX-GELD", "B"]] },
        { id: "6.4", title: "Breuk, kommagetal en procent", intro: "Je leert dat 1/2, 0,5 en 50% hetzelfde betekenen.", use: [["BR-OMZETTEN", "A"], ["BR-OMZETTEN", "C"]] }
      ],
      test: [["BR-PROCENT", "A"], ["BR-PROCENT", "B"], ["BR-PROCENT", "C"], ["BR-OMZETTEN", "A"], ["CX-GELD", "B"], ["BR-OMZETTEN", "C"]]
    },
    {
      nr: 7,
      title: "Verhoudingen",
      slo: "Doelenlijst 6: verhoudingstaal en eenvoudige verhoudingsproblemen",
      domain: "Verhoudingen",
      materiaal: "een recept, verpakkingen met prijzen, of een verhoudingstabel op papier",
      parts: [
        { id: "7.1", title: "De verhoudingstabel", intro: "Je leert een verhoudingstabel gebruiken: wordt het ene getal 2 keer zo groot, dan wordt het andere ook 2 keer zo groot.", use: [["VH-TABEL", "A"], ["VH-TABEL", "B"]] },
        { id: "7.2", title: "Recepten", intro: "Je past een recept aan voor meer of minder personen.", use: [["VH-RECEPT", "A"], ["VH-RECEPT", "B"]] },
        { id: "7.3", title: "Wat is goedkoper?", intro: "Je vergelijkt prijzen: wat kost \xE9\xE9n stuk, of \xE9\xE9n kilo?", use: [["VH-PRIJS", "A"], ["VH-PRIJS", "B"]] },
        { id: "7.4", title: "Verhoudingen met grammen", intro: "Je rekent met verhoudingen waarin grammen en kommagetallen staan.", use: [["VH-TABEL", "C"]] }
      ],
      test: [["VH-TABEL", "A"], ["VH-RECEPT", "A"], ["VH-PRIJS", "A"], ["VH-TABEL", "C"], ["VH-TABEL", "B"], ["VH-RECEPT", "B"]]
    },
    {
      nr: 8,
      title: "Geld, tijd en temperatuur",
      slo: "Doelenlijst 8: Meten \u2013 geld (tijd en temperatuur)",
      domain: "Meten en meetkunde",
      materiaal: "(speel)geld, een echte klok met wijzers of een thermometer",
      parts: [
        { id: "8.1", title: "Rekenen met geld", intro: "Je rekent met geld: wat moet je betalen, en hoeveel wisselgeld krijg je terug?", use: [["CX-GELD", "A"], ["CX-GELD", "C"]] },
        { id: "8.2", title: "Klokkijken", intro: "Je leest de tijd af op een klok met wijzers.", use: [["ME-TIJD", "A"]] },
        { id: "8.3", title: "Hoe lang duurt het?", intro: "Je rekent uit hoe lang iets duurt en hoe laat iets klaar is. Let op: een uur heeft 60 minuten!", use: [["ME-TIJD", "B"], ["CX-TIJD", "A"], ["CX-TIJD", "B"]] },
        { id: "8.4", title: "Temperatuur", intro: "Je leest temperaturen af en rekent met temperaturen onder nul.", use: [["TE-TEMP", "A"], ["TE-TEMP", "B"]] }
      ],
      test: [["CX-GELD", "A"], ["ME-TIJD", "A"], ["ME-TIJD", "B"], ["TE-TEMP", "A"], ["CX-TIJD", "A"], ["TE-TEMP", "B"]]
    },
    {
      nr: 9,
      title: "Lengte, gewicht, inhoud en oppervlakte",
      slo: "Doelenlijst 9: Meten \u2013 lengte, inhoud, gewicht en oppervlakte",
      domain: "Meten en meetkunde",
      materiaal: "een liniaal, een meetlint, een weegschaal of een maatbeker",
      parts: [
        { id: "9.1", title: "Meter, centimeter, kilo en gram", intro: "Je rekent om tussen meter en centimeter, en tussen kilogram en gram.", use: [["ME-EENHEDEN", "A"]] },
        { id: "9.2", title: "Gram, kilo, milliliter en liter", intro: "Je rekent om tussen gram en kilogram, en tussen milliliter en liter.", use: [["ME-EENHEDEN", "B"]] },
        { id: "9.3", title: "Omtrek en oppervlakte", intro: "Je leert het verschil tussen omtrek (de rand eromheen) en oppervlakte (de vloer binnenin).", use: [["ME-OMTREK", "A"], ["ME-OMTREK", "B"]] },
        { id: "9.4", title: "Kilometers en inhoud", intro: "Je rekent met kilometers en meters, en met inhoud in liters.", use: [["ME-EENHEDEN", "C"], ["ME-OMTREK", "C"]] }
      ],
      test: [["ME-EENHEDEN", "A"], ["ME-EENHEDEN", "B"], ["ME-OMTREK", "A"], ["ME-EENHEDEN", "C"], ["ME-OMTREK", "B"], ["ME-OMTREK", "C"]]
    },
    {
      nr: 10,
      title: "Tabellen en grafieken",
      slo: "Doelenlijst 11: Verbanden",
      domain: "Verbanden",
      materiaal: "een echte busdienstregeling, of een folder of krant met grafieken",
      parts: [
        { id: "10.1", title: "Tabellen aflezen", intro: "Je leest gegevens af uit een tabel, zoals een dienstregeling van de bus.", use: [["TB-TABEL", "A"], ["TB-TABEL", "B"]] },
        { id: "10.2", title: "Staafgrafieken", intro: "Je leest af hoe hoog een staaf is, en je vergelijkt staven.", use: [["TB-STAAF", "A"], ["TB-STAAF", "B"]] },
        { id: "10.3", title: "Cirkeldiagrammen", intro: "Je leest af welk deel van de cirkel bij iets hoort: de helft, een kwart of driekwart.", use: [["TB-CIRKEL", "A"], ["TB-CIRKEL", "B"]] },
        { id: "10.4", title: "Lijngrafieken", intro: "Je leest een lijngrafiek af, en je zegt of de lijn stijgt of daalt.", use: [["TB-LIJN", "A"], ["TB-LIJN", "B"]] }
      ],
      test: [["TB-TABEL", "A"], ["TB-STAAF", "A"], ["TB-CIRKEL", "A"], ["TB-LIJN", "A"], ["TB-TABEL", "B"], ["TB-LIJN", "B"]]
    }
  ];

  // src/sources.js
  var SOURCES = [
    { key: "slo", short: "SLO (2017) Passende perspectieven rekenen vmbo-bb/kb", text: "SLO (2017). Passende perspectieven rekenen: leerroutes vmbo-bb/kb (V. Schmidt & R. Brandt-Bosma). Enschede: SLO. Hieruit: de doelenlijsten (getalbegrip, bewerkingen, kommagetallen, breuken, procenten, geld, tijd, meten) en de grootte van de getallen voor het vmbo: getallen boven 1000 en tot 1 miljoen, 1 cijfer \xD7 3 cijfers (7 \xD7 165), delen tot 3 cijfers door 2 cijfers, procenten 10%, 20%, 25% en 50%; modellen: getallenlijn, strook en verhoudingstabel.", url: "https://www.slo.nl/publish/pages/3154/passende-perspectieven-leerroutes-rekenen-vmbo-bbkb.pdf" },
    { key: "refkader", short: "Referentiekader rekenen (2010)", text: "Expertgroep Doorlopende Leerlijnen Taal en Rekenen (2010). Referentiekader taal en rekenen. Domeinen Getallen, Verhoudingen, Meten en meetkunde, Verbanden. Niveau 1F onder meer: hoofdrekenen onder de 100, tafels tot en met 10, rekenen met eenvoudige breuken en 10% en 50%. Niveau 2F onder meer: getallen met miljoen, negatieve getallen, breuken, kommagetallen en procenten.", url: "https://www.fisme.science.uu.nl/publicaties/literatuur/2010_referentiekader_taal_en_rekenen.pdf" },
    { key: "rijksoverheid", short: "Rijksoverheid: referentieniveaus", text: "Rijksoverheid. Referentieniveaus taal en rekenen: voor het vmbo geldt rekenniveau 2F. Niveau 1F is de basis die zo veel mogelijk leerlingen moeten beheersen.", url: "https://www.rijksoverheid.nl/themas/onderwijs/basisvaardigheden/referentieniveaus-taal-en-rekenen" },
    { key: "kerndoelen", short: "Kerndoelen rekenen en wiskunde (2026)", text: "Besluit vernieuwde kerndoelen Nederlands en rekenen en wiskunde (Staatsblad 2026, 198), van kracht vanaf 1 augustus 2026; uitgewerkt door SLO. In het voortgezet onderwijs worden de rekenvaardigheden uit het primair onderwijs onderhouden (kerndoel 10: redeneren en rekenen met getallen, grootheden en verhoudingen).", url: "https://zoek.officielebekendmakingen.nl/stb-2026-198.pdf" },
    { key: "erwd", short: "Protocol ERWD VO (2012)", text: "Van Groenestijn, M., Van Dijken, G., & Janson, D. (2012). Protocol Ernstige RekenWiskunde-problemen en Dyscalculie VO en VSO. Assen: Van Gorcum. Hieruit: het handelingsmodel (informeel handelen, concreet voorstellen, abstract voorstellen, formeel handelen), het drieslagmodel, en hardnekkigheid: na ongeveer een half jaar aangepaste hulp is de vooruitgang nog onvoldoende.", url: "https://www.fisme.science.uu.nl/publicaties/literatuur/2012_protocol_erwd_vo.pdf" },
    { key: "advieskaart", short: "SLO: advieskaart ondersteunende materialen vmbo", text: "SLO. Advieskaart vmbo rekenen-wiskunde: gebruik ondersteunende materialen. Visueel maken helpt (schets, getallenlijn, verhoudingstabel); het handelingsmodel helpt bij de overgang van concreet naar abstract.", url: "https://www.slo.nl/publish/pages/23669/advieskaart-vmbo-rekenen-wiskunde-ondersteunende-materialen.pdf" },
    { key: "inspectie", short: "Inspectie (2024) Peil.Rekenen-Wiskunde vo", text: "Inspectie van het Onderwijs (2024). Peil.Rekenen-Wiskunde einde leerjaar 2 voortgezet onderwijs 2021-2022: visualisatie is een krachtig didactisch hulpmiddel (geciteerd in de SLO-advieskaart).", url: null },
    { key: "sloerwd", short: "SLO: toetsen voor ERWD-leerlingen", text: "SLO. Toetsen voor ERWD-leerlingen. Kenmerken van opgaven die leerlingen met ernstige rekenproblemen belemmeren: veel en grote getallen, overbodige gegevens en moeilijke woorden. Gebruik zo veel mogelijk ronde getallen en weinig getallen per opgave.", url: "https://www.slo.nl/publish/pages/14376/toetsen_voor_erwd-leerlingen.pdf" },
    { key: "voraad", short: "VO-raad: voormeting en nameting", text: "VO-raad. Cognitieve prestatietool: de voormeting vindt plaats voor de begeleiding en de nameting erna; beide toetsen moeten hetzelfde meten, zodat de uitslagen te vergelijken zijn.", url: "https://vo-raad.nl/artikelen/cognitieve-prestatietool" },
    { key: "kpc", short: "Masterplan Dyscalculie: signaleringskaart VO", text: "Masterplan Dyscalculie / KPC Groep. Signaleringskaart ernstige rekenwiskunde-problemen en dyscalculie VO: signalen (onder meer moeite met het onthouden van rekenprocedures en een zwak getalbegrip), observatie, rekengesprek en foutenanalyse.", url: "https://www.kpcgroep.nl/wp-content/uploads/2024/04/signaleringskaart-ernstige-rekenwiskunde-problemen-en-dyscalculie-vo.pdf" },
    { key: "ddg", short: "Protocol DDG (Van Luit & M\xF6nch, 2020)", text: "Van Luit, J.E.H., & M\xF6nch, M.E. (2020). Protocol Dyscalculie: Diagnostiek voor Gedragsdeskundigen (DDG), versie 3.0. Eerdere drukken: Van Luit, Bloemert, Ganzinga & M\xF6nch (2012; 2014). Doetinchem: Graviant. Hieruit: de drie criteria ernst, achterstand en didactische resistentie.", url: null },
    { key: "vanluit", short: "Van Luit (2012)", text: "Van Luit, J.E.H. (2012). Protocol dyscalculie als leidraad voor diagnostiek. Reken-wiskundeonderwijs: Onderzoek, Ontwikkeling, Praktijk, 31(3), 16-21.", url: "https://www.fisme.science.uu.nl/publicaties/literatuur/7383.pdf" },
    { key: "rug", short: "RUG, Centrum voor Dyslexie en Dyscalculie", text: "Rijksuniversiteit Groningen, Centrum voor Dyslexie en Dyscalculie. Dyscalculie: pas als een probleem hardnekkig is en niet verbetert ondanks intensieve en gestructureerde hulp, kan men van dyscalculie spreken; ernst wordt vastgesteld met genormeerde toetsen.", url: "https://www.rug.nl/research/groninger-expertisecentrum-taal-en-communicatiestoornissen/cdd/dyscalculie" },
    { key: "nassau", short: "Dr. Nassau College (2021)", text: "Dr. Nassau College (2021). Protocol Dyscalculie en Ernstige rekenproblemen. Kenmerkend voor dyscalculie: een tekort aan automatisering, een traag en moeizaam rekenleerproces en hardnekkigheid.", url: "https://scholenopdekaart.nl/api/v1/bijlage/161/158997c1-821e-4db8-9512-d356b9578b50" },
    { key: "nds", short: "Boom: Nederlandse Dyscalculie Screener", text: "Boom uitgevers. Nederlandse Dyscalculie Screener (NDS): meet de automatiseringsgraad van elementaire rekentaken; genormeerd onder meer voor klas 1 vo.", url: "https://boom.nl/primair-onderwijs/toetsen/verdiepen/rekenen-nds" },
    { key: "zorgplan", short: "Boom: zorgplan dyscalculie", text: "Boom uitgevers. Dyscalculie en rekenproblemen: zo bouw je een zorgplan op (ondersteuningsniveau 3: individueel handelingsplan; niveau 4: diagnostiek en behandeling).", url: "https://boom.nl/primair-onderwijs/artikelen/80-4156_Dyscalculie-en-rekenproblemen-zo-bouw-je-een-zorgplan-op" },
    { key: "durendael", short: "2College Durendael (2022)", text: "2College Durendael. Dyscalculieprotocol 2022-2023. Voorwaarde voor doorverwijzing onder meer: geringe vooruitgang na een half jaar gespecialiseerde ondersteuning op niveau 3.", url: "https://www.2College.nl/fileadmin/user_upload/durendael/documents/Onderwijs/Dyscalculieprotocol_-_2College_Durendael_2022-2023.pdf" },
    { key: "hooghuis", short: "Het Hooghuis (2020)", text: "Het Hooghuis ZuidWest (2020). Dyslexie- en dyscalculieprotocol: diagnostisch onderzoek en een verklaring alleen door psychologen en orthopedagogen met een erkende registratie in de psychodiagnostiek.", url: "https://zuidwest.hethooghuis.nl/wp-content/uploads/sites/2/2020/09/Dyslexie-en-dyscalculieprotocol-ZuidWest.pdf" },
    { key: "lentiz", short: "Lentiz VMBO Maasland (2026)", text: "Lentiz VMBO Maasland. Begeleiding leerlingen dyscalculie 2026-2027: het verschil tussen ernstige rekenproblemen en dyscalculie zit vooral in de hardnekkigheid.", url: "https://www.lentiz.nl/assets/uploads/sites/8/2026/05/Begeleiding-leerlingen-dyscalculie-Lentiz-VMBO-Maasland-2026-2027-.pdf" },
    { key: "frontiers", short: "Frontiers in Psychology (2018)", text: "Frontiers in Psychology (2018). Artikel over het Nederlandse protocol Dyscalculie: Diagnostiek voor Gedragsdeskundigen: criteria ernst, achterstand en resistentie, en mogelijke cognitieve factoren.", url: "https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2018.01907/pdf" }
  ].map((s, i) => ({ ...s, id: i + 1 })), src = (key) => {
    let s = SOURCES.find((x) => x.key === key);
    if (!s) throw new Error(`Onbekende bron: ${key}`);
    return s;
  }, ref = (...keys) => `[${keys.map((k) => src(k).id).join(", ")}]`, FOOTER_SOURCES = "Bronnen: SLO Passende perspectieven vmbo-bb/kb \xB7 Referentiekader rekenen \xB7 Protocol ERWD VO \xB7 Protocol DDG \xB7 volledige lijst achteraan", WAYS = {
    1: { name: "Uitleg in stappen", short: "stappen", level: "formeel handelen: rekenen met getallen, stap voor stap", key: "explanation" },
    2: { name: "Uitleg met een plaatje", short: "plaatje", level: "voorstellen: een model (getallenlijn, strook, tabel of schema) en een voorbeeld uit het echte leven, met eenvoudiger getallen", key: "model" },
    3: { name: "Uitleg met iets uit het dagelijks leven", short: "concreet", level: "concreet voorstellen (oude versie)", key: "concreet" }
  }, chapterSource = (ch) => `${src("slo").short}, ${ch.slo}; Referentiekader rekenen, domein ${ch.domain}. Uitleg op twee manieren volgens het handelingsmodel (${src("erwd").short}); manier 2 met een model (${src("advieskaart").short}).`;

  // src/dossier.js
  var APP = "RekenScan Basis", APP_VERSION = "2.2.0";
  var DEFAULT_SETTINGS = {
    passPct: 55,
    // vanaf dit percentage goed is een lesdeel of hoofdstuk "voldoende"
    minChaptersReferral: 2,
    // vanaf zoveel hoofdstukken met hardnekkige problemen: advies voorleggen aan de orthopedagoog
    fluencyDefault: 6
    // seconden: binnen deze tijd goed = "vlot" bij automatiseringsopgaven
  }, hex = (n) => [...globalThis.crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, "0")).join(""), cleanStudentCode = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 12), codeKey = (s) => cleanStudentCode(s).replace(/-/g, "");
  // Wat de docent kan aankruisen na elk onderdeel (observatie; Masterplan Dyscalculie/KPC, Protocol ERWD, Dr. Nassau College).
  var OBS = [
    { key: "vingers", text: "Telde op de vingers of met streepjes" },
    { key: "traag", text: "Werkte erg langzaam" },
    { key: "aanpak", text: "Wist de aanpak niet meer (vergat de stappen)" },
    { key: "taal", text: "Had moeite met de tekst van de vragen" },
    { key: "spanning", text: "Was onzeker of gespannen, of wilde stoppen" },
    { key: "afgeleid", text: "Was snel afgeleid" },
    { key: "klad", text: "Gebruikte kladpapier of maakte een tekening" },
    { key: "goed", text: "Werkte rustig en geconcentreerd" }
  ], obsText = (k) => OBS.find((o) => o.key === k)?.text || k;
  // Leerlingcode: LL-12345-KM. De twee controleletters worden berekend met de geheime inhoudssleutel (HKDF),
  // dus alleen RekenScan kan een geldige code maken. Een zelfbedachte code of een tikfout wordt geweigerd.
  // Werkt op elke laptop; er wordt geen lijst met codes bewaard.
  var CODE_LETTERS = "ACDEFGHJKMNPQRTUVWXY";
  async function codeCheck(digits) {
    let base = await subtle.importKey("raw", S.session.contentKey, "HKDF", !1, ["deriveBits"]), bits = new Uint8Array(await subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt: enc.encode("rekenscan-leerlingcode"), info: enc.encode(digits) }, base, 16));
    return CODE_LETTERS[bits[0] % 20] + CODE_LETTERS[bits[1] % 20];
  }
  async function newStudentCode() {
    let digits = [...globalThis.crypto.getRandomValues(new Uint8Array(5))].map((b) => b % 10).join("");
    return `LL-${digits}-${await codeCheck(digits)}`;
  }
  var codeParts = (s) => codeKey(s).match(/^LL(\d{5})([A-Z]{2})$/), canonCode = (s) => {
    let m = codeParts(s);
    return m ? `LL-${m[1]}-${m[2]}` : cleanStudentCode(s);
  };
  async function validCode(s) {
    let m = codeParts(s);
    try {
      return !!m && await codeCheck(m[1]) === m[2];
    } catch {
      return !1;
    }
  }
  function newDossier(studentCode, slot, settings = DEFAULT_SETTINGS) {
    return {
      app: APP,
      schema: 2,
      appVersion: APP_VERSION,
      id: `D-${hex(6)}`,
      studentCode: cleanStudentCode(studentCode),
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      teacherSlots: slot != null ? [slot] : [],
      settings: { ...settings },
      voormeting: null,
      weeks: [],
      nameting: null,
      current: null
    };
  }
  function isDossier(d) {
    return d && d.app === APP && (d.schema === 1 || d.schema === 2) && typeof d.id == "string" && Array.isArray(d.weeks);
  }
  function nextStep(d) {
    return d.current ? { type: d.current.type, week: d.current.week ?? null, resume: !0 } : d.voormeting ? d.weeks.length < 10 ? { type: "week", week: d.weeks.length + 1 } : d.nameting ? { type: "eind" } : { type: "nameting" } : { type: "voormeting" };
  }
  var progressScore = (d) => (d.voormeting ? 1 : 0) + d.weeks.length + (d.nameting ? 1 : 0);
  function pickMostComplete(dossiers) {
    let ids = [...new Set(dossiers.map((d) => d.id))];
    return { dossier: [...dossiers].sort((a, b) => progressScore(b) - progressScore(a) || (b.current ? 0 : 1) - (a.current ? 0 : 1))[0], sameStudent: ids.length === 1, ids };
  }
  function addTeacher(d, slot) {
    slot != null && !d.teacherSlots.includes(slot) && d.teacherSlots.push(slot);
  }
  // Eindbeoordeling: de losse PDF's (voormeting, week 1-10, nameting) van één leerling samenvoegen.
  function mergeDossiers(list, code) {
    let key = codeKey(code), mine = list.filter((d) => codeKey(d.studentCode) === key), other = [...new Set(list.filter((d) => codeKey(d.studentCode) !== key).map((d) => d.studentCode || "?"))], warnings = [], dup = /* @__PURE__ */ new Set();
    if (other.length && warnings.push(`Niet gebruikt: deze PDF's horen bij een andere leerlingcode (${other.join(", ")}).`), !mine.length) return { dossier: null, warnings };
    let d = newDossier(mine[0].studentCode, null), newest = mine.reduce((a, b) => (a.createdAt || "") >= (b.createdAt || "") ? a : b), pick = (a, b, label) => !a ? b : !b ? a : a.finishedAt === b.finishedAt ? a : (dup.add(label), (a.finishedAt || "") >= (b.finishedAt || "") ? a : b);
    d.settings = { ...DEFAULT_SETTINGS, ...newest.settings || {} }, d.conclusion = "";
    for (let x of mine) {
      for (let s of x.teacherSlots || []) addTeacher(d, s);
      d.voormeting = pick(d.voormeting, x.voormeting, "voormeting"), d.nameting = pick(d.nameting, x.nameting, "nameting");
      for (let w of x.weeks || []) {
        let i = d.weeks.findIndex((y) => y.week === w.week);
        i < 0 ? d.weeks.push(w) : d.weeks[i] = pick(d.weeks[i], w, `week ${w.week}`);
      }
    }
    return d.weeks.sort((a, b) => a.week - b.week), dup.size && warnings.push(`Dubbel gevonden: ${[...dup].join(", ")}. Steeds is de nieuwste gebruikt.`), { dossier: d, warnings };
  }
  var pad2 = (n) => String(n).padStart(2, "0");
  function fileName(d, kind, week = null) {
    let code = d.studentCode || "leerling", day = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    return kind === "voormeting" ? `RekenScan_${code}_01_voormeting.pdf` : kind === "week" ? `RekenScan_${code}_${pad2(week + 1)}_week${pad2(week)}.pdf` : kind === "nameting" ? `RekenScan_${code}_12_nameting.pdf` : kind === "eind" ? `RekenScan_${code}_13_eindbeoordeling.pdf` : `RekenScan_${code}_tussenstand_${day}.pdf`;
  }
  function usedItemIds(d) {
    let ids = /* @__PURE__ */ new Set();
    for (let w of d.weeks) for (let p of w.parts) for (let r of p.rounds) for (let it of r.items) ids.add(it.id);
    let cur = d.current;
    if (cur?.type === "week") {
      for (let p of cur.parts || []) for (let r of p.rounds) for (let it of r.items) ids.add(it.id);
      for (let id of cur.roundItems || []) ids.add(id);
    }
    return ids;
  }

  // src/answers.js
  function parseNumberCandidates(input) {
    let s = String(input ?? "").trim();
    if (!s || (s = s.replace(/[−–—]/g, "-").replace(/(mm|cm|dm|km|m)\s*[23²³]/gi, " ").replace(/[^0-9.,\-:]/g, ""), s.includes(":") && (s = s.replace(":", "")), !s || !/^-?[\d.,]+$/.test(s) || s === "-")) return null;
    let neg = s.startsWith("-"), body = neg ? s.slice(1) : s, out = /* @__PURE__ */ new Set();
    if (body.includes(",")) {
      let t = body.replace(/\./g, "").replace(",", ".");
      /^\d*\.?\d+$/.test(t) && out.add(Number(t));
    } else if (body.includes(".")) {
      let parts = body.split(".");
      parts.length > 1 && parts[0].length >= 1 && parts[0].length <= 3 && parts[0] !== "0" && parts.slice(1).every((p) => p.length === 3) && out.add(Number(parts.join(""))), parts.length === 2 && /^\d*$/.test(parts[0]) && /^\d+$/.test(parts[1]) && out.add(Number(body));
    } else
      out.add(Number(body));
    let values = [...out].filter(Number.isFinite).map((v) => neg ? -v : v);
    return values.length ? values : null;
  }
  function parseFraction(input) {
    let s = String(input ?? "").trim().replace(/\s+/g, " "), m = s.match(/^(-?\d+) (\d+)\s*\/\s*(\d+)$/);
    if (m) {
      let whole = Number(m[1]), num2 = Number(m[2]), den = Number(m[3]);
      return den ? { value: whole + Math.sign(whole || 1) * (num2 / den), num: Math.abs(whole) * den + num2, den, fraction: !0 } : null;
    }
    if (m = s.match(/^(-?\d+)\s*\/\s*(\d+)$/), m) {
      let num2 = Number(m[1]), den = Number(m[2]);
      return den ? { value: num2 / den, num: num2, den, fraction: !0 } : null;
    }
    let nums = parseNumberCandidates(s);
    return nums ? { value: nums[0], fraction: !1 } : null;
  }
  function parseTime(input) {
    let s = String(input ?? "").trim().toLowerCase(), m = s.match(/^(\d{1,2})\s*(?::|\.|,|u|uur|h)\s*(\d{1,2})?\s*(?:min(?:uten)?)?$/);
    if (m || (m = s.match(/^(\d{1,2})(\d{2})$/)), !m) return null;
    let h = Number(m[1]), min = Number(m[2] || 0);
    return min >= 60 ? { invalid: "minuten", h, min } : h > 24 ? null : { minutes: h % 24 * 60 + min };
  }
  var gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a), fracValue = (v) => typeof v == "string" && v.includes("/") ? parseFraction(v)?.value : Number(v), near = (a, b) => Math.abs(a - b) < 1e-6 * Math.max(1, Math.abs(b));
  function valuesEqual(format, a, b) {
    return format === "breuk" ? near(fracValue(a), fracValue(b)) : format === "tijd" ? Number(a) % 1440 === Number(b) % 1440 : near(Number(a), Number(b));
  }
  function formatValue(format, v) {
    return v == null ? "\u2013" : format === "tijd" ? `${Math.floor(v / 60) % 24}:${String(v % 60).padStart(2, "0")}` : format === "breuk" && typeof v == "string" ? v : String(Math.round(Number(v) * 1e3) / 1e3).replace("-", "\u2212").replace(".", ",");
  }
  function classifyNumeric(correct, given) {
    if (!Number.isFinite(correct) || !Number.isFinite(given)) return "onbekend";
    let d = given - correct;
    if (near(Math.abs(d), 1)) return "telfout";
    if (correct !== 0 && [10, 100, 1e3, 0.1, 0.01, 1e-3].some((f) => near(given, correct * f))) return "plaatswaarde";
    if (Number.isInteger(correct) && correct >= 10 && correct < 100) {
      let rev = Number(String(correct).split("").reverse().join(""));
      if (rev !== correct && near(given, rev)) return "cijfers_omgedraaid";
    }
    return near(Math.abs(d), 10) || near(Math.abs(d), 100) ? "tientaloverschrijding" : "rekenfout";
  }
  function matchErrorMap(errorMap, format, given, step = null) {
    for (let e of errorMap || [])
      if (!(step !== null && e.step !== step) && !(step === null && e.step) && valuesEqual(format, e.answer, given))
        return e.category;
    return null;
  }
  function checkValue(answer, errorMap, raw, step = null) {
    let format = answer.format || "getal", text = String(raw ?? "").trim();
    if (!text) return { isCorrect: !1, errorCategory: "geen_antwoord", given: null, display: "" };
    if (format === "tijd") {
      let t = parseTime(text);
      return t ? t.invalid ? { isCorrect: !1, errorCategory: "tijd_decimaal", given: null, display: text } : valuesEqual("tijd", answer.value, t.minutes) ? { isCorrect: !0, given: t.minutes, display: text } : { isCorrect: !1, given: t.minutes, display: text, errorCategory: matchErrorMap(errorMap, "tijd", t.minutes, step) || "rekenfout" } : { isCorrect: !1, errorCategory: "onbekend", given: null, display: text, invalid: !0 };
    }
    if (format === "breuk") {
      let f = parseFraction(text);
      if (!f) return { isCorrect: !1, errorCategory: "onbekend", given: null, display: text, invalid: !0 };
      if (valuesEqual("breuk", answer.value, f.value)) {
        let notSimplified = f.fraction && gcd(f.num, f.den) > 1;
        return { isCorrect: !0, given: f.value, display: text, note: notSimplified ? "Goed, maar niet vereenvoudigd." : null };
      }
      let cat = (f.fraction ? matchErrorMap(errorMap, "breuk", `${f.num}/${f.den}`, step) : null) || matchErrorMap(errorMap, "getal", f.value, step);
      return { isCorrect: !1, given: f.value, display: text, errorCategory: cat || classifyNumeric(fracValue(answer.value), f.value) };
    }
    let candidates = parseNumberCandidates(text);
    if (!candidates) return { isCorrect: !1, errorCategory: "onbekend", given: null, display: text, invalid: !0 };
    let hit = candidates.find((c) => valuesEqual("getal", answer.value, c));
    if (hit !== void 0) return { isCorrect: !0, given: hit, display: text };
    for (let c of candidates) {
      let cat = matchErrorMap(errorMap, "getal", c, step);
      if (cat) return { isCorrect: !1, given: c, display: text, errorCategory: cat };
    }
    return { isCorrect: !1, given: candidates[0], display: text, errorCategory: classifyNumeric(Number(answer.value), candidates[0]) };
  }
  function checkOption(answerOption, errorMap, option) {
    if (!option || option === "x") return { isCorrect: !1, errorCategory: "geen_antwoord", given: option || null };
    if (option === answerOption) return { isCorrect: !0, given: option };
    let e = (errorMap || []).find((x) => x.answer === option && !x.step);
    return { isCorrect: !1, given: option, errorCategory: e ? e.category : "onbekend" };
  }
  function checkResponse(q, response) {
    let answer = q.answer, errorMap = q.errorMap || [];
    if (response?.skip) return { isCorrect: !1, score: 0, errorCategory: "geen_antwoord", display: "Ik weet het niet" };
    switch (q.qtype) {
      case "mc": {
        let r = checkOption(answer.option, errorMap, response?.option), opt = q.content.options.find((o) => o.id === response?.option);
        return { ...r, score: r.isCorrect ? 1 : 0, display: opt ? opt.text : "" };
      }
      case "getal": {
        let r = checkValue(answer, errorMap, response?.value);
        return { ...r, score: r.isCorrect ? 1 : 0 };
      }
      case "strategie": {
        let r = checkValue(answer, errorMap, response?.value), efficient = (answer.efficient || []).includes(response?.strategy);
        return { ...r, score: r.isCorrect ? 1 : 0, strategy: response?.strategy || null, efficientStrategy: efficient, notes: response?.notes || null };
      }
      case "getallenlijn": {
        let v = Number(response?.value);
        if (!Number.isFinite(v)) return { isCorrect: !1, score: 0, errorCategory: "geen_antwoord", display: "" };
        let range = q.content.max - q.content.min, pae = Math.round(Math.abs(v - answer.value) / range * 1e3) / 10, ok = Math.abs(v - answer.value) <= answer.tolerance + 1e-6;
        return { isCorrect: ok, score: ok ? 1 : 0, given: v, pae, display: formatValue("getal", Math.round(v * 100) / 100), errorCategory: ok ? null : "getallenlijn_positie" };
      }
      case "ordenen": {
        let order = (response?.order || []).map(Number), correct = answer.order.join(","), given = order.join(","), display = order.map((i) => q.content.items[i]).join(" \u2013 ");
        if (given === correct) return { isCorrect: !0, score: 1, display };
        let e = errorMap.find((x) => x.answer === given), reversed = [...answer.order].reverse().join(",") === given;
        return { isCorrect: !1, score: 0, display, errorCategory: e ? e.category : reversed ? "tekstbegrip" : "onbekend" };
      }
      default:
        throw new Error(`Onbekend vraagtype ${q.qtype}`);
    }
  }
  function speedClass(isCorrect, timeMs, fluencySeconds) {
    return isCorrect ? timeMs == null ? null : timeMs <= fluencySeconds * 1e3 ? "vlot" : "traag" : "fout";
  }

  // src/engine.js
  var ROUND_SIZE = 10, MAX_WAYS = 2, now = () => (/* @__PURE__ */ new Date()).toISOString();
  function indexContent(content) {
    let items = /* @__PURE__ */ new Map(), add = (it) => items.set(it.id, it);
    content.tests.voormeting.forEach(add), content.tests.nameting.forEach(add);
    for (let ch of content.chapters) for (let p of ch.parts)
      p.pool.forEach(add), Object.values(p.examples).flat().forEach(add);
    return { items, chapter: (nr) => content.chapters.find((c) => c.nr === nr), item: (id) => items.get(id) };
  }
  var shortText = (s, n = 140) => {
    let t = String(s || "").replace(/\s+/g, " ").trim();
    return t.length > n ? `${t.slice(0, n - 1)}\u2026` : t;
  };
  function inputProblem(item, response) {
    if (!response) return "Kies of typ eerst een antwoord.";
    if (response.skip) return null;
    if (item.qtype === "getal") {
      let v = String(response.value ?? "").trim();
      if (!v) return "Typ eerst een antwoord.";
      let f = item.answer.format;
      if (f === "tijd" && !parseTime(v)) return "Schrijf de tijd zo: 14:35.";
      if (f === "breuk" && !parseFraction(v)) return "Schrijf een breuk zo: 3/4.";
      if ((f || "getal") === "getal" && !parseNumberCandidates(v)) return "Dit is geen getal. Gebruik alleen cijfers en een komma.";
    }
    return item.qtype === "ordenen" && (!response.order || response.order.length !== item.content.items.length) ? "Zet eerst alle getallen op volgorde." : item.qtype === "getallenlijn" && !Number.isFinite(Number(response.value)) ? "Klik eerst op de getallenlijn." : item.qtype === "mc" && !response.option ? "Kies eerst een antwoord." : null;
  }
  function evaluate(item, response, timeMs) {
    let r = checkResponse(item, response), fluency = item.fluencySeconds || null;
    return {
      id: item.id,
      chapter: item.chapter,
      part: item.part,
      templateId: item.templateId,
      level: item.level,
      ref: item.ref,
      prompt: shortText(item.story ? `${item.story} ${item.prompt}` : item.prompt),
      answer: item.answerText,
      correct: !!r.isCorrect,
      skipped: !!response?.skip,
      timeMs: Math.max(0, Math.round(timeMs)),
      given: shortText(r.display ?? "", 60),
      category: r.isCorrect ? null : r.errorCategory || "onbekend",
      fluencySeconds: fluency,
      speed: fluency ? speedClass(!!r.isCorrect, timeMs, fluency) : null
    };
  }
  function startTest(kind, content) {
    return { type: kind, ids: content.tests[kind].map((it) => it.id), index: 0, results: [], startedAt: now(), activeMs: 0 };
  }
  function testAnswer(run, item, response, timeMs) {
    let r = evaluate(item, response, timeMs);
    return run.results.push(r), run.index++, run.activeMs += r.timeMs, r;
  }
  var testDone = (run) => run.index >= run.ids.length;
  function finishTest(run, note = "") {
    return { startedAt: run.startedAt, finishedAt: now(), durationMs: run.activeMs, items: run.results, note };
  }
  function startWeek(week, chapterNr) {
    return { type: "week", week, chapter: chapterNr, partIndex: 0, round: 1, phase: "uitleg", roundItems: [], qIndex: 0, roundResults: [], parts: [], startedAt: now(), activeMs: 0 };
  }
  function shuffle(arr, rand) {
    let a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      let j = Math.floor(rand() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function selectItems(pool, used, n = ROUND_SIZE, rand = Math.random) {
    let groups = /* @__PURE__ */ new Map();
    for (let it of pool) {
      let k = `${it.templateId}-${it.level}`;
      groups.has(k) || groups.set(k, []), groups.get(k).push(it);
    }
    let lists = [...groups.values()].map((list) => [...shuffle(list.filter((i) => !used.has(i.id)), rand), ...shuffle(list.filter((i) => used.has(i.id)), rand)]), out = [], gi = Math.floor(rand() * lists.length);
    for (; out.length < n && lists.some((l) => l.length); ) {
      let l = lists[gi % lists.length];
      l.length && out.push(l.shift()), gi++;
    }
    return shuffle(out, rand);
  }
  function beginRound(run, part, used, rand = Math.random) {
    run.roundItems = selectItems(part.pool, used, ROUND_SIZE, rand).map((i) => i.id), run.qIndex = 0, run.roundResults = [], run.phase = "oefenen";
  }
  function weekAnswer(run, item, response, timeMs) {
    let r = evaluate(item, response, timeMs);
    return run.roundResults.push(r), run.qIndex++, run.activeMs += r.timeMs, r;
  }
  var roundDone = (run) => run.qIndex >= run.roundItems.length;
  function finishRound(run, part, settings, partsInChapter = 4) {
    let correct = run.roundResults.filter((r) => r.correct).length, n = run.roundResults.length, p = n ? Math.round(correct / n * 100) : 0, pr = run.parts.find((x) => x.part === part.id);
    pr || (pr = { part: part.id, title: part.title, rounds: [], mastered: !1, masteredWay: null }, run.parts.push(pr)), pr.rounds.push({ way: run.round, items: run.roundResults, pct: p });
    let outcome;
    return p >= settings.passPct ? (pr.mastered = !0, pr.masteredWay = run.round, outcome = "gehaald") : run.round < MAX_WAYS ? outcome = "opnieuw" : outcome = "door", run.lastRound = { part: part.id, title: part.title, way: run.round, correct, n, pct: p, outcome }, run.roundItems = [], run.roundResults = [], run.qIndex = 0, outcome === "opnieuw" ? run.round++ : (run.partIndex++, run.round = 1), run.phase = "uitslag", run.partsInChapter = partsInChapter, run.lastRound;
  }
  function afterResult(run) {
    run.phase = run.partIndex >= (run.partsInChapter || 4) ? "klaar" : "uitleg";
  }
  function finishWeek(run, note = "") {
    return { week: run.week, chapter: run.chapter, startedAt: run.startedAt, finishedAt: now(), durationMs: run.activeMs, parts: run.parts, note };
  }

  // src/stats.js
  function median(values) {
    let v = values.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
    if (!v.length) return null;
    let m = Math.floor(v.length / 2);
    return v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2;
  }
  var pct = (c, n) => n ? Math.round(c / n * 100) : null;
  function countErrors(items) {
    let out = {};
    for (let it of items) !it.correct && it.category && it.category !== "geen_antwoord" && (out[it.category] = (out[it.category] || 0) + 1);
    return Object.entries(out).sort((a, b) => b[1] - a[1]).map(([category, count]) => ({ category, count }));
  }
  function speedSummary(items) {
    let au = items.filter((it) => it.fluencySeconds), s = { n: au.length, vlot: 0, traag: 0, fout: 0 };
    for (let it of au) s[it.speed || (it.correct ? "traag" : "fout")]++;
    return s.vlotPct = pct(s.vlot, s.n), s;
  }
  function summarizeTest(test) {
    let items = test?.items || [], chapters = CHAPTERS.map((ch) => {
      let its = items.filter((it) => it.chapter === ch.nr), correct2 = its.filter((it) => it.correct).length;
      return { nr: ch.nr, title: ch.title, n: its.length, correct: correct2, pct: pct(correct2, its.length), medianMs: median(its.map((it) => it.timeMs)) };
    }), correct = items.filter((it) => it.correct).length, byRef = {};
    for (let ref2 of ["1F", "2F"]) {
      let its = items.filter((it) => it.ref === ref2);
      byRef[ref2] = { n: its.length, correct: its.filter((it) => it.correct).length, pct: pct(its.filter((it) => it.correct).length, its.length) };
    }
    return {
      n: items.length,
      correct,
      pct: pct(correct, items.length),
      dontKnow: items.filter((it) => it.skipped).length,
      durationMs: test?.durationMs ?? null,
      medianMs: median(items.map((it) => it.timeMs)),
      chapters,
      errors: countErrors(items),
      speed: speedSummary(items),
      byRef
    };
  }
  function summarizeWeek(week) {
    let all = week.parts.flatMap((p) => p.rounds.flatMap((r) => r.items)), helped = { 1: 0, 2: 0, 3: 0, none: 0 };
    for (let p of week.parts) helped[p.mastered ? p.masteredWay : "none"]++;
    let slowest = [...all.filter((it) => !it.skipped && Number.isFinite(it.timeMs))].sort((a, b) => b.timeMs - a.timeMs).slice(0, 3);
    return {
      questions: all.length,
      correct: all.filter((it) => it.correct).length,
      pct: pct(all.filter((it) => it.correct).length, all.length),
      durationMs: week.durationMs ?? null,
      medianMs: median(all.map((it) => it.timeMs)),
      parts: week.parts.map((p) => ({ id: p.part, title: p.title, rounds: p.rounds.map((r) => ({ way: r.way, pct: r.pct, correct: r.items.filter((it) => it.correct).length, n: r.items.length })), mastered: p.mastered, masteredWay: p.masteredWay })),
      helped,
      slowest,
      errors: countErrors(all),
      speed: speedSummary(all)
    };
  }

  // src/advice.js
  var STATUS = {
    beheerst: { label: "Beheerst", tone: "good", text: "Bij de voormeting en de nameting voldoende." },
    verbeterd: { label: "Verbeterd", tone: "good", text: "Bij de nameting voldoende, bij de voormeting nog niet." },
    nog_niet_stabiel: { label: "Nog niet stabiel", tone: "warn", text: "Tijdens de lessen gehaald, maar bij de nameting onder de grens." },
    hardnekkig: { label: "Hardnekkig", tone: "bad", text: "Een lesdeel bleef onder de grens, ook na twee manieren van uitleg, en bij de nameting nog steeds onder de grens." },
    onbekend: { label: "Onbekend", tone: "neutral", text: "Niet alle gegevens zijn er." }
  };
  function obsSummary(d) {
    let parts = [["Voormeting", d.voormeting], ...[...d.weeks].sort((a, b) => a.week - b.week).map((w) => [`Week ${w.week}`, w]), ["Nameting", d.nameting]].filter(([, r]) => r);
    return {
      total: parts.length,
      counts: OBS.map((o) => ({ ...o, n: parts.filter(([, r]) => (r.obs || []).includes(o.key)).length, where: parts.filter(([, r]) => (r.obs || []).includes(o.key)).map(([k]) => k) })).filter((o) => o.n),
      notes: parts.filter(([, r]) => r.note).map(([k, r]) => ({ part: k, note: r.note }))
    };
  }
  function assess(d) {
    let s = d.settings, missing = [];
    d.voormeting || missing.push("voormeting");
    for (let w = 1; w <= 10; w++) d.weeks.find((x) => x.week === w) || missing.push(`week ${w}`);
    d.nameting || missing.push("nameting");
    let vm = d.voormeting ? summarizeTest(d.voormeting) : null, nm = d.nameting ? summarizeTest(d.nameting) : null, chapters = CHAPTERS.map((ch) => {
      let week = d.weeks.find((w) => w.chapter === ch.nr), notMastered = week ? week.parts.filter((p) => !p.mastered).map((p) => p.part) : [], ways = week ? week.parts.map((p) => p.mastered ? p.masteredWay : null) : [], v = vm?.chapters.find((c) => c.nr === ch.nr)?.pct ?? null, n = nm?.chapters.find((c) => c.nr === ch.nr)?.pct ?? null, status = "onbekend";
      return week && n !== null && (n >= s.passPct ? status = v !== null && v >= s.passPct ? "beheerst" : "verbeterd" : status = notMastered.length ? "hardnekkig" : "nog_niet_stabiel"), { nr: ch.nr, title: ch.title, vm: v, nm: n, delta: v !== null && n !== null ? n - v : null, notMastered, ways, status };
    }), hardnekkig = chapters.filter((c) => c.status === "hardnekkig"), unstable = chapters.filter((c) => c.status === "nog_niet_stabiel"), help = { 1: 0, 2: 0, 3: 0, none: 0, total: 0 };
    for (let w of d.weeks) for (let p of w.parts)
      help.total++, help[p.mastered ? p.masteredWay : "none"]++;
    let bestWay = help[2] > help[1] ? 2 : 1, growth = vm && nm ? { vm: vm.pct, nm: nm.pct, delta: nm.pct - vm.pct } : null, auto = nm ? { ...nm.speed, signal: nm.speed.n > 0 && nm.speed.vlotPct < s.passPct } : null, complete = missing.length === 0, outcome = "onvolledig", obs = obsSummary(d);
    complete && (outcome = hardnekkig.length >= s.minChaptersReferral ? "voorleggen" : !hardnekkig.length && !unstable.length && nm && nm.pct >= s.passPct && chapters.every((c) => c.nm === null || c.nm >= s.passPct) ? "voldoende" : "doorgaan");
    let list = (arr) => arr.map((c) => `${c.nr}. ${c.title}`).join(", "), title, text, nextSteps = [];
    if (outcome === "onvolledig")
      title = "Nog geen eindbeoordeling", text = `Er ontbreken nog gegevens: ${missing.join(", ")}. Een eindbeoordeling is pas mogelijk na de voormeting, tien weken begeleiding en de nameting (12 PDF's).`;
    else if (outcome === "voorleggen")
      title = "Advies: bespreek de leerling met de orthopedagoog", text = `Na tien weken gerichte begeleiding blijven de problemen in ${hardnekkig.length} hoofdstukken bestaan: ${list(hardnekkig)}. Ook na twee manieren van uitleg bleef de leerling hier onder de grens, en bij de nameting nog steeds. Dit zijn signalen van hardnekkige rekenproblemen (didactische resistentie). Of er sprake is van dyscalculie, beoordeelt een orthopedagoog of psycholoog.`, nextSteps.push("Bespreek dit eindrapport met de orthopedagoog of de rekenspecialist van school."), nextSteps.push("Geef ook mee: de 12 PDF-bestanden (voormeting, week 1 tot en met 10, nameting), uitslagen van genormeerde toetsen (bijvoorbeeld uit het leerlingvolgsysteem) en uw eigen observaties."), nextSteps.push("Bespreek de uitkomst met de leerling en de ouders. Extern onderzoek gebeurt alleen met hun toestemming."), nextSteps.push(`Ga intussen door met begeleiding. De manier van uitleg die het vaakst hielp: ${WAYS[bestWay].name.toLowerCase()}.`);
    else if (outcome === "voldoende")
      title = "Advies: de leerling heeft genoeg geleerd – blijf volgen", text = `Bij de nameting heeft de leerling in alle hoofdstukken ${s.passPct}% of meer goed, en de leerling leerde van de uitleg. Er zijn geen signalen van hardnekkige rekenproblemen. Een eventuele rekenachterstand lijkt ingehaald.`, nextSteps.push("Volg de leerling verder in de gewone rekenlessen."), nextSteps.push("Herhaal af en toe de onderwerpen die net voldoende waren."), nextSteps.push("Komen er later toch weer problemen? Begin dan opnieuw met een voormeting.");
    else {
      title = "Advies: ga door met de begeleiding – waarschijnlijk een rekenachterstand", text = hardnekkig.length ? `Alleen in hoofdstuk ${list(hardnekkig)} blijven de problemen bestaan. In de andere hoofdstukken leert de leerling van de uitleg en de oefening. Dat past eerder bij een rekenachterstand dan bij hardnekkige problemen.` : "De leerling leert van de uitleg en de oefening: er zijn geen hoofdstukken waarin de problemen na twee manieren van uitleg \xE9n bij de nameting blijven bestaan. Dat past bij een rekenachterstand.";
      let focus = [...hardnekkig, ...unstable];
      focus.length && nextSteps.push(`Plan een nieuwe periode begeleiding met extra aandacht voor: ${list(focus)}.`), nextSteps.push(`Gebruik vooral de manier van uitleg die het vaakst hielp: ${WAYS[bestWay].name.toLowerCase()}.`), nextSteps.push("Blijven de problemen na een volgende periode bestaan? Bespreek de leerling dan alsnog met de orthopedagoog. Het Protocol ERWD noemt ongeveer een half jaar aangepaste hulp voordat je over hardnekkigheid spreekt.");
    }
    let reasons = [];
    complete && (reasons.push(`Hoofdstukken met hardnekkige problemen: ${hardnekkig.length ? list(hardnekkig) : "geen"}. Werkafspraak: vanaf ${s.minChaptersReferral} hoofdstukken is het advies "bespreek met de orthopedagoog".`), unstable.length && reasons.push(`Nog niet stabiel (in de les gehaald, bij de nameting onder ${s.passPct}%): ${list(unstable)}.`), growth && reasons.push(`Totaal goed: ${growth.vm}% bij de voormeting en ${growth.nm}% bij de nameting (${growth.delta >= 0 ? "+" : ""}${growth.delta} procentpunten).`), reasons.push(`Lesdelen: ${help[1]} gehaald met de eerste uitleg (in stappen), ${help[2]} met de tweede uitleg (met een plaatje)${help[3] ? `, ${help[3]} met een derde uitleg (oude versie)` : ""}, ${help.none} niet gehaald (van de ${help.total}).`), auto && auto.n && reasons.push(`Automatiseren bij de nameting: ${auto.vlot} van de ${auto.n} opgaven goed \xE9n vlot (binnen de tijd), ${auto.traag} goed maar traag, ${auto.fout} fout.${auto.signal ? " Opvallend: minder dan " + s.passPct + "% goed \xE9n vlot." : ""}`), nm && reasons.push(`Opgaven op niveau 1F: ${nm.byRef["1F"].pct ?? "–"}% goed; op niveau 2F (het niveau dat in het vmbo wordt verwacht): ${nm.byRef["2F"].pct ?? "–"}% goed. Deze niveau-indeling is een inschatting.`), obs.counts.length && reasons.push(`De docent zag het vaakst: ${obs.counts.sort((a, b) => b.n - a.n).slice(0, 3).map((o) => `${o.text.toLowerCase()} (${o.n} van de ${obs.total} keer)`).join("; ")}.`));
    let cautions = [
      "Dit advies is geen diagnose. Alleen een psycholoog of orthopedagoog met een erkende registratie in de psychodiagnostiek mag dyscalculie vaststellen.",
      'Voor het criterium "ernst" zijn genormeerde toetsen nodig (vergelijking met leeftijdsgenoten). Die zitten niet in RekenScan Basis.',
      `De grens van ${s.passPct}% en de regel "vanaf ${s.minChaptersReferral} hoofdstukken" zijn werkafspraken van de school. De bronnen geven hiervoor geen getal.`,
      "Tien weken is korter dan het halve jaar aangepaste hulp dat het Protocol ERWD noemt voordat je over hardnekkigheid spreekt. Zie deze tien weken als een eerste periode.",
      "De voormeting en de nameting hebben 6 vragen per hoofdstuk. Kleine verschillen zeggen daarom weinig.",
      "De opgaven zijn zelf gemaakt op basis van de SLO-doelen en het referentiekader rekenen. Ze zijn niet genormeerd en niet wetenschappelijk onderzocht."
    ];
    return { complete, missing, outcome, title, text, nextSteps, reasons, cautions, basis: [
      { text: "Een diagnosticus kijkt naar drie criteria: ernst, achterstand en didactische resistentie (de problemen blijven, ook na goede hulp).", sources: ["ddg", "vanluit", "frontiers"] },
      { text: "Het verschil tussen ernstige rekenproblemen en dyscalculie zit vooral in de hardnekkigheid: na ongeveer een half jaar aangepaste hulp is de vooruitgang nog onvoldoende.", sources: ["erwd", "lentiz", "rug"] },
      { text: "RekenScan Basis kijkt naar didactische resistentie: wordt de leerling beter na tien weken gerichte uitleg en oefening (begeleiding buiten de klas, ondersteuningsniveau 3)?", sources: ["erwd", "zorgplan"] },
      { text: "Elk lesdeel krijgt eerst een uitleg in stappen (formeel). Lukt dat niet, dan volgt een uitleg met een plaatje of model en een situatie uit het echte leven (een lager handelingsniveau). Visueel maken is een krachtig hulpmiddel.", sources: ["erwd", "advieskaart", "inspectie"] },
      { text: "De hoofdstukken, lesdoelen en de grootte van de getallen volgen de SLO-doelenlijsten voor vmbo-bb/kb, het referentiekader rekenen (vmbo: niveau 2F) en de kerndoelen van 2026 (onderhoud van rekenen in het vo).", sources: ["slo", "refkader", "rijksoverheid", "kerndoelen"] },
      { text: "De voormeting en de nameting zijn gelijkwaardig: dezelfde soort vragen, dezelfde afname en andere getallen. Zo meten ze hetzelfde en zijn de uitslagen te vergelijken.", sources: ["voraad"] },
      { text: "De opgaven hebben weinig getallen en geen overbodige gegevens, zodat het rekenen zelf gemeten wordt.", sources: ["sloerwd"] },
      { text: "Een tekort aan automatisering en een traag rekenleerproces horen bij de kenmerken van dyscalculie. Daarom kijkt RekenScan ook naar de tijd per vraag.", sources: ["nassau", "nds"] },
      { text: "Na elk onderdeel noteert de docent wat hij of zij zag. Observatie en een rekengesprek horen bij het signaleren.", sources: ["kpc", "erwd"] },
      { text: "Ernst wordt vastgesteld met genormeerde toetsen. Dat doet RekenScan niet; dat hoort bij de orthopedagoog.", sources: ["rug"] },
      { text: "Alleen een bevoegde psycholoog of orthopedagoog stelt dyscalculie vast en geeft een verklaring af.", sources: ["hooghuis"] },
      { text: "Op sommige scholen is weinig vooruitgang na een half jaar gespecialiseerde hulp een voorwaarde voor doorverwijzing.", sources: ["durendael"] }
    ], chapters, hardnekkig: hardnekkig.map((c) => c.nr), unstable: unstable.map((c) => c.nr), growth, auto, help, vm, nm, obs, settings: s, pctFn: pct };
  }

  // src/feedback.js
  // Feedback na elk onderdeel: wat ging goed, waar is nog moeite, welke fouten, hoe lang dacht de leerling na, en wat kan de docent doen.
  var subskillOf = (it) => {
    try {
      return S.idx?.item(it.id)?.subskill || null;
    } catch {
      return null;
    }
  }, fbSecs = (ms) => ms < 1e3 ? "minder dan 1 seconde" : ms < 1500 ? "1 seconde" : ms < 1e4 ? `${(Math.round(ms / 100) / 10).toString().replace(".", ",")} seconden` : `${Math.round(ms / 1e3)} seconden`, fbList = (arr) => arr.length <= 1 ? arr.join("") : `${arr.slice(0, -1).join(", ")} en ${arr[arr.length - 1]}`;
  var chList = (cs, total) => cs.length > 4 ? cs.length === total ? "alle hoofdstukken" : `${cs.length} van de ${total} hoofdstukken` : fbList(cs.map((c) => `${c.nr}. ${c.title}`));
  function hardParts(items, max = 3) {
    let c = {};
    for (let it of items) !it.correct && (c[subskillOf(it) || it.templateId] = (c[subskillOf(it) || it.templateId] || 0) + 1);
    return Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, max).map(([k]) => k.toLowerCase());
  }
  function errorFeedback(items, max = 3) {
    let all = countErrors(items), known = all.filter((e) => e.category !== "onbekend"), other = all.find((e) => e.category === "onbekend"), out = (known.length ? known : all).slice(0, max).map((e) => {
      let ex = items.find((it) => !it.correct && !it.skipped && it.category === e.category), c = ERROR_CATEGORIES[e.category];
      return `${errorName(e.category)}: ${e.count} keer.${ex ? ` Voorbeeld: “${shortText(ex.prompt, 90)}” Antwoord van de leerling: ${ex.given || "–"}. Goed antwoord: ${ex.answer}.` : ""}${c?.suggestion ? ` Tip: ${c.suggestion}` : ""}`;
    });
    let rest = known.slice(max);
    return rest.length && out.push(`Nog ${rest.reduce((n, e) => n + e.count, 0)} andere ${rest.reduce((n, e) => n + e.count, 0) === 1 ? "fout" : "fouten"} van ${rest.length === 1 ? "1 andere soort" : `${rest.length} andere soorten`}: ${fbList(rest.slice(0, 4).map((e) => errorName(e.category).toLowerCase()))}${rest.length > 4 ? " en meer" : ""}. Zie ook de tabel Foutsoorten.`), known.length && other && out.push(`Andere fouten, waarbij de soort niet duidelijk is: ${other.count} keer. Tip: ${ERROR_CATEGORIES.onbekend.suggestion}`), out;
  }
  function topError(items) {
    let e = countErrors(items).filter((x) => x.category !== "onbekend")[0];
    return e ? `Meest voorkomende fout: ${errorName(e.category).toLowerCase()}, ${e.count} keer.` : null;
  }
  function skipSpread(skipped) {
    let per = Object.entries(skipped.reduce((m, it) => (m[it.chapter] = (m[it.chapter] || 0) + 1, m), {})).sort((a, b) => b[1] - a[1]), mean = skipped.length / Math.max(1, CHAPTERS.length), top = per.filter(([, n]) => n >= 2 && n >= 1.5 * mean);
    return top.length && top.length <= 3 ? `, vooral bij ${fbList(top.map(([nr]) => `${nr}. ${CHAPTERS.find((c) => c.nr === Number(nr))?.title}`))}` : skipped.length >= 6 && per.length >= 5 ? ", verspreid over veel hoofdstukken" : "";
  }
  function timeFeedback(items) {
    let all = items.filter((it) => Number.isFinite(it.timeMs)), med = median(all.map((it) => it.timeMs));
    if (!all.length || med == null) return { lines: [], long: [], quick: [], qskip: [], med: null };
    let longT = Math.max(45e3, 3 * med), long = all.filter((it) => it.timeMs >= longT).sort((a, b) => b.timeMs - a.timeMs), quick = all.filter((it) => !it.skipped && !it.correct && it.timeMs < 4e3), qskip = all.filter((it) => it.skipped && it.timeMs < 4e3), qright = all.filter((it) => it.correct && it.timeMs < 1e4), lines = [`De middelste denktijd per vraag was ${med < 1e3 ? "minder dan 1 seconde" : `${(Math.round(med / 100) / 10).toString().replace(".", ",")} seconden`}.`];
    qright.length && lines.push(`Snel en goed (binnen 10 seconden): ${qright.length} van de ${all.length} vragen.`);
    if (med < 3e3 && all.length >= 5) lines.push("De leerling werkte erg snel: bij de helft van de vragen minder dan 3 seconden. Controleer of de leerling de vragen echt heeft gelezen.");
    if (long.length) {
      let good = long.filter((it) => it.correct).length;
      lines.push(`Lang nagedacht (${Math.round(longT / 1e3)} seconden of langer) bij ${long.length} ${long.length === 1 ? "vraag" : "vragen"}, bijvoorbeeld: ${long.slice(0, 3).map((it) => `“${shortText(it.prompt, 50)}” (${fbSecs(it.timeMs)}, ${it.correct ? "goed" : it.skipped ? "overgeslagen" : "fout"})`).join("; ")}.${good ? ` ${good === long.length ? "Al deze vragen waren" : `${good} daarvan ${good === 1 ? "was" : "waren"}`} toch goed: de leerling kan het wel, maar het kost veel moeite.` : ""}`);
    } else lines.push("Bij geen enkele vraag dacht de leerling heel lang na.");
    quick.length && lines.push(`Heel snel (binnen 4 seconden) een fout antwoord: ${quick.length} keer. Misschien gegokt, of de vraag niet goed gelezen.`), qskip.length >= 3 && lines.push(`Snel “Ik weet het niet” gekozen (binnen 4 seconden): ${qskip.length} keer. De leerling gaf het dan snel op.`);
    let sp = speedSummary(items);
    return sp.n && items.some((it) => !it.skipped) && lines.push(`Rekenfeiten (sommen tot 20 en 100, tafels): ${sp.vlot} van de ${sp.n} goed \xE9n vlot, ${sp.traag} goed maar traag, ${sp.fout} fout.${sp.n >= 4 && sp.vlotPct < 50 ? " Deze rekenfeiten gaan nog niet vlot." : ""}`), { lines, long, quick, qskip, med, sp };
  }
  function adviceCommon(items, tf) {
    let out = [], skipped = items.filter((it) => it.skipped).length;
    return skipped >= Math.max(5, items.length * 0.25) && out.push("Bespreek met de leerling waarom hij of zij vaak “Ik weet het niet” koos: te moeilijk, onzeker of te weinig tijd? Een kort rekengesprek helpt."), tf.quick.length >= 4 && out.push("De leerling antwoordde vaak heel snel en fout. Vraag de leerling om de vraag rustig te lezen, eerst te schatten en het antwoord te controleren."), tf.long.length >= 4 && out.push("De leerling dacht bij veel vragen lang na. Laat de leerling hardop vertellen hoe hij of zij rekent: dan ziet u waar het vastloopt."), tf.sp?.n >= 4 && tf.sp.vlotPct < 50 && out.push("Oefen de rekenfeiten kort en vaak, bijvoorbeeld 5 minuten aan het begin van elke les, met hulp van steunpunten (\xD72, \xD75, \xD710, splitsen via 10)."), out;
  }
  function testFeedback(d, kind) {
    let t = d[kind], s = summarizeTest(t), items = t.items, pass = d.settings.passPct, skipped = items.filter((it) => it.skipped), cl = (cs) => cs.map((c) => `${c.nr}. ${c.title}`), strong = s.chapters.filter((c) => c.n && c.pct >= 83), ok = s.chapters.filter((c) => c.n && c.pct >= pass && c.pct < 83), weak = s.chapters.filter((c) => c.n && c.pct < pass), tf = timeFeedback(items), groups = [], short = [];
    if (skipped.length >= items.length - 2) {
      short.push(`De leerling heeft ${skipped.length} van de ${items.length} vragen overgeslagen met “Ik weet het niet”. Daardoor is er nog geen goed beeld van wat de leerling kan.`), short.push(tf.med != null && tf.med < 3e3 ? "De leerling klikte de vragen heel snel weg. Doe dit onderdeel opnieuw, samen met de leerling." : "Doe dit onderdeel opnieuw, en bespreek eerst met de leerling waarom hij of zij geen antwoord gaf.");
      return { short, groups: [{ title: "Lang nagedacht of snel?", items: tf.lines }, { title: "Wat kunt u doen?", items: [short[1]] }] };
    }
    let nCh = s.chapters.filter((c) => c.n).length;
    short.push(`${s.correct} van de ${s.n} vragen goed (${s.pct}%).${kind === "nameting" && d.voormeting ? ` Bij de voormeting: ${summarizeTest(d.voormeting).pct}%.` : ""}`), strong.length && short.push(`Sterk: ${chList(strong, nCh)}.`), weak.length && short.push(`Nog moeilijk: ${chList(weak, nCh)}.`);
    let errs = errorFeedback(items, 3), te = topError(items);
    te && short.push(te), tf.long.length >= 3 ? short.push(`Lang nagedacht bij ${tf.long.length} vragen.`) : tf.med != null && tf.med < 3e3 && short.push("De leerling werkte erg snel."), skipped.length >= 5 && short.push(`${skipped.length} keer “Ik weet het niet”.`);
    let goed = [...strong.length ? [`Sterk (5 of 6 van de 6 goed): ${fbList(cl(strong))}.`] : [], ...ok.length ? [`Voldoende: ${fbList(cl(ok))}.`] : []];
    goed.length || goed.push("Er was nog geen hoofdstuk waarin de leerling voldoende had.");
    let moeite = weak.map((c) => {
      let its = items.filter((it) => it.chapter === c.nr), hp = hardParts(its), sk = its.filter((it) => it.skipped).length;
      return `${c.nr}. ${c.title}: ${c.correct} van de ${c.n} goed.${hp.length ? ` Lastig: ${fbList(hp)}.` : ""}${sk ? ` ${sk} keer “Ik weet het niet”.` : ""}`;
    });
    moeite.length || moeite.push(`Geen hoofdstuk onder de grens van ${pass}%.`);
    let fouten = errs.length ? errs : ["Er zijn geen duidelijke foutsoorten gevonden."];
    skipped.length && fouten.push(`“Ik weet het niet”: ${skipped.length} keer${skipSpread(skipped)}.`);
    let advies = [];
    let lowest = [...weak].sort((a, b) => a.pct - b.pct || a.nr - b.nr).slice(0, 3);
    if (kind === "voormeting") advies.push(weak.length > 3 ? `De leerling heeft nog moeite in ${weak.length} van de ${nCh} hoofdstukken. Geef in de tien weken extra aandacht aan de hoofdstukken met de minste punten: ${fbList(cl(lowest))}.` : weak.length ? `Geef in de tien weken extra aandacht aan ${fbList(cl(weak))}.` : "De leerling haalde in alle hoofdstukken de grens. Bespreek met de intern begeleider of de tien weken nodig zijn.");
    else if (d.voormeting) {
      let vm = summarizeTest(d.voormeting), up = s.chapters.filter((c, i) => c.n && vm.chapters[i].n && c.pct > vm.chapters[i].pct), down = s.chapters.filter((c, i) => c.n && vm.chapters[i].n && c.pct < vm.chapters[i].pct);
      advies.push(`Vergeleken met de voormeting: ${s.pct - vm.pct >= 0 ? "+" : ""}${s.pct - vm.pct} procentpunten.${up.length ? ` Vooruit: ${fbList(cl(up))}.` : ""}${down.length ? ` Achteruit: ${fbList(cl(down))}.` : ""}`);
    } else advies.push(weak.length ? `Na de tien weken is nog moeilijk: ${fbList(cl(weak))}. Neem dit mee in de eindbeoordeling en in het plan voor de leerling.` : "De leerling haalde in de nameting in alle hoofdstukken de grens.", "In de eindbeoordeling ziet u de nameting naast de voormeting: kies daar alle 12 PDF's.");
    return advies.push(...adviceCommon(items, tf)), groups.push({ title: "Wat ging goed?", items: goed }, { title: "Waar heeft de leerling nog moeite mee?", items: moeite }, { title: "Welke fouten maakte de leerling?", items: fouten }, { title: "Lang nagedacht of snel?", items: tf.lines }, { title: "Wat kunt u doen?", items: advies }), { short, groups };
  }
  function weekFeedback(d, week) {
    let wk = d.weeks.find((w) => w.week === week), ch = CHAPTERS.find((c) => c.nr === wk.chapter), items = wk.parts.flatMap((p) => p.rounds.flatMap((r) => r.items)), s = summarizeWeek(wk), w1 = wk.parts.filter((p) => p.mastered && p.masteredWay === 1), w2 = wk.parts.filter((p) => p.mastered && p.masteredWay >= 2), not = wk.parts.filter((p) => !p.mastered), pn = (ps) => ps.map((p) => `${p.part} ${p.title}`), tf = timeFeedback(items), skipped = items.filter((it) => it.skipped), short = [], groups = [];
    if (skipped.length >= items.length - 2) {
      short.push(`De leerling heeft ${skipped.length} van de ${items.length} vragen overgeslagen met “Ik weet het niet”. Daardoor is er nog geen goed beeld van wat de leerling kan.`), short.push(tf.med != null && tf.med < 3e3 ? "De leerling klikte de vragen heel snel weg. Doe deze week opnieuw, samen met de leerling." : "Doe deze week opnieuw, en bespreek eerst met de leerling waarom hij of zij geen antwoord gaf.");
      return { short, groups: [{ title: "Lang nagedacht of snel?", items: tf.lines }, { title: "Wat kunt u doen?", items: [short[1]] }] };
    }
    short.push(`${wk.parts.filter((p) => p.mastered).length} van de ${wk.parts.length} lesdelen gehaald; ${s.correct} van de ${s.questions} vragen goed (${s.pct}%).`), w2.length && short.push(`De uitleg met een plaatje hielp bij ${fbList(w2.map((p) => p.part))}.`), not.length && short.push(`Nog niet gehaald: ${not.length === wk.parts.length ? `alle ${not.length} lesdelen` : fbList(pn(not))}.`);
    let errs = errorFeedback(items, 3), te = topError(items);
    te && short.push(te), tf.long.length >= 3 ? short.push(`Lang nagedacht bij ${tf.long.length} vragen.`) : tf.med != null && tf.med < 3e3 && short.push("De leerling werkte erg snel.");
    let goed = [...w1.length ? [`Meteen gehaald met de uitleg in stappen: ${fbList(pn(w1))}.`] : [], ...w2.length ? [`Gehaald na de uitleg met een plaatje: ${fbList(pn(w2))}. Het plaatje of model hielp hier.`] : []];
    goed.length || goed.push("Nog geen lesdeel gehaald deze week.");
    let moeite = not.map((p) => {
      let its = p.rounds.flatMap((r) => r.items), hp = hardParts(its), rs = p.rounds.map((r) => `${r.items.filter((it) => it.correct).length}/${r.items.length}`).join(", daarna ");
      return `${p.part} ${p.title}: ${rs} goed.${hp.length ? ` Lastig: ${fbList(hp)}.` : ""}`;
    }), better = wk.parts.filter((p) => p.rounds.length >= 2 && p.rounds[1].pct > p.rounds[0].pct);
    better.length && moeite.push(`Bij ${fbList(better.map((p) => p.part))} ging de tweede ronde (met een plaatje) beter dan de eerste.`), moeite.length || moeite.push("Alle lesdelen zijn gehaald.");
    let fouten = errs.length ? errs : ["Er zijn geen duidelijke foutsoorten gevonden."];
    skipped.length && fouten.push(`“Ik weet het niet”: ${skipped.length} keer.`);
    let advies = [];
    return not.length ? advies.push(`Herhaal ${not.length === wk.parts.length ? "deze week" : fbList(pn(not))} samen met de leerling. Gebruik echt materiaal: ${ch.materiaal}. Laat de leerling hardop vertellen wat hij of zij doet.`) : advies.push("Alle lesdelen zijn gehaald. Herhaal deze week later nog eens kort, zodat de leerling het niet vergeet."), w2.length > w1.length && advies.push("Deze leerling leerde deze week vooral van plaatjes en modellen (getallenlijn, strook, tabel). Gebruik die ook in de klas."), advies.push(...adviceCommon(items, tf)), groups.push({ title: "Wat ging goed?", items: goed }, { title: "Waar heeft de leerling nog moeite mee?", items: moeite }, { title: "Welke fouten maakte de leerling?", items: fouten }, { title: "Lang nagedacht of snel?", items: tf.lines }, { title: "Wat kunt u doen?", items: advies }), { short, groups };
  }
  var feedbackFor = (d, kind, week = null) => kind === "week" ? weekFeedback(d, week) : testFeedback(d, kind);
  function feedbackHtml(fb) {
    return `<ul class="fb-short">${fb.short.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
    <details class="fb-more"><summary>Meer feedback</summary>${fb.groups.map((g) => `<h3>${esc(g.title)}</h3><ul>${g.items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`).join("")}</details>`;
  }
  function feedbackPdfShort(w, fb) {
    w.box(fb.short.map((x) => `• ${x}`).join("\n"), { title: "Feedback in het kort", size: 9, bg: colors().head, border: colors().line });
  }
  function feedbackPdfFull(w, fb, nr) {
    w.heading(`${nr}. Feedback en advies`, 1, 80);
    for (let g of fb.groups) g.items.length && (w.heading(g.title, 2, 30), w.bullets(g.items, { size: 9 }));
    w.para("Deze feedback is automatisch gemaakt uit de antwoorden en de tijden. Het is geen diagnose. Kijk ook naar wat u zelf zag (hierboven).", { size: 8, color: colors().muted });
  }

  // src/categories.js
  var ERROR_CATEGORIES = {
    geen_antwoord: { name: "Geen antwoord gegeven", suggestion: "Bespreek met de leerling waarom de opgave is overgeslagen (onbekend, te lastig, faalangst of tijd)." },
    kommagetal_lengte: { name: '"Langer is groter" bij kommagetallen', suggestion: "Maak de waarde van kommagetallen zichtbaar met geld (0,4 = 40 cent) en de getallenlijn." },
    plaatswaarde: { name: "Plaatswaardefout", suggestion: "Werk met een positieschema (D-H-T-E, tienden, honderdsten), geld en MAB-materiaal." },
    cijfers_omgedraaid: { name: "Cijfers omgedraaid (bijv. 34 \u2194 43)", suggestion: "Laat getallen hardop uitspreken en in een positieschema zetten; controleer de volgorde van cijfers." },
    negatieve_getallen: { name: "Fout bij negatieve getallen", suggestion: "Gebruik een verticale getallenlijn (thermometer) en contexten met temperatuur of schulden." },
    telfout: { name: "E\xE9n ernaast (tel- of overgangsfout)", suggestion: "Oefen sprongen op de getallenlijn en laat de leerling het antwoord controleren met de omgekeerde bewerking." },
    tientaloverschrijding: { name: "Fout bij tiental- of honderdtaloverschrijding", suggestion: "Oefen het splitsen via het tiental (bijv. 8 + 7 = 8 + 2 + 5) met het rekenrek of de getallenlijn." },
    kleinste_van_grootste: { name: "Per kolom het kleinste van het grootste afgetrokken", suggestion: "Laat aftrekken eerst als aanvullen of met sprongen op de getallenlijn uitvoeren; bespreek lenen bij het cijferen." },
    bewerking_verwisseld: { name: "Verkeerde bewerking uitgevoerd", suggestion: "Laat de leerling de bewerking eerst in eigen woorden of met een tekening beschrijven voordat er gerekend wordt." },
    tafelfout: { name: "Fout in een tafel (buurantwoord)", suggestion: "Oefen tafels via steunpunten (\xD72, \xD75, \xD710) en afleiden (7 \xD7 8 = 5 \xD7 8 + 2 \xD7 8); kort en regelmatig oefenen." },
    deelfout: { name: "Fout bij delen", suggestion: "Koppel delen aan vermenigvuldigen (hoe vaak past 7 in 56?) en gebruik eerlijk-verdelen-situaties." },
    breuk_deel_geheel: { name: "Deel-geheelrelatie bij breuken onduidelijk", suggestion: "Werk concreet: pizza, reep of strook. Benoem steeds het geheel en het aantal gelijke delen." },
    breuk_teller_noemer: { name: "Tellers en noemers los opgeteld", suggestion: "Laat breuken optellen met stroken of een cirkel; maak eerst gelijknamig met een tekening." },
    breuk_grotere_noemer: { name: '"Grotere noemer is grotere breuk"', suggestion: "Vergelijk breuken met stroken onder elkaar: hoe meer delen, hoe kleiner elk deel." },
    procent_betekenis: { name: "Betekenis van procent onduidelijk", suggestion: "Werk met de procentenstrook (0\u2013100%) en steunpunten 50%, 25%, 10% en 1%." },
    procent_als_aftrekken: { name: "Procent als los getal opgeteld of afgetrokken", suggestion: 'Laat eerst 10% en 1% bepalen met de procentenstrook en bespreek het verschil tussen "20" en "20%".' },
    procent_basis: { name: "Verkeerde basis (100%) gekozen", suggestion: "Laat bij procentuele verandering steeds de beginwaarde als 100% op de strook zetten." },
    komma_procent: { name: "Fout bij omzetten tussen breuk, kommagetal en procent", suggestion: "Gebruik een dubbele getallenlijn met breuken, kommagetallen en procenten (\xBD = 0,5 = 50%)." },
    verhouding_additief: { name: "Optellend in plaats van vermenigvuldigend redeneren", suggestion: "Gebruik de verhoudingstabel en laat zien dat beide rijen met hetzelfde getal worden vermenigvuldigd." },
    eenheden: { name: "Fout bij omrekenen van eenheden", suggestion: "Gebruik een maatbekertje, liniaal of weegschaal en het metriek schema; koppel aan bekende referentiematen." },
    tijd_decimaal: { name: "Tijd behandeld als tientallig getal (1 uur \u2260 100 minuten)", suggestion: "Oefen met een klok en een tijdlijn; benoem dat een uur 60 minuten heeft en een half uur 30 minuten." },
    omtrek_oppervlakte: { name: "Omtrek en oppervlakte verwisseld", suggestion: "Laat de omtrek lopen (rand) en de oppervlakte beleggen (tegels/hokjes) op roosterpapier." },
    grootte_orde: { name: "Grootte-orde niet herkend bij schatten", suggestion: 'Oefen afronden op ronde getallen en laat vooraf schatten: "ongeveer hoeveel moet eruit komen?"' },
    getallenlijn_positie: { name: "Getal niet goed geplaatst op de getallenlijn", suggestion: "Oefen met ijkpunten op de lege getallenlijn: begin, eind, helft en kwart." },
    klokkijken: { name: "Fout bij klokkijken (uur- en minuutwijzer)", suggestion: "Oefen met een echte klok: eerst de uurwijzer (welk uur is net geweest?), dan de minuutwijzer." },
    getalrelatie: { name: "Relatie tussen opgaven niet gebruikt", suggestion: "Laat zien hoe opgaven samenhangen (7 \xD7 99 = 7 \xD7 98 + 7) met een rechthoekmodel of getallenlijn." },
    patroon: { name: "Patroon niet herkend", suggestion: "Laat de sprong tussen de getallen opschrijven en controleren of die steeds gelijk is (plus of keer)." },
    afronden_context: { name: "Antwoord niet passend gemaakt bij de situatie", suggestion: "Bespreek wat het antwoord betekent in de situatie (half busje bestaat niet, dus naar boven afronden)." },
    tekstbegrip: { name: "Vraag in de tekst niet begrepen", suggestion: "Lees de opgave samen, laat de vraag in eigen woorden herhalen en markeer de vraagzin." },
    gegevens_selecteren: { name: "Belangrijke gegevens niet herkend", suggestion: "Laat de leerling eerst de getallen omcirkelen die nodig zijn en overbodige gegevens doorstrepen." },
    bewerking_kiezen: { name: "Verkeerde bewerking bij de situatie gekozen", suggestion: "Laat de situatie naspelen of tekenen (drieslag: betekenis geven) voordat de som wordt opgeschreven." },
    uitvoering: { name: "Juiste aanpak, fout in het uitrekenen", suggestion: "De aanpak klopt: oefen de rekenvaardigheid zelf en laat tussenantwoorden noteren op een kladblaadje." },
    controle: { name: "Antwoord niet gecontroleerd op logica", suggestion: "Oefen terugvertalen naar de situatie: kan dit antwoord kloppen? Is het te groot of te klein?" },
    rekenfout: { name: "Rekenfout (overig)", suggestion: "Laat tussenstappen noteren en het antwoord controleren met de omgekeerde bewerking." },
    tabel_aflezen: { name: "Verkeerde rij of kolom in de tabel gelezen", suggestion: "Laat de leerling met een liniaal of vinger eerst de juiste rij en daarna de juiste kolom volgen; markeer beide." },
    grafiek_aflezen: { name: "Waarde in de grafiek niet goed afgelezen", suggestion: "Laat de leerling eerst de as benoemen en uitrekenen hoeveel \xE9\xE9n hokje waard is; lees af met een liniaal." },
    verloop_grafiek: { name: "Verloop van de grafiek niet goed beschreven", suggestion: 'Laat de leerling de grafiek "volgen" met een vinger en zeggen: gaat het omhoog (stijgen), omlaag (dalen) of blijft het gelijk?' },
    onbekend: { name: "Niet te classificeren", suggestion: "Vraag de leerling hardop te vertellen hoe hij of zij heeft gerekend (rekengesprek)." }
  }, errorName = (code) => ERROR_CATEGORIES[code]?.name ?? code ?? "\u2013";

  // src/zip.js
  var TABLE = (() => {
    let t = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
      t[n] = c >>> 0;
    }
    return t;
  })();
  function crc32(bytes) {
    let c = 4294967295;
    for (let i = 0; i < bytes.length; i++) c = TABLE[(c ^ bytes[i]) & 255] ^ c >>> 8;
    return (c ^ 4294967295) >>> 0;
  }
  function dosTime(d) {
    let time = d.getHours() << 11 | d.getMinutes() << 5 | Math.floor(d.getSeconds() / 2), date = d.getFullYear() - 1980 << 9 | d.getMonth() + 1 << 5 | d.getDate();
    return { time, date };
  }
  function makeZip(files, when = /* @__PURE__ */ new Date()) {
    let enc2 = new TextEncoder(), { time, date } = dosTime(when), parts = [], central = [], offset = 0;
    for (let f of files) {
      let name = enc2.encode(f.name), data = f.bytes, crc = crc32(data), local = new DataView(new ArrayBuffer(30));
      local.setUint32(0, 67324752, !0), local.setUint16(4, 20, !0), local.setUint16(6, 2048, !0), local.setUint16(8, 0, !0), local.setUint16(10, time, !0), local.setUint16(12, date, !0), local.setUint32(14, crc, !0), local.setUint32(18, data.length, !0), local.setUint32(22, data.length, !0), local.setUint16(26, name.length, !0), local.setUint16(28, 0, !0), parts.push(new Uint8Array(local.buffer), name, data);
      let cd = new DataView(new ArrayBuffer(46));
      cd.setUint32(0, 33639248, !0), cd.setUint16(4, 20, !0), cd.setUint16(6, 20, !0), cd.setUint16(8, 2048, !0), cd.setUint16(10, 0, !0), cd.setUint16(12, time, !0), cd.setUint16(14, date, !0), cd.setUint32(16, crc, !0), cd.setUint32(20, data.length, !0), cd.setUint32(24, data.length, !0), cd.setUint16(28, name.length, !0), cd.setUint16(30, 0, !0), cd.setUint16(32, 0, !0), cd.setUint16(34, 0, !0), cd.setUint16(36, 0, !0), cd.setUint32(38, 0, !0), cd.setUint32(42, offset, !0), central.push(new Uint8Array(cd.buffer), name), offset += 30 + name.length + data.length;
    }
    let cdSize = central.reduce((s, p) => s + p.length, 0), end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 101010256, !0), end.setUint16(8, files.length, !0), end.setUint16(10, files.length, !0), end.setUint32(12, cdSize, !0), end.setUint32(16, offset, !0);
    let all = [...parts, ...central, new Uint8Array(end.buffer)], out = new Uint8Array(all.reduce((s, p) => s + p.length, 0)), pos = 0;
    for (let p of all)
      out.set(p, pos), pos += p.length;
    return out;
  }

  // src/pdf.js
  var DATA_FILE = "rekenscan-gegevens.json", LIB = null;
  var lib = () => LIB || globalThis.PDFLib, hex2 = (h) => lib().rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255), C = null, colors = () => C || (C = {
    text: hex2("#16161a"),
    text2: hex2("#4b4a46"),
    muted: hex2("#6f6e68"),
    line: hex2("#d9d8d2"),
    grid: hex2("#e6e5e0"),
    zebra: hex2("#f6f6f3"),
    head: hex2("#eef0f3"),
    brand: hex2("#0f2240"),
    nul: hex2("#86b6ef"),
    eind: hex2("#1c5cab"),
    series: hex2("#2a78d6"),
    white: lib().rgb(1, 1, 1),
    good: hex2("#0ca30c"),
    warn: hex2("#fab219"),
    bad: hex2("#d03b3b"),
    neutral: hex2("#bdbcb5"),
    noteBg: hex2("#fff8e6"),
    noteBorder: hex2("#f2d48a"),
    goodBg: hex2("#e8f5e8"),
    goodBorder: hex2("#b9e0b9"),
    badBg: hex2("#fbeaea"),
    badBorder: hex2("#efc0c0")
  }), EXTRA = "\u20AC\u201A\u0192\u201E\u2026\u2020\u2021\u02C6\u2030\u0160\u2039\u0152\u017D\u2018\u2019\u201C\u201D\u2022\u2013\u2014\u02DC\u2122\u0161\u203A\u0153\u017E\u0178", MAP = { "\u2212": "-", "\u2265": ">=", "\u2264": "<=", "\u2713": "v", "\u2715": "x", "\u2717": "x", "\u2192": "->", "\u2190": "<-", "\u2248": "~", "\u2260": "is niet", "\u2194": "<->", "\u202F": " ", "\xA0": " ", "\xB7": "\xB7" };
  function clean(s) {
    return [...String(s ?? "")].map((ch) => {
      if (MAP[ch]) return MAP[ch];
      let c = ch.codePointAt(0);
      return ch === `
` || c >= 32 && c < 127 || c >= 160 && c <= 255 || EXTRA.includes(ch) ? ch : "?";
    }).join("");
  }
  var fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" }) : "\u2013", fmtSec = (ms) => ms == null ? "\u2013" : `${(Math.round(ms / 100) / 10).toString().replace(".", ",")} s`, fmtMin = (ms) => ms == null ? "\u2013" : `${Math.max(1, Math.round(ms / 6e4))} min`, pctT = (v) => v == null ? "\u2013" : `${v}%`, Writer = class {
    constructor(doc, fonts, footer) {
      this.doc = doc, this.f = fonts, this.footer = footer, this.W = 595.28, this.H = 841.89, this.M = 46, this.pages = [], this.newPage();
    }
    get width() {
      return this.W - 2 * this.M;
    }
    newPage() {
      this.page = this.doc.addPage([this.W, this.H]), this.pages.push(this.page), this.y = this.H - this.M;
    }
    ensure(h) {
      this.y - h < this.M + 34 && this.newPage();
    }
    tw(s, size, font = "regular") {
      return this.f[font].widthOfTextAtSize(clean(s), size);
    }
    textAt(s, x, yTop, { size = 9.5, font = "regular", color = colors().text } = {}) {
      this.page.drawText(clean(s), { x, y: yTop - size * 0.8, size, font: this.f[font], color });
    }
    wrap(s, width, size, font = "regular") {
      let out = [];
      for (let para of clean(s).split(`
`)) {
        let line = "";
        for (let word of para.split(/\s+/).filter(Boolean)) {
          let test = line ? `${line} ${word}` : word;
          if (this.tw(test, size, font) <= width) {
            line = test;
            continue;
          }
          line && out.push(line);
          let w = word;
          for (; this.tw(w, size, font) > width && w.length > 1; ) {
            let cut = w.length - 1;
            for (; cut > 1 && this.tw(w.slice(0, cut), size, font) > width; ) cut--;
            out.push(w.slice(0, cut)), w = w.slice(cut);
          }
          line = w;
        }
        out.push(line);
      }
      return out;
    }
    para(s, { size = 9.5, font = "regular", color = colors().text, gap = 5, lh = 1.38 } = {}) {
      for (let line of this.wrap(s, this.width, size, font))
        this.ensure(size * lh), this.textAt(line, this.M, this.y, { size, font, color }), this.y -= size * lh;
      this.y -= gap;
    }
    bullets(items, { size = 9.3, color = colors().text, marker = null, indent = 14, gap = 0 } = {}) {
      items.forEach((it, n) => {
        this.wrap(it, this.width - indent, size).forEach((line, i) => {
          this.ensure(size * 1.38), i === 0 && this.textAt(marker ? marker(n) : "\u2022", this.M + 2, this.y, { size, color: marker ? colors().muted : colors().text }), this.textAt(line, this.M + indent, this.y, { size, color }), this.y -= size * 1.38;
        }), this.y -= gap;
      }), this.y -= 4;
    }
    heading(s, level = 1, need = 0) {
      let size = level === 1 ? 13.5 : 11;
      this.ensure(size * 2 + 50 + need), this.y -= level === 1 ? 12 : 5, this.textAt(s, this.M, this.y, { size, font: "bold", color: level === 1 ? colors().brand : colors().text }), this.y -= size * 1.45, level === 1 && (this.page.drawLine({ start: { x: this.M, y: this.y + 4 }, end: { x: this.W - this.M, y: this.y + 4 }, thickness: 0.8, color: colors().line }), this.y -= 6);
    }
    box(text, { bg = colors().noteBg, border = colors().noteBorder, size = 9, font = "regular", title = null } = {}) {
      let lines = this.wrap(text, this.width - 20, size, font), th = title ? size + 8 : 0, h = lines.length * size * 1.38 + 14 + th;
      this.ensure(h + 6), this.page.drawRectangle({ x: this.M, y: this.y - h, width: this.width, height: h, color: bg, borderColor: border, borderWidth: 0.8 });
      let y = this.y - 7;
      title && (this.textAt(title, this.M + 10, y, { size: size + 2, font: "bold" }), y -= th);
      for (let line of lines)
        this.textAt(line, this.M + 10, y, { size, font }), y -= size * 1.38;
      this.y -= h + 8;
    }
    kv(pairs, { cols = 2, size = 9 } = {}) {
      let colW = this.width / cols, keyW = colW * 0.45;
      for (let i = 0; i < pairs.length; i += cols) {
        let row = pairs.slice(i, i + cols), h = Math.max(...row.map(([, v]) => this.wrap(v ?? "\u2013", colW - keyW - 10, size).length)) * size * 1.35 + 4;
        this.ensure(h), row.forEach(([k, v], j) => {
          let x = this.M + j * colW;
          this.textAt(k, x, this.y, { size, color: colors().muted }), this.wrap(v == null || v === "" ? "\u2013" : String(v), colW - keyW - 10, size).forEach((line, li) => this.textAt(line, x + keyW, this.y - li * size * 1.35, { size }));
        }), this.y -= h;
      }
      this.y -= 4;
    }
    // Tabel. Een cel is tekst of { text, bold, dot }. (Strings hebben een oude methode .bold(); daarom eerst op object controleren.)
    table(cols, rows, { size = 8.4 } = {}) {
      let widths = cols.map((c) => c.w * this.width), pad = 4, opt = (v) => v && typeof v == "object" ? v : {}, txt = (v) => v && typeof v == "object" ? v.text : v, drawHeader = () => {
        let h = size * 1.3 + 8;
        this.page.drawRectangle({ x: this.M, y: this.y - h, width: this.width, height: h, color: colors().head });
        let x = this.M;
        cols.forEach((c, i) => {
          let t = clean(c.label), tw = this.tw(t, size, "bold");
          this.textAt(t, c.align === "right" ? x + widths[i] - pad - tw : x + pad, this.y - 4, { size, font: "bold", color: colors().text2 }), x += widths[i];
        }), this.y -= h;
      };
      this.ensure(size * 6), drawHeader(), rows.forEach((row, ri) => {
        let cells = row.map((v, i) => this.wrap(txt(v) === null || txt(v) === void 0 ? "\u2013" : String(txt(v)), widths[i] - pad * 2 - (opt(v).dot ? 10 : 0), size, opt(v).bold ? "bold" : "regular")), h = Math.max(...cells.map((c) => c.length)) * size * 1.3 + 6;
        this.y - h < this.M + 34 && (this.newPage(), drawHeader()), ri % 2 === 1 && this.page.drawRectangle({ x: this.M, y: this.y - h, width: this.width, height: h, color: colors().zebra });
        let x = this.M;
        cells.forEach((lines, i) => {
          let o = opt(row[i]), off = o.dot ? 10 : 0;
          o.dot && this.page.drawCircle({ x: x + pad + 3.2, y: this.y - 3 - size * 0.42, size: 3.2, color: o.dot }), lines.forEach((line, li) => {
            let tw = this.tw(line, size, o.bold ? "bold" : "regular");
            this.textAt(line, cols[i].align === "right" ? x + widths[i] - pad - tw : x + pad + off, this.y - 3 - li * size * 1.3, { size, font: o.bold ? "bold" : "regular" });
          }), x += widths[i];
        }), this.y -= h, this.page.drawLine({ start: { x: this.M, y: this.y }, end: { x: this.W - this.M, y: this.y }, thickness: 0.4, color: colors().grid });
      }), this.y -= 8;
    }
    footers(left) {
      let total = this.pages.length;
      this.pages.forEach((p, i) => {
        p.drawLine({ start: { x: this.M, y: this.M - 4 }, end: { x: this.W - this.M, y: this.M - 4 }, thickness: 0.5, color: colors().line }), p.drawText(clean(left), { x: this.M, y: this.M - 15, size: 7.5, font: this.f.regular, color: colors().muted }), p.drawText(clean(FOOTER_SOURCES), { x: this.M, y: this.M - 25, size: 6.8, font: this.f.regular, color: colors().muted });
        let t = `Pagina ${i + 1} van ${total}`;
        p.drawText(t, { x: this.W - this.M - this.f.regular.widthOfTextAtSize(t, 7.5), y: this.M - 15, size: 7.5, font: this.f.regular, color: colors().muted });
      });
    }
  };
  function chapterBars(w, labels, series, pass) {
    let plotW = w.width - 150 - 40, barH = series.length > 1 ? 6 : 9, rowH = series.length > 1 ? 18 : 15, h = labels.length * rowH + 34;
    w.ensure(h);
    let lx = w.M;
    for (let s of series)
      w.page.drawRectangle({ x: lx, y: w.y - 9, width: 9, height: 9, color: s.color }), w.textAt(s.name, lx + 13, w.y - 0.5, { size: 8, color: colors().text2 }), lx += 13 + w.tw(s.name, 8) + 16;
    w.textAt(`Lijn = grens ${pass}% (werkafspraak)`, lx, w.y - 0.5, { size: 8, color: colors().text2 }), w.y -= 16;
    let top = w.y, x0 = w.M + 150, X = (v) => x0 + Math.max(0, Math.min(100, v)) / 100 * plotW;
    for (let t of [0, 25, 50, 75, 100])
      w.page.drawLine({ start: { x: X(t), y: top }, end: { x: X(t), y: top - labels.length * rowH }, thickness: 0.5, color: colors().grid }), w.textAt(`${t}%`, X(t) - w.tw(`${t}%`, 7.5) / 2, top - labels.length * rowH - 4, { size: 7.5, color: colors().muted });
    w.page.drawLine({ start: { x: X(pass), y: top + 2 }, end: { x: X(pass), y: top - labels.length * rowH }, thickness: 1, color: colors().text2, dashArray: [3, 2] }), labels.forEach((lab, i) => {
      let yRow = top - i * rowH, l = w.wrap(lab, 140, 8)[0];
      w.textAt(l, x0 - 8 - w.tw(l, 8), yRow - 3, { size: 8 }), series.forEach((s, k) => {
        let v = s.values[i];
        if (v == null) return;
        let yb = yRow - 3 - k * (barH + 1.5) - barH;
        v > 0 && w.page.drawRectangle({ x: x0, y: yb, width: X(v) - x0, height: barH, color: s.color }), w.textAt(`${v}%`, X(v) + 3, yb + barH + 0.5, { size: 7, color: colors().text2 });
      });
    }), w.y = top - labels.length * rowH - 18;
  }
  function sourcesSection(w, keys, extra = []) {
    w.heading("Bronnen");
    let list = keys.map((k) => src(k));
    w.bullets([...extra, ...list.map((s) => `[${s.id}] ${s.text}${s.url ? ` ${s.url}` : ""}`)], { size: 7.6, gap: 1.5 });
  }
  function errorsTable(w, errors, limit = 6) {
    if (!errors.length) {
      w.para("Er zijn geen foutsoorten gevonden.", { size: 9 });
      return;
    }
    w.table(
      [{ label: "Foutsoort", w: 0.36 }, { label: "Aantal", w: 0.08, align: "right" }, { label: "Tip voor de begeleiding", w: 0.56 }],
      errors.slice(0, limit).map((e) => [errorName(e.category), e.count, ERROR_CATEGORIES[e.category]?.suggestion || ""]),
      { size: 8 }
    ), w.para("Foutsoorten beschrijven rekengedrag bij losse opgaven. Er worden geen psychologische of diagnostische conclusies uit getrokken.", { size: 8, color: colors().muted });
  }
  function answersAppendix(w, items, title = "Bijlage: alle antwoorden") {
    w.heading(title), w.table(
      [{ label: "Vraag", w: 0.44 }, { label: "Antwoord leerling", w: 0.16 }, { label: "Goed antwoord", w: 0.16 }, { label: "Tijd", w: 0.08, align: "right" }, { label: "Uitslag", w: 0.16 }],
      items.map((it) => [it.prompt, it.skipped ? "Ik weet het niet" : it.given || "\u2013", it.answer || "\u2013", fmtSec(it.timeMs), { text: it.correct ? "goed" : "fout", dot: it.correct ? colors().good : colors().bad }]),
      { size: 7.2 }
    );
  }
  function header(w, title, d, subtitle, kind = "") {
    w.page.drawRectangle({ x: 0, y: w.H - 86, width: w.W, height: 86, color: colors().brand }), w.textAt(title, w.M, w.H - 28, { size: 18, font: "bold", color: colors().white }), w.textAt(subtitle, w.M, w.H - 54, { size: 10.5, color: hex2("#d5deea") });
    let right = `${APP} \xB7 VERTROUWELIJK`;
    w.textAt(right, w.W - w.M - w.tw(right, 8.5, "bold"), w.H - 28, { size: 8.5, font: "bold", color: hex2("#fab219") });
    let made = `Gemaakt op ${fmtDate((/* @__PURE__ */ new Date()).toISOString())}`;
    w.textAt(made, w.W - w.M - w.tw(made, 8.5), w.H - 44, { size: 8.5, color: hex2("#d5deea") }), w.y = w.H - 102, w.box(`Dit rapport is geen diagnose. RekenScan Basis is een hulpmiddel voor begeleiding en signalering. De opgaven zijn zelf gemaakt op basis van de doelen van SLO en het referentiekader rekenen; ze zijn niet genormeerd. Alleen een psycholoog of orthopedagoog met een erkende registratie mag dyscalculie vaststellen. Werkafspraken van de school: een lesdeel of hoofdstuk is voldoende vanaf ${d.settings.passPct}% goed.`, { size: 8.4 }), ["voormeting", "week", "nameting"].includes(kind) && w.box("Bewaar deze PDF goed, op een veilige plek van school (niet op een USB-stick). Voor de eindbeoordeling heeft u alle 12 PDF's van deze leerling nodig: voormeting, week 1 tot en met 10 en nameting.", { size: 8.4, bg: colors().goodBg, border: colors().goodBorder, title: "Bewaren" });
  }
  var teachers = (d) => d.teacherSlots.length ? d.teacherSlots.map((s) => s === 0 ? "beheer" : `nr. ${s}`).join(", ") : "–";
  function obsSection(w, rec, nr) {
    w.heading(`${nr}. Wat zag de docent?`);
    let o = (rec.obs || []).map(obsText);
    o.length ? w.bullets(o) : w.para("Er is niets aangekruist.", { size: 9, color: colors().muted }), rec.note ? w.box(rec.note, { title: "Opmerkingen van de docent", size: 9 }) : w.para("Geen opmerkingen ingevuld.", { size: 9, color: colors().muted });
  }
  function testReport(w, d, kind) {
    let t = d[kind], s = summarizeTest(t), isNa = kind === "nameting", vm = isNa && d.voormeting ? summarizeTest(d.voormeting) : null, fb = feedbackFor(d, kind);
    w.heading("1. Samenvatting"), w.kv([["Leerlingcode", d.studentCode], ["Datum", fmtDate(t.finishedAt)], ["Aantal vragen", String(s.n)], ["Goed", `${s.correct} van ${s.n} (${s.pct}%)`], ['"Ik weet het niet"', String(s.dontKnow)], ["Werktijd", fmtMin(s.durationMs)], ["Middelste tijd per vraag", fmtSec(s.medianMs)], ["Docentcode", teachers(d)]]), isNa && (vm ? w.para(`Bij de voormeting had de leerling ${vm.correct} van de ${vm.n} goed (${vm.pct}%). Nu ${s.correct} van de ${s.n} (${s.pct}%). Verschil: ${s.pct - vm.pct >= 0 ? "+" : ""}${s.pct - vm.pct} procentpunten.`) : w.para("De vergelijking met de voormeting staat in de eindbeoordeling. Daar kiest u alle 12 PDF's van de leerling.", { size: 9 }), w.para(`De nameting is een gelijkwaardige versie van de voormeting: dezelfde soort vragen, dezelfde afname, andere getallen ${ref("voraad")}.`, { size: 8.6, color: colors().text2 })), feedbackPdfShort(w, fb), w.heading("2. Resultaten per hoofdstuk", 1, 120);
    let pass = d.settings.passPct;
    isNa && vm ? (w.table(
      [{ label: "Hoofdstuk", w: 0.42 }, { label: "Voormeting", w: 0.14, align: "right" }, { label: "Nameting", w: 0.14, align: "right" }, { label: "Verschil", w: 0.12, align: "right" }, { label: "Nameting", w: 0.18 }],
      s.chapters.map((c, i) => [`${c.nr}. ${c.title}`, `${vm.chapters[i].correct}/6 (${vm.chapters[i].pct}%)`, `${c.correct}/6 (${c.pct}%)`, `${c.pct - vm.chapters[i].pct >= 0 ? "+" : ""}${c.pct - vm.chapters[i].pct}`, { text: c.pct >= pass ? "voldoende" : "onder de grens", dot: c.pct >= pass ? colors().good : colors().bad }])
    ), chapterBars(w, s.chapters.map((c) => `${c.nr}. ${c.title}`), [{ name: "Voormeting", color: colors().nul, values: vm.chapters.map((c) => c.pct) }, { name: "Nameting", color: colors().eind, values: s.chapters.map((c) => c.pct) }], pass)) : (w.table(
      [{ label: "Hoofdstuk", w: 0.46 }, { label: "Goed", w: 0.12, align: "right" }, { label: "%", w: 0.1, align: "right" }, { label: "Middelste tijd", w: 0.14, align: "right" }, { label: "Uitslag", w: 0.18 }],
      s.chapters.map((c) => [`${c.nr}. ${c.title}`, `${c.correct} van ${c.n}`, `${c.pct}%`, fmtSec(c.medianMs), { text: c.pct >= pass ? "voldoende" : "onder de grens", dot: c.pct >= pass ? colors().good : colors().bad }])
    ), chapterBars(w, s.chapters.map((c) => `${c.nr}. ${c.title}`), [{ name: "Percentage goed", color: colors().series, values: s.chapters.map((c) => c.pct) }], pass)), w.para("Per hoofdstuk zijn er 6 vragen. E\xE9n vraag meer of minder goed is al 17 procentpunten verschil: kijk daarom vooral naar grote verschillen.", { size: 8, color: colors().muted }), w.heading("3. Automatiseren: goed en vlot?");
    let sp = s.speed;
    sp.n ? (w.para(`Bij ${sp.n} opgaven (tafels, optellen en aftrekken) telt ook de snelheid. Goed \xE9n vlot: ${sp.vlot}. Goed maar traag: ${sp.traag}. Fout: ${sp.fout}.`), w.para(`"Vlot" betekent: goed binnen ${d.settings.fluencyDefault} seconden (bij grotere sommen iets langer). Dit is een werkafspraak. Een tekort aan automatisering hoort bij de kenmerken van dyscalculie ${ref("nassau", "nds")}, maar \xE9\xE9n meting zegt weinig.`, { size: 8.4, color: colors().text2 })) : w.para("Geen automatiseringsopgaven."), w.heading("4. Niveau 1F en 2F (indicatie)"), w.para(`Opgaven op niveau 1F: ${s.byRef["1F"].correct} van ${s.byRef["1F"].n} goed (${pctT(s.byRef["1F"].pct)}). Opgaven op niveau 2F: ${s.byRef["2F"].correct} van ${s.byRef["2F"].n} goed (${pctT(s.byRef["2F"].pct)}). In het vmbo wordt rekenniveau 2F verwacht ${ref("rijksoverheid")}. De indeling van de opgaven in 1F en 2F is een inschatting van de makers en niet onderzocht.`), w.heading("5. Foutsoorten"), errorsTable(w, s.errors), obsSection(w, t, 6), feedbackPdfFull(w, fb, 7), answersAppendix(w, t.items), sourcesSection(w, ["slo", "refkader", "rijksoverheid", "kerndoelen", "erwd", "sloerwd", "voraad", "kpc", "nassau", "nds"]);
  }
  function weekReport(w, d, week) {
    let ch = CHAPTERS.find((c) => c.nr === week.chapter), s = summarizeWeek(week), pass = d.settings.passPct, fb = feedbackFor(d, "week", week.week), ways = s.parts.some((p) => p.rounds.some((r) => r.way === 3)) ? [1, 2, 3] : [1, 2];
    w.heading("1. Samenvatting"), w.kv([["Leerlingcode", d.studentCode], ["Datum", fmtDate(week.finishedAt)], ["Hoofdstuk", `${ch.nr}. ${ch.title}`], ["Lesdelen gehaald", `${week.parts.filter((p) => p.mastered).length} van ${week.parts.length}`], ["Vragen gemaakt", String(s.questions)], ["Goed", `${s.correct} (${s.pct}%)`], ["Werktijd", fmtMin(s.durationMs)], ["Middelste tijd per vraag", fmtSec(s.medianMs)]]);
    let notM = week.parts.filter((p) => !p.mastered), later = week.parts.filter((p) => p.mastered && p.masteredWay > 1), summary = [];
    !notM.length && !later.length && summary.push("Alle lesdelen gehaald met de eerste uitleg."), later.length && summary.push(`Gehaald na de uitleg met een plaatje (manier 2): ${later.map((p) => p.part).join(", ")}.`), notM.length && summary.push(`Nog niet gehaald, ook niet na twee manieren van uitleg: ${notM.map((p) => `${p.part} ${p.title}`).join(", ")}. Hier is extra aandacht nodig.`), feedbackPdfShort(w, fb), w.heading("2. Lesdelen en manieren van uitleg", 1, 80);
    let cell = (p, k) => {
      let r = p.rounds.find((x) => x.way === k);
      return r ? `${r.correct}/${r.n} (${r.pct}%)` : "–";
    }, wcol = ways.length === 3 ? 0.13 : 0.17;
    w.table(
      [{ label: "Lesdeel", w: 1 - wcol * ways.length - 0.27 }, ...ways.map((k) => ({ label: `Manier ${k}`, w: wcol, align: "right" })), { label: "Resultaat", w: 0.27 }],
      s.parts.map((p) => [`${p.id} ${p.title}`, ...ways.map((k) => cell(p, k)), { text: p.mastered ? `gehaald (manier ${p.masteredWay})` : "niet gehaald", dot: p.mastered ? p.masteredWay === 1 ? colors().good : colors().warn : colors().bad }])
    ), w.para(`Manier 1 = ${WAYS[1].name.toLowerCase()} (formeel). Manier 2 = ${WAYS[2].name.toLowerCase()}: een model zoals een getallenlijn, strook of tabel, en een voorbeeld uit het echte leven (handelingsmodel ${ref("erwd", "advieskaart")}). Een lesdeel is gehaald vanaf ${pass}% goed (werkafspraak). Na twee manieren gaat de leerling altijd door naar het volgende lesdeel.`, { size: 8.2, color: colors().text2 }), w.heading("3. Welke uitleg hielp?"), w.para(`Gehaald met manier 1: ${s.helped[1]} \xB7 met manier 2: ${s.helped[2]}${s.helped[3] ? ` \xB7 met manier 3: ${s.helped[3]}` : ""} \xB7 niet gehaald: ${s.helped.none}.`), w.heading("4. Tijd"), w.para(`De leerling werkte ${fmtMin(s.durationMs)} aan de vragen. De middelste tijd per vraag was ${fmtSec(s.medianMs)}.`), s.slowest.length && (w.para("De drie vragen waar de leerling het langst over deed:", { size: 9 }), w.bullets(s.slowest.map((it) => `"${it.prompt}" – ${fmtSec(it.timeMs)} (${it.correct ? "goed" : "fout"})`), { size: 8.6 })), s.speed.n && w.para(`Automatiseren: ${s.speed.vlot} van de ${s.speed.n} opgaven goed \xE9n vlot, ${s.speed.traag} goed maar traag, ${s.speed.fout} fout.`, { size: 9 }), w.heading("5. Foutsoorten"), errorsTable(w, s.errors), obsSection(w, week, 6), feedbackPdfFull(w, fb, 7), answersAppendix(w, week.parts.flatMap((p) => p.rounds.flatMap((r) => r.items)), "Bijlage: alle antwoorden van deze week"), sourcesSection(w, ["slo", "refkader", "erwd", "advieskaart", "inspectie", "kpc", "nassau"], [`Dit hoofdstuk: ${chapterSource(ch)}`]);
  }
  var allItems = (d) => [...d.voormeting?.items || [], ...d.weeks.flatMap((w) => w.parts.flatMap((p) => p.rounds.flatMap((r) => r.items))), ...d.nameting?.items || []];
  function finalReport(w, d) {
    let a = assess(d), pass = d.settings.passPct, tone = a.outcome === "voorleggen" ? [colors().badBg, colors().badBorder] : a.outcome === "voldoende" ? [colors().goodBg, colors().goodBorder] : [colors().noteBg, colors().noteBorder];
    w.box(a.text, { title: a.title, bg: tone[0], border: tone[1], size: 9.6 }), a.nextSteps.length && (w.heading("Volgende stappen"), w.bullets(a.nextSteps)), d.conclusion && (w.heading("Conclusie van de docent"), w.box(d.conclusion, { size: 9.4 })), w.heading("1. Overzicht per hoofdstuk", 1, 120), w.table(
      [{ label: "Hoofdstuk", w: 0.34 }, { label: "Voormeting", w: 0.12, align: "right" }, { label: "Lesdelen niet gehaald", w: 0.18 }, { label: "Nameting", w: 0.12, align: "right" }, { label: "Uitkomst", w: 0.24 }],
      a.chapters.map((c) => [`${c.nr}. ${c.title}`, pctT(c.vm), c.notMastered.length ? c.notMastered.join(", ") : "geen", pctT(c.nm), { text: STATUS[c.status].label, dot: colors()[STATUS[c.status].tone] }])
    ), w.bullets(Object.entries(STATUS).filter(([k]) => k !== "onbekend").map(([, v]) => `${v.label}: ${v.text}`), { size: 8.2, color: colors().text2 }), a.vm && a.nm && chapterBars(w, a.chapters.map((c) => `${c.nr}. ${c.title}`), [{ name: "Voormeting", color: colors().nul, values: a.chapters.map((c) => c.vm) }, { name: "Nameting", color: colors().eind, values: a.chapters.map((c) => c.nm) }], pass), a.reasons.length && (w.heading("2. Waarom dit advies?"), w.bullets(a.reasons)), w.heading("Foutsoorten in alle onderdelen", 2, 80), errorsTable(w, countErrors(allItems(d)), 6), w.heading("3. Wat zag de docent?", 1, 60), a.obs.counts.length ? w.table([{ label: "Observatie", w: 0.46 }, { label: "Hoe vaak", w: 0.14, align: "right" }, { label: "Wanneer", w: 0.4 }], a.obs.counts.map((o) => [o.text, `${o.n} van ${a.obs.total}`, o.where.join(", ")]), { size: 8 }) : w.para("Er zijn geen observaties aangekruist.", { size: 9, color: colors().muted }), a.obs.notes.length && w.bullets(a.obs.notes.map((n) => `${n.part}: ${n.note}`), { size: 8.6 }), w.heading("4. Wat kan RekenScan Basis wel en niet beoordelen?", 1, 90), w.para(`Een diagnosticus kijkt naar drie criteria ${ref("ddg", "vanluit")}. RekenScan Basis levert alleen informatie voor \xE9\xE9n daarvan echt aan:`), w.table([{ label: "Criterium", w: 0.22 }, { label: "Wat betekent het?", w: 0.4 }, { label: "RekenScan Basis", w: 0.38 }], [
      [{ text: "Ernst", bold: !0 }, `Zeer zwak vergeleken met leeftijdsgenoten op genormeerde toetsen ${ref("rug")}.`, "Niet: de opgaven zijn niet genormeerd. Gebruik uitslagen van genormeerde toetsen."],
      [{ text: "Achterstand", bold: !0 }, `Duidelijk achter op wat verwacht wordt; in het vmbo is dat niveau 2F ${ref("rijksoverheid")}.`, "Alleen een indicatie: resultaten op opgaven van niveau 1F en 2F."],
      [{ text: "Didactische resistentie", bold: !0 }, `De problemen blijven, ook na gerichte hulp ${ref("erwd", "rug")}.`, "Ja: tien weken begeleiding, elk lesdeel tot twee manieren van uitleg, voor- en nameting en de observaties van de docent."]
    ]), w.heading("5. Let op"), w.bullets(a.cautions, { size: 8.8 }), w.heading("6. Werkafspraken van de school"), w.kv([["Grens voldoende", `${pass}% goed`], ['Advies "orthopedagoog"', `vanaf ${d.settings.minChaptersReferral} hoofdstukken hardnekkig`], ["Vlot (automatiseren)", `goed binnen ${d.settings.fluencyDefault} seconden`], ["Manieren van uitleg", "maximaal 2 per lesdeel"]]), w.heading("7. Volledigheid");
    let steps = [["Voormeting", d.voormeting?.finishedAt], ...Array.from({ length: 10 }, (_, i) => [`Week ${i + 1} (${CHAPTERS[i].title})`, d.weeks.find((x) => x.week === i + 1)?.finishedAt]), ["Nameting", d.nameting?.finishedAt]];
    w.table([{ label: "Onderdeel", w: 0.6 }, { label: "Datum", w: 0.4 }], steps.map(([k, v]) => [k, v ? fmtDate(v) : { text: "ontbreekt", dot: colors().bad }]), { size: 8 }), w.heading("8. Waarop is dit advies gebaseerd?", 1, 60), w.bullets(a.basis.map((b) => `${b.text} ${ref(...b.sources)}`), { marker: (i) => `${i + 1}.`, indent: 16, size: 9 }), sourcesSection(w, SOURCES.map((s) => s.key));
  }
  function progressReport(w, d) {
    let cur = d.current, what = cur.type === "week" ? `week ${cur.week} (${CHAPTERS.find((c) => c.nr === cur.chapter)?.title})` : cur.type;
    w.box(`De leerling is bezig met ${what}. Kies deze PDF op de startpagina bij "Verder na een pauze" om verder te gaan waar de leerling was gebleven.`, { title: "Tussenstand", size: 9.5 }), w.kv([["Leerlingcode", d.studentCode], ["Opgeslagen op", fmtDate((/* @__PURE__ */ new Date()).toISOString())], ["Voormeting", d.voormeting ? "klaar" : "nog niet"], ["Weken klaar", String(d.weeks.length)], ["Nameting", d.nameting ? "klaar" : "nog niet"]]), cur.type === "week" ? w.para(`In deze week: ${cur.parts.length} lesdeel/lesdelen afgerond. De leerling is bij lesdeel ${cur.partIndex + 1} van 4.`) : w.para(`De leerling heeft ${cur.index} van de ${cur.ids.length} vragen gemaakt.`), sourcesSection(w, ["slo", "erwd"]);
  }
  var TITLES = { voormeting: "Voormeting", nameting: "Nameting", eind: "Eindbeoordeling", tussenstand: "Tussenstand" };
  async function buildPdf(d, kind, { week = null } = {}) {
    let { PDFDocument, StandardFonts } = lib(), doc = await PDFDocument.create(), fonts = { regular: await doc.embedFont(StandardFonts.Helvetica), bold: await doc.embedFont(StandardFonts.HelveticaBold) }, wk = kind === "week" ? d.weeks.find((x) => x.week === week) : null, ch = wk ? CHAPTERS.find((c) => c.nr === wk.chapter) : null, title = kind === "week" ? `Week ${week}: ${ch.title}` : TITLES[kind];
    doc.setTitle(clean(`${APP} \u2013 ${title} \u2013 ${d.studentCode}`)), doc.setSubject("Rekenontwikkeling (vertrouwelijk). Geen diagnose."), doc.setKeywords([APP, kind, d.id]), doc.setCreator(`${APP} ${APP_VERSION}`), doc.setProducer(`${APP} (pdf-lib)`), doc.setLanguage("nl-NL");
    let w = new Writer(doc, fonts);
    return header(w, title, d, `Leerling ${d.studentCode} \xB7 docentcode ${teachers(d)}`, kind), kind === "voormeting" || kind === "nameting" ? testReport(w, d, kind) : kind === "week" ? weekReport(w, d, wk) : kind === "eind" ? finalReport(w, d) : progressReport(w, d), w.footers(`${APP} \xB7 Leerling ${d.studentCode} \xB7 ${title} \xB7 Vertrouwelijk`), await doc.attach(new TextEncoder().encode(JSON.stringify(d)), DATA_FILE, { mimeType: "application/json", description: `Gegevens van ${APP}: nodig om met deze leerling verder te gaan.`, creationDate: /* @__PURE__ */ new Date(), modificationDate: /* @__PURE__ */ new Date() }), doc.save();
  }
  async function readPdfData(bytes) {
    let { PDFDocument, PDFName, PDFDict, PDFArray, decodePDFRawStream } = lib(), doc;
    try {
      doc = await PDFDocument.load(bytes, { updateMetadata: !1 });
    } catch {
      return null;
    }
    let names = doc.catalog.lookup(PDFName.of("Names"));
    if (!(names instanceof PDFDict)) return null;
    let ef = names.lookup(PDFName.of("EmbeddedFiles"));
    if (!(ef instanceof PDFDict)) return null;
    let arr = ef.lookup(PDFName.of("Names"));
    if (!(arr instanceof PDFArray)) return null;
    for (let i = 0; i + 1 < arr.size(); i += 2) {
      let nm = arr.lookup(i);
      if (!(nm?.decodeText ? nm.decodeText() : String(nm)).includes(DATA_FILE)) continue;
      let stream = arr.lookup(i + 1, PDFDict).lookup(PDFName.of("EF"), PDFDict).lookup(PDFName.of("F"));
      try {
        let d = JSON.parse(new TextDecoder().decode(decodePDFRawStream(stream).decode()));
        return isDossier(d) ? d : null;
      } catch {
        return null;
      }
    }
    return null;
  }
  async function buildAllZip(d) {
    let files = [], add = async (kind, week = null) => files.push({ name: fileName(d, kind, week), bytes: await buildPdf(d, kind, { week }) });
    d.voormeting && await add("voormeting");
    for (let wk of [...d.weeks].sort((x, y) => x.week - y.week)) await add("week", wk.week);
    return d.nameting && await add("nameting"), d.voormeting && d.weeks.length >= 10 && d.nameting && await add("eind"), { files, zip: makeZip(files) };
  }

  // src/app.js
  var main = document.getElementById("main"), S = { session: null, content: null, idx: null, dossier: null, view: "home", data: {}, item: null, shownAt: 0, order: [], nlValue: null, feedback: null, unsaved: !1, busy: !1, pending: null, newCode: null }, SESSION_KEY = "rsb-sessie", WORK_KEY = "rsb-werk";
  function saveSession() {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ role: S.session.role, slot: S.session.slot, key: b64(S.session.contentKey), codes: S.session.codes || null }));
    } catch {
    }
  }
  function saveWork() {
    try {
      S.dossier ? sessionStorage.setItem(WORK_KEY, JSON.stringify({ dossier: S.dossier, unsaved: S.unsaved, view: S.view, data: S.data, pending: S.pending })) : sessionStorage.removeItem(WORK_KEY);
    } catch {
    }
  }
  function clearAll() {
    try {
      sessionStorage.removeItem(SESSION_KEY), sessionStorage.removeItem(WORK_KEY);
    } catch {
    }
  }
  window.addEventListener("beforeunload", (e) => {
    (S.unsaved || S.dossier?.current) && (e.preventDefault(), e.returnValue = "");
  });
  var fmtDate2 = (iso) => iso ? new Date(iso).toLocaleDateString("nl-NL", { day: "numeric", month: "long", year: "numeric" }) : "\u2013", fmtSec2 = (ms) => ms == null ? "\u2013" : `${(Math.round(ms / 100) / 10).toString().replace(".", ",")} s`, fmtMin2 = (ms) => ms == null ? "\u2013" : `${Math.max(1, Math.round(ms / 6e4))} min`, chapter = (nr) => CHAPTERS.find((c) => c.nr === nr), sourcesFooter = (text) => `<footer class="page-sources"><strong>Bronnen:</strong> ${esc(text)} <a href="#" data-action="go" data-view="bronnen">Alle bronnen</a></footer>`, notice = (text, tone = "info") => `<div class="notice notice-${tone}" role="status">${text}</div>`;
  function ask(html, { ok = "Ja", cancel = "Nee" } = {}) {
    return new Promise((resolve) => {
      let dlg = document.createElement("dialog");
      dlg.className = "dialog", dlg.setAttribute("aria-labelledby", "dialog-text"), dlg.innerHTML = `<p id="dialog-text">${html}</p><div class="btn-row">${cancel ? `<button type="button" class="btn btn-secondary" data-answer="nee">${esc(cancel)}</button>` : ""}<button type="button" class="btn btn-primary" data-answer="ja">${esc(ok)}</button></div>`;
      let open = !0, done = (value) => {
        if (open) {
          open = !1;
          try {
            dlg.close();
          } catch {
          }
          dlg.remove(), resolve(value);
        }
      };
      dlg.addEventListener("click", (e) => {
        let b = e.target.closest("[data-answer]");
        b && done(b.dataset.answer === "ja");
      }), dlg.addEventListener("cancel", (e) => {
        e.preventDefault(), done(!1);
      }), document.body.appendChild(dlg), typeof dlg.showModal == "function" ? dlg.showModal() : dlg.setAttribute("open", ""), dlg.querySelector("[data-answer]").focus();
    });
  }
  var tell = (html) => ask(html, { ok: "OK", cancel: null }), inFrame = (() => {
    try {
      return window.self !== window.top;
    } catch {
      return !0;
    }
  })(), NO_DOWNLOAD = "Downloaden lukt hier niet. Open RekenScan Basis via de website van de school of vanaf de eigen computer (zie de handleiding).";
  async function download(bytes, name, type = "application/pdf") {
    let blob = new Blob([bytes], { type }), claude = window.claude;
    if (claude && typeof claude.use == "function") {
      let saver = null;
      try {
        saver = await claude.use("downloads");
      } catch {
        saver = null;
      }
      if (!saver)
        return await tell(NO_DOWNLOAD), !1;
      try {
        return await saver.save({ filename: name, data: blob }), !0;
      } catch (err) {
        let code = err && err.code;
        return code === "declined" ? await tell("Het bestand is <strong>niet</strong> opgeslagen. Klik nog een keer op de knop om het toch op te slaan.") : code === "rate_limited" ? await tell("Er staat al een vraag om op te slaan open. Wacht even en probeer het dan opnieuw.") : await tell(NO_DOWNLOAD), !1;
      }
    }
    let url = URL.createObjectURL(blob), a = document.createElement("a");
    return a.href = url, a.download = name, a.rel = "noopener", document.body.appendChild(a), a.click(), a.remove(), setTimeout(() => URL.revokeObjectURL(url), 3e4), !0;
  }
  function go(view, data = {}) {
    S.view = view, S.data = data, ["week-q"].includes(view) || (S.feedback = null), render(), window.scrollTo(0, 0);
    let h = main.querySelector("h1, h2");
    h && (h.setAttribute("tabindex", "-1"), h.focus({ preventScroll: !0 }));
  }
  async function busy(label, fn) {
    if (S.busy) return;
    S.busy = !0;
    let el = document.getElementById("busy");
    el.textContent = label, el.hidden = !1;
    try {
      return await fn();
    } finally {
      S.busy = !1, el.hidden = !0;
    }
  }
  /* Startpagina 2.2: pictogrammen en tekeningen (SVG). Alleen opmaak, geen functies. */
  var RS_ICON = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 11.2 12 4l8.5 7.2"/><path d="M6 9.6V20h4.5v-5.6h3V20H18V9.6"/></svg>',
    cal: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2"/></svg>',
    bars: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="4" y="12" width="4" height="8" rx="1"/><rect x="10" y="7.5" width="4" height="12.5" rx="1"/><rect x="16" y="3.5" width="4" height="16.5" rx="1"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.8v14.4a1 1 0 0 0 1.5.86l11.5-7.2a1 1 0 0 0 0-1.72L8.5 3.94A1 1 0 0 0 7 4.8z"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9.5"/><path d="M9.3 9.2a2.8 2.8 0 0 1 5.4 1c0 1.9-2.7 2.4-2.7 4"/><circle cx="12" cy="17.6" r=".7" fill="currentColor"/></svg>',
    logout: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4H6.5A2.5 2.5 0 0 0 4 6.5v11A2.5 2.5 0 0 0 6.5 20H14"/><path d="M10 12h10M16.5 8l4 4-4 4"/></svg>',
    info: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#c98a00"/><rect x="10.8" y="10" width="2.4" height="8" rx="1.2" fill="#fff"/><circle cx="12" cy="6.8" r="1.5" fill="#fff"/></svg>'
  };
  var RS_ART = {
    hero: '<svg viewBox="0 0 320 170" aria-hidden="true"><ellipse cx="185" cy="161" rx="132" ry="7" fill="#c3d6ee" opacity=".75"/><path d="M86 112C76 92 58 84 40 87c7 17 24 26 46 25z" fill="#4fae44"/><path d="M86 112c10-21 28-31 47-29-7 18-25 29-47 29z" fill="#3f9d3a"/><path d="M86 112C82 87 69 67 52 59c-2 21 11 42 34 53z" fill="#5fc24d"/><path d="M86 112c4-26 17-46 34-54 2 21-11 42-34 54z" fill="#4fae44"/><path d="M86 112c-3-30 4-57 17-75 8 23 4 51-17 75z" fill="#2f8a30"/><path d="M64 112h44l-6 48H70z" fill="#f6f9fc" stroke="#c4d1e2" stroke-width="2" stroke-linejoin="round"/><rect x="60" y="104" width="52" height="11" rx="4" fill="#fff" stroke="#c4d1e2" stroke-width="2"/><rect x="110" y="138" width="152" height="22" rx="3" fill="#2f9e5b"/><rect x="110" y="138" width="9" height="22" rx="2" fill="#23804a"/><rect x="247" y="141" width="12" height="16" rx="1.5" fill="#f4f7fb"/><rect x="118" y="118" width="138" height="20" rx="3" fill="#2f6fd6"/><rect x="118" y="118" width="9" height="20" rx="2" fill="#2559b0"/><rect x="241" y="121" width="12" height="14" rx="1.5" fill="#f4f7fb"/><rect x="126" y="102" width="122" height="16" rx="3" fill="#f2b31b"/><rect x="126" y="102" width="9" height="16" rx="2" fill="#d99a0b"/><rect x="233" y="105" width="12" height="10" rx="1.5" fill="#fffaf0"/><rect x="160" y="36" width="58" height="66" rx="8" fill="#e8eef6" stroke="#9db1ca" stroke-width="2"/><rect x="168" y="44" width="42" height="14" rx="3" fill="#cfe9d6" stroke="#9db1ca" stroke-width="1.5"/><g fill="#fff" stroke="#b5c5d9" stroke-width="1.2"><rect x="168" y="64" width="9" height="8" rx="2"/><rect x="179" y="64" width="9" height="8" rx="2"/><rect x="190" y="64" width="9" height="8" rx="2"/><rect x="168" y="75" width="9" height="8" rx="2"/><rect x="179" y="75" width="9" height="8" rx="2"/><rect x="190" y="75" width="9" height="8" rx="2"/><rect x="168" y="86" width="9" height="8" rx="2"/><rect x="179" y="86" width="9" height="8" rx="2"/><rect x="190" y="86" width="9" height="8" rx="2"/></g><rect x="201" y="64" width="9" height="19" rx="2" fill="#2f6fd6"/><rect x="201" y="86" width="9" height="8" rx="2" fill="#f08a24"/><rect x="272" y="74" width="7" height="44" rx="1" fill="#f5b915"/><path d="M272 74l3.5-10 3.5 10z" fill="#f3d9a8"/><path d="M274.4 67.3l1.1-3.3 1.1 3.3z" fill="#4a4a4a"/><rect x="282" y="64" width="7" height="54" rx="1" fill="#2f7de1"/><path d="M282 64l3.5-10 3.5 10z" fill="#f3d9a8"/><path d="M284.4 57.3l1.1-3.3 1.1 3.3z" fill="#2a4a7a"/><rect x="292" y="80" width="7" height="38" rx="1" fill="#e0533d"/><path d="M292 80l3.5-10 3.5 10z" fill="#f3d9a8"/><path d="M294.4 73.3l1.1-3.3 1.1 3.3z" fill="#7a2a20"/><rect x="268" y="108" width="36" height="52" rx="5" fill="#fff" stroke="#c4d1e2" stroke-width="2"/><rect x="269" y="115" width="34" height="5" fill="#e3ecf7"/></svg>',
    newStudent: '<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M95 14l5-8M101 24l9-3M88 9l1-8" stroke="#16467f" stroke-width="3" stroke-linecap="round"/><rect x="16" y="20" width="74" height="50" rx="6" fill="#16467f"/><rect x="21" y="25" width="64" height="40" rx="3" fill="#e7f1fd"/><circle cx="53" cy="39" r="7.5" fill="#2f7de1"/><path d="M39 60c2-8 8-12 14-12s12 4 14 12z" fill="#2f7de1"/><path d="M6 72h94l-7 8H13z" fill="#a9bdd6"/><rect x="44" y="72" width="18" height="3" rx="1.5" fill="#8aa3c2"/><circle cx="94" cy="68" r="15" fill="#35ad19" stroke="#fff" stroke-width="3"/><path d="M94 61v14M87 68h14" stroke="#fff" stroke-width="3.5" stroke-linecap="round"/></svg>',
    pretest: '<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="18" y="12" width="58" height="80" rx="7" fill="#16467f"/><rect x="23" y="18" width="48" height="69" rx="3" fill="#fff"/><rect x="35" y="6" width="24" height="13" rx="4" fill="#5b8fd4" stroke="#16467f" stroke-width="2.5"/><g fill="none" stroke="#35ad19" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M29 33l3.5 3.5 6-7"/><path d="M29 49l3.5 3.5 6-7"/><path d="M29 65l3.5 3.5 6-7"/></g><g fill="#c9d6e6"><rect x="43" y="31" width="22" height="4.5" rx="2.2"/><rect x="43" y="47" width="22" height="4.5" rx="2.2"/><rect x="43" y="63" width="16" height="4.5" rx="2.2"/></g><rect x="82" y="44" width="10" height="7" rx="2" fill="#16467f"/><path d="M104 50l5-5" stroke="#16467f" stroke-width="4" stroke-linecap="round"/><circle cx="87" cy="72" r="19" fill="#fff" stroke="#16467f" stroke-width="4"/><path d="M87 72V60M87 72l8 5" stroke="#2f7de1" stroke-width="3.5" stroke-linecap="round"/><circle cx="87" cy="72" r="2.5" fill="#16467f"/></svg>',
    practice: '<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M6 82c18-6 36-5 54 5 18-10 36-11 54-5v8c-18-6-36-5-54 5-18-10-36-11-54-5z" fill="#0f8b80"/><path d="M10 22c17-7 34-6 50 5v58c-16-10-33-11-50-5z" fill="#fff" stroke="#16467f" stroke-width="3.5" stroke-linejoin="round"/><path d="M110 22c-17-7-34-6-50 5v58c16-10 33-11 50-5z" fill="#fff" stroke="#16467f" stroke-width="3.5" stroke-linejoin="round"/><g stroke-width="4" stroke-linecap="round" fill="none"><path d="M33 37v14M26 44h14" stroke="#2f7de1"/><path d="M26 66h14" stroke="#35ad19"/><path d="M80 38l10 10M90 38L80 48" stroke="#f08a24"/><path d="M78 66h14" stroke="#16467f"/></g><circle cx="85" cy="59.5" r="2.4" fill="#16467f"/><circle cx="85" cy="72.5" r="2.4" fill="#16467f"/></svg>',
    posttest: '<svg viewBox="0 0 120 100" aria-hidden="true"><rect x="14" y="18" width="78" height="52" rx="6" fill="#16467f"/><rect x="19" y="23" width="68" height="42" rx="3" fill="#fff"/><g fill="none" stroke="#35ad19" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M25 31l3 3 5-6"/><path d="M25 43l3 3 5-6"/><path d="M25 55l3 3 5-6"/></g><g fill="#c9d6e6"><rect x="38" y="29.5" width="38" height="4" rx="2"/><rect x="38" y="41.5" width="38" height="4" rx="2"/><rect x="38" y="53.5" width="26" height="4" rx="2"/></g><path d="M4 72h98l-7 8H11z" fill="#a9bdd6"/><rect x="44" y="72" width="18" height="3" rx="1.5" fill="#8aa3c2"/><circle cx="96" cy="70" r="15" fill="#35ad19" stroke="#fff" stroke-width="3"/><path d="M89 70l5 5 9-10" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    evaluation: '<svg viewBox="0 0 120 100" aria-hidden="true"><path d="M22 6h46l16 16v68a4 4 0 0 1-4 4H22a4 4 0 0 1-4-4V10a4 4 0 0 1 4-4z" fill="#fff" stroke="#16467f" stroke-width="3.5" stroke-linejoin="round"/><path d="M68 6v16h16" fill="#dbe9fb" stroke="#16467f" stroke-width="3.5" stroke-linejoin="round"/><g fill="#c9d6e6"><rect x="27" y="17" width="30" height="4" rx="2"/><rect x="27" y="26" width="22" height="4" rx="2"/></g><rect x="29" y="60" width="8" height="16" rx="1.5" fill="#35ad19"/><rect x="41" y="50" width="8" height="26" rx="1.5" fill="#35ad19"/><rect x="53" y="40" width="8" height="36" rx="1.5" fill="#2f7de1"/><path d="M26 78h44" stroke="#16467f" stroke-width="2.5" stroke-linecap="round"/><path d="M85 78l-6 18 8-4 5 6 4-16z" fill="#2f7de1"/><path d="M101 78l6 18-8-4-5 6-4-16z" fill="#e0533d"/><circle cx="93" cy="69" r="14" fill="#f5b915" stroke="#c98a00" stroke-width="3"/><path d="M93 61.5L94.9 66.3 100.1 66.7 96.1 70 97.4 75.1 93 72.3 88.6 75.1 89.9 70 85.9 66.7 91.1 66.3z" fill="#fff"/></svg>'
  };
  function renderHeader() {
    let right = document.getElementById("header-right"), help = `<a href="../#dyscalculie" class="rs-help rs-menu">${RS_ICON.home}<span>Hoofdmenu</span></a><a href="#" class="rs-help" data-action="go" data-view="bronnen">${RS_ICON.help}<span>Hulp &amp; bronnen</span></a>`;
    if (!S.session) {
      right.innerHTML = help;
      return;
    }
    right.innerHTML = `${help}<button class="btn btn-ghost btn-sm rs-logout" data-action="logout"><span>Uitloggen</span>${RS_ICON.logout}</button>`;
  }
  var VIEWS = {
    home() {
      return `<section class="hero"><h1>RekenScan Basis</h1>
      <p class="lead">Tien weken rekenen oefenen, met een voormeting en een nameting. Voor leerlingen in het vmbo die al lang moeite hebben met rekenen.</p></section>
      <div class="grid2">
        <section class="card"><h2>Inloggen voor docenten</h2>
          <form data-form="login" class="form" autocomplete="off">
            <label for="code">Docentcode</label>
            <input id="code" name="code" placeholder="XXXX-XXXX" required spellcheck="false" autocapitalize="characters">
            <button class="btn btn-primary" type="submit">Inloggen</button>
            <p class="form-error" id="login-error" aria-live="polite"></p>
          </form>
          <p class="small muted">Geen code? Vraag die aan de beheerder van RekenScan op uw school.</p></section>
        <section class="card"><h2>Hoe werkt het?</h2>
          <ol class="steps"><li><strong>Nieuwe leerling:</strong> de laptop maakt een leerlingcode.</li><li><strong>Voormeting:</strong> 60 vragen, ongeveer 50 minuten.</li><li><strong>Tien weken:</strong> elke week \xE9\xE9n hoofdstuk in 4 lesdelen. Elk lesdeel: uitleg en 10 vragen. Minder dan ${DEFAULT_SETTINGS.passPct}% goed? Dan nog \xE9\xE9n keer uitleg, nu met een plaatje. Daarna gaat de leerling door.</li><li><strong>Nameting:</strong> 60 vragen, gelijkwaardig aan de voormeting.</li><li><strong>Eindbeoordeling:</strong> u kiest de 12 PDF's, het programma geeft een advies.</li></ol>
          <p>Na elk onderdeel schrijft de docent op wat hij of zij zag, en downloadt een PDF. <strong>De website bewaart niets over leerlingen.</strong></p>
          <p><a href="#" data-action="go" data-view="bronnen">Waarop is RekenScan Basis gebaseerd?</a></p></section>
      </div>
      ${notice("RekenScan Basis stelt <strong>geen diagnose</strong>. Het geeft een advies aan de school. Alleen een psycholoog of orthopedagoog met een erkende registratie mag dyscalculie vaststellen.", "neutral")}`;
    },
    bronnen() {
      let rows = CHAPTERS.map((c) => `<tr><th scope="row">${c.nr}. ${esc(c.title)}</th><td>${c.parts.map((p) => `${esc(p.id)} ${esc(p.title)}`).join("<br>")}</td><td>${esc(c.slo)}<br><span class="muted small">Domein: ${esc(c.domain)}</span></td></tr>`).join(""), b = (...keys) => keys.map((k) => `<a href="#bron-${src(k).id}">[${src(k).id}]</a>`).join(" ");
      return `<h1>Hulp &amp; bronnen</h1>
      <section class="card"><h2>Waarvoor is RekenScan Basis?</h2>
        <p>RekenScan Basis helpt bij \xE9\xE9n vraag: <strong>gaat deze leerling vooruit als hij of zij tien weken gerichte uitleg en oefening krijgt?</strong> Blijft vooruitgang uit, ondanks goede hulp, dan zijn de problemen hardnekkig. Het verschil tussen ernstige rekenproblemen en dyscalculie zit vooral in die hardnekkigheid ${b("erwd", "lentiz", "rug")}.</p>
        <p>Het programma geeft aan het eind een <strong>advies</strong>: de leerling heeft genoeg geleerd, of doorgaan met begeleiding (waarschijnlijk een rekenachterstand), of de leerling bespreken met de orthopedagoog (signalen van hardnekkige problemen). De orthopedagoog beoordeelt. Alleen een psycholoog of orthopedagoog met een erkende registratie mag dyscalculie vaststellen ${b("hooghuis")}.</p></section>
      <section class="card"><h2>Zo werkt u ermee</h2>
        <ol class="steps"><li><strong>Nieuwe leerling:</strong> de laptop maakt een leerlingcode, zoals LL-48213-KM. Schrijf de code met de naam op een lijst die u veilig bewaart. De 2 letters aan het eind zijn een controle: alleen codes die RekenScan maakt, werken. Een zelfbedachte code of een tikfout wordt geweigerd, ook op een andere laptop. De website bewaart geen lijst met codes.</li>
        <li><strong>Voormeting, week 1 tot en met 10, nameting:</strong> elk onderdeel start u apart. U vult steeds de leerlingcode in (en bij de weken: welke week).</li>
        <li><strong>Na elk onderdeel</strong> geeft de leerling de laptop terug. U kruist aan wat u zag, schrijft eventueel een opmerking en downloadt de PDF. Bewaar alle PDF's goed.</li>
        <li><strong>Eindbeoordeling:</strong> u vult de leerlingcode in en kiest de 12 PDF's (voormeting, week 1 tot en met 10, nameting). Het programma voegt ze samen en geeft een advies. U kunt er uw eigen conclusie bij schrijven.</li></ol></section>
      <section class="card"><h2>De drie criteria</h2>
        <p>Een diagnosticus kijkt naar drie criteria: <strong>ernst</strong>, <strong>achterstand</strong> en <strong>didactische resistentie</strong> ${b("ddg", "vanluit")}.</p>
        <ul><li><strong>Ernst</strong> wordt vastgesteld met genormeerde toetsen ${b("rug")}. Dat doet RekenScan Basis niet.</li>
        <li><strong>Achterstand:</strong> RekenScan Basis geeft alleen een indicatie (opgaven op niveau 1F en 2F; in het vmbo wordt 2F verwacht ${b("rijksoverheid")}).</li>
        <li><strong>Didactische resistentie:</strong> hier gaat RekenScan Basis over. Tien weken begeleiding, elk lesdeel tot twee manieren van uitleg, met een voormeting, een nameting en de observaties van de docent. Het Protocol ERWD noemt ongeveer een half jaar aangepaste hulp voordat je over hardnekkigheid spreekt ${b("erwd")}; deze tien weken zijn een eerste periode.</li></ul></section>
      <section class="card"><h2>De tien hoofdstukken</h2>
        <p>Elke week is \xE9\xE9n hoofdstuk. De hoofdstukken en lesdoelen volgen de doelenlijsten van SLO voor vmbo-bb/kb ${b("slo")}, de domeinen van het referentiekader rekenen ${b("refkader")} en de kerndoelen rekenen en wiskunde van 2026: in het vo worden de rekenvaardigheden uit de basisschool onderhouden ${b("kerndoelen")}.</p>
        <div class="table-wrap"><table class="table"><thead><tr><th scope="col">Hoofdstuk</th><th scope="col">Lesdelen</th><th scope="col">Bron</th></tr></thead><tbody>${rows}</tbody></table></div>
        <p class="small muted">Meetkunde (SLO-doelenlijst 10: kaarten, aanzichten, symmetrie) zit niet in deze tien weken.</p></section>
      <section class="card"><h2>Hoe groot zijn de getallen?</h2>
        <p>Het programma is voor de middelbare school. Het referentiekader noemt niveau 1F als basis en 2F als doel voor het vmbo ${b("refkader", "rijksoverheid")}. De getallen volgen de SLO-doelen voor vmbo-bb/kb ${b("slo")}:</p>
        <ul><li><strong>Getalbegrip:</strong> getallen tot 1000 \xE9n grote getallen tot 100 000 (plaatswaarde met een 0, vergelijken en ordenen); kommagetallen tot op duizendsten.</li>
        <li><strong>Automatiseren:</strong> optellen en aftrekken tot 20 en tot 100, de tafels tot en met 10 en delen met de tafels. Deze sommen zijn bewust klein: daar zie je of rekenfeiten vlot en zonder tellen gaan ${b("nassau", "nds")}.</li>
        <li><strong>Handig rekenen:</strong> optellen en aftrekken tot 1000, 1 cijfer \xD7 2 of 3 cijfers (zoals 4 \xD7 125), delen met nullen (6400 : 8).</li>
        <li><strong>Breuken, procenten en verhoudingen:</strong> veelvoorkomende breuken, 10%, 25%, 50% en daarvan afgeleid, en verhoudingen met “mooie” getallen.</li>
        <li><strong>Geld, tijd en meten:</strong> bedragen tot een paar honderd euro, tijdsduur en het metriek stelsel.</li></ul>
        <p>Voor leerlingen met ernstige rekenproblemen geldt: weinig getallen per opgave, ronde getallen en geen overbodige gegevens ${b("sloerwd")}. De voorbeelden bij manier 2 hebben daarom eenvoudiger getallen.</p></section>
      <section class="card"><h2>Twee manieren van uitleg</h2>
        <p>De uitleg volgt het handelingsmodel uit het Protocol ERWD ${b("erwd")}. Lukt het niet met de eerste uitleg (minder dan ${DEFAULT_SETTINGS.passPct}% goed), dan komt er \xE9\xE9n keer een uitleg op een lager niveau. Daarna gaat de leerling door.</p>
        <ol><li><strong>${esc(WAYS[1].name)}</strong> – ${esc(WAYS[1].level)}.</li><li><strong>${esc(WAYS[2].name)}</strong> – ${esc(WAYS[2].level)}. Visueel maken is een krachtig hulpmiddel ${b("advieskaart", "inspectie")}.</li></ol>
        <p>Bij manier 2 krijgt de docent een tip om het samen met echt materiaal te doen (informeel handelen).</p></section>
      <section class="card"><h2>Voormeting en nameting</h2>
        <p>De nameting is gelijkwaardig aan de voormeting: dezelfde soort vragen (6 per hoofdstuk), dezelfde instructie en geen hulp, maar andere getallen. Zo meten beide hetzelfde en kunt u ze vergelijken ${b("voraad")}. Doe de nameting na week 10, op dezelfde manier als de voormeting.</p></section>
      <section class="card"><h2>Wat ziet de docent?</h2>
        <p>Na elk onderdeel kruist de docent aan wat hij of zij zag, zoals tellen op de vingers, erg langzaam werken of de aanpak vergeten. Observatie en een kort rekengesprek horen bij het signaleren ${b("kpc", "erwd")}. Deze lijst is een hulp bij het kijken, geen test.</p></section>
      <section class="card"><h2>Werkafspraken</h2>
        <p>De bronnen geven geen vaste getallen. Daarom gebruikt RekenScan Basis deze werkafspraken van de school. Ze staan ook in elk rapport.</p>
        <ul><li>Een lesdeel of hoofdstuk is voldoende vanaf <strong>${DEFAULT_SETTINGS.passPct}%</strong> goed.</li>
        <li>Advies "bespreek met de orthopedagoog": vanaf <strong>${DEFAULT_SETTINGS.minChaptersReferral}</strong> hoofdstukken met hardnekkige problemen (een lesdeel na twee manieren niet gehaald \xE9n bij de nameting onder de grens).</li>
        <li>Automatiseren: "vlot" is goed binnen <strong>${DEFAULT_SETTINGS.fluencyDefault} seconden</strong> (bij grotere sommen iets langer).</li></ul></section>
      <section class="card"><h2>Privacy</h2>
        <ul><li>De website bewaart niets over leerlingen. Er is geen server die gegevens ontvangt.</li>
        <li>Gebruik een <strong>leerlingcode</strong>, geen naam. Schrijf zelf op welke leerling bij welke code hoort.</li>
        <li>De resultaten staan in de PDF's. Bewaar die op een veilige plek van school (niet op een USB-stick).</li>
        <li>Tijdens het werk houdt de browser een tijdelijke kopie bij, zodat er niets verloren gaat als de pagina per ongeluk herlaadt. Die kopie verdwijnt als u uitlogt of het tabblad sluit.</li></ul></section>
      <section class="card" id="bronnen"><h2>Bronnen</h2><ol class="sources">${SOURCES.map((s) => `<li id="bron-${s.id}">${esc(s.text)}${s.url ? ` <a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.url)}</a>` : ""}</li>`).join("")}</ol>
        <p class="small muted">De bronnen zijn gecontroleerd in december 2026. ${APP} versie ${APP_VERSION}.</p></section>
      <p><button class="btn btn-secondary" data-action="go" data-view="${S.session ? "start" : "home"}">Terug</button></p>`;
    },
    start() {
      let d = S.dossier, top = "";
      if (d?.current) {
        let cur = d.current, what = cur.type === "week" ? `week ${cur.week}: ${chapter(cur.week).title}` : cur.type;
        top = `<section class="card card-accent rs-top"><h2>Bezig: leerling ${esc(d.studentCode)}</h2><p>De leerling is bezig met ${esc(what)}.</p>
        <div class="btn-row"><button class="btn btn-primary" data-action="resume">Verder</button><button class="btn btn-ghost" data-action="close-dossier">Stoppen</button></div></section>`;
      } else if (d && S.unsaved && S.pending)
        top = `<section class="card card-accent rs-top"><h2>De PDF is nog niet gedownload</h2><p>Leerling ${esc(d.studentCode)} is klaar met ${esc(S.pending.kind === "week" ? `week ${S.pending.week}` : S.pending.kind)}, maar de PDF is nog niet gedownload.</p>
        <div class="btn-row"><button class="btn btn-primary" data-action="teacher-summary">Naar de PDF</button></div></section>`;
      let code = S.newCode, I = RS_ICON, A = RS_ART;
      let card = (nr, tone, cls, title, text, art, extra, buttons) => `<section class="rs-card ${cls}" aria-labelledby="rs-kaart-${nr}">
          <div class="rs-card-head"><span class="rs-num rs-num-${tone}" aria-hidden="true">${nr}</span><h2 id="rs-kaart-${nr}">${title}</h2></div>
          <div class="rs-card-body"><p>${text}</p><span class="rs-art">${art}</span></div>${extra}
          <div class="rs-actions">${buttons}</div></section>`;
      return `<div class="rs-start">
      <section class="rs-welcome">
        <div class="rs-welcome-text"><span class="rs-home" aria-hidden="true">${I.home}</span><div><h1>Start</h1><p>Het complete rekenprogramma: van voormeting tot eindbeoordeling.</p></div></div>
        <div class="rs-welcome-art">${A.hero}</div>
      </section>${top}
      <ol class="rs-flow" aria-label="Zo verloopt het">
        <li><span class="rs-pill"><span class="rs-flow-ic rs-blue" aria-hidden="true">1</span><strong>Voormeting</strong></span></li>
        <li><span class="rs-pill"><span class="rs-flow-ic rs-green" aria-hidden="true">${I.cal}</span><strong>Oefenen</strong></span></li>
        <li><span class="rs-pill"><span class="rs-flow-ic rs-purple" aria-hidden="true">${I.bars}</span><strong>Nameting</strong></span></li>
        <li><span class="rs-pill"><span class="rs-flow-ic rs-green" aria-hidden="true">${I.check}</span><strong>Eindbeoordeling</strong></span></li>
      </ol>
      <div class="rs-cards${code ? " rs-hascode" : ""}">
        ${card(1, "blue", "rs-c1", "Nieuwe leerling", "De laptop maakt een nieuwe leerlingcode. Gebruik geen naam. Alleen codes die RekenScan maakt, werken: de 2 letters aan het eind zijn een controle.", A.newStudent,
        code ? `<p class="newcode" aria-live="polite">${esc(code)}</p><p class="small rs-code-note">Schrijf deze code op, met de naam van de leerling, op een lijst die u veilig bewaart (niet in RekenScan). U gebruikt de code bij alle onderdelen, ook op een andere laptop.</p>` : "",
        `<button class="btn ${code ? "btn-secondary" : "btn-primary"} rs-btn" data-action="new-code">${I.plus}<span>${code ? "Nog een code maken" : "Maak een leerlingcode"}</span></button>${code ? `<button class="btn btn-primary rs-btn" data-action="start-part" data-kind="voormeting" data-code="${esc(code)}">${I.play}<span>Start de voormeting</span></button>` : ""}`)}
        ${card(2, "blue", "rs-c2", "Voormeting", "60 vragen, ongeveer 50 minuten. Doe dit v\xF3\xF3r week 1.", A.pretest, "",
        `<button class="btn btn-primary rs-btn" data-action="start-part" data-kind="voormeting">${I.play}<span>Start de voormeting</span></button>`)}
        ${card(3, "teal", "rs-c3", "Tien weken oefenen", "Elke week \xE9\xE9n hoofdstuk in 4 lesdelen. U kiest de leerlingcode en de week.", A.practice, "",
        `<button class="btn btn-primary rs-btn" data-action="start-part" data-kind="week">${I.cal}<span>Start een week</span></button>`)}
        ${card(4, "blue", "rs-c4", "Nameting", "60 vragen, net als de voormeting, met andere getallen. Doe dit na week 10.", A.posttest, "",
        `<button class="btn btn-primary rs-btn" data-action="start-part" data-kind="nameting">${I.play}<span>Start de nameting</span></button>`)}
        ${card(5, "green", "rs-c5", "Eindbeoordeling", "Na de nameting. U vult de leerlingcode in en kiest de 12 PDF's van de leerling. Het programma geeft dan zijn beoordeling.", A.evaluation, "",
        `<button class="btn btn-primary rs-btn" data-action="open-final">${I.bars}<span>Maak de eindbeoordeling</span></button>`)}
      </div>
      <aside class="rs-note" aria-label="Let op"><span class="rs-note-ic" aria-hidden="true">${I.info}</span><p><strong>Let op:</strong> de website bewaart niets over leerlingen. Na elk onderdeel downloadt u een PDF. Bewaar alle PDF's goed: u heeft ze nodig voor de eindbeoordeling.</p></aside>
      </div>`;
    },
    dossier() {
      let d = S.dossier, rows = [["Voormeting", d.voormeting?.finishedAt], ...Array.from({ length: 10 }, (_, i) => [`Week ${i + 1}: ${chapter(i + 1).title}`, d.weeks.find((w) => w.week === i + 1)?.finishedAt]), ["Nameting", d.nameting?.finishedAt]];
      return `<h1>Leerling ${esc(d.studentCode)}</h1>
      <section class="card"><h2>Wat staat in deze PDF?</h2><ul class="checklist">${rows.map(([k, v]) => `<li class="${v ? "done" : ""}"><span class="mark" aria-hidden="true">${v ? "✓" : "○"}</span> ${esc(k)}${v ? ` <span class="muted small">– ${fmtDate2(v)}</span>` : ""}</li>`).join("")}</ul>
      <p>Start het volgende onderdeel met de blokken op de startpagina.</p></section>
      <p><button class="btn btn-ghost" data-action="close-dossier">Terug naar start</button></p>`;
    },
    // ----- Voormeting en nameting -----
    "test-intro"() {
      return `<section class="card student"><h1>${S.dossier.current.type === "voormeting" ? "Voormeting" : "Nameting"}</h1>
      <p class="small muted">Leerling ${esc(S.dossier.studentCode)}</p>
      <p class="lead">Je krijgt 60 vragen over rekenen. Dat duurt ongeveer 50 minuten.</p>
      <ul><li>Je ziet niet of je antwoord goed of fout is.</li><li>Weet je het niet? Klik dan op <strong>Ik weet het niet</strong>.</li><li>Je mag kladpapier gebruiken.</li><li>Neem de tijd. Het is geen proefwerk: het helpt je docent om te zien wat je al kunt.</li></ul>
      <button class="btn btn-primary btn-lg" data-action="test-begin">Beginnen</button></section>`;
    },
    "test-q"() {
      let run = S.dossier.current, it = S.item, p = Math.round(run.index / run.ids.length * 100);
      return `<div class="runbar"><span>${run.type === "voormeting" ? "Voormeting" : "Nameting"} \xB7 vraag ${run.index + 1} van ${run.ids.length}</span></div>
      <div class="progress" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><span style="width:${p}%"></span></div>
      <section class="card student"><form data-form="answer" class="question" autocomplete="off">${questionHtml(it)}
        <p class="form-error" id="q-error" aria-live="assertive"></p>
        <div class="btn-row"><button class="btn btn-primary btn-lg" type="submit">Volgende</button><button class="btn btn-secondary" type="button" data-action="skip">Ik weet het niet</button></div></form></section>`;
    },
    "student-done"() {
      return '<section class="card student center"><h1>Klaar!</h1><p class="lead">Goed gewerkt. Geef de laptop terug aan je docent.</p><button class="btn btn-primary btn-lg" data-action="teacher-summary">Docent: verder</button></section>';
    },
    // ----- Weekles -----
    "week-intro"() {
      let run = S.dossier.current, ch = S.idx.chapter(run.chapter);
      return `<section class="card student"><h1>Week ${run.week}: ${esc(ch.title)}</h1>
      <p class="small muted">Leerling ${esc(S.dossier.studentCode)}</p>
      <p class="lead">Deze week oefen je in 4 lesdelen:</p><ol>${ch.parts.map((p) => `<li>${esc(p.title)}</li>`).join("")}</ol>
      <p>Bij elk lesdeel krijg je eerst uitleg. Daarna maak je 10 vragen. Heb je er minder dan ${S.dossier.settings.passPct}% goed? Dan krijg je de uitleg nog \xE9\xE9n keer, nu met een plaatje. Daarna ga je door.</p>
      <button class="btn btn-primary btn-lg" data-action="week-begin">Beginnen</button></section>
      ${sourcesFooter(chapterSource(ch))}`;
    },
    "week-uitleg"() {
      let run = S.dossier.current, ch = S.idx.chapter(run.chapter), part = ch.parts[run.partIndex], two = run.round >= 2, way = WAYS[two ? 2 : 1], examples = (two ? part.examples[3] || part.examples[2] : part.examples[1]) || [], exHtml = examples.map((it, i) => {
        let head = `<p class="example-title">Voorbeeld${examples.length > 1 ? ` ${i + 1}` : ""}</p>${it.story ? `<p class="q-story">${esc(it.story)}</p>` : ""}<p class="q-prompt">${esc(it.prompt)}</p>`;
        if (!two) return `<div class="example">${head}${renderVisual(it.content.visual)}${it.qtype === "getallenlijn" ? `<p class="small muted">Getallenlijn van ${esc(num(it.content.min))} tot ${esc(num(it.content.max))}.</p>` : ""}<p><strong>Antwoord:</strong> ${esc(it.answerText)}</p><p class="explain">${esc(it.explanation)}</p>${it.strategy ? `<p class="small"><strong>Handige aanpak:</strong> ${esc(it.strategy)}</p>` : ""}</div>`;
        let model = modelVisual(it);
        return `<div class="example">${head}${model ? "" : renderVisual(it.content.visual)}${model || `<p class="explain">${esc(it.alt.model)}</p>`}${it.alt.concreet ? `<p class="real"><strong>In het echt:</strong> ${esc(it.alt.concreet)}</p>` : ""}<p><strong>Antwoord:</strong> ${esc(it.answerText)}</p></div>`;
      }).join("");
      return `<div class="runbar"><span>Week ${run.week} \xB7 lesdeel ${run.partIndex + 1} van ${ch.parts.length} \xB7 manier ${two ? 2 : 1} van 2</span></div>
      <section class="card student${two ? " way2" : ""}"><p class="way way-${two ? 2 : 1}">Manier ${two ? 2 : 1}: ${esc(way.name)}</p><h1>${esc(part.id)} ${esc(part.title)}</h1>
        ${two ? '<div class="way2-intro"><span class="icon" aria-hidden="true">✏️</span><span>We leggen het nog een keer uit, nu met een plaatje. Kijk eerst goed naar het plaatje. Lees dan wat eronder staat.</span></div>' : `<p class="lead">${esc(part.intro)}</p>`}${exHtml}
        ${two ? notice(`<strong>Tip voor de docent:</strong> doe het samen met echt materiaal, bijvoorbeeld ${esc(ch.materiaal)}. Laat de leerling hardop vertellen wat hij of zij doet.`, "tip") : ""}
        <button class="btn btn-primary btn-lg" data-action="round-begin">Ik ga oefenen: 10 vragen</button></section>
      ${sourcesFooter(`${chapterSource(ch)} ${way.name}: ${way.level}.`)}`;
    },
    "week-q"() {
      let run = S.dossier.current, ch = S.idx.chapter(run.chapter), part = ch.parts[run.partIndex], it = S.item, fb = S.feedback, p = Math.round(run.qIndex / run.roundItems.length * 100), two = run.round >= 2, actions;
      if (fb) {
        let model = two && !fb.correct ? modelVisual(it) : "", help = two ? `${model ? `<div class="fb-model">${model}</div>` : `<p>${esc(it.alt.model)}</p>`}${it.alt.concreet ? `<p class="real"><strong>In het echt:</strong> ${esc(it.alt.concreet)}</p>` : ""}` : `<p><strong>Zo kun je het uitrekenen:</strong> ${esc(it.explanation)}</p>`;
        actions = `<div class="feedback ${fb.correct ? "ok" : "nok"}" role="status" aria-live="polite">
        ${fb.correct ? '<p class="fb-title">✓ Goed!</p>' : `<p class="fb-title">Nog niet goed.</p><p>Het goede antwoord is: <strong>${esc(it.answerText)}</strong></p>${help}`}</div>
        <div class="btn-row"><button class="btn btn-primary btn-lg" type="button" data-action="week-next" id="next-btn">${run.qIndex >= run.roundItems.length ? "Klaar" : "Volgende vraag"}</button></div>`;
      } else
        actions = '<p class="form-error" id="q-error" aria-live="assertive"></p><div class="btn-row"><button class="btn btn-primary btn-lg" type="submit">Controleer</button><button class="btn btn-secondary" type="button" data-action="skip">Ik weet het niet</button></div>';
      return `<div class="runbar"><span>${esc(part.id)} ${esc(part.title)} \xB7 manier ${two ? 2 : 1} \xB7 vraag ${Math.min(run.qIndex + (fb ? 0 : 1), run.roundItems.length)} van ${run.roundItems.length}</span></div>
      <div class="progress" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><span style="width:${p}%"></span></div>
      <section class="card student${two ? " way2" : ""}"><form data-form="answer" class="question${fb ? " answered" : ""}" autocomplete="off">${questionHtml(it, !!fb)}${actions}</form></section>
      ${sourcesFooter(chapterSource(ch))}`;
    },
    "week-uitslag"() {
      let run = S.dossier.current, r = run.lastRound, msg = r.outcome === "gehaald" ? '<p class="lead">Goed gedaan! Je gaat door naar het volgende lesdeel.</p>' : r.outcome === "opnieuw" ? '<p class="lead">Dit is nog lastig. Je krijgt de uitleg nog een keer, nu met een plaatje.</p>' : '<p class="lead">Dit lesdeel is nog lastig. Je docent helpt je hier later verder mee. We gaan door.</p>', done = run.partIndex >= (run.partsInChapter || 4) && r.outcome !== "opnieuw";
      return `<section class="card student center"><h1>${esc(r.part)} ${esc(r.title)}</h1>
      <p class="score ${r.outcome === "gehaald" ? "ok" : "nok"}">${r.correct} van de ${r.n} goed (${r.pct}%)</p>${msg}
      <button class="btn btn-primary btn-lg" data-action="after-result">${done ? "Klaar met deze week" : "Verder"}</button></section>`;
    },
    // ----- Docent: wat zag u, en de PDF -----
    "step-summary"() {
      let { kind, week } = S.data, d = S.dossier, body = "";
      if (!d || !kind) return '<section class="card"><p>Er is geen onderdeel om af te ronden.</p><button class="btn btn-secondary" data-action="go" data-view="start">Naar start</button></section>';
      if (kind === "week") {
        let wk = d.weeks.find((w) => w.week === week), s = summarizeWeek(wk);
        body = `<div class="table-wrap"><table class="table"><thead><tr><th scope="col">Lesdeel</th><th scope="col">Manier 1</th><th scope="col">Manier 2</th><th scope="col">Resultaat</th></tr></thead><tbody>
        ${s.parts.map((p) => `<tr><th scope="row">${esc(p.id)} ${esc(p.title)}</th>${[1, 2].map((k) => {
          let r = p.rounds.find((x) => x.way === k);
          return `<td class="num">${r ? `${r.correct}/${r.n}` : "–"}</td>`;
        }).join("")}<td>${p.mastered ? `<span class="lvl lvl-ok">✓ gehaald (manier ${p.masteredWay})</span>` : '<span class="lvl lvl-bad">✕ niet gehaald</span>'}</td></tr>`).join("")}</tbody></table></div>
        <p>Werktijd: ${fmtMin2(s.durationMs)} \xB7 middelste tijd per vraag: ${fmtSec2(s.medianMs)}.${s.errors.length ? ` Meest voorkomende fout: ${esc(errorName(s.errors[0].category))}.` : ""}</p>`;
      } else {
        let s = summarizeTest(d[kind]);
        body = `<p class="lead">${s.correct} van de ${s.n} goed (${s.pct}%). Werktijd: ${fmtMin2(s.durationMs)}.</p>
        <div class="table-wrap"><table class="table"><thead><tr><th scope="col">Hoofdstuk</th><th scope="col">Goed</th><th scope="col">Uitslag</th></tr></thead><tbody>
        ${s.chapters.map((c) => `<tr><th scope="row">${c.nr}. ${esc(c.title)}</th><td class="num">${c.correct} van ${c.n}</td><td>${c.pct >= d.settings.passPct ? '<span class="lvl lvl-ok">✓ voldoende</span>' : '<span class="lvl lvl-bad">✕ onder de grens</span>'}</td></tr>`).join("")}</tbody></table></div>`;
      }
      let title = kind === "week" ? `Week ${week} klaar` : kind === "voormeting" ? "Voormeting klaar" : "Nameting klaar", rec = kind === "week" ? d.weeks.find((w) => w.week === week) : d[kind];
      return `<div class="teacher-banner"><h1 tabindex="-1">Nu gaat de docent verder</h1><p>${esc(title)} \xB7 leerling ${esc(d.studentCode)}</p></div>
      <section class="card"><h2>Uitslag in het kort</h2>${body}</section>
      <section class="card"><h2>Feedback</h2>${feedbackHtml(feedbackFor(d, kind, week))}<p class="small muted">Deze feedback komt ook in de PDF.</p></section>
      <section class="card"><h2>Wat heeft u gezien?</h2>
        <form data-form="note" class="form">
          <p class="small muted">Kruis aan wat u zag terwijl de leerling werkte. Dit is een hulp bij het kijken, geen test.</p>
          <fieldset class="obs"><legend class="sr-only">Wat zag u?</legend>${OBS.map((o) => `<label><input type="checkbox" name="obs" value="${o.key}"${(rec.obs || []).includes(o.key) ? " checked" : ""}> <span>${esc(o.text)}</span></label>`).join("")}</fieldset>
          <label for="note">Uw opmerkingen of feedback (komt in de PDF; schrijf geen namen)</label>
          <textarea id="note" name="note" rows="4" maxlength="1500" placeholder="Bijvoorbeeld: wat ging goed, wat was lastig, wat zei de leerling zelf?">${esc(rec.note || "")}</textarea>
          <div class="btn-row"><button class="btn btn-primary btn-lg" type="submit">${S.unsaved ? "Maak en download de PDF" : "PDF opnieuw downloaden"}</button></div>
        </form>
        ${S.unsaved ? notice("<strong>Belangrijk:</strong> download de PDF. De website bewaart niets.", "warn") : notice(`✓ De PDF is gedownload: <strong>${esc(fileName(d, kind, week))}</strong>.`, "ok")}
        <p class="keep-note"><strong>Bewaar deze PDF goed</strong> op een veilige plek van school (niet op een USB-stick). U heeft alle 12 PDF's van deze leerling nodig voor de eindbeoordeling.</p>
        <div class="btn-row"><button class="btn btn-secondary" data-action="finish-part"${S.unsaved ? " disabled" : ""}>Klaar: terug naar start</button></div></section>`;
    },
    pauze() {
      return `<section class="card"><h1>Pauze</h1><p>Wilt u stoppen? Download dan eerst de tussenstand. Volgende keer kiest u die PDF bij "Verder na een pauze" op de startpagina.</p>
      <div class="btn-row"><button class="btn btn-primary" data-action="download-progress">Download de tussenstand (PDF)</button><button class="btn btn-secondary" data-action="resume">Toch verder werken</button></div>
      ${S.data.saved ? notice("✓ De tussenstand is gedownload. U kunt nu stoppen.", "ok") + '<p><button class="btn btn-ghost" data-action="pause-exit">Naar start</button></p>' : ""}</section>`;
    },
    eind() {
      let a = S.data.assessment, d = S.dossier, tone = a.outcome === "voorleggen" ? "bad" : a.outcome === "voldoende" ? "ok" : "warn", chRows = a.chapters.map((c) => `<tr><th scope="row">${c.nr}. ${esc(c.title)}</th><td class="num">${c.vm ?? "–"}%</td><td>${c.notMastered.length ? esc(c.notMastered.join(", ")) : "geen"}</td><td class="num">${c.nm ?? "–"}%</td><td><span class="lvl lvl-${STATUS[c.status].tone}">${esc(STATUS[c.status].label)}</span></td></tr>`).join(""), parts = [["Voormeting", d.voormeting], ...Array.from({ length: 10 }, (_, i) => [`Week ${i + 1}`, d.weeks.find((w) => w.week === i + 1)]), ["Nameting", d.nameting]];
      return `<h1>Eindbeoordeling – leerling ${esc(d.studentCode)}</h1>
      ${S.data.warnings?.length ? notice(S.data.warnings.map(esc).join("<br>"), "warn") : ""}
      <section class="card"><h2>Gelezen PDF's</h2><ul class="checklist">${parts.map(([k, r]) => `<li class="${r ? "done" : ""}"><span class="mark" aria-hidden="true">${r ? "✓" : "○"}</span> ${esc(k)}${r ? "" : ' <span class="missing">ontbreekt</span>'}</li>`).join("")}</ul></section>
      <section class="card advice advice-${tone}"><h2>${esc(a.title)}</h2><p class="lead">${esc(a.text)}</p>${a.nextSteps.length ? `<h3>Volgende stappen</h3><ul>${a.nextSteps.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</section>
      <section class="card"><h2>Overzicht per hoofdstuk</h2><div class="table-wrap"><table class="table"><thead><tr><th scope="col">Hoofdstuk</th><th scope="col">Voormeting</th><th scope="col">Lesdelen niet gehaald</th><th scope="col">Nameting</th><th scope="col">Uitkomst</th></tr></thead><tbody>${chRows}</tbody></table></div>
        <ul class="small">${Object.entries(STATUS).filter(([k]) => k !== "onbekend").map(([, v]) => `<li><strong>${esc(v.label)}:</strong> ${esc(v.text)}</li>`).join("")}</ul></section>
      ${a.reasons.length ? `<section class="card"><h2>Waarom dit advies?</h2><ul>${a.reasons.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>` : ""}
      ${(() => {
        let errs = countErrors(allItems(d)).slice(0, 5);
        return errs.length ? `<section class="card"><h2>Foutsoorten in alle onderdelen</h2><ul>${errs.map((e) => `<li><strong>${esc(errorName(e.category))}</strong> (${e.count} keer). ${esc(ERROR_CATEGORIES[e.category]?.suggestion || "")}</li>`).join("")}</ul></section>` : "";
      })()}
      <section class="card"><h2>Wat zag de docent?</h2>${a.obs.counts.length ? `<ul class="obs-summary">${a.obs.counts.map((o) => `<li><strong>${esc(o.text)}</strong>: ${o.n} van de ${a.obs.total} keer <span class="muted small">(${esc(o.where.join(", "))})</span></li>`).join("")}</ul>` : '<p class="muted">Er zijn geen observaties aangekruist.</p>'}
        ${a.obs.notes.length ? `<h3>Opmerkingen</h3><ul>${a.obs.notes.map((n) => `<li><strong>${esc(n.part)}:</strong> ${esc(n.note)}</li>`).join("")}</ul>` : ""}</section>
      <section class="card"><h2>Uw eigen conclusie</h2>
        <label for="conclusion">Wat concludeert u zelf? Dit komt in het eindrapport (schrijf geen namen).</label>
        <textarea id="conclusion" rows="4" maxlength="2000" placeholder="Bijvoorbeeld: wat herkent u, wat zou u nog willen weten, wat is de volgende stap?">${esc(d.conclusion || "")}</textarea></section>
      <section class="card"><h2>Let op</h2><ul>${a.cautions.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>
      <section class="card"><h2>Waarop is dit advies gebaseerd?</h2><ol>${a.basis.map((b) => `<li>${esc(b.text)} ${b.sources.map((k) => `<a href="#" data-action="go" data-view="bronnen">[${src(k).id}]</a>`).join(" ")}</li>`).join("")}</ol></section>
      <section class="card"><h2>Downloaden</h2><div class="btn-row"><button class="btn btn-primary" data-action="download-final"${a.complete ? "" : " disabled"}>Download de eindbeoordeling (PDF)</button><button class="btn btn-secondary" data-action="download-all">Alle rapporten opnieuw (zip)</button></div>
        ${a.complete ? "" : '<p class="small">De eindbeoordeling kan pas als alle 12 PDF\'s er zijn.</p>'}
        <p class="small muted">Gelezen bestanden: ${esc((S.data.files || []).join(", ") || "–")}</p></section>
      <p><button class="btn btn-ghost" data-action="close-dossier">Terug naar start</button></p>`;
    },
    beheer() {
      return `<h1>Docentcodes</h1>
      <section class="card"><p>Geef elke docent \xE9\xE9n eigen code. Schrijf voor uzelf op welke docent welke code heeft. Het nummer van de code staat in elk rapport.</p>
        <div class="table-wrap"><table class="table"><thead><tr><th scope="col">Nr.</th><th scope="col">Code</th><th scope="col">Status</th><th scope="col">Gemaakt op</th></tr></thead><tbody>
        ${(S.session.codes || []).map((c) => `<tr><td class="num">${c.slot}</td><td><code class="code">${esc(c.code)}</code></td><td>${c.actief ? '<span class="lvl lvl-ok">actief</span>' : '<span class="lvl lvl-bad">uitgezet</span>'}</td><td>${esc(c.aangemaakt || "")}</td></tr>`).join("")}</tbody></table></div>
        ${notice("Een code uitzetten of nieuwe codes maken gaat met het hulpprogramma in de map <code>tools</code> (zie de handleiding). Daarna wordt de website opnieuw online gezet.", "neutral")}
        ${inFrame ? "" : '<button class="btn btn-secondary" data-action="print">Afdrukken</button>'}</section>
      <p><button class="btn btn-ghost" data-action="go" data-view="start">Terug naar start</button></p>`;
    }
  };
  function stepLabel(st) {
    return st.type === "voormeting" ? "de voormeting" : st.type === "nameting" ? "de nameting" : st.type === "week" ? `week ${st.week}: ${chapter(st.week).title}` : "de eindbeoordeling";
  }
  function questionHtml(it, locked = !1) {
    let c = it.content, dis = locked ? " disabled" : "", h = it.story ? `<p class="q-story">${esc(it.story)}</p>` : "";
    if (h += `<p class="q-prompt" id="q-prompt">${esc(it.prompt)}</p>${it.qtype === "getallenlijn" ? "" : renderVisual(c.visual)}`, it.qtype === "mc")
      h += `<fieldset class="options"><legend class="sr-only">Kies een antwoord</legend>${c.options.filter((o) => o.id !== "x").map((o) => `<label class="option"><input type="radio" name="option" value="${esc(o.id)}"${S.response?.option === o.id ? " checked" : ""}${dis}> <span>${esc(o.text)}</span></label>`).join("")}</fieldset>`;
    else if (it.qtype === "getal") {
      let hint = c.format === "breuk" ? "Schrijf je antwoord als breuk, bijvoorbeeld 3/4." : c.format === "tijd" ? "Schrijf de tijd zo: 14:35." : c.unit === "\xB0C" ? "Onder nul? Typ een minteken, bijvoorbeeld -3." : "Gebruik een komma voor kommagetallen, bijvoorbeeld 2,5.";
      h += `<div class="answer-row">${c.prefix ? `<span class="affix">${esc(c.prefix)}</span>` : ""}<input type="text" name="value" id="answer" inputmode="${c.format === "tijd" ? "text" : "decimal"}" autocomplete="off" spellcheck="false" aria-labelledby="q-prompt" value="${esc(S.response?.value ?? "")}"${dis}>${c.unit ? `<span class="affix">${esc(c.unit)}</span>` : ""}</div><p class="hint">${hint}</p>`;
    } else if (it.qtype === "getallenlijn")
      h += `<div class="numberline" data-min="${c.min}" data-max="${c.max}" data-step="${(c.max - c.min) / 200}">${numberLineSvg(c)}
      <label class="sr-only" for="nl-range">Schuif naar de plek van het getal</label><input id="nl-range" type="range" min="${c.min}" max="${c.max}" step="${(c.max - c.min) / 200}" value="${S.nlValue ?? (c.min + c.max) / 2}"${dis}>
      <p class="hint">Klik op de lijn of schuif het bolletje naar de plek waar het getal hoort.</p></div>`;
    else if (it.qtype === "ordenen") {
      let sel = S.order;
      h += `<div class="order"><p class="hint">Klik op de getallen, van <strong>klein</strong> naar <strong>groot</strong>.</p>
      <div class="order-pool">${c.items.map((t, i) => `<button type="button" class="chip" data-action="order-pick" data-i="${i}"${sel.includes(i) || locked ? " disabled" : ""}>${esc(t)}</button>`).join("")}</div>
      <p class="order-answer" aria-live="polite">${sel.length ? sel.map((i) => `<span class="chip chip-sel">${esc(c.items[i])}</span>`).join(' <span aria-hidden="true">&lt;</span> ') : '<span class="muted">Nog niets gekozen</span>'}</p>
      ${locked ? "" : '<button type="button" class="btn btn-ghost btn-sm" data-action="order-reset">Opnieuw</button>'}</div>`;
    }
    return h;
  }
  function readResponse(it, form) {
    if (it.qtype === "mc") {
      let o = form.querySelector('input[name="option"]:checked');
      return o ? { option: o.value } : null;
    }
    return it.qtype === "getal" ? { value: form.querySelector('input[name="value"]').value } : it.qtype === "getallenlijn" ? S.nlValue === null ? null : { value: S.nlValue } : it.qtype === "ordenen" && S.order.length === it.content.items.length ? { order: [...S.order] } : null;
  }
  function showQuestion(id) {
    S.item = S.idx.item(id), S.order = [], S.nlValue = null, S.response = null, S.feedback = null;
  }
  function afterRender() {
    ["test-q", "week-q"].includes(S.view) && !S.feedback && (S.shownAt = performance.now());
    let nl = main.querySelector(".numberline");
    if (nl) {
      let svg = nl.querySelector("svg"), range = nl.querySelector("input[type=range]"), marker = nl.querySelector(".nl-marker"), min = Number(nl.dataset.min), max = Number(nl.dataset.max), x0 = Number(svg.dataset.x0), x1 = Number(svg.dataset.x1), place = (v) => {
        S.nlValue = v, marker.setAttribute("cx", String(x0 + (v - min) / (max - min) * (x1 - x0))), marker.setAttribute("opacity", "1"), range.value = String(v);
      };
      S.nlValue !== null && place(S.nlValue), range.disabled || (range.addEventListener("input", () => place(Number(range.value))), svg.addEventListener("click", (ev) => {
        let rect = svg.getBoundingClientRect(), scale = svg.viewBox.baseVal.width / rect.width, frac = Math.max(0, Math.min(1, ((ev.clientX - rect.left) * scale - x0) / (x1 - x0))), step = Number(nl.dataset.step);
        place(Math.round((min + frac * (max - min)) / step) * step);
      }));
    }
    let input = main.querySelector("#answer:not([disabled])");
    input && input.focus();
    let next = main.querySelector("#next-btn");
    next && next.focus();
  }
  function render() {
    renderHeader();
    let view = VIEWS[S.view] ? S.view : "home";
    main.innerHTML = VIEWS[view](), afterRender();
  }
  function startStep() {
    let d = S.dossier, st = nextStep(d);
    return addTeacher(d, S.session.slot), st.resume ? resumeCurrent() : st.type === "voormeting" || st.type === "nameting" ? (d.current = startTest(st.type, S.content), saveWork(), go("test-intro")) : st.type === "week" ? (d.current = startWeek(st.week, st.week), saveWork(), go("week-intro")) : openFinal([S.dossier], ["(huidige leerling)"]);
  }
  function resumeCurrent() {
    let cur = S.dossier?.current;
    return cur ? cur.type === "week" ? cur.phase === "oefenen" ? roundDone(cur) ? weekNext() : (showQuestion(cur.roundItems[cur.qIndex]), go("week-q")) : cur.phase === "uitslag" ? go("week-uitslag") : go(cur.parts.length === 0 && cur.round === 1 ? "week-intro" : "week-uitleg") : testDone(cur) ? finishTestStep() : (showQuestion(cur.ids[cur.index]), go(cur.index ? "test-q" : "test-intro")) : go("start");
  }
  function finishTestStep() {
    let d = S.dossier, run = d.current;
    d[run.type] = finishTest(run);
    let kind = run.type;
    d.current = null, S.unsaved = !0, S.pending = { kind, week: null }, go("student-done", S.pending), saveWork();
  }
  async function submitAnswer(response) {
    let run = S.dossier.current, it = S.item, problem = inputProblem(it, response);
    if (problem) {
      let el = document.getElementById("q-error");
      el && (el.textContent = problem);
      return;
    }
    let timeMs = performance.now() - S.shownAt;
    if (run.type === "week") {
      let r = weekAnswer(run, it, response, timeMs);
      S.response = response, S.feedback = r, it.qtype === "ordenen" && (S.order = response.order || S.order), saveWork(), render();
    } else {
      if (testAnswer(run, it, response, timeMs), saveWork(), testDone(run)) return finishTestStep();
      showQuestion(run.ids[run.index]), render(), main.querySelector(".card")?.scrollIntoView({ block: "start" });
    }
  }
  function weekNext() {
    let d = S.dossier, run = d.current, ch = S.idx.chapter(run.chapter), part = ch.parts[run.partIndex];
    if (!roundDone(run))
      return showQuestion(run.roundItems[run.qIndex]), go("week-q");
    finishRound(run, part, d.settings, ch.parts.length), saveWork(), go("week-uitslag");
  }
  function afterRound() {
    let d = S.dossier, run = d.current;
    if (afterResult(run), run.phase === "klaar")
      return d.weeks.push(finishWeek(run)), d.current = null, S.unsaved = !0, S.pending = { kind: "week", week: run.week }, go("student-done", S.pending), saveWork();
    saveWork(), go("week-uitleg");
  }
  async function downloadStep(form) {
    let { kind, week } = S.data, d = S.dossier, rec = kind === "week" ? d.weeks.find((w) => w.week === week) : d[kind];
    rec.note = String(form.note.value || "").trim().slice(0, 1500), rec.obs = [...form.querySelectorAll('input[name="obs"]:checked')].map((x) => x.value), saveWork();
    let saved = !1;
    await busy("De PDF wordt gemaakt…", async () => {
      let bytes = await buildPdf(d, kind, { week });
      saved = await download(bytes, fileName(d, kind, week));
    }), saved && (S.unsaved = !1, saveWork()), render();
  }
  async function openFinal(dossiers, files, warnings = []) {
    let { dossier, sameStudent, ids } = pickMostComplete(dossiers);
    sameStudent || warnings.push(`Let op: de PDF's horen bij verschillende leerlingen (${ids.join(", ")}). Alleen het meest volledige dossier (leerling ${dossier.studentCode}) is gebruikt.`), S.dossier = dossier, saveWork();
    let assessment = assess(dossier);
    assessment.complete || warnings.push(`Nog niet compleet. Ontbreekt: ${assessment.missing.join(", ")}.`), go("eind", { assessment, files, warnings });
  }
  async function readFiles(files) {
    let dossiers = [], read = [], bad = [];
    for (let f of files) {
      let d = await readPdfData(new Uint8Array(await f.arrayBuffer()));
      d ? (dossiers.push(d), read.push(f.name)) : bad.push(f.name);
    }
    return { dossiers, read, bad };
  }
  // Klein venster: leerlingcode (en week, of de PDF's voor de eindbeoordeling)
  function partDialog(kind, preset = "") {
    return new Promise((resolve) => {
      let dlg = document.createElement("dialog"), title = { voormeting: "Start de voormeting", week: "Start een week", nameting: "Start de nameting", eind: "Eindbeoordeling" }[kind];
      dlg.className = "dialog", dlg.setAttribute("aria-labelledby", "dlg-title"), dlg.innerHTML = `<form class="form" novalidate><h2 id="dlg-title">${esc(title)}</h2>
        <label for="dlg-code">Leerlingcode</label><input id="dlg-code" name="code" value="${esc(preset)}" placeholder="bijvoorbeeld LL-48213-KM" autocomplete="off" spellcheck="false" autocapitalize="characters" maxlength="14">
        ${kind === "week" ? `<label for="dlg-week">Welke week?</label><select id="dlg-week" name="week">${CHAPTERS.map((c) => `<option value="${c.nr}">Week ${c.nr}: ${esc(c.title)}</option>`).join("")}</select>` : ""}
        ${kind === "eind" ? `<label for="dlg-files">De 12 PDF's van deze leerling (u mag ze allemaal tegelijk kiezen)</label><input id="dlg-files" class="file" type="file" accept="application/pdf,.pdf" multiple>` : ""}
        ${kind === "nameting" ? '<p class="small muted">Doe de nameting na week 10, op dezelfde manier als de voormeting.</p>' : ""}
        <p class="form-error" id="dlg-error" aria-live="polite"></p>
        <div class="btn-row"><button type="button" class="btn btn-secondary" data-answer="nee">Annuleren</button><button type="submit" class="btn btn-primary">${kind === "eind" ? "Maak de eindbeoordeling" : "Beginnen"}</button></div></form>`;
      let open = !0, done = (v) => {
        if (open) {
          open = !1;
          try {
            dlg.close();
          } catch {
          }
          dlg.remove(), resolve(v);
        }
      };
      dlg.addEventListener("click", (e) => {
        e.target.closest('[data-answer="nee"]') && done(null);
      }), dlg.addEventListener("cancel", (e) => {
        e.preventDefault(), done(null);
      }), dlg.querySelector("form").addEventListener("submit", async (e) => {
        e.preventDefault();
        let f = e.target, code = cleanStudentCode(f.code.value), err = dlg.querySelector("#dlg-error"), files = kind === "eind" ? [...dlg.querySelector("#dlg-files").files] : null;
        if (codeKey(code).length < 3) {
          err.textContent = "Vul de leerlingcode in.", f.code.focus();
          return;
        }
        if (!await validCode(code)) {
          err.textContent = "Deze leerlingcode is niet door RekenScan gemaakt. Controleer de code (ook de 2 letters aan het eind), of maak een nieuwe code bij \u201CNieuwe leerling\u201D.", f.code.focus();
          return;
        }
        if (kind === "eind" && !files.length) {
          err.textContent = "Kies de PDF's van de leerling.";
          return;
        }
        done({ code: canonCode(code), week: kind === "week" ? Number(f.week.value) : null, files });
      }), document.body.appendChild(dlg), typeof dlg.showModal == "function" ? dlg.showModal() : dlg.setAttribute("open", ""), dlg.querySelector("#dlg-code").focus();
    });
  }
  async function startPart(kind, preset = "") {
    if ((S.dossier?.current || S.unsaved) && !await ask("Er is nog werk dat niet in een PDF staat. Toch iets nieuws starten?", { ok: "Ja, nieuw starten", cancel: "Nee, terug" })) return;
    let r = await partDialog(kind, preset);
    if (!r) return;
    let d = S.dossier = newDossier(r.code, S.session.slot);
    S.unsaved = !1, S.pending = null, S.newCode = null, kind === "week" ? (d.current = startWeek(r.week, r.week), saveWork(), go("week-intro")) : (d.current = startTest(kind, S.content), saveWork(), go("test-intro"));
  }
  async function finalFromDialog() {
    if ((S.dossier?.current || S.unsaved) && !await ask("Er is nog werk dat niet in een PDF staat. Toch verder?", { ok: "Ja", cancel: "Nee, terug" })) return;
    let r = await partDialog("eind");
    if (!r) return;
    let res = await busy("De PDF's worden gelezen…", async () => {
      let { dossiers, read, bad } = await readFiles(r.files), warnings = bad.length ? [`Niet gelezen (geen gegevens van RekenScan Basis): ${bad.join(", ")}.`] : [];
      if (!dossiers.length) return { error: "In deze bestanden staan geen gegevens van RekenScan Basis. Kies de PDF's die RekenScan Basis heeft gemaakt." };
      let m = mergeDossiers(dossiers, r.code);
      return m.dossier ? { dossier: m.dossier, read, warnings: [...warnings, ...m.warnings] } : { error: `Er is geen PDF gevonden van leerling <strong>${esc(r.code)}</strong>. Controleer de leerlingcode. ${m.warnings.map(esc).join(" ")}` };
    });
    if (!res) return;
    if (res.error) return void await tell(res.error);
    S.dossier = res.dossier, S.unsaved = !1, S.pending = null, saveWork();
    let assessment = assess(res.dossier);
    assessment.complete || res.warnings.push(`Nog niet compleet. Ontbreekt: ${assessment.missing.join(", ")}.`), go("eind", { assessment, files: res.read, warnings: res.warnings });
  }
  main.addEventListener("submit", async (e) => {
    let form = e.target.closest("form[data-form]");
    if (!form) return;
    e.preventDefault();
    let kind = form.dataset.form;
    if (kind === "login") {
      let err = document.getElementById("login-error");
      err.textContent = "", await busy("Code controleren…", async () => {
        let res = await login(form.code.value, window.RS_CODES);
        if (!res) {
          err.textContent = "Deze code is niet bekend. Controleer de code of vraag de beheerder.";
          return;
        }
        try {
          S.content = await decryptContent(res.contentKey, window.RS_CONTENT);
        } catch {
          err.textContent = "De lesinhoud kon niet worden geopend. Gebruik een recente browser (Chrome, Edge, Firefox of Safari).";
          return;
        }
        S.idx = indexContent(S.content), S.session = res, saveSession(), go("start");
      });
    } else if (kind === "answer") {
      if (S.feedback) return weekNext();
      await submitAnswer(readResponse(S.item, form));
    } else kind === "note" && await downloadStep(form);
  });
  main.addEventListener("change", async (e) => {
    let input = e.target.closest("input[data-file]");
    if (!input || !input.files.length) return;
    let errEl = document.getElementById("continue-error");
    errEl && (errEl.textContent = "");
    let res = await busy("PDF lezen…", async () => readFiles([...input.files]));
    if (input.value = "", !res) return;
    if (!res.dossiers.length) {
      errEl && (errEl.textContent = "In deze PDF staan geen gegevens van RekenScan Basis. Kies een PDF die door RekenScan Basis is gemaakt.");
      return;
    }
    let { dossier } = pickMostComplete(res.dossiers);
    if (!dossier.current) return void await tell("In deze PDF is geen onderdeel meer bezig. Start het volgende onderdeel met de blokken op de startpagina.");
    S.dossier = dossier, S.unsaved = !1, S.pending = null, addTeacher(dossier, S.session.slot), saveWork(), resumeCurrent();
  });
  document.addEventListener("click", async (e) => {
    let el = e.target.closest("[data-action]");
    if (!el) return;
    let a = el.dataset.action;
    el.tagName === "A" && e.preventDefault();
    let d = S.dossier;
    switch (a) {
      case "go":
        return go(el.dataset.view);
      case "logout":
        return (S.unsaved || d?.current) && !await ask("Er is werk dat nog niet in een PDF staat. Toch uitloggen?", { ok: "Ja, uitloggen", cancel: "Nee, terug" }) ? void 0 : (clearAll(), S.session = null, S.content = null, S.idx = null, S.dossier = null, S.unsaved = !1, S.pending = null, S.newCode = null, go("home"));
      case "new-code":
        return S.newCode = await newStudentCode(), go("start");
      case "start-part":
        return startPart(el.dataset.kind, el.dataset.code || "");
      case "open-final":
        return finalFromDialog();
      case "open-dossier":
        return go("dossier");
      case "close-dossier":
        return (S.unsaved || d?.current) && !await ask("Er is werk dat nog niet in een PDF staat. Toch stoppen?", { ok: "Ja, stoppen", cancel: "Nee, terug" }) ? void 0 : (S.dossier = null, S.unsaved = !1, S.pending = null, saveWork(), go("start"));
      case "pause-exit":
        return S.dossier = null, S.unsaved = !1, S.pending = null, saveWork(), go("start");
      case "finish-part":
        return S.dossier = null, S.unsaved = !1, S.pending = null, saveWork(), go("start");
      case "next-step":
        return startStep();
      case "test-begin":
        return showQuestion(d.current.ids[d.current.index]), go("test-q");
      case "skip":
        return submitAnswer({ skip: !0 });
      case "teacher-summary":
        return go("step-summary", S.pending || S.data);
      case "week-begin":
        return go("week-uitleg");
      case "round-begin": {
        let run = d.current, part = S.idx.chapter(run.chapter).parts[run.partIndex];
        return beginRound(run, part, usedItemIds(d)), saveWork(), showQuestion(run.roundItems[0]), go("week-q");
      }
      case "week-next":
        return weekNext();
      case "after-result":
        return afterRound();
      case "order-pick": {
        let i = Number(el.dataset.i);
        return S.order.includes(i) || S.order.push(i), render();
      }
      case "order-reset":
        return S.order = [], render();
      case "pause":
        return go("pauze", { saved: !1 });
      case "resume":
        return resumeCurrent();
      case "download-progress": {
        let saved = !1;
        return await busy("De PDF wordt gemaakt…", async () => {
          saved = await download(await buildPdf(d, "tussenstand"), fileName(d, "tussenstand"));
        }), go("pauze", { saved });
      }
      case "download-all":
        return busy("Alle PDF's worden gemaakt…", async () => {
          let { zip } = await buildAllZip(d);
          await download(zip, `RekenScan_${d.studentCode}_alle_rapporten.zip`, "application/zip");
        });
      case "download-final": {
        let c = document.getElementById("conclusion");
        return c && (d.conclusion = c.value.trim().slice(0, 2e3), saveWork()), busy("De eindbeoordeling wordt gemaakt…", async () => download(await buildPdf(d, "eind"), fileName(d, "eind")));
      }
      case "print":
        try {
          window.print();
        } catch {
        }
        return;
      default:
    }
  });
  async function boot() {
    try {
      let saved = JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
      if (saved) {
        let key = unb64(saved.key);
        S.content = await decryptContent(key, window.RS_CONTENT), S.idx = indexContent(S.content), S.session = { role: saved.role, slot: saved.slot, contentKey: key, codes: saved.codes };
        let work = JSON.parse(sessionStorage.getItem(WORK_KEY) || "null");
        return work?.dossier && (S.dossier = work.dossier, S.unsaved = !!work.unsaved, S.pending = work.pending || null), S.unsaved && S.pending ? go("step-summary", S.pending) : go("start");
      }
    } catch {
      clearAll();
    }
    go("home");
  }
  !window.RS_CODES || !window.RS_CONTENT ? main.innerHTML = notice("De gegevens van de website ontbreken (map data). Neem contact op met de beheerder.", "warn") : boot();
})();

