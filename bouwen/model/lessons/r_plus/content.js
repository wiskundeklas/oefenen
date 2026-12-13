/* ---------- de les ---------- */
const META={title:'Plus',intro:'Je leert plussommen maken. Eerst op de getallenlijn: maak eerst 10, dan komt de rest erbij. Daarna onder elkaar, ook met honderdtallen. Pak een kladblaadje erbij.'};
const LV=[
 {t:'Plus op de getallenlijn',sub:'Maak eerst 10, dan de rest',n:10,gen:mk(['split','sp','split','sp','kaal','sp2','kaal','tien','sp3','sp']),steps:[
  {h:'5 + 8: eerst naar 10',txt:'Maak eerst 10: 5 + 5 = 10.\nDan de rest erbij: 10 + 3 = 13.\nTik op Volgende stap.',w:'via10'},
  {h:'Springen met tientallen',txt:'Komt er een tiental bij? Spring dan met sprongen van 10.\nDaarna de eenheden.\nTik op de knop.',w:'tien'}]},
 {t:'Onder elkaar',sub:'Eenheden onder eenheden',n:10,gen:mk(['ok','ok','okw','okc','okc','okc','okc','okc','ok','okctx']),steps:[
  {h:'Plus onder elkaar',txt:'Zet de getallen recht onder elkaar: eenheden (E) onder eenheden, tientallen (T) onder tientallen.\nBegin rechts. Is het 10 of meer? Schrijf de eenheden op en onthoud 1.\nTik op Volgende stap.',w:'onder'}]},
 {t:'Met honderdtallen',sub:'H, T en E onder elkaar',n:10,gen:mk(['ho','ho','ho','ho','ho2','ho2','ho2','hoctx','hoctx','ho']),steps:[
  {h:'Honderdtallen erbij',txt:'Nu zijn er ook honderdtallen (H). Die komen helemaal links.\nJe doet hetzelfde: eerst E, dan T, dan H.\nTik op Volgende stap.',w:'honderd'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'sp'],[0,'kaal'],[0,'tien'],[1,'ok'],[1,'okc'],[1,'okc'],[2,'ho'],[2,'ho2'],[2,'ho'],[2,'hoctx']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
