/* ---------- knoppen om mee te spelen ---------- */
/* tik of Enter op een stukje van een tekening */
function tapG(el,fn){el.onclick=fn;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}}}
const OKN=x=>'<div class="fb ok">'+x+'</div>',NON=x=>'<div class="fb tip">'+x+'</div>';
/* 1. de kijkhoek groter en kleiner maken */
function wHoek(box){let a=120;
  const paint=()=>{$('#hf',box).innerHTML=FIGC(plan({bells:[{a,r:4,alab:true}],aria:'Een deurbel met een kijkhoek van '+a+' graden'}));
    $('#hv',box).innerHTML='De kijkhoek is <span class="kw">'+a+'°</span>';
    $('#hx',box).textContent=a>=160?'Heel breed: de deurbel ziet bijna tot aan de muur.':a<=70?'Smal: de deurbel ziet alleen recht voor de deur.':'Hoe groter de kijkhoek, hoe breder de deurbel kijkt.';
    $('#hs',box).value=a;$$('[data-g]',box).forEach(x=>x.classList.toggle('sel',+x.dataset.g===a))};
  box.innerHTML='<div id="hf"></div><div class="verd" id="hv"></div><p class="note center" id="hx" style="margin:0"></p><input class="slider" id="hs" type="range" min="40" max="180" step="5" value="'+a+'" aria-label="Maak de kijkhoek groter of kleiner">'+chipsH([60,90,120,150],-1,'data-g',x=>x+'°');
  $('#hs',box).oninput=e=>{a=+e.target.value;paint()};$$('[data-g]',box).forEach(x=>x.onclick=()=>{sfx('tap');a=+x.dataset.g;paint()});paint()}
/* 2. hoe ver kijkt de deurbel? */
function wVer(box){let r=2.5;const P={x:0,y:4,n:'P',col:C.OR};
  const paint=()=>{const b={a:120,r,rlab:true},ok=ziet(b,P);
    $('#vf',box).innerHTML=FIGC(plan({bells:[b],ppl:[Object.assign({mark:ok?'ok':'no'},P)],aria:'Een deurbel die '+fm(r)+' meter ver kijkt. Bezorger P staat 4 meter voor de deur.'}));
    $('#vv',box).innerHTML='De deurbel kijkt <span class="kw">'+fm(r)+' m</span> ver.';
    $('#vx',box).innerHTML='Bezorger <b>P</b> staat 4 m voor de deur.<br>'+(r===4?'✔ <b>Net wel!</b> De boog komt precies tot P. 4 m is de grootste afstand.':ok?'✔ De deurbel ziet P.':'✘ De deurbel ziet P niet. P staat te ver weg.');
    $('#vs',box).value=r};
  box.innerHTML='<div id="vf"></div><div class="verd" id="vv"></div><div class="say" id="vx"></div><input class="slider" id="vs" type="range" min="1" max="6" step="0.5" value="'+r+'" aria-label="Hoe ver kijkt de deurbel?">';
  $('#vs',box).oninput=e=>{r=+e.target.value;paint()};paint()}
/* 3. ziet de deurbel deze persoon? eerst raden, dan kijken */
function wWie(box){let b,ppl,sel=-1,res={},goed=0;
  const nieuw=()=>{for(let k=0;k<50;k++){b={a:pick([100,110,120,130]),r:pick([3,3.5,4])};ppl=[];shuffle(['ok','ok','ver','kant']).forEach(t=>{const p=persOf(b,t,ppl);if(p)ppl.push(p)});if(ppl.length===4)break}
    ppl.forEach((p,i)=>{p.n='ABCD'[i];p.k=waarom(b,p)});sel=-1;res={};goed=0;paint()};
  const uitleg=p=>p.k==='ok'?p.n+' staat binnen de kijkhoek én binnen de boog. De deurbel ziet '+p.n+'.':p.k==='ver'?p.n+' staat te ver weg, buiten de boog. De deurbel ziet '+p.n+' niet.':p.n+' staat naast de kijkhoek. De deurbel ziet '+p.n+' niet.';
  function paint(msg){const n=Object.keys(res).length,klaar=n===ppl.length;
    const P=ppl.map((p,i)=>Object.assign({},p,{tap:!klaar&&res[i]==null,mark:res[i]!=null?(p.k==='ok'?'ok':'no'):(i===sel?'sel':null)}));
    let h=FIGC(plan({bells:[{a:b.a,r:b.r,alab:true,rlab:true}],ppl:P,aria:'Een deurbel en vier personen: A, B, C en D'}));
    if(msg)h+=msg;
    if(klaar)h+='<div class="say"><b>Klaar!</b> Je had '+goed+' van de '+ppl.length+' goed.</div><div class="row" style="justify-content:center"><button class="btn" id="wn" type="button">Nieuwe deurbel</button></div>';
    else if(sel<0)h+='<div class="say">Tik op een persoon.</div>'+chipsH(ppl.map((p,i)=>i).filter(i=>res[i]==null),-1,'data-q',i=>ppl[i].n);
    else h+='<div class="say">Ziet de deurbel persoon <b>'+ppl[sel].n+'</b>?</div><div class="row" style="justify-content:center"><button class="btn alt" type="button" data-j="1">Ja</button><button class="btn alt" type="button" data-j="0">Nee</button></div>';
    box.innerHTML=h;
    $$('.vdp',box).forEach(g=>tapG(g,()=>{sfx('tap');sel=+g.dataset.p;paint()}));
    $$('[data-q]',box).forEach(x=>x.onclick=()=>{sfx('tap');sel=+x.dataset.q;paint()});
    $$('[data-j]',box).forEach(x=>x.onclick=()=>{const p=ppl[sel],ja=x.dataset.j==='1',ok=ja===(p.k==='ok');if(ok)goed++;res[sel]=ja;sfx(ok?'ok':'no');sel=-1;
      paint(ok?OKN('<b>Goed!</b> '+uitleg(p)):NON('<b>Niet goed.</b> '+uitleg(p)))});
    if(klaar)$('#wn',box).onclick=()=>{sfx('tap');nieuw()}}
  nieuw()}
/* 4. scherp, recht of stomp */
function wSoort(box){let a=60;
  const paint=()=>{const c=cls(a);$('#sf',box).innerHTML=FIGC(plan({bells:[{a,r:3,alab:true}],aria:'Een kijkhoek van '+a+' graden'}));
    $('#sv',box).innerHTML='De kijkhoek is <span class="kw">'+a+'°</span>. Dat is een <b>'+ADJ[c]+' hoek</b>.';
    $('#sx',box).textContent=c==='scherp'?'Kleiner dan 90°.':c==='stomp'?'Groter dan 90°.':'Precies 90°. Het teken is een vierkantje.';
    $('#ss',box).value=a;$$('[data-g]',box).forEach(x=>x.classList.toggle('sel',+x.dataset.g===a))};
  box.innerHTML='<div id="sf"></div><div class="verd" id="sv"></div><p class="note center" id="sx" style="margin:0"></p><input class="slider" id="ss" type="range" min="20" max="175" step="5" value="'+a+'" aria-label="Maak de kijkhoek groter of kleiner">'+chipsH([45,90,135],-1,'data-g',x=>x+'°');
  $('#ss',box).oninput=e=>{a=+e.target.value;paint()};$$('[data-g]',box).forEach(x=>x.onclick=()=>{sfx('tap');a=+x.dataset.g;paint()});paint()}
/* 5. zoek de verschillen tussen twee deurbellen */
const NAMEN=[['Sam','Noor'],['Bo','Lina'],['Daan','Fatima'],['Mo','Iris'],['Tim','Sara']];
const HOEKEN=[100,110,120,130,140,150,160];
function paar(kind){const nm=pick(NAMEN),a1=pick(HOEKEN),r1=pick([2,3,4]);let a2=a1,r2=r1;
  if(kind!=='ver')a2=pick(HOEKEN.filter(x=>Math.abs(x-a1)>=20));if(kind!=='hoek')r2=pick([2,3,4,5].filter(x=>x!==r1));
  return [{n:nm[0],a:a1,r:r1},{n:nm[1],a:a2,r:r2}]}
function wVgl(box){let A,B2,kies,klaar,vorig='';
  const nieuw=()=>{let k;do{k=pick(['hoek','ver','beide'])}while(k===vorig);vorig=k;[A,B2]=paar(k);kies={hoek:false,ver:false};klaar=false;paint()};
  function paint(){const fig=(X,col)=>'<div style="flex:1 1 230px;min-width:0"><p class="center" style="margin:4px 0 0;font-weight:700;color:'+col+'">De deurbel van '+X.n+'</p>'+FIGC(plan({bells:[{a:X.a,r:X.r,alab:true,rlab:true,col}],max:280,aria:'De deurbel van '+X.n+': kijkhoek '+X.a+' graden, afstand '+fm(X.r)+' meter'}))+'</div>';
    const dh=A.a!==B2.a,dv=A.r!==B2.r;
    let h='<div style="display:flex;flex-wrap:wrap;gap:6px">'+fig(A,C.BLUE)+fig(B2,C.RO)+'</div>';
    h+='<div class="say">Wat is <b>anders</b>? Tik op alles wat anders is. Tik daarna op Controleer.</div>';
    h+='<div class="chips">'+[['hoek','De kijkhoek'],['ver','De afstand']].map(k=>'<button type="button" class="c2'+(kies[k[0]]?' sel':'')+'" data-k="'+k[0]+'" aria-pressed="'+kies[k[0]]+'"'+(klaar?' disabled':'')+'>'+k[1]+'</button>').join('')+'</div>';
    if(klaar){const ok=kies.hoek===dh&&kies.ver===dv;
      const t='De kijkhoek is '+(dh?'<b>anders</b>: '+A.a+'° en '+B2.a+'°.':'hetzelfde: '+A.a+'°.')+'<br>De afstand is '+(dv?'<b>anders</b>: '+fm(A.r)+' m en '+fm(B2.r)+' m.':'hetzelfde: '+fm(A.r)+' m.');
      h+=(ok?OKN('<b>Goed!</b><br>'+t):NON('<b>Kijk nog eens.</b><br>'+t))+'<div class="row" style="justify-content:center"><button class="btn" id="vn" type="button">Nieuwe deurbellen</button></div>'}
    else h+='<div class="row" style="justify-content:center"><button class="btn" id="vgc" type="button">Controleer</button></div>';
    box.innerHTML=h;
    if(!klaar){$$('[data-k]',box).forEach(x=>x.onclick=()=>{sfx('tap');kies[x.dataset.k]=!kies[x.dataset.k];paint()});
      $('#vgc',box).onclick=()=>{klaar=true;sfx(kies.hoek===dh&&kies.ver===dv?'ok':'no');paint()}}
    else $('#vn',box).onclick=()=>{sfx('tap');nieuw()}}
  nieuw()}
/* 6. het tweede been tekenen met de geodriehoek */
const TEK=[120,135,150];
function wTeken(box){let i=0,st=0,ab=['A','B'],msg='';
  const STB=['Leg de geodriehoek neer','Zet de stip','','Nog een keer'];
  function paint(){const a=TEK[i];
    const tx=['Het rode been is al getekend. De deurbel is het hoekpunt. Jij tekent een kijkhoek van <b>'+a+'°</b>.',
      'Leg het midden (0) van je geodriehoek op de deurbel. De lange rand ligt precies op het rode been.',
      'Waar zet je de stip voor <b>'+a+'°</b>? Tel vanaf de 0 die op het rode been ligt.',
      'Haal de geodriehoek weg. Trek een lijn van de deurbel door de stip. Nu heb je een kijkhoek van <b>'+a+'°</b>.'][st];
    let h='<p class="note center" style="margin:0">Kies een kijkhoek</p>'+chipsH(TEK,a,'data-t',x=>x+'°')+geoFig({a,st,ab,tap:st===2,aria:'Een rood been'+(st===1?' met een geodriehoek erop':st===2?' met een geodriehoek en twee stippen':st===3?' en een tweede been: een kijkhoek van '+a+' graden':'')})+(msg||'')+'<div class="say">'+tx+'</div>';
    if(st===2)h+='<div class="row" style="justify-content:center">'+['a','b'].map(k=>'<button class="btn alt" type="button" data-s="'+k+'">Stip '+(k==='a'?ab[0]:ab[1])+'</button>').join('')+'</div>';
    else h+='<div class="row" style="justify-content:center"><button class="btn" id="tn" type="button">'+STB[st]+'</button></div>';
    box.innerHTML=h;
    $$('[data-t]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=TEK.indexOf(+x.dataset.t);st=0;msg='';paint()});
    const kies=k=>{if(k==='a'){sfx('ok');st=3;msg=OKN('<b>Goed!</b> '+a+'° is stomp. De hoek staat wijd open.')}else{sfx('no');msg=NON('<b>Kijk nog eens.</b> Bij deze stip wordt de hoek <b>'+(180-a)+'°</b>. Die hoek is scherp. Je wilt '+a+'°: een stompe hoek. Tel vanaf de 0 op het rode been.')}paint()};
    $$('[data-s]',box).forEach(x=>{if(x.tagName==='BUTTON')x.onclick=()=>kies(x.dataset.s);else tapG(x,()=>kies(x.dataset.s))});
    const nx=$('#tn',box);if(nx)nx.onclick=()=>{sfx('tap');msg='';if(st>=3){st=0;i=(i+1)%TEK.length}else{st++;if(st===2)ab=shuffle(['A','B'])}paint()}}
  paint()}
/* 7. de boog tekenen met de passer */
function wPasser(box){let t={a:120,r:4},cm=2,klaar=false;
  const nieuw=()=>{let n;do{n={a:pick([110,120,130,140]),r:pick([3,4,5])}}while(n.r===t.r);t=n;cm=2;klaar=false;opbouw()};
  const fig=()=>{const ok=klaar&&cm===t.r,bells=[{a:t.a,r:8,fill:false,arc:false}];if(klaar)bells.push({a:t.a,r:cm,legs:false,dash:false,op:.18,col:ok?C.GR:C.OR});
    $('#pf',box).innerHTML=FIGC(plan({bells,aria:'Een kijkhoek met twee benen'+(klaar?' en een boog van '+fm(cm)+' centimeter':'')}))};
  const knop=()=>{const ok=cm===t.r;$('#pb',box).innerHTML=!klaar?'<div class="row" style="justify-content:center"><button class="btn" id="ptk" type="button">Teken de boog</button></div>'
      :(ok?OKN('<b>Goed!</b> De boog is '+fm(cm)+' cm. Dat is '+fm(cm)+' m in het echt.'):NON('Je boog is '+fm(cm)+' cm. Dat is '+fm(cm)+' m in het echt. De deurbel kijkt '+t.r+' m ver. Zet de passer op '+t.r+' cm.'))
       +'<div class="row" style="justify-content:center">'+(ok?'<button class="btn" id="pn" type="button">Nieuwe deurbel</button>':'<button class="btn" id="pa" type="button">Probeer opnieuw</button>')+'</div>';
    $('#ps',box).disabled=klaar;
    if(!klaar)$('#ptk',box).onclick=()=>{klaar=true;sfx(cm===t.r?'ok':'no');fig();knop()};
    else if(ok)$('#pn',box).onclick=()=>{sfx('tap');nieuw()};else $('#pa',box).onclick=()=>{sfx('tap');klaar=false;fig();knop()}};
  function opbouw(){box.innerHTML='<div class="say">De deurbel kijkt <b>'+t.r+' m</b> ver. Op de tekening is <b>1 m precies 1 cm</b>.</div><div id="pf"></div><div id="pp">'+passerFig(cm)+'</div>'
      +'<input class="slider" id="ps" type="range" min="1" max="6" step="0.5" value="'+cm+'" aria-label="Zet de passer verder open of dichter"><div id="pb"></div>';
    $('#ps',box).oninput=e=>{cm=+e.target.value;$('#pp',box).innerHTML=passerFig(cm)};fig();knop()}
  opbouw()}
/* 8. welk stuk ziet de deurbel? */
function wKleur(box){let t,nr,keuze=null,vorig=0;
  const nieuw=()=>{let a;do{a=pick([90,100,110,120,130])}while(a===vorig);vorig=a;t={a,r:pick([2.5,3,3.5])};nr=shuffle([1,2,3]);keuze=null;paint()};
  function paint(){const h2=t.a/2,R=t.r*PK,B=PB,fin=keuze==='in',reg={in:nr[0],uit:nr[1],kant:nr[2]};
    const bells=[{a:t.a,r:12,fill:false,arc:false,col:C.INK,w:3},{a:t.a,r:t.r,legs:false,dash:false,col:C.INK,fc:fin?C.RO:'#fff',op:fin?.4:.01}];
    const tag=(p,n,k)=>'<g class="vdp" data-r="'+k+'" role="button" tabindex="0" aria-label="Stuk '+n+'" style="cursor:pointer"><circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="15" fill="#fff" stroke="'+(keuze===k?(k==='in'?C.GR:C.RO):C.BLUE)+'" stroke-width="3"/>'+TX([p[0],p[1]+.5],String(n),C.BLUE,'lt')+'</g>';
    const pin=PT(B,90,R*.55),puit=PT(B,90,Math.min(R+34,PH-B[1]-18)),pk=PT(B,(90-h2)/2,110);
    const top=tag(pin,reg.in,'in')+tag(puit,reg.uit,'uit')+tag(pk,reg.kant,'kant');
    let h=FIGC(plan({bells,top,aria:'Een kijkhoek met een boog. Er zijn drie stukken: 1, 2 en 3.'}));
    if(keuze)h+=fin?OKN('<b>Goed!</b> Dit stuk ligt tussen de twee benen én binnen de boog. Dat ziet de deurbel.'):NON(keuze==='uit'?'<b>Niet goed.</b> Dat stuk ligt wel tussen de benen, maar buiten de boog. Daar is het te ver weg.':'<b>Niet goed.</b> Dat stuk ligt niet tussen de twee benen. Daar kijkt de deurbel niet.');
    if(fin)h+='<div class="row" style="justify-content:center"><button class="btn" id="kn" type="button">Nieuwe tekening</button></div>';
    else h+='<div class="say">Welk stuk ziet de deurbel? Tik op 1, 2 of 3.</div><div class="row" style="justify-content:center">'+[1,2,3].map(n=>{const k=Object.keys(reg).find(x=>reg[x]===n);return '<button class="btn alt" type="button" data-r="'+k+'">Stuk '+n+'</button>'}).join('')+'</div>';
    box.innerHTML=h;
    const kies=k=>{if(fin)return;keuze=k;sfx(k==='in'?'ok':'no');paint()};
    $$('[data-r]',box).forEach(x=>{if(x.tagName==='BUTTON')x.onclick=()=>kies(x.dataset.r);else tapG(x,()=>kies(x.dataset.r))});
    const kn=$('#kn',box);if(kn)kn.onclick=()=>{sfx('tap');nieuw()}}
  nieuw()}
/* 9. hokjes tellen: hoe groot is het gebied? */
function cellen(b,col){let s='';for(let x=-7;x<7;x++)for(let y=0;y<7;y++){if(ziet(b,{x:x+.5,y:y+.5}))s+='<rect x="'+f1(PB[0]+x*PK+1.5)+'" y="'+f1(PB[1]+y*PK+1.5)+'" width="'+(PK-3)+'" height="'+(PK-3)+'" rx="3" fill="'+col+'" fill-opacity=".22"/>'}return s}
function wHokjes(box){let a=120,r=3;
  const paint=()=>{const b={a,r,alab:true,rlab:true,op:.1};b.under=cellen(b,C.BLUE);
    $('#gf',box).innerHTML=FIGC(plan({grid:true,bells:[b],aria:'Een kijkhoek van '+a+' graden en '+fm(r)+' meter op een rooster met hokjes'}));
    $('#gv',box).innerHTML='Ongeveer <span class="kw">'+hokjes(b)+' hokjes</span>';
    $('#ga',box).value=a;$('#gr',box).value=r;$('#gat',box).textContent=a+'°';$('#grt',box).textContent=fm(r)+' m'};
  box.innerHTML='<div id="gf"></div><div class="verd" id="gv"></div><p class="note center" style="margin:0">Een hokje is 1 m bij 1 m. Tel een hokje als het midden in het gebied ligt.</p>'
    +'<p style="margin:8px 0 0"><b>Kijkhoek: <span id="gat"></span></b></p><input class="slider" id="ga" type="range" min="40" max="180" step="10" value="'+a+'" aria-label="Kijkhoek">'
    +'<p style="margin:4px 0 0"><b>Afstand: <span id="grt"></span></b></p><input class="slider" id="gr" type="range" min="1" max="5" step="0.5" value="'+r+'" aria-label="Afstand">';
  $('#ga',box).oninput=e=>{a=+e.target.value;paint()};$('#gr',box).oninput=e=>{r=+e.target.value;paint()};paint()}
/* 10. wie ziet het meest? eerst kiezen, dan kijken */
const PAREN=[[{n:'Sam',a:170,r:2},{n:'Noor',a:110,r:4}],[{n:'Bo',a:150,r:3},{n:'Lina',a:90,r:3}],[{n:'Mo',a:90,r:5},{n:'Iris',a:160,r:3}],[{n:'Daan',a:120,r:2.5},{n:'Fatima',a:120,r:4}]];
function wMeest(box){let i=0,keuze=null;
  function paint(){const P=PAREN[i],X=P[0],Y=P[1],bx={a:X.a,r:X.r,col:C.BLUE,op:.12},by={a:Y.a,r:Y.r,col:C.RO,op:.12},nx=hokjes(bx),ny=hokjes(by),win=nx>ny?0:1;
    let h='<div class="say"><b style="color:'+C.BLUE+'">'+X.n+'</b>: kijkhoek '+X.a+'°, afstand '+fm(X.r)+' m.<br><b style="color:'+C.RO+'">'+Y.n+'</b>: kijkhoek '+Y.a+'°, afstand '+fm(Y.r)+' m.</div>';
    if(keuze==null){h+='<div class="say">Wie ziet het grootste gebied? Wat denk jij?</div><div class="row" style="justify-content:center">'+P.map((p,k)=>'<button class="btn alt" type="button" data-m="'+k+'">'+p.n+'</button>').join('')+'</div>'}
    else{bx.under=cellen(bx,C.BLUE);by.under=cellen(by,C.RO);
      h+=FIGC(plan({grid:true,bells:[bx,by],aria:'Twee gebieden op een rooster: blauw van '+X.n+' en rood van '+Y.n}));
      h+='<p class="center" style="margin:0"><b style="color:'+C.BLUE+'">'+X.n+': ongeveer '+nx+' hokjes</b> · <b style="color:'+C.RO+'">'+Y.n+': ongeveer '+ny+' hokjes</b></p>';
      h+=(keuze===win?OKN('<b>Goed!</b> '+P[win].n+' ziet het grootste gebied.'):NON('<b>Kijk naar de hokjes.</b> '+P[win].n+' ziet het grootste gebied.'))+'<div class="row" style="justify-content:center"><button class="btn" id="mn" type="button">Nieuwe deurbellen</button></div>'}
    box.innerHTML=h;
    $$('[data-m]',box).forEach(x=>x.onclick=()=>{keuze=+x.dataset.m;sfx(keuze===win?'ok':'no');paint()});
    const mn=$('#mn',box);if(mn)mn.onclick=()=>{sfx('tap');i=(i+1)%PAREN.length;keuze=null;paint()}}
  paint()}
/* 11. voordeel of nadeel? en 12. mag dat? (kaartjes één voor één) */
const VN=[['Je ziet op je telefoon wie er voor de deur staat.','v'],['Je kunt met de bezorger praten, ook als je niet thuis bent.','v'],['Een inbreker ziet de camera. Misschien loopt hij dan door.','v'],['De beelden kunnen helpen om een dief te vinden.','v'],['Een videodeurbel kost geld.','n'],['Mensen op straat worden gefilmd. Ze willen dat misschien niet.','n'],['Je hebt wifi en een app nodig.','n'],['Soms moet je de batterij opladen.','n']];
const MAG=[['De camera filmt alleen je eigen voordeur en je eigen tuin.','w','Dat mag. Je filmt alleen wat van jou is.'],['De camera filmt de hele stoep en de straat.','n','Dat mag niet. Je mag de straat niet filmen.'],['De camera filmt de voordeur van de buren.','n','Dat mag niet. Het huis van de buren is niet van jou.'],['De camera filmt mensen die over straat lopen.','n','Dat mag niet. Je mag de straat niet filmen.'],['Je draait de camera zo, dat hij alleen je eigen pad ziet.','w','Dat mag. Zo film je de straat niet.']];
function kaartjes(box,list,knop,uit){let i=0,goed=0,ant=null;
  function paint(){if(i>=list.length){box.innerHTML='<div class="say"><b>Klaar!</b> Je had '+goed+' van de '+list.length+' goed.</div><div class="row" style="justify-content:center"><button class="btn" id="ko" type="button">Opnieuw</button></div>';$('#ko',box).onclick=()=>{sfx('tap');list=shuffle(list.slice());i=0;goed=0;ant=null;paint()};return}
    const k=list[i];let h='<p class="note center" style="margin:0">Kaartje '+(i+1)+' van '+list.length+'</p><div class="say" style="font-size:1.15rem"><b>'+k[0]+'</b></div>';
    if(ant==null)h+='<div class="row" style="justify-content:center">'+knop.map(b=>'<button class="btn alt" type="button" data-a="'+b[0]+'">'+b[1]+'</button>').join('')+'</div>';
    else{const ok=ant===k[1];h+=(ok?OKN('<b>Goed!</b> '+uit(k)):NON('<b>Niet goed.</b> '+uit(k)))+'<div class="row" style="justify-content:center"><button class="btn" id="kv" type="button">'+(i<list.length-1?'Volgende kaartje':'Klaar')+'</button></div>'}
    box.innerHTML=h;
    $$('[data-a]',box).forEach(x=>x.onclick=()=>{ant=x.dataset.a;if(ant===k[1])goed++;sfx(ant===k[1]?'ok':'no');paint()});
    const kv=$('#kv',box);if(kv)kv.onclick=()=>{sfx('tap');i++;ant=null;paint()}}
  list=shuffle(list.slice());paint()}
function wVN(box){const v=shuffle(VN.filter(x=>x[1]==='v')).slice(0,3),n=shuffle(VN.filter(x=>x[1]==='n')).slice(0,3);
  kaartjes(box,v.concat(n),[['v','\u{1F44D} Voordeel'],['n','\u{1F44E} Nadeel']],k=>k[1]==='v'?'Dit is iets goeds: een voordeel.':'Dit is niet fijn: een nadeel.')}
function wMag(box){kaartjes(box,MAG,[['w','✔ Mag wel'],['n','✘ Mag niet']],k=>k[2])}
const WID={hoek:wHoek,ver:wVer,wie:wWie,soort:wSoort,vgl:wVgl,teken:wTeken,passer:wPasser,kleur:wKleur,hokjes:wHokjes,meest:wMeest,vn:wVN,mag:wMag};
