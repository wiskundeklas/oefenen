/* ---------- de les ---------- */
const META={title:'Breuken optellen',intro:'Je leert breuken optellen in 3 stappen. Stap 1: maak de noemers gelijk. Stap 2: tel de tellers op. Stap 3: vereenvoudig. Zo staat het ook op breuken.nl.'};
const LV=[
 {t:'Gelijke noemers',sub:'Tel de tellers op',n:10,gen:mk(['g_som','g_bar','g_mc','g_som','g_noem','g_bar','g_simp','g_som','g_ctx','g_simp']),steps:[
  {h:'Gelijke noemers',txt:'Zijn de noemers gelijk? Tel dan alleen de tellers op.\nDe noemer blijft hetzelfde.\nBijvoorbeeld: 1 vijfde plus 2 vijfde is 3 vijfde.\nTik op Volgende stap.',w:'gelijk'}]},
 {t:'Verschillende noemers',sub:'Eerst gelijknamig maken',n:10,gen:mk(['o_N','o_conv','o_som','o_kies','o_som','o_mul','o_som','o_conv','o_ctx','o_som']),steps:[
  {h:'Maak de noemers gelijk',txt:'Past de kleinste noemer in de grootste? Dan neem je de grootste noemer.\nZo niet: probeer de grootste noemer keer 2, keer 3, en zo verder.\nDoe teller en noemer keer hetzelfde getal.\nTik op Volgende stap.',w:'ongelijk'},
  {h:'Het filmpje',txt:'In dit filmpje zie je plus en min met breuken.\nHet filmpje komt van YouTube. Het laadt pas als je op de knop tikt.',w:'film'}]},
 {t:'Met helen',sub:'En meer dan 1 hele',n:10,gen:mk(['h_som','h_over','h_carry','h_simp','h_som','h_over','h_ctx','h_carry','h_simp','h_ctx']),steps:[
  {h:'Helen en breuken',txt:'Tel de helen bij de helen. Tel de breuken bij de breuken.\nIs de breuk meer dan 1 hele? Haal de hele eruit.\nVereenvoudig als het kan.\nTik op Volgende stap.',w:'helen'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
const TPLAN=[[0,'g_som'],[0,'g_bar'],[0,'g_simp'],[1,'o_N'],[1,'o_som'],[1,'o_som'],[1,'o_conv'],[2,'h_som'],[2,'h_over'],[2,'h_carry']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
