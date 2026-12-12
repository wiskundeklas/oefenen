/* ---------- de les ---------- */
const META={title:'Delen',intro:'Je leert delen. Eerst: wat is delen? Daarna delen met splitsen. Tot slot de staartdeling, stap voor stap. Pak een kladblaadje erbij.'};
const LV=[
 {t:'Wat is delen?',sub:'Eerlijk verdelen',n:10,gen:mk(['kaal','kaal','fam','past','kaal','vctx','kaal','mis','vctx2','kaal']),steps:[
  {h:'Eerlijk verdelen',txt:'Delen is eerlijk verdelen.\nIeder kind krijgt evenveel.\nTik op Verdeel.',w:'verdeel'},
  {h:'Keer en delen horen bij elkaar',txt:'Weet je 4 × 6 = 24?\nDan weet je ook 24 : 6 = 4 en 24 : 4 = 6.\nTik op de knop.',w:'familie'}]},
 {t:'Delen met splitsen',sub:'Zoals 63 : 3',n:10,gen:mk(['splt','spl','spl','splt','spl','spl3','spl','spl3','splctx','spl']),steps:[
  {h:'Eerst splitsen',txt:'Bij 63 : 3 splits je 63 in 60 en 3.\n60 : 3 = 20 en 3 : 3 = 1.\nSamen is dat 21.',w:'splitsd'}]},
 {t:'De staartdeling',sub:'Stap voor stap',n:10,gen:mk(['sd2','sdpast','sd2','sd2','sdnaar','sd2','sd3','sd3','sdctx','sd4']),steps:[
  {h:'Zo schrijf je het op',txt:'Schrijf eerst de deler, een streep, het getal en nog een streep.\nHoe vaak past de deler in het eerste cijfer?\nTik op Volgende stap.',w:'staart1'},
  {h:'Er blijft iets over',txt:'Soms blijft er iets over. Dat gaat mee.\nHaal het volgende cijfer naar beneden en reken verder.\nTik op Volgende stap.',w:'staart2'},
  {h:'Het filmpje',txt:'Bekijk hoe je een staartdeling maakt.\nHet filmpje komt van YouTube. Het laadt pas als je op de knop tikt.',w:'film'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'kaal'],[0,'kaal'],[0,'vctx'],[1,'spl'],[1,'spl'],[2,'sd2'],[2,'sd2'],[2,'sd3'],[2,'sdnaar'],[2,'sdctx']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
