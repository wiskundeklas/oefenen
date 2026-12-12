/* ---------- de les ---------- */
const META={title:'Kommagetallen delen',intro:'Je leert delen met kommagetallen. Een kommagetal delen door een heel getal. En delen door een kommagetal: doe allebei × 10 of × 100. Dan is de komma weg.'};
const LV=[
 {t:'Kommagetal : heel getal',sub:'Zoals 7,5 : 3',n:10,gen:mk(['dh1','dh1','dhmc','dh2','dh1','dhgeld','dh2','dh1','dhmc','dhgeld']),steps:[
  {h:'Zonder komma delen',txt:'Haal de komma weg en deel zoals altijd.\nZet de komma daarna terug.\nEvenveel cijfers achter de komma als in het getal dat je deelt.\nTik op Volgende stap.',w:'heel'}]},
 {t:'Delen door een kommagetal',sub:'Allebei × 10 of × 100',n:10,gen:mk(['dkwhy','dk10','dk10','dkstep','dk10b','dkwhich','dk100','dk10','dk100','dk10b']),steps:[
  {h:'Het antwoord blijft hetzelfde',txt:'Doe je bij allebei de getallen hetzelfde keer?\nDan blijft het antwoord gelijk.\nTik op Volgende.',w:'gelijk'},
  {h:'Maak de deler heel',txt:'Kijk naar het getal waar je door deelt.\n1 cijfer achter de komma: doe allebei × 10.\n2 cijfers achter de komma: doe allebei × 100.\nTik op Volgende stap.',w:'komma'}]},
 {t:'In het echt',sub:'Flesjes, geld en touw',n:10,gen:mk(['flesjes','snoep','touw','dhgeld','schat','flesjes','snoep','touw','dk10','schat']),steps:[
  {h:'Hoe vaak past het?',txt:'Hoeveel flesjes van 0,25 liter vul je met 2 liter?\nDat is 2 : 0,25. Doe allebei × 100: 200 : 25 = 8.\nTik op Volgende stap.',w:'echt'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'dh1'],[0,'dh2'],[0,'dhgeld'],[1,'dk10'],[1,'dk10b'],[1,'dk100'],[1,'dkstep'],[2,'flesjes'],[2,'snoep'],[2,'touw']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
