/* ---------- de les ---------- */
const META={title:'Plus',intro:'Je leert plussommen maken. Eerst op de getallenlijn met sprongen. Daarna onder elkaar: eenheden onder eenheden, tientallen onder tientallen. Pak een kladblaadje erbij.'};
const LV=[
 {t:'Plus op de getallenlijn',sub:'Spring eerst naar het hele tiental',n:10,gen:mk(['sp','sp','sp2','sp2','kaal','kaal','tien','tien','sp3','sp']),steps:[
  {h:'8 + 5 op de getallenlijn',txt:'Begin bij 8. Spring eerst naar 10: dat is + 2.\nDan nog + 3. Je komt bij 13.\nTik op de knop.',w:'spring'},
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
