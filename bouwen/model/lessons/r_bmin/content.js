/* ---------- de les ---------- */
const META={title:'Breuken min',intro:'Je leert min met breuken. Eerst met dezelfde noemer. Dan met andere noemers: maak je van de kleine noemer de grote, of doe je de noemers keer elkaar? Tot slot met een heel getal ervoor. Soms wissel je dan een hele in.'};
const LV=[
 {t:'Dezelfde noemer',sub:'Doe min met de tellers',n:6,gen:mk(['m_ver','m_bar','m_mc','m_noem','m_ver','m_ctx']),steps:[
  {h:'Dezelfde noemer',txt:'Zijn de noemers gelijk? Doe dan alleen min met de tellers.\nDe noemer blijft hetzelfde.\nTik op Volgende stap.',w:'gelijk'}]},
 {t:'Kleine noemer wordt de grote',sub:'Zoals 5/6 − 1/3',n:8,gen:mk(['p_past','p_welke','p_conv','p_som','p_mul','p_som','p_ctx','p_som']),steps:[
  {h:'Kleine noemer wordt de grote',txt:'Kun je van de kleine noemer de grote maken? Kijk in de tafel: 3, 6.\nJa? Doe dan bij die breuk onder en boven keer hetzelfde getal.\nTik op Volgende stap.',w:'past'}]},
 {t:'Noemers keer elkaar',sub:'Zoals 1/3 − 1/5',n:8,gen:mk(['k_past','k_wat','k_N','k_conv','k_som','k_past','k_som','k_ctx']),steps:[
  {h:'Noemers keer elkaar',txt:'Kun je van de kleine noemer de grote niet maken? Doe dan de noemers keer elkaar: 3 × 5 = 15.\nDoe elke breuk boven en onder keer de noemer van de andere breuk.\nTik op Volgende stap.',w:'rest'}]},
 {t:'Gemengde breuken',sub:'Soms een hele inwisselen',n:8,gen:mk(['h_heel','h_som','h_fit','h_som','h_rest','h_wis','h_ctx','h_mix']),steps:[
  {h:'Hele getallen en breuken',txt:'Maak eerst de noemers gelijk, zoals je hebt geleerd.\nDoe dan min met de hele getallen en min met de tellers.\nTik op Volgende stap.',w:'gemengd'},
  {h:'Een hele inwisselen',txt:'Is de breuk boven te klein? Wissel dan 1 hele in.\nBijvoorbeeld: 1 hele is 4 vierde.\nTik op Volgende stap.',w:'wissel'},
  {h:'Het filmpje',txt:'In dit filmpje zie je plus en min met breuken.\nMaken ze de noemers op een andere manier gelijk? Dat mag ook.\nHet filmpje laadt pas als je op de knop tikt.',w:'film'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'m_ver'],[0,'m_bar'],[1,'p_som'],[1,'p_som'],[1,'p_conv'],[2,'k_som'],[2,'k_som'],[2,'k_N'],[3,'h_som'],[3,'h_wis']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
