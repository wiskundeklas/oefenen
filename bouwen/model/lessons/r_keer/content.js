/* ---------- de les ---------- */
const META={title:'Keer',intro:'Je leert keersommen maken. Eerst de tafels, met handige trucjes. Daarna een getal keer een tiental, onder elkaar. Tot slot een tiental keer een tiental, stap voor stap. Pak een kladblaadje erbij.'};
const LV=[
 {t:'De tafels',sub:'Keer is vaker hetzelfde optellen',n:10,gen:mk(['herh','dots','taf','taf','taf','omdr','truc5','truc9','tafmis','tctx']),steps:[
  {h:'Wat is keer?',txt:'3 × 4 betekent: 3 keer 4. Dat zijn 3 groepjes van 4.\n4 + 4 + 4 = 12.\nTik op de knoppen.',w:'keer'},
  {h:'De tafels oefenen',txt:'Kies een tafel. Tik op een som. Dan zie je het antwoord.\nOnder de tafel staat een handig trucje.',w:'tafel'}]},
 {t:'Keer een tiental',sub:'Zoals 6 × 23',n:10,gen:mk(['m1a','m1a','m1w','m1b','m1b','m1b','m1b','m1b','m1ctx','m1ctx']),steps:[
  {h:'Eerst splitsen',txt:'Bij 6 × 23 splits je 23 in 20 en 3.\n6 × 20 = 120 en 6 × 3 = 18.\nSamen is dat 138.',w:'splits'},
  {h:'Keer onder elkaar',txt:'Zet het kleinste getal onder. Begin rechts, bij de eenheden.\nIs het 10 of meer? Schrijf de eenheden op. Onthoud de tientallen.\nTik op Volgende stap.',w:'keer1'}]},
 {t:'Tiental keer tiental',sub:'Zoals 23 × 14',n:10,gen:mk(['m2s1','m2','m2','m2s2','m2part','m2','m2','m2why','m2','m2ctx']),steps:[
  {h:'In 3 stappen',txt:'Stap 1: keer de eenheden.\nStap 2: keer de tientallen. Zet eerst een 0.\nStap 3: tel op.\nTik op Volgende stap.',w:'keer2'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'taf'],[0,'taf'],[0,'tafmis'],[0,'tctx'],[1,'m1b'],[1,'m1b'],[1,'m1ctx'],[2,'m2'],[2,'m2'],[2,'m2part']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
