/* ---------- knoppen om mee te spelen: keer ---------- */
/* stippen: r rijen (groepjes) van c stippen */
function dotsSvg(r,c,o){o=o||{};const s=26,R=9,W=c*s+12,H=r*s+12,col=['#e8590c','#1769d2'],bg=['#fff1e0','#e7f0ff'];let h='';
  for(let i=0;i<r;i++){h+='<rect x="2" y="'+(6+i*s+1)+'" width="'+(W-4)+'" height="'+(s-2)+'" rx="12" fill="'+bg[i%2]+'"/>';
    for(let j=0;j<c;j++)h+='<circle cx="'+(6+s/2+j*s)+'" cy="'+(6+s/2+i*s)+'" r="'+R+'" fill="'+col[i%2]+'"/>'}
  return '<svg class="fig dots" viewBox="0 0 '+W+' '+H+'" style="max-width:'+Math.min(300,Math.round(W*1.25))+'px" role="img" aria-label="'+(o.aria||(r+' rijen van '+c+' stippen'))+'">'+h+'</svg>'}
/* trucjes per tafel (a = voorbeeld) */
const TT={1:a=>'Tafel van 1: het antwoord is het getal zelf. '+a+' × 1 = '+a+'.',
 2:a=>'Tafel van 2: neem het <b>dubbele</b>. '+a+' × 2 = '+a+' + '+a+' = '+2*a+'.',
 3:a=>'Tafel van 3: tel steeds <b>3</b> erbij. '+Array.from({length:a},(_,i)=>3*(i+1)).join(', ')+'. Dus '+a+' × 3 = '+3*a+'.',
 4:a=>'Tafel van 4: neem <b>twee keer het dubbele</b>. '+a+' × 4: '+a+' → '+2*a+' → '+4*a+'.',
 5:a=>'Tafel van 5: neem <b>de helft van keer 10</b>. '+a+' × 10 = '+10*a+'. De helft is '+5*a+'.',
 6:a=>'Tafel van 6: <b>keer 5 en nog 1 keer</b>. '+a+' × 6 = '+5*a+' + '+a+' = '+6*a+'.',
 7:a=>'Tafel van 7: <b>keer 5 en nog 2 keer</b>. '+a+' × 7 = '+5*a+' + '+2*a+' = '+7*a+'.',
 8:a=>'Tafel van 8: neem <b>drie keer het dubbele</b>. '+a+' × 8: '+a+' → '+2*a+' → '+4*a+' → '+8*a+'.',
 9:a=>'Tafel van 9: <b>keer 10 min 1 keer</b>. '+a+' × 9 = '+10*a+' − '+a+' = '+9*a+'.',
 10:a=>'Tafel van 10: zet een <b>0</b> achter het getal. '+a+' × 10 = '+10*a+'.'};
/* wat is keer: groepjes, optellen en omdraaien */
const KX=[[3,4],[5,2],[4,6],[2,7]];
function wKeer(box){let i=0,k=0,flip=false;
  const paint=()=>{let r=KX[i][0],c=KX[i][1];if(flip){const x=r;r=c;c=x}
    box.innerHTML='<div class="bigv">'+r+' × '+c+(k?' = <span class="t">'+r*c+'</span>':'')+'</div>'+dotsSvg(r,c)
     +'<div class="say">'+(k===0?r+' × '+c+' betekent: <b>'+r+' keer '+c+'</b>. Dat zijn '+r+' groepjes van '+c+'.':r+' × '+c+' = '+Array(r).fill(c).join(' + ')+' = <b>'+r*c+'</b>.'+(flip?'<br>Omgedraaid krijg je <b>hetzelfde antwoord</b>.':''))+'</div>'
     +'<div class="row" style="justify-content:center">'+(k?'<button class="btn alt small" id="kf" type="button">Draai om</button>':'')+'<button class="btn" id="kb" type="button">'+(k?'Andere som':'Tel op')+'</button></div>';
    $('#kb',box).onclick=()=>{sfx('tap');if(!k)k=1;else{k=0;flip=false;i=(i+1)%KX.length}paint()};
    if(k)$('#kf',box).onclick=()=>{sfx('tap');flip=!flip;paint()}};
  paint()}
/* tafels oefenen: kies een tafel, tik op een som */
function wTafel(box){let n=4,shown=new Set();
  const paint=()=>{let h='<div class="tafk" role="group" aria-label="Kies een tafel">'+[2,3,4,5,6,7,8,9,10].map(x=>'<button type="button" data-t="'+x+'" aria-pressed="'+(x===n)+'"'+(x===n?' class="on"':'')+'>'+x+'</button>').join('')+'</div>';
    h+='<p class="center" style="margin:2px 0"><b>Tafel van '+n+'</b></p><div class="tafl">'+[1,2,3,4,5,6,7,8,9,10].map(a=>'<button type="button" data-a="'+a+'"'+(shown.has(a)?'':' class="hid"')+'><span>'+a+' × '+n+' =</span><b>'+(shown.has(a)?a*n:'?')+'</b></button>').join('')+'</div>';
    h+='<div class="say">'+TT[n](n===7?6:7)+'</div><div class="row" style="justify-content:center"><button class="btn alt small" id="tall" type="button">'+(shown.size<10?'Laat alles zien':'Verstop alles')+'</button></div>';
    box.innerHTML=h;
    box.querySelectorAll('.tafk button').forEach(b=>b.onclick=()=>{sfx('tap');n=+b.dataset.t;shown=new Set();paint()});
    box.querySelectorAll('.tafl button').forEach(b=>b.onclick=()=>{sfx('tap');const a=+b.dataset.a;if(shown.has(a))shown.delete(a);else shown.add(a);paint()});
    $('#tall',box).onclick=()=>{sfx('tap');shown=shown.size<10?new Set([1,2,3,4,5,6,7,8,9,10]):new Set();paint()}};
  paint()}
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
const WID={keer:wKeer,tafel:wTafel,splits:wSplits,
  keer1:b=>cijfStep(b,[[mulPlan(23,3),'Zonder onthouden.'],[mulPlan(23,6),'Met onthouden.'],[mulPlan(69,4),''],[mulPlan(48,7),'']]),
  keer2:b=>cijfStep(b,[[mul2Plan(23,14),''],[mul2Plan(39,15),''],[mul2Plan(48,37),'Een groot antwoord.']])};
