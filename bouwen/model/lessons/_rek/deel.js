/* ---------- staartdeling: deler / deeltal \ uitkomst (zoals in de video "Een staartdeling maken") ---------- */
function divPlan(a,d){const A=String(a).split('').map(Number),n=A.length,B=[];let i=0,cur=A[0],start=0;
  while(cur<d&&i<n-1){i++;cur=cur*10+A[i]}
  for(;;){const qd=Math.floor(cur/d),prod=qd*d,rem=cur-prod;B.push({start,end:i,cur,qd,prod,rem});if(i>=n-1)break;i++;start=i-1;cur=rem*10+A[i]}
  const acts=[{t:'intro'}];B.forEach((b,j)=>{acts.push({t:'ask',j},{t:'sub',j});if(j<B.length-1)acts.push({t:'down',j})});
  const P={a,d,A,n,B,acts,q:Math.floor(a/d),r:a%d};P.txt=acts.map((x,k)=>divText(P,k));return P}
/* uitleg bij stap k */
function divText(P,k){const x=P.acts[k],d=P.d;if(x.t==='intro')return 'Schrijf de deling zo op: eerst de <b>'+d+'</b>, dan een streep. Dan <b>'+P.a+'</b> en nog een streep. Achter de streep komt de uitkomst.';
  const b=P.B[x.j],last=x.j===P.B.length-1;
  if(x.t==='ask'){let s='';if(x.j===0&&b.end>0)s='Past '+d+' in '+P.A[0]+'? Nee, '+P.A[0]+' is te klein. Neem het volgende cijfer erbij: <b>'+b.cur+'</b>. ';
    s+='Hoe vaak past <b>'+d+'</b> in <b>'+b.cur+'</b>? ';
    if(b.qd>0)s+=b.qd+' × '+d+' = '+b.prod+'. ';
    if((b.qd+1)*d>b.cur&&b.qd<9)s+=(b.qd+1)+' × '+d+' = '+(b.qd+1)*d+' is te veel. ';
    return s+'Dus <b>'+b.qd+'</b> keer. Schrijf '+b.qd+' achter de streep.'}
  if(x.t==='sub'){let s=b.qd+' × '+d+' = '+b.prod+'. Schrijf <b>'+b.prod+'</b> onder de '+b.cur+'. Trek af: '+b.cur+' − '+b.prod+' = <b>'+b.rem+'</b>.';
    if(last)s+=(b.rem===0?' Er blijft niets over.':' Er blijft '+b.rem+' over. Dat is de rest.')+'<br>Klaar! '+P.a+' : '+d+' = <b>'+P.q+'</b>'+(b.rem?' rest '+b.rem:'')+'.';
    return s}
  const nb=P.B[x.j+1],dig=P.A[nb.end];return 'Haal de <b>'+dig+'</b> naar beneden. Nu staat er <b>'+b.rem+''+dig+'</b>'+(b.rem===0?'. Dat is '+dig+'.':'.')}
/* tekening van de staartdeling tot en met stap k */
function divSvg(P,k,o){o=o||{};const cw=26,rh=34,n=P.n,Q=String(P.q),lq=Q.length,X=c=>(2.5*cw+4)+c*cw,Y=r=>30+r*rh,rows=1+2*P.B.length;
  const vis=t=>P.acts.findIndex((x,i)=>i<=k&&x.t===t.t&&x.j===t.j)>=0,cur=o.nohl?{}:(P.acts[k]||{}),ink='#3a2412',blue='#1f5fc9',pur='#9c36b5';
  const rowsShown=o.head?1:rows,W=Math.round(X(n+lq)+cw/2+6+(P.ca!=null?cw*0.5:0)),H=Math.round(Y(rowsShown-1)+12);
  const tx=(c,r,v,col,ex)=>'<text x="'+X(c).toFixed(1)+'" y="'+Y(r)+'" fill="'+(col||ink)+'"'+(ex||'')+'>'+v+'</text>';
  const box=(c0,c1,r,f,s)=>'<rect x="'+(X(c0)-cw/2+1).toFixed(1)+'" y="'+(Y(r)-25)+'" width="'+((c1-c0+1)*cw-2)+'" height="'+(rh-4)+'" rx="7" fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="2"':'')+'/>';
  let bg='',fg='';
  /* kop: deler / deeltal \ uitkomst */
  fg+=tx(-2,0,P.d);fg+='<path d="M'+(X(-1)-6).toFixed(1)+' '+(Y(0)+6)+'L'+(X(-1)+6).toFixed(1)+' '+(Y(0)-25)+'M'+(X(n)-6).toFixed(1)+' '+(Y(0)-25)+'L'+(X(n)+6).toFixed(1)+' '+(Y(0)+6)+'" stroke="'+ink+'" stroke-width="3" stroke-linecap="round" fill="none"/>';
  P.A.forEach((v,c)=>{const down=P.B.findIndex((b,j)=>j>0&&b.end===c&&vis({t:'down',j:j-1}))>=0;fg+=tx(c,0,v,down?pur:(P.add&&c>=n-P.add?'#2b8a3e':ink))});
  if(P.ca!=null&&P.ca<n)fg+='<text x="'+(X(P.ca-1)+cw/2).toFixed(1)+'" y="'+Y(0)+'" fill="'+ink+'">,</text>';
  if(o.qmark)fg+=tx(n+1,0,'?','#b08d6e');
  let qi=0,komma=false;P.B.forEach((b,j)=>{if(!vis({t:'ask',j}))return;let off=0;if(P.ca!=null&&b.end>=P.ca){if(!komma){komma=true;fg+='<text x="'+(X(n+1+qi)-cw*0.28).toFixed(1)+'" y="'+Y(0)+'" fill="'+blue+'">,</text>'}off=0.45}fg+='<text x="'+(X(n+1+qi)+off*cw).toFixed(1)+'" y="'+Y(0)+'" fill="'+blue+'">'+b.qd+'</text>';qi++});
  if(!o.head)P.B.forEach((b,j)=>{const cr=j===0?0:2*j,pr=2*j+1,rr=2*j+2,ps=String(b.prod);
    if(cur.t==='ask'&&cur.j===j)bg+=box(b.start,b.end,cr,'#fff3bf','#f2c94c');
    if(vis({t:'sub',j})){if(cur.t==='sub'&&cur.j===j){bg+=box(b.end-ps.length+1,b.end,pr,'#fff3bf');bg+=box(b.end,b.end,rr,'#fff3bf')}
      [...ps].forEach((v,i)=>{fg+=tx(b.end-ps.length+1+i,pr,v)});
      const c0=Math.min(b.start,b.end-ps.length+1);fg+='<path d="M'+(X(c0)-cw/2+2).toFixed(1)+' '+(Y(pr)+8)+'H'+(X(b.end)+cw/2-2).toFixed(1)+'" stroke="'+ink+'" stroke-width="2.5"/>';
      fg+=tx(b.end,rr,b.rem)}
    if(j<P.B.length-1&&vis({t:'down',j})){const c=P.B[j+1].end;if(cur.t==='down'&&cur.j===j)bg+=box(c,c,rr,'#f3e5ff');
      fg+='<path d="M'+X(c).toFixed(1)+' '+(Y(0)+9)+'V'+(Y(rr)-27)+'" stroke="'+pur+'" stroke-width="2" stroke-dasharray="3 4"/>'+tx(c,rr,P.A[c],pur)}});
  return '<svg class="fig staart" viewBox="0 0 '+W+' '+H+'" style="max-width:'+Math.round(W*1.25)+'px" role="img" aria-label="'+(o.aria||('Staartdeling '+P.a+' gedeeld door '+P.d))+'"><g font-family="Lexend,sans-serif" font-size="24" font-weight="700" text-anchor="middle">'+bg+fg+'</g></svg>'}
/* hulpkaart: de tafel van de deler */
function tafStrip(d,on){return '<div class="tstrip"><b>Tafel van '+d+':</b> '+[1,2,3,4,5,6,7,8,9].map(i=>'<span'+(i===on?' class="on"':'')+'>'+i+' × '+d+' = '+i*d+'</span>').join('')+'</div>'}
/* widget: staartdeling stap voor stap. EX = lijst met [deeltal, deler] */
function divStep(box,EX){let i=0,k=0;
  const paint=()=>{const P=divPlan(EX[i][0],EX[i][1]),n=P.acts.length,x=P.acts[k];
    box.innerHTML='<div class="bigv">'+P.a+' : '+P.d+(k===n-1?' = <span class="t">'+P.q+'</span>':'')+'</div>'+divSvg(P,k)+'<div class="say">'+P.txt[k]+'</div>'
     +tafStrip(P.d,x.t==='ask'||x.t==='sub'?P.B[x.j].qd:0)
     +'<div class="row" style="justify-content:center">'+(k>0?'<button class="btn alt small" id="ds0" type="button">Opnieuw</button>':'')+'<button class="btn" id="ds" type="button">'+(k<n-1?'Volgende stap':'Nieuwe som')+'</button></div>';
    $('#ds',box).onclick=()=>{sfx('tap');if(k<n-1)k++;else{k=0;i=(i+1)%EX.length}paint()};if(k>0)$('#ds0',box).onclick=()=>{sfx('tap');k=0;paint()}};
  paint()}
/* kop van de staartdeling zonder antwoord (voor vragen) */
const divQ=P=>divSvg(P,0,{head:true,qmark:true});
/* korte uitleg voor de tip */
const divTip=P=>P.B.map((b,j)=>(j>0?'Haal de '+P.A[b.end]+' naar beneden: '+b.cur+'. ':'')+'Hoe vaak past '+P.d+' in '+b.cur+'? '+b.qd+' keer. '+b.cur+' − '+b.prod+' = '+b.rem+'.').join(' ')+' Dus '+P.a+' : '+P.d+' = '+P.q+'.';
/* ---------- staartdeling met een kommagetal: 7,5 : 3 (deel zoals je gewend bent, zet de komma als je er voorbij gaat) ---------- */
function divTextK(P,k){const x=P.acts[k],d=P.d;
  if(x.t==='intro')return 'Schrijf de deling zo op: eerst de <b>'+d+'</b>, dan een streep. Dan <b>'+P.xs+'</b> en nog een streep. Achter de streep komt de uitkomst.'+(P.add?' Het komt niet mooi uit. Zet daarom '+(P.add===1?'een 0':P.add+' nullen')+' achter de komma: <b>'+P.xd+'</b>.':'');
  let s=divText(P,k);
  if(x.t==='down'){const c=P.B[x.j+1].end;if(c===P.ca)s+=' <b>Let op:</b> je gaat voorbij de komma. Zet een komma in je antwoord.';else if(P.add&&c>=P.n-P.add)s+=' Die 0 heb je er zelf bij gezet.'}
  if(x.t==='sub'&&x.j===P.B.length-1)s=s.replace(/Klaar!.*$/,'Klaar! '+P.xs+' : '+d+' = <b>'+P.qs+'</b>.');
  return s}
function divPlanK(xs,d){let [ip,fp]=String(xs).split(',');fp=fp||'';let add=0;while(add<3&&Number(ip+fp+'0'.repeat(add))%d!==0)add++;
  const P=divPlan(Number(ip+fp+'0'.repeat(add)),d),nd=fp.length+add;
  P.ca=ip.length;P.add=add;P.xs=String(xs);P.xd=ip+','+fp+'0'.repeat(add);P.qs=nd?nf(r6(P.q/Math.pow(10,nd))):String(P.q);
  P.txt=P.acts.map((x,k)=>divTextK(P,k));return P}
const divTipK=P=>'Deel zoals je gewend bent. '+(P.add?'Zet eerst '+(P.add===1?'een 0':P.add+' nullen')+' achter de komma: '+P.xd+'. ':'')+P.B.map((b,j)=>(j>0?'Haal de '+P.A[b.end]+' naar beneden'+(b.end===P.ca?' (je gaat voorbij de komma: zet een komma in je antwoord)':'')+': '+b.cur+'. ':'')+P.d+' past '+b.qd+' keer in '+b.cur+'. ').join('')+'Dus '+P.xs+' : '+P.d+' = '+P.qs+'.';
function wDivK(box,EX){let i=0,k=0;
  const paint=()=>{const P=divPlanK(EX[i][0],EX[i][1]),n=P.acts.length,x=P.acts[k];
    box.innerHTML='<div class="bigv">'+P.xs+' : '+P.d+(k===n-1?' = <span class="t">'+P.qs+'</span>':'')+'</div>'+divSvg(P,k)+'<div class="say">'+P.txt[k]+'</div>'
     +(P.d<10?tafStrip(P.d,x.t==='ask'||x.t==='sub'?P.B[x.j].qd:0):'')
     +'<div class="row" style="justify-content:center">'+(k>0?'<button class="btn alt small" id="ds0" type="button">Opnieuw</button>':'')+'<button class="btn" id="ds" type="button">'+(k<n-1?'Volgende stap':'Nieuwe som')+'</button></div>';
    $('#ds',box).onclick=()=>{sfx('tap');if(k<n-1)k++;else{k=0;i=(i+1)%EX.length}paint()};if(k>0)$('#ds0',box).onclick=()=>{sfx('tap');k=0;paint()}};
  paint()}
