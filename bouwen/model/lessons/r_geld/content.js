/* ---------- de les ---------- */
const META={title:'Geld',intro:'Je leert geld tellen, betalen, wisselgeld uitrekenen en rekenen met geld. Speel eerst met het geld. Maak daarna de vragen. Aan het eind doe je een snelle toets.'};
const LV=[
 {t:'Munten en briefjes',sub:'Hoeveel geld is het?',n:5,gen:mk(['tel','centEur','eurCent','wat','meer']),steps:[
  {h:'Ons geld',txt:'Er zijn munten en briefjes. 100 cent is 1 euro.\nTik op een munt of een briefje.',w:'munt'},
  {h:'Geld tellen',txt:'Tel van groot naar klein. Eerst de briefjes, dan de euro\'s, dan de centen.\nTik op de knop.',w:'tel'}]},
 {t:'Betalen',sub:'Precies betalen en afronden',n:5,gen:mk(['samen','genoeg','afrond','betaalMet','bon']),steps:[
  {h:'Betalen',txt:'Je moet € 7,50 betalen. Welk geld geef je?\nTik op munten en briefjes tot je precies genoeg hebt.',w:'betaal'},
  {h:'Afronden op 5 cent',txt:'Betaal je contant? Dan rondt de winkel meestal af op 5 cent.\nKijk naar het laatste cijfer.\nKies een bedrag.',w:'afrond'}]},
 {t:'Wisselgeld',sub:'Tel op vanaf de prijs',n:5,gen:mk(['wis','wisMunt','wisCheck','wisBon','wisTerug']),steps:[
  {h:'Wisselgeld: tel op',txt:'Betaal je te veel? Dan krijg je wisselgeld terug.\nTel op vanaf de prijs tot het bedrag dat je gaf.\nTik op de knop.',w:'wissel'},
  {h:'Zo telt de kassa',txt:'De kassa geeft munten terug en telt mee.\nVan de prijs naar een rond bedrag, en dan verder.\nTik op de knop.',w:'kassa'}]},
 {t:'Rekenen met geld',sub:'Keer, delen en sparen',n:5,gen:mk(['keer','delen','loon','sparen','goedkoper']),steps:[
  {h:'Keer met geld',txt:'Splits de prijs in euro\'s en centen.\nReken ze apart uit en tel op.\nKies iets en hoeveel.',w:'keer'},
  {h:'Sparen',txt:'Spaar je elke week hetzelfde bedrag?\nTel dan per week op tot je doel.\nTik op +1 week.',w:'sparen'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'tel'],[0,'centEur'],[1,'samen'],[1,'afrond'],[1,'bon'],[2,'wis'],[2,'wisTerug'],[3,'keer'],[3,'loon'],[3,'sparen']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
