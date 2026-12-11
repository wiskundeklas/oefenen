/* ---------- de les ---------- */
const META={title:'Tijd: klokkijken en hoe lang duurt het?',intro:'Je leert klokkijken op een klok met wijzers en op een digitale klok. Je rekent uit hoe lang iets duurt. Speel eerst met de klok. Maak daarna de vragen. Aan het eind doe je een snelle toets.'};
const LV=[
 {t:'Klokkijken',sub:'De kleine en de grote wijzer',n:5,gen:mk(['leesklok','woord','half','kwartvoor','grote']),steps:[
  {h:'De kleine en de grote wijzer',txt:'De kleine wijzer wijst het uur. De grote wijzer wijst de minuten.\nDe kleuren helpen: over, voor half, over half en voor.\nTik op de knoppen en kijk hoe de wijzers draaien.',w:'klok'},
  {h:'Half, kwart over en kwart voor',txt:'Half 4 is 3:30. Kwart over 4 is 4:15. Kwart voor 4 is 3:45.\nTik op een tijd en kijk naar de klok.',w:'woorden'}]},
 {t:'De digitale klok',sub:'Van 0:00 tot 23:59',n:5,gen:mk(['dig24','klok24','terug12','dagdeelq','kaartje']),steps:[
  {h:'13 tot 24 op de klok',txt:'Een digitale klok telt na 12 uur door: 13, 14, 15 …\nOp deze klok staan die getallen in het blauw. Bij de 3 staat 15.\nSchuif door de dag en kijk.',w:'klok24'},
  {h:'Ochtend, middag, avond en nacht',txt:'De dag heeft 24 uur. Je verdeelt de dag in 4 delen.\nSchuif en kijk welk dagdeel het is.',w:'dagdeel'}]},
 {t:'Hoe lang duurt het?',sub:'Een uur heeft 60 minuten',n:5,gen:mk(['minu','duur','eind','begin','uurmin']),steps:[
  {h:'Een uur heeft 60 minuten',txt:'Een half uur is 30 minuten. Een kwartier is 15 minuten.\nTik op een knop.',w:'uur'},
  {h:'Kijk op de klok hoe lang het duurt',txt:'De grote wijzer loopt. Eén rondje is 1 uur.\nHet gekleurde stuk is de tijd die voorbij is.\nTik op de knoppen.',w:'loop'},
  {h:'Spring in de tijd',txt:'Spring eerst naar een heel uur. Dan de hele uren. Dan de minuten die over zijn.\nTel de sprongen op.\nTik op de knop.',w:'duur'}]},
 {t:'Rekenen met tijd',sub:'Seconden, dagen en schema\'s',n:5,gen:mk(['omreken','kommauur','schema','dagen','sec']),steps:[
  {h:'Tijd omrekenen',txt:'1 week = 7 dagen. 1 dag = 24 uur.\n1 uur = 60 minuten. 1 minuut = 60 seconden.\nKies en kijk.',w:'omreken'},
  {h:'Een busschema lezen',txt:'In een schema zie je hoe laat de bus gaat.\nZoek de eerste tijd ná het moment dat jij er bent.\nSchuif en kijk.',w:'schema'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'leesklok'],[0,'woord'],[0,'half'],[1,'dig24'],[1,'klok24'],[2,'minu'],[2,'duur'],[2,'eind'],[3,'omreken'],[3,'kommauur']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
