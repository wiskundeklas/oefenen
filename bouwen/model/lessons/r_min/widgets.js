/* ---------- knoppen om mee te spelen: min ---------- */
/* terugspringen: eerst terug naar het hele tiental, dan de rest. Labels van klein naar groot, pijlen naar links */
function minJumps(a,b){const P=[a],A=[];let c=a,r=b;
  if(b>=10){const t=Math.floor(b/10)*10;A.push('− '+t);c-=t;P.push(c);r=b-t}
  const toT=c%10;if(r>toT&&toT>0){A.push('− '+toT);c-=toT;P.push(c);r-=toT}
  if(r){A.push('− '+r);c-=r;P.push(c)}return {P,A,ans:a-b}}
/* tekening op een echte getallenlijn: P = [start, ..., eind], de pijlen gaan naar links */
function minFig(J,shown,lastQ){return nlJ(J.P,J.A,{show:shown,q:lastQ,aria:'Terugspringen op de getallenlijn'})}
/* terug met sprongen van 10, daarna de eenheden in 1 sprong */
function tienMin(a,b){const P=[a],A=[];let c=a;for(let j=0;j<Math.floor(b/10);j++){c-=10;A.push('− 10');P.push(c)}const e=b%10;if(e){c-=e;A.push('− '+e);P.push(c)}return {P,A,ans:a-b}}
const TTS=[[64,20],[75,30],[64,27],[83,45]];
function wTerugTien(box){let i=0,k=0;
  const paint=()=>{const [a,b]=TTS[i],J=tienMin(a,b),n=J.A.length;
    box.innerHTML='<div class="bigv">'+a+' − '+b+' = '+(k===n?'<span class="t">'+J.ans+'</span>':'?')+'</div>'+minFig(J,k,false)
     +'<div class="say">'+(k===0?'Begin bij <b>'+a+'</b>. Spring eerst terug met tientallen: telkens − 10.':k<n?'Je bent bij <b>'+J.P[k]+'</b>.':'Klaar: '+a+' − '+b+' = <b>'+J.ans+'</b>.')+'</div>'
     +'<div class="row" style="justify-content:center"><button class="btn" id="mt" type="button">'+(k<n?'Volgende sprong':'Nieuwe som')+'</button></div>';
    $('#mt',box).onclick=()=>{sfx('tap');if(k<n)k++;else{k=0;i=(i+1)%TTS.length}paint()}};
  paint()}
const WID={via10:b=>wVia10(b,[[13,5],[12,7],[15,8],[11,4],[14,6]],'−'),terugtien:wTerugTien,onder:b=>cijfStep(b,[[subPlan(68,25),''],[subPlan(97,43),''],[subPlan(586,243),'Met honderdtallen.']]),
  lenen:b=>cijfStep(b,[[subPlan(71,19),'1 − 9 kan niet. Wat nu?'],[subPlan(52,28),''],[subPlan(453,127),''],[subPlan(532,271),'Nu lenen bij de honderdtallen.']])};
