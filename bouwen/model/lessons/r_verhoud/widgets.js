/* ---------- knoppen om mee te spelen: verhoudingen ---------- */
const e0=v=>'€ '+(Math.abs(v-Math.round(v))<1e-9?String(Math.round(v)):nf(v,2));
const e2=v=>nf(v,2);
/* 1. een verhoudingstabel maken */
function wTabel(box){let C=[[1,3]],ops=[null],msg='';
  const paint=()=>{const last=C[C.length-1],full=C.length>=4;
    box.innerHTML=vt(C.map(c=>[c[0],e2(c[1])]),ops,['pakken','prijs (€)'])+'<div class="say">'+(msg||'1 pak kost € 3. Tik op een knop. Wat je boven doet, gebeurt onder ook.')+'</div>'
     +'<div class="chips">'+['× 2','× 3','× 10',': 2'].map(o=>'<button type="button" class="c2" data-o="'+o+'"'+(full?' disabled':'')+'>'+o+'</button>').join('')+'</div>'
     +'<div class="row" style="justify-content:center"><button class="btn alt small" id="tr" type="button">Opnieuw</button></div>';
    $$('[data-o]',box).forEach(b=>b.onclick=()=>{const o=b.dataset.o,f=+o.slice(2);
      if(o[0]===':'&&last[0]%2){sfx('no');msg='Je kunt '+last[0]+' pakken niet eerlijk in 2 delen. Kies een andere knop.';paint();return}
      const n=o[0]===':'?[last[0]/2,r2(last[1]/2)]:[last[0]*f,r2(last[1]*f)];if(n[0]>100){sfx('no');msg='Dat worden wel heel veel pakken. Kies een andere knop.';paint();return}sfx('tap');C.push(n);ops.push(o);msg=last[0]+' '+o+' = '+n[0]+' pakken. En '+e0(last[1])+' '+o+' = '+e0(n[1])+'.'+(C.length>=4?' De tabel is vol. Tik op Opnieuw.':'');paint()});
    $('#tr',box).onclick=()=>{sfx('tap');C=[[1,3]];ops=[null];msg='';paint()}};
  paint()}
/* 2. boven en onder hetzelfde: vind het getal */
function wZelfde(box){let T,g=null;
  const nieuw=()=>{const a=ri(1,5),f=pick([2,3,4,5,10]);let c=ri(2,9);while(c===a)c=ri(2,9);T={a,f,b:a*f,c,ans:c*f,opts:shuffle([c*f,c+(a*f-a),c*f+f])};g=null;paint()};
  function paint(){const ok=g===T.ans;
    box.innerHTML=vt([[T.a,T.c],[T.b,g===null?'?':g]],[null,g===null?'':'× '+T.f],['boven','onder'],g===null?[1,1]:null)
     +'<p class="mini">Welk getal hoort bij het vraagteken?</p><div class="chips">'+T.opts.map(v=>'<button type="button" class="c2'+(g===v?(ok?' sel':''):'')+'" data-v="'+v+'" style="font-size:1.2rem;min-width:64px">'+v+'</button>').join('')+'</div>'
     +(g===null?'':'<div class="say">'+(ok?'<b>Goed!</b> ':'<b>Nee.</b> ')+'Boven: '+T.a+' × '+T.f+' = '+T.b+'. Dus onder ook × '+T.f+': '+T.c+' × '+T.f+' = <b>'+T.ans+'</b>.</div>')
     +'<div class="row" style="justify-content:center"><button class="btn alt small" id="zn" type="button">Nieuwe tabel</button></div>';
    $$('[data-v]',box).forEach(b=>b.onclick=()=>{g=+b.dataset.v;sfx(g===T.ans?'ok':'no');paint()});$('#zn',box).onclick=()=>{sfx('tap');nieuw()}}
  nieuw()}
/* 3. een recept voor meer of minder personen */
const RECEPT=[['bloem',250,'g'],['eieren',2,''],['melk',500,'ml'],['suiker',40,'g']];
function wRecept(box){let p=8;
  const paint=()=>{const f=p/4,op=f>=1?'× '+f:': '+(1/f);
    box.innerHTML='<p class="center" style="margin:4px 0"><b>Pannenkoeken voor 4 personen</b></p><p class="mini">Voor hoeveel personen kook je?</p>'+chipsH([2,4,8,12],p,'data-p',x=>x+' personen')
     +tbl(['','voor 4','voor '+p],RECEPT.map(r=>[r[0],r[1]+(r[2]?' '+r[2]:''),'<b>'+r6(r[1]*f)+(r[2]?' '+r[2]:'')+'</b>']),{rh:true})
     +'<div class="say">'+(p===4?'Dit is het recept zelf.':'Van 4 naar '+p+' personen is <b>'+op+'</b>. Dus alles '+op+'.')+'</div>';
    $$('[data-p]',box).forEach(x=>x.onclick=()=>{sfx('tap');p=+x.dataset.p;paint()})};
  paint()}
/* 4. eerst naar 1 persoon */
const VIA=[[4,400,6,'g pasta'],[4,200,3,'g kaas'],[5,500,2,'ml melk'],[3,6,5,'eieren']];
function wVia1(box){let i=0,st=0;
  const paint=()=>{const [a,v,b,u]=VIA[i],one=v/a,C=[[a,v],[1,one],[b,one*b]].slice(0,st+1),ops=[null,': '+a,'× '+b].slice(0,st+1);
    const MSG=['Het recept is voor '+a+' personen: '+v+' '+u+'. Hoeveel is het voor '+b+' personen?','Eerst naar 1 persoon: '+a+' : '+a+' = 1. Dus ook '+v+' : '+a+' = '+one+'.','Dan naar '+b+' personen: 1 × '+b+' = '+b+'. Dus ook '+one+' × '+b+' = <b>'+one*b+' '+u+'</b>.'];
    box.innerHTML=vt(C,ops,['personen',u])+'<div class="say">'+MSG[st]+'</div><div class="row" style="justify-content:center"><button class="btn" id="vb" type="button">'+(st<2?'Volgende stap':'Nieuw recept')+'</button></div>';
    $('#vb',box).onclick=()=>{sfx('tap');if(st<2)st++;else{st=0;i=(i+1)%VIA.length}paint()}};
  paint()}
/* 5. prijs per stuk */
const PAK=[['4 repen',4,2],['6 eieren',6,1.8],['10 stiften',10,3],['3 flessen',3,2.4],['8 broodjes',8,2]];
function wStuk(box){let i=0;
  const paint=()=>{const [n,a,p]=PAK[i],u=r2(p/a);
    box.innerHTML=chipsH(PAK.map((x,j)=>j),i,'data-i',j=>PAK[j][0])+vt([[a,e2(p)],[1,e2(u)]],[null,': '+a],['aantal','prijs (€)'])
     +'<div class="say">Een pak met '+n+' kost '+e0(p)+'.<br>Eén stuk: '+e0(p)+' : '+a+' = <b>'+e0(u)+'</b></div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()})};
  paint()}
/* 6. welk pak is goedkoper? */
function offer(){const a=pick([0.5,0.6,0.75,0.4,0.8]),b=r2(a+pick([-0.1,-0.05,0.05,0.1])),n1=pick([2,3,4]),n2=pick([6,8,10]);return shuffle([{n:n1,p:r2(n1*a),u:a},{n:n2,p:r2(n2*b),u:b}])}
function wKies(box){let A,g=null;
  const nieuw=()=>{A=offer();g=null;paint()};
  function paint(){const w=A[0].u<A[1].u?0:1;
    box.innerHTML='<p class="mini">Tik op het pak dat per stuk het goedkoopst is.</p><div class="duo">'+A.map((o,j)=>'<div class="'+(g!==null&&j===w?'win':'')+'"><button type="button" class="btn alt" data-j="'+j+'" style="width:100%">Pak '+'AB'[j]+'<br>'+o.n+' stuks<br>'+e0(o.p)+'</button>'+(g!==null?'<small>per stuk '+e0(o.u)+'</small>':'')+'</div>').join('')+'</div>'
     +(g===null?'':'<div class="say">'+(g===w?'<b>Goed!</b> ':'<b>Nee.</b> ')+'Pak A: '+e0(A[0].p)+' : '+A[0].n+' = '+e0(A[0].u)+'. Pak B: '+e0(A[1].p)+' : '+A[1].n+' = '+e0(A[1].u)+'. Pak '+'AB'[w]+' is goedkoper.</div>')
     +'<div class="row" style="justify-content:center"><button class="btn alt small" id="kn" type="button">Nieuwe aanbieding</button></div>';
    $$('[data-j]',box).forEach(b=>b.onclick=()=>{g=+b.dataset.j;sfx(g===w?'ok':'no');paint()});$('#kn',box).onclick=()=>{sfx('tap');nieuw()}}
  nieuw()}
/* 7. prijs per 100 gram */
function wGram(box){let g=300;
  const paint=()=>{const f=g/100,v=r2(1.2*f);
    box.innerHTML='<p class="center" style="margin:4px 0"><b>Kaas: € 1,20 per 100 gram</b></p>'+chipsH([100,200,300,500,1000],g,'data-g',x=>x+' g')
     +vt([[100,'1,20'],[g,e2(v)]],[null,'× '+f],['gram','prijs (€)'])+'<div class="say">'+(g===100?'100 gram kost € 1,20.':g+' gram is '+f+' keer 100 gram. Dus '+f+' × € 1,20 = <b>'+e0(v)+'</b>.')+'</div>';
    $$('[data-g]',box).forEach(x=>x.onclick=()=>{sfx('tap');g=+x.dataset.g;paint()})};
  paint()}
/* 8. van gram naar kilo: dubbele getallenlijn */
function dl2(g){const x0=22,x1=318,X=t=>x0+t/1000*(x1-x0);let s='<line x1="'+x0+'" y1="50" x2="'+x1+'" y2="50" class="nla"/>';
  for(let t=0;t<=1000;t+=100){const x=X(t).toFixed(1),big=t%500===0;s+='<line x1="'+x+'" y1="'+(big?39:43)+'" x2="'+x+'" y2="'+(big?61:57)+'" class="nlt"/>';if(t%200===0)s+='<text x="'+x+'" y="30" class="nll">'+t+'</text>';if(big)s+='<text x="'+x+'" y="80" class="nll">'+e0(t/100*.8)+'</text>'}
  s+='<text x="'+x0+'" y="14" class="cl">gram</text><circle cx="'+X(g).toFixed(1)+'" cy="50" r="8" fill="#d9620b" stroke="#fff" stroke-width="2"/>';
  return '<svg class="fig nl" viewBox="0 0 340 88" role="img" aria-label="Gram boven, prijs onder">'+s+'</svg>'}
function wKilo(box){let g=500;
  const paint=()=>{$('#kf',box).innerHTML=dl2(g);$('#kv',box).innerHTML=g+' gram kost <span class="kw">'+e0(r2(g/100*.8))+'</span>'+(g===1000?'<br>1000 gram = 1 kilo':'');$('#ks',box).value=g};
  box.innerHTML='<p class="center" style="margin:4px 0"><b>Druiven: € 0,80 per 100 gram</b></p><div id="kf"></div><div class="verd" id="kv"></div><input class="slider" id="ks" type="range" min="100" max="1000" step="100" value="500" aria-label="Hoeveel gram">';
  $('#ks',box).oninput=e=>{g=+e.target.value;paint()};paint()}
const WID={tabel:wTabel,zelfde:wZelfde,recept:wRecept,via1:wVia1,stuk:wStuk,kies:wKies,gram:wGram,kilo:wKilo};
