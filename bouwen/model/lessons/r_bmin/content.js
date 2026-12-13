/* ---------- de les ---------- */
const META={title:'Breuken min',intro:'Je leert min met breuken. Eerst met dezelfde noemer. Dan met andere noemers: zonder rest of met rest. Tot slot met een heel getal ervoor. Soms wissel je dan een hele in.'};
const LV=[
 {t:'Dezelfde noemer',sub:'Doe min met de tellers',n:6,gen:mk(['m_ver','m_bar','m_mc','m_noem','m_ver','m_ctx']),steps:[
  {h:'Dezelfde noemer',txt:'Zijn de noemers gelijk? Doe dan alleen min met de tellers.\nDe noemer blijft hetzelfde.\nTik op Volgende stap.',w:'gelijk'}]},
 {t:'Andere noemers, geen rest',sub:'Zoals 5/6 − 1/3',n:8,gen:mk(['p_deel','p_welke','p_conv','p_som','p_mul','p_som','p_ctx','p_som']),steps:[
  {h:'Geen rest',txt:'Kijk alleen naar de noemers. Deel de grote noemer door de kleine.\nGeen rest? Doe de breuk met de kleine noemer boven en onder keer dat getal.\nTik op Volgende stap.',w:'past'}]},
 {t:'Andere noemers, met rest',sub:'Zoals 1/3 − 1/5',n:8,gen:mk(['k_rest','k_N','k_conv','k_som','k_conv','k_som','k_ctx','k_som']),steps:[
  {h:'Met rest',txt:'Deel de grote noemer door de kleine. Is er een rest?\nDoe dan elke breuk boven en onder keer de noemer van de andere breuk.\nTik op Volgende stap.',w:'rest'}]},
 {t:'Gemengde breuken',sub:'Soms een hele inwisselen',n:8,gen:mk(['h_heel','h_som','h_fit','h_som','h_rest','h_wis','h_ctx','h_mix']),steps:[
  {h:'Hele getallen en breuken',txt:'Maak eerst de noemers gelijk, zoals je hebt geleerd.\nDoe dan min met de hele getallen en min met de tellers.\nTik op Volgende stap.',w:'gemengd'},
  {h:'Een hele inwisselen',txt:'Is de breuk boven te klein? Wissel dan 1 hele in.\nBijvoorbeeld: 1 hele is 4 vierde.\nTik op Volgende stap.',w:'wissel'},
  {h:'Het filmpje',txt:'In dit filmpje zie je plus en min met breuken.\nMaken ze de noemers op een andere manier gelijk? Dat mag ook.\nHet filmpje laadt pas als je op de knop tikt.',w:'film'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'m_ver'],[0,'m_bar'],[1,'p_som'],[1,'p_som'],[1,'p_conv'],[2,'k_som'],[2,'k_som'],[2,'k_N'],[3,'h_som'],[3,'h_wis']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
