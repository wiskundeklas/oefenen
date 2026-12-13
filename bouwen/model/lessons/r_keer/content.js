/* ---------- de les ---------- */
const META={title:'Keer onder elkaar',intro:'Je leert keersommen onder elkaar maken. Eerst een getal keer een tiental, zoals 6 × 23. Daarna een tiental keer een tiental, zoals 23 × 14. Ken je de tafels nog niet goed? Oefen dan eerst de les Tafels.'};
const LV=[
 {t:'Keer een tiental',sub:'Zoals 6 × 23',n:10,gen:mk(['m1a','m1a','m1w','m1b','m1b','m1b','m1b','m1b','m1ctx','m1ctx']),steps:[
  {h:'Eerst splitsen',txt:'Bij 6 × 23 splits je 23 in 20 en 3.\n6 × 20 = 120 en 6 × 3 = 18.\nSamen is dat 138.',w:'splits'},
  {h:'Keer onder elkaar',txt:'Zet het kleinste getal onder. Begin rechts, bij de eenheden.\nIs het 10 of meer? Schrijf de eenheden op. Onthoud de tientallen.\nTik op Volgende stap.',w:'keer1'}]},
 {t:'Tiental keer tiental',sub:'Zoals 23 × 14',n:10,gen:mk(['m2s1','m2','m2','m2s2','m2part','m2','m2','m2why','m2','m2ctx']),steps:[
  {h:'In 3 stappen',txt:'Stap 1: keer de eenheden.\nStap 2: keer de tientallen. Zet eerst een 0.\nStap 3: tel op.\nTik op Volgende stap.',w:'keer2'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'m1a'],[0,'m1b'],[0,'m1b'],[0,'m1w'],[0,'m1ctx'],[1,'m2'],[1,'m2'],[1,'m2s1'],[1,'m2part'],[1,'m2ctx']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
