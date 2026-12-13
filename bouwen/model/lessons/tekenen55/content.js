/* ---------- de les ---------- */
const META={title:'5.5 Hoeken tekenen',intro:'Je leert een hoek tekenen. Eerst zonder kompasroos, daarna met de kompasroos. Daarna maak je de opdrachten uit je boek. Aan het eind doe je een snelle toets.'};
const PAD='Hoofdstuk 5 Hoeken · 5.5 Hoeken tekenen';
const LV=[
 {t:'Scherp of stomp?',sub:'Tekenen zonder kompasroos',n:5,gen:mk(['groter','welkbeen','tussen','bijna','beste']),steps:[
  {h:'Kijk goed',txt:'De hoek van een blad papier is 90°. De helft is 45°. Een rechte lijn is 180°.',fig:()=>'<div class="center">'+hulpFig()+'</div>'},
  {h:'Nu jij',txt:'Sleep het rode been. Maak de hoek.',w:'maak'}]},
 {t:'Tekenen met de kompasroos',sub:'In 6 stappen',n:5,gen:mk(['volg','nul','stip','lees','check']),steps:[
  {h:'Zo staat het in je boek',txt:'Kijk naar de plaatjes. Daarna doe je het zelf.',fig:IMGB('p30-voorbeeld.png','Bladzijde 30: zo teken je ∠A = 80°.')},
  {h:'Teken zelf een hoek',txt:'Volg de 6 stappen. Tik, sleep en draai.',w:'teken'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar */
const TPLAN=[[0,'groter'],[0,'welkbeen'],[0,'tussen'],[0,'bijna'],[0,'beste'],[1,'volg'],[1,'nul'],[1,'stip'],[1,'lees'],[1,'check']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
/* ---------- opdrachten uit het boek ---------- */
/* stap = {t: wat je doet, z: zo doe je dat, p: plaatje (Laat zien), s: wat je opschrijft} */
const BOOK=[
 {id:'28',page:29,nr:'28',title:'Een stompe hoek',doel:'Je tekent bij ∠A een stompe hoek. Daarna meet je hem.',need:['potlood','liniaal','kompasroos'],steps:[
  {t:'a: Stomp: kleiner of groter dan 90°?',z:'Denk aan de hoek van een blad papier. Die is 90°.',p:'lijn180',s:'…'},
  {t:'b: Teken het tweede been bij A.',z:'Begin in punt A. Je hoek moet wijder open staan dan de hoek van papier.',p:'pap'},
  {t:'c: Meet je hoek.',z:'Kompasroos: midden op A, 0 op het blauwe been. Lees het getal bij jouw been.',p:'meet4',s:'…°'}]},
 {id:'29',page:29,nr:'29',title:'Een scherpe hoek',doel:'Je tekent bij ∠B een scherpe hoek. Daarna meet je hem.',need:['potlood','liniaal','kompasroos'],steps:[
  {t:'a: Scherp: kleiner of groter dan 90°?',z:'Denk aan de hoek van een blad papier. Die is 90°.',p:'lijn180',s:'…'},
  {t:'b: Teken een been bij B.',z:'Begin in punt B. Je hoek moet in de hoek van papier passen.',p:'pap'},
  {t:'c: Meet je hoek.',z:'Kompasroos: midden op B, 0 op het blauwe been. Lees het getal bij jouw been.',p:'meet4',s:'…°'}]},
 {id:'30',page:29,nr:'30',title:'Schatten: tussen 45° en 90°',doel:'Je tekent zonder kompasroos een hoek tussen 45° en 90°. Daarna meet je.',need:['potlood','liniaal','kompasroos'],steps:[
  {t:'a: Teken de hoek in het vak.',z:'Kleiner dan de hoek van papier, maar groter dan de helft. Zet de letter K bij het hoekpunt.',p:'helft'},
  {t:'b: Meet ∠K.',z:'Leg de kompasroos op je hoek en lees het getal.',p:'meet4',s:'∠K = …°'}]},
 {id:'31',page:29,nr:'31',title:'Schatten: tussen 150° en 180°',doel:'Je tekent zonder kompasroos een hoek tussen 150° en 180°. Daarna meet je.',need:['potlood','liniaal','kompasroos'],steps:[
  {t:'a: Teken de hoek in het vak.',z:'Bijna een rechte lijn, maar net niet. Zet de letter L bij het hoekpunt.',p:'helft'},
  {t:'b: Meet ∠L.',z:'Leg de kompasroos op je hoek en lees het getal.',p:'meet4',s:'∠L = …°'}]},
 {id:'32',page:30,nr:'32',title:'Hoeken tekenen met de kompasroos',doel:'Je tekent ∠A = 38° en ∠B = 122°.',need:['potlood','liniaal','kompasroos'],steps:[
  {t:'Zet een punt en teken één been.',z:'Kijk naar de 6 stappen bovenaan bladzijde 30.'},
  {t:'Leg de kompasroos en zet een stipje.',z:'Midden op het punt, 0 op het been. Tel met de klok mee tot 38.',p:'stipje'},
  {t:'Trek het tweede been en schrijf A.',z:'Trek een lijn van het punt door het stipje.'},
  {t:'Doe hetzelfde voor ∠B = 122°.',z:'122 ligt net na 120.'}]},
 {id:'33',page:30,nr:'33',title:'Schatten met je klasgenoot',doel:'Je tekent een scherpe hoek. Je klasgenoot schat en meet hem.',need:['potlood','liniaal','kompasroos'],steps:[
  {t:'a: Teken een scherpe hoek in het vak.',z:'Kleiner dan de hoek van een blad papier.',p:'pap'},
  {t:'b en c: Ruil je boek en schat.',z:'Hoe groot is de hoek van je klasgenoot? Gebruik 45° en 90° om te vergelijken.',p:'helft',s:'…°'},
  {t:'d: Meet de hoek.',z:'Kompasroos: midden op het hoekpunt, 0 op één been.',p:'meet4',s:'De hoek is …°'},
  {t:'e: Wie had de beste schatting?',z:'Kijk wie het dichtst bij het gemeten getal zit.'}]},
 {id:'34',page:31,nr:'34',title:'Drie hoeken tekenen',doel:'Je tekent ∠P = 60°, ∠Q = 90° en ∠R = 155°. Eén been is al blauw.',need:['potlood','liniaal','kompasroos'],steps:[
  {t:'a: Leg de kompasroos op het blauwe been.',z:'Staat het been schuin? Draai de roos tot 0 op het been ligt.',p:'draai'},
  {t:'Zet het stipje en trek het been.',z:'Tel met de klok mee tot het getal.',p:'stipje'},
  {t:'b: Recht, scherp of stomp?',z:'Kleiner dan 90° is scherp. 90° is recht. Groter is stomp.',p:'lijn180',s:'…'}]},
 {id:'35',page:31,nr:'35',title:'Nog twee hoeken',doel:'Je tekent ∠C = 140° en ∠D = 50°.',need:['potlood','liniaal','kompasroos'],steps:[
  {t:'Teken ∠C = 140°.',z:'Punt, been, kompasroos, stipje bij 140, been, letter C.',p:'stipje'},
  {t:'Teken ∠D = 50°.',z:'Doe hetzelfde. Klopt het? 50° is scherp.'}]},
 {id:'L36',page:31,nr:'L36',title:'Heb je het geleerd?',doel:'Je tekent ∠F = 137° en ∠G = 81°.',need:['potlood','liniaal','kompasroos'],steps:[
  {t:'Teken ∠F = 137°.',z:'137 ligt tussen 130 en 140. Tel de kleine streepjes.',p:'stipje'},
  {t:'Teken ∠G = 81°.',z:'81 ligt net na 80.'},
  {t:'Kruis aan: goed of nog niet goed.',z:'Nog niet goed? Vraag je docent om hulp.'}]},
 {id:'O30',page:32,nr:'O30',title:'Een hoek van 80°',doel:'Je denkt na over ∠P = 80°. Daarna teken en meet je hem.',need:['potlood','liniaal','kompasroos'],steps:[
  {t:'a: Is 80° scherp of stomp?',z:'Kleiner dan 90° is scherp. Groter dan 90° is stomp.',p:'lijn180',s:'een … hoek'},
  {t:'b: Waarom is 80° bijna recht?',z:'Hoeveel scheelt 80° met 90°?',s:'De hoek is bijna …'},
  {t:'c: Teken zonder kompasroos een hoek van 80°.',z:'Iets kleiner dan de hoek van papier.',p:'helft'},
  {t:'d: Meet ∠P.',z:'Leg de kompasroos op je hoek en lees het getal.',p:'meet4',s:'∠P = …°'}]},
 {id:'O35',page:32,nr:'O35',title:'Tekenen met hulp',doel:'Je tekent ∠A = 90°, ∠B = 110° en ∠C = 30°.',need:['potlood','liniaal','kompasroos'],steps:[
  {t:'a en b: Teken ∠A = 90°.',z:'Leg je kompasroos: midden op A, 0 op de blauwe lijn. Zet een stipje bij 90.',p:'stipje'},
  {t:'c en d: Teken ∠B = 110°.',z:'Teken eerst één been vanuit B. Leg dan de kompasroos.'},
  {t:'e: Teken ∠C = 30°.',z:'Punt C staat al. Teken een been, leg de roos, zet een stipje bij 30.'}]}
];
