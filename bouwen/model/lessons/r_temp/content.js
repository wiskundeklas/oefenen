/* ---------- de les ---------- */
const META={title:'Temperatuur',intro:'Je leert een thermometer aflezen, ook onder nul. Je rekent het verschil tussen twee temperaturen uit. En je leest het weer van de week af in een grafiek.'};
const LV=[
 {t:'De thermometer',sub:'Graden Celsius',n:5,gen:mk(['leest','schaal','kleding','schatT','warmer']),steps:[
  {h:'Hoe warm is het?',txt:'Een thermometer meet de temperatuur in graden: °C.\nTrek het rode stuk omhoog of omlaag. Kijk wat het poppetje aantrekt.',w:'temp'},
  {h:'Streepjes tellen',txt:'Niet elke thermometer is hetzelfde.\nKijk eerst hoeveel graden één streepje is.\nKies een thermometer.',w:'schaal'}]},
 {t:'Onder nul',sub:'Min-graden',n:5,gen:mk(['leestNeg','warmst','kouder','tord','onder0']),steps:[
  {h:'Onder nul',txt:'Onder 0 °C vriest het. Dan zet je een min voor het getal: −5 °C.\nTrek de thermometer naar beneden.',w:'tempneg'},
  {h:'Wat is kouder?',txt:'Hoe lager, hoe kouder. −8 °C is kouder dan −3 °C.\nKies twee temperaturen.',w:'kouder'}]},
 {t:'Hoeveel graden verschil?',sub:'Spring via 0',n:5,gen:mk(['verschilq','stijg','daal','dagnacht','verschilMc']),steps:[
  {h:'Verschil via 0',txt:'Gaat het over 0 heen? Spring dan eerst naar 0.\nTel daarna de twee sprongen op.\nTik op de knop.',w:'verschil'},
  {h:'Warmer en kouder',txt:'Warmer: je gaat omhoog. Kouder: je gaat omlaag.\nKies een begin en tik op een knop.',w:'stijg'}]},
 {t:'Het weer van de week',sub:'Temperatuur in een grafiek',n:5,gen:mk(['hoogste','laagste','verschilDag','tabelT','boven0']),steps:[
  {h:'Een weekgrafiek',txt:'In een lijngrafiek zie je de temperatuur per dag.\nTik op een dag en lees de temperatuur af.',w:'week'},
  {h:'Een tabel met temperaturen',txt:'In de tabel staan de laagste en de hoogste temperatuur.\nHet verschil reken je uit met sprongen.\nTik op een dag.',w:'tabelt'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'leest'],[0,'kleding'],[0,'schatT'],[1,'leestNeg'],[1,'warmst'],[2,'verschilq'],[2,'stijg'],[2,'dagnacht'],[3,'hoogste'],[3,'verschilDag']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
