/* ---------- breuken plus en min (zoals op breuken.nl: 1 gelijknamig maken, 2 tellers, 3 vereenvoudigen) ---------- */
const ggd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t}return a||1};
const FRN={2:['half','halve'],3:['derde'],4:['vierde'],5:['vijfde'],6:['zesde'],7:['zevende'],8:['achtste'],9:['negende'],10:['tiende'],11:['elfde'],12:['twaalfde'],14:['veertiende'],15:['vijftiende'],16:['zestiende'],18:['achttiende'],20:['twintigste'],21:['eenentwintigste'],24:['vierentwintigste'],30:['dertigste']};
/* voorlezen: 3 vierde, een half */
const frSay=(a,b)=>{if(b===2)return a===1?'een half':a+' halve';const w=FRN[b]?FRN[b][0]:'gedeeld door '+b;return (a===1?'een':a)+' '+w};
const mixSay=(w,a,b)=>(w?w+(a?' en ':''):'')+(a?frSay(a,b):'')||'0';
/* gemengd getal als html */
const mixH=(w,a,b)=>(w?'<span class="whl">'+w+'</span>':'')+(a?frH(a,b):'')||'0';
/* gelijknamig maken: past de kleinste noemer in de grootste? Zo niet: grootste × 2, × 3 ... */
function gelijk(b1,b2){const big=Math.max(b1,b2),sm=Math.min(b1,b2);let k=1;while((big*k)%sm!==0)k++;return {N:big*k,k,big,sm}}
function gelijkTxt(b1,b2){if(b1===b2)return 'De noemers zijn al gelijk.';const G=gelijk(b1,b2);let t='Past '+G.sm+' in '+G.big+'? '+(G.k===1?'Ja. ':'Nee. ');
  for(let k=2;k<=G.k;k++)t+='Probeer '+G.big+' × '+k+' = '+G.big*k+'. Past '+G.sm+' in '+G.big*k+'? '+(k===G.k?'Ja. ':'Nee. ');
  return t+'De nieuwe noemer is <b>'+G.N+'</b>.'}
/* strook: n stukjes; cols = kleuren van de gekleurde stukjes (of {c,x:true} = doorgestreept). Meer dan n? Dan meer stroken. */
const FC={o:'#ffb37a',b:'#7fb2ff',g:'#8ce99a'};
function barS(n,cols,o){o=o||{};const m=Math.max(1,Math.ceil(cols.length/n)),W=260,bh=28,gap=8,pw=W/n;let h='';
  for(let r=0;r<m;r++){const y=4+r*(bh+gap);for(let i=0;i<n;i++){const c=cols[r*n+i],f=c?(c.c||c):'#fff';h+='<rect x="'+(2+i*pw).toFixed(1)+'" y="'+y+'" width="'+pw.toFixed(1)+'" height="'+bh+'" fill="'+f+'" stroke="#3a2412" stroke-width="2"/>';
      if(c&&c.x)h+='<path d="M'+(2+i*pw+5).toFixed(1)+' '+(y+5)+'L'+(2+(i+1)*pw-5).toFixed(1)+' '+(y+bh-5)+'M'+(2+(i+1)*pw-5).toFixed(1)+' '+(y+5)+'L'+(2+i*pw+5).toFixed(1)+' '+(y+bh-5)+'" stroke="#e03131" stroke-width="2.5"/>'}}
  return '<svg class="fig bar" viewBox="0 0 264 '+(8+m*(bh+gap)-gap)+'" role="img" aria-label="'+(o.aria||'Strook in '+n+' stukjes')+'">'+h+'</svg>'}
const frow=(lab,svg)=>'<div class="frow"><div class="frl">'+lab+'</div>'+svg+'</div>';
const fill=(n,c)=>Array(Math.max(0,n)).fill(c);
/* stappen bij plus of min van twee breuken */
function frPlan(a1,b1,a2,b2,op){const N=b1===b2?b1:gelijk(b1,b2).N,k1=N/b1,k2=N/b2,x=a1*k1,y=a2*k2,s=op==='+'?x+y:x-y,g=ggd(s,N),ss=s/g,sn=N/g,F=frH,opH=op==='+'?' + ':' − ',st=[];
  const f0=frow(F(a1,b1),barS(b1,fill(a1,FC.o)))+frow(F(a2,b2),barS(b2,fill(a2,FC.b))),sum0=F(a1,b1)+opH+F(a2,b2);
  st.push({sum:sum0,fig:f0,txt:op==='+'?'Je telt twee breuken op. Volg de 3 stappen.':'Je haalt een breuk van een andere breuk af. Volg de 3 stappen.'});
  if(b1===b2)st.push({sum:sum0,fig:f0,txt:'<b>Stap 1</b>: zijn de noemers gelijk? Ja, allebei '+b1+'. Je kunt meteen verder.'});
  else{st.push({sum:sum0,fig:f0,txt:'<b>Stap 1</b>: zijn de noemers gelijk? Nee. Maak ze gelijk. '+gelijkTxt(b1,b2)});
    st.push({sum:F(x,N)+opH+F(y,N),fig:frow(F(x,N),barS(N,fill(x,FC.o)))+frow(F(y,N),barS(N,fill(y,FC.b))),
      txt:(k1>1?F(a1,b1)+' = '+F(x,N)+'. Teller en noemer × '+k1+'. ':F(a1,b1)+' houdt noemer '+N+'. ')+(k2>1?F(a2,b2)+' = '+F(y,N)+'. Teller en noemer × '+k2+'.':F(a2,b2)+' houdt noemer '+N+'.')})}
  const r2=op==='+'?barS(N,fill(x,FC.o).concat(fill(y,FC.b))):barS(N,fill(x,FC.o).map((c,i)=>i>=x-y?{c,x:true}:c));
  st.push({sum:F(x,N)+opH+F(y,N)+' = '+F(s,N),fig:frow(F(s,N),r2),txt:'<b>Stap 2</b>: '+(op==='+'?'tel de tellers op: '+x+' + '+y+' = '+s:'trek de tellers af: '+x+' − '+y+' = '+s)+'. De noemer blijft '+N+'.'});
  let t='<b>Stap 3</b>: kun je vereenvoudigen? ',fin=F(s,N),w=0,r=ss;
  if(g>1){t+='Ja. Deel teller en noemer door '+g+': '+F(s,N)+' = '+F(ss,sn)+'. ';fin=F(ss,sn)}else t+='Nee, het kan niet korter. ';
  if(ss>sn){w=Math.floor(ss/sn);r=ss%sn;t+='De teller is groter dan de noemer. Haal de helen eruit: '+F(ss,sn)+' = '+mixH(w,r,sn)+'. ';fin=mixH(w,r,sn)}
  else if(ss===sn){w=1;r=0;t+=F(ss,sn)+' is 1 hele. ';fin='1'}
  st.push({sum:sum0+' = '+fin,fig:frow(fin,barS(sn,fill(ss,FC.g))),txt:t+'<br>Klaar! '+sum0+' = <b>'+fin+'</b>.'});
  return {st,ans:{w,n:r,d:sn},N,x,y,s,g}}
/* stappen bij plus of min met helen (gemengde getallen) */
function mixPlan(w1,a1,b1,w2,a2,b2,op){const N=b1===b2?b1:gelijk(b1,b2).N,x=a1*N/b1,y=a2*N/b2,F=frH,st=[],sum0=mixH(w1,a1,b1)+(op==='+'?' + ':' − ')+mixH(w2,a2,b2);
  st.push({sum:sum0,txt:op==='+'?'Tel de helen op. Tel de breuken op. Dan maak je het mooi.':'Haal de helen eraf. Haal de breuken eraf. Lukt dat niet? Wissel een hele in.'});
  let W1=w1,X=x;
  if(b1!==b2&&a1&&a2)st.push({sum:mixH(w1,x,N)+(op==='+'?' + ':' − ')+mixH(w2,y,N),txt:'Maak de breuken eerst gelijknamig. '+gelijkTxt(b1,b2)});
  if(op==='+'){const W=w1+w2,s=x+y;st.push({sum:mixH(W,0,N)+' + '+F(s,N),txt:'Tel de helen op: '+w1+' + '+w2+' = '+W+'. Tel de breuken op: '+(x?F(x,N):'0')+' + '+F(y,N)+' = '+F(s,N)+'.'});
    let Wf=W,sf=s;if(s>=N){Wf=W+Math.floor(s/N);sf=s%N;st.push({sum:mixH(Wf,sf,N),txt:F(s,N)+' is meer dan 1 hele: '+F(s,N)+' = '+mixH(Math.floor(s/N),sf,N)+'. Tel die hele erbij: '+W+' + '+Math.floor(s/N)+' = '+Wf+'.'})}
    const g=ggd(sf,N),fin=mixH(Wf,sf/g,N/g);if(g>1&&sf)st.push({sum:fin,txt:'Vereenvoudig: deel teller en noemer door '+g+'. '+F(sf,N)+' = '+F(sf/g,N/g)+'.'});
    st[st.length-1].txt+='<br>Klaar! '+sum0+' = <b>'+fin+'</b>.';return {st,ans:{w:Wf,n:sf/g,d:N/g}}}
  if(X<y){st.push({sum:mixH(W1-1,X+N,N)+' − '+mixH(w2,y,N),txt:'Kun je '+(X?F(X,N):'0')+' − '+F(y,N)+' doen? Nee, '+(X?F(X,N):'0')+' is te klein. Wissel 1 hele in: 1 hele = '+F(N,N)+'. '+mixH(W1,X,N)+' wordt '+mixH(W1-1,X+N,N)+'.'});W1--;X+=N}
  const W=W1-w2,s=X-y;st.push({sum:mixH(W,s,N),txt:'Haal de helen eraf: '+W1+' − '+w2+' = '+W+'. Haal de breuken eraf: '+F(X,N)+' − '+F(y,N)+' = '+(s?F(s,N):'0')+'.'});
  const g=ggd(s,N),fin=mixH(W,s/g,N/g);if(g>1&&s)st.push({sum:fin,txt:'Vereenvoudig: deel teller en noemer door '+g+'. '+F(s,N)+' = '+F(s/g,N/g)+'.'});
  st[st.length-1].txt+='<br>Klaar! '+sum0+' = <b>'+fin+'</b>.';return {st,ans:{w:W,n:s/g,d:N/g}}}
/* widget: stap voor stap. EX = lijst met [plan, verhaal] */
function frStep(box,EX){let i=0,k=0;
  const paint=()=>{const P=EX[i][0],n=P.st.length,S=P.st[k];
    box.innerHTML=(EX[i][1]?'<p class="center" style="margin:4px 0">'+EX[i][1]+'</p>':'')+'<div class="bigv frs">'+S.sum+'</div>'+(S.fig||'')+'<div class="say">'+S.txt+'</div>'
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
const BPAIRS=[[2,4],[2,6],[3,6],[4,8],[2,8],[5,10],[3,9],[2,3],[3,4],[2,5],[4,6],[6,8],[3,5],[4,10],[2,10],[4,12],[3,12]];
const frTip=P=>P.st.slice(1).map(s=>s.txt.replace(/<br>Klaar!.*$/,'')).join(' ');
const sumH=(a1,b1,a2,b2,op)=>frH(a1,b1)+(op==='+'?' + ':' − ')+frH(a2,b2);
const sumSay=(a1,b1,a2,b2,op)=>frSay(a1,b1)+(op==='+'?' plus ':' min ')+frSay(a2,b2);
const noemErr=(a1,b1,a2,b2,op)=>(w,n,d)=>(d===b1+b2||(op==='−'&&d===Math.abs(b1-b2)&&b1!==b2))?'Let op: met de noemers reken je niet '+(op==='+'?'plus':'min')+'. Maak de noemers gelijk. Reken alleen met de tellers.':null;
function fsQ(key,a1,b1,a2,b2,op,o){o=o||{};const P=frPlan(a1,b1,a2,b2,op);
  return frQ(Object.assign({key,text:(o.pre||'')+'<div class="bigv frs">'+sumH(a1,b1,a2,b2,op)+' = ?</div>',say:(o.preSay||'')+sumSay(a1,b1,a2,b2,op),ans:P.ans,mixed:P.ans.w>0,tip:frTip(P),err:noemErr(a1,b1,a2,b2,op)},o))}
function fmQ(key,w1,a1,b1,w2,a2,b2,op,o){o=o||{};const P=mixPlan(w1,a1,b1,w2,a2,b2,op);
  return frQ(Object.assign({key,text:(o.pre||'')+'<div class="bigv frs">'+mixH(w1,a1,b1)+(op==='+'?' + ':' − ')+mixH(w2,a2,b2)+' = ?</div>',say:(o.preSay||'')+mixSay(w1,a1,b1)+(op==='+'?' plus ':' min ')+mixSay(w2,a2,b2),ans:P.ans,mixed:true,tip:frTip(P)},o))}
