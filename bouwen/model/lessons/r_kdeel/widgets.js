/* ---------- kommagetallen delen ---------- */
const decN=s=>{const t=String(s).replace('.',',');return t.indexOf(',')<0?0:t.split(',')[1].length};
const noC=s=>String(s).replace(',','').replace(/^0+(?=\d)/,'');
/* kommagetal : heel getal: haal de komma weg, deel, zet de komma terug */
function dhPlan(x,d){const nx=decN(x),a=+noC(x),q0=a/d;return {x,d,nx,a,q0,q:kshift(String(q0),-nx)}}
function dhTip(P){return 'Haal de komma weg: '+P.a+' : '+P.d+' = '+P.q0+'. '+P.x+' heeft '+P.nx+' cijfer'+(P.nx>1?'s':'')+' achter de komma. Zet de komma terug: '+P.q0+' wordt '+P.q+'. Dus '+P.x+' : '+P.d+' = '+P.q+'.'}
/* door een kommagetal: allebei × 10 of × 100 */
function dkPlan(x,y){const ny=decN(y),f=Math.pow(10,ny);return {x,y,ny,f,X:kshift(x,ny),Y:kshift(y,ny),q:nf(r6(kval(x)/kval(y)))}}
function dkTip(P){return P.y+' heeft '+P.ny+' cijfer'+(P.ny>1?'s':'')+' achter de komma. Doe allebei × '+P.f+': '+P.x+' wordt '+P.X+' en '+P.y+' wordt '+P.Y+'. Reken uit: '+P.X+' : '+P.Y+' = '+P.q+'. Het antwoord blijft hetzelfde: '+P.x+' : '+P.y+' = '+P.q+'.'}
const ladder=(P,k)=>'<div class="lad"><span>'+P.x+'</span><span>:</span><span>'+P.y+'</span><span></span>'
  +(k>=1?'<span class="ar">↓ × '+P.f+'</span><span></span><span class="ar">↓ × '+P.f+'</span><span></span>':'')
  +(k>=1?(k>=2?'<span>'+P.X+'</span><span>:</span><span>'+P.Y+'</span>':'<span class="q">?</span><span>:</span><span class="q">?</span>')+'<span class="t2">'+(k>=3?'= '+P.q:'')+'</span>':'')+'</div>';
/* widget: kommagetal : heel getal */
function wDh(box,EX){let i=0,k=0;
  const paint=()=>{const P=dhPlan(EX[i][0],EX[i][1]);
    let h='<div class="bigv">'+P.x+' : '+P.d+(k>=4?' = <span class="t">'+P.q+'</span>':'')+'</div>';
    if(k===1||k===2)h+='<div class="bigv sm2">'+P.a+' : '+P.d+(k===2?' = '+P.q0:'')+'</div>';
    if(k===3)h+=schuifSvg(String(P.q0),-P.nx,{after:true});
    const say=['Je deelt een kommagetal door een heel getal. Reken eerst zonder komma.',
      'Haal de komma weg. Dan staat er <b>'+P.a+' : '+P.d+'</b>.',
      'Reken uit: '+P.a+' : '+P.d+' = <b>'+P.q0+'</b>. Is het lastig? Maak een staartdeling.',
      P.x+' heeft '+P.nx+' cijfer'+(P.nx>1?'s':'')+' achter de komma. Zet de komma terug: '+P.q0+' wordt <b>'+P.q+'</b>.',
      'Klaar! '+P.x+' : '+P.d+' = <b>'+P.q+'</b>. Controle: '+P.d+' × '+P.q+' = '+P.x+'.'][k];
    box.innerHTML=h+'<div class="say">'+say+'</div><div class="row" style="justify-content:center">'+(k>0?'<button class="btn alt small" id="dh0" type="button">Opnieuw</button>':'')+'<button class="btn" id="dhb" type="button">'+(k<4?'Volgende stap':'Nieuwe som')+'</button></div>';
    $('#dhb',box).onclick=()=>{sfx('tap');if(k<4)k++;else{k=0;i=(i+1)%EX.length}paint()};if(k>0)$('#dh0',box).onclick=()=>{sfx('tap');k=0;paint()}};
  paint()}
/* widget: waarom mag allebei × 10? */
const GX=[[6,2],[12,4],[8,2]];
function wGelijk(box){let i=0,k=0;
  const paint=()=>{const a=GX[i][0],b=GX[i][1],q=a/b,R=[[a,b],[a*10,b*10],[a*100,b*100],[nf(a/10),nf(b/10)]];
    const h='<div class="glist">'+R.slice(0,k+1).map((r,j)=>'<div'+(j===k&&k>0?' class="nw"':'')+'>'+r[0]+' : '+r[1]+' = '+q+'</div>').join('')+'</div>';
    const say=[a+' : '+b+' = <b>'+q+'</b>.','Doe allebei × 10: '+a*10+' : '+b*10+'. Het antwoord blijft <b>'+q+'</b>!','Nog een keer allebei × 10: '+a*100+' : '+b*100+' = '+q+'. Weer '+q+'.','Allebei : 10 kan ook: '+nf(a/10)+' : '+nf(b/10)+' = <b>'+q+'</b>.<br>Doe je bij allebei hetzelfde? Dan blijft het antwoord gelijk. Zo werk je de komma weg.'][k];
    box.innerHTML=h+'<div class="say">'+say+'</div><div class="row" style="justify-content:center"><button class="btn" id="gb" type="button">'+(k<3?'Volgende':'Andere som')+'</button></div>';
    $('#gb',box).onclick=()=>{sfx('tap');if(k<3)k++;else{k=0;i=(i+1)%GX.length}paint()}};
  paint()}
/* widget: door een kommagetal delen */
function wDk(box,EX){let i=0,k=0;
  const paint=()=>{const P=dkPlan(EX[i][0],EX[i][1]),ctx=EX[i][2];
    let h=(ctx?'<p class="center" style="margin:4px 0">'+ctx+'</p>':'')+'<div class="bigv">'+P.x+' : '+P.y+(k>=4?' = <span class="t">'+P.q+'</span>':'')+'</div>'+(k>=1?ladder(P,k):'');
    const still=P.X.indexOf(',')>=0;
    const say=['Delen door een kommagetal is lastig. Maak van <b>'+P.y+'</b> eerst een heel getal.',
      P.y+' heeft '+P.ny+' cijfer'+(P.ny>1?'s':'')+' achter de komma. Doe daarom <b>allebei × '+P.f+'</b>.',
      P.x+' × '+P.f+' = '+P.X+'. '+P.y+' × '+P.f+' = '+P.Y+'. Nu deel je door een heel getal: <b>'+P.X+' : '+P.Y+'</b>.',
      'Reken uit: '+P.X+' : '+P.Y+' = <b>'+P.q+'</b>.'+(still?' Er staat nog een komma in '+P.X+'. Deel zoals bij onderdeel 1.':''),
      'Klaar! '+P.x+' : '+P.y+' = <b>'+P.q+'</b>. Controle: '+P.q+' × '+P.y+' = '+P.x+'.'][k];
    box.innerHTML=h+'<div class="say">'+say+'</div><div class="row" style="justify-content:center">'+(k>0?'<button class="btn alt small" id="dk0" type="button">Opnieuw</button>':'')+'<button class="btn" id="dkb" type="button">'+(k<4?'Volgende stap':'Nieuwe som')+'</button></div>';
    $('#dkb',box).onclick=()=>{sfx('tap');if(k<4)k++;else{k=0;i=(i+1)%EX.length}paint()};if(k>0)$('#dk0',box).onclick=()=>{sfx('tap');k=0;paint()}};
  paint()}
const WID={heel:b=>wDh(b,[['7,5',3],['4,8',4],['2,46',2]]),gelijk:wGelijk,
  komma:b=>wDk(b,[['4,5','0,3'],['2,4','0,08'],['6','0,2'],['1,25','0,5']]),
  echt:b=>wDk(b,[['2','0,25','Hoeveel flesjes van 0,25 liter vul je met 2 liter?'],['4,5','0,15','Je hebt € 4,50. Een snoepje kost € 0,15. Hoeveel snoepjes koop je?'],['7,5','0,5','Een touw is 7,5 meter. Hoeveel stukken van 0,5 meter knip je?']])};
