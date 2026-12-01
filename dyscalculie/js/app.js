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
    { key: "slo", short: "SLO (2017) Passende perspectieven rekenen vmbo-bb/kb", text: "SLO (2017). Passende perspectieven rekenen: leerroutes vmbo-bb/kb (V. Schmidt & R. Brandt-Bosma). Enschede: SLO. Overnemen en bewerken is toegestaan met bronvermelding.", url: "https://www.slo.nl/publish/pages/3154/passende-perspectieven-leerroutes-rekenen-vmbo-bbkb.pdf" },
    { key: "refkader", short: "Referentiekader rekenen (2010)", text: "Expertgroep Doorlopende Leerlijnen Taal en Rekenen (2010). Referentiekader taal en rekenen: de domeinen Getallen, Verhoudingen, Meten en meetkunde, en Verbanden.", url: "https://www.fisme.science.uu.nl/publicaties/literatuur/2010_referentiekader_taal_en_rekenen.pdf" },
    { key: "rijksoverheid", short: "Rijksoverheid: referentieniveaus", text: "Rijksoverheid. Referentieniveaus taal en rekenen: voor het vmbo geldt rekenniveau 2F.", url: "https://www.rijksoverheid.nl/themas/onderwijs/basisvaardigheden/referentieniveaus-taal-en-rekenen" },
    { key: "erwd", short: "Protocol ERWD VO (2012)", text: "Van Groenestijn, M., Van Dijken, G., & Janson, D. (2012). Protocol Ernstige RekenWiskunde-problemen en Dyscalculie VO en VSO. Assen: Van Gorcum. Hieruit: het handelingsmodel (formeel \u2013 abstract/model \u2013 concreet \u2013 informeel) en het onderscheid tussen ernstige rekenproblemen en dyscalculie (hardnekkigheid).", url: "https://erwd.nl" },
    { key: "ddg", short: "Protocol DDG (Van Luit & M\xF6nch, 2020)", text: "Van Luit, J.E.H., & M\xF6nch, M.E. (2020). Protocol Dyscalculie: Diagnostiek voor Gedragsdeskundigen (DDG), versie 3.0. Eerdere drukken: Van Luit, Bloemert, Ganzinga & M\xF6nch (2012; 2014). Doetinchem: Graviant. Hieruit: de drie criteria ernst, achterstand en didactische resistentie.", url: null },
    { key: "vanluit", short: "Van Luit (2012)", text: "Van Luit, J.E.H. (2012). Protocol dyscalculie als leidraad voor diagnostiek. Reken-wiskundeonderwijs: Onderzoek, Ontwikkeling, Praktijk, 31(3), 16-21.", url: "https://www.fisme.science.uu.nl/publicaties/literatuur/7383.pdf" },
    { key: "rug", short: "RUG, Centrum voor Dyslexie en Dyscalculie", text: "Rijksuniversiteit Groningen, Centrum voor Dyslexie en Dyscalculie. Dyscalculie: wat het is en hoe het wordt vastgesteld (ernst wordt vastgesteld met genormeerde toetsen).", url: "https://www.rug.nl/research/groninger-expertisecentrum-taal-en-communicatiestoornissen/cdd/dyscalculie" },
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
  }, ref = (...keys) => `[${keys.map((k) => src(k).id).join(", ")}]`, FOOTER_SOURCES = "Bronnen: SLO (2017) Passende perspectieven rekenen vmbo-bb/kb \xB7 Protocol ERWD VO (2012) \xB7 Protocol DDG (2020) \xB7 volledige lijst achteraan", WAYS = {
    1: { name: "Uitleg in stappen", short: "stappen", level: "formeel handelen: rekenen met getallen en stappen", key: "explanation" },
    2: { name: "Uitleg met een model", short: "model", level: "abstract voorstellen: getallenlijn, strook, tabel of schema", key: "model" },
    3: { name: "Uitleg met iets uit het dagelijks leven", short: "concreet", level: "concreet voorstellen: geld, eten en situaties die de leerling kent", key: "concreet" }
  }, chapterSource = (ch) => `${src("slo").short}, ${ch.slo}; Referentiekader rekenen, domein ${ch.domain}. Uitleg op drie manieren volgens het handelingsmodel (${src("erwd").short}).`;

  // src/dossier.js
  var APP = "RekenScan Basis", APP_VERSION = "1.0.0";
  var DEFAULT_SETTINGS = {
    passPct: 55,
    // vanaf dit percentage goed is een lesdeel of hoofdstuk "voldoende"
    minChaptersReferral: 2,
    // vanaf zoveel hoofdstukken met hardnekkige problemen: advies voorleggen aan de orthopedagoog
    fluencyDefault: 6
    // seconden: binnen deze tijd goed = "vlot" bij automatiseringsopgaven
  }, hex = (n) => [...globalThis.crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, "0")).join(""), cleanStudentCode = (s) => String(s || "").toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 12);
  function newStudentCode() {
    return `LL-${[...globalThis.crypto.getRandomValues(new Uint8Array(4))].map((b) => b % 10).join("")}`;
  }
  function newDossier(studentCode, slot, settings = DEFAULT_SETTINGS) {
    return {
      app: APP,
      schema: 1,
      appVersion: APP_VERSION,
      id: `D-${hex(6)}`,
      studentCode: cleanStudentCode(studentCode),
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      teacherSlots: slot ? [slot] : [],
      settings: { ...settings },
      voormeting: null,
      weeks: [],
      nameting: null,
      current: null
    };
  }
  function isDossier(d) {
    return d && d.app === APP && d.schema === 1 && typeof d.id == "string" && Array.isArray(d.weeks);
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
    slot && !d.teacherSlots.includes(slot) && d.teacherSlots.push(slot);
  }
  var pad2 = (n) => String(n).padStart(2, "0");
  function fileName(d, kind, week = null) {
    let code = d.studentCode || "leerling", day = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    return kind === "voormeting" ? `RekenScan_${code}_01_voormeting.pdf` : kind === "week" ? `RekenScan_${code}_${pad2(week + 1)}_week${pad2(week)}.pdf` : kind === "nameting" ? `RekenScan_${code}_12_nameting.pdf` : kind === "eind" ? `RekenScan_${code}_13_eindrapport.pdf` : `RekenScan_${code}_tussenstand_${day}.pdf`;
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
  var ROUND_SIZE = 10, MAX_WAYS = 3, now = () => (/* @__PURE__ */ new Date()).toISOString();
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
    hardnekkig: { label: "Hardnekkig", tone: "bad", text: "Een lesdeel bleef onder de grens na drie manieren van uitleg, en bij de nameting nog steeds onder de grens." },
    onbekend: { label: "Onbekend", tone: "neutral", text: "Niet alle gegevens zijn er." }
  };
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
    let bestWay = [1, 2, 3].sort((a, b) => help[b] - help[a])[0], growth = vm && nm ? { vm: vm.pct, nm: nm.pct, delta: nm.pct - vm.pct } : null, auto = nm ? { ...nm.speed, signal: nm.speed.n > 0 && nm.speed.vlotPct < s.passPct } : null, complete = missing.length === 0, outcome = "onvolledig";
    complete && (outcome = hardnekkig.length >= s.minChaptersReferral ? "voorleggen" : "doorgaan");
    let list = (arr) => arr.map((c) => `${c.nr}. ${c.title}`).join(", "), title, text, nextSteps = [];
    if (outcome === "onvolledig")
      title = "Nog geen eindadvies", text = `Er ontbreken nog gegevens: ${missing.join(", ")}. Een eindadvies is pas mogelijk na de voormeting, tien weken begeleiding en de nameting.`;
    else if (outcome === "voorleggen")
      title = "Advies: bespreek de leerling met de orthopedagoog", text = `Na tien weken gerichte begeleiding blijven de problemen in ${hardnekkig.length} hoofdstukken bestaan: ${list(hardnekkig)}. Ook na drie manieren van uitleg bleef de leerling hier onder de grens, en bij de nameting nog steeds. Dit zijn signalen van hardnekkige rekenproblemen. Of er sprake is van dyscalculie, beoordeelt de orthopedagoog.`, nextSteps.push("Bespreek dit eindrapport met de orthopedagoog van school."), nextSteps.push("Geef ook mee: de 12 PDF-bestanden (voormeting, week 1 tot en met 10, nameting), uitslagen van genormeerde toetsen (bijvoorbeeld uit het leerlingvolgsysteem) en uw eigen observaties."), nextSteps.push("Bespreek de uitkomst met de leerling en de ouders. Extern onderzoek gebeurt alleen met hun toestemming."), nextSteps.push(`Ga intussen door met begeleiding. De manier van uitleg die het vaakst hielp: ${WAYS[bestWay].name.toLowerCase()}.`);
    else {
      title = "Advies: ga door met de begeleiding \u2013 waarschijnlijk een rekenachterstand", text = hardnekkig.length ? `Alleen in hoofdstuk ${list(hardnekkig)} blijven de problemen bestaan. In de andere hoofdstukken leert de leerling van de uitleg en de oefening. Dat past eerder bij een rekenachterstand dan bij hardnekkige problemen.` : "De leerling leert van de uitleg en de oefening: er zijn geen hoofdstukken waarin de problemen na drie manieren van uitleg \xE9n bij de nameting blijven bestaan. Dat past bij een rekenachterstand.";
      let focus = [...hardnekkig, ...unstable];
      focus.length && nextSteps.push(`Plan een nieuwe periode begeleiding met extra aandacht voor: ${list(focus)}.`), nextSteps.push(`Gebruik vooral de manier van uitleg die het vaakst hielp: ${WAYS[bestWay].name.toLowerCase()}.`), nextSteps.push("Blijven de problemen na een volgende periode bestaan? Bespreek de leerling dan alsnog met de orthopedagoog.");
    }
    let reasons = [];
    complete && (reasons.push(`Hoofdstukken met hardnekkige problemen: ${hardnekkig.length ? list(hardnekkig) : "geen"}. Werkafspraak: vanaf ${s.minChaptersReferral} hoofdstukken is het advies "bespreek met de orthopedagoog".`), unstable.length && reasons.push(`Nog niet stabiel (in de les gehaald, bij de nameting onder ${s.passPct}%): ${list(unstable)}.`), growth && reasons.push(`Totaal goed: ${growth.vm}% bij de voormeting en ${growth.nm}% bij de nameting (${growth.delta >= 0 ? "+" : ""}${growth.delta} procentpunten).`), reasons.push(`Lesdelen: ${help[1]} gehaald met de eerste uitleg, ${help[2]} met de tweede, ${help[3]} met de derde, ${help.none} niet gehaald na drie manieren (van de ${help.total}).`), auto && auto.n && reasons.push(`Automatiseren bij de nameting: ${auto.vlot} van de ${auto.n} opgaven goed \xE9n vlot (binnen de tijd), ${auto.traag} goed maar traag, ${auto.fout} fout.${auto.signal ? " Opvallend: minder dan " + s.passPct + "% goed \xE9n vlot." : ""}`), nm && reasons.push(`Opgaven op niveau 1F: ${nm.byRef["1F"].pct ?? "\u2013"}% goed; op niveau 2F (het niveau dat in het vmbo wordt verwacht): ${nm.byRef["2F"].pct ?? "\u2013"}% goed. Deze niveau-indeling is een inschatting.`));
    let cautions = [
      "Dit advies is geen diagnose. Alleen een psycholoog of orthopedagoog met een erkende registratie in de psychodiagnostiek mag dyscalculie vaststellen.",
      'Voor het criterium "ernst" zijn genormeerde toetsen nodig (vergelijking met leeftijdsgenoten). Die zitten niet in RekenScan Basis.',
      `De grens van ${s.passPct}% en de regel "vanaf ${s.minChaptersReferral} hoofdstukken" zijn werkafspraken van de school. De bronnen geven hiervoor geen getal.`,
      "Tien weken is een korte periode. Op sommige scholen is een half jaar gespecialiseerde hulp een voorwaarde voor doorverwijzing.",
      "De voormeting en de nameting hebben 6 vragen per hoofdstuk. Kleine verschillen zeggen daarom weinig.",
      "De opgaven zijn zelf gemaakt op basis van de SLO-doelen. Ze zijn niet genormeerd en niet wetenschappelijk onderzocht."
    ];
    return { complete, missing, outcome, title, text, nextSteps, reasons, cautions, basis: [
      { text: "Een diagnosticus kijkt naar drie criteria: ernst, achterstand en didactische resistentie (de problemen blijven, ook na goede hulp).", sources: ["ddg", "vanluit", "frontiers"] },
      { text: "Het verschil tussen ernstige rekenproblemen en dyscalculie zit vooral in de hardnekkigheid.", sources: ["erwd", "lentiz"] },
      { text: "RekenScan Basis kijkt naar didactische resistentie: wordt de leerling beter na tien weken gerichte uitleg en oefening (begeleiding buiten de klas, ondersteuningsniveau 3)?", sources: ["erwd", "zorgplan"] },
      { text: "Elk lesdeel wordt tot drie keer anders uitgelegd, volgens het handelingsmodel: in stappen (formeel), met een model en met iets uit het dagelijks leven (concreet).", sources: ["erwd"] },
      { text: "De hoofdstukken en lesdoelen volgen de SLO-doelenlijsten voor vmbo-bb/kb en het referentiekader rekenen (vmbo: niveau 2F).", sources: ["slo", "refkader", "rijksoverheid"] },
      { text: "Een tekort aan automatisering en een traag rekenleerproces horen bij de kenmerken van dyscalculie. Daarom kijkt RekenScan ook naar de tijd per vraag.", sources: ["nassau", "nds"] },
      { text: "Ernst wordt vastgesteld met genormeerde toetsen. Dat doet RekenScan niet; dat hoort bij de orthopedagoog.", sources: ["rug"] },
      { text: "Alleen een bevoegde psycholoog of orthopedagoog stelt dyscalculie vast en geeft een verklaring af.", sources: ["hooghuis"] },
      { text: "Op sommige scholen is weinig vooruitgang na een half jaar gespecialiseerde hulp een voorwaarde voor doorverwijzing.", sources: ["durendael"] }
    ], chapters, hardnekkig: hardnekkig.map((c) => c.nr), unstable: unstable.map((c) => c.nr), growth, auto, help, vm, nm, settings: s, pctFn: pct };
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
  }), EXTRA = "\u20AC\u201A\u0192\u201E\u2026\u2020\u2021\u02C6\u2030\u0160\u2039\u0152\u017D\u2018\u2019\u201C\u201D\u2022\u2013\u2014\u02DC\u2122\u0161\u203A\u0153\u017E\u0178", MAP = { "\u2212": "-", "\u2265": ">=", "\u2264": "<=", "\u2713": "v", "\u2715": "x", "\u2717": "x", "\u2192": "->", "\u2190": "<-", "\u2248": "~", "\u202F": " ", "\xA0": " ", "\xB7": "\xB7" };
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
  function header(w, title, d, subtitle) {
    w.page.drawRectangle({ x: 0, y: w.H - 86, width: w.W, height: 86, color: colors().brand }), w.textAt(title, w.M, w.H - 28, { size: 18, font: "bold", color: colors().white }), w.textAt(subtitle, w.M, w.H - 54, { size: 10.5, color: hex2("#d5deea") });
    let right = `${APP} \xB7 VERTROUWELIJK`;
    w.textAt(right, w.W - w.M - w.tw(right, 8.5, "bold"), w.H - 28, { size: 8.5, font: "bold", color: hex2("#fab219") });
    let made = `Gemaakt op ${fmtDate((/* @__PURE__ */ new Date()).toISOString())}`;
    w.textAt(made, w.W - w.M - w.tw(made, 8.5), w.H - 44, { size: 8.5, color: hex2("#d5deea") }), w.y = w.H - 102, w.box(`Dit rapport is geen diagnose. RekenScan Basis is een hulpmiddel voor begeleiding en signalering. De opgaven zijn zelf gemaakt op basis van de doelen van SLO; ze zijn niet genormeerd. Alleen een psycholoog of orthopedagoog met een erkende registratie mag dyscalculie vaststellen. Werkafspraken van de school: een lesdeel of hoofdstuk is voldoende vanaf ${d.settings.passPct}% goed.`, { size: 8.4 });
  }
  var teachers = (d) => d.teacherSlots.length ? d.teacherSlots.map((s) => s === 0 ? "beheer" : `nr. ${s}`).join(", ") : "\u2013";
  function testReport(w, d, kind) {
    let t = d[kind], s = summarizeTest(t), isNa = kind === "nameting", vm = isNa && d.voormeting ? summarizeTest(d.voormeting) : null;
    w.heading("1. Samenvatting"), w.kv([["Leerlingcode", d.studentCode], ["Datum", fmtDate(t.finishedAt)], ["Aantal vragen", String(s.n)], ["Goed", `${s.correct} van ${s.n} (${s.pct}%)`], ['"Ik weet het niet"', String(s.dontKnow)], ["Werktijd", fmtMin(s.durationMs)], ["Middelste tijd per vraag", fmtSec(s.medianMs)], ["Docentcode", teachers(d)]]), isNa && vm && w.para(`Bij de voormeting had de leerling ${vm.correct} van de ${vm.n} goed (${vm.pct}%). Nu ${s.correct} van de ${s.n} (${s.pct}%). Verschil: ${s.pct - vm.pct >= 0 ? "+" : ""}${s.pct - vm.pct} procentpunten. De nameting is een gelijkwaardige versie van de voormeting: dezelfde soort vragen, andere getallen.`), w.heading("2. Resultaten per hoofdstuk", 1, 120);
    let pass = d.settings.passPct;
    isNa && vm ? (w.table(
      [{ label: "Hoofdstuk", w: 0.42 }, { label: "Voormeting", w: 0.14, align: "right" }, { label: "Nameting", w: 0.14, align: "right" }, { label: "Verschil", w: 0.12, align: "right" }, { label: "Nameting", w: 0.18 }],
      s.chapters.map((c, i) => [`${c.nr}. ${c.title}`, `${vm.chapters[i].correct}/6 (${vm.chapters[i].pct}%)`, `${c.correct}/6 (${c.pct}%)`, `${c.pct - vm.chapters[i].pct >= 0 ? "+" : ""}${c.pct - vm.chapters[i].pct}`, { text: c.pct >= pass ? "voldoende" : "onder de grens", dot: c.pct >= pass ? colors().good : colors().bad }])
    ), chapterBars(w, s.chapters.map((c) => `${c.nr}. ${c.title}`), [{ name: "Voormeting", color: colors().nul, values: vm.chapters.map((c) => c.pct) }, { name: "Nameting", color: colors().eind, values: s.chapters.map((c) => c.pct) }], pass)) : (w.table(
      [{ label: "Hoofdstuk", w: 0.46 }, { label: "Goed", w: 0.12, align: "right" }, { label: "%", w: 0.1, align: "right" }, { label: "Middelste tijd", w: 0.14, align: "right" }, { label: "Uitslag", w: 0.18 }],
      s.chapters.map((c) => [`${c.nr}. ${c.title}`, `${c.correct} van ${c.n}`, `${c.pct}%`, fmtSec(c.medianMs), { text: c.pct >= pass ? "voldoende" : "onder de grens", dot: c.pct >= pass ? colors().good : colors().bad }])
    ), chapterBars(w, s.chapters.map((c) => `${c.nr}. ${c.title}`), [{ name: "Percentage goed", color: colors().series, values: s.chapters.map((c) => c.pct) }], pass)), w.para("Per hoofdstuk zijn er 6 vragen. E\xE9n vraag meer of minder goed is al 17 procentpunten verschil: kijk daarom vooral naar grote verschillen.", { size: 8, color: colors().muted }), w.heading("3. Automatiseren: goed en vlot?");
    let sp = s.speed;
    sp.n ? (w.para(`Bij ${sp.n} opgaven (tafels, optellen en aftrekken) telt ook de snelheid. Goed \xE9n vlot: ${sp.vlot}. Goed maar traag: ${sp.traag}. Fout: ${sp.fout}.`), w.para(`"Vlot" betekent: goed binnen ${d.settings.fluencyDefault} seconden (bij grotere sommen iets langer). Dit is een werkafspraak. Een tekort aan automatisering hoort bij de kenmerken van dyscalculie ${ref("nassau", "nds")}, maar \xE9\xE9n meting zegt weinig.`, { size: 8.4, color: colors().text2 })) : w.para("Geen automatiseringsopgaven."), w.heading("4. Niveau 1F en 2F (indicatie)"), w.para(`Opgaven op niveau 1F: ${s.byRef["1F"].correct} van ${s.byRef["1F"].n} goed (${pctT(s.byRef["1F"].pct)}). Opgaven op niveau 2F: ${s.byRef["2F"].correct} van ${s.byRef["2F"].n} goed (${pctT(s.byRef["2F"].pct)}). In het vmbo wordt rekenniveau 2F verwacht ${ref("rijksoverheid")}. De indeling van de opgaven in 1F en 2F is een inschatting van de makers en niet onderzocht.`), w.heading("5. Foutsoorten"), errorsTable(w, s.errors), t.note && (w.heading("6. Opmerking van de docent"), w.para(t.note)), answersAppendix(w, t.items), sourcesSection(w, ["slo", "refkader", "rijksoverheid", "erwd", "nassau", "nds"]);
  }
  function weekReport(w, d, week) {
    let ch = CHAPTERS.find((c) => c.nr === week.chapter), s = summarizeWeek(week), pass = d.settings.passPct;
    w.heading("1. Samenvatting"), w.kv([["Leerlingcode", d.studentCode], ["Datum", fmtDate(week.finishedAt)], ["Hoofdstuk", `${ch.nr}. ${ch.title}`], ["Lesdelen gehaald", `${week.parts.filter((p) => p.mastered).length} van ${week.parts.length}`], ["Vragen gemaakt", String(s.questions)], ["Goed", `${s.correct} (${s.pct}%)`], ["Werktijd", fmtMin(s.durationMs)], ["Middelste tijd per vraag", fmtSec(s.medianMs)]]);
    let notM = week.parts.filter((p) => !p.mastered), later = week.parts.filter((p) => p.mastered && p.masteredWay > 1), summary = [];
    !notM.length && !later.length && summary.push("Alle lesdelen gehaald met de eerste uitleg."), later.length && summary.push(`Gehaald na een andere uitleg: ${later.map((p) => `${p.part} (manier ${p.masteredWay})`).join(", ")}.`), notM.length && summary.push(`Nog niet gehaald na drie manieren van uitleg: ${notM.map((p) => `${p.part} ${p.title}`).join(", ")}. Hier is extra aandacht nodig.`), w.box(summary.join(" "), { title: "Wat zien we deze week?", size: 9 }), w.heading("2. Lesdelen en manieren van uitleg", 1, 80);
    let cell = (p, k) => {
      let r = p.rounds.find((x) => x.way === k);
      return r ? `${r.correct}/${r.n} (${r.pct}%)` : "\u2013";
    };
    w.table(
      [{ label: "Lesdeel", w: 0.34 }, { label: "Manier 1", w: 0.13, align: "right" }, { label: "Manier 2", w: 0.13, align: "right" }, { label: "Manier 3", w: 0.13, align: "right" }, { label: "Resultaat", w: 0.27 }],
      s.parts.map((p) => [`${p.id} ${p.title}`, cell(p, 1), cell(p, 2), cell(p, 3), { text: p.mastered ? `gehaald (manier ${p.masteredWay})` : "niet gehaald", dot: p.mastered ? p.masteredWay === 1 ? colors().good : colors().warn : colors().bad }])
    ), w.para(`Manier 1 = ${WAYS[1].name.toLowerCase()}, manier 2 = ${WAYS[2].name.toLowerCase()}, manier 3 = ${WAYS[3].name.toLowerCase()} (handelingsmodel ${ref("erwd")}). Een lesdeel is gehaald vanaf ${pass}% goed (werkafspraak). Na drie manieren gaat de leerling altijd door naar het volgende lesdeel.`, { size: 8.2, color: colors().text2 }), w.heading("3. Welke uitleg hielp?"), w.para(`Gehaald met manier 1: ${s.helped[1]} \xB7 met manier 2: ${s.helped[2]} \xB7 met manier 3: ${s.helped[3]} \xB7 niet gehaald: ${s.helped.none}.`), w.heading("4. Tijd"), w.para(`De leerling werkte ${fmtMin(s.durationMs)} aan de vragen. De middelste tijd per vraag was ${fmtSec(s.medianMs)}.`), s.slowest.length && (w.para("De drie vragen waar de leerling het langst over deed:", { size: 9 }), w.bullets(s.slowest.map((it) => `"${it.prompt}" \u2013 ${fmtSec(it.timeMs)} (${it.correct ? "goed" : "fout"})`), { size: 8.6 })), s.speed.n && w.para(`Automatiseren: ${s.speed.vlot} van de ${s.speed.n} opgaven goed \xE9n vlot, ${s.speed.traag} goed maar traag, ${s.speed.fout} fout.`, { size: 9 }), w.heading("5. Foutsoorten"), errorsTable(w, s.errors), week.note && (w.heading("6. Opmerking van de docent"), w.para(week.note)), answersAppendix(w, week.parts.flatMap((p) => p.rounds.flatMap((r) => r.items)), "Bijlage: alle antwoorden van deze week"), sourcesSection(w, ["slo", "refkader", "erwd", "nassau"], [`Dit hoofdstuk: ${chapterSource(ch)}`]);
  }
  function finalReport(w, d) {
    let a = assess(d), pass = d.settings.passPct, tone = a.outcome === "voorleggen" ? [colors().badBg, colors().badBorder] : a.outcome === "doorgaan" ? [colors().goodBg, colors().goodBorder] : [colors().noteBg, colors().noteBorder];
    w.box(a.text, { title: a.title, bg: tone[0], border: tone[1], size: 9.6 }), a.nextSteps.length && (w.heading("Volgende stappen"), w.bullets(a.nextSteps)), w.heading("1. Overzicht per hoofdstuk", 1, 120), w.table(
      [{ label: "Hoofdstuk", w: 0.34 }, { label: "Voormeting", w: 0.12, align: "right" }, { label: "Lesdelen niet gehaald", w: 0.18 }, { label: "Nameting", w: 0.12, align: "right" }, { label: "Uitkomst", w: 0.24 }],
      a.chapters.map((c) => [`${c.nr}. ${c.title}`, pctT(c.vm), c.notMastered.length ? c.notMastered.join(", ") : "geen", pctT(c.nm), { text: STATUS[c.status].label, dot: colors()[STATUS[c.status].tone] }])
    ), w.bullets(Object.entries(STATUS).filter(([k]) => k !== "onbekend").map(([, v]) => `${v.label}: ${v.text}`), { size: 8.2, color: colors().text2 }), a.vm && a.nm && chapterBars(w, a.chapters.map((c) => `${c.nr}. ${c.title}`), [{ name: "Voormeting", color: colors().nul, values: a.chapters.map((c) => c.vm) }, { name: "Nameting", color: colors().eind, values: a.chapters.map((c) => c.nm) }], pass), a.reasons.length && (w.heading("2. Waarom dit advies?"), w.bullets(a.reasons)), w.heading("3. Wat kan RekenScan Basis wel en niet beoordelen?", 1, 90), w.para(`Een diagnosticus kijkt naar drie criteria ${ref("ddg", "vanluit")}. RekenScan Basis levert alleen informatie voor \xE9\xE9n daarvan echt aan:`), w.table([{ label: "Criterium", w: 0.22 }, { label: "Wat betekent het?", w: 0.4 }, { label: "RekenScan Basis", w: 0.38 }], [
      [{ text: "Ernst", bold: !0 }, `Zeer zwak vergeleken met leeftijdsgenoten op genormeerde toetsen ${ref("rug")}.`, "Niet: de opgaven zijn niet genormeerd. Gebruik uitslagen van genormeerde toetsen."],
      [{ text: "Achterstand", bold: !0 }, `Duidelijk achter op wat verwacht wordt; in het vmbo is dat niveau 2F ${ref("rijksoverheid")}.`, "Alleen een indicatie: resultaten op opgaven van niveau 1F en 2F."],
      [{ text: "Didactische resistentie", bold: !0 }, `De problemen blijven, ook na gerichte hulp ${ref("erwd")}.`, "Ja: tien weken begeleiding, elk lesdeel tot drie manieren van uitleg, voor- en nameting."]
    ]), w.heading("4. Let op"), w.bullets(a.cautions, { size: 8.8 }), w.heading("5. Werkafspraken van de school"), w.kv([["Grens voldoende", `${pass}% goed`], ['Advies "orthopedagoog"', `vanaf ${d.settings.minChaptersReferral} hoofdstukken hardnekkig`], ["Vlot (automatiseren)", `goed binnen ${d.settings.fluencyDefault} seconden`], ["Manieren van uitleg", "maximaal 3 per lesdeel"]]), w.heading("6. Volledigheid");
    let steps = [["Voormeting", d.voormeting?.finishedAt], ...Array.from({ length: 10 }, (_, i) => [`Week ${i + 1} (${CHAPTERS[i].title})`, d.weeks.find((x) => x.week === i + 1)?.finishedAt]), ["Nameting", d.nameting?.finishedAt]];
    w.table([{ label: "Onderdeel", w: 0.6 }, { label: "Datum", w: 0.4 }], steps.map(([k, v]) => [k, v ? fmtDate(v) : { text: "ontbreekt", dot: colors().bad }]), { size: 8 }), w.heading("7. Waarop is dit advies gebaseerd?", 1, 60), w.bullets(a.basis.map((b) => `${b.text} ${ref(...b.sources)}`), { marker: (i) => `${i + 1}.`, indent: 16, size: 9 }), sourcesSection(w, SOURCES.map((s) => s.key));
  }
  function progressReport(w, d) {
    let cur = d.current, what = cur.type === "week" ? `week ${cur.week} (${CHAPTERS.find((c) => c.nr === cur.chapter)?.title})` : cur.type;
    w.box(`De leerling is bezig met ${what}. Kies deze PDF op de website bij "Verder met een leerling" om verder te gaan waar de leerling was gebleven.`, { title: "Tussenstand", size: 9.5 }), w.kv([["Leerlingcode", d.studentCode], ["Opgeslagen op", fmtDate((/* @__PURE__ */ new Date()).toISOString())], ["Voormeting", d.voormeting ? "klaar" : "nog niet"], ["Weken klaar", String(d.weeks.length)], ["Nameting", d.nameting ? "klaar" : "nog niet"]]), cur.type === "week" ? w.para(`In deze week: ${cur.parts.length} lesdeel/lesdelen afgerond. De leerling is bij lesdeel ${cur.partIndex + 1} van 4.`) : w.para(`De leerling heeft ${cur.index} van de ${cur.ids.length} vragen gemaakt.`), sourcesSection(w, ["slo", "erwd"]);
  }
  var TITLES = { voormeting: "Voormeting", nameting: "Nameting", eind: "Eindrapport en advies", tussenstand: "Tussenstand" };
  async function buildPdf(d, kind, { week = null } = {}) {
    let { PDFDocument, StandardFonts } = lib(), doc = await PDFDocument.create(), fonts = { regular: await doc.embedFont(StandardFonts.Helvetica), bold: await doc.embedFont(StandardFonts.HelveticaBold) }, wk = kind === "week" ? d.weeks.find((x) => x.week === week) : null, ch = wk ? CHAPTERS.find((c) => c.nr === wk.chapter) : null, title = kind === "week" ? `Week ${week}: ${ch.title}` : TITLES[kind];
    doc.setTitle(clean(`${APP} \u2013 ${title} \u2013 ${d.studentCode}`)), doc.setSubject("Rekenontwikkeling (vertrouwelijk). Geen diagnose."), doc.setKeywords([APP, kind, d.id]), doc.setCreator(`${APP} ${APP_VERSION}`), doc.setProducer(`${APP} (pdf-lib)`), doc.setLanguage("nl-NL");
    let w = new Writer(doc, fonts);
    return header(w, title, d, `Leerling ${d.studentCode} \xB7 docentcode ${teachers(d)}`), kind === "voormeting" || kind === "nameting" ? testReport(w, d, kind) : kind === "week" ? weekReport(w, d, wk) : kind === "eind" ? finalReport(w, d) : progressReport(w, d), w.footers(`${APP} \xB7 Leerling ${d.studentCode} \xB7 ${title} \xB7 Vertrouwelijk`), await doc.attach(new TextEncoder().encode(JSON.stringify(d)), DATA_FILE, { mimeType: "application/json", description: `Gegevens van ${APP}: nodig om met deze leerling verder te gaan.`, creationDate: /* @__PURE__ */ new Date(), modificationDate: /* @__PURE__ */ new Date() }), doc.save();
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
  var main = document.getElementById("main"), S = { session: null, content: null, idx: null, dossier: null, view: "home", data: {}, item: null, shownAt: 0, order: [], nlValue: null, feedback: null, unsaved: !1, busy: !1 }, SESSION_KEY = "rsb-sessie", WORK_KEY = "rsb-werk";
  function saveSession() {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ role: S.session.role, slot: S.session.slot, key: b64(S.session.contentKey), codes: S.session.codes || null }));
    } catch {
    }
  }
  function saveWork() {
    try {
      S.dossier ? sessionStorage.setItem(WORK_KEY, JSON.stringify({ dossier: S.dossier, unsaved: S.unsaved, view: S.view, data: S.data })) : sessionStorage.removeItem(WORK_KEY);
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
  function renderHeader() {
    let right = document.getElementById("header-right");
    if (!S.session) {
      right.innerHTML = '<a href="#" data-action="go" data-view="bronnen">Hulp &amp; bronnen</a>';
      return;
    }
    let who = S.session.role === "beheer" ? "Beheerder" : `Docentcode nr. ${S.session.slot}`;
    right.innerHTML = `<span class="who">${esc(who)}</span><a href="#" data-action="go" data-view="bronnen">Hulp &amp; bronnen</a><button class="btn btn-ghost btn-sm" data-action="logout">Uitloggen</button>`;
  }
  var VIEWS = {
    home() {
      return `<section class="hero"><h1>RekenScan Basis</h1>
      <p class="lead">Tien weken rekenen oefenen, met een voormeting en een nameting. Voor vmbo-leerlingen die al lang moeite hebben met rekenen.</p></section>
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
          <ol class="steps"><li><strong>Voormeting:</strong> 60 vragen, ongeveer 50 minuten.</li><li><strong>Tien weken:</strong> elke week \xE9\xE9n hoofdstuk in 4 lesdelen. Elk lesdeel: uitleg en 10 vragen. Minder dan ${DEFAULT_SETTINGS.passPct}% goed? Dan volgt uitleg op een andere manier (maximaal 3 manieren).</li><li><strong>Nameting:</strong> 60 vragen, gelijkwaardig aan de voormeting.</li><li><strong>Eindbeoordeling:</strong> advies voor de school.</li></ol>
          <p>Na elk onderdeel krijgt de docent een PDF. <strong>De website bewaart niets over leerlingen.</strong></p>
          <p><a href="#" data-action="go" data-view="bronnen">Waarop is RekenScan Basis gebaseerd?</a></p></section>
      </div>
      ${notice("RekenScan Basis stelt <strong>geen diagnose</strong>. Het geeft een advies aan de school. Alleen een psycholoog of orthopedagoog met een erkende registratie mag dyscalculie vaststellen.", "neutral")}`;
    },
    bronnen() {
      let rows = CHAPTERS.map((c) => `<tr><th scope="row">${c.nr}. ${esc(c.title)}</th><td>${c.parts.map((p) => `${esc(p.id)} ${esc(p.title)}`).join("<br>")}</td><td>${esc(c.slo)}<br><span class="muted small">Domein: ${esc(c.domain)}</span></td></tr>`).join("");
      return `<h1>Hulp &amp; bronnen</h1>
      <section class="card"><h2>Waarvoor is RekenScan Basis?</h2>
        <p>RekenScan Basis helpt bij \xE9\xE9n vraag: <strong>gaat deze leerling vooruit als hij of zij tien weken gerichte uitleg en oefening krijgt?</strong> Blijft vooruitgang uit, ondanks goede hulp, dan zijn de problemen hardnekkig. Het verschil tussen ernstige rekenproblemen en dyscalculie zit vooral in die hardnekkigheid <a href="#bron-${src("erwd").id}">[${src("erwd").id}]</a> <a href="#bron-${src("lentiz").id}">[${src("lentiz").id}]</a>.</p>
        <p>Het programma geeft aan het eind een <strong>advies</strong>: doorgaan met begeleiding (waarschijnlijk een rekenachterstand), of de leerling bespreken met de orthopedagoog (signalen van hardnekkige problemen). De orthopedagoog beoordeelt. Alleen een psycholoog of orthopedagoog met een erkende registratie mag dyscalculie vaststellen <a href="#bron-${src("hooghuis").id}">[${src("hooghuis").id}]</a>.</p></section>
      <section class="card"><h2>De drie criteria</h2>
        <p>Een diagnosticus kijkt naar drie criteria: <strong>ernst</strong>, <strong>achterstand</strong> en <strong>didactische resistentie</strong> <a href="#bron-${src("ddg").id}">[${src("ddg").id}]</a> <a href="#bron-${src("vanluit").id}">[${src("vanluit").id}]</a>.</p>
        <ul><li><strong>Ernst</strong> wordt vastgesteld met genormeerde toetsen <a href="#bron-${src("rug").id}">[${src("rug").id}]</a>. Dat doet RekenScan Basis niet.</li>
        <li><strong>Achterstand:</strong> RekenScan Basis geeft alleen een indicatie (opgaven op niveau 1F en 2F; in het vmbo wordt 2F verwacht <a href="#bron-${src("rijksoverheid").id}">[${src("rijksoverheid").id}]</a>).</li>
        <li><strong>Didactische resistentie:</strong> hier gaat RekenScan Basis over. Tien weken begeleiding, elk lesdeel tot drie manieren van uitleg, met een voormeting en een nameting.</li></ul></section>
      <section class="card"><h2>De tien hoofdstukken</h2>
        <p>Elke week is \xE9\xE9n hoofdstuk. De hoofdstukken en lesdoelen volgen de doelenlijsten van SLO voor vmbo-bb/kb <a href="#bron-${src("slo").id}">[${src("slo").id}]</a> en de domeinen van het referentiekader rekenen <a href="#bron-${src("refkader").id}">[${src("refkader").id}]</a>.</p>
        <div class="table-wrap"><table class="table"><thead><tr><th scope="col">Hoofdstuk</th><th scope="col">Lesdelen</th><th scope="col">Bron</th></tr></thead><tbody>${rows}</tbody></table></div>
        <p class="small muted">Meetkunde (SLO-doelenlijst 10: kaarten, aanzichten, symmetrie) zit niet in deze tien weken.</p></section>
      <section class="card"><h2>Drie manieren van uitleg</h2>
        <p>De uitleg volgt het handelingsmodel uit het Protocol ERWD <a href="#bron-${src("erwd").id}">[${src("erwd").id}]</a>. Lukt het niet met de eerste uitleg, dan komt er een uitleg op een ander niveau:</p>
        <ol>${[1, 2, 3].map((k) => `<li><strong>${esc(WAYS[k].name)}</strong> \u2013 ${esc(WAYS[k].level)}.</li>`).join("")}</ol>
        <p>Bij manier 3 krijgt de docent een tip om het samen met echt materiaal te doen (informeel handelen).</p></section>
      <section class="card"><h2>Werkafspraken</h2>
        <p>De bronnen geven geen vaste getallen. Daarom gebruikt RekenScan Basis deze werkafspraken van de school. Ze staan ook in elk rapport.</p>
        <ul><li>Een lesdeel of hoofdstuk is voldoende vanaf <strong>${DEFAULT_SETTINGS.passPct}%</strong> goed.</li>
        <li>Advies "bespreek met de orthopedagoog": vanaf <strong>${DEFAULT_SETTINGS.minChaptersReferral}</strong> hoofdstukken met hardnekkige problemen (een lesdeel na drie manieren niet gehaald \xE9n bij de nameting onder de grens).</li>
        <li>Automatiseren: "vlot" is goed binnen <strong>${DEFAULT_SETTINGS.fluencyDefault} seconden</strong> (bij grotere sommen iets langer).</li></ul></section>
      <section class="card"><h2>Privacy</h2>
        <ul><li>De website bewaart niets over leerlingen. Er is geen server die gegevens ontvangt.</li>
        <li>Gebruik een <strong>leerlingcode</strong>, geen naam. Schrijf zelf op welke leerling bij welke code hoort.</li>
        <li>De resultaten staan in de PDF's. Bewaar die op een veilige plek van school (niet op een USB-stick).</li>
        <li>Tijdens het werk houdt de browser een tijdelijke kopie bij, zodat er niets verloren gaat als de pagina per ongeluk herlaadt. Die kopie verdwijnt als u uitlogt of het tabblad sluit.</li></ul></section>
      <section class="card" id="bronnen"><h2>Bronnen</h2><ol class="sources">${SOURCES.map((s) => `<li id="bron-${s.id}">${esc(s.text)}${s.url ? ` <a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.url)}</a>` : ""}</li>`).join("")}</ol>
        <p class="small muted">De links zijn gecontroleerd in november 2026. ${APP} versie ${APP_VERSION}.</p></section>
      <p><button class="btn btn-secondary" data-action="go" data-view="${S.session ? "start" : "home"}">Terug</button></p>`;
    },
    start() {
      let resume = "";
      if (S.dossier) {
        let st = nextStep(S.dossier);
        resume = `<section class="card card-accent"><h2>U was bezig met leerling ${esc(S.dossier.studentCode)}</h2>
        <p>${S.unsaved ? "<strong>Let op:</strong> de laatste PDF is nog niet gedownload." : `Volgende stap: ${esc(stepLabel(st))}.`}</p>
        <div class="btn-row"><button class="btn btn-primary" data-action="open-dossier">Verder met ${esc(S.dossier.studentCode)}</button><button class="btn btn-ghost" data-action="close-dossier">Sluiten</button></div></section>`;
      }
      return `<h1>Start</h1>${resume}
      <div class="grid2">
        <section class="card"><h2>Nieuwe leerling</h2>
          <form data-form="new-student" class="form" autocomplete="off">
            <label for="sc">Leerlingcode</label>
            <div class="input-row"><input id="sc" name="code" maxlength="12" placeholder="bijvoorbeeld LL-4821" required spellcheck="false"><button class="btn btn-secondary" type="button" data-action="make-code">Maak een code</button></div>
            <p class="small muted">Gebruik geen naam. Schrijf zelf op welke leerling bij deze code hoort.</p>
            <button class="btn btn-primary" type="submit">Start de voormeting</button>
          </form></section>
        <section class="card"><h2>Verder met een leerling</h2>
          <p>Kies de <strong>laatste PDF</strong> van de leerling. Daarin staat alles wat de leerling al heeft gedaan.</p>
          <label for="f-continue">Laatste PDF van de leerling</label><input id="f-continue" class="file" type="file" accept="application/pdf,.pdf" data-file="continue">
          <p class="form-error" id="continue-error" aria-live="polite"></p></section>
        <section class="card"><h2>Eindbeoordeling</h2>
          <p>Kies de PDF's van \xE9\xE9n leerling: voormeting, week 1 tot en met 10 en nameting (12 bestanden). Het programma geeft dan een advies.</p>
          <label for="f-final">De PDF's van de leerling (meerdere tegelijk kiezen mag)</label><input id="f-final" class="file" type="file" accept="application/pdf,.pdf" multiple data-file="final">
          <p class="form-error" id="final-error" aria-live="polite"></p></section>
        ${S.session.role === "beheer" ? '<section class="card"><h2>Beheer</h2><p>Bekijk de docentcodes en geef elke docent een eigen code.</p><button class="btn btn-secondary" data-action="go" data-view="beheer">Docentcodes</button></section>' : ""}
      </div>`;
    },
    dossier() {
      let d = S.dossier, st = nextStep(d), rows = [["Voormeting", d.voormeting?.finishedAt], ...Array.from({ length: 10 }, (_, i) => [`Week ${i + 1}: ${chapter(i + 1).title}`, d.weeks.find((w) => w.week === i + 1)?.finishedAt]), ["Nameting", d.nameting?.finishedAt]], label = st.resume ? `Ga verder: ${stepLabel(st)}` : st.type === "eind" ? "Naar de eindbeoordeling" : `Start ${stepLabel(st)}`;
      return `<h1>Leerling ${esc(d.studentCode)}</h1>
      <section class="card"><h2>Volgende stap</h2><p class="lead">${esc(stepLabel(st))}</p>
        <div class="btn-row"><button class="btn btn-primary btn-lg" data-action="next-step">${esc(label)}</button>
        <button class="btn btn-secondary" data-action="download-all">Alles downloaden (zip)</button></div></section>
      <section class="card"><h2>Wat is al gedaan?</h2><ul class="checklist">${rows.map(([k, v]) => `<li class="${v ? "done" : ""}"><span class="mark" aria-hidden="true">${v ? "\u2713" : "\u25CB"}</span> ${esc(k)}${v ? ` <span class="muted small">\u2013 ${fmtDate2(v)}</span>` : ""}</li>`).join("")}</ul></section>
      <p><button class="btn btn-ghost" data-action="go" data-view="start">Terug naar start</button></p>`;
    },
    // ----- Voormeting en nameting -----
    "test-intro"() {
      return `<section class="card student"><h1>${S.dossier.current.type === "voormeting" ? "Voormeting" : "Nameting"}</h1>
      <p class="lead">Je krijgt 60 vragen over rekenen. Dat duurt ongeveer 50 minuten.</p>
      <ul><li>Je ziet niet of je antwoord goed of fout is.</li><li>Weet je het niet? Klik dan op <strong>Ik weet het niet</strong>.</li><li>Je mag kladpapier gebruiken.</li><li>Neem de tijd. Het is geen proefwerk: het helpt je docent om te zien wat je al kunt.</li></ul>
      <button class="btn btn-primary btn-lg" data-action="test-begin">Beginnen</button></section>`;
    },
    "test-q"() {
      let run = S.dossier.current, it = S.item, p = Math.round(run.index / run.ids.length * 100);
      return `<div class="runbar"><span>${run.type === "voormeting" ? "Voormeting" : "Nameting"} \xB7 vraag ${run.index + 1} van ${run.ids.length}</span><button class="btn btn-ghost btn-sm" data-action="pause">Pauze</button></div>
      <div class="progress" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><span style="width:${p}%"></span></div>
      <section class="card student"><form data-form="answer" class="question" autocomplete="off">${questionHtml(it)}
        <p class="form-error" id="q-error" aria-live="assertive"></p>
        <div class="btn-row"><button class="btn btn-primary btn-lg" type="submit">Volgende</button><button class="btn btn-secondary" type="button" data-action="skip">Ik weet het niet</button></div></form></section>`;
    },
    "student-done"() {
      return '<section class="card student center"><h1>Klaar!</h1><p class="lead">Goed gewerkt. Geef de computer terug aan je docent.</p><button class="btn btn-primary" data-action="teacher-summary">Docent: verder</button></section>';
    },
    // ----- Weekles -----
    "week-intro"() {
      let run = S.dossier.current, ch = S.idx.chapter(run.chapter);
      return `<section class="card student"><h1>Week ${run.week}: ${esc(ch.title)}</h1>
      <p class="lead">Deze week oefen je in 4 lesdelen:</p><ol>${ch.parts.map((p) => `<li>${esc(p.title)}</li>`).join("")}</ol>
      <p>Bij elk lesdeel krijg je eerst uitleg. Daarna maak je 10 vragen. Heb je er ${S.dossier.settings.passPct}% of meer goed? Dan ga je door. Anders krijg je de uitleg nog een keer, op een andere manier.</p>
      <button class="btn btn-primary btn-lg" data-action="week-begin">Beginnen</button></section>
      ${sourcesFooter(chapterSource(ch))}`;
    },
    "week-uitleg"() {
      let run = S.dossier.current, ch = S.idx.chapter(run.chapter), part = ch.parts[run.partIndex], way = WAYS[run.round], examples = part.examples[run.round] || [], exHtml = examples.map((it, i) => {
        let text = run.round === 1 ? it.explanation : it.alt[way.key];
        return `<div class="example"><p class="example-title">Voorbeeld${examples.length > 1 ? ` ${i + 1}` : ""}</p>
        ${it.story ? `<p class="q-story">${esc(it.story)}</p>` : ""}<p class="q-prompt">${esc(it.prompt)}</p>${renderVisual(it.content.visual)}
        ${it.qtype === "getallenlijn" ? `<p class="small muted">Getallenlijn van ${esc(it.content.min)} tot ${esc(it.content.max)}.</p>` : ""}
        <p><strong>Antwoord:</strong> ${esc(it.answerText)}</p><p class="explain">${esc(text)}</p>${it.strategy && run.round === 1 ? `<p class="small"><strong>Handige aanpak:</strong> ${esc(it.strategy)}</p>` : ""}</div>`;
      }).join("");
      return `<div class="runbar"><span>Week ${run.week} \xB7 lesdeel ${run.partIndex + 1} van ${ch.parts.length} \xB7 manier ${run.round} van 3</span><button class="btn btn-ghost btn-sm" data-action="pause">Pauze</button></div>
      <section class="card student"><p class="way way-${run.round}">${esc(way.name)}</p><h1>${esc(part.id)} ${esc(part.title)}</h1>
        ${run.round > 1 ? '<p class="lead">We leggen het nog een keer uit, op een andere manier.</p>' : ""}<p class="lead">${esc(part.intro)}</p>${exHtml}
        ${run.round === 3 ? notice(`<strong>Tip voor de docent:</strong> doe dit samen met echt materiaal, bijvoorbeeld ${esc(ch.materiaal)}.`, "tip") : ""}
        <button class="btn btn-primary btn-lg" data-action="round-begin">Ik ga oefenen: 10 vragen</button></section>
      ${sourcesFooter(`${chapterSource(ch)} ${way.name}: ${way.level}.`)}`;
    },
    "week-q"() {
      let run = S.dossier.current, ch = S.idx.chapter(run.chapter), part = ch.parts[run.partIndex], it = S.item, fb = S.feedback, p = Math.round(run.qIndex / run.roundItems.length * 100), actions;
      if (fb) {
        let text = run.round === 1 ? it.explanation : it.alt[WAYS[run.round].key];
        actions = `<div class="feedback ${fb.correct ? "ok" : "nok"}" role="status" aria-live="polite">
        ${fb.correct ? '<p class="fb-title">\u2713 Goed!</p>' : `<p class="fb-title">Nog niet goed.</p><p>Het goede antwoord is: <strong>${esc(it.answerText)}</strong></p><p><strong>Zo kun je het uitrekenen:</strong> ${esc(text)}</p>`}</div>
        <div class="btn-row"><button class="btn btn-primary btn-lg" type="button" data-action="week-next" id="next-btn">${run.qIndex >= run.roundItems.length ? "Klaar" : "Volgende vraag"}</button></div>`;
      } else
        actions = '<p class="form-error" id="q-error" aria-live="assertive"></p><div class="btn-row"><button class="btn btn-primary btn-lg" type="submit">Controleer</button><button class="btn btn-secondary" type="button" data-action="skip">Ik weet het niet</button></div>';
      return `<div class="runbar"><span>${esc(part.id)} ${esc(part.title)} \xB7 vraag ${Math.min(run.qIndex + (fb ? 0 : 1), run.roundItems.length)} van ${run.roundItems.length}</span><button class="btn btn-ghost btn-sm" data-action="pause">Pauze</button></div>
      <div class="progress" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><span style="width:${p}%"></span></div>
      <section class="card student"><form data-form="answer" class="question${fb ? " answered" : ""}" autocomplete="off">${questionHtml(it, !!fb)}${actions}</form></section>
      ${sourcesFooter(chapterSource(ch))}`;
    },
    "week-uitslag"() {
      let run = S.dossier.current, r = run.lastRound, msg = r.outcome === "gehaald" ? '<p class="lead">Goed gedaan! Je gaat door naar het volgende lesdeel.</p>' : r.outcome === "opnieuw" ? '<p class="lead">Dit is nog lastig. Je krijgt de uitleg nog een keer, op een andere manier.</p>' : '<p class="lead">Dit lesdeel is nog lastig. Je docent helpt je hier later verder mee. We gaan door.</p>', done = run.partIndex >= (run.partsInChapter || 4) && r.outcome !== "opnieuw";
      return `<section class="card student center"><h1>${esc(r.part)} ${esc(r.title)}</h1>
      <p class="score ${r.outcome === "gehaald" ? "ok" : "nok"}">${r.correct} van de ${r.n} goed (${r.pct}%)</p>${msg}
      <button class="btn btn-primary btn-lg" data-action="after-result">${done ? "Klaar met deze week" : "Verder"}</button></section>`;
    },
    // ----- Docent: samenvatting en PDF -----
    "step-summary"() {
      let { kind, week } = S.data, d = S.dossier, body = "";
      if (kind === "week") {
        let wk = d.weeks.find((w) => w.week === week), s = summarizeWeek(wk);
        body = `<div class="table-wrap"><table class="table"><thead><tr><th scope="col">Lesdeel</th><th scope="col">Manier 1</th><th scope="col">Manier 2</th><th scope="col">Manier 3</th><th scope="col">Resultaat</th></tr></thead><tbody>
        ${s.parts.map((p) => `<tr><th scope="row">${esc(p.id)} ${esc(p.title)}</th>${[1, 2, 3].map((k) => {
          let r = p.rounds.find((x) => x.way === k);
          return `<td class="num">${r ? `${r.correct}/${r.n}` : "\u2013"}</td>`;
        }).join("")}<td>${p.mastered ? `<span class="lvl lvl-ok">\u2713 gehaald (manier ${p.masteredWay})</span>` : '<span class="lvl lvl-bad">\u2715 niet gehaald</span>'}</td></tr>`).join("")}</tbody></table></div>
        <p>Werktijd: ${fmtMin2(s.durationMs)} \xB7 middelste tijd per vraag: ${fmtSec2(s.medianMs)}.${s.errors.length ? ` Meest voorkomende fout: ${esc(errorName(s.errors[0].category))}.` : ""}</p>`;
      } else {
        let s = summarizeTest(d[kind]);
        body = `<p class="lead">${s.correct} van de ${s.n} goed (${s.pct}%). Werktijd: ${fmtMin2(s.durationMs)}.</p>
        <div class="table-wrap"><table class="table"><thead><tr><th scope="col">Hoofdstuk</th><th scope="col">Goed</th><th scope="col">Uitslag</th></tr></thead><tbody>
        ${s.chapters.map((c) => `<tr><th scope="row">${c.nr}. ${esc(c.title)}</th><td class="num">${c.correct} van ${c.n}</td><td>${c.pct >= d.settings.passPct ? '<span class="lvl lvl-ok">\u2713 voldoende</span>' : '<span class="lvl lvl-bad">\u2715 onder de grens</span>'}</td></tr>`).join("")}</tbody></table></div>`;
      }
      let title = kind === "week" ? `Week ${week} klaar` : kind === "voormeting" ? "Voormeting klaar" : "Nameting klaar", rec = kind === "week" ? d.weeks.find((w) => w.week === week) : d[kind], st = nextStep(d);
      return `<h1>${title} \u2013 leerling ${esc(d.studentCode)}</h1>
      <section class="card">${body}</section>
      <section class="card"><h2>PDF opslaan</h2>
        <form data-form="note" class="form"><label for="note">Opmerking van de docent (komt in de PDF, schrijf geen namen)</label>
        <textarea id="note" name="note" rows="3" maxlength="1500">${esc(rec.note || "")}</textarea>
        <div class="btn-row"><button class="btn btn-primary btn-lg" type="submit">Download de PDF</button></div></form>
        ${S.unsaved ? notice("<strong>Belangrijk:</strong> download de PDF. De website bewaart niets. Volgende keer kiest u deze PDF om verder te gaan.", "warn") : notice(`\u2713 De PDF is gedownload: <strong>${esc(fileName(d, kind, week))}</strong>. Volgende stap: ${esc(stepLabel(st))}.`, "ok")}
        <div class="btn-row"><button class="btn btn-secondary" data-action="open-dossier"${S.unsaved ? " disabled" : ""}>Naar het overzicht van de leerling</button></div></section>`;
    },
    pauze() {
      return `<section class="card"><h1>Pauze</h1><p>Wilt u stoppen? Download dan eerst de tussenstand. Volgende keer kiest u die PDF bij "Verder met een leerling".</p>
      <div class="btn-row"><button class="btn btn-primary" data-action="download-progress">Download de tussenstand (PDF)</button><button class="btn btn-secondary" data-action="resume">Toch verder werken</button></div>
      ${S.data.saved ? notice("\u2713 De tussenstand is gedownload. U kunt nu stoppen.", "ok") + '<p><button class="btn btn-ghost" data-action="go" data-view="start">Naar start</button></p>' : ""}</section>`;
    },
    eind() {
      let a = S.data.assessment, d = S.dossier, tone = a.outcome === "voorleggen" ? "bad" : a.outcome === "doorgaan" ? "ok" : "warn", chRows = a.chapters.map((c) => `<tr><th scope="row">${c.nr}. ${esc(c.title)}</th><td class="num">${c.vm ?? "\u2013"}%</td><td>${c.notMastered.length ? esc(c.notMastered.join(", ")) : "geen"}</td><td class="num">${c.nm ?? "\u2013"}%</td><td><span class="lvl lvl-${STATUS[c.status].tone}">${esc(STATUS[c.status].label)}</span></td></tr>`).join("");
      return `<h1>Eindbeoordeling \u2013 leerling ${esc(d.studentCode)}</h1>
      ${S.data.warnings?.length ? notice(S.data.warnings.map(esc).join("<br>"), "warn") : ""}
      <section class="card advice advice-${tone}"><h2>${esc(a.title)}</h2><p class="lead">${esc(a.text)}</p>${a.nextSteps.length ? `<h3>Volgende stappen</h3><ul>${a.nextSteps.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}</section>
      <section class="card"><h2>Overzicht per hoofdstuk</h2><div class="table-wrap"><table class="table"><thead><tr><th scope="col">Hoofdstuk</th><th scope="col">Voormeting</th><th scope="col">Lesdelen niet gehaald</th><th scope="col">Nameting</th><th scope="col">Uitkomst</th></tr></thead><tbody>${chRows}</tbody></table></div>
        <ul class="small">${Object.entries(STATUS).filter(([k]) => k !== "onbekend").map(([, v]) => `<li><strong>${esc(v.label)}:</strong> ${esc(v.text)}</li>`).join("")}</ul></section>
      ${a.reasons.length ? `<section class="card"><h2>Waarom dit advies?</h2><ul>${a.reasons.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>` : ""}
      <section class="card"><h2>Let op</h2><ul>${a.cautions.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></section>
      <section class="card"><h2>Waarop is dit advies gebaseerd?</h2><ol>${a.basis.map((b) => `<li>${esc(b.text)} ${b.sources.map((k) => `<a href="#" data-action="go" data-view="bronnen">[${src(k).id}]</a>`).join(" ")}</li>`).join("")}</ol></section>
      <section class="card"><h2>Downloaden</h2><div class="btn-row"><button class="btn btn-primary" data-action="download-final"${a.complete ? "" : " disabled"}>Download het eindrapport (PDF)</button><button class="btn btn-secondary" data-action="download-all">Alles downloaden (zip)</button></div>
        <p class="small muted">Gelezen bestanden: ${esc((S.data.files || []).join(", ") || "\u2013")}</p></section>
      <p><button class="btn btn-ghost" data-action="go" data-view="start">Terug naar start</button></p>`;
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
    let cur = S.dossier.current;
    return cur ? cur.type === "week" ? cur.phase === "oefenen" ? roundDone(cur) ? weekNext() : (showQuestion(cur.roundItems[cur.qIndex]), go("week-q")) : cur.phase === "uitslag" ? go("week-uitslag") : go(cur.parts.length === 0 && cur.round === 1 ? "week-intro" : "week-uitleg") : testDone(cur) ? finishTestStep() : (showQuestion(cur.ids[cur.index]), go(cur.index ? "test-q" : "test-intro")) : go("dossier");
  }
  function finishTestStep() {
    let d = S.dossier, run = d.current;
    d[run.type] = finishTest(run);
    let kind = run.type;
    d.current = null, S.unsaved = !0, go("student-done", { kind }), saveWork();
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
      return d.weeks.push(finishWeek(run)), d.current = null, S.unsaved = !0, go("student-done", { kind: "week", week: run.week }), saveWork();
    saveWork(), go("week-uitleg");
  }
  async function downloadStep(note) {
    let { kind, week } = S.data, d = S.dossier, rec = kind === "week" ? d.weeks.find((w) => w.week === week) : d[kind];
    rec.note = String(note || "").slice(0, 1500);
    let saved = !1;
    await busy("De PDF wordt gemaakt\u2026", async () => {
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
  main.addEventListener("submit", async (e) => {
    let form = e.target.closest("form[data-form]");
    if (!form) return;
    e.preventDefault();
    let kind = form.dataset.form;
    if (kind === "login") {
      let err = document.getElementById("login-error");
      err.textContent = "", await busy("Code controleren\u2026", async () => {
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
    } else if (kind === "new-student") {
      let code = cleanStudentCode(form.code.value);
      if (code.length < 3) {
        form.code.focus();
        return;
      }
      if (S.unsaved && !await ask("De laatste PDF is nog niet gedownload. Toch een nieuwe leerling starten?", { ok: "Ja, nieuwe leerling", cancel: "Nee, terug" })) return;
      S.dossier = newDossier(code, S.session.slot), S.unsaved = !1, saveWork(), startStep();
    } else if (kind === "answer") {
      if (S.feedback) return weekNext();
      await submitAnswer(readResponse(S.item, form));
    } else kind === "note" && await downloadStep(form.note.value);
  });
  main.addEventListener("change", async (e) => {
    let input = e.target.closest("input[data-file]");
    if (!input || !input.files.length) return;
    let which = input.dataset.file, errEl = document.getElementById(which === "continue" ? "continue-error" : "final-error");
    errEl.textContent = "", await busy("PDF lezen\u2026", async () => {
      let { dossiers, read, bad } = await readFiles([...input.files]);
      if (!dossiers.length) {
        errEl.textContent = "In deze PDF staan geen gegevens van RekenScan Basis. Kies een PDF die door RekenScan Basis is gemaakt.";
        return;
      }
      let warnings = bad.length ? [`Niet gelezen (geen gegevens van RekenScan Basis): ${bad.join(", ")}.`] : [];
      if (which === "continue") {
        let { dossier } = pickMostComplete(dossiers);
        S.dossier = dossier, S.unsaved = !1, saveWork(), go("dossier");
      } else await openFinal(dossiers, read, warnings);
    }), input.value = "";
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
        return (S.unsaved || d?.current) && !await ask("Er is werk dat nog niet in een PDF staat. Toch uitloggen?", { ok: "Ja, uitloggen", cancel: "Nee, terug" }) ? void 0 : (clearAll(), S.session = null, S.content = null, S.idx = null, S.dossier = null, S.unsaved = !1, go("home"));
      case "make-code": {
        let inp = document.getElementById("sc");
        return inp.value = newStudentCode(), inp.focus();
      }
      case "open-dossier":
        return go("dossier");
      case "close-dossier":
        return (S.unsaved || d?.current) && !await ask("Er is werk dat nog niet in een PDF staat. Toch sluiten?", { ok: "Ja, sluiten", cancel: "Nee, terug" }) ? void 0 : (S.dossier = null, S.unsaved = !1, saveWork(), go("start"));
      case "next-step":
        return startStep();
      case "test-begin":
        return showQuestion(d.current.ids[d.current.index]), go("test-q");
      case "skip":
        return submitAnswer({ skip: !0 });
      case "teacher-summary":
        return go("step-summary", S.data);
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
        return await busy("De PDF wordt gemaakt\u2026", async () => {
          saved = await download(await buildPdf(d, "tussenstand"), fileName(d, "tussenstand"));
        }), go("pauze", { saved });
      }
      case "download-all":
        return busy("Alle PDF's worden gemaakt\u2026", async () => {
          let { zip } = await buildAllZip(d);
          await download(zip, `RekenScan_${d.studentCode}_alle_rapporten.zip`, "application/zip");
        });
      case "download-final":
        return busy("Het eindrapport wordt gemaakt\u2026", async () => download(await buildPdf(d, "eind"), fileName(d, "eind")));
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
        return work?.dossier && (S.dossier = work.dossier, S.unsaved = !!work.unsaved), work?.unsaved && ["step-summary", "student-done"].includes(work.view) ? go("step-summary", work.data) : go("start");
      }
    } catch {
      clearAll();
    }
    go("home");
  }
  !window.RS_CODES || !window.RS_CONTENT ? main.innerHTML = notice("De gegevens van de website ontbreken (map data). Neem contact op met de beheerder.", "warn") : boot();
})();
