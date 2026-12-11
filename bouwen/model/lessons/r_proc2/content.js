/* ---------- de les ---------- */
const META={title:'Procenten 2: de verhoudingstabel',intro:'Eerst leer je hoe een verhoudingstabel werkt. Daarna reken je elk procent uit: eerst 1%, dan bijvoorbeeld 13%. Pak een kladblaadje erbij.'};
const LV=[
 {t:'De verhoudingstabel',sub:'Wat je boven doet, doe je onder ook',n:5,gen:mk(['vtAppel','vtOp','wat100','vul','onder']),steps:[
  {h:'Zo werkt een verhoudingstabel',txt:'De getallen boven en onder horen bij elkaar.\nWat je boven doet, doe je onder ook.\nTik op Volgende stap en kijk hoe de tabel groeit.',w:'appel'},
  {h:'Reken via 1',txt:'Is de stap lastig? Ga dan eerst naar 1.\nEerst delen, dan keer.\nTik op Volgende stap.',w:'via1'},
  {h:'Procenten in de tabel',txt:'Boven zet je de procenten. 100% is alles: het totaal.\nOnder 100% zet je het totaal.\nKies een getal en een procent.',w:'pijl'}]},
 {t:'Eerst naar 1%',sub:'Deel door 100',n:5,gen:mk(['een','eenG','eenT','kommaq','op100']),steps:[
  {h:'Van 100% naar 1%',txt:'1% past 100 keer in 100%.\nDus deel je door 100. Boven en onder.\nTik op Volgende stap.',w:'tab1'},
  {h:'De komma schuift',txt:'Deel je door 100? Dan gaat de komma 2 plaatsen naar links.\nTik op de knop.',w:'komma'}]},
 {t:'Van 1% naar elk procent',sub:'Bijvoorbeeld 13%',n:5,gen:mk(['pp','ppT','ppOp','ppCtx','ppVgl']),steps:[
  {h:'Van 1% naar 13%',txt:'Eerst ga je naar 1%: deel door 100.\nDan ga je naar 13%: keer 13.\nTik op Volgende stap.',w:'tabp'},
  {h:'Probeer het zelf',txt:'Kies een getal. Schuif naar een procent.\nDe tabel rekent mee.',w:'zelf'}]},
 {t:'Hoeveel procent is het?',sub:'Een deel van het geheel',n:5,gen:mk(['hp','hpT','hpOp','hpCtx','hpSchat']),steps:[
  {h:'Hoeveel procent?',txt:'Alles is 100%. Ga eerst naar 1.\nDan naar het deel dat je hebt.\nTik op Volgende stap.',w:'tabhp'},
  {h:'Schat eerst',txt:'Is het ongeveer de helft? Dan is het ongeveer 50%.\nSchuif en kijk.',w:'deel'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'vtAppel'],[0,'wat100'],[0,'vul'],[1,'een'],[1,'eenT'],[2,'pp'],[2,'ppT'],[2,'ppCtx'],[3,'hp'],[3,'hpCtx']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
