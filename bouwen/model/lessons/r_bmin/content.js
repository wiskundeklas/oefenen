/* ---------- de les ---------- */
const META={title:'Breuken aftrekken',intro:'Je leert breuken aftrekken in 3 stappen. Stap 1: maak de noemers gelijk. Stap 2: trek de tellers af. Stap 3: vereenvoudig. Met helen moet je soms een hele inwisselen.'};
const LV=[
 {t:'Gelijke noemers',sub:'Trek de tellers af',n:10,gen:mk(['m_ver','m_bar','m_mc','m_ver','m_noem','m_bar','m_simp','m_ver','m_ctx','m_simp']),steps:[
  {h:'Gelijke noemers',txt:'Zijn de noemers gelijk? Trek dan alleen de tellers af.\nDe noemer blijft hetzelfde.\nBijvoorbeeld: 4 vijfde min 1 vijfde is 3 vijfde.\nTik op Volgende stap.',w:'gelijk'}]},
 {t:'Verschillende noemers',sub:'Eerst gelijknamig maken',n:10,gen:mk(['o_N','o_conv','o_ver','o_kies','o_ver','o_conv','o_ver','o_ctx','o_ver','o_ctx']),steps:[
  {h:'Maak de noemers gelijk',txt:'Past de kleinste noemer in de grootste? Dan neem je de grootste noemer.\nZo niet: probeer de grootste noemer keer 2, keer 3, en zo verder.\nDaarna trek je de tellers af.\nTik op Volgende stap.',w:'ongelijk'}]},
 {t:'Met helen',sub:'Soms een hele inwisselen',n:10,gen:mk(['h_ver','h_wismc','h_wis','h_heel','h_ver','h_wis','h_mix','h_ctx','h_heel','h_mix']),steps:[
  {h:'Een hele inwisselen',txt:'Haal de helen van de helen af. Haal de breuken van de breuken af.\nIs de breuk bovenaan te klein? Wissel dan 1 hele in.\nBijvoorbeeld: 1 hele is 7 zevende.\nTik op Volgende stap.',w:'helen'},
  {h:'Het filmpje',txt:'In dit filmpje zie je plus en min met breuken. Aan het eind: een hele inwisselen.\nHet filmpje komt van YouTube. Het laadt pas als je op de knop tikt.',w:'film'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
const TPLAN=[[0,'m_ver'],[0,'m_bar'],[0,'m_simp'],[1,'o_N'],[1,'o_ver'],[1,'o_ver'],[1,'o_conv'],[2,'h_ver'],[2,'h_wis'],[2,'h_heel']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
