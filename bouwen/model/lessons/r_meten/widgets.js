/* ---------- knoppen om mee te spelen: meten ---------- */
const TU=['km','hm','dam','m','dm','cm','mm'];
const ng=v=>{v=r6(v);return Math.abs(v)>=10000&&Number.isInteger(v)?String(v).replace(/\B(?=(\d{3})+(?!\d))/g,'.'):nf(v)};
/* 1. het metertrapje */
const TEX=[[3,3],[2.5,3],[45,5],[1.2,0],[750,6],[8,4]];
function wTrap(box){let e=0,to=5;
  const paint=()=>{const [v,f]=TEX[e],d=to-f,r=r6(v*Math.pow(10,d));
    box.innerHTML='<p class="mini">Begin met</p>'+chipsH(TEX.map((x,j)=>j),e,'data-e',j=>nf(TEX[j][0])+' '+TU[TEX[j][1]])
     +'<div class="trap">'+TU.map((u,j)=>'<button type="button" data-t="'+j+'" class="'+(j===f?'sel':j===to?'to':'')+'" style="height:'+(36+(6-j)*13)+'px">'+u+'</button>').join('')+'</div>'
     +'<div class="bigv" style="font-size:1.6rem">'+nf(v)+' '+TU[f]+' = <span class="t">'+ng(r)+' '+TU[to]+'</span></div>'
     +'<div class="say">'+(d===0?'Dat is dezelfde maat. Tik op een andere trede.':d>0?'<b>'+d+(d===1?' trede':' treden')+' omlaag</b>: '+Array(d).fill('× 10').join(' ')+' = <b>× '+ng(Math.pow(10,d))+'</b>.':'<b>'+(-d)+(d===-1?' trede':' treden')+' omhoog</b>: '+Array(-d).fill(': 10').join(' ')+' = <b>: '+ng(Math.pow(10,-d))+'</b>.')+'</div>';
    $$('[data-e]',box).forEach(x=>x.onclick=()=>{sfx('tap');e=+x.dataset.e;paint()});$$('[data-t]',box).forEach(x=>x.onclick=()=>{sfx('tap');to=+x.dataset.t;paint()})};
  paint()}
/* 2. hoe lang is dat ongeveer? */
const MAAT=[['1 mm','de dikte van een bankpas',1],['1 cm','de breedte van je pink',10],['1 dm','de breedte van je hand',100],['1 m','een grote stap',0],['1 km','12 minuten lopen',0]];
function rulerSvg(hl){const x0=14,W=312,pm=W/100;let s='<rect x="'+x0+'" y="20" width="'+W+'" height="46" rx="4" fill="#fff3bf" stroke="#3a2412" stroke-width="2"/>';
  if(hl)s+='<rect x="'+x0+'" y="20" width="'+Math.max(2.5,hl*pm).toFixed(1)+'" height="46" fill="#ffb866" opacity=".9"/>';
  for(let i=0;i<=100;i++){const x=(x0+i*pm).toFixed(1),h=i%10===0?18:i%5===0?12:7;s+='<line x1="'+x+'" y1="20" x2="'+x+'" y2="'+(20+h)+'" stroke="#3a2412" stroke-width="'+(i%10===0?1.6:.8)+'"/>';if(i%10===0)s+='<text x="'+x+'" y="58" class="stl">'+i/10+'</text>'}
  return '<svg class="fig strip" viewBox="0 0 340 72" role="img" aria-label="Liniaal van 10 centimeter">'+s+'<text x="'+(x0+W)+'" y="14" class="cl e">cm</text></svg>'}
function wMaatjes(box){let i=1;
  const paint=()=>{const A=MAAT[i];box.innerHTML=chipsH(MAAT.map((x,j)=>j),i,'data-i',j=>MAAT[j][0])+(A[2]?rulerSvg(A[2]):'')+'<div class="bigv">'+A[0]+'</div><div class="say center">'+A[0]+' is ongeveer <b>'+A[1]+'</b>.'+(i===2?'<br>1 dm = 10 cm: de hele liniaal.':i===3?'<br>1 m = 10 dm = 100 cm.':i===4?'<br>1 km = 1000 m.':'')+'</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()})};
  paint()}
/* 3. de weegschaal: gram en kilo */
const WARE=[['pak suiker',1000,'#f8f9fa'],['pak boter',250,'#ffe066'],['pak rijst',500,'#e9d8a6'],['zak aardappels',2500,'#c8a27a']];
function weegSvg(L,g){let s='<rect x="40" y="100" width="260" height="12" rx="4" fill="#adb5bd" stroke="#3a2412" stroke-width="2"/><rect x="70" y="112" width="200" height="44" rx="8" fill="#dee2e6" stroke="#3a2412" stroke-width="2"/><rect x="115" y="121" width="110" height="26" rx="4" fill="#1e2a1e"/><text x="170" y="140" class="stv" style="fill:#9fef9f;font-size:16px">'+g+' g</text>';
  let x=44;L.forEach(j=>{const w=Math.min(64,34+WARE[j][1]/100);if(x+w>298)return;s+='<rect x="'+x+'" y="62" width="'+w+'" height="38" rx="4" fill="'+WARE[j][2]+'" stroke="#3a2412" stroke-width="1.5"/><text x="'+(x+w/2)+'" y="86" class="stl">'+(WARE[j][1]>=1000?nf(WARE[j][1]/1000)+' kg':WARE[j][1]+' g')+'</text>';x+=w+3});
  return '<svg class="fig" viewBox="0 0 340 162" style="max-width:380px" role="img" aria-label="Weegschaal met '+g+' gram">'+s+'</svg>'}
function wWeeg(box){let L=[1,2];
  const paint=()=>{const g=L.reduce((a,b)=>a+WARE[b][1],0);
    box.innerHTML='<div class="chips">'+WARE.map((w,j)=>'<button type="button" class="c2" data-w="'+j+'">+ '+w[0]+'</button>').join('')+'</div>'+weegSvg(L,g)
     +'<div class="bigv" style="font-size:1.7rem">'+g+' g = <span class="t">'+nf(g/1000)+' kg</span></div><div class="say center">1 kg = 1000 g. Van gram naar kilo: deel door 1000.</div>'
     +'<div class="row" style="justify-content:center"><button class="btn alt small" id="wl" type="button">Leeg</button></div>';
    $$('[data-w]',box).forEach(x=>x.onclick=()=>{if(L.length>=5){sfx('no');return}sfx('tap');L.push(+x.dataset.w);paint()});$('#wl',box).onclick=()=>{sfx('tap');L=[];paint()}};
  paint()}
/* 4. de maatbeker: liter, dl, cl en ml */
function bekerSvg(ml){const H=150,y0=20,yb=y0+H,Y=v=>yb-v/2000*H;let s='<path d="M90 '+y0+' L90 '+yb+' Q90 '+(yb+8)+' 98 '+(yb+8)+' L182 '+(yb+8)+' Q190 '+(yb+8)+' 190 '+yb+' L190 '+y0+'" fill="#fff" stroke="#3a2412" stroke-width="3"/>';
  if(ml>0)s+='<rect x="92" y="'+Y(ml).toFixed(1)+'" width="96" height="'+(yb-Y(ml)+6).toFixed(1)+'" fill="#74c0fc" opacity=".85"/>';
  for(let v=250;v<=2000;v+=250){const y=Y(v).toFixed(1),big=v%500===0;s+='<line x1="190" y1="'+y+'" x2="'+(big?170:180)+'" y2="'+y+'" stroke="#3a2412" stroke-width="2"/>'+(big?'<text x="196" y="'+(+y+4)+'" class="cl">'+nf(v/1000)+' l</text>':'')+'<text x="84" y="'+(+y+4)+'" class="cl e">'+v+'</text>'}
  return '<svg class="fig" viewBox="0 0 250 186" style="max-width:280px" role="img" aria-label="Maatbeker met '+ml+' milliliter">'+s+'<text x="84" y="14" class="cl e">ml</text></svg>'}
function wBeker(box){let ml=250;
  const paint=()=>{box.innerHTML=bekerSvg(ml)+'<div class="bigv" style="font-size:1.6rem">'+ml+' ml = <span class="t">'+nf(ml/1000)+' liter</span></div><div class="say center">1 liter = 10 dl = 100 cl = 1000 ml.'+(ml?'<br>'+ml+' ml = '+nf(ml/100)+' dl = '+nf(ml/10)+' cl.':'')+'</div>'
     +'<div class="chips"><button type="button" class="c2" data-a="100">+ 1 dl</button><button type="button" class="c2" data-a="250">+ 1 glas (250 ml)</button><button type="button" class="c2" data-a="330">+ 1 blikje (33 cl)</button><button type="button" class="c2" id="bl">Leeg</button></div>';
    $$('[data-a]',box).forEach(x=>x.onclick=()=>{const a=+x.dataset.a;if(ml+a>2000){sfx('no');return}sfx('tap');ml+=a;paint()});$('#bl',box).onclick=()=>{sfx('tap');ml=0;paint()}};
  paint()}
/* ---------- figuur met zijden (V = hoekpunten, met de klok mee) ---------- */
function polySvg(V,o){o=o||{};const xs=V.map(p=>p[0]),ys=V.map(p=>p[1]),wB=Math.max(...xs),hB=Math.max(...ys),c=o.cell||Math.min(30,Math.floor(240/Math.max(wB,hB))),x0=48,y0=30,W=x0+wB*c+48,H=y0+hB*c+30,P=p=>[x0+p[0]*c,y0+p[1]*c],n=V.length;let s='';
  if(o.grid){for(let i=0;i<=wB;i++)s+='<line x1="'+(x0+i*c)+'" y1="'+y0+'" x2="'+(x0+i*c)+'" y2="'+(y0+hB*c)+'" stroke="#e2cdb5" stroke-width="1"/>';for(let j=0;j<=hB;j++)s+='<line x1="'+x0+'" y1="'+(y0+j*c)+'" x2="'+(x0+wB*c)+'" y2="'+(y0+j*c)+'" stroke="#e2cdb5" stroke-width="1"/>'}
  s+='<polygon points="'+V.map(p=>P(p).join(',')).join(' ')+'" fill="'+(o.fill?'#ffd8a8':'#fff7ec')+'" fill-opacity="'+(o.grid?.6:1)+'" stroke="#3a2412" stroke-width="3" stroke-linejoin="round"/>';
  for(let i=0;i<n;i++){const A=V[i],B=V[(i+1)%n],a=P(A),b=P(B),len=Math.abs(B[0]-A[0])+Math.abs(B[1]-A[1]),dx=Math.sign(b[0]-a[0]),dy=Math.sign(b[1]-a[1]),nx=dy,ny=-dx,mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
    if(o.hl!=null&&i<o.hl)s+='<line x1="'+a[0]+'" y1="'+a[1]+'" x2="'+b[0]+'" y2="'+b[1]+'" stroke="#2a6fdb" stroke-width="6" stroke-linecap="round"/>';
    const lab=o.lab===false?'':(o.labs?o.labs[i]:nf(len*(o.k||1))+' '+(o.unit||'m'));
    if(lab)s+=nx===0?'<text x="'+mx+'" y="'+(my+(ny<0?-9:20))+'" class="ct">'+lab+'</text>':'<text x="'+(mx+(nx>0?8:-8))+'" y="'+(my+5)+'" class="ct" style="text-anchor:'+(nx>0?'start':'end')+'">'+lab+'</text>'}
  if(o.hl!=null&&o.hl<n){const p=P(V[o.hl]);s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="8" fill="#d9620b" stroke="#fff" stroke-width="2"/>'}
  return '<svg class="fig poly" viewBox="0 0 '+W+' '+H+'" style="max-width:'+Math.min(360,W+20)+'px" role="img" aria-label="'+(o.aria||'Figuur')+'">'+s+'</svg>'}
const zijden=V=>V.map((p,j)=>{const q=V[(j+1)%V.length];return Math.abs(q[0]-p[0])+Math.abs(q[1]-p[1])});
/* 5. omtrek: loop om de figuur */
const VORM=[{n:'rechthoek',V:[[0,0],[6,0],[6,4],[0,4]]},{n:'vierkant',V:[[0,0],[5,0],[5,5],[0,5]]},{n:'L-vorm',V:[[0,0],[4,0],[4,2],[7,2],[7,5],[0,5]]}];
function wRond(box){let i=0,k=0;
  const paint=()=>{const F=VORM[i],V=F.V,n=V.length,L=zijden(V),sum=L.slice(0,k).reduce((a,b)=>a+b,0);
    box.innerHTML=chipsH(VORM.map((x,j)=>j),i,'data-i',j=>VORM[j].n)+polySvg(V,{hl:k,unit:'m',aria:'Een '+F.n})
     +'<div class="say">'+(k===0?'Loop om de '+F.n+' heen. Begin bij de stip. Tik op de knop.':k<n?'Zijde '+k+': '+L[k-1]+' m. Tot nu toe: '+L.slice(0,k).join(' + ')+' = <b>'+sum+' m</b>.':'Rond! '+L.join(' + ')+' = <b>'+sum+' m</b>.<br>De omtrek is '+sum+' m.')+'</div>'
     +'<div class="row" style="justify-content:center"><button class="btn" id="rb" type="button">'+(k<n?'Volgende zijde':'Opnieuw')+'</button></div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;k=0;paint()});$('#rb',box).onclick=()=>{sfx('tap');k=k<n?k+1:0;paint()}};
  paint()}
/* 6. oppervlakte: hokjes tellen */
function wOpp(box){let w=5,h=3;
  const paint=()=>{$('#of',box).innerHTML=rgrid(w,h,{fill:true,unit:'m',aria:'Rechthoek van '+w+' bij '+h+' meter'});$('#ov',box).innerHTML=w+' × '+h+' = <span class="t">'+w*h+' m²</span>';
    $('#ot',box).innerHTML='Elk hokje is 1 m bij 1 m. Dat is <b>1 m²</b>: een vierkante meter.<br>'+h+(h===1?' rij':' rijen')+' van '+w+' hokjes: '+w+' × '+h+' = '+w*h+' hokjes.';$('#ow',box).value=w;$('#oh',box).value=h};
  box.innerHTML='<div id="of"></div><div class="bigv" id="ov" style="font-size:1.6rem"></div><div class="say" id="ot"></div><p class="mini">Lengte</p><input class="slider" id="ow" type="range" min="1" max="9" value="5" aria-label="Lengte"><p class="mini">Breedte</p><input class="slider" id="oh" type="range" min="1" max="6" value="3" aria-label="Breedte">';
  $('#ow',box).oninput=e=>{w=+e.target.value;paint()};$('#oh',box).oninput=e=>{h=+e.target.value;paint()};paint()}
/* 7. omtrek of oppervlakte? */
const KLUS=[['een hek om de tuin','om'],['gras zaaien in de tuin','op'],['een plint langs de muren','om'],['laminaat op de vloer','op'],['een lijst om een foto','om'],['verf op een muur','op']];
function wKlus(box){let i=0;
  const paint=()=>{const [t,k]=KLUS[i];box.innerHTML=chipsH(KLUS.map((x,j)=>j),i,'data-i',j=>KLUS[j][0])+rgrid(5,3,k==='om'?{lab:false,edge:'#2a6fdb'}:{lab:false,fill:true})
     +'<div class="say center"><b>'+t[0].toUpperCase()+t.slice(1)+'</b>: '+(k==='om'?'dat gaat om de rand. Je rekent de <b>omtrek</b> uit, in meter (m).':'dat bedekt het hele vlak. Je rekent de <b>oppervlakte</b> uit, in vierkante meter (m²).')+'</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()})};
  paint()}
const WID={trap:wTrap,maatjes:wMaatjes,weeg:wWeeg,beker:wBeker,rond:wRond,opp:wOpp,klus:wKlus};
