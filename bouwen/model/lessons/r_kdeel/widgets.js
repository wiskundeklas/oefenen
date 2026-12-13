/* ---------- kommagetallen delen ---------- */
const decN=s=>{const t=String(s).replace('.',',');return t.indexOf(',')<0?0:t.split(',')[1].length};
const noC=s=>String(s).replace(',','').replace(/^0+(?=\d)/,'');
/* door een kommagetal: allebei × 10 of × 100 */
function dkPlan(x,y){const ny=decN(y),f=Math.pow(10,ny);return {x,y,ny,f,X:kshift(x,ny),Y:kshift(y,ny),q:nf(r6(kval(x)/kval(y)))}}
function dkTip(P){return P.y+' heeft '+P.ny+' cijfer'+(P.ny>1?'s':'')+' achter de komma. Doe allebei × '+P.f+': '+P.x+' wordt '+P.X+' en '+P.y+' wordt '+P.Y+'. Reken uit: '+P.X+' : '+P.Y+' = '+P.q+'. Het antwoord blijft hetzelfde: '+P.x+' : '+P.y+' = '+P.q+'.'}
const ladder=(P,k)=>'<div class="lad"><span>'+P.x+'</span><span>:</span><span>'+P.y+'</span><span></span>'
  +(k>=1?'<span class="ar">↓ × '+P.f+'</span><span></span><span class="ar">↓ × '+P.f+'</span><span></span>':'')
  +(k>=1?(k>=2?'<span>'+P.X+'</span><span>:</span><span>'+P.Y+'</span>':'<span class="q">?</span><span>:</span><span class="q">?</span>')+'<span class="t2">'+(k>=3?'= '+P.q:'')+'</span>':'')+'</div>';
/* widget: waarom mag allebei × 10? Begin met de kommasom, maak er met × 10 een makkelijke som van */
const GX=[[6,2],[12,4],[8,2]];
function wGelijk(box){let i=0,k=0;
  const paint=()=>{const a=GX[i][0],b=GX[i][1],q=a/b,A=nf(a/10),B=nf(b/10);
    const L=[A+' : '+B+' = ?',a+' : '+b+' = '+q,a*10+' : '+b*10+' = '+q,A+' : '+B+' = '+q];
    const say=['Hoe reken je <b>'+A+' : '+B+'</b>? Delen door een kommagetal is lastig.',
      'Doe allebei × 10: '+A+' × 10 = '+a+' en '+B+' × 10 = '+b+'. Nu staat er <b>'+a+' : '+b+' = '+q+'</b>. Dat is makkelijk!',
      'Doe nog een keer allebei × 10: '+a*10+' : '+b*10+' = '+q+'. Weer '+q+'! Doe je allebei keer hetzelfde getal? Dan blijft het antwoord gelijk.',
      'Dus ook <b>'+A+' : '+B+' = '+q+'</b>. Met allebei × 10 is de komma weg en blijft het antwoord gelijk.'][k];
    const h='<div class="glist">'+L.slice(0,k+1).map((r,j)=>'<div'+(j===k&&k>0?' class="nw"':'')+'>'+r+'</div>').join('')+'</div>';
    box.innerHTML=h+'<div class="say">'+say+'</div><div class="row" style="justify-content:center"><button class="btn" id="gb" type="button">'+(k<3?'Volgende':'Andere som')+'</button></div>';
    $('#gb',box).onclick=()=>{sfx('tap');if(k<3)k++;else{k=0;i=(i+1)%GX.length}paint()}};
  paint()}
/* widget: door een kommagetal delen */
function wDk(box,EX){let i=0,k=0;
  const paint=()=>{const P=dkPlan(EX[i][0],EX[i][1]),ctx=EX[i][2];
    let h=(ctx?'<p class="center" style="margin:4px 0">'+ctx+'</p>':'')+'<div class="bigv">'+P.x+' : '+P.y+(k>=4?' = <span class="t">'+P.q+'</span>':'')+'</div>'+(k>=1?ladder(P,k):'');
    const still=P.X.indexOf(',')>=0;
    const say=['De deler is <b>'+P.y+'</b>: het getal waar je door deelt. Daar staat een komma in. <b>Stap 1</b>: maak de deler heel.',
      P.y+' heeft '+P.ny+' cijfer'+(P.ny>1?'s':'')+' achter de komma. Doe daarom <b>allebei × '+P.f+'</b>. Het antwoord blijft gelijk.',
      P.x+' × '+P.f+' = '+P.X+'. '+P.y+' × '+P.f+' = '+P.Y+'. De deler is nu heel: <b>'+P.X+' : '+P.Y+'</b>.',
      '<b>Stap 2</b>: deel zoals je gewend bent: '+P.X+' : '+P.Y+' = <b>'+P.q+'</b>.'+(still?' Er staat nog een komma in '+P.X+'. Ga je voorbij de komma? Zet dan een komma in je antwoord.':''),
      'Klaar! '+P.x+' : '+P.y+' = <b>'+P.q+'</b>. <b>Stap 3</b>: klopt het? Controle: '+P.q+' × '+P.y+' = '+P.x+'.'][k];
    box.innerHTML=h+'<div class="say">'+say+'</div><div class="row" style="justify-content:center">'+(k>0?'<button class="btn alt small" id="dk0" type="button">Opnieuw</button>':'')+'<button class="btn" id="dkb" type="button">'+(k<4?'Volgende stap':'Nieuwe som')+'</button></div>';
    $('#dkb',box).onclick=()=>{sfx('tap');if(k<4)k++;else{k=0;i=(i+1)%EX.length}paint()};if(k>0)$('#dk0',box).onclick=()=>{sfx('tap');k=0;paint()}};
  paint()}
/* widget: schat je antwoord. [som, deler, makkelijk getal, makkelijke deler, schatting, uitleg schatting, antwoord, hoe dichtbij] */
const SCH=[['28,8',24,'','',1,'24 past 1 keer in 28,8. 24 × 2 = 48 is te veel. Dus het antwoord is iets meer dan 1.','1,2','iets meer dan 1'],
  ['9,8',2,'10','',5,'10 : 2 = 5. Dus het antwoord is ongeveer 5.','4,9','bijna 5'],
  ['14,7',3,'15','',5,'15 : 3 = 5. Dus het antwoord is ongeveer 5.','4,9','bijna 5'],
  ['6,2',2,'6','',3,'6 : 2 = 3. Dus het antwoord is ongeveer 3.','3,1','net iets meer dan 3']];
function wSchat(box){let i=0,k=0;
  const paint=()=>{const [x,d,X,D,e,uit,ant,dicht]=SCH[i],ez=X?X+' : '+(D||d):'';
    const say=['Wat komt er ongeveer uit? Dat kun je eerst schatten. Dan zie je of je antwoord kan kloppen.',
      X?'Maak er een makkelijke som van: '+x+' is ongeveer <b>'+X+'</b>. Dan krijg je <b>'+ez+'</b>.':'Kijk hoe vaak '+d+' in '+x+' past.',
      uit,
      'Reken het echt uit: '+x+' : '+d+' = <b>'+ant+'</b>. Dat is '+dicht+'. Het klopt!'][k];
    box.innerHTML='<div class="bigv">'+x+' : '+d+(k===3?' = <span class="t">'+ant+'</span>':'')+'</div>'+(k>=1&&X?'<div class="bigv sm2">≈ '+ez+(k>=2?' = '+e:'')+'</div>':'')+'<div class="say">'+say+'</div><div class="row" style="justify-content:center">'+(k>0?'<button class="btn alt small" id="sc0" type="button">Opnieuw</button>':'')+'<button class="btn" id="scb" type="button">'+(k<3?'Volgende stap':'Nieuwe som')+'</button></div>';
    $('#scb',box).onclick=()=>{sfx('tap');if(k<3)k++;else{k=0;i=(i+1)%SCH.length}paint()};if(k>0)$('#sc0',box).onclick=()=>{sfx('tap');k=0;paint()}};
  paint()}
const WID={gelijk:wGelijk,
  heel:b=>wDk(b,[['3,6','1,2'],['130','32,5'],['4,5','0,3'],['2,4','0,08']]),
  staart:b=>wDivK(b,[['7,5',3],['9,6',4],['28,8',24]]),
  nullen:b=>wDivK(b,[['9',4],['7,5',2],['13',5]]),
  schat:wSchat,
  echt:b=>wDk(b,[['2','0,25','Hoeveel flesjes van 0,25 liter vul je met 2 liter?'],['4,5','0,15','Je hebt € 4,50. Een snoepje kost € 0,15. Hoeveel snoepjes koop je?'],['7,5','0,5','Een touw is 7,5 meter. Hoeveel stukken van 0,5 meter knip je?']])};
