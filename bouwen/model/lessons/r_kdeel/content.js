/* ---------- de les ---------- */
const META={title:'Kommagetallen delen',intro:'Je leert delen met kommagetallen in 3 stappen. Stap 1: maak de deler heel. Stap 2: deel zoals je gewend bent. Stap 3: schat of je antwoord klopt.'};
const LV=[
 {t:'Stap 1: maak de deler heel',sub:'Allebei × 10, × 100 of × 1000',n:10,gen:mk(['mdeler','dkwhich','dkstep','mnew','dk10','dkwhy','dkwhich','mnew','dk10b','dk100']),steps:[
  {h:'Het antwoord blijft gelijk',txt:'Doe je allebei de getallen keer hetzelfde getal? Dan blijft het antwoord gelijk.\nTik op Volgende.',w:'gelijk'},
  {h:'Maak de deler heel',txt:'De deler is het getal waar je door deelt.\nStaat daar een komma in? Doe dan allebei × 10, × 100 of × 1000 tot de komma weg is.\nTik op Volgende stap.',w:'heel'}]},
 {t:'Stap 2: deel zoals je gewend bent',sub:'Met een komma in je antwoord',n:10,gen:mk(['sk1','skmc','sk1','sk0','sk2','skgeld','sk1','sk0','skmc','skgeld']),steps:[
  {h:'Deel zoals je gewend bent',txt:'Maak een staartdeling.\nGa je voorbij de komma? Zet dan meteen een komma in je antwoord.\nTik op Volgende stap.',w:'staart'},
  {h:'Komt het niet mooi uit?',txt:'Zet dan een 0 achter de komma en deel verder.\nTik op Volgende stap.',w:'nullen'}]},
 {t:'Stap 3: schat je antwoord',sub:'Klopt het ongeveer?',n:10,gen:mk(['schat','kan','flesjes','schat','snoep','kan','touw','dk10b','flesjes','dk100']),steps:[
  {h:'Schat je antwoord',txt:'Maak er makkelijke getallen van. 28,8 : 24 is ongeveer 30 : 25. Dat is iets meer dan 1.\nKlopt je antwoord met je schatting?\nTik op Volgende stap.',w:'schat'},
  {h:'Alle stappen samen',txt:'Stap 1: maak de deler heel. Stap 2: deel. Stap 3: kijk of het klopt.\nTik op Volgende stap.',w:'echt'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'dkwhich'],[0,'mnew'],[0,'dk10'],[1,'sk1'],[1,'sk0'],[1,'skgeld'],[2,'schat'],[2,'kan'],[2,'flesjes'],[2,'snoep']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
