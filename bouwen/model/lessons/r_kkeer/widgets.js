/* ---------- kommagetallen keer: reken zonder komma, tel de cijfers achter de komma ---------- */
const decN=s=>{const t=String(s).replace('.',',');return t.indexOf(',')<0?0:t.split(',')[1].length};
const noC=s=>String(s).replace(',','').replace(/^0+(?=\d)/,'');
function kkPlan(x,y){const a=+noC(x),b=+noC(y),p=a*b,nx=decN(x),ny=decN(y),n=nx+ny;return {x,y,a,b,p,n,nx,ny,res:kshift(String(p),-n)}}
const cntT=(s,d)=>s+' heeft '+(d===0?'geen cijfers':d===1?'1 cijfer':d+' cijfers')+' achter de komma';
function kkTip(P){let t='Haal de komma\'s weg: '+P.a+' × '+P.b+' = '+P.p+'. '+cntT(P.x,P.nx)+'. '+cntT(P.y,P.ny)+'. Samen '+P.n+'. Zet de komma '+P.n+' plaats'+(P.n>1?'en':'')+' van rechts. ';
  const I=shiftInfo(String(P.p),-P.n),r=kshiftRaw(String(P.p),-P.n);
  if(I.pre)t+='Er zijn te weinig cijfers: zet '+(I.pre===1?'een 0':I.pre+' nullen')+' vooraan. ';
  if(/0$/.test(r.b))t+='Nullen achteraan, na de komma, mag je weglaten. ';
  return t+'Dus '+P.x+' × '+P.y+' = '+P.res+'.'}
/* getal met komma: komma doorstrepen of de cijfers achter de komma kleuren */
const numH=(s,o)=>{const t=String(s).replace('.',',');if(t.indexOf(',')<0)return t;const p=t.split(',');return p[0]+(o.strike?'<s class="kx">,</s>':',')+(o.hl?'<mark class="khl">'+p[1]+'</mark>':p[1])};
const est=s=>{const v=kval(s);return v<1?v:Math.round(v)};
const KKX=[['3,4','6'],['2,35','4'],['0,4','0,3'],['1,5','2,4']];
function wKkeer(box,EX){EX=EX||KKX;let i=0,k=0;
  const paint=()=>{const P=kkPlan(EX[i][0],EX[i][1]),I=shiftInfo(String(P.p),-P.n),r=kshiftRaw(String(P.p),-P.n),o={strike:k===1||k===2,hl:k===3};
    let h='<div class="bigv">'+numH(P.x,o)+' × '+numH(P.y,o)+(k>=5?' = <span class="t">'+P.res+'</span>':'')+'</div>';
    if(k===1||k===2)h+='<div class="bigv sm2">'+P.a+' × '+P.b+(k===2?' = '+P.p:'')+'</div>';
    if(k===4)h+=schuifSvg(String(P.p),-P.n,{after:true,aria:'De komma komt in '+P.p});
    const ex=est(P.x)*est(P.y),chk=est(P.x)>=1&&est(P.y)>=1;
    const say=[
      'Hoe reken je '+P.x+' × '+P.y+'? Eerst reken je zonder komma. Daarna zet je de komma terug.',
      'Haal de komma\'s weg. Dan staat er <b>'+P.a+' × '+P.b+'</b>.',
      'Reken uit zonder komma: '+P.a+' × '+P.b+' = <b>'+P.p+'</b>.',
      'Tel de cijfers achter de komma. '+cntT(P.x,P.nx)+'. '+cntT(P.y,P.ny)+'. Samen: <b>'+P.n+'</b>.',
      'Zet de komma in '+P.p+'. Tel <b>'+P.n+'</b> plaats'+(P.n>1?'en':'')+' van rechts naar links.'+(I.pre?' Er zijn te weinig cijfers. Zet '+(I.pre===1?'een 0':I.pre+' nullen')+' vooraan.':'')+(/0$/.test(r.b)?' Nullen achteraan, na de komma, mag je weglaten.':''),
      'Klaar! '+P.x+' × '+P.y+' = <b>'+P.res+'</b>.'+(chk?' Klopt het? '+P.x+' is ongeveer '+est(P.x)+'. '+P.y+' is ongeveer '+est(P.y)+'. '+est(P.x)+' × '+est(P.y)+' = '+ex+'. Dat is dichtbij '+P.res+'.':'')][k];
    box.innerHTML=h+'<div class="say">'+say+'</div><div class="row" style="justify-content:center">'+(k>0?'<button class="btn alt small" id="kk0" type="button">Opnieuw</button>':'')+'<button class="btn" id="kkb" type="button">'+(k<5?'Volgende stap':'Nieuwe som')+'</button></div>';
    $('#kkb',box).onclick=()=>{sfx('tap');if(k<5)k++;else{k=0;i=(i+1)%EX.length}paint()};if(k>0)$('#kk0',box).onclick=()=>{sfx('tap');k=0;paint()}};
  paint()}
/* schatten: waar komt de komma? */
const SCX=[['4,8','3,1'],['2,35','4'],['9,8','0,5'],['1,5','2,4']];
function wSchat(box){let i=0,k=0;
  const paint=()=>{const P=kkPlan(SCX[i][0],SCX[i][1]),ex=est(P.x)*est(P.y),C=[kshift(String(P.p),-P.n-1),P.res,kshift(String(P.p),-P.n+1)];
    let h='<div class="bigv">'+P.x+' × '+P.y+(k>=4?' = <span class="t">'+P.res+'</span>':'')+'</div>';
    if(k>=3)h+='<div class="kcand">'+C.map(c=>'<span class="'+(k>=4?(c===P.res?'ok':'no'):'')+'">'+c+'</span>').join('')+'</div>';
    const say=[
      'Schat eerst. Dan weet je straks waar de komma moet.',
      'Rond af: '+P.x+' is ongeveer <b>'+est(P.x)+'</b>. '+P.y+' is ongeveer <b>'+est(P.y)+'</b>.',
      'Schatting: '+est(P.x)+' × '+est(P.y)+' = <b>'+nf(ex)+'</b>. Het antwoord is ongeveer '+nf(ex)+'.',
      'Zonder komma: '+P.a+' × '+P.b+' = '+P.p+'. Waar komt de komma? Kijk naar de schatting.',
      'De schatting is '+nf(ex)+'. Dus het antwoord is <b>'+P.res+'</b>. Tel ook de cijfers achter de komma: samen '+P.n+'. Dat klopt!'][k];
    box.innerHTML=h+'<div class="say">'+say+'</div><div class="row" style="justify-content:center"><button class="btn" id="scb" type="button">'+(k<4?'Volgende stap':'Nieuwe som')+'</button></div>';
    $('#scb',box).onclick=()=>{sfx('tap');if(k<4)k++;else{k=0;i=(i+1)%SCX.length}paint()}};
  paint()}
const WID={heel:b=>wKkeer(b,[['3,4','6'],['2,35','4'],['1,25','8']]),twee:b=>wKkeer(b,[['0,4','0,3'],['1,5','2,4'],['0,2','0,3']]),schat:wSchat};
