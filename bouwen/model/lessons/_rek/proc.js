/* ---------- procenten: gedeelde hulpjes voor de 3 procentenlessen ---------- */
const e0=v=>'€ '+(Math.abs(v-Math.round(v))<1e-9?String(Math.round(v)):nf(v,2));
const PF=x=>nf(x)+'%';
const MO=(v,m)=>m?e0(v):nt(v);
/* hele getallen vanaf 10000 met een punt: 50.000 */
function nt(v){v=r6(v);if(Math.abs(v)>=10000&&Number.isInteger(v))return String(v).replace(/\B(?=(\d{3})+(?!\d))/g,'.');return nf(v)}
/* strook bij korting: links wat je betaalt (groen), rechts de korting (rood) */
function kBar(prijs,p,o){o=o||{};const W=300,x0=20,wp=W*(100-p)/100,k=r2(prijs*p/100),b=r2(prijs-k);
  let s='<rect x="'+x0+'" y="30" width="'+wp.toFixed(1)+'" height="40" fill="#8fd694" stroke="#3a2412" stroke-width="2"/>'+(p>0?'<rect x="'+(x0+wp).toFixed(1)+'" y="30" width="'+(W-wp).toFixed(1)+'" height="40" fill="#f8b4a6" stroke="#3a2412" stroke-width="2"/>':'');
  s+='<text x="'+(x0+wp/2).toFixed(1)+'" y="55" class="ct">'+(100-p)+'%</text>'+(p>0?'<text x="'+(x0+wp+(W-wp)/2).toFixed(1)+'" y="55" class="ct">'+p+'%</text>':'');
  s+='<text x="'+x0+'" y="20" class="cl">'+(o.noAmt?'je betaalt':'je betaalt '+e0(b))+'</text>'+(p>0?'<text x="'+(x0+W)+'" y="92" class="cl e">'+(o.noAmt?'korting':'korting '+e0(k))+'</text>':'');
  return '<svg class="fig strip" viewBox="0 0 340 100" role="img" aria-label="Strook: '+(100-p)+' procent betalen, '+p+' procent korting">'+s+'</svg>'}
/* strook bij prijsverhoging: 100% (blauw) en wat erbij komt (oranje) */
function upBar(prijs,p,o){o=o||{};const W=240,x0=16,wp=W*p/100,v=r2(prijs*p/100);
  let s='<rect x="'+x0+'" y="30" width="'+W+'" height="40" fill="#7db7ff" stroke="#3a2412" stroke-width="2"/><text x="'+(x0+W/2)+'" y="55" class="ct">100%</text>';
  if(p>0)s+='<rect x="'+(x0+W)+'" y="30" width="'+wp.toFixed(1)+'" height="40" fill="#ffb866" stroke="#3a2412" stroke-width="2"/>'+(p>=10?'<text x="'+(x0+W+wp/2).toFixed(1)+'" y="55" class="ct">'+p+'%</text>':'')
    +'<text x="'+(x0+W+wp).toFixed(1)+'" y="92" class="cl e">'+(o.noAmt?'+ '+p+'%':'erbij '+e0(v))+'</text>';
  s+='<text x="'+x0+'" y="20" class="cl">'+(o.noAmt?'oude prijs':'oude prijs '+e0(prijs))+'</text><text x="'+x0+'" y="92" class="cl">'+(o.noAmt?'samen '+(100+p)+'%':'nieuw '+e0(r2(prijs+v)))+'</text>';
  return '<svg class="fig strip" viewBox="0 0 400 100" role="img" aria-label="Strook: 100 procent en '+p+' procent erbij">'+s+'</svg>'}
/* ---------- verhoudingstabel stap voor stap ----------
   EX = [{q:'verhaal', st:[{c:kolommen, o:sommen, a:[rij,kolom] (vraagteken of antwoord), s:'uitleg'}, ...]}] */
function tabStep(box,EX){let i=0,k=0;
  const paint=()=>{const E=EX[i],S=E.st[k],n=E.st.length;
    box.innerHTML='<p class="center" style="margin:4px 0">'+E.q+'</p>'+vt(S.c,S.o,E.L||['',''],S.a)+'<div class="say">'+S.s+'</div>'
     +'<div class="row" style="justify-content:center">'+(k>0?'<button class="btn alt small" id="tb0" type="button">Opnieuw</button>':'')+'<button class="btn" id="tb" type="button">'+(k<n-1?'Volgende stap':'Nieuw voorbeeld')+'</button></div>';
    $('#tb',box).onclick=()=>{sfx('tap');if(k<n-1)k++;else{k=0;i=(i+1)%EX.length}paint()};
    if(k>0)$('#tb0',box).onclick=()=>{sfx('tap');k=0;paint()}};
  paint()}
/* p% van n: 100% → 1% → p% (m = geld) */
function stPct(n,p,m){const one=r6(n/100),v=r6(n*p/100),F=x=>MO(x,m);
  return [{c:[['100%',F(n)],[p+'%','?']],o:[null,''],a:[1,1],s:'<b>Stap 1.</b> Zet in de tabel wat je weet. 100% is '+F(n)+'. Je zoekt '+p+'%.'},
    {c:[['100%',F(n)],['1%',F(one)],[p+'%','?']],o:[null,': 100',''],a:[1,2],s:'<b>Stap 2.</b> Ga eerst naar 1%. Deel door 100: '+F(n)+' : 100 = '+F(one)+'.'},
    {c:[['100%',F(n)],['1%',F(one)],[p+'%',F(v)]],o:[null,': 100','× '+p],a:[1,2],s:'<b>Stap 3.</b> Van 1% naar '+p+'%: keer '+p+'. '+F(one)+' × '+p+' = <b>'+F(v)+'</b>.'}]}
/* terug naar 100%: de nieuwe prijs is q% (m = geld) */
function stBack(nw,q,m){const one=r6(nw/q),old=r6(one*100),F=x=>MO(x,m);
  return [{c:[[q+'%',F(nw)],['100%','?']],o:[null,''],a:[1,1],s:'<b>Stap 1.</b> Bij '+F(nw)+' hoort '+q+'%. De oude prijs is 100%. Die zoek je.'},
    {c:[[q+'%',F(nw)],['1%',F(one)],['100%','?']],o:[null,': '+q,''],a:[1,2],s:'<b>Stap 2.</b> Ga naar 1%. Deel door '+q+': '+F(nw)+' : '+q+' = '+F(one)+'.'},
    {c:[[q+'%',F(nw)],['1%',F(one)],['100%',F(old)]],o:[null,': '+q,'× 100'],a:[1,2],s:'<b>Stap 3.</b> Naar 100%: keer 100. '+F(one)+' × 100 = <b>'+F(old)+'</b>.'}]}
/* hoeveel procent is part van tot? tot → 1 → part */
function stHP(tot,part){const one=r6(100/tot),p=r6(part*100/tot);
  return [{c:[['100%',nt(tot)],['?',nt(part)]],o:[null,''],a:[0,1],s:'<b>Stap 1.</b> Alles is 100%. Dat is '+nt(tot)+'. Je zoekt het procent bij '+nt(part)+'.'},
    {c:[['100%',nt(tot)],[PF(one),'1'],['?',nt(part)]],o:[null,': '+tot,''],a:[0,2],s:'<b>Stap 2.</b> Ga naar 1. Deel door '+tot+': 100% : '+tot+' = '+PF(one)+'.'},
    {c:[['100%',nt(tot)],[PF(one),'1'],[PF(p),nt(part)]],o:[null,': '+tot,'× '+part],a:[0,2],s:'<b>Stap 3.</b> Van 1 naar '+part+': keer '+part+'. '+PF(one)+' × '+part+' = <b>'+PF(p)+'</b>.'}]}
/* de komma schuift: : 10 en : 100 */
function shiftStr(n,d){const s=String(n);if(d===0)return s;const L=s.length;return L>d?s.slice(0,L-d)+','+s.slice(L-d):'0,'+'0'.repeat(d-L)+s}
function wKomma(box){const ST=[450,3600,85,1250,7];let i=0,d=0;
  const paint=()=>{const n=ST[i],c=shiftStr(n,d).split(',');
    box.innerHTML=chipsH(ST.map((x,j)=>j),i,'data-i',j=>String(ST[j]))
     +'<div class="bigv" style="font-size:2.4rem;letter-spacing:.06em">'+c[0]+(c.length>1?'<span class="t">,</span>'+c[1]:'')+'</div>'
     +'<p class="mini">'+['100%','10% (: 10)','1% (: 100)'][d]+(d?' · dat is '+nf(r6(n/Math.pow(10,d))):'')+'</p>'
     +'<div class="say">'+(d===0?'Tik op <b>: 10</b>. Kijk naar de komma.':d===1?'Delen door 10: de komma gaat <b>1 plaats</b> naar links. Zo vind je 10%.':'Nog een keer : 10. Samen is dat <b>: 100</b>. De komma gaat <b>2 plaatsen</b> naar links. Zo vind je 1%.')+'</div>'
     +'<div class="row" style="justify-content:center"><button class="btn" id="kd" type="button"'+(d>=2?' disabled':'')+'>: 10</button><button class="btn alt small" id="kr" type="button">Opnieuw</button></div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;d=0;paint()});
    $('#kd',box).onclick=()=>{if(d<2){sfx('tap');d++;paint()}};$('#kr',box).onclick=()=>{sfx('tap');d=0;paint()}};
  paint()}
/* honderdveld in procenten */
function wVeldP(box){let k=30;
  const paint=()=>{$('#vf',box).innerHTML=g100(k);$('#vv',box).textContent=k+'%';$('#vt',box).textContent=k===100?'Alle 100 hokjes: dat is alles.':k+' van de 100 hokjes is oranje.';$('#vs',box).value=k};
  box.innerHTML='<div id="vf"></div><div class="bigv" id="vv"></div><p class="mini" id="vt"></p><input class="slider" id="vs" type="range" min="0" max="100" step="1" value="'+k+'" aria-label="Kleur hokjes">';
  $('#vs',box).oninput=e=>{k=+e.target.value;paint()};paint()}
/* geld typen: € ervoor, antwoord als € 12,50 */
const numE=o=>numQ(Object.assign({pre:'€',ex:'12,50'},o,{show:o.show||e0(o.ans)}));
