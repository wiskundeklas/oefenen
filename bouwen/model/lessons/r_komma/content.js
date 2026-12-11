/* ---------- de les ---------- */
const META={title:'Kommagetallen',intro:'Je leert wat de cijfers na de komma betekenen. Speel eerst met de knoppen. Maak daarna de vragen. Aan het eind doe je een snelle toets.'};
const LV=[
 {t:'Tienden en honderdsten',sub:'Wat is een cijfer waard?',n:5,gen:mk(['waard','geldk','tienden','veldq','schrijf']),steps:[
  {h:'Geld is een kommagetal',txt:'€ 2,35 is 2 euro en 35 cent.\nNa de komma tel je eerst de munten van 10 cent. Dan de munten van 1 cent.\nTik op de munten en kijk naar het getal.',w:'geld'},
  {h:'Tienden en honderdsten',txt:'Het eerste cijfer na de komma zijn de tienden (t).\nHet tweede cijfer zijn de honderdsten (h).\nTik op een cijfer.',w:'plaats'},
  {h:'Het honderdveld',txt:'Het hele veld is 1. Eén rij is 0,1. Eén hokje is 0,01.\nSchuif en kijk naar het getal.',w:'veld'}]},
 {t:'Kommagetallen vergelijken',sub:'Welk getal is groter?',n:5,gen:mk(['groot','teken','meter','klein','waar']),steps:[
  {h:'Kijk eerst voor de komma',txt:'Kijk eerst naar het getal voor de komma.\nIs dat gelijk? Kijk dan naar de tienden. Dan naar de honderdsten.\nTik op het grootste getal.',w:'vgl'},
  {h:'Meer cijfers is niet altijd groter',txt:'Is 0,45 groter dan 0,5? Nee!\nZet er een 0 achter: 0,50 en 0,45. Nu zie je het.\nTik op de knop.',w:'nul'}]},
 {t:'Op volgorde en op de getallenlijn',sub:'Van klein naar groot',n:5,gen:mk(['pijl','pijl2','orde','tussen','midden']),steps:[
  {h:'Van 0 tot 1',txt:'Van 0 tot 1 zijn 10 stapjes van 0,1.\nPrecies in het midden ligt 0,5.\nSchuif de pijl.',w:'lijn'},
  {h:'Inzoomen',txt:'Tussen 2,3 en 2,4 liggen nog meer getallen: 2,31 tot en met 2,39.\nZoom in en kijk.',w:'zoom'},
  {h:'Op volgorde zetten',txt:'Kijk eerst voor de komma. Dan naar de tienden.\nTik de getallen aan van klein naar groot.',w:'orde'}]},
 {t:'Rekenen met kommagetallen',sub:'Aanvullen, optellen en de helft',n:5,gen:mk(['aan1','aanheel','plus','plusgeld','helft']),steps:[
  {h:'Aanvullen tot 1',txt:'0,3 + 0,7 = 1. Samen zijn het 10 tienden.\nSchuif en kijk hoeveel je nog nodig hebt.',w:'aanvul'},
  {h:'Komma onder komma',txt:'Zet de komma\'s onder elkaar. Mist er een cijfer? Zet er een 0.\nTel eerst de honderdsten, dan de tienden, dan de hele getallen.',w:'onder'},
  {h:'De helft',txt:'De helft van 3,4 is 1,7. Want 1,7 + 1,7 = 3,4.\nKies een getal en kijk.',w:'helft'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'waard'],[0,'schrijf'],[0,'veldq'],[1,'groot'],[1,'teken'],[2,'pijl2'],[2,'tussen'],[3,'aan1'],[3,'plus'],[3,'helft']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
