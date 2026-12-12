/* ---------- de les ---------- */
const META={title:'Getallen en getalgevoel',intro:'Je leert getallen lezen en schrijven, de getallenlijn, plaatswaarde en getalgevoel. Eerst krijg je korte uitleg. Daarna maak je 30 vragen. Aan het eind doe je een snelle toets.'};
const LV=[
 {t:'Getallen herkennen',sub:'Cijfers en getallen',n:8,gen:mk(['h1','h2','h3','h4','h5','h6','h7','h8']),steps:[
  {h:'Getallen en cijfers',txt:'Met cijfers schrijf je getallen. Er zijn 10 cijfers: 0 tot en met 9.\nEen 4 en een 3 maken samen 43: drieënveertig.\nTyp een getal en kijk.',w:'cijfers'}]},
 {t:'De getallenlijn',sub:'Waar staat het getal?',n:8,gen:mk(['l1','l2','l3','l4','l5','l6','l7','l8']),steps:[
  {h:'De getallenlijn',txt:'Links staat het kleinste getal. Rechts staat het grootste getal.\nKijk naar de streepjes: hoe groot is één sprongetje?\nTik op de lijn.',w:'taplijn'}]},
 {t:'Plaatswaarde',sub:'Honderdtallen, tientallen en eenheden',n:8,gen:mk(['p1','p2','p3','p4','p5','p6','p7','p8']),steps:[
  {h:'Plaatswaarde',txt:'Eén blokje is een eenheid (E). 10 blokjes zijn een tiental (T). 10 tientallen zijn een honderdtal (H).\nMaak een getal met de knoppen.',w:'blokken'}]},
 {t:'Getalgevoel',sub:'Groter, kleiner en afronden',n:6,gen:mk(['g1','g2','g3','g4','g5','g6']),steps:[
  {h:'Welk getal is groter?',txt:'Kijk eerst naar het cijfer helemaal links.\nDe punt van het teken wijst naar het kleinste getal.\nKies twee getallen.',w:'gevoel'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'h1'],[0,'h5'],[0,'h7'],[1,'l1'],[1,'l3'],[1,'l5'],[2,'p1'],[2,'p7'],[3,'g1'],[3,'g5']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
