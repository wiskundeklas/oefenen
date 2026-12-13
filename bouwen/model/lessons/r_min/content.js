/* ---------- de les ---------- */
const META={title:'Min',intro:'Je leert minsommen maken. Eerst op de getallenlijn: ga eerst terug naar 10, dan gaat de rest eraf. Daarna onder elkaar, ook met lenen bij de buurman. Pak een kladblaadje erbij.'};
const LV=[
 {t:'Min op de getallenlijn',sub:'Eerst terug naar 10, dan de rest',n:10,gen:mk(['tsplit','tsp','tsplit','tsp','tkaal','tsp2','tkaal','ttien','tsp3','tsp']),steps:[
  {h:'13 − 5: eerst terug naar 10',txt:'Ga eerst terug naar 10: 13 − 3 = 10.\nDan gaat de rest eraf: 10 − 2 = 8.\nTik op Volgende stap.',w:'via10'},
  {h:'Terugspringen met tientallen',txt:'Gaat er een tiental af? Spring dan terug met sprongen van 10.\nDaarna de eenheden.\nTik op de knop.',w:'terugtien'}]},
 {t:'Onder elkaar',sub:'Ook met lenen bij de buurman',n:10,gen:mk(['ozl','ogroot','ozl3','ozctx','ol','olkan','ol','ol3','ol','olctx']),steps:[
  {h:'Min onder elkaar',txt:'Zet het grootste getal bovenaan. Eenheden onder eenheden, tientallen onder tientallen.\nBegin rechts: boven min onder.\nTik op Volgende stap.',w:'onder'},
  {h:'Lenen bij de buurman',txt:'Is het bovenste cijfer te klein? Leen dan 1 tiental van de buurman links. Dit heet ook inwisselen.\nDe buurman wordt 1 minder. Jouw cijfer krijgt er 10 bij.\nTik op Volgende stap.',w:'lenen'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'tsp'],[0,'tkaal'],[0,'ttien'],[0,'tsp3'],[1,'ozl'],[1,'ozl3'],[1,'ol'],[1,'ol'],[1,'ol3'],[1,'olctx']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
