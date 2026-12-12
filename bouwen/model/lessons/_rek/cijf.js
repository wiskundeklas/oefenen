/* ---------- cijferen: onder elkaar rekenen (plus, min, keer), ook met een komma ---------- */
const CC={D:'#6741d9',H:'#2a6fdb',T:'#1a9a62',E:'#e8870a',t:'#9c36b5',h:'#c2255c'};
const CN={D:'duizendtallen',H:'honderdtallen',T:'tientallen',E:'eenheden',t:'tienden',h:'honderdsten'};
const Cap=s=>s[0].toUpperCase()+s.slice(1);
const CN1={D:'duizendtal',H:'honderdtal',T:'tiental',E:'eenheid',t:'tiende',h:'honderdste'};
/* kolommen: w hele cijfers, dec cijfers na de komma */
const colsFor=(w,dec)=>['D','H','T','E'].slice(4-w).concat(dec?['t','h'].slice(0,dec):[]);
const fz0=(X,w,dec)=>dec?X.map((v,i)=>v===''&&i>=w-dec-1?'0':v):X;
const digs=(n,w)=>{const s=String(n);return Array(Math.max(0,w-s.length)).fill('').concat(s.split(''))};
/* tabel tekenen. o.cols, o.rows=[{d:[cijfers],op:'+',cls}], o.carry={i:'1'}, o.strike={i:'6'} (bovenste rij: cijfer doorgestreept, nieuw cijfer erboven),
   o.lend={i:true} (bovenste rij: er komt 10 bij), o.lines=[na rij-index], o.hl=kolom, o.dec=aantal na de komma, o.res=[cijfers of ''] */
function cijf(o){const C=o.cols,n=C.length,dec=o.dec||0,ci=n-dec,cell=(v,i,ex)=>'<td class="'+(o.hl===i?'hl ':'')+(ex||'')+'"'+(v==='?'?' data-q="1"':'')+'>'+(v===''||v==null?'':v)+'</td>',
    comma=(k,rs)=>dec&&k===ci?'<td class="cm">'+(o.noComma||rs==='x'||(rs===true&&o.resComma===false)?'':',')+'</td>':'';
  const rowH=(r,ri)=>'<tr'+(r.cls?' class="'+r.cls+'"':'')+'><td class="op">'+(r.op||'')+'</td>'+C.map((c,i)=>{let v=r.d[i];
      if(ri===0&&o.strike&&o.strike[i]!=null)v='<span class="sk"><s>'+v+'</s><b>'+o.strike[i]+'</b></span>';
      if(ri===0&&o.lend&&o.lend[i])v='<span class="ld">1</span>'+v;
      if(o.sup&&o.sup[ri+','+i])v='<span class="sp">'+o.sup[ri+','+i]+'</span>'+(v==null?'':v);
      return comma(i,r.cls==='rs')+cell(v,i,((o.mark&&o.mark[ri+','+i])?'mk ':'')+((o.pad&&o.pad[ri+','+i])?'pd':''))}).join('')+'</tr>';
  let h='<div class="cijw"><table class="cij" role="img" aria-label="'+(o.aria||'Som onder elkaar')+'"><tr class="hd"><td></td>'+C.map((c,i)=>comma(i,'x')+'<td style="color:'+CC[c]+'">'+c+'</td>').join('')+'</tr>';
  h+='<tr class="cy"><td></td>'+C.map((c,i)=>comma(i,'x')+'<td>'+(o.carry&&o.carry[i]?o.carry[i]:'')+'</td>').join('')+'</tr>';
  o.rows.forEach((r,ri)=>{h+=rowH(r,ri);if(o.lines&&o.lines.includes(ri))h+='<tr class="ln"><td></td>'+C.map((c,i)=>comma(i,'x')+'<td></td>').join('')+'</tr>'});
  return h+'</table></div>'}
/* ---------- stappen bij plus ---------- */
function addPlan(a,b,dec){dec=dec||0;const s=a+b,w=Math.max(String(a).length,String(b).length,String(s).length,dec+1),C=colsFor(w-dec,dec),A=fz0(digs(a,w),w,dec),B=fz0(digs(b,w),w,dec),R=Array(w).fill(''),car={},st=[];let c=0;
  const F=v=>nf(v/Math.pow(10,dec)),txt0='Zet de getallen recht onder elkaar'+(dec?', komma onder komma':'')+'. Begin rechts, bij de '+CN[C[w-1]]+'.';
  st.push({res:R.slice(),car:Object.assign({},car),hl:null,txt:txt0});
  for(let i=w-1;i>=0;i--){const da=+A[i]||0,db=+B[i]||0;if(A[i]===''&&B[i]===''&&!c)break;const t=da+db+c;R[i]=String(t%10);
    const parts=[A[i]!==''?da:null,B[i]!==''?db:null,c||null].filter(v=>v!=null);let tx='<b>'+CN[C[i]][0].toUpperCase()+CN[C[i]].slice(1)+'</b>: '+(parts.length>1?parts.join(' + ')+' = '+t+'. ':'alleen een '+t+'. ');
    if(t>=10&&i>0){tx+='Schrijf <b>'+t%10+'</b>. Onthoud <b>1</b>: zet hem boven de '+CN[C[i-1]]+'.';c=1;car[i-1]='1'}else{tx+='Schrijf <b>'+t+'</b>.';if(t>=10&&i===0)R[i]=String(t);c=0}
    st.push({res:R.slice(),car:Object.assign({},car),hl:i,rc:dec&&i<w-dec,txt:tx});
    if(dec&&i===w-dec)st.push({res:R.slice(),car:Object.assign({},car),hl:null,rc:true,txt:'<b>Komma</b>: zet de komma in het antwoord. Recht onder de andere komma\'s.'})}
  st[st.length-1].txt+='<br>Klaar! '+F(a)+' + '+F(b)+' = <b>'+F(s)+'</b>.';
  return {C,A,B,st,ans:s,dec,op:'+'}}
/* ---------- stappen bij min (met lenen) ---------- */
function subPlan(a,b,dec){dec=dec||0;const w=Math.max(String(a).length,dec+1),C=colsFor(w-dec,dec),A0=fz0(digs(a,w),w,dec),B=fz0(digs(b,w),w,dec),minL=Math.max(String(a-b).length,dec+1),T=A0.map(x=>+x||0),R=Array(w).fill(''),strike={},lend={},st=[];
  const F=v=>nf(v/Math.pow(10,dec));
  st.push({res:R.slice(),strike:{},lend:{},hl:null,txt:'Zet de getallen recht onder elkaar'+(dec?', komma onder komma':'')+'. Het grootste getal boven. Begin rechts, bij de '+CN[C[w-1]]+'.'});
  for(let i=w-1;i>=0;i--){const db=+B[i]||0;let tx='';
    if(T[i]<db){let j=i-1;while(j>=0&&T[j]===0)j--;
      tx='<b>'+CN[C[i]][0].toUpperCase()+CN[C[i]].slice(1)+'</b>: '+T[i]+' − '+db+' kan niet. '+(j===i-1?'Leen 1 '+CN1[C[i-1]]+' van de buurman: ':'De buurman heeft 0. Leen verder naar links: ');
      for(let k=j;k<i;k++){const old=T[k];T[k]=k===j?T[k]-1:9;strike[k]=String(T[k]);tx+=(k===j?'de ':'De ')+old+' wordt '+T[k]+'. '}
      T[i]+=10;lend[i]=true;tx+='De '+(T[i]-10)+' wordt '+T[i]+'. '}
    else tx='<b>'+CN[C[i]][0].toUpperCase()+CN[C[i]].slice(1)+'</b>: ';
    const d=T[i]-db,lead=i<w-minL;R[i]=lead?'':String(d);
    tx+=(B[i]===''&&!lend[i]?'er staat '+(strike[i]!=null?'nu ':'')+T[i]+'. ':T[i]+' − '+db+' = '+d+'. ')+(lead?'Een 0 vooraan schrijf je niet.':'Schrijf <b>'+d+'</b>.');
    st.push({res:R.slice(),strike:Object.assign({},strike),lend:Object.assign({},lend),hl:i,rc:dec&&i<w-dec,txt:tx});
    if(dec&&i===w-dec)st.push({res:R.slice(),strike:Object.assign({},strike),lend:Object.assign({},lend),hl:null,rc:true,txt:'<b>Komma</b>: zet de komma in het antwoord. Recht onder de andere komma\'s.'})}
  st[st.length-1].txt+='<br>Klaar! '+F(a)+' − '+F(b)+' = <b>'+F(a-b)+'</b>.';
  return {C,A:A0,B,st,ans:a-b,dec,op:'−'}}
/* ---------- stappen bij keer: getal × één cijfer ---------- */
function mulPlan(a,m){const p=a*m,w=Math.max(String(a).length,String(p).length),C=colsFor(w,0),A=digs(a,w),B=digs(m,w),R=Array(w).fill(''),car={},st=[];let c=0;
  st.push({res:R.slice(),car:{},txt:'Zet de getallen recht onder elkaar. Het kleinste getal onder. Begin rechts, bij de eenheden.'});
  const la=String(a).length;
  for(let i=w-1;i>=w-la;i--){const d=+A[i],t=d*m+c,mk={};mk['0,'+i]=1;mk['1,'+(w-1)]=1;let tx='<b>'+Cap(CN[C[i]])+'</b>: '+m+' × '+d+' = '+d*m+(c?'. Plus '+c+' = '+t:'')+'. ';
    if(i===w-la){const s=String(t);for(let k=0;k<s.length;k++){R[i-s.length+1+k]=s[k];mk['2,'+(i-s.length+1+k)]=1}tx+='Dit is de laatste: schrijf <b>'+t+'</b>.';c=0}
    else{R[i]=String(t%10);mk['2,'+i]=1;c=Math.floor(t/10);if(c){car[i-1]=String(c);tx+='Schrijf <b>'+t%10+'</b>. Onthoud <b>'+c+'</b>.'}else tx+='Schrijf <b>'+t+'</b>.'}
    st.push({res:R.slice(),car:Object.assign({},car),mark:mk,txt:tx})}
  st[st.length-1].txt+='<br>Klaar! '+m+' × '+a+' = <b>'+p+'</b>.';
  return {C,A,B,st,ans:p,op:'×'}}
/* ---------- stappen bij keer: twee cijfers × twee cijfers (3 stappen, cijfer voor cijfer) ---------- */
function mul2Plan(a,b){const bE=b%10,bT=Math.floor(b/10),p1=a*bE,p2=a*bT*10,p=a*b,w=Math.max(String(p).length,String(p2).length,String(a).length),C=colsFor(w,0),st=[],la=String(a).length;
  const A=digs(a,w),B=digs(b,w),P1=Array(w).fill(''),P2=Array(w).fill(''),RS=Array(w).fill('');
  const snap=(n,o)=>Object.assign({rows:[A,B,P1.slice(),P2.slice(),RS.slice()].slice(0,n)},o);
  st.push(snap(2,{txt:'Zet de getallen recht onder elkaar. Je rekent in 3 stappen. Eerst keer de '+bE+'. Dan keer de '+bT+'0. Dan tel je op.'}));
  let c=0,car={};
  for(let i=w-1;i>=w-la;i--){const d=+A[i],t=d*bE+c,mk={};mk['0,'+i]=1;mk['1,'+(w-1)]=1;let tx=(i===w-1?'<b>Stap 1: keer de '+bE+'.</b> ':'')+bE+' × '+d+' = '+d*bE+(c?'. Plus '+c+' = '+t:'')+'. ';
    if(i===w-la){const s=String(t);for(let k=0;k<s.length;k++){P1[i-s.length+1+k]=s[k];mk['2,'+(i-s.length+1+k)]=1}tx+='Schrijf <b>'+t+'</b>.';c=0}
    else{P1[i]=String(t%10);mk['2,'+i]=1;c=Math.floor(t/10);if(c){car[i-1]=String(c);tx+='Schrijf <b>'+t%10+'</b>. Onthoud <b>'+c+'</b>.'}else tx+='Schrijf <b>'+t+'</b>.'}
    st.push(snap(3,{car:Object.assign({},car),mark:mk,txt:tx}))}
  car={};P2[w-1]='0';const m0={};m0['3,'+(w-1)]=1;m0['1,'+(w-2)]=1;
  st.push(snap(4,{mark:m0,txt:'<b>Stap 2: keer de '+bT+'0.</b> Je doet keer '+bT+'0, niet keer '+bT+'. Zet daarom eerst een <b>0</b> bij de eenheden.'}));
  for(let j=w-1;j>=w-la;j--){const d=+A[j],t=d*bT+c,col=j-1,mk={};mk['0,'+j]=1;mk['1,'+(w-2)]=1;let tx=bT+' × '+d+' = '+d*bT+(c?'. Plus '+c+' = '+t:'')+'. ';
    if(j===w-la){const s=String(t);for(let k=0;k<s.length;k++){P2[col-s.length+1+k]=s[k];mk['3,'+(col-s.length+1+k)]=1}tx+='Schrijf <b>'+t+'</b>.';c=0}
    else{P2[col]=String(t%10);mk['3,'+col]=1;c=Math.floor(t/10);if(c){car[j-1]=String(c);tx+='Schrijf <b>'+t%10+'</b>. Onthoud <b>'+c+'</b>.'}else tx+='Schrijf <b>'+t+'</b>.'}
    st.push(snap(4,{car:Object.assign({},car),mark:mk,txt:tx}))}
  c=0;const Q1=digs(p1,w),Q2=digs(p2,w),sup={};
  for(let i=w-1;i>=0;i--){const x=+Q1[i]||0,y=+Q2[i]||0;if(Q1[i]===''&&Q2[i]===''&&!c)break;const t=x+y+c;
    const pa=[Q1[i]!==''?x:null,Q2[i]!==''?y:null,c||null].filter(v=>v!=null);let tx=(i===w-1?'<b>Stap 3: tel op.</b> ':'')+'<b>'+Cap(CN[C[i]])+'</b>: '+(pa.length>1?pa.join(' + ')+' = '+t+'. ':'alleen een '+t+'. ');
    if(t>=10&&i>0){RS[i]=String(t%10);sup['2,'+(i-1)]='1';tx+='Schrijf <b>'+t%10+'</b>. Onthoud <b>1</b>.';c=1}else{RS[i]=String(t);tx+='Schrijf <b>'+t+'</b>.';c=0}
    st.push(snap(5,{hl:i,sup:Object.assign({},sup),txt:tx}))}
  st[st.length-1].txt+='<br>Klaar! '+a+' × '+b+' = <b>'+p+'</b>.';
  return {C,st,ans:p,A,B,P1:Q1,P2:Q2,RS:digs(p,w),w,p1,p2,bE,bT,mul2:true}}
const mul2Tip=P=>'Stap 1: '+P.bE+' × '+(+P.A.join(''))+' = '+P.p1+'. Stap 2: '+P.bT+'0 × '+(+P.A.join(''))+' = '+P.p2+' (eerst een 0 bij de eenheden). Stap 3: '+P.p1+' + '+P.p2+' = '+P.ans+'.';
/* tabel bij een stap */
function planTable(P,k,o){o=o||{};const S=P.st[k];
  if(P.rows||S.rows){const rows=S.rows.map((d,i)=>({d,op:i===1?'×':i===3?'+':'',cls:i===4?'rs':''}));return cijf({cols:P.C,rows,lines:[1].concat(S.rows.length>=5?[3]:[]),carry:S.car,mark:S.mark,hl:S.hl,sup:S.sup,aria:'Keersom onder elkaar'})}
  return cijf({cols:P.C,dec:P.dec,rows:[{d:P.A},{d:P.B,op:P.op},{d:S.res,cls:'rs'}],lines:[1],carry:S.car,strike:S.strike,lend:S.lend,hl:S.hl,mark:S.mark,pad:P.pad,resComma:P.dec?!!S.rc:undefined,noComma:false,aria:o.aria})}
/* widget: een som stap voor stap. EX = lijst met [plan, verhaal] */
function cijfStep(box,EX){let i=0,k=0;
  const paint=()=>{const P=EX[i][0],n=P.st.length;
    box.innerHTML=(EX[i][1]?'<p class="center" style="margin:4px 0">'+EX[i][1]+'</p>':'')+planTable(P,k)+'<div class="say">'+P.st[k].txt+'</div>'
     +'<div class="row" style="justify-content:center">'+(k>0?'<button class="btn alt small" id="cs0" type="button">Opnieuw</button>':'')+'<button class="btn" id="cs" type="button">'+(k<n-1?'Volgende stap':'Nieuwe som')+'</button></div>';
    $('#cs',box).onclick=()=>{sfx('tap');if(k<n-1)k++;else{k=0;i=(i+1)%EX.length}paint()};if(k>0)$('#cs0',box).onclick=()=>{sfx('tap');k=0;paint()}};
  paint()}
/* de som onder elkaar zonder antwoord (voor vragen) */
function cijfQ(P,o){o=o||{};if(P.rows||P.RS)return cijf({cols:P.C,rows:[{d:P.A},{d:P.B,op:'×'},{d:Array(P.w).fill('')}],lines:[1],aria:'Keersom onder elkaar'});
  return cijf({cols:P.C,dec:P.dec,rows:[{d:P.A},{d:P.B,op:P.op},{d:Array(P.C.length).fill(''),cls:'rs'}],lines:[1],pad:o.pad===false?null:P.pad,noComma:!!o.noComma,aria:'Som onder elkaar'})}
/* uitleg in de tip: alle stappen kort */
const planTip=P=>P.st.slice(1).map(s=>s.txt.replace(/<br>Klaar!.*$/,'').replace(/<[^>]+>/g,'')).join(' ');
/* ---------- plus en min met kommagetallen: komma onder komma, aanvullen met nullen ---------- */
const decInfo=x=>{const t=String(x).replace('.',','),p=t.split(',');return {s:t,d:(p[1]||'').length}};
function decWrap(x,y,op){const X=decInfo(x),Y=decInfo(y),dec=Math.max(X.d,Y.d,1),sc=v=>Math.round(parseFloat(String(v).replace(',','.'))*Math.pow(10,dec));
  const P=op==='+'?addPlan(sc(x),sc(y),dec):subPlan(sc(x),sc(y),dec),w=P.C.length,pad={},nt=[],nz=(dec-X.d)+(dec-Y.d);
  [[X,0],[Y,1]].forEach(([Z,r])=>{if(Z.d<dec){for(let k=Z.d;k<dec;k++)pad[r+','+(w-dec+k)]=1;nt.push(Z.s+' wordt '+Z.s+(Z.d?'':',')+'0'.repeat(dec-Z.d))}});
  P.pad=pad;P.xs=X.s;P.ys=Y.s;
  if(nt.length)P.st[0].txt=P.st[0].txt.replace(/\. Begin rechts/,'. Vul aan met '+(nz===1?'een 0':'nullen')+': '+nt.join(' en ')+'. Begin rechts');
  return P}
const addDec=(x,y)=>decWrap(x,y,'+'),subDec=(x,y)=>decWrap(x,y,'−');
