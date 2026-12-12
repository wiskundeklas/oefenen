/* ---------- de les ---------- */
const META={title:'Komma verschuiven',intro:'Je leert keer en delen door 10, 100 en 1000. De komma schuift dan. Tel de nullen: zoveel plaatsen schuift de komma.'};
const LV=[
 {t:'Keer 10, 100 en 1000',sub:'De komma schuift naar rechts',n:10,gen:mk(['k10','k10','kpl','k100','k100','kgeheel','k1000','kmis','k1000','k100']),steps:[
  {h:'Keer 10, 100 en 1000',txt:'Bij keer 10 wordt het getal 10 keer zo groot.\nDe komma schuift naar rechts. Tel de nullen: × 100 is 2 plaatsen.\nIs er geen cijfer meer? Zet er een 0 bij.\nTik op een som.',w:'keer'}]},
 {t:'Delen door 10, 100 en 1000',sub:'De komma schuift naar links',n:10,gen:mk(['d10','d10','kpl','d100','d100','dnul','d1000','dpl','d1000','d100']),steps:[
  {h:'Delen door 10, 100 en 1000',txt:'Bij delen door 10 wordt het getal 10 keer zo klein.\nDe komma schuift naar links. Tel weer de nullen.\nEen heel getal heeft de komma achteraan. Zet een 0 vooraan als dat nodig is.\nTik op een som.',w:'deel'}]},
 {t:'In het echt',sub:'Meter, kilo, liter en geld',n:10,gen:mk(['cm','mtr','gram','kg','geld100','geld10','liter','k100','d100','kpl']),steps:[
  {h:'Maten omrekenen',txt:'1 meter = 100 centimeter. 1 kilo = 1000 gram. 1 liter = 1000 milliliter.\nVan meter naar centimeter: × 100.\nVan centimeter naar meter: : 100.\nTik op een som.',w:'echt'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'k10'],[0,'k100'],[0,'k1000'],[0,'kpl'],[1,'d10'],[1,'d100'],[1,'d1000'],[2,'cm'],[2,'kg'],[2,'geld10']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
