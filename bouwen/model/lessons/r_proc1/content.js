/* ---------- de les ---------- */
const META={title:'Procenten 1: handige procenten',intro:'Je leert wat procent is. En je leert 1%, 10%, 25%, 50% en 75% snel uitrekenen. Speel eerst met de knoppen. Maak daarna de vragen. Aan het eind doe je een snelle toets.'};
const LV=[
 {t:'Wat is procent?',sub:'Procent betekent: van de 100',n:5,gen:mk(['veldp','wit','barq','rest','van100']),steps:[
  {h:'Procent betekent: van de 100',txt:'30% is 30 van de 100.\n100% is alles.\nSchuif en kijk naar het honderdveld.',w:'veldp'},
  {h:'Alles samen is 100%',txt:'Je telefoon is voor 65% vol. Dan is 35% nog leeg.\n65% + 35% = 100%.\nSchuif en kijk.',w:'batt'}]},
 {t:'50%, 25% en 75%',sub:'De helft, een kwart en driekwart',n:5,gen:mk(['p50','p25','p75','steunq','ctx2']),steps:[
  {h:'De helft, een kwart en driekwart',txt:'50% is de helft. 25% is een kwart. 75% is driekwart.\nTik op een knop en kijk naar de strook.',w:'steun'},
  {h:'Zo reken je het uit',txt:'50%: deel door 2. 25%: deel door 4.\n75%: eerst door 4, dan keer 3.\nKies een bedrag en een procent.',w:'kwart'}]},
 {t:'10% en 1%',sub:'Delen door 10 en door 100',n:5,gen:mk(['p10','p1','g10','g1','tien1']),steps:[
  {h:'10% en 1%',txt:'10% is een tiende: deel door 10.\n1% is een honderdste: deel door 100.\nKies een getal en kijk naar de tabel.',w:'tien'},
  {h:'De komma schuift',txt:'Deel je door 10? Dan gaat de komma 1 plaats naar links.\nDeel je door 100? Dan gaat de komma 2 plaatsen naar links.\nTik op de knop.',w:'komma'}]},
 {t:'Kies de handige manier',sub:'Welke som hoort erbij?',n:5,gen:mk(['welkesom','mix','meer','schatq','ctx4']),steps:[
  {h:'Welke som hoort erbij?',txt:'Elk handig procent heeft een eigen som.\nTik op een procent en kijk.',w:'som'},
  {h:'Schatten',txt:'Een prijs is vaak niet rond. Maak hem eerst rond.\nReken dan het procent uit.\nKies een prijs en een procent.',w:'schat'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'veldp'],[0,'rest'],[1,'p50'],[1,'p25'],[1,'p75'],[2,'p10'],[2,'p1'],[2,'g10'],[3,'welkesom'],[3,'mix']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
