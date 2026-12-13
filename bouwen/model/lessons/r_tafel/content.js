/* ---------- de les ---------- */
const META={title:'Tafels',intro:'Je oefent de tafels van 1 tot en met 10. Eerst kijk je naar het tafelblad. Dan maak je 60 sommen door elkaar. Bij welke tafel had je veel fouten? Die oefen je daarna extra.'};
const LV=[
 {t:'Alle tafels',sub:'60 sommen door elkaar',n:60,gen:gen60,after:afterO1,steps:[
  {h:'Het tafelblad',txt:'Hier staan alle tafels van 1 tot en met 10.\nKijk goed en probeer ze te onthouden.\nTik op een tafel.',w:'blad'}]},
 {t:'Extra oefenen',sub:'De tafels die nog moeilijk zijn',n:10,gen:genExtra,steps:[
  {h:'Extra oefenen',txt:'Bij welke tafel had je meer dan de helft fout? Die tafel oefen je nu extra.\nVan elke moeilijke tafel krijg je 10 sommen.',w:'extra'}]}
];
const NQ=LV.reduce((a,l)=>a+(l.n||5),0);
/* snelle toets: 10 tafelsommen door elkaar */
const TPLAN=Array.from({length:10},()=>[0,'taf']);
const TOETS=()=>build(TPLAN,e=>{const q=M[e[1]]();if(q)q.part=e[0];return q});
