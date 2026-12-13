/* ---------- de les ---------- */
const META={title:'Kommagetallen plus',intro:'Je leert plus met kommagetallen, onder elkaar. Het belangrijkste: zet komma onder komma. Daarna reken je zoals altijd, van rechts naar links.'};
const LV=[
 {t:'Komma onder komma',sub:'Het belangrijkste moment',n:10,gen:mk(['kk_onder','kk_nul','kk_onder','kk_waar','kk_som','kk_geheel','kk_onder','kk_som','kk_nul','kk_som']),steps:[
  {h:'Komma onder komma',txt:'Zet kommagetallen altijd komma onder komma.\nDan staan de eenheden onder de eenheden. En de tienden onder de tienden.\nTik op Volgende.',w:'komma'}]},
 {t:'Plus onder elkaar',sub:'Ook met onthouden',n:10,gen:mk(['dp1','dp1','dpc','dp2','dp2','dpg','dp1','dp2','dpg','dp2']),steps:[
  {h:'Plus onder elkaar',txt:'Zet komma onder komma. Vul aan met een 0 als dat nodig is.\nReken van rechts naar links, net als bij gewone getallen.\nZet de komma in het antwoord recht onder de andere komma\'s.\nTik op Volgende stap.',w:'plus'}]},
 {t:'In het echt',sub:'Geld, meters, kilo en liter',n:10,gen:mk(['dpe','dpm','dpk','dpe','dpl','dps','dpe','dpm','dpk','dpl']),steps:[
  {h:'Geld en maten',txt:'Bij geld schrijf je altijd 2 cijfers achter de komma.\nZet de bedragen onder elkaar, komma onder komma.\nTik op Volgende stap.',w:'echt'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
const TPLAN=[[0,'kk_onder'],[0,'kk_nul'],[0,'kk_som'],[1,'dp1'],[1,'dp2'],[1,'dpg'],[1,'dpc'],[2,'dpe'],[2,'dpm'],[2,'dpk']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
