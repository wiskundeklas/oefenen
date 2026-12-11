/* ---------- de les ---------- */
const META={title:'Procenten 3: korting en prijsverhoging',intro:'Je rekent met korting en met prijzen die omhoog gaan. Je leert ook terugrekenen naar de oude prijs. Pak een kladblaadje erbij.'};
const LV=[
 {t:'Hoeveel korting?',sub:'De oude prijs is 100%',n:5,gen:mk(['kort','kortT','kortBord','kortVgl','kortP']),steps:[
  {h:'Korting is een deel van de prijs',txt:'De oude prijs is 100%. De korting is een deel daarvan.\nKies iets om te kopen en een korting.',w:'kort'},
  {h:'Korting met de tabel',txt:'Is het procent lastig? Gebruik dan de verhoudingstabel.\nEerst naar 1%. Dan naar het procent van de korting.\nTik op Volgende stap.',w:'tabk'}]},
 {t:'Wat moet je betalen?',sub:'Twee manieren',n:5,gen:mk(['betaal','nogp','betaalT','goedkoopst','sale']),steps:[
  {h:'Manier 1: de korting eraf',txt:'Reken eerst de korting uit.\nHaal de korting van de oude prijs af.\nKies iets om te kopen en een korting.',w:'betaal1'},
  {h:'Manier 2: wat betaal je nog?',txt:'Bij 20% korting betaal je nog 80%. Want 100% − 20% = 80%.\nReken dan 80% van de prijs uit.\nTik op Volgende stap.',w:'tabb'}]},
 {t:'De prijs gaat omhoog',sub:'Er komt iets bij',n:5,gen:mk(['erbij','erbijP','erbijT','zakgeld','hoeveelP']),steps:[
  {h:'Prijsverhoging',txt:'De oude prijs is 100%. Gaat de prijs 20% omhoog? Dan betaal je 120%.\nKies iets en een procent.',w:'erbij'},
  {h:'Prijsverhoging met de tabel',txt:'Eerst naar 1%. Dan naar 120%.\nTik op Volgende stap.',w:'tabv'}]},
 {t:'Wat was de oude prijs?',sub:'Terug naar 100%',n:5,gen:mk(['terugK','terugV','welkP','terugT','valk']),steps:[
  {h:'Terugrekenen na korting',txt:'Na 20% korting betaal je 80%. De nieuwe prijs is dus 80%.\nReken terug: eerst naar 1%, dan naar 100%.\nTik op Volgende stap.',w:'tabtk'},
  {h:'Terugrekenen na prijsverhoging',txt:'Na 20% prijsverhoging is de nieuwe prijs 120%.\nReken terug: eerst naar 1%, dan naar 100%.\nTik op Volgende stap.',w:'tabtv'},
  {h:'Pas op!',txt:'Doe er niet zomaar 20% bij. Dat is fout.\nDe korting ging van de oude prijs af. Niet van de nieuwe prijs.\nTik op Fout en op Goed.',w:'valk'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'kort'],[0,'kortP'],[1,'betaal'],[1,'nogp'],[1,'betaalT'],[2,'erbij'],[2,'hoeveelP'],[3,'terugK'],[3,'terugV'],[3,'welkP']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
