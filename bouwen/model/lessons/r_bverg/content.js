/* ---------- de les ---------- */
const META={title:'Breuken vergelijken',intro:'Welke breuk is het meest? Eerst met dezelfde noemer. Dan met dezelfde teller. Tot slot met verschillende noemers: die maak je eerst gelijk.'};
const LV=[
 {t:'Dezelfde noemer',sub:'De grootste teller is het meest',n:10,gen:mk(['k1','t1','k1','o1','t1','k1','c1','t1','o1','c1']),steps:[
  {h:'Dezelfde noemer',txt:'Zijn de noemers gelijk? Dan zijn alle stukken even groot.\nWie de meeste stukken heeft, heeft het meest.\nVerander de tellers met − en +.',w:'vgl1'}]},
 {t:'Dezelfde teller',sub:'Meer stukken, kleinere stukken',n:10,gen:mk(['k2','t2','k2','o2','t2','c2','k2','t2','o2','c2']),steps:[
  {h:'Dezelfde teller',txt:'Hoe groter de noemer, hoe kleiner elk stuk.\nEen half is dus meer dan een vierde.\nVerander de noemers met − en +.',w:'vgl2'}]},
 {t:'Verschillende noemers',sub:'Maak eerst de noemers gelijk',n:10,gen:mk(['k3','cv3','k3','t3','cv3','k3','t3','c3','k3','c3']),steps:[
  {h:'Eerst de noemers gelijk',txt:'Zijn de noemers niet gelijk? Maak ze eerst gelijk, net als bij plus.\nDaarna vergelijk je de tellers.\nTik op Volgende stap.',w:'vgl3'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'k1'],[0,'t1'],[0,'o1'],[1,'k2'],[1,'t2'],[1,'o2'],[2,'k3'],[2,'k3'],[2,'t3'],[2,'cv3']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
