/* ---------- de les ---------- */
const META={title:'Kommagetallen keer',intro:'Je leert keer met kommagetallen. Reken eerst zonder komma. Tel dan de cijfers achter de komma. Zet de komma terug. Schat om te controleren.'};
const LV=[
 {t:'Kommagetal keer heel getal',sub:'Zoals 3,4 × 6',n:10,gen:mk(['kk1','kk1','kkz','kk2','kk1','kkn','kk2','kctx','kk1','kk2']),steps:[
  {h:'Zonder komma rekenen',txt:'Haal de komma weg en reken zoals altijd.\nTel de cijfers achter de komma.\nZet in het antwoord evenveel cijfers achter de komma.\nTik op Volgende stap.',w:'heel'}]},
 {t:'Twee kommagetallen',sub:'Zoals 1,5 × 2,4',n:10,gen:mk(['kk3','kk3','kkcnt','kk0','kk3','kkmc','kk0','kk3','kk0','kk3']),steps:[
  {h:'Twee kommagetallen',txt:'Tel de cijfers achter de komma van allebei de getallen.\nZijn er te weinig cijfers? Zet er een 0 voor.\nBij 0,4 × 0,3 is het 12. Twee cijfers achter de komma: 0,12.\nTik op Volgende stap.',w:'twee'}]},
 {t:'Schatten en in het echt',sub:'Klopt de komma?',n:10,gen:mk(['ksch','kwaar','kctx2','kplank','ksch','kwaar','ktuin','kctx','kctx2','kwaar']),steps:[
  {h:'Eerst schatten',txt:'Rond de getallen af en reken uit.\nDan weet je ongeveer hoe groot het antwoord is.\nZo zie je waar de komma moet.\nTik op Volgende stap.',w:'schat'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'kk1'],[0,'kk2'],[0,'kkz'],[0,'kctx'],[1,'kk3'],[1,'kk0'],[1,'kkmc'],[2,'ksch'],[2,'kwaar'],[2,'kctx2']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
