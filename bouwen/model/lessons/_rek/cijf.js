/* ---------- cijferen: onder elkaar rekenen (plus, min, keer), ook met een komma ---------- */
const CC={D:'#6741d9',H:'#2a6fdb',T:'#1a9a62',E:'#e8870a',t:'#9c36b5',h:'#c2255c'};
const CN={D:'duizendtallen',H:'honderdtallen',T:'tientallen',E:'eenheden',t:'tienden',h:'honderdsten'};
const CN1={D:'duizendtal',H:'honderdtal',T:'tiental',E:'eenheid',t:'tiende',h:'honderdste'};
/* kolommen: w hele cijfers, dec cijfers na de komma */
const colsFor=(w,dec)=>['D','H','T','E'].slice(4-w).concat(dec?['t','h'].slice(0,dec):[]);
const digs=(n,w)=>{const s=String(n);return Array(Math.max(0,w-s.length)).fill('').concat(s.split(''))};
/* tabel tekenen. o.cols, o.rows=[{d:[cijfers],op:'+',cls}], o.carry={i:'1'}, o.strike={i:'6'} (bovenste rij: cijfer doorgestreept, nieuw cijfer erboven),
   o.lend={i:true} (bovenste rij: er komt 10 bij), o.lines=[na rij-index], o.hl=kolom, o.dec=aantal na de komma, o.res=[cijfers of ''] */
function cijf(o){const C=o.cols,n=C.length,dec=o.dec||0,ci=n-dec,cell=(v,i,ex)=>'<td class="'+(o.hl===i?'hl ':'')+(ex||'')+'"'+(v==='?'?' data-q="1"':'')+'>'+(v===''||v==null?'':v)+'</td>',
    comma=k=>dec&&k===ci?'<td class="cm">'+(o.noComma?'':',')+'</td>':'';
  const rowH=(r,ri)=>'<tr'+(r.cls?' class="'+r.cls+'"':'')+'><td class="op">'+(r.op||'')+'</td>'+C.map((c,i)=>{let v=r.d[i];
      if(ri===0&&o.strike&&o.strike[i]!=null)v='<span class="sk"><s>'+v+'</s><b>'+o.strike[i]+'</b></span>';
      if(ri===0&&o.lend&&o.lend[i])v='<span class="ld">1</span>'+v;
      return comma(i)+cell(v,i)}).join('')+'</tr>';
  let h='<div class="cijw"><table class="cij" role="img" aria-label="'+(o.aria||'Som onder elkaar')+'"><tr class="hd"><td></td>'+C.map((c,i)=>comma(i)+'<td style="color:'+CC[c]+'">'+c+'</td>').join('')+'</tr>';
  h+='<tr class="cy"><td></td>'+C.map((c,i)=>comma(i)+'<td>'+(o.carry&&o.carry[i]?o.carry[i]:'')+'</td>').join('')+'</tr>';
  o.rows.forEach((r,ri)=>{h+=rowH(r,ri);if(o.lines&&o.lines.includes(ri))h+='<tr class="ln"><td></td>'+C.map((c,i)=>comma(i)+'<td></td>').join('')+'</tr>'});
  return h+'</table></div>'}
/* ---------- stappen bij plus ---------- */
function addPlan(a,b,dec){dec=dec||0;const s=a+b,w=Math.max(String(a).length,String(b).length,String(s).length,dec+1),C=colsFor(w-dec,dec),A=digs(a,w),B=digs(b,w),R=Array(w).fill(''),car={},st=[];let c=0;
  const F=v=>nf(v/Math.pow(10,dec)),txt0='Zet de getallen recht onder elkaar'+(dec?', komma onder komma':'')+'. Begin rechts, bij de '+CN[C[w-1]]+'.';
  st.push({res:R.slice(),car:Object.assign({},car),hl:null,txt:txt0});
  for(let i=w-1;i>=0;i--){const da=+A[i]||0,db=+B[i]||0;if(A[i]===''&&B[i]===''&&!c)break;const t=da+db+c;R[i]=String(t%10);
    const parts=[da,db].concat(c?[c]:[]);let tx='<b>'+CN[C[i]][0].toUpperCase()+CN[C[i]].slice(1)+'</b>: '+parts.join(' + ')+' = '+t+'. ';
    if(t>=10&&i>0){tx+='Schrijf <b>'+t%10+'</b>. Onthoud <b>1</b>: zet hem boven de '+CN[C[i-1]]+'.';c=1;car[i-1]='1'}else{tx+='Schrijf <b>'+t+'</b>.';if(t>=10&&i===0)R[i]=String(t);c=0}
    st.push({res:R.slice(),car:Object.assign({},car),hl:i,txt:tx})}
  st[st.length-1].txt+='<br>Klaar! '+F(a)+' + '+F(b)+' = <b>'+F(s)+'</b>.';
  return {C,A,B,st,ans:s,dec,op:'+'}}
/* ---------- stappen bij min (met lenen) ---------- */
function subPlan(a,b,dec){dec=dec||0;const w=Math.max(String(a).length,dec+1),C=colsFor(w-dec,dec),A0=digs(a,w),B=digs(b,w),T=A0.map(x=>+x||0),R=Array(w).fill(''),strike={},lend={},st=[];
  const F=v=>nf(v/Math.pow(10,dec));
  st.push({res:R.slice(),strike:{},lend:{},hl:null,txt:'Zet de getallen recht onder elkaar'+(dec?', komma onder komma':'')+'. Het grootste getal boven. Begin rechts, bij de '+CN[C[w-1]]+'.'});
  for(let i=w-1;i>=0;i--){const db=+B[i]||0;let tx='';
    if(T[i]<db){let j=i-1;while(j>=0&&T[j]===0)j--;
      tx='<b>'+CN[C[i]][0].toUpperCase()+CN[C[i]].slice(1)+'</b>: '+T[i]+' − '+db+' kan niet. '+(j===i-1?'Leen 1 '+CN1[C[i-1]]+' van de buurman: ':'De buurman heeft 0. Leen verder naar links: ');
      for(let k=j;k<i;k++){const old=T[k];T[k]=k===j?T[k]-1:9;strike[k]=String(T[k]);tx+='de '+old+' wordt '+T[k]+'. '}
      T[i]+=10;lend[i]=true;tx+='De '+(T[i]-10)+' wordt '+T[i]+'. '}
    else tx='<b>'+CN[C[i]][0].toUpperCase()+CN[C[i]].slice(1)+'</b>: ';
    const d=T[i]-db,lead=i===0&&d===0&&w>1;R[i]=lead?'':String(d);
    tx+=T[i]+' − '+db+' = '+d+'. '+(lead?'Een 0 vooraan schrijf je niet.':'Schrijf <b>'+d+'</b>.');
    st.push({res:R.slice(),strike:Object.assign({},strike),lend:Object.assign({},lend),hl:i,txt:tx})}
  st[st.length-1].txt+='<br>Klaar! '+F(a)+' − '+F(b)+' = <b>'+F(a-b)+'</b>.';
  return {C,A:A0,B,st,ans:a-b,dec,op:'−'}}
/* ---------- stappen bij keer: getal × één cijfer ---------- */
function mulPlan(a,m){const p=a*m,w=Math.max(String(a).length,String(p).length),C=colsFor(w,0),A=digs(a,w),B=digs(m,w),R=Array(w).fill(''),car={},st=[];let c=0;
  st.push({res:R.slice(),car:{},hl:null,txt:'Zet de getallen recht onder elkaar. Het kleinste getal onder. Begin rechts.'});
  const la=String(a).length;
  for(let i=w-1;i>=w-la;i--){const d=+A[i],t=d*m+c;let tx=m+' × '+d+' = '+d*m+(c?'. Plus '+c+' = '+t:'')+'. ';
    if(i===w-la){const s=String(t);for(let k=0;k<s.length;k++)R[i-s.length+1+k]=s[k];tx+='Dit is de laatste: schrijf <b>'+t+'</b>.';c=0}
    else{R[i]=String(t%10);c=Math.floor(t/10);if(c){car[i-1]=String(c);tx+='Schrijf <b>'+t%10+'</b>. Onthoud <b>'+c+'</b>.'}else tx+='Schrijf <b>'+t+'</b>.'}
    st.push({res:R.slice(),car:Object.assign({},car),hl:i,txt:tx})}
  st[st.length-1].txt+='<br>Klaar! '+m+' × '+a+' = <b>'+p+'</b>.';
  return {C,A,B,st,ans:p,op:'×'}}
/* ---------- stappen bij keer: twee cijfers × twee cijfers ---------- */
function mul2Plan(a,b){const bE=b%10,bT=Math.floor(b/10),p1=a*bE,p2=a*bT*10,p=a*b,w=Math.max(String(p).length,String(p2).length,String(a).length),C=colsFor(w,0),st=[];
  const A=digs(a,w),B=digs(b,w),P1=digs(p1,w),P2=digs(p2,w),RS=digs(p,w),E=Array(w).fill('');
  st.push({rows:[A,B],txt:'Zet de getallen recht onder elkaar. Je rekent in 2 stappen: eerst met de '+bE+', dan met de '+bT+'0.'});
  st.push({rows:[A,B,P1],txt:'<b>Stap 1</b>: '+bE+' × '+a+' = <b>'+p1+'</b>. Schrijf dat onder de streep.'});
  st.push({rows:[A,B,P1,P2],txt:'<b>Stap 2</b>: '+bT+'0 × '+a+'. Zet eerst een <b>0</b> bij de eenheden. Dan '+bT+' × '+a+' = '+a*bT+'. Samen <b>'+p2+'</b>.'});
  st.push({rows:[A,B,P1,P2,RS],txt:'<b>Stap 3</b>: tel op: '+p1+' + '+p2+' = <b>'+p+'</b>.<br>Klaar! '+a+' × '+b+' = <b>'+p+'</b>.'});
  return {C,st,ans:p,A,B,P1,P2,RS,w}}
/* tabel bij een stap */
function planTable(P,k,o){o=o||{};const S=P.st[k];
  if(P.rows||S.rows){const rows=S.rows.map((d,i)=>({d,op:i===1?'×':i===3?'+':''}));return cijf({cols:P.C,rows,lines:[1].concat(S.rows.length>=5?[3]:[]),aria:'Keersom onder elkaar'})}
  return cijf({cols:P.C,dec:P.dec,rows:[{d:P.A},{d:P.B,op:P.op},{d:S.res,cls:'rs'}],lines:[1],carry:S.car,strike:S.strike,lend:S.lend,hl:S.hl,noComma:false,aria:o.aria})}
/* widget: een som stap voor stap. EX = lijst met [plan, verhaal] */
function cijfStep(box,EX){let i=0,k=0;
  const paint=()=>{const P=EX[i][0],n=P.st.length;
    box.innerHTML=(EX[i][1]?'<p class="center" style="margin:4px 0">'+EX[i][1]+'</p>':'')+planTable(P,k)+'<div class="say">'+P.st[k].txt+'</div>'
     +'<div class="row" style="justify-content:center">'+(k>0?'<button class="btn alt small" id="cs0" type="button">Opnieuw</button>':'')+'<button class="btn" id="cs" type="button">'+(k<n-1?'Volgende stap':'Nieuwe som')+'</button></div>';
    $('#cs',box).onclick=()=>{sfx('tap');if(k<n-1)k++;else{k=0;i=(i+1)%EX.length}paint()};if(k>0)$('#cs0',box).onclick=()=>{sfx('tap');k=0;paint()}};
  paint()}
/* de som onder elkaar zonder antwoord (voor vragen) */
function cijfQ(P,o){o=o||{};if(P.rows||P.RS)return cijf({cols:P.C,rows:[{d:P.A},{d:P.B,op:'×'},{d:Array(P.w).fill('')}],lines:[1],aria:'Keersom onder elkaar'});
  return cijf({cols:P.C,dec:P.dec,rows:[{d:P.A},{d:P.B,op:P.op},{d:Array(P.C.length).fill('')}],lines:[1],noComma:!!o.noComma,aria:'Som onder elkaar'})}
/* uitleg in de tip: alle stappen kort */
const planTip=P=>P.st.slice(1).map(s=>s.txt.replace(/<br>Klaar!.*$/,'').replace(/<[^>]+>/g,'')).join(' ');
