/* ---------- de les ---------- */
const META={title:'5.6 Wiskunde is overal',intro:'Hoeken zie je overal. Ook bij een videodeurbel. Eerst kijk en speel je. Daarna maak je de opdrachten uit je boek.'};
const PAD='Hoofdstuk 5 Hoeken · 5.6 Wiskunde is overal';
const LV=[
 {t:'De videodeurbel',sub:'Kijkhoek en afstand',n:5,gen:mk(['kh','af','zie','wie','soort']),steps:[
  {h:'Een videodeurbel',txt:'Een videodeurbel heeft een camera. Op je telefoon zie je wie er voor de deur staat.',fig:IMGB('par5-6-foto.png','Uit je boek: een videodeurbel.')},
  {h:'Wat ziet de deurbel?',txt:'Schuif de kijkhoek en de afstand. Wie ziet de deurbel?',w:'kijk'}]},
 {t:'Tekenen en vergelijken',sub:'Geodriehoek en passer',n:5,gen:mk(['stip','straal','punt','meest','meest2']),steps:[
  {h:'Het tweede been',txt:'Eén been is al getekend. Tik op de knop en teken het tweede been.',w:'teken'},
  {h:'De boog',txt:'Zet de passer open. 1 m is 1 cm.',w:'passer'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
const TPLAN=[[0,'kh'],[0,'af'],[0,'zie'],[0,'wie'],[0,'soort'],[1,'stip'],[1,'straal'],[1,'punt'],[1,'meest'],[1,'meest2']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
/* ---------- opdrachten uit het boek ---------- */
const BK={page:'5.6',pnm:'Wiskunde is overal'};
const BOOK=[
 Object.assign({id:'37',nr:'37',img:'par5-6-opdracht-37.png',title:'Kijkhoek en afstand',doel:'Je leest af hoe groot de kijkhoek is en hoe ver de deurbel kijkt.',need:['potlood'],steps:[
  {t:'a: Zoek het getal bij de deurbel.',z:'Het getal met ° is de kijkhoek.',p:'kijkhoek',s:'…°'},
  {t:'b: Zoek het getal bij de boog.',z:'Het getal met m is de afstand.',p:'afstand',s:'… m'}]},BK),
 Object.assign({id:'38',nr:'38',img:'par5-6-opdracht-38.png',title:'De deurbel van Elena',doel:'Je kijkt naar de deurbel van Elena en vergelijkt hem met die van Kiran.',need:['potlood'],steps:[
  {t:'a: Scherp of stomp?',z:'Kleiner dan 90° is scherp. Groter dan 90° is stomp.',p:'lijn180',s:'een … hoek'},
  {t:'b: Zoek twee verschillen.',z:'Vergelijk de getallen van Kiran en Elena. Welke zijn anders?',s:'De … en de … zijn anders.'}]},BK),
 Object.assign({id:'39',nr:'39',img:'par5-6-opdracht-39.png',title:'Kijkhoeken tekenen',doel:'Je kleurt wat de deurbellen zien. Je tekent de kijkhoek van Elena.',need:['geodriehoek','passer','potlood','rood'],steps:[
  {t:'a: Kleur grijs wat Kiran ziet.',z:'Tussen de zwarte benen en binnen de zwarte boog.',p:'gebied'},
  {t:'b: Teken het tweede rode been.',z:'Midden (0) van je geodriehoek op de deurbel. Lange rand op het rode been. Stip bij 135°. Lijn door de stip.',p:'geo120'},
  {t:'c: Teken de boog van 5 cm.',z:'Passer op 5 cm. Punt op de deurbel. Draai van been tot been.',p:'passer'},
  {t:'d en e: Kleur rood wat Elena ziet.',z:'Tussen de rode benen en binnen de boog. Welk stuk is het grootst?',p:'gebied',s:'Met de deurbel van … zie je het meest.'}]},BK),
 Object.assign({id:'40',nr:'40',img:'par5-6-opdracht-40.png',title:'Voordeel, nadeel en de wet',doel:'Je schrijft een voordeel en een nadeel op. Daarna zeg je wat jij van de wet vindt.',need:['potlood'],steps:[
  {t:'a en b: Een voordeel en een nadeel.',z:'Voordeel: iets goeds. Nadeel: iets wat niet fijn is.',s:'Voordeel: … Nadeel: …'},
  {t:'c: Lees het blauwe blok. Wat vind jij?',z:'Je mag de straat niet filmen. Vind jij dat goed? Zeg ook waarom.',s:'Ik vind … , omdat …'}]},BK)
];
