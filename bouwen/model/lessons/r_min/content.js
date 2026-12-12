/* ---------- de les ---------- */
const META={title:'Min',intro:'Je leert minsommen maken. Eerst op de getallenlijn met sprongen terug. Daarna onder elkaar, ook met lenen bij de buurman. Pak een kladblaadje erbij.'};
const LV=[
 {t:'Min op de getallenlijn',sub:'Spring eerst terug naar het hele tiental',n:10,gen:mk(['tsp','tsp','tsp2','tsp2','tkaal','tkaal','ttien','ttien','tsp3','tsp']),steps:[
  {h:'13 − 5 op de getallenlijn',txt:'Begin bij 13. Spring eerst terug naar 10: dat is − 3.\nDan nog − 2. Je komt bij 8.\nTik op de knop.',w:'terug'},
  {h:'Terugspringen met tientallen',txt:'Gaat er een tiental af? Spring dan terug met sprongen van 10.\nDaarna de eenheden.\nTik op de knop.',w:'terugtien'}]},
 {t:'Onder elkaar',sub:'Zonder lenen',n:10,gen:mk(['ozl','ozl','ogroot','ozl','ozl','ozl3','ozl3','ozl','ozl3','ozctx']),steps:[
  {h:'Min onder elkaar',txt:'Zet het grootste getal bovenaan. Eenheden onder eenheden, tientallen onder tientallen.\nBegin rechts: boven min onder.\nTik op Volgende stap.',w:'onder'}]},
 {t:'Lenen bij de buurman',sub:'1 − 9 kan niet. Wat nu?',n:10,gen:mk(['ol','ol','olkan','ol','ol','ol','ol3','ol3','ol3','olctx']),steps:[
  {h:'Lenen bij de buurman',txt:'Is het bovenste cijfer te klein? Leen dan 1 tiental van de buurman links. Dit heet ook inwisselen.\nDe buurman wordt 1 minder. Jouw cijfer krijgt er 10 bij.\nTik op Volgende stap.',w:'lenen'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'tsp'],[0,'tkaal'],[0,'ttien'],[1,'ozl'],[1,'ozl3'],[2,'ol'],[2,'ol'],[2,'ol3'],[2,'ol3'],[2,'olctx']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
