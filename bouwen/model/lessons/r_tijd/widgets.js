/* ---------- knoppen om mee te spelen: tijd ---------- */
const dg=(h,m)=>(h===0?'00':h)+':'+String(m).padStart(2,'0');
const H12=x=>((x%12)+11)%12+1;
function tijdWoord(h,m){if(m===0)return H12(h)+' uur';if(m===15)return 'kwart over '+H12(h);if(m===30)return 'half '+H12(h+1);if(m===45)return 'kwart voor '+H12(h+1);
  if(m<15)return m+' over '+H12(h);if(m<30)return (30-m)+' voor half '+H12(h+1);if(m<45)return (m-30)+' over half '+H12(h+1);return (60-m)+' voor '+H12(h+1)}
const dagdeel=h=>h<6?'\'s nachts':h<12?'\'s ochtends':h<18?'\'s middags':'\'s avonds';
const fmtDur=min=>{const u=Math.floor(min/60),m=min%60;return (u?u+' uur':'')+(u&&m?' en ':'')+(m?m+' minuten':'')||'0 minuten'};
/* ---------- de leerklok ----------
   o.zones: kwartieren gekleurd (over, voor half, over half, voor) · o.inner: ook 13 t/m 24 · o.hl: getal van nu laten oplichten
   o.sec: minuten gekleurd vanaf 12 · o.trail=[beginminuut, minuten voorbij] */
const KZ=[['#dcefff','over'],['#ffe8cc','voor half'],['#ece6ff','over half'],['#dff5e3','voor']];
function klok2(h,m,o){o=o||{};const C=130,R=98,P=(r,a)=>[(C+r*Math.sin(a)).toFixed(1),(C-r*Math.cos(a)).toFixed(1)],A=min=>min/60*2*Math.PI;
  const sector=(m1,len,col,r)=>{r=r||R;if(len>=60)return '<circle cx="'+C+'" cy="'+C+'" r="'+r+'" fill="'+col+'"/>';if(len<=0)return '';const p1=P(r,A(m1)),p2=P(r,A(m1+len));return '<path d="M'+C+','+C+' L'+p1+' A'+r+','+r+' 0 '+(len>30?1:0)+' 1 '+p2+' Z" fill="'+col+'"/>'};
  let s='<circle cx="'+C+'" cy="'+C+'" r="'+(R+2)+'" fill="#fff"/>';
  if(o.zones)KZ.forEach((z,i)=>{s+=sector(i*15,15,z[0])});
  if(o.sec)s+=sector(0,o.sec,'#ffd8a8');
  if(o.trail){const [m0,e]=o.trail;if(e>=60)s+=sector(0,60,'#ffeedd');s+=sector(m0,e%60,'#ffc78a')}
  s+='<circle cx="'+C+'" cy="'+C+'" r="'+(R+2)+'" fill="none" stroke="#3a2412" stroke-width="5"/>';
  for(let i=0;i<60;i++){const big=i%5===0,a=A(i),p1=P(big?R-11:R-6,a),p2=P(R-1,a);s+='<line x1="'+p1[0]+'" y1="'+p1[1]+'" x2="'+p2[0]+'" y2="'+p2[1]+'" stroke="#3a2412" stroke-width="'+(big?3:1.3)+'"/>'}
  for(let i=0;i<12;i++){const p=P(R+17,A(i*5));s+='<text x="'+p[0]+'" y="'+(+p[1]+4)+'" class="kmin">'+(i*5)+'</text>'}
  const hh=((h%12)+12)%12||12,pm=h>=12;
  for(let i=1;i<=12;i++){const a=i*Math.PI/6,p=P(72,a),cur=o.hl&&i===hh&&!pm;if(cur)s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="14" fill="#ffe066"/>';s+='<text x="'+p[0]+'" y="'+(+p[1]+7)+'" class="kh">'+i+'</text>'}
  if(o.inner)for(let i=1;i<=12;i++){const a=i*Math.PI/6,p=P(47,a),cur=o.hl&&i===hh&&pm;if(cur)s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="11" fill="#ffe066"/>';s+='<text x="'+p[0]+'" y="'+(+p[1]+4.5)+'" class="ki">'+(i+12)+'</text>'}
  const ha=((h%12)+m/60)*Math.PI/6,ma=A(m),ph=P(50,ha),pmn=P(82,ma);
  s+='<line x1="'+C+'" y1="'+C+'" x2="'+ph[0]+'" y2="'+ph[1]+'" stroke="#3a2412" stroke-width="9" stroke-linecap="round"/><line x1="'+C+'" y1="'+C+'" x2="'+pmn[0]+'" y2="'+pmn[1]+'" stroke="#d9620b" stroke-width="5.5" stroke-linecap="round"/><circle cx="'+C+'" cy="'+C+'" r="7" fill="#3a2412"/>';
  return '<svg class="fig klok2" viewBox="0 0 260 260" role="img" aria-label="'+(o.aria||'Klok. Het is '+tijdWoord(h,m))+'">'+s+'</svg>'+(o.zones?'<div class="lgd">'+KZ.map(z=>'<span><i style="background:'+z[0]+';border:1px solid #c9a582"></i>'+z[1]+'</span>').join('')+'</div>':'')}
/* 1. de klok: wijzers draaien */
function wKlok(box){let h=3,m=20;
  const paint=()=>{const z=m===0?'':m<=15?'over':m<30?'voor half':m===30?'half':m<=45?'over half':'voor';
    box.innerHTML=klok2(h,m,{zones:true})+'<div class="bigv">'+dg(H12(h),m)+'</div><p class="center" style="margin:0"><b>'+tijdWoord(h,m)+'</b></p>'
     +'<p class="mini">'+(m===0?'De grote wijzer staat op 12: een heel uur.':m===30?'De grote wijzer staat op 6: half.':'De grote wijzer staat in het vak <b>'+z+'</b>.')+'</p>'
     +'<div class="chips">'+[['+1 uur',60],['+15 min',15],['+5 min',5],['−5 min',-5]].map(x=>'<button type="button" class="c2" data-d="'+x[1]+'">'+x[0]+'</button>').join('')+'</div>';
    $$('[data-d]',box).forEach(b=>b.onclick=()=>{sfx('tap');let t=(h*60+m+(+b.dataset.d)+720)%720;h=Math.floor(t/60);m=t%60;paint()})};
  paint()}
/* 2. half, kwart over, kwart voor */
const TW=[['kwart over 3',3,15],['half 4',3,30],['kwart voor 4',3,45],['10 voor half 4',3,20],['10 over half 4',3,40],['5 voor 4',3,55]];
function wWoorden(box){let i=1;
  const paint=()=>{const [t,h,m]=TW[i];box.innerHTML=chipsH(TW.map((x,j)=>j),i,'data-i',j=>TW[j][0])+klok2(h,m,{zones:true})+'<div class="say center"><b>'+t+'</b> = '+dg(h,m)+(m===30?'<br>Let op: half 4 is een half uur vóór 4 uur.':'')+'</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()})};
  paint()}
/* 3. de 24-uursklok: 15:15 zie je op de klok */
function wKlok24(box){let h=15,m=15;
  const paint=()=>{$('#kf',box).innerHTML=klok2(h,m,{inner:true,hl:true});$('#kv',box).textContent=dg(h,m);
    $('#kt',box).innerHTML='<b>'+tijdWoord(h,m)+' '+dagdeel(h)+'</b>';
    $('#ks2',box).innerHTML=h>=12?'Na 12 uur tel je door. Bij de <b>'+H12(h)+'</b> staat het kleine getal <b>'+h+'</b>. Dus '+dg(h,m)+'.':'Voor 12 uur \'s middags is het uur op de digitale klok hetzelfde als op de klok: '+dg(h,m)+'.';
    $('#kr',box).value=h;$$('[data-m]',box).forEach(x=>x.classList.toggle('sel',+x.dataset.m===m))};
  box.innerHTML='<div id="kf"></div><div class="bigv" id="kv" style="font-size:2.4rem"></div><p class="center" id="kt" style="margin:0"></p><div class="say" id="ks2"></div>'
   +'<p class="mini">Schuif door de dag</p><input class="slider" id="kr" type="range" min="0" max="23" step="1" value="15" aria-label="Uur van de dag">'+chipsH([0,15,30,45],m,'data-m',x=>':'+String(x).padStart(2,'0'));
  $('#kr',box).oninput=e=>{h=+e.target.value;paint()};$$('[data-m]',box).forEach(x=>x.onclick=()=>{sfx('tap');m=+x.dataset.m;paint()});paint()}
/* 4. de dagdelen op een lijn van 0 tot 24 uur */
function dagSvg(h){const x0=16,W=308,X=t=>x0+t/24*W,D=[[0,6,'nacht','#c9d6ff'],[6,12,'ochtend','#ffe8a3'],[12,18,'middag','#ffd08a'],[18,24,'avond','#f4b7c9']];let s='';
  D.forEach(d=>{s+='<rect x="'+X(d[0])+'" y="20" width="'+(X(d[1])-X(d[0]))+'" height="34" fill="'+d[3]+'" stroke="#3a2412" stroke-width="1.5"/><text x="'+((X(d[0])+X(d[1]))/2)+'" y="42" class="ct">'+d[2]+'</text>'});
  for(let t=0;t<=24;t+=6)s+='<text x="'+X(t)+'" y="74" class="stl">'+dg(t===24?24:t,0)+'</text>';
  s+='<path d="M'+X(h+.5).toFixed(1)+' 16 l-7 -12 h14 z" fill="#d9620b"/>';
  return '<svg class="fig strip" viewBox="0 0 340 80" role="img" aria-label="De dag van 0 tot 24 uur">'+s+'</svg>'}
function wDagdeel(box){let h=20;
  const paint=()=>{$('#df',box).innerHTML=dagSvg(h);$('#dv',box).textContent=dg(h,0)+' – '+dg(h+1===24?24:h+1,0);$('#dt',box).innerHTML='Dat is <b>'+dagdeel(h)+'</b>. Op de klok met wijzers: <b>'+H12(h)+' uur '+dagdeel(h)+'</b>.';$('#ds',box).value=h};
  box.innerHTML='<div id="df"></div><div class="bigv" id="dv" style="font-size:1.6rem"></div><div class="say center" id="dt"></div><input class="slider" id="ds" type="range" min="0" max="23" step="1" value="20" aria-label="Uur">';
  $('#ds',box).oninput=e=>{h=+e.target.value;paint()};paint()}
/* 5. een kwartier, een half uur, een uur */
function wUur(box){let s=15;const NM={15:'een kwartier = 15 minuten',30:'een half uur = 30 minuten',45:'drie kwartier = 45 minuten',60:'een uur = 60 minuten'};
  const paint=()=>{box.innerHTML=chipsH([15,30,45,60],s,'data-s',x=>x+' min')+klok2(0,s%60,{sec:s,aria:'Klok met '+s+' minuten gekleurd'})+'<div class="say center"><b>'+NM[s]+'</b></div>';
    $$('[data-s]',box).forEach(x=>x.onclick=()=>{sfx('tap');s=+x.dataset.s;paint()})};
  paint()}
/* 6. de tijd loopt: zie op de klok hoe lang het duurt */
const LOOP=[[13,45],[9,30],[19,15],[8,10]];
function wLoop(box){let i=0,e=0;
  const paint=()=>{const [h0,m0]=LOOP[i],t=h0*60+m0+e,h=Math.floor(t/60)%24,m=t%60,r=Math.floor(e/60);
    box.innerHTML='<p class="center" style="margin:4px 0">Je begint om <b>'+dg(h0,m0)+'</b>.</p>'+klok2(h,m,{trail:[m0,e],aria:'Klok. Er is '+fmtDur(e)+' voorbij'})
     +'<div class="bigv">'+dg(h,m)+'</div><div class="say">'+(e===0?'Tik op een knop. Kijk hoe de grote wijzer loopt.':'Er is <b>'+fmtDur(e)+'</b> voorbij.'+(r?'<br>De grote wijzer ging '+(r===1?'1 keer':r+' keer')+' helemaal rond. Elk rondje is 1 uur.':''))+'</div>'
     +'<div class="chips">'+[['+5 min',5],['+15 min',15],['+1 uur',60]].map(x=>'<button type="button" class="c2" data-d="'+x[1]+'">'+x[0]+'</button>').join('')+'<button type="button" class="c2" id="lr">Opnieuw</button><button type="button" class="c2" id="ln">Andere tijd</button></div>';
    $$('[data-d]',box).forEach(b=>b.onclick=()=>{if(e+(+b.dataset.d)>180){sfx('no');return}sfx('tap');e+=+b.dataset.d;paint()});
    $('#lr',box).onclick=()=>{sfx('tap');e=0;paint()};$('#ln',box).onclick=()=>{sfx('tap');e=0;i=(i+1)%LOOP.length;paint()}};
  paint()}
/* 7. hoe lang duurt het? sprongen in de tijd */
const DUUR=[[19,15,21,0],[8,30,10,15],[13,45,15,30],[9,20,11,0],[14,10,15,45]];
function durSteps(h1,m1,h2,m2){const L=[dg(h1,m1)],A=[];let h=h1,m=m1;if(m){A.push((60-m)+' min');h++;m=0;L.push(dg(h,0))}if(h<h2){A.push((h2-h)+' uur');h=h2;L.push(dg(h2,0))}if(m2){A.push(m2+' min');L.push(dg(h2,m2))}return {L,A,tot:(h2*60+m2)-(h1*60+m1)}}
function wDuur(box){let i=0,st=0;
  const paint=()=>{const [a,b,c,d]=DUUR[i],D=durSteps(a,b,c,d),n=D.A.length,sh=Math.min(st,n);
    box.innerHTML='<p class="center" style="margin:4px 0">De film begint om <b>'+dg(a,b)+'</b> en is om <b>'+dg(c,d)+'</b> afgelopen.</p>'+jumpSvg(D.L.slice(0,sh+1).concat(Array(n-sh).fill('')),D.A.map((x,j)=>j<sh?x:null),{aria:'Sprongen in de tijd'})
     +'<div class="say">'+(st===0?'Spring eerst naar een heel uur. Dan de hele uren. Dan de minuten die over zijn.':st<n?'Sprong '+st+': '+D.A[st-1]+'.':'Samen: '+D.A.join(' + ')+' = <b>'+fmtDur(D.tot)+'</b>.')+'</div>'
     +'<div class="row" style="justify-content:center"><button class="btn" id="db" type="button">'+(st<n?'Volgende sprong':'Nieuwe film')+'</button></div>';
    $('#db',box).onclick=()=>{sfx('tap');if(st<n)st++;else{st=0;i=(i+1)%DUUR.length}paint()}};
  paint()}
/* 8. tijd omrekenen: het tijdtrapje */
const TT=[['week',7,'dagen'],['dag',24,'uur'],['uur',60,'minuten'],['minuut',60,'seconden']];
function wOmreken(box){let i=1,n=2;
  const paint=()=>{const [a,f,b]=TT[i];
    box.innerHTML=chipsH(TT.map((x,j)=>j),i,'data-i',j=>'1 '+TT[j][0]+' = '+TT[j][1]+' '+TT[j][2])+'<p class="mini">Hoeveel?</p>'+chipsH([1,2,3,5],n,'data-n',x=>String(x))
     +'<div class="bigv" style="font-size:1.6rem">'+n+' '+(n===1?a:{week:'weken',dag:'dagen',uur:'uur',minuut:'minuten'}[a])+' = <span class="t">'+n*f+' '+b+'</span></div><div class="say center">1 '+a+' is '+f+' '+b+'. Dus '+n+' × '+f+' = <b>'+n*f+'</b>.</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()});$$('[data-n]',box).forEach(x=>x.onclick=()=>{sfx('tap');n=+x.dataset.n;paint()})};
  paint()}
/* 9. een busschema lezen */
const BUS=[[7,12],[7,42],[8,12],[8,42],[9,12]];
function wSchema(box){let k=17;
  const paint=()=>{const now=8*60+k,ix=BUS.findIndex(b=>b[0]*60+b[1]>=now),nx=BUS[ix],w=nx?nx[0]*60+nx[1]-now:null;
    $('#bt',box).innerHTML=tbl(['Bus','Vertrek','Aankomst school'],BUS.map((b,j)=>['bus '+(j+1),dg(b[0],b[1]),dg(b[0]+Math.floor((b[1]+18)/60),(b[1]+18)%60)]),{hl:ix>=0?[ix,1]:null});
    $('#bv',box).textContent='Jij bent er om '+dg(8,k);$('#bw',box).innerHTML=nx?'De volgende bus gaat om <b>'+dg(nx[0],nx[1])+'</b>. Je wacht <b>'+w+' minuten</b>. De rit duurt 18 minuten.':'Er gaat geen bus meer.'};
  box.innerHTML='<p class="center" style="margin:4px 0"><b>Bus 12 naar school</b></p><div id="bt"></div><div class="bigv" id="bv" style="font-size:1.5rem"></div><div class="say" id="bw"></div><p class="mini">Schuif: hoe laat ben je bij de halte?</p><input class="slider" id="bs" type="range" min="0" max="59" step="1" value="'+k+'" aria-label="Hoe laat ben je bij de halte?">';
  $('#bs',box).oninput=e=>{k=+e.target.value;paint()};paint()}
const WID={klok:wKlok,woorden:wWoorden,klok24:wKlok24,dagdeel:wDagdeel,uur:wUur,loop:wLoop,duur:wDuur,omreken:wOmreken,schema:wSchema};
