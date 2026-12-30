/* Advies aan het einde van een projectopdracht: bij welk soort sommen maakte de leerling
   meer dan de helft fout, en welke rekenles hoort daarbij? Gebruikt door verhalen.html en dag-als-student.html.
   LES: onderwerp -> [naam in de zin, bestand, onderdeel (1 = eerste) waar de knop meteen begint]. */
(function (w) {
  'use strict';
  var LES = {
    tijd: ['klokkijken en tijd', 'rekenles-tijd.html', 4],
    duur: ['klokkijken en tijd', 'rekenles-tijd.html', 3],
    plus: ['plus', 'rekenles-plus.html', 1],
    min: ['min', 'rekenles-min.html', 1],
    keer: ['keer', 'rekenles-keer.html', 1],
    delen: ['delen', 'rekenles-delen.html', 1],
    kommaplus: ['plus met kommagetallen', 'rekenles-komma-plus.html', 1],
    kommamin: ['min met kommagetallen', 'rekenles-komma-min.html', 1],
    kommakeer: ['keer met kommagetallen', 'rekenles-komma-keer.html', 1],
    kommadelen: ['delen met kommagetallen', 'rekenles-komma-delen.html', 1],
    deel: ['procenten van een getal', 'rekenles-procenten-tabel.html', 3],
    procent: ['procenten uitrekenen', 'rekenles-procenten-tabel.html', 4],
    korting: ['korting', 'rekenles-procenten-korting.html', 1],
    omhoog: ['prijzen met procenten erbij', 'rekenles-procenten-korting.html', 3],
    temp: ['temperatuur', 'rekenles-temperatuur.html', 2],
    lengte: ['lengte meten', 'rekenles-meten.html', 1],
    gewicht: ['gewicht en inhoud', 'rekenles-meten.html', 2],
    omtrek: ['omtrek', 'rekenles-meten.html', 3],
    opp: ['oppervlakte', 'rekenles-meten.html', 4],
    tabel: ['tabellen lezen', 'rekenles-tabellen-grafieken.html', 1],
    getal: ['getallen vergelijken en afronden', 'rekenles-getallen.html', 4],
    kompas: ['de kompasroos', 'kompasroos.html', 1]
  };
  /* lijst: [{ o: onderwerp, goed: in één keer goed, shown: antwoord moest getoond worden }] */
  function kies(lijst) {
    var g = {};
    lijst.forEach(function (x) {
      var l = LES[x.o]; if (!l) return;
      var r = g[l[0]] || (g[l[0]] = { naam: l[0], tot: 0, fout: 0, shown: 0, sub: {} });
      r.tot++; if (!x.goed) { r.fout++; r.sub[x.o] = (r.sub[x.o] || 0) + 1; } if (x.shown) r.shown++;
    });
    return Object.keys(g).map(function (k) { return g[k]; })
      .filter(function (r) { return r.fout * 2 > r.tot && (r.tot > 1 || r.shown); })
      .sort(function (a, b) { return b.fout - a.fout || b.fout / b.tot - a.fout / a.tot || b.shown - a.shown; })
      .slice(0, 3)
      .map(function (r) { var o = Object.keys(r.sub).sort(function (a, b) { return r.sub[b] - r.sub[a]; })[0]; r.href = '../' + LES[o][1] + '#start-' + LES[o][2]; return r; });
  }
  function html(lijst) {
    var a = kies(lijst), fout = lijst.filter(function (x) { return !x.goed; }).length;
    if (!lijst.length) return '';
    if (!a.length) return '<div class="card advies"><h2>Mijn advies</h2><p>' + (fout ? '<b>Goed gewerkt!</b> Bij geen enkel soort som had je meer dan de helft fout. Je hoeft nu niets extra te oefenen.' : '<b>Super!</b> Je had alles in één keer goed.') + '</p></div>';
    var n = a.map(function (r) { return '<b>' + r.naam + '</b>'; }), zin = n.length === 1 ? n[0] : n.slice(0, -1).join(', ') + ' en ' + n[n.length - 1];
    return '<div class="card advies"><h2>Mijn advies</h2><p>In deze opdracht lijkt het dat jij moeite hebt met ' + zin + '. Daarom adviseer ik jou ' +
      (a.length === 1 ? 'dit rekenhoofdstuk' : 'deze ' + a.length + ' rekenhoofdstukken') + ' te oefenen:</p>' +
      a.map(function (r) {
        return '<div class="adv"><span><b>' + r.naam.charAt(0).toUpperCase() + r.naam.slice(1) + '</b><small>' + r.fout + ' van de ' + r.tot + ' ' + (r.tot === 1 ? 'vraag' : 'vragen') + ' niet in één keer goed</small></span><a class="advknop" href="' + r.href + '">Oefen nu →</a></div>';
      }).join('') + '</div>';
  }
  var st = document.createElement('style');
  st.textContent = '.adv{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;border:2px solid var(--line);border-radius:14px;padding:12px 14px;margin:10px 0 0}' +
    '.adv span{flex:1 1 170px;min-width:0}.adv b,.adv small{display:block}.adv small{margin-top:2px;opacity:.8}' +
    '.advknop{flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;min-height:50px;padding:8px 20px;border-radius:14px;background:#0b336d;color:#fff!important;font-weight:800;text-decoration:none}' +
    '.advknop:focus-visible{outline:3px solid #ffc533;outline-offset:2px}@media (max-width:430px){.advknop{flex:1 1 100%}}';
  document.head.appendChild(st);
  w.ADVIES = { LES: LES, kies: kies, html: html };
})(window);
