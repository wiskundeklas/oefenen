/* ---------- knoppen om mee te spelen: plus ---------- */
/* sprongen op de getallenlijn: eerst naar het hele tiental, dan de rest */
function plusJumps(a,b){const L=[a],A=[];let c=a,r=b;const toT=(10-c%10)%10;
  if(b>=10){const t=Math.floor(b/10)*10;A.push('+ '+t);c+=t;L.push(c);r=b-t}
  else if(toT&&toT<r){A.push('+ '+toT);c+=toT;L.push(c);r-=toT}
  if(r){A.push('+ '+r);c+=r;L.push(c)}return {L,A,ans:a+b}}
/* sprongen met tientallen */
const TSP=[[34,20],[56,30],[34,25],[46,27]];
function tienJumps(a,b){const L=[a],A=[];let c=a;const t=Math.floor(b/10),e=b%10;for(let j=0;j<t;j++){c+=10;A.push('+ 10');L.push(c)}if(e){c+=e;A.push('+ '+e);L.push(c)}return {L,A,ans:a+b}}
function wTien(box){let i=0,k=0;
  const paint=()=>{const [a,b]=TSP[i],J=tienJumps(a,b),n=J.A.length;
    box.innerHTML='<div class="bigv">'+a+' + '+b+' = '+(k===n?'<span class="t">'+J.ans+'</span>':'?')+'</div>'+nlJ(J.L,J.A,{show:k,aria:'Sprongen van 10 op de getallenlijn'})
     +'<div class="say">'+(k===0?'Begin bij <b>'+a+'</b>. Spring eerst met tientallen: telkens + 10.':k<n?'Je bent bij <b>'+J.L[k]+'</b>.':'Klaar: '+a+' + '+b+' = <b>'+J.ans+'</b>.')+'</div>'
     +'<div class="row" style="justify-content:center"><button class="btn" id="tb" type="button">'+(k<n?'Volgende sprong':'Nieuwe som')+'</button></div>';
    $('#tb',box).onclick=()=>{sfx('tap');if(k<n)k++;else{k=0;i=(i+1)%TSP.length}paint()}};
  paint()}
const WID={via10:b=>wVia10(b,[[5,8],[8,5],[7,6],[9,4],[6,7]],'+'),tien:wTien,onder:b=>cijfStep(b,[[addPlan(23,45),''],[addPlan(38,47),'Nu met onthouden.'],[addPlan(56,29),'']]),honderd:b=>cijfStep(b,[[addPlan(245,138),''],[addPlan(367,58),''],[addPlan(456,275),'Twee keer onthouden.']])};
