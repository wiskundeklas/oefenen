/* ---------- de les ---------- */
const META={title:'Kommagetallen min',intro:'Je leert kommagetallen aftrekken onder elkaar. Zet komma onder komma, het grootste getal boven. Soms moet je lenen, ook over de komma heen.'};
const LV=[
 {t:'Komma onder komma',sub:'Het grootste getal boven',n:10,gen:mk(['kk_onderM','kk_nul2','kk_groot','dm0','kk_waar','kk_onderM','dm0','kk_geheelM','kk_nul2','dm0']),steps:[
  {h:'Komma onder komma',txt:'Zet kommagetallen altijd komma onder komma.\nBij min staat het grootste getal boven.\nTik op Volgende.',w:'komma'}]},
 {t:'Lenen',sub:'Ook over de komma heen',n:10,gen:mk(['dm1','dm1','dmlend','dm2','dm1','dm2','dm3','dm2','dmlend','dm3']),steps:[
  {h:'Lenen bij de buurman',txt:'Is het bovenste cijfer te klein? Leen 1 van de buurman links. Dit heet ook inwisselen.\nDat mag ook over de komma heen: 1 hele is 10 tienden.\nTik op Volgende stap.',w:'lenen'}]},
 {t:'Nullen en wisselgeld',sub:'Zoals 10 − 3,25',n:10,gen:mk(['dmg','dme','dmv','dmg','dme','dml','dmg','dme','dmv','dml']),steps:[
  {h:'Een heel getal min een kommagetal',txt:'Een heel getal heeft de komma achteraan: 10 = 10,00.\nLeen over de nullen heen, net als bij gewone getallen.\nTik op Volgende stap.',w:'nul'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
const TPLAN=[[0,'kk_onderM'],[0,'kk_nul2'],[0,'dm0'],[1,'dm1'],[1,'dm2'],[1,'dmlend'],[1,'dm3'],[2,'dmg'],[2,'dme'],[2,'dmv']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
