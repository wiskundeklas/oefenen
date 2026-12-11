/* ---------- de les ---------- */
const META={title:'Meten',intro:'Je rekent met lengte, gewicht en inhoud. Je leert het metertrapje. Je rekent de omtrek en de oppervlakte uit. Speel eerst met de knoppen. Maak daarna de vragen.'};
const LV=[
 {t:'Lengte',sub:'mm, cm, dm, m en km',n:5,gen:mk(['omlaag','omhoog','kmw','langst','schatl']),steps:[
  {h:'Het metertrapje',txt:'Ga je een trede omlaag? Dan doe je keer 10.\nGa je een trede omhoog? Dan doe je gedeeld door 10.\nKies een maat en tik op een trede.',w:'trap'},
  {h:'Hoe lang is dat ongeveer?',txt:'Onthoud een paar maatjes. Dan kun je goed schatten.\nTik op een maat.',w:'maatjes'}]},
 {t:'Gewicht en inhoud',sub:'Gram, kilo, liter en milliliter',n:5,gen:mk(['kg2g','l2ml','glazen','zwaar','schatg']),steps:[
  {h:'Gram en kilo',txt:'1 kilogram (kg) = 1000 gram (g).\nZet boodschappen op de weegschaal.',w:'weeg'},
  {h:'Liter en milliliter',txt:'1 liter (l) = 10 dl = 100 cl = 1000 ml.\nGiet water in de maatbeker.',w:'beker'}]},
 {t:'Omtrek',sub:'De lengte om een figuur heen',n:5,gen:mk(['omr','omv','hek','omgrid','omzijde']),steps:[
  {h:'Omtrek: loop om de rand',txt:'De omtrek is de lengte om een figuur heen.\nTel alle zijden op.\nTik op de knop en loop mee.',w:'rond'}]},
 {t:'Oppervlakte',sub:'Hoeveel vierkante meter?',n:5,gen:mk(['oppgrid','opplb','pakken','welke','lvorm']),steps:[
  {h:'Oppervlakte: tel de hokjes',txt:'De oppervlakte is hoe groot een vlak is.\nTel de hokjes. Of reken: lengte × breedte.\nSchuif en kijk.',w:'opp'},
  {h:'Omtrek of oppervlakte?',txt:'Om de rand: omtrek, in meter (m).\nHet hele vlak: oppervlakte, in vierkante meter (m²).\nTik op een klus.',w:'klus'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 vragen door elkaar uit alle onderdelen */
const TPLAN=[[0,'omlaag'],[0,'omhoog'],[0,'langst'],[1,'kg2g'],[1,'l2ml'],[1,'glazen'],[2,'omr'],[2,'hek'],[3,'opplb'],[3,'welke']];
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
