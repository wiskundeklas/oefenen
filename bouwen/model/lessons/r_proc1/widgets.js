/* ---------- knoppen om mee te spelen: handige procenten ---------- */
/* 1. batterij: alles samen is 100% */
function battSvg(k){const W=200,c=k<=20?'#e03131':'#2f9e44';let s='<rect x="10" y="10" width="'+W+'" height="70" rx="12" fill="#fff" stroke="#3a2412" stroke-width="4"/><rect x="'+(W+10)+'" y="32" width="12" height="26" rx="4" fill="#3a2412"/>';
  if(k>0)s+='<rect x="16" y="16" width="'+((W-12)*k/100).toFixed(1)+'" height="58" rx="7" fill="'+c+'"/>';
  s+='<text x="'+(10+W/2)+'" y="54" class="stv" style="font-size:22px;paint-order:stroke;stroke:#fff;stroke-width:5px">'+k+'%</text>';
  return '<svg class="fig" viewBox="0 0 232 90" style="max-width:260px" role="img" aria-label="Batterij voor '+k+' procent vol">'+s+'</svg>'}
function wBatt(box){let k=65;
  const paint=()=>{$('#bf',box).innerHTML=battSvg(k);$('#bt',box).innerHTML='Opgeladen: <b>'+k+'%</b>. Nog leeg: <b>'+(100-k)+'%</b>.<br>'+k+'% + '+(100-k)+'% = 100%';$('#bs',box).value=k};
  box.innerHTML='<div id="bf"></div><div class="say center" id="bt"></div><input class="slider" id="bs" type="range" min="0" max="100" step="5" value="65" aria-label="Batterij">';
  $('#bs',box).oninput=e=>{k=+e.target.value;paint()};paint()}
/* 2. de helft, een kwart, driekwart */
const STEUN={100:['alles',''],50:['de helft',frH(1,2)],25:['een kwart',frH(1,4)],75:['driekwart',frH(3,4)]};
function wSteun(box){let p=50;
  const paint=()=>{box.innerHTML=chipsH([100,50,25,75],p,'data-p',x=>x+'%')+pctBar(p,{marks:[0,25,50,75,100]})+'<div class="say center"><b>'+p+'%</b> is <b>'+STEUN[p][0]+'</b>'+(STEUN[p][1]?' = '+STEUN[p][1]:'')+'</div>';
    $$('[data-p]',box).forEach(x=>x.onclick=()=>{sfx('tap');p=+x.dataset.p;paint()})};
  paint()}
/* 3. strook in 4 delen van 25% */
function qSvg(a,k){const W=300,x0=20,pw=W/4;let s='';
  for(let j=0;j<4;j++)s+='<rect x="'+(x0+j*pw)+'" y="10" width="'+pw+'" height="46" fill="'+(j<k?'#ffb866':'#fff')+'" stroke="#3a2412" stroke-width="2"/><text x="'+(x0+j*pw+pw/2)+'" y="39" class="ct">'+e0(a/4)+'</text>';
  [0,25,50,75,100].forEach((m,j)=>{const x=x0+j*pw;s+='<line x1="'+x+'" y1="56" x2="'+x+'" y2="64" stroke="#3a2412" stroke-width="2"/><text x="'+x+'" y="80" class="stl">'+m+'%</text>'});
  return '<svg class="fig strip" viewBox="0 0 340 86" role="img" aria-label="Strook in 4 delen van 25 procent, '+k+' gekleurd">'+s+'</svg>'}
function wKwart(box){let a=80,p=75;
  const paint=()=>{const q=a/4,v=a*p/100;
    const L=p===50?'50% is de helft. Deel door 2: '+e0(a)+' : 2 = <b>'+e0(v)+'</b>.':p===25?'25% is een kwart. Deel door 4: '+e0(a)+' : 4 = <b>'+e0(v)+'</b>.':'75% is driekwart. Eerst 25%: '+e0(a)+' : 4 = '+e0(q)+'.<br>Dan keer 3: 3 × '+e0(q)+' = <b>'+e0(v)+'</b>.';
    box.innerHTML='<p class="mini">Bedrag (100%)</p>'+chipsH([40,80,120,200,60],a,'data-a',x=>'€ '+x)+'<p class="mini">Procent</p>'+chipsH([50,25,75],p,'data-p',x=>x+'%')+qSvg(a,p/25)+'<div class="say">'+L+'</div>';
    $$('[data-a]',box).forEach(x=>x.onclick=()=>{sfx('tap');a=+x.dataset.a;paint()});$$('[data-p]',box).forEach(x=>x.onclick=()=>{sfx('tap');p=+x.dataset.p;paint()})};
  paint()}
/* 4. 100% → 10% → 1% */
function wTien(box){let a=250;
  const paint=()=>{const t=r6(a/10),o=r6(a/100);
    box.innerHTML='<p class="mini">Kies 100%</p>'+chipsH([250,80,1200,45,3500],a,'data-a',x=>String(x))+vt([['100%',nt(a)],['10%',nf(t)],['1%',nf(o)]],[null,': 10',': 10'],['',''],[1,2])
     +'<div class="say">10% is een tiende: <b>deel door 10</b>. '+nt(a)+' : 10 = '+nf(t)+'.<br>1% is een honderdste: <b>deel door 100</b>. '+nt(a)+' : 100 = '+nf(o)+'.</div>';
    $$('[data-a]',box).forEach(x=>x.onclick=()=>{sfx('tap');a=+x.dataset.a;paint()})};
  paint()}
/* 5. welke som hoort bij welk procent? */
const SOM={50:['de helft','deel door 2',a=>a/2,a=>nt(a)+' : 2'],25:['een kwart','deel door 4',a=>a/4,a=>nt(a)+' : 4'],75:['driekwart','deel door 4, dan keer 3',a=>a*3/4,a=>nt(a)+' : 4 = '+nf(a/4)+'. '+nf(a/4)+' × 3'],10:['een tiende','deel door 10',a=>a/10,a=>nt(a)+' : 10'],1:['een honderdste','deel door 100',a=>a/100,a=>nt(a)+' : 100']};
function wSom(box){let p=25,a=200;
  const paint=()=>{const S=SOM[p],v=r6(S[2](a));
    box.innerHTML='<p class="mini">Procent</p>'+chipsH([50,25,75,10,1],p,'data-p',x=>x+'%')+'<p class="mini">100% is</p>'+chipsH([200,80,600,40],a,'data-a',x=>String(x))
     +'<p class="center" style="font-size:1.3rem;font-weight:700;margin:8px 0">'+p+'% → <span style="color:var(--blue)">'+S[1]+'</span></p>'
     +'<div class="say">'+p+'% is '+S[0]+'. '+S[3](a)+' = <b>'+nf(v)+'</b>.</div>';
    $$('[data-p]',box).forEach(x=>x.onclick=()=>{sfx('tap');p=+x.dataset.p;paint()});$$('[data-a]',box).forEach(x=>x.onclick=()=>{sfx('tap');a=+x.dataset.a;paint()})};
  paint()}
/* 6. schatten met ronde getallen */
const SCH=[19.95,79,49.99,198,9.95,39.5];
function wSchat(box){let i=1,p=25;
  const paint=()=>{const a=SCH[i],r=Math.round(a/10)*10,v=r*p/100;
    box.innerHTML='<p class="mini">Prijs</p>'+chipsH(SCH.map((x,j)=>j),i,'data-i',j=>e0(SCH[j]))+'<p class="mini">Procent</p>'+chipsH([10,25,50],p,'data-p',x=>x+'%')
     +'<div class="say">1. Maak de prijs rond: '+e0(a)+' is ongeveer <b>'+e0(r)+'</b>.<br>2. '+p+'% van '+e0(r)+' = '+e0(v)+'.<br>3. Dus '+p+'% van '+e0(a)+' is <b>ongeveer '+e0(v)+'</b>.</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()});$$('[data-p]',box).forEach(x=>x.onclick=()=>{sfx('tap');p=+x.dataset.p;paint()})};
  paint()}
const WID={veldp:wVeldP,batt:wBatt,steun:wSteun,kwart:wKwart,tien:wTien,komma:wKomma,som:wSom,schat:wSchat};
