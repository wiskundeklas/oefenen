/* ---------- knoppen om mee te spelen: keer ---------- */
/* splitsen: 6 × 23 = 6 × 20 + 6 × 3 */
const SPL=[[6,23],[4,35],[7,48]];
function wSplits(box){let i=0,k=0;
  const paint=()=>{const m=SPL[i][0],a=SPL[i][1],T=Math.floor(a/10)*10,E=a%10;
    let h='<div class="bigv">'+m+' × '+a+(k>=3?' = <span class="t">'+m*a+'</span>':'')+'</div><div class="spl">';
    if(k>=1)h+='<div class="sb t">'+m+' × '+T+' = '+m*T+'</div>';
    if(k>=2)h+='<div class="sb e">'+m+' × '+E+' = '+m*E+'</div>';
    h+='</div>';
    const say=['Splits '+a+' in <b>'+T+'</b> en <b>'+E+'</b>.','Eerst de tientallen: '+m+' × '+T+'. Reken '+m+' × '+T/10+' = '+m*T/10+'. Zet er een 0 achter: <b>'+m*T+'</b>.','Dan de eenheden: '+m+' × '+E+' = <b>'+m*E+'</b>.','Tel op: '+m*T+' + '+m*E+' = <b>'+m*a+'</b>.<br>Onder elkaar doe je hetzelfde. Maar dan korter.'][k];
    box.innerHTML=h+'<div class="say">'+say+'</div><div class="row" style="justify-content:center"><button class="btn" id="spb" type="button">'+(k<3?'Volgende stap':'Nieuwe som')+'</button></div>';
    $('#spb',box).onclick=()=>{sfx('tap');if(k<3)k++;else{k=0;i=(i+1)%SPL.length}paint()}};
  paint()}
const WID={splits:wSplits,
  keer1:b=>cijfStep(b,[[mulPlan(23,3),'Zonder onthouden.'],[mulPlan(23,6),'Met onthouden.'],[mulPlan(69,4),''],[mulPlan(48,7),'']]),
  keer2:b=>cijfStep(b,[[mul2Plan(23,14),''],[mul2Plan(39,15),''],[mul2Plan(48,37),'Een groot antwoord.']])};
