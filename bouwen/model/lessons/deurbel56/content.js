/* ---------- de les ---------- */
const META={title:'5.6 De videodeurbel',intro:'Wiskunde is overal: ook bij een videodeurbel. Speel eerst met de knoppen. Maak daarna de opdrachten uit je boek stap voor stap. Aan het eind doe je een snelle toets.'};
const PAD='Hoofdstuk 5 Hoeken · 5.6 Wiskunde is overal';
const FIGINTRO=()=>FIGC(plan({bells:[{a:120,r:4}],ppl:[{x:.8,y:2.2,n:'A'}],tags:[[40,17,'huis'],[40,186,'straat']],aria:'Plattegrond van bovenaf. Boven het huis met de deur, onder de straat. Persoon A staat voor de deur.'}));
const LV=[
 {t:'Wat ziet de deurbel?',sub:'Kijkhoek en afstand',n:5,gen:mk(['kh','af','zie','wie','ver']),steps:[
  {h:'Een deurbel met een camera',txt:'Een videodeurbel heeft een camera. Op je telefoon zie je wie er voor de deur staat.\nDeze tekening is van bovenaf: boven het huis, onder de straat.',fig:FIGINTRO},
  {h:'De kijkhoek',txt:'De deurbel ziet alles binnen de <b>kijkhoek</b>.\nHet hoekpunt van de kijkhoek is de deurbel. Schuif en kijk.',w:'hoek'},
  {h:'Hoe ver kijkt hij?',txt:'De deurbel kijkt niet heel ver. De <b>boog</b> laat zien hoe ver hij kijkt.\nSchuif en kijk naar bezorger P.',w:'ver'},
  {h:'Ziet de deurbel jou?',txt:'De deurbel ziet je als je <b>tussen de twee benen</b> én <b>binnen de boog</b> staat.\nTik op een persoon. Wat denk jij?',w:'wie'}]},
 {t:'Twee deurbellen',sub:'Scherp of stomp? Wat is anders?',n:5,gen:mk(['soort','soortf','groot','verder','verschil']),steps:[
  {h:'Scherp, recht of stomp?',txt:'Scherp: kleiner dan 90°. Recht: precies 90°. Stomp: groter dan 90°.\nSchuif de kijkhoek en kijk.',w:'soort'},
  {h:'Zoek de verschillen',txt:'Een verschil is iets wat <b>niet hetzelfde</b> is. Kijk naar de getallen bij de twee deurbellen.\nTik op wat anders is.',w:'vgl'}]},
 {t:'Een kijkhoek tekenen',sub:'Geodriehoek en passer',n:5,gen:mk(['straal','schaal','punt','stip','volg']),steps:[
  {h:'Het tweede been',txt:'Eén been is al getekend. Jij tekent het tweede been met je geodriehoek.\nTik steeds op de knop.',w:'teken'},
  {h:'De boog met de passer',txt:'Met een passer teken je een boog. Op de tekening is 1 m precies 1 cm.\nZet de passer open en teken de boog.',w:'passer'},
  {h:'Welk stuk kleur je?',txt:'De deurbel ziet alleen het stuk tussen de benen én binnen de boog.\nTik op het goede stuk.',w:'kleur'}]},
 {t:'Welke ziet het meest?',sub:'Vergelijken, voordelen en de wet',n:5,gen:mk(['meest','meest2','voor','na','wet']),steps:[
  {h:'Hoe groot is het gebied?',txt:'Een grotere kijkhoek maakt het gebied breder. Een grotere afstand maakt het gebied langer.\nSchuif en tel de hokjes.',w:'hokjes'},
  {h:'Wie ziet het meest?',txt:'Kijk naar de kijkhoek én naar de afstand. Wat denk jij?\nKies en kijk dan naar de hokjes.',w:'meest'},
  {h:'Voordeel of nadeel?',txt:'Een voordeel is iets goeds. Een nadeel is iets wat niet fijn is.\nTik op voordeel of nadeel.',w:'vn'},
  {h:'Wat zegt de wet?',txt:'Voor een videodeurbel gelden de regels van een beveiligingscamera: je mag de straat niet filmen.\nMag het of mag het niet? Tik.',w:'mag'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'kh'],[0,'zie'],[0,'wie'],[1,'soort'],[1,'verschil'],[1,'verder'],[2,'straal'],[2,'stip'],[3,'meest'],[3,'wet']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
/* ---------- opdrachten uit het boek: stap voor stap met hulp ---------- */
/* stap = {t: wat je doet, z: zo doe je dat, p: plaatje (Laat zien), s: wat je opschrijft} */
const BK={page:'5.6',pnm:'De videodeurbel'};
const BOOK=[
 Object.assign({id:'37',nr:'37',img:'par5-6-opdracht-37.png',title:'De kijkhoek en de afstand',
  doel:'Je kijkt naar de linker tekening. Je leest af hoe groot de kijkhoek is en hoe ver de deurbel van Kiran kijkt.',need:['potlood'],steps:[
  {t:'Lees de tekst boven opdracht 37.',z:'Kijk naar de linker tekening. Die is van bovenaf getekend. Bovenaan zie je de deur met de deurbel.'},
  {t:'a: Zoek het getal bij de deurbel.',z:'De kijkhoek begint bij de deurbel. Daar staat een getal met een rondje (°). Dat getal is de kijkhoek.',p:'kijkhoek',s:'…°'},
  {t:'b: Zoek het getal bij de boog.',z:'De boog laat zien hoe ver de deurbel kijkt. Bij de boog staat een getal met m (meter). Staat de bezorger verder weg? Dan ziet de deurbel hem niet.',p:'afstand',s:'… m'}]},BK),
 Object.assign({id:'38',nr:'38',img:'par5-6-opdracht-38.png',title:'De deurbel van Elena',
  doel:'Elena heeft een andere videodeurbel. Je zegt of de kijkhoek scherp of stomp is. Daarna zoek je twee verschillen met de deurbel van Kiran.',need:['potlood'],steps:[
  {t:'Zoek de kijkhoek in de tekening van Elena.',z:'Het getal staat bij de deurbel. Het heeft een rondje (°).'},
  {t:'a: Is die kijkhoek scherp of stomp?',z:'Is het getal kleiner dan 90°? Dan is de hoek scherp. Is het getal groter dan 90°? Dan is de hoek stomp.',p:'lijn180',s:'een … hoek'},
  {t:'b: Leg de twee tekeningen naast elkaar.',z:'Kijk naar de tekening van Kiran bij opdracht 37. En naar de tekening van Elena bij opdracht 38.'},
  {t:'Zoek de getallen die anders zijn.',z:'Zoek alle getallen in de twee tekeningen. Is een getal anders? Dan is dat een verschil. Schrijf ook op wat dat getal betekent.',s:'De … is anders. De … is ook anders.'}]},BK),
 Object.assign({id:'39',nr:'39',img:'par5-6-opdracht-39.png',title:'Kijkhoeken tekenen',
  doel:'Je kleurt wat de deurbel van Kiran ziet. Daarna teken je de kijkhoek van Elena en kleur je wat haar deurbel ziet.',need:['geodriehoek','passer','potlood','rood'],steps:[
  {t:'a: Kleur grijs wat de deurbel van Kiran ziet.',z:'Kijk naar de zwarte lijnen. Kleur met je potlood alleen het stuk tussen de twee zwarte benen én binnen de zwarte boog.',p:'gebied'},
  {t:'b: Leg je geodriehoek op het rode been.',z:'In je boek is één been al rood. Leg het midden (0) van je geodriehoek op de deurbel. De lange rand ligt precies op het rode been.',p:'geo120'},
  {t:'Zet een stip bij 135°.',z:'Tel vanaf de 0 die op het rode been ligt. 135° is een stompe hoek: de hoek staat wijd open. Wordt je hoek klein en spits? Dan kijk je naar de verkeerde rij getallen.'},
  {t:'Teken het tweede been.',z:'Haal de geodriehoek weg. Trek met je geodriehoek een rode lijn van de deurbel door je stip. Trek de lijn door tot de rand.'},
  {t:'c: Zet je passer op 5 cm.',z:'Zet de punt van de passer op de 0 van je geodriehoek. Zet het potlood op de 5.',p:'passer'},
  {t:'Teken de boog.',z:'Zet de punt van de passer op de deurbel. Draai de boog van het ene rode been naar het andere rode been.'},
  {t:'d: Kleur rood wat de deurbel van Elena ziet.',z:'Kleur het stuk tussen de twee rode benen én binnen de boog van 5 cm.',p:'gebied'},
  {t:'e: Vergelijk het grijze en het rode stuk.',z:'Welk stuk is het grootst? Kijk welk stuk meer van de straat bedekt.',s:'Met de deurbel van … zie je het grootste gebied.'}]},BK),
 Object.assign({id:'40',nr:'40',img:'par5-6-opdracht-40.png',title:'Voordelen, nadelen en de wet',
  doel:'Je bedenkt een voordeel en een nadeel van een videodeurbel. Daarna lees je over de wet. Je schrijft op wat jij ervan vindt.',need:['potlood'],steps:[
  {t:'a: Schrijf een voordeel op.',z:'Een voordeel is iets goeds. Wat is fijn aan een videodeurbel? Denk aan iemand die aanbelt als jij niet thuis bent.',s:'Een voordeel is: …'},
  {t:'b: Schrijf een nadeel op.',z:'Een nadeel is iets wat niet fijn is. Denk aan geld. Of aan mensen die voorbij lopen.',s:'Een nadeel is: …'},
  {t:'c: Lees het blauwe blok over de wet.',z:'Voor een videodeurbel gelden de regels van een beveiligingscamera. Je mag de straat dus niet filmen.'},
  {t:'Wat vind jij van die regel?',z:'Er is geen fout antwoord. Zeg of je de regel goed vindt of niet. Geef ook een reden. Begin met: omdat …',s:'Ik vind het … , omdat …'}]},BK)
];
