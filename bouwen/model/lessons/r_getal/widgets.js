/* ---------- getallen en getalgevoel: tekeningen en knoppen (uit de oude les, nu in het vaste model) ---------- */
const UN=['nul','een','twee','drie','vier','vijf','zes','zeven','acht','negen','tien','elf','twaalf','dertien','veertien','vijftien','zestien','zeventien','achttien','negentien'];
const TN=['','','twintig','dertig','veertig','vijftig','zestig','zeventig','tachtig','negentig'];
function below100(n){if(n<20)return UN[n];const u=n%10,t=Math.floor(n/10);return u===0?TN[t]:UN[u]+(u===2||u===3?'ën':'en')+TN[t]}
function nlWord(n){if(n===1000)return 'duizend';if(n<100)return below100(n);const h=Math.floor(n/100),r=n%100,hw=(h===1?'':UN[h])+'honderd';return r===0?hw:hw+below100(r)}
const kw=t=>'<b class="kwd">'+t+'</b>',big=n=>'<b class="bign">'+n+'</b>';
/* blokjes: H = vlak van 100, T = staaf van 10, E = blokje */
function blocksSvg(h,t,e){let x=4,p='';const fl=44,Y=4;
  for(let i=0;i<h;i++){p+='<rect x="'+x+'" y="'+Y+'" width="'+fl+'" height="'+fl+'" fill="#cfe0fb" stroke="#2a6fdb" stroke-width="2"/>';for(let k=1;k<10;k++)p+='<path d="M'+(x+k*fl/10)+' '+Y+'v'+fl+'M'+x+' '+(Y+k*fl/10)+'h'+fl+'" stroke="#2a6fdb" stroke-width=".5" opacity=".6"/>';x+=fl+6}
  if(h)x+=22;
  for(let i=0;i<t;i++){p+='<rect x="'+x+'" y="'+Y+'" width="10" height="'+fl+'" fill="#c9efdc" stroke="#1a9a62" stroke-width="2"/>';for(let k=1;k<10;k++)p+='<path d="M'+x+' '+(Y+k*fl/10)+'h10" stroke="#1a9a62" stroke-width=".6"/>';x+=15}
  if(t)x+=22;
  for(let i=0;i<e;i++){const c=i%3,r=Math.floor(i/3);p+='<rect x="'+(x+c*14)+'" y="'+(Y+r*14)+'" width="10" height="10" fill="#fde1b4" stroke="#e8870a" stroke-width="2"/>'}
  if(e)x+=3*14;const W=Math.max(x+4,20);
  return '<svg class="fig" viewBox="0 0 '+W+' '+(fl+8)+'" style="max-width:'+Math.round(W*1.5)+'px" role="img" aria-label="'+h+' honderdtallen, '+t+' tientallen en '+e+' eenheden">'+p+'</svg>'}
/* getallenlijn (oud model): labels, pijl met vraagteken, tikken */
const NLG={W:600,H:112,x0:30,x1:570,y:66};
const nlX=(min,max,v)=>NLG.x0+(v-min)/(max-min)*(NLG.x1-NLG.x0);
function numberLine(o){const {min,max,minor,labels,arrow,marker}=o;let s='<line x1="'+NLG.x0+'" y1="'+NLG.y+'" x2="'+NLG.x1+'" y2="'+NLG.y+'" stroke="#3a2412" stroke-width="4" stroke-linecap="round"/>';
  for(let v=min;v<=max+1e-9;v+=minor){const bg=labels.includes(v),x=nlX(min,max,v);s+='<line x1="'+x+'" y1="'+(NLG.y-(bg?15:8))+'" x2="'+x+'" y2="'+(NLG.y+(bg?15:8))+'" stroke="#3a2412" stroke-width="'+(bg?4:2)+'"/>'}
  labels.forEach(v=>{s+='<text x="'+nlX(min,max,v)+'" y="'+(NLG.y+42)+'" text-anchor="middle" font-size="24" font-weight="700" fill="#3a2412">'+v+'</text>'});
  if(arrow!=null){const x=nlX(min,max,arrow);s+='<path d="M'+x+' '+(NLG.y-6)+' l-11 -22 h22 z" fill="#d9620b"/><text x="'+x+'" y="'+(NLG.y-36)+'" text-anchor="middle" font-size="28" font-weight="700" fill="#d9620b">'+(o.al!=null?o.al:'?')+'</text>'}
  s+='<circle class="mk" cx="'+(marker!=null?nlX(min,max,marker):-50)+'" cy="'+NLG.y+'" r="11" fill="#2a6fdb" stroke="#fff" stroke-width="3"/>';
  if(o.tap)s+='<rect class="hit" x="0" y="0" width="'+NLG.W+'" height="'+NLG.H+'" fill="transparent" style="cursor:pointer"/>';
  return '<svg class="fig nlg" viewBox="0 0 '+NLG.W+' '+NLG.H+'" role="img" aria-label="Een getallenlijn van '+min+' tot '+max+'">'+s+'</svg>'}
function tapLine(box,line,snap,onPick){box.innerHTML=numberLine(Object.assign({},line,{tap:true}));const svg=$('svg',box),mk=$('.mk',svg);let val=null;
  const setVal=v=>{val=v;mk.setAttribute('cx',nlX(line.min,line.max,v))};
  $('.hit',svg).addEventListener('click',e=>{const r=svg.getBoundingClientRect(),vx=(e.clientX-r.left)/r.width*NLG.W;let v=line.min+(vx-NLG.x0)/(NLG.x1-NLG.x0)*(line.max-line.min);
    v=Math.round(v/snap)*snap;v=Math.max(line.min,Math.min(line.max,v));setVal(v);sfx('tap');onPick&&onPick(v)});
  return {get:()=>val,set:setVal}}
/* getal bouwen met blokjes */
function buildWidget(box,cols,onChange){const V={H:0,T:0,E:0},names={H:'honderdtallen',T:'tientallen',E:'eenheden'},col={H:'#2a6fdb',T:'#1a9a62',E:'#e8870a'};
  box.innerHTML='<div class="build" style="grid-template-columns:repeat('+cols.length+',minmax(0,1fr))">'+cols.map(c=>'<div class="bcol"><span class="lab" style="color:'+col[c]+'">'+c+'</span><small>'+names[c]+'</small><span class="n" data-n="'+c+'">0</span><div class="pm"><button type="button" data-c="'+c+'" data-d="-1" aria-label="Eén minder">−</button><button type="button" data-c="'+c+'" data-d="1" aria-label="Eén meer">+</button></div></div>').join('')
    +'</div><div class="bv"></div><p class="center" style="margin:4px 0">Dit getal heb je gemaakt: <b class="bign bt">0</b></p>';
  const total=()=>V.H*100+V.T*10+V.E;
  const paint=()=>{cols.forEach(c=>{$('[data-n="'+c+'"]',box).textContent=V[c]});$('.bv',box).innerHTML=blocksSvg(V.H,V.T,V.E);$('.bt',box).textContent=total();onChange&&onChange(total())};
  $$('[data-c]',box).forEach(b=>b.onclick=()=>{const c=b.dataset.c;V[c]=Math.max(0,Math.min(9,V[c]+ +b.dataset.d));sfx('tap');paint()});paint();
  return {get:total,set(n){V.H=Math.floor(n/100);V.T=Math.floor(n/10)%10;V.E=n%10;paint()},lock(){$$('[data-c]',box).forEach(b=>b.disabled=true)}}}
/* ---------- knoppen bij de uitleg ---------- */
function wCijfers(box){box.innerHTML='<p class="center" style="letter-spacing:.12em;font:800 1.4rem Lexend,sans-serif;margin:4px 0">0 1 2 3 4 5 6 7 8 9</p><div class="numq"><span class="nu">Typ een getal:</span><input id="pg" class="numin" type="text" inputmode="numeric" value="43" aria-label="Getal" maxlength="3"></div><div class="bigv" id="pgw" style="font-size:1.5rem"></div><div id="pgv"></div>';
  const i=$('#pg',box),up=()=>{const n=Math.min(999,parseInt(i.value.replace(/\D/g,''),10)||0);$('#pgw',box).textContent=nlWord(n);$('#pgv',box).innerHTML=blocksSvg(Math.floor(n/100),Math.floor(n/10)%10,n%10)};i.oninput=up;up()}
function wBlokken(box){box.innerHTML='<div id="bw"></div>';buildWidget($('#bw',box),['H','T','E'])}
function wTapLijn(box){box.innerHTML='<div id="tw"></div><div class="bigv" id="twt" style="font-size:1.4rem">Tik op de lijn</div>';tapLine($('#tw',box),{min:0,max:100,minor:5,labels:[0,50,100]},5,v=>{$('#twt',box).textContent=v+' = '+nlWord(v)})}
function wGevoel(box){const P=[[58,85],[37,73],[246,264],[91,19]];let i=0;
  const paint=()=>{const [a,b]=P[i],A=n=>blocksSvg(Math.floor(n/100),Math.floor(n/10)%10,n%10);box.innerHTML=chipsH(P.map((x,j)=>j),i,'data-i',j=>P[j][0]+' en '+P[j][1])
     +'<div class="duo"><div>'+A(a)+'<b>'+a+'</b></div><div>'+A(b)+'<b>'+b+'</b></div></div><div class="bigv">'+a+' '+(a<b?'&lt;':'&gt;')+' '+b+'</div>'
     +'<div class="say center">Kijk eerst naar het cijfer helemaal links. '+(Math.max(a,b))+' is groter.<br>De punt van het teken wijst naar het kleinste getal.</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()})};
  paint()}
const WID={cijfers:wCijfers,blokken:wBlokken,taplijn:wTapLijn,gevoel:wGevoel};
