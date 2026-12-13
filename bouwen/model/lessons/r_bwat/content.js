/* ---------- de les ---------- */
const META={title:'Wat is een breuk?',intro:'Een breuk is een deel van een geheel. Je snijdt zelf een pizza of een reep in stukken en je kleurt stukken. Je verdeelt ook snoepjes. Zo leer je wat de teller en de noemer zijn.'};
const LV=[
 {t:'Eerlijk verdelen',sub:'Alle stukken even groot',n:10,gen:mk(['wb','eerl','wb','kleur','wbr','eerl','kleur','heel','wbr','nog']),steps:[
  {h:'Snijd zelf',txt:'Kies in hoeveel stukken je snijdt. Alle stukken zijn even groot.\nTik op een stuk om het te kleuren.',w:'snij'},
  {h:'Eerlijk of niet?',txt:'Een breuk kan alleen als alle stukken even groot zijn.\nKijk goed en kies.',w:'eerlijk'}]},
 {t:'Teller en noemer',sub:'Boven en onder de streep',n:10,gen:mk(['tel','noem','lees','schrijf','plaat','kleur','kiesp','lees','schrijf','heel2']),steps:[
  {h:'Maak zelf een breuk',txt:'De noemer (onder): in hoeveel stukken verdeel je het geheel?\nDe teller (boven): hoeveel stukken neem je?\nTik op − en +.',w:'bouw'}]},
 {t:'Eerlijk delen',sub:'Een deel van een groep',n:10,gen:mk(['gr1','snq','gr1','grk','grdeel','gr1','grk','snq','grctx','grctx']),steps:[
  {h:'Snoepjes verdelen',txt:'Verdeel de snoepjes eerlijk. Tik op een bordje.\nIeder kind moet evenveel krijgen.',w:'snoep'},
  {h:'Een deel van een groep',txt:'Een vierde van 12: verdeel 12 in 4 gelijke groepjes. Eén groepje is 3.\nNeem je 3 groepjes? Dan heb je drie vierde van 12. Dat is 9.\nTik op de groepjes.',w:'groep'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'wb'],[0,'eerl'],[0,'kleur'],[1,'tel'],[1,'schrijf'],[1,'plaat'],[1,'lees'],[2,'gr1'],[2,'snq'],[2,'grk']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
