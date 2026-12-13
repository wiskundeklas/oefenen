/* ---------- breuken plus en min (zoals op breuken.nl: 1 gelijknamig maken, 2 tellers, 3 vereenvoudigen) ---------- */
const ggd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t}return a||1};
const FRN={2:['half','halve'],3:['derde'],4:['vierde'],5:['vijfde'],6:['zesde'],7:['zevende'],8:['achtste'],9:['negende'],10:['tiende'],11:['elfde'],12:['twaalfde'],14:['veertiende'],15:['vijftiende'],16:['zestiende'],18:['achttiende'],20:['twintigste'],21:['eenentwintigste'],24:['vierentwintigste'],30:['dertigste']};
/* voorlezen: 3 vierde, een half */
const frSay=(a,b)=>{if(b===2)return a===1?'een half':a+' halve';const w=FRN[b]?FRN[b][0]:'gedeeld door '+b;return (a===1?'een':a)+' '+w};
const mixSay=(w,a,b)=>(w?w+(a?' en ':''):'')+(a?frSay(a,b):'')||'0';
/* gemengd getal als html */
const mixH=(w,a,b)=>(w?'<span class="whl">'+w+'</span>':'')+(a?frH(a,b):'')||'0';
/* gelijknamig maken (zo wil de docent het, 13 december; volgorde en woorden zoals rekenen.nl): zonder delen en zonder rest.
   Kun je van de kleine noemer de grote maken (kijk in de tafel: 3, 6)? Dan alleen de breuk met de kleine noemer onder en boven × hetzelfde getal.
   Past hij niet? Dan de noemers keer elkaar: elke breuk boven en onder × de noemer van de andere breuk. */
function gelijk(b1,b2){const big=Math.max(b1,b2),sm=Math.min(b1,b2);if(b1===b2)return {N:b1,fit:true,big,sm,q:1,r:0};
  const q=Math.floor(big/sm),r=big%sm;return r?{N:b1*b2,fit:false,big,sm,q,r}:{N:big,fit:true,big,sm,q,r}}
/* de tafel van de kleine noemer tot je bij de grote bent: 3, 6 */
const tafelRij=G=>{const a=[];for(let v=G.sm;;v+=G.sm){a.push(v);if(v>=G.big)break}return a.join(', ')};
const pastH=G=>'tafel van '+G.sm+': '+tafelRij(G)+(G.fit?' → '+G.big+' zit erin':' → '+G.big+' zit er niet in');
const pastTxt=G=>'Kun je van de kleine noemer '+G.sm+' de grote noemer '+G.big+' maken? Kijk in de tafel van '+G.sm+': '+tafelRij(G)+'. '+(G.fit?'Ja: '+G.sm+' × '+G.q+' = '+G.big+'.':'Nee, '+G.big+' zit er niet in.');
function gelijkTxt(b1,b2){if(b1===b2)return 'De noemers zijn al gelijk.';const G=gelijk(b1,b2);
  return pastTxt(G)+' '+(G.fit?'Doe de breuk met noemer '+G.sm+' boven en onder × '+G.q+'. De nieuwe noemer is <b>'+G.N+'</b>.'
    :'Doe de noemers keer elkaar: '+b1+' × '+b2+' = <b>'+G.N+'</b>. Doe elke breuk boven en onder × de noemer van de andere breuk.')}
/* noemer gemarkeerd (stap 1: kijk alleen naar de noemers) */
const frN=(a,b)=>'<span class="frc"><i>'+a+'</i><i class="nmh">'+b+'</i></span>';
const mixN=(w,a,b)=>(w?'<span class="whl">'+w+'</span>':'')+(a?frN(a,b):'')||'0';
/* plaatje met pijlen: a/b wordt (a × k)/(b × k), boven en onder dezelfde pijl */
function pijlSvg(a,b,k,lvl){lvl=lvl||2;const kop=(x,y,dx,dy)=>{const L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L,c=Math.cos(.45),n=Math.sin(.45),l=11;return '<path d="M'+(x-l*(ux*c-uy*n)).toFixed(1)+' '+(y-l*(ux*n+uy*c)).toFixed(1)+'L'+x+' '+y+'L'+(x-l*(ux*c+uy*n)).toFixed(1)+' '+(y-l*(uy*c-ux*n)).toFixed(1)+'" fill="none" stroke="#e8590c" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'};
  const boog=(y,cy,ly)=>'<path d="M82 '+y+'Q120 '+cy+' 158 '+y+'" fill="none" stroke="#e8590c" stroke-width="3"/>'+kop(158,y,38,y-cy)+'<text x="120" y="'+ly+'" class="pjk">× '+k+'</text>';
  const br=(x,t,n,c)=>'<text x="'+x+'" y="60" class="pjg" style="fill:'+c+'">'+t+'</text><path d="M'+(x-24)+' 72H'+(x+24)+'" stroke="'+c+'" stroke-width="3"/><text x="'+x+'" y="104" class="pjg" style="fill:'+c+'">'+n+'</text>';
  return '<svg class="fig pijl" viewBox="0 0 240 140" role="img" aria-label="'+a+' '+(FRN[b]?FRN[b][0]:'gedeeld door '+b)+': boven en onder keer '+k+'. Dat is '+a*k+' '+(FRN[b*k]?FRN[b*k][0]:'gedeeld door '+b*k)+'.">'+br(50,a,b,'#3a2412')+'<text x="120" y="82" class="pjg">=</text>'+br(190,lvl>1?a*k:'?',b*k,'#2b8a3e')+boog(94,130,136)+(lvl>1?boog(40,4,16):'')+'</svg>'}
/* stappenbalk boven de uitleg */
const stapBalk=(L,cur,skip)=>'<ol class="stapbalk" aria-label="Stappen">'+L.map((l,j)=>{const n=j+1;return '<li class="'+(skip&&n===2?'skip':n<cur?'done':n===cur?'on':'')+'"'+(n===cur?' aria-current="step"':'')+'><b>'+n+'</b> '+l+(skip&&n===2?' (niet nodig)':'')+'</li>'}).join('')+'</ol>';
const pijlen=(a1,b1,a2,b2,G)=>{const N=G.N;return '<div class="pijlen">'+(G.fit?(N/b1>1?pijlSvg(a1,b1,N/b1):pijlSvg(a2,b2,N/b2)):pijlSvg(a1,b1,b2)+pijlSvg(a2,b2,b1))+'</div>'};
/* 1/3 = (1 × 2)/(3 × 2) = 2/6 */
const frMul=(a,b,k)=>'<span class="fmul">'+frH(a,b)+' = '+frH(a+'<b> × '+k+'</b>',b+'<b> × '+k+'</b>')+' = '+frH(a*k,b*k)+'</span>';
const korter=(n,d)=>{if(!n||n>=d)return '';const g=ggd(n,d);return g>1?' Kun je het korter maken? Ja: '+frH(n,d)+' = '+frH(n/g,d/g)+'. Dat mag, maar het hoeft niet.':' Kun je het korter maken? Nee.'};
/* strook: n stukjes; cols = kleuren van de gekleurde stukjes (of {c,x:true} = doorgestreept). Meer dan n? Dan meer stroken. */
const FC={o:'#ffb37a',b:'#7fb2ff',g:'#8ce99a'};
function barS(n,cols,o){o=o||{};const m=Math.max(1,Math.ceil(cols.length/n)),W=260,bh=28,gap=8,pw=W/n;let h='';
  for(let r=0;r<m;r++){const y=4+r*(bh+gap);for(let i=0;i<n;i++){const c=cols[r*n+i],f=c?(c.c||c):'#fff';h+='<rect x="'+(2+i*pw).toFixed(1)+'" y="'+y+'" width="'+pw.toFixed(1)+'" height="'+bh+'" fill="'+f+'" stroke="#3a2412" stroke-width="2"/>';
      if(c&&c.x)h+='<path d="M'+(2+i*pw+5).toFixed(1)+' '+(y+5)+'L'+(2+(i+1)*pw-5).toFixed(1)+' '+(y+bh-5)+'M'+(2+(i+1)*pw-5).toFixed(1)+' '+(y+5)+'L'+(2+i*pw+5).toFixed(1)+' '+(y+bh-5)+'" stroke="#e03131" stroke-width="2.5"/>'}}
  return '<svg class="fig bar" viewBox="0 0 264 '+(8+m*(bh+gap)-gap)+'" role="img" aria-label="'+(o.aria||'Strook in '+n+' stukjes')+'">'+h+'</svg>'}
const frow=(lab,svg)=>'<div class="frow"><div class="frl">'+lab+'</div>'+svg+'</div>';
const fill=(n,c)=>Array(Math.max(0,n)).fill(c);
/* noemers gelijk maken, in kleine stappen (voor frPlan, mixPlan en cmpPlan). fig = met stroken */
function gelijkStappen(a1,b1,a2,b2,G,fig){const F=frH,N=G.N,x=a1*N/b1,y=a2*N/b2,st=[],sumN=frN(a1,b1)+' en '+frN(a2,b2),f0=fig?frow(F(a1,b1),barS(b1,fill(a1,FC.o)))+frow(F(a2,b2),barS(b2,fill(a2,FC.b))):'';
  st.push({stap:2,sum:sumN+'<div class="dv">tafel van '+G.sm+': '+tafelRij(G)+'</div>',fig:f0,txt:'<b>Stap 2</b>: maak de noemers gelijk. Kun je van de kleine noemer '+G.sm+' de grote noemer '+G.big+' maken? Kijk in de tafel van '+G.sm+': '+tafelRij(G)+'.'});
  if(G.fit){const first=b1===G.sm,sa=first?a1:a2,sb=G.sm,k=G.q,col=first?FC.o:FC.b;
    st.push({stap:2,sum:sumN+'<div class="dv">'+pastH(G)+'</div>',fig:f0,txt:'Ja: '+G.sm+' × '+k+' = '+G.big+'. Dan hoef je alleen '+F(sa,sb)+' te veranderen. De andere breuk blijft hetzelfde.'});
    st.push({stap:2,sum:'<div class="pijlen">'+pijlSvg(sa,sb,k,1)+'</div>',fig:f0,txt:'Maak van de noemer '+sb+' een '+G.big+': doe onder × '+k+'. '+sb+' × '+k+' = '+G.big+'.'});
    st.push({stap:2,sum:'<div class="pijlen">'+pijlSvg(sa,sb,k,2)+'</div>',fig:fig?frow(F(sa,sb),barS(sb,fill(sa,col)))+frow(F(sa*k,G.big),barS(G.big,fill(sa*k,col))):'',txt:'Doe boven ook × '+k+': '+sa+' × '+k+' = '+sa*k+'. Boven en onder altijd keer hetzelfde getal! Dus '+F(sa,sb)+' = '+F(sa*k,G.big)+'.'+(fig?' Kijk naar de stroken: het is even veel.':'')});
  }else{
    st.push({stap:2,sum:sumN+'<div class="dv">'+pastH(G)+'</div>',fig:f0,txt:'Nee, '+G.big+' zit er niet in. Doe dan de noemers keer elkaar: '+b1+' × '+b2+' = '+N+'. Beide breuken krijgen de noemer '+N+'.'});
    st.push({stap:2,sum:'<div class="pijlen">'+pijlSvg(a1,b1,b2)+'</div>',fig:fig?frow(F(a1,b1),barS(b1,fill(a1,FC.o)))+frow(F(x,N),barS(N,fill(x,FC.o))):'',txt:'Eerst '+F(a1,b1)+'. Onder × '+b2+': '+b1+' × '+b2+' = '+N+'. Boven ook × '+b2+': '+a1+' × '+b2+' = '+x+'. Dus '+F(a1,b1)+' = '+F(x,N)+'.'});
    st.push({stap:2,sum:'<div class="pijlen">'+pijlSvg(a2,b2,b1)+'</div>',fig:fig?frow(F(a2,b2),barS(b2,fill(a2,FC.b)))+frow(F(y,N),barS(N,fill(y,FC.b))):'',txt:'Dan '+F(a2,b2)+'. Onder × '+b1+': '+b2+' × '+b1+' = '+N+'. Boven ook × '+b1+': '+a2+' × '+b1+' = '+y+'. Dus '+F(a2,b2)+' = '+F(y,N)+'.'});
  }
  return st}
const stk=n=>n+(n===1?' stuk':' stukken');
/* stappen bij plus of min van twee breuken: 1 noemers gelijk? 2 noemers gelijk maken 3 plus of min met de tellers */
const LBL=op=>['Noemers gelijk?','Gelijk maken',(op==='+'?'Plus':'Min')+' met de tellers'];
function frPlan(a1,b1,a2,b2,op){const G=gelijk(b1,b2),N=G.N,x=a1*N/b1,y=a2*N/b2,pl=op==='+',s=pl?x+y:x-y,g=ggd(s,N),F=frH,opH=pl?' + ':' − ',W=pl?'plus':'min',st=[],skip=b1===b2;
  const bars=(p,q,r,t)=>frow(F(p,q),barS(q,fill(p,FC.o)))+frow(F(r,t),barS(t,fill(r,FC.b))),f0=bars(a1,b1,a2,b2),f1=bars(x,N,y,N),sum0=F(a1,b1)+opH+F(a2,b2),sum1=F(x,N)+opH+F(y,N);
  st.push({stap:1,sum:frN(a1,b1)+opH+frN(a2,b2)+' = ?',fig:f0,txt:'<b>Stap 1</b>: kijk eerst of de noemers (onder) gelijk zijn: '+b1+' en '+b2+'. '+(skip?'Ja, ze zijn gelijk. Stap 2 is niet nodig.':'Nee, ze zijn niet gelijk. Dan kun je nog geen '+W+' doen.')});
  if(!skip){gelijkStappen(a1,b1,a2,b2,G,true).forEach(t=>st.push(t));
    st.push({stap:2,sum:sum0+'<br>= '+sum1,fig:f1,txt:'Nu zijn de noemers gelijk: '+N+'. De som is nu '+sum1+'.'})}
  st.push({stap:3,sum:sum1+' = '+F('?',N),fig:f1,txt:'<b>Stap 3</b>: de noemer blijft '+N+'. Je hebt stukken van '+F(1,N)+'. Met de noemers doe je geen '+W+'.'});
  st.push({stap:3,sum:sum1+' = '+F(x+opH+y,N),fig:f1,txt:'Doe '+W+' met de tellers (boven): '+x+opH+y+' = '+s+'. '+(pl?stk(x)+' en '+stk(y)+' zijn samen '+stk(s)+'.':stk(x)+' min '+stk(y)+' is '+stk(s)+'.')});
  let fin=F(s,N),w=0,r=s,t='';
  if(s>N){w=Math.floor(s/N);r=s%N;fin=mixH(w,r,N);t=F(s,N)+' is meer dan 1 hele: '+F(s,N)+' = '+fin+'. '}
  else if(s===N){w=1;r=0;fin='1';t=F(s,N)+' is 1 hele. '}
  const r2=pl?barS(N,fill(x,FC.o).concat(fill(y,FC.b))):barS(N,fill(x,FC.o).map((c,i)=>i>=x-y?{c,x:true}:c));
  st.push({stap:4,sum:sum0+' = '+fin,fig:frow(F(s,N),r2),txt:t+'Klaar! '+sum0+' = <b>'+fin+'</b>.'+korter(r,N)});
  const tip=(skip?'De noemers zijn gelijk. ':gelijkTxt(b1,b2)+' Dan krijg je '+sum1+'. ')+'Doe '+W+' met de tellers: '+x+opH+y+' = '+s+'. De noemer blijft '+N+'.';
  return {st,labels:LBL(op),skip,ans:{w,n:r,d:N},N,x,y,s,g,G,tip}}
/* gemengde breuken: 1 eerst de hele getallen, 2 dan de breuken, 3 alles samen */
function mixPlan(w1,a1,b1,w2,a2,b2,op){const G=gelijk(b1,b2),N=G.N,x=a1*N/b1,y=a2*N/b2,F=frH,pl=op==='+',opH=pl?' + ':' − ',W=pl?'plus':'min',st=[],sum0=mixH(w1,a1,b1)+opH+mixH(w2,a2,b2),L=['Hele getallen','Breuken','Samen'];
  const Wh=pl?w1+w2:w1-w2,mixW=(w,a,b)=>'<span class="whl hl">'+w+'</span>'+(a?F(a,b):''),brH=(a,b)=>a?F(a,b):'0';
  st.push({stap:1,sum:mixW(w1,a1,b1)+opH+mixW(w2,a2,b2)+'<div class="dv">hele getallen: '+w1+opH+w2+' = '+Wh+'</div>',txt:'Een gemengde breuk is een heel getal met een breuk erbij. <b>Stap 1</b>: doe eerst '+W+' met de hele getallen: '+w1+opH+w2+' = '+Wh+'.'});
  const conv=a1&&a2&&b1!==b2;
  st.push({stap:2,sum:(a1?frN(a1,b1):'0')+opH+frN(a2,b2),txt:'<b>Stap 2</b>: nu de breuken: '+brH(a1,b1)+opH+F(a2,b2)+'. '+(!a1?'Er staat geen breuk bij '+w1+'. Dat is 0.':'Kijk of de noemers gelijk zijn: '+b1+' en '+b2+'. '+(conv?'Nee, ze zijn niet gelijk.':'Ja, ze zijn gelijk.'))});
  if(conv){gelijkStappen(a1,b1,a2,b2,G,false).forEach(t=>st.push(t));
    st.push({stap:2,sum:F(x,N)+opH+F(y,N),txt:'Nu zijn de noemers gelijk. De breuken zijn nu '+F(x,N)+opH+F(y,N)+'.'})}
  if(pl){const s=x+y;
    st.push({stap:2,sum:F(x,N)+' + '+F(y,N)+' = '+F(x+' + '+y,N)+' = '+F(s,N),txt:'Doe plus met de tellers: '+x+' + '+y+' = '+s+'. De noemer blijft '+N+'.'});
    let ex=0,r=s;
    if(s>=N){ex=Math.floor(s/N);r=s%N;st.push({stap:2,sum:F(s,N)+' = '+mixH(ex,r,N),txt:F(s,N)+' is meer dan 1 hele. '+F(N,N)+' is 1 hele. Dus '+F(s,N)+' = '+mixH(ex,r,N)+'.'})}
    const Wf=Wh+ex,deel=Wh+(ex?' + '+ex:'')+(r?' + '+F(r,N):'');
    st.push({stap:3,sum:deel+' = '+mixH(Wf,r,N),txt:'<b>Stap 3</b>: zet alles samen. De hele getallen: '+Wh+(ex?' + '+ex+' = '+Wf:'')+'. '+(r?'De breuk: '+F(r,N)+'. ':'')+'Samen: '+mixH(Wf,r,N)+'.'});
    st.push({stap:4,sum:sum0+' = '+mixH(Wf,r,N),txt:'Klaar! '+sum0+' = <b>'+mixH(Wf,r,N)+'</b>.'+korter(r,N)});
    return {st,labels:L,skip:false,ans:{w:Wf,n:r,d:N},tip:'Eerst de hele getallen: '+w1+' + '+w2+' = '+Wh+'. Dan de breuken: '+(conv?gelijkTxt(b1,b2)+' ':'')+F(x,N)+' + '+F(y,N)+' = '+F(s,N)+'. Zet alles samen.'}}
  let Wm=Wh,X=x;
  if(X<y){st.push({stap:2,sum:brH(X,N)+' − '+F(y,N),txt:'Kun je '+brH(X,N)+' − '+F(y,N)+' doen? Nee, '+X+' is kleiner dan '+y+'. Dan wissel je 1 hele in.'});
    st.push({stap:2,sum:'1 hele = '+F(N,N)+'<div class="dv">hele getallen: '+Wm+' − 1 = '+(Wm-1)+'</div>',txt:'Haal 1 hele weg bij de hele getallen: '+Wm+' − 1 = '+(Wm-1)+'. Die hele is '+F(N,N)+'. Doe die bij de breuk: '+(X?F(X,N)+' + ':'')+F(N,N)+' = '+F(X+N,N)+'.'});
    Wm--;X+=N;
    st.push({stap:2,sum:F(X,N)+' − '+F(y,N),txt:'Nu kan het wel: '+F(X,N)+' − '+F(y,N)+'.'})}
  const s=X-y;
  st.push({stap:2,sum:F(X,N)+' − '+F(y,N)+' = '+F(X+' − '+y,N)+' = '+F(s,N),txt:'Doe min met de tellers: '+X+' − '+y+' = '+s+'. De noemer blijft '+N+'.'});
  st.push({stap:3,sum:Wm+(s?' + '+F(s,N):'')+' = '+mixH(Wm,s,N),txt:'<b>Stap 3</b>: zet alles samen. De hele getallen: '+Wm+'. '+(s?'De breuk: '+F(s,N)+'. ':'')+'Samen: '+mixH(Wm,s,N)+'.'});
  st.push({stap:4,sum:sum0+' = '+mixH(Wm,s,N),txt:'Klaar! '+sum0+' = <b>'+mixH(Wm,s,N)+'</b>.'+korter(s,N)});
  return {st,labels:L,skip:false,ans:{w:Wm,n:s,d:N},tip:'Eerst de hele getallen: '+w1+' − '+w2+' = '+Wh+'. Dan de breuken: '+(conv?gelijkTxt(b1,b2)+' ':'')+(x<y?'De breuk is te klein: wissel 1 hele in. ':'')+'Doe min met de tellers. Zet alles samen.'}}
/* widget: stap voor stap. EX = lijst met [plan, verhaal] */
function frStep(box,EX){let i=0,k=0;
  const paint=()=>{const P=EX[i][0],n=P.st.length,S=P.st[k];
    box.innerHTML=(EX[i][1]?'<p class="center" style="margin:4px 0">'+EX[i][1]+'</p>':'')+(P.labels?stapBalk(P.labels,S.stap,P.skip):'')+'<div class="bigv frs">'+S.sum+'</div>'+(S.fig||'')+'<div class="say">'+S.txt+'</div>'
     +'<div class="row" style="justify-content:center">'+(k>0?'<button class="btn alt small" id="fs0" type="button">Opnieuw</button>':'')+'<button class="btn" id="fs" type="button">'+(k<n-1?'Volgende stap':'Nieuwe som')+'</button></div>';
    $('#fs',box).onclick=()=>{sfx('tap');if(k<n-1)k++;else{k=0;i=(i+1)%EX.length}paint()};if(k>0)$('#fs0',box).onclick=()=>{sfx('tap');k=0;paint()}};
  paint()}
/* vraag: breuk invullen (teller en noemer, eventueel helen). o.ans={w,n,d}; o.exact: precies deze noemer; o.simp: zo kort mogelijk */
function frQ(o){const A=o.ans,T=(A.w||0)+A.n/A.d;let B=null;
  const put=(w,n,d)=>{if(!B)return;if(o.mixed)$('.fw',B).value=w||'';$('.ft',B).value=n===''?'':n;$('.fd',B).value=d===''?'':d};
  return {key:o.key,type:'custom',text:o.text,say:o.say,fig:o.fig,tip:o.tip,show:o.show||mixH(A.w,A.n,A.d),
    mount(box,done){B=box;box.innerHTML='<div class="frin">'+(o.mixed?'<input class="fw" inputmode="numeric" maxlength="2" aria-label="Helen" placeholder="helen">':'')
      +'<div class="fst"><input class="ft" inputmode="numeric" maxlength="3" aria-label="Teller" placeholder="teller"><hr><input class="fd" inputmode="numeric" maxlength="3" aria-label="Noemer" placeholder="noemer"></div></div>'
      +'<div class="row" style="justify-content:center"><button class="btn" type="button">Controleer</button></div>'+(o.exact||o.simp?'':'<p class="note center">Je mag je antwoord ook korter schrijven.</p>');
      const go=()=>{const ws=o.mixed?$('.fw',box).value.trim():'',ts=$('.ft',box).value.trim(),ds=$('.fd',box).value.trim(),w=ws?parseInt(ws,10):0;
        if(o.mixed&&ws&&!ts&&!ds){if(isNaN(w)){fb('tip','Typ een getal.');return}done(Math.abs(w-T)<1e-9,w+' is niet goed. Probeer het nog een keer.');return}
        const n=parseInt(ts,10),d=parseInt(ds,10);if(isNaN(n)||isNaN(d)||isNaN(w)){fb('tip','Vul de teller en de noemer allebei in.');return}
        if(d<=0){fb('tip','De noemer kan geen 0 zijn.');return}
        const v=w+n/d,same=Math.abs(v-T)<1e-9;
        if(same&&o.exact&&!(n===A.n&&d===A.d&&!w)){done(false,'Dat is wel even groot. Maar gebruik de noemer '+A.d+'.');return}
        if(same&&o.simp&&ggd(n,d)>1){done(false,'Goed gerekend! Maar het kan nog korter. Deel teller en noemer door hetzelfde getal.');return}
        done(same,same?null:(o.err?o.err(w,n,d):null))};
      $('button',box).onclick=go;$$('input',box).forEach(inp=>inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}})},
    reveal(){put(A.w,A.n||'',A.n?A.d:'');if(B)$$('input',B).forEach(x=>x.disabled=true)},
    solve(g){if(!B)return;if(g)put(A.w,A.n||'',A.n?A.d:'');else put(A.w,(A.n||0)+1,A.d);$('button',B).click()}}}
/* ---------- hulp voor vragen ---------- */
/* noemers waarbij de kleine in de grote past (3 en 6) en noemers die je keer elkaar doet (3 en 5). Geen paren als 4 en 6: dan wordt de noemer te groot. */
const PFIT=[[2,4],[2,6],[3,6],[4,8],[2,8],[5,10],[3,9],[2,10],[4,12],[3,12]],PREST=[[2,3],[2,5],[3,4],[3,5],[2,7],[3,7],[4,5]],BPAIRS=PFIT.concat(PREST);
const frTip=P=>P.tip||P.st.map(s=>s.txt.replace(/(<br>)?Klaar!.*$/,'')).filter(Boolean).join(' ');
const sumH=(a1,b1,a2,b2,op)=>frH(a1,b1)+(op==='+'?' + ':' − ')+frH(a2,b2);
const sumSay=(a1,b1,a2,b2,op)=>frSay(a1,b1)+(op==='+'?' plus ':' min ')+frSay(a2,b2);
const noemErr=(a1,b1,a2,b2,op)=>(w,n,d)=>(d===b1+b2||(op==='−'&&d===Math.abs(b1-b2)&&b1!==b2))?'Let op: met de noemers reken je niet '+(op==='+'?'plus':'min')+'. Maak de noemers gelijk. Reken alleen met de tellers.':null;
function fsQ(key,a1,b1,a2,b2,op,o){o=o||{};const P=frPlan(a1,b1,a2,b2,op);
  return frQ(Object.assign({key,text:(o.pre||'')+'<div class="bigv frs">'+sumH(a1,b1,a2,b2,op)+' = ?</div>',say:(o.preSay||'')+sumSay(a1,b1,a2,b2,op),ans:P.ans,mixed:P.ans.w>0,tip:frTip(P),err:noemErr(a1,b1,a2,b2,op)},o))}
function fmQ(key,w1,a1,b1,w2,a2,b2,op,o){o=o||{};const P=mixPlan(w1,a1,b1,w2,a2,b2,op);
  return frQ(Object.assign({key,text:(o.pre||'')+'<div class="bigv frs">'+mixH(w1,a1,b1)+(op==='+'?' + ':' − ')+mixH(w2,a2,b2)+' = ?</div>',say:(o.preSay||'')+mixSay(w1,a1,b1)+(op==='+'?' plus ':' min ')+mixSay(w2,a2,b2),ans:P.ans,mixed:true,tip:frTip(P)},o))}
/* ---------- pizza en reep: stukken om te tikken (Wat is een breuk?, Vergelijken) ---------- */
const PC={on:'#ffb37a',on2:'#7fb2ff',off:'#fff',line:'#3a2412'};
const pcAttr=(o,i,on)=>o.tap?' data-i="'+i+'" class="pc" tabindex="0" role="button" aria-pressed="'+!!on+'" aria-label="Stuk '+(i+1)+(on?', gekleurd':'')+'"':'';
/* o.w = gewichten (oneerlijk verdeeld); zonder o.w zijn alle stukken even groot */
function pizzaSvg(n,on,o){o=o||{};const cx=80,cy=80,R=72,W=o.w||Array(n).fill(1),T=W.reduce((a,b)=>a+b,0),col=o.col||PC.on;let h='',ang=-Math.PI/2;
  if(n===1)h='<circle cx="80" cy="80" r="72" fill="'+(on[0]?col:PC.off)+'" stroke="'+PC.line+'" stroke-width="2.5"'+pcAttr(o,0,on[0])+'/>';
  else for(let i=0;i<n;i++){const a2=ang+2*Math.PI*W[i]/T,x1=cx+R*Math.cos(ang),y1=cy+R*Math.sin(ang),x2=cx+R*Math.cos(a2),y2=cy+R*Math.sin(a2),lg=(a2-ang)>Math.PI?1:0;
    h+='<path d="M'+cx+' '+cy+'L'+x1.toFixed(1)+' '+y1.toFixed(1)+'A'+R+' '+R+' 0 '+lg+' 1 '+x2.toFixed(1)+' '+y2.toFixed(1)+'Z" fill="'+(on[i]?col:PC.off)+'" stroke="'+PC.line+'" stroke-width="2.5" stroke-linejoin="round"'+pcAttr(o,i,on[i])+'/>';ang=a2}
  return '<svg class="fig pz'+(o.small?' sm':'')+'" viewBox="0 0 160 160" role="'+(o.tap?'group':'img')+'" aria-label="'+(o.aria||'Pizza in '+n+' stukken')+'">'+h+'</svg>'}
function reepSvg(n,on,o){o=o||{};const W=o.w||Array(n).fill(1),T=W.reduce((a,b)=>a+b,0),L=236,col=o.col||PC.on;let h='',x=2;
  for(let i=0;i<n;i++){const w=L*W[i]/T;h+='<rect x="'+x.toFixed(1)+'" y="2" width="'+w.toFixed(1)+'" height="56" fill="'+(on[i]?col:PC.off)+'" stroke="'+PC.line+'" stroke-width="2.5"'+pcAttr(o,i,on[i])+'/>';x+=w}
  return '<svg class="fig rp'+(o.small?' sm':'')+'" viewBox="0 0 240 60" role="'+(o.tap?'group':'img')+'" aria-label="'+(o.aria||'Reep in '+n+' stukken')+'">'+h+'</svg>'}
const shapeSvg=(kind,n,on,o)=>(kind==='reep'?reepSvg:pizzaSvg)(n,on,o);
const onArr=(n,k,rand)=>{let a=Array.from({length:n},(_,i)=>i<k);return rand?shuffle(a):a};
/* maakt de stukken in box klikbaar; cb(i) bij elke tik (ook met Enter of spatie) */
function tapPieces(box,cb){box.querySelectorAll('.pc').forEach(el=>{const go=()=>cb(+el.getAttribute('data-i'));el.addEventListener('click',go);el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}})})}
/* oneerlijk verdeeld: n stukken, het grootste stuk minstens 2 keer zo groot als het kleinste */
function oneerlijk(n){let w;do{w=Array.from({length:n},()=>pick([1,1,2,3]))}while(Math.max(...w)<2*Math.min(...w));return w}
/* vraag: kleur a van de n stukken */
function kleurQ(o){const n=o.n,a=o.a,kind=o.kind||'pizza';let B=null,on=Array(n).fill(false),dis=false;
  const paint=()=>{const f=$('.kfig',B);f.innerHTML=shapeSvg(kind,n,on,{tap:!dis,aria:'Tik op de stukken om ze te kleuren'});$('.kcnt',B).innerHTML='Gekleurd: <b>'+on.filter(Boolean).length+'</b> van de '+n+' stukken';if(!dis)tapPieces(f,i=>{sfx('tap');on[i]=!on[i];paint()})};
  return {key:o.key,type:'custom',text:o.text,say:o.say,tip:o.tip,show:o.show||(a+' van de '+n+' stukken kleuren'),
    mount(box,done){B=box;box.innerHTML='<div class="kfig center"></div><p class="kcnt center"></p><div class="row" style="justify-content:center"><button class="btn" type="button">Controleer</button></div>';paint();
      $('button',box).onclick=()=>{const k=on.filter(Boolean).length;if(!k){fb('tip','Tik eerst op de stukken die je wilt kleuren.');return}done(k===a,k===a?null:'Je hebt '+k+' stukken gekleurd. Dat is te '+(k<a?'weinig':'veel')+'.')}},
    reveal(){on=onArr(n,a);dis=true;if(B){paint();$('button',B).disabled=true}},
    solve(g){if(!B)return;on=onArr(n,g?a:(a<n?a+1:a-1));paint();$('button',B).click()}}}
/* groepjes: t dingen in k gelijke groepjes (rijen); de eerste a groepjes gekleurd */
function groepSvg(t,k,a,o){o=o||{};const c=t/k,s=24,W=c*s+16,H=k*(s+6)+4;let h='';
  for(let r=0;r<k;r++){const y=4+r*(s+6),on=r<a;h+='<rect x="2" y="'+y+'" width="'+(W-4)+'" height="'+s+'" rx="12" fill="'+(on?'#fff1e0':'#f4f1ec')+'" stroke="'+(on?'#e8590c':'#d6cfc4')+'" stroke-width="2"'+(o.tap?' data-i="'+r+'" class="pc" tabindex="0" role="button" aria-pressed="'+on+'" aria-label="Groepje '+(r+1)+'"':'')+'/>';
    for(let j=0;j<c;j++)h+='<circle cx="'+(8+s/2+j*s)+'" cy="'+(y+s/2)+'" r="8" fill="'+(on?'#e8590c':'#b8ab9a')+'" pointer-events="none"/>'}
  return '<svg class="fig grp" viewBox="0 0 '+W+' '+H+'" style="max-width:'+Math.min(320,Math.round(W*1.2))+'px" role="'+(o.tap?'group':'img')+'" aria-label="'+(o.aria||t+' in '+k+' groepjes van '+c)+'">'+h+'</svg>'}
/* vergelijken */
const teken=(x,y)=>Math.abs(x-y)<1e-9?'=':x<y?'<':'>';
const tekenH=t=>t==='<'?'&lt;':t==='>'?'&gt;':'=';
const tekenW=t=>t==='<'?'is minder dan':t==='>'?'is meer dan':'is even veel als';
/* stappen bij het vergelijken van twee breuken met verschillende noemers */
function cmpPlan(a1,b1,a2,b2){const G=gelijk(b1,b2),N=G.N,x=a1*N/b1,y=a2*N/b2,F=frH,st=[],T=teken(x,y);
  const bars=(p,q,r,t)=>frow(F(p,q),barS(q,fill(p,FC.o)))+frow(F(r,t),barS(t,fill(r,FC.b))),f0=bars(a1,b1,a2,b2),f1=bars(x,N,y,N);
  st.push({stap:1,sum:frN(a1,b1)+' ? '+frN(a2,b2),fig:f0,txt:'Welke breuk is het meest? <b>Stap 1</b>: kijk naar de noemers: '+b1+' en '+b2+'. Ze zijn niet gelijk. Dan kun je de stukken niet zomaar tellen.'});
  gelijkStappen(a1,b1,a2,b2,G,true).forEach(t=>st.push(t));
  st.push({stap:2,sum:F(x,N)+' ? '+F(y,N),fig:f1,txt:'Nu zijn de noemers gelijk: '+N+'. Alle stukken zijn nu even groot.'});
  st.push({stap:3,sum:F(x,N)+' '+tekenH(T)+' '+F(y,N),fig:f1,txt:'<b>Stap 3</b>: vergelijk de tellers: '+x+' en '+y+'. '+(T==='='?'Ze zijn even groot.':(T==='>'?x:y)+' is meer.')+' Dus '+F(a1,b1)+' '+tekenW(T)+' '+F(a2,b2)+'.'});
  return {st,labels:['Noemers gelijk?','Gelijk maken','Vergelijk de tellers'],skip:false,T,x,y,N}}
/* breuk in woorden: drie vierde, een half */
const NW=['nul','een','twee','drie','vier','vijf','zes','zeven','acht','negen','tien','elf','twaalf'];
const frWord=(k,n)=>n===2?(k===1?'een half':(NW[k]||k)+' halve'):(NW[k]||k)+' '+(FRN[n]?FRN[n][0]:'gedeeld door '+n);
/* ---------- vragen voor Breuken plus en Breuken min (op = '+' of '−') ---------- */
/* twee breuken (zo kort mogelijk) met noemers uit L; bij plus samen minder dan 1, bij min de eerste groter */
function paar(L,op){const p=pick(L),sw=pick([0,1]),b1=p[sw],b2=p[1-sw],a1=ri(1,b1-1),a2=ri(1,b2-1);if(ggd(a1,b1)>1||ggd(a2,b2)>1)return null;
  const v=op==='+'?a1/b1+a2/b2:a1/b1-a2/b2;return (op==='+'?v<1-1e-9:v>1e-9)?[a1,b1,a2,b2]:null}
const opW=op=>op==='+'?'plus':'min';
function bqs(op){const P=op==='+',twee=(b)=>{let a1,a2;if(P){a1=ri(1,b-2);a2=ri(1,b-1-a1)}else{a1=ri(2,b-1);a2=ri(1,a1-1)}return [a1,a2]};
  return {
  p_past:()=>{const Q=paar(PFIT,op);if(!Q)return null;const [a1,b1,a2,b2]=Q,G=gelijk(b1,b2);return numQ({key:'pp'+Q.join('.'),text:'<div class="bigv frs">'+sumH(a1,b1,a2,b2,op)+'</div>Maak van de noemer '+G.sm+' een '+G.big+'. Welk getal moet op de plek van het vraagteken?<div class="bigv">'+G.sm+' × ? = '+G.big+'</div>',say:sumSay(a1,b1,a2,b2,op)+'. Maak van de noemer '+G.sm+' een '+G.big+'. '+G.sm+' keer hoeveel is '+G.big+'?',ans:G.q,ex:'2',tip:'Tel in de tafel van '+G.sm+': '+tafelRij(G)+'. Dat is '+G.q+' keer. Dus '+G.sm+' × '+G.q+' = '+G.big+'.'})},
  p_welke:()=>{const Q=paar(PFIT,op);if(!Q)return null;const [a1,b1,a2,b2]=Q,G=gelijk(b1,b2),k=b1===G.sm?[a1,b1]:[a2,b2],g=b1===G.sm?[a2,b2]:[a1,b1];
    return mcT({key:'pw'+Q.join('.'),text:'<div class="bigv frs">'+sumH(a1,b1,a2,b2,op)+'</div>'+G.sm+' × '+G.q+' = '+G.big+'. Welke breuk doe je onder en boven × '+G.q+'?',say:sumSay(a1,b1,a2,b2,op)+'. '+G.sm+' keer '+G.q+' is '+G.big+'. Welke breuk doe je onder en boven keer '+G.q+'?',ans:frH(k[0],k[1])+' (noemer '+G.sm+')',wr:[frH(g[0],g[1])+' (noemer '+G.big+')','Allebei'],tip:'Alleen de breuk met de kleine noemer '+G.sm+'. Na × '+G.q+' is die noemer ook '+G.big+'. De andere breuk heeft al noemer '+G.big+'.'})},
  p_conv:()=>{const p=pick(PFIT),b=p[0],N=p[1],a=ri(1,b-1);if(ggd(a,b)>1)return null;const k=N/b;return frQ({key:'pc'+a+'.'+b+'.'+N,text:'Schrijf '+frH(a,b)+' met de noemer '+N+'.',say:'Schrijf '+frSay(a,b)+' met de noemer '+N+'.',ans:{w:0,n:a*k,d:N},exact:true,tip:b+' × '+k+' = '+N+'. Doe onder en boven × '+k+': '+frMul(a,b,k)+'.'})},
  p_mul:()=>{const p=pick(PFIT),b=p[0],N=p[1],a=ri(1,b-1);if(ggd(a,b)>1)return null;const k=N/b;return numQ({key:'pm'+a+'.'+b+'.'+N,text:'Welk getal moet op de plek van het vraagteken?<div class="bigv frs">'+frH(a,b)+' = '+frH('?',N)+'</div>',say:frSay(a,b)+' is hoeveel '+(FRN[N]?FRN[N][0]:'gedeeld door '+N)+'?',ans:a*k,ex:'4',tip:'Onder: '+b+' × '+k+' = '+N+'. Dus boven ook × '+k+': '+a+' × '+k+' = '+a*k+'.'})},
  p_som:()=>{const Q=paar(PFIT,op);return Q?fsQ('ps'+Q.join('.'),Q[0],Q[1],Q[2],Q[3],op):null},
  k_past:()=>{const Q=paar(pick([PFIT,PREST,PREST]),op);if(!Q)return null;const [a1,b1,a2,b2]=Q,G=gelijk(b1,b2);return mcT({key:'kp'+Q.join('.'),two:true,text:'<div class="bigv frs">'+sumH(a1,b1,a2,b2,op)+'</div>Kun je van de kleine noemer '+G.sm+' de grote noemer '+G.big+' maken?',say:sumSay(a1,b1,a2,b2,op)+'. Kun je van de kleine noemer '+G.sm+' de grote noemer '+G.big+' maken?',ans:G.fit?'Ja':'Nee',wr:[G.fit?'Nee':'Ja'],tip:'Kijk in de tafel van '+G.sm+': '+tafelRij(G)+'. '+(G.fit?'Daar zit '+G.big+' in.':'Daar zit '+G.big+' niet in.')})},
  k_wat:()=>{const Q=paar(PREST,op);if(!Q)return null;const [a1,b1,a2,b2]=Q,G=gelijk(b1,b2);return mcT({key:'kw'+Q.join('.'),text:'<div class="bigv frs">'+sumH(a1,b1,a2,b2,op)+'</div>Van de noemer '+G.sm+' kun je geen '+G.big+' maken. Wat doe je?',say:sumSay(a1,b1,a2,b2,op)+'. Van de noemer '+G.sm+' kun je geen '+G.big+' maken. Wat doe je?',ans:'De noemers keer elkaar: '+b1+' × '+b2+' = '+b1*b2+'. Elke breuk boven en onder × de noemer van de andere.',wr:['Alleen de breuk met noemer '+G.sm+' boven en onder × '+(G.q+1)+'.',(P?'Plus':'Min')+' met de noemers: '+b1+' '+op+' '+b2+'.','Niets. Je doet meteen '+(P?'plus':'min')+' met de tellers.'],tip:'Kun je van de kleine noemer de grote niet maken? Doe dan de noemers keer elkaar: '+b1+' × '+b2+' = '+b1*b2+'. Doe '+frH(a1,b1)+' boven en onder × '+b2+' en '+frH(a2,b2)+' boven en onder × '+b1+'.'})},
  k_N:()=>{const Q=paar(PREST,op);if(!Q)return null;const [a1,b1,a2,b2]=Q;return numQ({key:'kn'+Q.join('.'),text:'<div class="bigv frs">'+sumH(a1,b1,a2,b2,op)+'</div>Van de kleine noemer kun je de grote niet maken. Wat wordt de nieuwe noemer?',say:sumSay(a1,b1,a2,b2,op)+'. Van de kleine noemer kun je de grote niet maken. Wat wordt de nieuwe noemer?',ans:b1*b2,ex:'12',tip:'Doe de noemers keer elkaar: '+b1+' × '+b2+' = '+b1*b2+'.'})},
  k_conv:()=>{const p=pick(PREST),sw=pick([0,1]),b=p[sw],o=p[1-sw],a=ri(1,b-1);if(ggd(a,b)>1)return null;return frQ({key:'kc'+a+'.'+b+'.'+o,text:'Je rekent met '+frH(a,b)+' en een breuk met noemer '+o+'. Je doet de noemers keer elkaar. Hoe schrijf je '+frH(a,b)+' nu?',say:'Je rekent met '+frSay(a,b)+' en een breuk met noemer '+o+'. Je doet de noemers keer elkaar. Hoe schrijf je '+frSay(a,b)+' nu?',ans:{w:0,n:a*o,d:b*o},exact:true,tip:'Doe '+frH(a,b)+' boven en onder × '+o+', de noemer van de andere breuk: '+frMul(a,b,o)+'.'})},
  k_som:()=>{const Q=paar(PREST,op);return Q?fsQ('ks'+Q.join('.'),Q[0],Q[1],Q[2],Q[3],op):null},
  h_heel:()=>{const b=pick([3,4,5,6,8]),w1=ri(3,8),w2=ri(1,P?5:w1-1),[a1,a2]=twee(b),r=P?w1+w2:w1-w2;
    return numQ({key:'hh'+[w1,a1,w2,a2,b].join('.'),text:'<div class="bigv frs">'+mixH(w1,a1,b)+' '+op+' '+mixH(w2,a2,b)+'</div>Eerst de hele getallen. Hoeveel is '+w1+' '+op+' '+w2+'?',say:mixSay(w1,a1,b)+' '+opW(op)+' '+mixSay(w2,a2,b)+'. Eerst de hele getallen. Hoeveel is '+w1+' '+opW(op)+' '+w2+'?',ans:r,ex:'5',tip:'De hele getallen staan groot voor de breuken: '+w1+' en '+w2+'. '+w1+' '+op+' '+w2+' = '+r+'.'})},
  h_som:()=>{const b=ri(3,9),w1=ri(P?1:2,8),w2=ri(1,P?5:w1-1),[a1,a2]=twee(b);if(ggd(a1,b)>1||ggd(a2,b)>1)return null;return fmQ('hs'+[w1,a1,w2,a2,b].join('.'),w1,a1,b,w2,a2,b,op)},
  h_fit:()=>{const Q=paar(PFIT,op);if(!Q)return null;const w1=ri(P?1:2,8),w2=ri(1,P?5:w1-1);return fmQ('hf'+w1+'.'+w2+'.'+Q.join('.'),w1,Q[0],Q[1],w2,Q[2],Q[3],op)},
  h_rest:()=>{const Q=paar(PREST,op);if(!Q)return null;const w1=ri(P?1:2,6),w2=ri(1,P?4:w1-1);return fmQ('hr'+w1+'.'+w2+'.'+Q.join('.'),w1,Q[0],Q[1],w2,Q[2],Q[3],op)}}}
