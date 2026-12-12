/* ---------- knoppen om mee te spelen: min ---------- */
/* terugspringen: eerst terug naar het hele tiental, dan de rest. Labels van klein naar groot, pijlen naar links */
function minJumps(a,b){const P=[a],A=[];let c=a,r=b;
  if(b>=10){const t=Math.floor(b/10)*10;A.push('− '+t);c-=t;P.push(c);r=b-t}
  const toT=c%10;if(r>toT&&toT>0){A.push('− '+toT);c-=toT;P.push(c);r-=toT}
  if(r){A.push('− '+r);c-=r;P.push(c)}return {P,A,ans:a-b}}
/* tekening: P = [start, ..., eind] (aflopend). Op de lijn van klein naar groot. */
function minFig(J,shown,lastQ){const n=J.P.length,L=J.P.slice().reverse(),A=J.A.slice().reverse();
  return jumpSvg(L.map((v,j)=>{const idx=n-1-j;if(idx>shown)return '';return idx===n-1&&lastQ?'?':String(v)}),A.map((x,j)=>{const idx=n-2-j;return idx<shown?x:null}),{back:true,aria:'Terugspringen op de getallenlijn'})}
const TSPR=[[13,5],[15,7],[12,4],[34,6],[52,7]];
function wTerug(box){let i=0,k=0;
  const paint=()=>{const [a,b]=TSPR[i],J=minJumps(a,b),n=J.A.length;
    box.innerHTML='<div class="bigv">'+a+' − '+b+' = '+(k===n?'<span class="t">'+J.ans+'</span>':'?')+'</div>'+minFig(J,k,false)
     +'<div class="say">'+(k===0?'Begin bij <b>'+a+'</b>. Spring terug naar het hele tiental.':k<n?'Sprong '+k+': '+J.A[k-1]+'. Je bent bij <b>'+J.P[k]+'</b>. Spring nu de rest terug.':'Sprong '+k+': '+J.A[k-1]+'. Samen: '+J.A.map(x=>x.slice(2)).join(' + ')+' = '+b+'.<br>'+a+' − '+b+' = <b>'+J.ans+'</b>.')+'</div>'
     +'<div class="row" style="justify-content:center"><button class="btn" id="mb" type="button">'+(k<n?'Volgende sprong':'Nieuwe som')+'</button></div>';
    $('#mb',box).onclick=()=>{sfx('tap');if(k<n)k++;else{k=0;i=(i+1)%TSPR.length}paint()}};
  paint()}
const TTS=[[64,20],[75,30],[64,27],[83,45]];
function wTerugTien(box){let i=0,k=0;
  const paint=()=>{const [a,b]=TTS[i],J=minJumps(a,b),n=J.A.length;
    box.innerHTML='<div class="bigv">'+a+' − '+b+' = '+(k===n?'<span class="t">'+J.ans+'</span>':'?')+'</div>'+minFig(J,k,false)
     +'<div class="say">'+(k===0?'Begin bij <b>'+a+'</b>. Haal eerst de tientallen eraf.':k<n?'Je bent bij <b>'+J.P[k]+'</b>.':'Klaar: '+a+' − '+b+' = <b>'+J.ans+'</b>.')+'</div>'
     +'<div class="row" style="justify-content:center"><button class="btn" id="mt" type="button">'+(k<n?'Volgende sprong':'Nieuwe som')+'</button></div>';
    $('#mt',box).onclick=()=>{sfx('tap');if(k<n)k++;else{k=0;i=(i+1)%TTS.length}paint()}};
  paint()}
const WID={terug:wTerug,terugtien:wTerugTien,onder:b=>cijfStep(b,[[subPlan(68,25),''],[subPlan(97,43),''],[subPlan(586,243),'Met honderdtallen.']]),
  lenen:b=>cijfStep(b,[[subPlan(71,19),'1 − 9 kan niet. Wat nu?'],[subPlan(52,28),''],[subPlan(453,127),''],[subPlan(532,271),'Nu lenen bij de honderdtallen.']])};
