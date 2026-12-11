/* ---------- de les ---------- */
const META={title:'Verhoudingen',intro:'Je leert rekenen met een verhoudingstabel: bij recepten, prijzen en grammen. Speel eerst met de knoppen. Maak daarna de vragen. Aan het eind doe je een snelle toets.'};
const LV=[
 {t:'De verhoudingstabel',sub:'Boven en onder hetzelfde doen',n:5,gen:mk(['rt1','rt2','rtdel','rtop','rtw']),steps:[
  {h:'Wat is een verhoudingstabel?',txt:'In een verhoudingstabel horen de getallen bij elkaar.\n1 pak kost € 3. Dan kosten 2 pakken € 6.\nTik op een knop en kijk.',w:'tabel'},
  {h:'Boven en onder hetzelfde',txt:'Wat je boven doet, doe je onder ook.\nDoe je boven × 4? Dan doe je onder ook × 4.\nKies het goede getal.',w:'zelfde'}]},
 {t:'Recepten',sub:'Voor meer of minder personen',n:5,gen:mk(['rc1','rc2','rc3','rcei','rcmc']),steps:[
  {h:'Een recept voor 4 personen',txt:'Kook je voor 8 personen in plaats van 4? Dan neem je alles 2 keer zoveel.\nKies voor hoeveel personen je kookt.',w:'recept'},
  {h:'Eerst naar 1 persoon',txt:'Soms reken je eerst uit hoeveel 1 persoon nodig heeft.\nDaarna reken je door naar het aantal personen dat je wilt.\nTik op de knop.',w:'via1'}]},
 {t:'Wat is goedkoper?',sub:'Prijs per stuk',n:5,gen:mk(['pst','pcheap','pmeer','pkilo','pzak']),steps:[
  {h:'Prijs per stuk',txt:'Een pak met 4 repen kost € 2. Eén reep kost dan € 0,50.\nDeel de prijs door het aantal.\nKies een pak.',w:'stuk'},
  {h:'Vergelijk twee pakken',txt:'Reken van allebei de pakken uit wat één stuk kost.\nDan zie je welk pak goedkoper is.\nTik op het goedkoopste pak.',w:'kies'}]},
 {t:'Verhoudingen met grammen',sub:'Prijs per 100 gram en per kilo',n:5,gen:mk(['g100','gkilo','g250','gmc','gper']),steps:[
  {h:'Prijs per 100 gram',txt:'Kaas kost € 1,20 per 100 gram.\n300 gram is 3 keer 100 gram. Dus betaal je 3 keer € 1,20.\nKies hoeveel gram.',w:'gram'},
  {h:'Van gram naar kilo',txt:'1 kilo is 1000 gram.\n1000 gram is 10 keer 100 gram.\nSchuif en kijk naar de prijs.',w:'kilo'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'rt1'],[0,'rtop'],[0,'rtw'],[1,'rc1'],[1,'rc3'],[2,'pst'],[2,'pcheap'],[3,'g100'],[3,'gkilo'],[3,'gper']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
