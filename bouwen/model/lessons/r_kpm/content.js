/* ---------- de les ---------- */
const META={title:'Kommagetallen plus en min',intro:'Je leert plus en min met kommagetallen. Het belangrijkste: zet komma onder komma. Daarna oefen je plus en min apart. Pak een kladblaadje erbij.'};
const LV=[
 {t:'Komma onder komma',sub:'Het belangrijkste moment',n:10,gen:mk(['kk_onder','kk_nul','kk_onder','kk_waar','kk_nul2','kk_som','kk_geheel','kk_onder','kk_som','kk_nul']),steps:[
  {h:'Komma onder komma',txt:'Zet kommagetallen altijd komma onder komma.\nDan staan de eenheden onder de eenheden. En de tienden onder de tienden.\nTik op Volgende.',w:'komma'}]},
 {t:'Plus met kommagetallen',sub:'Komma onder komma, dan optellen',n:10,gen:mk(['dp1','dp1','dp2','dp2','dpg','dp2','dpe','dp1','dp2','dpm']),steps:[
  {h:'Plus onder elkaar',txt:'Zet komma onder komma. Vul aan met een 0 als dat nodig is.\nReken van rechts naar links, net als bij gewone getallen.\nZet de komma in het antwoord recht onder de andere komma\'s.\nTik op Volgende stap.',w:'plus'}]},
 {t:'Min met kommagetallen',sub:'Ook met lenen',n:10,gen:mk(['dm1','dm1','dmlend','dm2','dm2','dmg','dm1','dme','dm2','dmg']),steps:[
  {h:'Min onder elkaar',txt:'Zet komma onder komma. Het grootste getal boven.\nVul aan met nullen. Bij 10 − 3,25 schrijf je 10,00.\nLeen als het nodig is. Ook over de komma heen.\nTik op Volgende stap.',w:'min'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'kk_onder'],[0,'kk_nul'],[1,'dp1'],[1,'dp2'],[1,'dpe'],[1,'dpg'],[2,'dm1'],[2,'dm2'],[2,'dmg'],[2,'dme']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
