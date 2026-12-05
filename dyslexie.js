/* Leeshulp voor de hele website (vroeger: de dyslexie-stand).
   Waarom zo (onderzoek):
   - Voorlezen helpt leerlingen met dyslexie het meest. Daarom kan elke pagina worden voorgelezen.
   - Meer ruimte tussen letters, woorden en regels helpt. Een speciaal "dyslexie-lettertype" helpt niet
     (Kuster e.a. 2018, Marinus e.a. 2016). Een rustige achtergrond kan prettig zijn (British Dyslexia Association).
   - Iedereen kiest zelf wat helpt, en niets ziet er "anders" uit als je het niet aanzet.
   Knop rechtsonder: "Lees voor" (leest de pagina voor vanaf waar je bent) en "Aa" (instellingen).
   Als voorlezen aan staat: tik op een tekst om hem te horen.
   Alles wordt alleen op dit apparaat bewaard (localStorage 'leeshulp-v1'). Er gaat niets naar internet,
   behalve de letter "Extra duidelijk" (Google Fonts), alleen als je die kiest. */
(function () {
  if (window.__leeshulp) return;
  window.__leeshulp = 1;
  var D = document, H = D.documentElement, KEY = 'leeshulp-v1';
  var S = { voor: 0, tempo: 1, groot: 0, ruimte: 0, achter: 'wit', letter: 0, liniaal: 0 };
  var NUM = { voor: 1, tempo: 1, groot: 1, ruimte: 1, letter: 1, liniaal: 1 };
  try {
    var o = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (o) { for (var k in S) if (k in o) S[k] = o[k]; }
    else if (localStorage.getItem('dyslexie-stand') === '1') { S.ruimte = 1; S.groot = 1; S.achter = 'creme'; }
  } catch (e) {}
  function bewaar() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  /* ---------- opmaak ---------- */
  var TEKST = 'p,li,dd,dt,td,th,figcaption,blockquote,label,.q,.say,.fb';
  var css = ''
    + 'html.lh-g1 body>*:not(#lh-root):not(#lh-lin){zoom:1.12}'
    + 'html.lh-g2 body>*:not(#lh-root):not(#lh-lin){zoom:1.25}'
    + 'html.lh-ruimte body{letter-spacing:.05em;word-spacing:.18em}'
    + 'html.lh-ruimte body :is(' + TEKST + '){line-height:1.7!important}'
    + 'html.lh-ruimte body :is(h1,h2,h3){line-height:1.3!important}'
    + 'html.lh-ruimte svg,html.lh-ruimte svg *,html.lh-ruimte input,html.lh-ruimte textarea{letter-spacing:normal;word-spacing:normal}'
    + 'html.lh-ruimte :is(em,cite,i:not([class]):not([id])){font-style:normal;font-weight:700}'
    + 'html:root.lh-creme{color-scheme:light;--bg:#f7f0dc;--card:#fffaf0;--soft:#f1e8cf;--line:#e2d5b2;--ink:#1d2433;--muted:#4a5163}'
    + 'html.lh-creme body{background:#f7f0dc!important;color:#1d2433}'
    + 'html:root.lh-blauw{color-scheme:light;--bg:#e6eff9;--card:#f7fbff;--soft:#dce8f6;--line:#c6d7ec;--ink:#1d2433;--muted:#47546b}'
    + 'html.lh-blauw body{background:#e6eff9!important;color:#1d2433}'
    + 'html.lh-letter body :not(svg):not(svg *){font-family:"Atkinson Hyperlegible",Verdana,Arial,sans-serif!important}'
    + '.lh-lees{outline:3px solid #f2b705!important;outline-offset:3px;background-color:rgba(255,215,64,.3)!important;border-radius:6px}'
    + 'html.lh-voor body :is(p,li,h1,h2,h3,h4,dd,dt,td,figcaption,.q,.say,.fb):hover{cursor:pointer;background-color:rgba(255,215,64,.16)}'
    + '#lh-lin{position:fixed;left:0;right:0;top:40%;height:2.8em;z-index:2147482000;pointer-events:none;display:none;background:rgba(255,221,87,.25);border-top:2px solid rgba(204,150,0,.75);border-bottom:2px solid rgba(204,150,0,.75)}'
    + 'html.lh-lin #lh-lin{display:block}'
    + '#lh-root{position:fixed;right:12px;bottom:12px;z-index:2147483000;color:#14213d;font:600 15px/1.35 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;letter-spacing:normal;word-spacing:normal;text-align:left}'
    + '#lh-root *{box-sizing:border-box;font-family:inherit!important;letter-spacing:normal!important;word-spacing:normal!important;zoom:1}'
    + '#lh-root [hidden]{display:none!important}'
    + '#lh-root button{all:unset;box-sizing:border-box;cursor:pointer;-webkit-tap-highlight-color:transparent}'
    + '#lh-root button:focus-visible{outline:3px solid #ffc533;outline-offset:2px}'
    + '#lh-pil{display:flex;justify-content:flex-end;align-items:stretch;border-radius:999px;overflow:hidden;background:#fff;border:2px solid #0b336d;box-shadow:0 4px 14px rgba(0,0,0,.25);width:max-content;margin-left:auto}'
    + '#lh-pil button{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;min-width:46px;padding:0 13px;font-weight:800;font-size:15px;line-height:1;white-space:nowrap}'
    + '#lh-pil svg{width:20px;height:20px;flex:none}'
    + '#lh-lees{background:#0b336d;color:#fff}#lh-lees:hover{background:#12448c}'
    + '#lh-stop{background:#fff;color:#0b336d;border-left:2px solid #0b336d!important}'
    + '#lh-aa{background:#fff;color:#0b336d;border-left:2px solid #0b336d!important;font-size:17px!important}#lh-aa:hover,#lh-stop:hover{background:#eef3fb}'
    + '#lh-toast{position:absolute;right:0;bottom:56px;width:max-content;max-width:min(300px,calc(100vw - 24px));background:#14213d;color:#fff;border-radius:12px;padding:10px 12px;font-size:14.5px;line-height:1.35;box-shadow:0 6px 18px rgba(0,0,0,.25)}'
    + '#lh-paneel{position:absolute;right:0;bottom:56px;width:min(400px,calc(100vw - 24px));max-height:min(76vh,640px);overflow:auto;background:#fff;color:#14213d;border:2px solid #dde6f2;border-radius:18px;box-shadow:0 14px 40px rgba(0,0,0,.3);padding:14px 16px 16px}'
    + '#lh-paneel .lh-kop{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:2px}'
    + '#lh-paneel .lh-titel{font-size:20px;font-weight:800}'
    + '#lh-dicht{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:50%;background:#eef3fb;color:#14213d;font-size:20px;font-weight:800}'
    + '#lh-paneel .lh-uitleg{margin:0 0 6px;color:#4a5570;font-size:14px;font-weight:600}'
    + '#lh-paneel .lh-deel{margin:12px 0 4px;font-size:13px;font-weight:800;color:#5b6680;text-transform:uppercase;letter-spacing:.04em!important}'
    + '#lh-paneel .lh-rij{display:grid;grid-template-columns:96px minmax(0,1fr);gap:8px;align-items:center;margin:8px 0}'
    + '#lh-paneel .lh-lab{font-weight:800;font-size:15px}'
    + '#lh-paneel .lh-seg{display:flex;flex-wrap:wrap;gap:6px}'
    + '#lh-paneel .lh-seg button{display:inline-flex;align-items:center;justify-content:center;min-height:40px;padding:6px 12px;border-radius:10px;border:2px solid #c9d6ea!important;background:#fff;color:#14213d;font-weight:700;font-size:14.5px;flex:1 1 auto}'
    + '#lh-paneel .lh-seg button[aria-pressed="true"]{background:#0b336d;border-color:#0b336d!important;color:#fff}'
    + '#lh-paneel .lh-noot{margin:4px 0 0;font-size:13.5px;color:#4a5570;font-weight:600}'
    + '#lh-paneel .lh-waarsch{background:#fff4d6;border-radius:10px;padding:8px 10px;color:#5c4400}'
    + '#lh-reset{display:block;width:100%;margin-top:12px;min-height:44px;border-radius:12px;background:#eef3fb;color:#14213d;font-weight:800;text-align:center}'
    + '@media (max-width:420px){#lh-root{right:8px}#lh-paneel .lh-rij{grid-template-columns:1fr;gap:4px}}'
    + '@media (prefers-reduced-motion:reduce){.lh-lees{transition:none}}';
  var st = D.createElement('style'); st.id = 'lh-css'; st.textContent = css;
  (D.head || H).appendChild(st);

  function laadLetter() {
    if (D.getElementById('lh-font')) return;
    var l = D.createElement('link'); l.id = 'lh-font'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap';
    (D.head || H).appendChild(l);
  }
  function pasToe() {
    H.classList.toggle('lh-voor', !!S.voor);
    H.classList.toggle('lh-g1', S.groot == 1);
    H.classList.toggle('lh-g2', S.groot == 2);
    H.classList.toggle('lh-ruimte', !!S.ruimte);
    H.classList.toggle('lh-creme', S.achter === 'creme');
    H.classList.toggle('lh-blauw', S.achter === 'blauw');
    H.classList.toggle('lh-letter', !!S.letter);
    H.classList.toggle('lh-lin', !!S.liniaal);
    if (S.letter) laadLetter();
  }
  pasToe();

  /* ---------- uitspraak: rekentekens en eenheden goed voorlezen ---------- */
  var NOEM = { 3: 'derde', 4: 'vierde', 5: 'vijfde', 6: 'zesde', 7: 'zevende', 8: 'achtste', 9: 'negende', 10: 'tiende', 11: 'elfde', 12: 'twaalfde', 15: 'vijftiende', 16: 'zestiende', 20: 'twintigste', 25: 'vijfentwintigste', 100: 'honderdste', 1000: 'duizendste' };
  function breuk(a, b) {
    a = +a; b = +b;
    if (b === 2) return a === 1 ? 'een half' : a + ' halve';
    if (b === 4 && a === 1) return 'een kwart';
    if (b === 4 && a === 3) return 'drie kwart';
    if (!NOEM[b]) return a + ' gedeeld door ' + b;
    return (a === 1 ? 'een' : a) + ' ' + NOEM[b];
  }
  function uitspraak(t) {
    return (' ' + t + ' ')
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, ' ')
      .replace(/­/g, '')
      .replace(/(schaal|verhouding)\s+(\d+)\s*:\s*(\d+)/gi, '$1 $2 op $3')
      .replace(/(\d)\s*[×x]\s*(?=\d)/g, '$1 keer ')
      .replace(/×/g, ' keer ').replace(/÷/g, ' gedeeld door ').replace(/:\s*(?=\d+\s*=)/g, ' gedeeld door ')
      .replace(/−/g, ' min ').replace(/(\d)\s+-\s+(?=[\d€(])/g, '$1 min ').replace(/(\d)\s*–\s*(?=[\d€])/g, '$1 tot ')
      .replace(/\s=\s/g, ' is ').replace(/≈/g, ' ongeveer ').replace(/[→⟶➜]/g, ', ').replace(/[←↑↓]/g, ' ')
      .replace(/(^|[^\d\/,.])(\d{1,4})\/(\d{1,4})(?![\d\/])/g, function (m, p, a, b) { return p + breuk(a, b); })
      .replace(/\b(\d{1,2}):(\d{2})\b/g, function (m, h, mm) { return (+h) + ' uur' + (mm === '00' ? '' : ' ' + (+mm)); })
      .replace(/km\/u\b/g, ' kilometer per uur').replace(/m\/s\b/g, ' meter per seconde')
      .replace(/cm²/g, ' vierkante centimeter').replace(/m²/g, ' vierkante meter').replace(/cm³/g, ' kubieke centimeter').replace(/m³/g, ' kubieke meter')
      .replace(/(\d)\s?km\b/g, '$1 kilometer').replace(/(\d)\s?kg\b/g, '$1 kilo').replace(/(\d)\s?cm\b/g, '$1 centimeter')
      .replace(/(\d)\s?mm\b/g, '$1 millimeter').replace(/(\d)\s?ml\b/g, '$1 milliliter').replace(/(\d)\s?kWh\b/g, '$1 kilowattuur')
      .replace(/(\d)\s?GB\b/g, '$1 gigabyte').replace(/(\d)\s?MB\b/g, '$1 megabyte').replace(/(\d)\s?m\b/g, '$1 meter')
      .replace(/°/g, ' graden ').replace(/\bbijv\.\s?/g, 'bijvoorbeeld ').replace(/\bo\.a\.\s?/g, 'onder andere ')
      .replace(/\bca\.\s?/g, 'ongeveer ').replace(/\benz\.\s?/g, 'enzovoort ').replace(/\bt\/m\b/g, 'tot en met')
      .replace(/\s>\s/g, ' is groter dan ').replace(/\s<\s/g, ' is kleiner dan ').replace(/≥/g, ' is groter dan of gelijk aan ').replace(/≤/g, ' is kleiner dan of gelijk aan ')
      .replace(/&/g, ' en ').replace(/…/g, '. ').replace(/[*_#|<>]/g, ' ')
      .replace(/\s+/g, ' ').trim();
  }
  window.leeshulpUitspraak = uitspraak;

  /* ---------- stem ---------- */
  var syn = window.speechSynthesis || null, stem = null, stemKlaar = false, TEMPO = [0.75, 0.95, 1.15];
  function kiesStem() {
    if (!syn) return;
    var v = []; try { v = syn.getVoices() || []; } catch (e) {}
    if (!v.length) return;
    stemKlaar = true;
    var nl = v.filter(function (x) { return /^nl/i.test(x.lang); });
    var nlNL = nl.filter(function (x) { return /nl[-_]NL/i.test(x.lang); });
    stem = nlNL.filter(function (x) { return x.localService; })[0] || nlNL[0] || nl[0] || null;
    toonStem();
  }
  if (syn) {
    kiesStem();
    try { syn.addEventListener('voiceschanged', kiesStem); } catch (e) { syn.onvoiceschanged = kiesStem; }
  }

  /* ---------- voorlezen ---------- */
  var beurt = 0, gemarkeerd = null, alles = null, gepauzeerd = false, U = [];
  function markeer(el) {
    if (gemarkeerd && gemarkeerd !== el) gemarkeerd.classList.remove('lh-lees');
    gemarkeerd = el || null;
    if (el) el.classList.add('lh-lees');
  }
  function stukjes(t) {
    var z = t.match(/[^.!?]+[.!?]+["')\]]*\s*|[^.!?]+$/g) || [t], uit = [], cur = '';
    z.forEach(function (s) { if (cur && (cur + s).length > 220) { uit.push(cur); cur = s; } else cur += s; });
    if (cur.trim()) uit.push(cur);
    return uit;
  }
  function stopSpraak() { beurt++; try { if (syn) syn.cancel(); } catch (e) {} markeer(null); }
  function zeg(tekst, el, klaar) {
    if (!syn) { toast('Voorlezen werkt niet in deze browser. Probeer Chrome, Edge of Safari.'); return; }
    stopSpraak();
    var delen = stukjes(uitspraak(tekst)), i = 0, mijn = beurt;
    if (!delen.length) { if (klaar) klaar(); return; }
    markeer(el);
    function volgende() {
      if (mijn !== beurt) return;
      if (i >= delen.length) { markeer(null); if (klaar) klaar(); return; }
      var u = new SpeechSynthesisUtterance(delen[i++]);
      u.lang = stem ? stem.lang : 'nl-NL';
      if (stem) u.voice = stem;
      u.rate = TEMPO[S.tempo] || 0.95;
      u.onend = function () { if (mijn === beurt) volgende(); };
      u.onerror = function (e) {
        if (mijn !== beurt) return;
        markeer(null);
        if (e && e.error !== 'interrupted' && e.error !== 'canceled') toast('Voorlezen lukt nu niet. Probeer het nog een keer.');
        alles = null; zetKnop();
      };
      U.push(u); if (U.length > 20) U.shift();
      try { if (syn.paused) syn.resume(); syn.speak(u); } catch (e) {}
    }
    setTimeout(volgende, 60);
  }

  function zichtbaar(el) {
    if (!el || !el.getClientRects().length) return false;
    var cs = getComputedStyle(el);
    return cs.visibility !== 'hidden' && cs.opacity !== '0';
  }
  var NIET = 'script,style,noscript,svg,template,#lh-root,nav,.topnav,.nav,header.top,[hidden],[aria-hidden="true"],input,textarea,select,option,dialog:not([open]),.bron,.bronnen,.fotocr,.fotolijst,figcaption,[data-niet-lezen]';
  var BRONTEKST = /^\s*(bron|bronnen|foto|foto's|fotoverantwoording)\s*:/i;   // bronnen en namen van fotografen niet voorlezen
  function blok(el) {
    for (var e = el; e && e !== D.body; e = e.parentElement) {
      var d = getComputedStyle(e).display;
      if (d !== 'inline' && d !== 'inline-block' && d !== 'contents' && d !== 'inline-flex') return e;
    }
    return null;
  }
  function teksten(root, alleenBlok) {
    var lijst = [], laatste = null, n;
    var tw = D.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (x) {
        if (!x.nodeValue || !x.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        var p = x.parentElement;
        if (!p || p.closest(NIET)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    while ((n = tw.nextNode())) {
      var b = blok(n.parentElement);
      if (!b || (alleenBlok && b !== alleenBlok) || !zichtbaar(n.parentElement)) continue;
      if (laatste && laatste.el === b) laatste.tekst += ' ' + n.nodeValue;
      else { laatste = { el: b, tekst: n.nodeValue }; lijst.push(laatste); }
    }
    return lijst.filter(function (x) { x.tekst = x.tekst.replace(/\s+/g, ' ').trim(); return x.tekst.length > 1 && !BRONTEKST.test(x.tekst); });
  }
  function inBeeld(el) {
    var r = el.getBoundingClientRect();
    if (r.top < 70 || r.bottom > innerHeight - 90) {
      try { el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } catch (e) { el.scrollIntoView(); }
    }
  }
  function leesAlles() {
    var lijst = teksten(D.body);
    if (!lijst.length) { toast('Ik vind hier geen tekst om voor te lezen.'); return; }
    var start = 0;
    for (var i = 0; i < lijst.length; i++) { if (lijst[i].el.getBoundingClientRect().bottom > 70) { start = i; break; } }
    alles = { lijst: lijst, i: start }; gepauzeerd = false; zetKnop(); volgendeBlok();
  }
  function volgendeBlok() {
    if (!alles || gepauzeerd) return;
    while (alles.i < alles.lijst.length && !D.body.contains(alles.lijst[alles.i].el)) alles.i++;
    if (alles.i >= alles.lijst.length) { alles = null; zetKnop(); return; }
    var b = alles.lijst[alles.i++];
    inBeeld(b.el);
    zeg(b.tekst, b.el, volgendeBlok);
  }
  function pauze() { if (!alles) return; gepauzeerd = true; alles.i = Math.max(0, alles.i - 1); stopSpraak(); zetKnop(); }
  function verder() { if (!alles) return; gepauzeerd = false; zetKnop(); volgendeBlok(); }
  function stopAlles() { alles = null; gepauzeerd = false; stopSpraak(); zetKnop(); }

  /* ---------- knoppen en paneel ---------- */
  var root, pil, bLees, bStop, bAa, paneel, toastEl, lin, toastT;
  var IC_SPEAK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
  var IC_PAUZE = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1.2" fill="currentColor"/><rect x="14" y="5" width="4" height="14" rx="1.2" fill="currentColor"/></svg>';
  var IC_SPEEL = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5l12 7-12 7z" fill="currentColor"/></svg>';
  var IC_STOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"/></svg>';
  function seg(k, lab, opties) {
    return '<div class="lh-rij"><span class="lh-lab" id="lh-l-' + k + '">' + lab + '</span><div class="lh-seg" role="group" aria-labelledby="lh-l-' + k + '" data-k="' + k + '">'
      + opties.map(function (o) { return '<button type="button" data-v="' + o[0] + '">' + o[1] + '</button>'; }).join('') + '</div></div>';
  }
  function bouw() {
    if (D.getElementById('lh-root')) return;
    var oud = D.getElementById('dysbtn'); if (oud) oud.remove();
    root = D.createElement('div'); root.id = 'lh-root';
    root.innerHTML = '<div id="lh-toast" role="status" hidden></div>'
      + '<div id="lh-paneel" role="dialog" aria-label="Leeshulp" hidden>'
      + '<div class="lh-kop"><span class="lh-titel">Leeshulp</span><button type="button" id="lh-dicht" aria-label="Sluiten">✕</button></div>'
      + '<p class="lh-uitleg">Kies zelf wat jou helpt. Het wordt alleen op dit apparaat bewaard.</p>'
      + '<div class="lh-deel">Voorlezen</div>'
      + seg('voor', 'Voorlezen', [[0, 'Uit'], [1, 'Aan']])
      + seg('tempo', 'Snelheid', [[0, 'Langzaam'], [1, 'Normaal'], [2, 'Snel']])
      + '<p class="lh-noot" id="lh-tip">Voorlezen aan: tik op een tekst om hem te horen. Of tik op <b>Lees voor</b> om alles voor te lezen.</p>'
      + '<p class="lh-noot" id="lh-stem"></p>'
      + '<div class="lh-deel">Lezen</div>'
      + seg('groot', 'Tekst', [[0, 'Normaal'], [1, 'Groter'], [2, 'Grootst']])
      + seg('ruimte', 'Ruimte', [[0, 'Normaal'], [1, 'Meer ruimte']])
      + seg('achter', 'Achtergrond', [['wit', 'Gewoon'], ['creme', 'Crème'], ['blauw', 'Blauw']])
      + seg('letter', 'Letters', [[0, 'Gewoon'], [1, 'Extra duidelijk']])
      + seg('liniaal', 'Leesliniaal', [[0, 'Uit'], [1, 'Aan']])
      + '<button type="button" id="lh-reset">Alles terug naar gewoon</button>'
      + '</div>'
      + '<div id="lh-pil"><button type="button" id="lh-lees"></button><button type="button" id="lh-stop" aria-label="Stop met voorlezen" hidden>' + IC_STOP + '</button>'
      + '<button type="button" id="lh-aa" aria-label="Leeshulp: instellingen" aria-expanded="false" aria-controls="lh-paneel">Aa</button></div>';
    D.body.appendChild(root);
    lin = D.createElement('div'); lin.id = 'lh-lin'; lin.setAttribute('aria-hidden', 'true'); D.body.appendChild(lin);
    pil = D.getElementById('lh-pil'); bLees = D.getElementById('lh-lees'); bStop = D.getElementById('lh-stop');
    bAa = D.getElementById('lh-aa'); paneel = D.getElementById('lh-paneel'); toastEl = D.getElementById('lh-toast');

    bLees.onclick = function () {
      if (!syn) { toast('Voorlezen werkt niet in deze browser. Probeer Chrome, Edge of Safari.'); return; }
      if (alles && !gepauzeerd) { pauze(); return; }
      if (alles && gepauzeerd) { verder(); return; }
      if (!S.voor) { S.voor = 1; bewaar(); pasToe(); sync(); toast('Voorlezen staat aan. Tik ook op een tekst om hem te horen.'); }
      leesAlles();
    };
    bStop.onclick = stopAlles;
    bAa.onclick = function () { if (paneel.hidden) open(); else dicht(); };
    D.getElementById('lh-dicht').onclick = function () { dicht(); bAa.focus(); };
    D.getElementById('lh-reset').onclick = function () {
      S = { voor: 0, tempo: 1, groot: 0, ruimte: 0, achter: 'wit', letter: 0, liniaal: 0 };
      stopAlles(); bewaar(); pasToe(); sync(); plaats();
    };
    paneel.addEventListener('click', function (e) {
      var b = e.target.closest('.lh-seg button'); if (!b) return;
      var k = b.parentNode.getAttribute('data-k'), v = b.getAttribute('data-v');
      S[k] = NUM[k] ? +v : v;
      if (k === 'voor' && !S.voor) stopAlles();
      if (k === 'voor' && S.voor && !syn) toast('Voorlezen werkt niet in deze browser.');
      bewaar(); pasToe(); sync(); bijwerken();
    });
    D.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && paneel && !paneel.hidden) { dicht(); bAa.focus(); }
    });
    D.addEventListener('click', function (e) {
      if (paneel && !paneel.hidden && !e.target.closest('#lh-root')) dicht();
    }, true);
    sync(); zetKnop(); toonStem(); plaats(); herstel();
    window.addEventListener('resize', bijwerken);
    try { new MutationObserver(bijwerken).observe(D.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'open'] }); } catch (e) {}
    setInterval(plaats, 2000);
    var gezien = false; try { gezien = sessionStorage.getItem('lh-tip') === '1'; sessionStorage.setItem('lh-tip', '1'); } catch (e) {}
    if (S.voor && syn && !gezien) toast('Voorlezen staat aan. Tik op een tekst om hem te horen.');
  }
  function open() { paneel.hidden = false; bAa.setAttribute('aria-expanded', 'true'); sync(); var b = paneel.querySelector('.lh-seg button'); if (b) b.focus(); }
  function dicht() { paneel.hidden = true; bAa.setAttribute('aria-expanded', 'false'); }
  function sync() {
    if (!paneel) return;
    [].forEach.call(paneel.querySelectorAll('.lh-seg'), function (g) {
      var k = g.getAttribute('data-k');
      [].forEach.call(g.children, function (b) { b.setAttribute('aria-pressed', String(String(S[k]) === b.getAttribute('data-v'))); });
    });
    D.getElementById('lh-tip').hidden = !S.voor;
  }
  function zetKnop() {
    if (!bLees) return;
    var speelt = alles && !gepauzeerd;
    bLees.innerHTML = speelt ? IC_PAUZE + '<span>Pauze</span>' : alles ? IC_SPEEL + '<span>Verder</span>' : IC_SPEAK + '<span>Lees voor</span>';
    bLees.setAttribute('aria-label', speelt ? 'Pauze' : alles ? 'Verder voorlezen' : 'Lees de pagina voor');
    bStop.hidden = !alles;
  }
  function toonStem() {
    var p = D.getElementById('lh-stem'); if (!p) return;
    if (!syn) { p.className = 'lh-noot lh-waarsch'; p.textContent = 'Voorlezen werkt niet in deze browser. Probeer Chrome, Edge of Safari.'; return; }
    if (stem) { p.className = 'lh-noot'; p.textContent = 'Stem: ' + stem.name.replace(/\s*\(.*\)\s*/, '') + '.'; return; }
    if (stemKlaar) { p.className = 'lh-noot lh-waarsch'; p.textContent = 'Op dit apparaat staat geen Nederlandse stem. Zet die aan in de instellingen van je apparaat (spraak of gesproken inhoud).'; return; }
    p.textContent = '';
  }
  function toast(t) {
    if (!toastEl) return;
    toastEl.textContent = t; toastEl.hidden = false;
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl.hidden = true; }, 4200);
  }
  function plaats() {
    if (!root) return;
    var h = 0;
    [].forEach.call(D.querySelectorAll('.nav,[data-onderbalk]'), function (n) {
      var cs = getComputedStyle(n), r = n.getBoundingClientRect();
      if ((cs.position === 'fixed' || cs.position === 'sticky') && !n.hidden && r.height > 0 && r.height < 200 && r.bottom >= innerHeight - 4) h = Math.max(h, innerHeight - r.top);
    });
    root.style.bottom = (h ? Math.round(h + 10) : 12) + 'px';
  }

  /* Grotere letters of meer ruimte mogen de pagina niet breder maken dan het scherm. */
  function herstel() {
    if (!(S.groot || S.ruimte || S.letter) || !D.body) return;
    for (var ronde = 0; ronde < 4; ronde++) {
      if (H.scrollWidth <= H.clientWidth + 1) return;
      var lijst = D.body.querySelectorAll('*'), n = 0;
      for (var i = 0; i < lijst.length; i++) {
        var el = lijst[i];
        if (el.id === 'lh-root' || el.id === 'lh-lin' || el.closest('#lh-root,svg')) continue;
        var cs = getComputedStyle(el), ou = el.parentElement;
        if (cs.display === 'none') continue;
        if (/grid/.test(cs.display) && el.scrollWidth > el.clientWidth + 1 && el.style.gridTemplateColumns !== 'minmax(0px, 1fr)') { el.style.gridTemplateColumns = 'minmax(0,1fr)'; n++; }
        if (!ou || ou === D.body) continue;
        var ocs = getComputedStyle(ou), ruimte = ou.clientWidth - parseFloat(ocs.paddingLeft) - parseFloat(ocs.paddingRight);
        if (el.offsetWidth > ruimte + 1 && cs.position !== 'fixed' && cs.position !== 'absolute') {
          if (/grid|flex/.test(ocs.display) && el.style.minWidth !== '0px') { el.style.minWidth = '0'; n++; }
          if (/^(INPUT|SELECT|TEXTAREA|IMG|TABLE|PRE|VIDEO|CANVAS)$/.test(el.tagName) && el.style.maxWidth !== '100%') { el.style.maxWidth = '100%'; n++; }
        }
        if (!el.childElementCount && el.scrollWidth > el.clientWidth + 1 && el.style.overflowWrap !== 'anywhere') { el.style.overflowWrap = 'anywhere'; n++; }
      }
      if (!n) return;
    }
  }
  var later = null;
  function bijwerken() { clearTimeout(later); later = setTimeout(function () { plaats(); herstel(); }, 120); }

  /* ---------- tik op een tekst ---------- */
  var KLIK = 'a,button,input,select,textarea,label,summary,[role="button"],[role="tab"],[role="link"],[contenteditable=""],[contenteditable="true"]';
  D.addEventListener('click', function (e) {
    var t = e.target;
    if (!t || !t.closest || t.closest('#lh-root')) return;
    if (t.closest(KLIK)) { if (alles) stopAlles(); return; }
    if (!S.voor) return;
    var sel = '';
    try { sel = String(window.getSelection() || '').trim(); } catch (x) {}
    if (sel.length > 1) { alles = null; zetKnop(); zeg(sel, null); return; }
    var b = blok(t); if (!b || b.closest(NIET)) return;
    var delen = teksten(b, b), tekst = delen.map(function (x) { return x.tekst; }).join(' ');
    if (tekst.length < 2) return;
    alles = null; gepauzeerd = false; zetKnop();
    zeg(tekst, b);
  });

  /* ---------- leesliniaal ---------- */
  var linY = null;
  function zetLin(y) {
    if (!lin) return;
    linY = Math.max(10, Math.min(innerHeight - 10, y));
    lin.style.top = Math.round(linY - lin.offsetHeight / 2) + 'px';
  }
  D.addEventListener('pointermove', function (e) { if (S.liniaal && e.pointerType === 'mouse') zetLin(e.clientY); }, { passive: true });
  D.addEventListener('pointerdown', function (e) { if (S.liniaal && e.pointerType !== 'mouse' && !e.target.closest('#lh-root')) zetLin(e.clientY); }, { passive: true });
  D.addEventListener('keydown', function (e) {
    if (!S.liniaal || (e.target.closest && e.target.closest('input,textarea,select,[contenteditable]'))) return;
    if (e.key === 'ArrowDown') zetLin((linY == null ? innerHeight * 0.4 : linY) + 30);
    else if (e.key === 'ArrowUp') zetLin((linY == null ? innerHeight * 0.4 : linY) - 30);
  });

  window.addEventListener('pagehide', function () { try { if (syn) syn.cancel(); } catch (e) {} });
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', bouw); else bouw();
})();
