/* ---------- knoppen om mee te spelen: kommagetallen ---------- */
const cNum=v=>{const s=(+v).toFixed(2).split('.');return '<span class="e">'+s[0]+'</span>,<span class="t">'+s[1][0]+'</span><span class="h">'+s[1][1]+'</span>'};
const nm=(d,a,b)=>d===1?a:b;
/* twee kommagetallen om te vergelijken */
function vglPair(){const e=ri(0,9),kind=ri(0,2);let a,b;
  if(kind===0){a=e+ri(1,9)/10;b=e+ri(10,99)/100}else if(kind===1){a=e+ri(10,99)/100;b=e+ri(10,99)/100}else{a=ri(0,9)+ri(1,9)/10;b=ri(0,9)+ri(1,9)/10}
  a=r2(a);b=r2(b);return a===b?vglPair():shuffle([a,b])}
function why(a,b){const A=nf(a,2),B=nf(b,2),ea=Math.floor(a),eb=Math.floor(b);
  if(ea!==eb)return 'Kijk voor de komma: '+ea+' en '+eb+'. '+Math.max(ea,eb)+' is meer.';
  const ta=+A[A.length-2],tb=+B[B.length-2];if(ta!==tb)return 'Voor de komma is het gelijk. Kijk naar de tienden: '+ta+' en '+tb+'. '+Math.max(ta,tb)+' is meer.';
  return 'Voor de komma en bij de tienden is het gelijk. Kijk naar de honderdsten: '+A.slice(-1)+' en '+B.slice(-1)+'.'}
/* 1. geld: munten erbij leggen */
function wGeld(box){let L=[100,100,10,10,10,1,1,1,1,1];
  const paint=msg=>{const c=sumC(L),e=Math.floor(c/100),t=Math.floor(c%100/10),h=c%10;
    box.innerHTML='<div class="coins">'+[100,10,1].map(v=>'<button class="coin" type="button" data-c="'+v+'" aria-label="Leg '+(v===100?'1 euro':v+' cent')+' erbij">'+coinSvg(v)+'</button>').join('')+'</div>'
     +'<div class="bigv">€ '+cNum(c/100)+'</div><p class="mini">'+(msg||(e+' euro · '+t+' × 10 cent · '+h+' × 1 cent'))+'</p>'+walletH(L.slice().sort((a,b)=>b-a))
     +'<div class="row" style="justify-content:center"><button class="btn alt small" id="gr" type="button">Opnieuw</button></div>';
    $$('[data-c]',box).forEach(b=>b.onclick=()=>{const v=+b.dataset.c;if(sumC(L)+v>999){sfx('no');paint('Meer past er niet bij. Tik op Opnieuw.');return}sfx('tap');L.push(v);paint()});
    $('#gr',box).onclick=()=>{sfx('tap');L=[];paint()}};
  paint()}
/* 2. plaatswaarde: tik op een cijfer */
function wPlaats(box){let N,sel=-1;const NAM=['eenheden','tienden','honderdsten'],LET=['E','t','h'],CL=['e','t','h'];
  const nieuw=()=>{const e=ri(1,9);let t=ri(1,9),h=ri(1,9);while(t===e)t=ri(1,9);while(h===e||h===t)h=ri(1,9);N=[e,t,h];sel=-1;paint()};
  function paint(){const w=['',N[0],'0,'+N[1],'0,0'+N[2]][sel+1];
    box.innerHTML='<div class="pw">'+N.map((d,i)=>(i===1?'<span class="k">,</span>':'')+'<button type="button" class="d '+CL[i]+(sel===i?' sel':'')+'" data-i="'+i+'">'+d+'<small>'+LET[i]+'</small></button>').join('')+'</div>'
     +'<div class="say">'+(sel<0?'Tik op een cijfer.':'De <b>'+N[sel]+'</b> staat bij de <b>'+NAM[sel]+'</b>. Hij is <span class="kw">'+w+'</span> waard.')+'</div>'
     +'<p class="mini">'+N[0]+','+N[1]+N[2]+' = '+N[0]+' + 0,'+N[1]+' + 0,0'+N[2]+'</p><div class="row" style="justify-content:center"><button class="btn alt small" id="pn" type="button">Nieuw getal</button></div>';
    $$('.d',box).forEach(b=>b.onclick=()=>{sfx('tap');sel=+b.dataset.i;paint()});$('#pn',box).onclick=()=>{sfx('tap');nieuw()}}
  nieuw()}
/* 3. het honderdveld */
function wVeld(box){let k=35;
  const paint=()=>{$('#vf',box).innerHTML=g100(k);$('#vv',box).innerHTML=cNum(k/100);$('#vt',box).textContent=k===100?'Alle 100 hokjes: dat is 1 hele.':k+' van de 100 hokjes = '+Math.floor(k/10)+' tienden en '+k%10+' honderdsten';$('#vs',box).value=k;$$('[data-g]',box).forEach(x=>x.classList.toggle('sel',+x.dataset.g===k))};
  box.innerHTML='<div id="vf"></div><div class="bigv" id="vv"></div><p class="mini" id="vt"></p><input class="slider" id="vs" type="range" min="0" max="100" step="1" value="'+k+'" aria-label="Kleur hokjes">'+chipsH([10,25,50,75,100],-1,'data-g',x=>x===100?'1':nf(x/100,2));
  $('#vs',box).oninput=e=>{k=+e.target.value;paint()};$$('[data-g]',box).forEach(x=>x.onclick=()=>{sfx('tap');k=+x.dataset.g;paint()});paint()}
/* 4. welk getal is groter? */
function wVgl(box){let P,g=null;const nieuw=()=>{P=vglPair();g=null;paint()};
  function paint(){const big=Math.max(P[0],P[1]);
    box.innerHTML='<p class="mini">Tik op het grootste getal.</p><div class="duo">'+P.map((v,i)=>'<div class="'+(g!==null&&v===big?'win':'')+'"><button type="button" class="btn alt" data-p="'+i+'" style="width:100%;font-size:1.5rem">'+nf(v)+'</button></div>').join('')+'</div>'
     +(g===null?'':'<div class="say">'+(P[g]===big?'<b>Goed!</b> ':'<b>Nee.</b> ')+why(P[0],P[1])+' Dus <b>'+nf(big)+'</b> is groter.</div>')
     +'<div class="row" style="justify-content:center"><button class="btn alt small" id="vn" type="button">Nieuw paar</button></div>';
    $$('[data-p]',box).forEach(b=>b.onclick=()=>{g=+b.dataset.p;sfx(P[g]===big?'ok':'no');paint()});$('#vn',box).onclick=()=>{sfx('tap');nieuw()}}
  nieuw()}
/* 5. zet er een 0 achter */
function bars2(a,b){const S=Math.max(1,Math.ceil(Math.max(a,b))),W=250,x0=60;
  const row=(v,y,c)=>'<rect x="'+x0+'" y="'+y+'" width="'+W+'" height="26" fill="#fff" stroke="#3a2412" stroke-width="1.5"/><rect x="'+x0+'" y="'+y+'" width="'+(W*v/S).toFixed(1)+'" height="26" fill="'+c+'" stroke="#3a2412" stroke-width="1.5"/><text x="'+(x0-8)+'" y="'+(y+18)+'" class="cl e">'+nf(v)+'</text>';
  return '<svg class="fig strip" viewBox="0 0 330 96" role="img" aria-label="Twee stroken om te vergelijken">'+row(a,6,'#ffb866')+row(b,42,'#7db7ff')+'<text x="'+x0+'" y="88" class="stl">0</text><text x="'+(x0+W)+'" y="88" class="stl">'+S+'</text></svg>'}
function wNul(box){const PR=[[0.5,0.45],[0.8,0.75],[0.3,0.25],[0.6,0.58],[1.2,1.15]];let i=0,z=false;
  const paint=()=>{const a=PR[i][0],b=PR[i][1];
    box.innerHTML='<div class="duo"><div><b>'+(z?nf(a,2):nf(a))+'</b></div><div><b>'+nf(b,2)+'</b></div></div>'+bars2(a,b)
     +'<div class="say">'+(z?'Nu hebben ze allebei 2 cijfers na de komma. <b>'+nf(a,2)+'</b> is meer dan <b>'+nf(b,2)+'</b>. Dus '+nf(a)+' is groter.':nf(b)+' heeft meer cijfers. Maar is '+nf(b)+' ook groter? Kijk naar de stroken.')+'</div>'
     +'<div class="row" style="justify-content:center"><button class="btn" id="nb0" type="button">'+(z?'Volgend paar':'Zet er een 0 achter')+'</button></div>';
    $('#nb0',box).onclick=()=>{sfx('tap');if(z){z=false;i=(i+1)%PR.length}else z=true;paint()}};
  paint()}
/* 6. de getallenlijn van 0 tot 1 */
function wLijn(box){let k=3;
  const paint=()=>{$('#lf',box).innerHTML=nlSvg({min:0,max:1,step:.1,lab:.5,pts:[{v:k/10,t:nf(k/10)}]});$('#lv',box).innerHTML='De pijl staat bij <span class="kw">'+nf(k/10)+'</span>'+(k&&k<10?' = '+k+' '+nm(k,'tiende','tienden'):'');$('#ls',box).value=k;$$('[data-g]',box).forEach(x=>x.classList.toggle('sel',+x.dataset.g===k))};
  box.innerHTML='<div id="lf"></div><div class="verd" id="lv"></div><input class="slider" id="ls" type="range" min="0" max="10" step="1" value="'+k+'" aria-label="Schuif de pijl">'+chipsH([1,5,9],-1,'data-g',x=>nf(x/10));
  $('#ls',box).oninput=e=>{k=+e.target.value;paint()};$$('[data-g]',box).forEach(x=>x.onclick=()=>{sfx('tap');k=+x.dataset.g;paint()});paint()}
/* 7. inzoomen tussen 2,3 en 2,4 */
function wZoom(box){let z=false;
  const paint=()=>{box.innerHTML=(z?nlSvg({min:2.3,max:2.4,step:.01,lab:.05,pts:[{v:2.35,t:'2,35'}]}):nlSvg({min:2,max:3,step:.1,lab:.1,pts:[{v:2.35,t:'2,35'}]}))
     +'<div class="say">'+(z?'Ingezoomd: tussen 2,3 en 2,4 liggen 2,31 · 2,32 · … · 2,39. Precies in het midden ligt <b>2,35</b>.':'Van 2 tot 3 zie je de tienden: 2,1 · 2,2 · 2,3 … De pijl staat tussen <b>2,3</b> en <b>2,4</b>.')+'</div>'
     +'<div class="row" style="justify-content:center"><button class="btn" id="zb" type="button">'+(z?'Zoom uit':'Zoom in')+'</button></div>';
    $('#zb',box).onclick=()=>{sfx('tap');z=!z;paint()}};
  paint()}
/* 8. van klein naar groot tikken */
function vier(){const e=ri(0,6),s=new Set();while(s.size<4)s.add(r2(e+(Math.random()<.5?ri(1,9)/10:ri(1,99)/100)));return [...s]}
function wOrde(box){let V,done;const nieuw=()=>{V=shuffle(vier());done=[];paint()};
  function paint(msg){const so=V.slice().sort((a,b)=>a-b);
    box.innerHTML='<p class="mini">Tik van klein naar groot.</p><div class="chips">'+V.map((v,i)=>'<button type="button" class="c2'+(done.includes(v)?' sel':'')+'" data-o="'+i+'" style="font-size:1.25rem;min-width:84px">'+nf(v)+(done.includes(v)?' ('+(done.indexOf(v)+1)+')':'')+'</button>').join('')+'</div>'
     +'<div class="say">'+(msg||(done.length===4?'<b>Goed!</b> '+so.map(v=>nf(v)).join(' &lt; '):'Welk getal is het kleinst?'))+'</div><div class="row" style="justify-content:center"><button class="btn alt small" id="on" type="button">Nieuwe getallen</button></div>';
    $$('[data-o]',box).forEach(b=>b.onclick=()=>{const v=V[+b.dataset.o];if(done.includes(v)||done.length===4)return;
      if(v===so[done.length]){done.push(v);sfx(done.length===4?'ok':'tap');paint()}else{sfx('no');paint('Nee. Er is nog een kleiner getal. Kijk eerst voor de komma, dan naar de tienden.')}});
    $('#on',box).onclick=()=>{sfx('tap');nieuw()}}
  nieuw()}
/* 9. aanvullen tot 1 */
function wAanvul(box){let k=3;
  const paint=()=>{$('#af',box).innerHTML=strip(10,k,{lab:['0','','','','','0,5','','','','','1']});$('#av',box).innerHTML=nf(k/10)+' + <span class="kw">'+nf((10-k)/10)+'</span> = 1';$('#as',box).value=k};
  box.innerHTML='<div id="af"></div><div class="bigv" id="av"></div><p class="mini">Oranje heb je al. Wit heb je nog nodig tot 1.</p><input class="slider" id="as" type="range" min="0" max="10" step="1" value="3" aria-label="Schuif">';
  $('#as',box).oninput=e=>{k=+e.target.value;paint()};paint()}
/* 10. komma onder komma optellen */
function wOnder(box){const PR=[[2.45,1.32],[3.6,2.25],[1.25,4.5],[5.08,2.71],[6.4,1.35]];let i=0,st=0;
  const dg=v=>{const s=nf(v,2).split(',');return [s[0],s[1][0],s[1][1]]};
  function paint(){const a=PR[i][0],b=PR[i][1],s=r2(a+b),A=dg(a),B=dg(b),R=dg(s),za=(nf(a).split(',')[1]||'').length,zb=(nf(b).split(',')[1]||'').length;
    const row=(sg,D,z)=>'<tr><th>'+sg+'</th><td>'+D[0]+'</td><td>,</td><td'+(z<1?' class="hl"':'')+'>'+D[1]+'</td><td'+(z<2?' class="hl"':'')+'>'+D[2]+'</td></tr>';
    const MSG=['Komma onder komma. Mist er een cijfer? Zet er een 0 (geel).','Honderdsten: '+A[2]+' + '+B[2]+' = '+R[2]+'.','Tienden: '+A[1]+' + '+B[1]+' = '+R[1]+'.','Hele getallen: '+A[0]+' + '+B[0]+' = '+R[0]+'. Klaar: <b>'+nf(a)+' + '+nf(b)+' = '+nf(s)+'</b>'];
    box.innerHTML='<div class="tw"><table class="rtab" style="font-size:1.4rem"><tr><th></th><th>E</th><th></th><th>t</th><th>h</th></tr>'+row('',A,za)+row('+',B,zb)
     +'<tr><th>=</th><td>'+(st>=3?R[0]:'')+'</td><td>'+(st>=3?',':'')+'</td><td>'+(st>=2?R[1]:'')+'</td><td>'+(st>=1?R[2]:'')+'</td></tr></table></div>'
     +'<div class="say">'+MSG[st]+'</div><div class="row" style="justify-content:center"><button class="btn" id="ob" type="button">'+(st<3?'Volgende stap':'Nieuwe som')+'</button></div>';
    $('#ob',box).onclick=()=>{sfx('tap');if(st<3)st++;else{st=0;i=(i+1)%PR.length}paint()}}
  paint()}
/* 11. de helft van een kommagetal */
function wHelft(box){const L=[3.4,5.2,7.6,1.8,9.4,0.6];let v=3.4;
  const paint=()=>{const t=Math.round(v*10);
    box.innerHTML=chipsH(L,v,'data-h',x=>nf(x))+strip(2,1,{top:nf(r2(v/2)),aria:'Een strook in 2 gelijke delen'})+'<p class="mini">De hele strook is '+nf(v)+'. Elke helft is '+nf(r2(v/2))+'.</p>'
     +'<div class="say">'+nf(v)+' is '+t+' tienden.<br>'+t+' : 2 = '+t/2+'.<br>'+t/2+' tienden is <b>'+nf(r2(v/2))+'</b>.</div>';
    $$('[data-h]',box).forEach(x=>x.onclick=()=>{sfx('tap');v=+x.dataset.h;paint()})};
  paint()}
const WID={geld:wGeld,plaats:wPlaats,veld:wVeld,vgl:wVgl,nul:wNul,lijn:wLijn,zoom:wZoom,orde:wOrde,aanvul:wAanvul,onder:wOnder,helft:wHelft};
