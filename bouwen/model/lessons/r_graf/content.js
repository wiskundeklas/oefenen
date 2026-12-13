/* ---------- de les ---------- */
const META={title:'Tabellen en grafieken',intro:'Je leest tabellen, staafgrafieken, cirkeldiagrammen en lijngrafieken. Speel eerst met de knoppen. Maak daarna de vragen. Aan het eind doe je een snelle toets.'};
const LV=[
 {t:'Tabellen lezen',sub:'Zoek de rij en de kolom',n:5,gen:mk(['cel','meeste','totaal','verschilT','rooster']),steps:[
  {h:'Een tabel lezen',txt:'Een rij gaat van links naar rechts. Een kolom gaat van boven naar beneden.\nWaar de rij en de kolom elkaar raken, staat het antwoord.\nKies een sport en een klas.',w:'tab'},
  {h:'Rekenen met een tabel',txt:'Met getallen uit een tabel kun je plus en min rekenen.\nTik op een knop en kijk.',w:'tabsom'}]},
 {t:'Staafgrafieken',sub:'Hoe hoger, hoe meer',n:5,gen:mk(['staaf','hoogste','verschilS','schaalS','samenS']),steps:[
  {h:'Een staafgrafiek lezen',txt:'Hoe hoger de staaf, hoe meer.\nGa vanaf de top van de staaf naar links. Lees het getal af.\nTik op een fruit.',w:'staaf'},
  {h:'Let op de schaal',txt:'Kijk eerst hoeveel één hokje is: 2, 5 of 10?\nStopt de staaf tussen twee lijnen? Dan zit het getal ertussen.\nKies een schaal.',w:'schaal'}]},
 {t:'Cirkeldiagrammen',sub:'Delen van een geheel',n:5,gen:mk(['grootste','welkP','rest','aantalP','schatP']),steps:[
  {h:'Een cirkeldiagram',txt:'De hele cirkel is 100%. Elk stuk is een deel.\nDe helft van de cirkel is 50%. Een kwart is 25%.\nTik op een stuk.',w:'cirkel'},
  {h:'Van procent naar aantal',txt:'Weet je hoeveel het totaal is? Dan kun je het aantal uitrekenen.\nGebruik de verhoudingstabel.\nKies en kijk.',w:'cirkelaantal'}]},
 {t:'Lijngrafieken',sub:'Wat verandert er?',n:5,gen:mk(['lijnLees','wanneer','stijgt','plant','verschilL']),steps:[
  {h:'Een lijngrafiek lezen',txt:'Een lijngrafiek laat zien hoe iets verandert.\nGa vanaf de tijd omhoog naar de lijn. Ga dan naar links.\nTik op een tijd.',w:'lijn'},
  {h:'Stijgen en dalen',txt:'Gaat de lijn omhoog? Dan stijgt het. Gaat hij omlaag? Dan daalt het.\nHoe steiler de lijn, hoe sneller.\nTik op een stuk van de lijn.',w:'stijg'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'cel'],[0,'totaal'],[0,'meeste'],[1,'staaf'],[1,'verschilS'],[2,'grootste'],[2,'aantalP'],[3,'lijnLees'],[3,'wanneer'],[3,'verschilL']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
