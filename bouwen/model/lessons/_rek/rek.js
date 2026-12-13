/* ---------- rekenen: gedeelde hulpjes voor alle rekenlessen ---------- */
const BOOK=[],PAD='';
const r6=v=>Math.round(v*1e6)/1e6,r2=v=>Math.round(v*100)/100,K=v=>String(r6(v));
const nf=(v,d)=>(d!=null?(+v).toFixed(d):String(r6(+v))).replace('.',',').replace('-','−');
const eur=v=>'€ '+nf(v,2);
const sayEur=v=>{const e=Math.floor(r2(v)+1e-9),c=Math.round((r2(v)-e)*100);return (e?e+' euro':'')+(e&&c?' en ':'')+(c?c+' cent':'')||'0 euro'};
/* meerkeuze met getallen: het goede antwoord + kandidaten, 4 knoppen */
function NO(ans,cand,f,min){f=f||(x=>nf(x));min=min==null?0:min;const s=[r6(ans)];shuffle(cand.map(r6)).forEach(x=>{if(s.length<4&&x>=min&&!s.includes(x))s.push(x)});let k=1;while(s.length<4){const x=r6(ans+k*(ans<10?0.5:5));if(!s.includes(x))s.push(x);k++}return shuffle(s).map(v=>O(K(v),f(v)))}
function mcN(o){const f=o.f||(x=>nf(x));return Object.assign({type:'mc',two:true},o,{opts:NO(o.ans,o.cand,f,o.min),ans:K(o.ans),show:o.show||f(o.ans)})}
function mcT(o){const opts=shuffle([O('goed',o.ans)].concat(o.wr.map((t,i)=>O('f'+i,t))));return Object.assign({type:'mc'},o,{opts,ans:'goed',show:o.show||o.ans})}
function numQ(o){return Object.assign({type:'num'},o,{ans:r6(o.ans),show:o.show||((o.pre?o.pre+' ':'')+nf(o.ans,o.dec)+(o.unit?(o.unit==='%'?'':' ')+o.unit:''))})}
const uniq=a=>a.filter((x,i)=>a.indexOf(x)===i);
const half=a=>a[Math.floor(Math.random()*a.length)];
/* ---------- tekeningen ---------- */
function nlSvg(o){const W=340,x0=22,x1=318,X=v=>x0+(v-o.min)/(o.max-o.min)*(x1-x0);let s='<line x1="'+x0+'" y1="44" x2="'+x1+'" y2="44" class="nla"/>';
  const n=Math.round((o.max-o.min)/o.step);for(let i=0;i<=n;i++){const v=r6(o.min+i*o.step),x=X(v),q=(v-o.min)/(o.lab||o.step),big=Math.abs(q-Math.round(q))<1e-6;
    s+='<line x1="'+x.toFixed(1)+'" y1="'+(big?33:37)+'" x2="'+x.toFixed(1)+'" y2="'+(big?55:51)+'" class="nlt"/>';if(big&&!(o.hide&&o.hide.includes(v)))s+='<text x="'+x.toFixed(1)+'" y="72" class="nll">'+(o.fmt?o.fmt(v):nf(v))+'</text>'}
  (o.pts||[]).forEach(p=>{const x=X(p.v).toFixed(1),c=p.c||'#d9620b';s+='<path d="M'+x+' 40 l-8 -13 h16 z" fill="'+c+'"/>'+(p.t?'<text x="'+x+'" y="20" class="nlpt" fill="'+c+'">'+p.t+'</text>':'')});
  return '<svg class="fig nl" viewBox="0 0 '+W+' 80" role="img" aria-label="'+(o.aria||'Getallenlijn')+'">'+s+'</svg>'}
function g100(k,o){o=o||{};let s='';for(let i=0;i<100;i++){const r=Math.floor(i/10),c=i%10;s+='<rect x="'+(c*24+2)+'" y="'+(r*24+2)+'" width="24" height="24" fill="'+(i<k?(o.c||'#ffb866'):'#fff')+'"/>'}
  return '<svg class="fig g100" viewBox="0 0 244 244" role="img" aria-label="Honderdveld: '+k+' van de 100 hokjes gekleurd">'+s+'<rect x="2" y="2" width="240" height="240" fill="none" stroke="#3a2412" stroke-width="3"/></svg>'}
/* strook: n gelijke delen, k gekleurd; lab = tekst onder de streepjes (n+1 stuks) of null */
function strip(n,k,o){o=o||{};const W=320,H=46,pw=W/n;let s='';for(let i=0;i<n;i++)s+='<rect x="'+(10+i*pw).toFixed(1)+'" y="8" width="'+pw.toFixed(1)+'" height="'+H+'" fill="'+(i<k?(o.c||'#ffb866'):'#fff')+'" stroke="#3a2412" stroke-width="2"/>';
  if(o.lab)o.lab.forEach((t,i)=>{if(t!==''&&t!=null)s+='<text x="'+(10+i*pw).toFixed(1)+'" y="'+(H+26)+'" class="stl">'+t+'</text>'});
  if(o.top)s+='<text x="'+(10+k*pw/2).toFixed(1)+'" y="'+(8+H/2+5)+'" class="stv">'+o.top+'</text>';
  return '<svg class="fig strip" viewBox="0 0 340 '+(o.lab?H+34:H+14)+'" role="img" aria-label="'+(o.aria||'Strook in '+n+' gelijke delen, '+k+' gekleurd')+'">'+s+'</svg>'}
/* procentenstrook: 0% tot 100%, een deel gekleurd, met bedrag erboven */
function pctBar(p,o){o=o||{};const W=300,x0=20,w=W*p/100;let s='<rect x="'+x0+'" y="26" width="'+W+'" height="40" rx="6" fill="#fff" stroke="#3a2412" stroke-width="2.5"/>'+(p>0?'<rect x="'+x0+'" y="26" width="'+w.toFixed(1)+'" height="40" rx="6" fill="'+(o.c||'#ffb866')+'" stroke="#3a2412" stroke-width="2.5"/>':'');
  (o.marks||[0,50,100]).forEach(m=>{const x=x0+W*m/100;s+='<line x1="'+x+'" y1="66" x2="'+x+'" y2="74" stroke="#3a2412" stroke-width="2"/><text x="'+x+'" y="90" class="stl">'+m+'%</text>'});
  if(o.top!=null)s+='<text x="'+x0+'" y="18" class="cl">'+o.top+'</text>';if(o.right!=null)s+='<text x="'+(x0+W)+'" y="18" class="cl e">'+o.right+'</text>';
  if(o.mid!=null&&p>0)s+='<text x="'+(x0+w/2).toFixed(1)+'" y="51" class="ct">'+o.mid+'</text>';
  return '<svg class="fig strip" viewBox="0 0 340 96" role="img" aria-label="'+(o.aria||'Strook van 0 tot 100 procent, '+p+' procent gekleurd')+'">'+s+'</svg>'}
function klokSvg(h,m,o){o=o||{};let s='<circle cx="80" cy="80" r="74" fill="#fff" stroke="#3a2412" stroke-width="4"/>';
  if(o.sec){const a=o.sec/60*2*Math.PI;s+=o.sec>=60?'<circle cx="80" cy="80" r="70" fill="#ffd8a8"/>':'<path d="M80,80 L80,10 A70,70 0 '+(o.sec>30?1:0)+' 1 '+(80+70*Math.sin(a)).toFixed(1)+','+(80-70*Math.cos(a)).toFixed(1)+' Z" fill="#ffd8a8"/>'}
  for(let i=0;i<60;i++){const a=i*6*Math.PI/180,r1=i%5?66:61;s+='<line x1="'+(80+r1*Math.sin(a)).toFixed(1)+'" y1="'+(80-r1*Math.cos(a)).toFixed(1)+'" x2="'+(80+70*Math.sin(a)).toFixed(1)+'" y2="'+(80-70*Math.cos(a)).toFixed(1)+'" stroke="#3a2412" stroke-width="'+(i%5?1:2.5)+'"/>'}
  for(let i=1;i<=12;i++){const a=i*30*Math.PI/180;s+='<text x="'+(80+50*Math.sin(a)).toFixed(1)+'" y="'+(80-50*Math.cos(a)+5.5).toFixed(1)+'" class="stv">'+i+'</text>'}
  const ha=((h%12)+m/60)*30*Math.PI/180,ma=m*6*Math.PI/180;
  s+='<line x1="80" y1="80" x2="'+(80+36*Math.sin(ha)).toFixed(1)+'" y2="'+(80-36*Math.cos(ha)).toFixed(1)+'" stroke="#3a2412" stroke-width="7" stroke-linecap="round"/>';
  s+='<line x1="80" y1="80" x2="'+(80+60*Math.sin(ma)).toFixed(1)+'" y2="'+(80-60*Math.cos(ma)).toFixed(1)+'" stroke="'+(o.mc||'#d9620b')+'" stroke-width="4.5" stroke-linecap="round"/><circle cx="80" cy="80" r="5" fill="#3a2412"/>';
  return '<svg class="fig klok" viewBox="0 0 160 160" role="img" aria-label="'+(o.aria||'Een klok met wijzers')+'">'+s+'</svg>'}
function thermoSvg(t,o){o=o||{};const mn=o.min==null?-10:o.min,mx=o.max==null?30:o.max,Y=v=>190-(v-mn)/(mx-mn)*165;let s='<rect x="52" y="14" width="22" height="186" rx="11" fill="#fff" stroke="#3a2412" stroke-width="3"/>';
  s+='<rect x="57" y="'+Y(t).toFixed(1)+'" width="12" height="'+(200-Y(t)).toFixed(1)+'" fill="#e03131"/><circle cx="63" cy="206" r="17" fill="#e03131" stroke="#3a2412" stroke-width="3"/>';
  for(let v=mn;v<=mx;v+=(o.step||2)){const y=Y(v).toFixed(1),big=v%10===0;s+='<line x1="'+(big?74:74)+'" y1="'+y+'" x2="'+(big?90:84)+'" y2="'+y+'" stroke="#3a2412" stroke-width="'+(big?2.5:1.3)+'"/>';if(v%(o.lab||10)===0)s+='<text x="94" y="'+(+y+4.5)+'" class="cl">'+nf(v)+'</text>'}
  s+='<line x1="40" y1="'+Y(0).toFixed(1)+'" x2="52" y2="'+Y(0).toFixed(1)+'" stroke="#2a6fdb" stroke-width="2.5"/><text x="20" y="'+(Y(0)+4.5).toFixed(1)+'" class="cl" fill="#2a6fdb">0</text><text x="94" y="12" class="cl">°C</text>';
  return '<svg class="fig thermo" viewBox="0 0 130 230" role="img" aria-label="Thermometer">'+s+'</svg>'}
function axes(o,W,H,x0,y0,x1,y1){const Y=v=>y1-(v-o.min)/(o.max-o.min)*(y1-y0);let s='';for(let v=o.min;v<=o.max+1e-9;v+=o.step){const y=Y(v).toFixed(1);s+='<line x1="'+x0+'" y1="'+y+'" x2="'+x1+'" y2="'+y+'" class="gl"/><text x="'+(x0-6)+'" y="'+(+y+4)+'" class="cl e">'+nf(v)+'</text>'}
  s+='<line x1="'+x0+'" y1="'+y0+'" x2="'+x0+'" y2="'+y1+'" class="ax"/><line x1="'+x0+'" y1="'+y1+'" x2="'+x1+'" y2="'+y1+'" class="ax"/>';if(o.unit)s+='<text x="'+(x0-6)+'" y="'+(y0-8)+'" class="cl e">'+o.unit+'</text>';return {s,Y}}
function barChart(o){const W=340,H=236,x0=46,y0=24,x1=330,y1=196,n=o.data.length,gw=(x1-x0)/n,bw=Math.min(42,gw*.62),A=axes(Object.assign({min:0},o),W,H,x0,y0,x1,y1);let s=A.s;
  o.data.forEach((d,i)=>{const x=x0+gw*i+(gw-bw)/2,y=A.Y(d.v);s+='<rect x="'+x.toFixed(1)+'" y="'+y.toFixed(1)+'" width="'+bw.toFixed(1)+'" height="'+(y1-y).toFixed(1)+'" fill="'+(o.hl===i?'#d9620b':(o.c||'#7db7ff'))+'" stroke="#3a2412" stroke-width="1.5"/>'+'<text x="'+(x+bw/2).toFixed(1)+'" y="'+(y1+16)+'" class="cl m">'+d.l+'</text>'+(o.vlab?'<text x="'+(x+bw/2).toFixed(1)+'" y="'+(y-6).toFixed(1)+'" class="ct">'+nf(d.v)+'</text>':'')+(o.guide===i?'<line x1="'+x0+'" y1="'+y.toFixed(1)+'" x2="'+x.toFixed(1)+'" y2="'+y.toFixed(1)+'" stroke="#d9620b" stroke-width="2.5" stroke-dasharray="6 4"/>':'')});
  return '<svg class="fig chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+(o.aria||'Staafgrafiek')+'">'+s+'</svg>'}
function lineChart(o){const W=340,H=236,x0=46,y0=24,x1=330,y1=196,n=o.data.length,gw=(x1-x0)/(n-1+.6),A=axes(o,W,H,x0,y0,x1,y1);let s=A.s,pts=[];
  o.data.forEach((d,i)=>{const x=x0+gw*(i+.3),y=A.Y(d.v);pts.push(x.toFixed(1)+','+y.toFixed(1));s+='<text x="'+x.toFixed(1)+'" y="'+(y1+16)+'" class="cl m">'+d.l+'</text>'});
  if(o.guide!=null){const g=pts[o.guide].split(',');s+='<line x1="'+g[0]+'" y1="'+y1+'" x2="'+g[0]+'" y2="'+g[1]+'" stroke="#d9620b" stroke-width="2.5" stroke-dasharray="6 4"/><line x1="'+x0+'" y1="'+g[1]+'" x2="'+g[0]+'" y2="'+g[1]+'" stroke="#d9620b" stroke-width="2.5" stroke-dasharray="6 4"/>'}
  s+='<polyline points="'+pts.join(' ')+'" fill="none" stroke="'+(o.c||'#d9620b')+'" stroke-width="3.5" stroke-linejoin="round"/>'+pts.map((p,i)=>'<circle cx="'+p.split(',')[0]+'" cy="'+p.split(',')[1]+'" r="'+(o.hl===i?7:5)+'" fill="'+(o.hl===i?'#2a6fdb':'#fff')+'" stroke="'+(o.c||'#d9620b')+'" stroke-width="3"/>').join('');
  return '<svg class="fig chart" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+(o.aria||'Lijngrafiek')+'">'+s+'</svg>'}
const PIEC=['#ffb866','#7db7ff','#8fd694','#f4a3c0','#c9b6ff','#ffe066'];
function pieChart(data,o){o=o||{};let a=-Math.PI/2,s='';const C=100,R=88;
  data.forEach((d,i)=>{const b=a+2*Math.PI*d.p,lg=d.p>.5?1:0,c=d.c||PIEC[i%6];
    s+=d.p>=.999?'<circle cx="'+C+'" cy="'+C+'" r="'+R+'" fill="'+c+'" stroke="#3a2412" stroke-width="2"/>':'<path d="M'+C+','+C+' L'+(C+R*Math.cos(a)).toFixed(1)+','+(C+R*Math.sin(a)).toFixed(1)+' A'+R+','+R+' 0 '+lg+' 1 '+(C+R*Math.cos(b)).toFixed(1)+','+(C+R*Math.sin(b)).toFixed(1)+' Z" fill="'+c+'" stroke="#3a2412" stroke-width="2"/>';
    if(o.num){const m=(a+b)/2;s+='<text x="'+(C+R*.6*Math.cos(m)).toFixed(1)+'" y="'+(C+R*.6*Math.sin(m)+5).toFixed(1)+'" class="ct">'+(i+1)+'</text>'}a=b});
  return '<svg class="fig pie" viewBox="0 0 200 200" role="img" aria-label="'+(o.aria||'Cirkeldiagram')+'">'+s+'</svg><div class="lgd">'+data.map((d,i)=>'<span><i style="background:'+(d.c||PIEC[i%6])+'"></i>'+(o.num?(i+1)+'. ':'')+d.l+'</span>').join('')+'</div>'}
/* rechthoek op ruitjes: w bij h hokjes */
function rgrid(w,h,o){o=o||{};const c=o.cell||Math.min(30,Math.floor(260/Math.max(w,h))),x0=34,y0=26,W=x0+w*c+20,H=y0+h*c+16;let s='';
  for(let i=0;i<=w;i++)s+='<line x1="'+(x0+i*c)+'" y1="'+y0+'" x2="'+(x0+i*c)+'" y2="'+(y0+h*c)+'" stroke="#c9a582" stroke-width="1"/>';
  for(let j=0;j<=h;j++)s+='<line x1="'+x0+'" y1="'+(y0+j*c)+'" x2="'+(x0+w*c)+'" y2="'+(y0+j*c)+'" stroke="#c9a582" stroke-width="1"/>';
  if(o.fill)s+='<rect x="'+x0+'" y="'+y0+'" width="'+w*c+'" height="'+h*c+'" fill="#ffd8a8" fill-opacity=".75"/>';
  s+='<rect x="'+x0+'" y="'+y0+'" width="'+w*c+'" height="'+h*c+'" fill="none" stroke="'+(o.edge||'#3a2412')+'" stroke-width="'+(o.edge?5:3.5)+'"/>';
  if(o.lab!==false){const u=o.unit||'m';s+='<text x="'+(x0+w*c/2)+'" y="'+(y0-8)+'" class="ct">'+nf(o.lw||w)+' '+u+'</text><text x="'+(x0-6)+'" y="'+(y0+h*c/2+4)+'" class="ct" text-anchor="end" style="text-anchor:end">'+nf(o.lh||h)+' '+u+'</text>'}
  return '<svg class="fig rgrid" viewBox="0 0 '+W+' '+H+'" style="max-width:'+Math.min(340,W+40)+'px" role="img" aria-label="'+(o.aria||'Rechthoek van '+w+' bij '+h)+'">'+s+'</svg>'}
function tbl(head,rows,o){o=o||{};return '<div class="tw"><table class="rt">'+(head?'<tr>'+head.map(h=>'<th>'+h+'</th>').join('')+'</tr>':'')+rows.map((r,i)=>'<tr>'+r.map((c,j)=>(j===0&&o.rh?'<th>'+c+'</th>':'<td'+(o.hl&&o.hl[0]===i&&o.hl[1]===j?' class="hl"':'')+(c==='?'?' class="q"':'')+'>'+c+'</td>')).join('')+'</tr>').join('')+'</table></div>'}
function rtab(rows,o){o=o||{};return (o.top?'<div class="arw">'+o.top+'</div>':'')+'<div class="tw"><table class="rtab">'+rows.map(r=>'<tr><th>'+r[0]+'</th>'+r.slice(1).map((c,j)=>'<td class="'+(c==='?'?'q':'')+(o.hl&&o.hl.includes(j)?' hl':'')+'">'+c+'</td>').join('')+'</tr>').join('')+'</table></div>'+(o.bot?'<div class="arw">'+o.bot+'</div>':'')}
/* geld */
const COINC={1:'#c47a3a',2:'#c47a3a',5:'#c47a3a',10:'#e0b23b',20:'#e0b23b',50:'#e0b23b'};
function coinSvg(c,cls){/* c in centen */if(c>=500){const col={500:'#a9b8a0',1000:'#e5917a',2000:'#8fb3e6',5000:'#f2b36b'}[c];return '<svg class="b'+(cls?' '+cls:'')+'" viewBox="0 0 96 56" aria-hidden="true"><rect x="2" y="2" width="92" height="52" rx="6" fill="'+col+'" stroke="#3a2412" stroke-width="2.5"/><circle cx="70" cy="28" r="14" fill="#fff" fill-opacity=".5"/><text x="30" y="36" class="stv" style="font-size:20px">€'+c/100+'</text></svg>'}
  if(c>=100)return '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="29" fill="'+(c===100?'#e0b23b':'#d9d9d9')+'" stroke="#3a2412" stroke-width="2.5"/><circle cx="32" cy="32" r="19" fill="'+(c===100?'#d9d9d9':'#e0b23b')+'"/><text x="32" y="39" class="stv" style="font-size:18px">€'+c/100+'</text></svg>';
  return '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="'+(c<10?22:c<50?25:28)+'" fill="'+COINC[c]+'" stroke="#3a2412" stroke-width="2.5"/><text x="32" y="38" class="stv" style="font-size:16px">'+c+'c</text></svg>'}
const walletH=list=>'<div class="wal">'+list.map(c=>coinSvg(c)).join('')+'</div>';
const sumC=list=>list.reduce((a,b)=>a+b,0);
/* breuken als plaatje in de tekst, en hoe je ze uitspreekt */
const frH=(a,b)=>'<span class="frc"><i>'+a+'</i><i>'+b+'</i></span>';
const FRW={2:['half','halve'],3:['derde','derde'],4:['kwart','kwart'],5:['vijfde','vijfde'],10:['tiende','tiende'],100:['honderdste','honderdste']};
const sayFr=(a,b)=>b===2&&a===1?'een half':b===4&&a===3?'driekwart':(a===1?'een ':a+' ')+(FRW[b]?FRW[b][a===1?0:1]:'/'+b);
/* verhoudingstabel als tekening, met boogjes boven en onder (zoals in het boek)
   cols=[[boven,onder],...], ops=[null,'× 2',...] = de som naar die kolom (of ['boven','onder']), L=[label boven, label onder], q=[rij,kolom] valt op */
function vtArc(a,b,y,d){const m=(a+b)/2,cy=y+d*30,ux0=b-m,uy0=y-cy,l=Math.hypot(ux0,uy0),ux=ux0/l,uy=uy0/l,h=t=>{const c=Math.cos(t),s=Math.sin(t);return (b-10*(ux*c-uy*s)).toFixed(1)+' '+(y-10*(ux*s+uy*c)).toFixed(1)};
  return '<path d="M'+a.toFixed(1)+' '+y+' Q'+m.toFixed(1)+' '+cy+' '+b.toFixed(1)+' '+y+'" fill="none" stroke="#e03131" stroke-width="2.6"/><path d="M'+h(.55)+' L'+b.toFixed(1)+' '+y+' L'+h(-.55)+'" fill="none" stroke="#e03131" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'}
function vt(cols,ops,L,q){const n=cols.length,tx=v=>String(v==null?'':v).replace(/<[^>]+>/g,''),len=v=>tx(v).length,hasL=!!(L&&(tx(L[0])||tx(L[1])));
  const LL=hasL?[0,1].map(r=>{const t=tx(L[r]);if(t.length<=9||t.indexOf(' ')<0)return [t];const sp=[...t.matchAll(/ /g)].map(m=>m.index).sort((x,y)=>Math.abs(x-t.length/2)-Math.abs(y-t.length/2))[0];return [t.slice(0,sp),t.slice(sp+1)]}):null,
    lw=hasL?Math.round(Math.max(...LL.flat().map(x=>x.length))*8.4+20):0,cw=Math.round(Math.max(64,Math.max(...cols.map(c=>Math.max(len(c[0]),len(c[1]))))*10.4+26));
  const PT=40,RH=44,W=lw+n*cw+6,H=PT+RH*2+42,X=i=>lw+cw*i+cw/2,Y=r=>PT+RH*r+RH/2;let s='';
  if(q&&q[1]<n){s+='<rect x="'+(lw+cw*q[1]+5)+'" y="'+(PT+RH*q[0]+5)+'" width="'+(cw-10)+'" height="'+(RH-10)+'" rx="9" fill="#ffe9d2"/>'}
  s+='<line x1="'+(hasL?2:lw+4)+'" y1="'+(PT+RH)+'" x2="'+(W-4)+'" y2="'+(PT+RH)+'" stroke="#3a2412" stroke-width="2.2"/>';
  if(hasL)s+='<line x1="'+lw+'" y1="'+(PT+2)+'" x2="'+lw+'" y2="'+(PT+RH*2-2)+'" stroke="#3a2412" stroke-width="2.2"/>'+LL.map((a,r)=>a.map((w,j)=>'<text x="6" y="'+(Y(r)+5+(a.length>1?(j?9:-8):0))+'" class="vtl">'+w+'</text>').join('')).join('');
  for(let i=1;i<n;i++){const x=lw+cw*i;s+='<line x1="'+x+'" y1="'+(PT+8)+'" x2="'+x+'" y2="'+(PT+RH*2-8)+'" stroke="#d9bfa3" stroke-width="1.3"/>'}
  cols.forEach((c,i)=>[0,1].forEach(r=>{const hl=q&&q[0]===r&&q[1]===i,t=tx(c[r]);s+='<text x="'+X(i)+'" y="'+(Y(r)+6)+'" class="vtv'+(hl||t==='?'?' q':'')+'">'+t+'</text>'}));
  for(let i=1;i<n;i++){const op=ops&&ops[i];if(!op)continue;const oT=Array.isArray(op)?op[0]:op,oB=Array.isArray(op)?op[1]:op,a=X(i-1)+12,b=X(i)-12,m=(a+b)/2;
    if(oT)s+=vtArc(a,b,PT-4,-1)+'<text x="'+m+'" y="'+(PT-23)+'" class="vto">'+oT+'</text>';
    if(oB)s+=vtArc(a,b,PT+RH*2+4,1)+'<text x="'+m+'" y="'+(PT+RH*2+38)+'" class="vto">'+oB+'</text>'}
  const al='Verhoudingstabel. '+cols.map((c,i)=>(i&&ops&&ops[i]?(Array.isArray(ops[i])?ops[i][0]:ops[i])+'. ':'')+tx(c[0])+' hoort bij '+tx(c[1])).join('. ');
  return '<svg class="fig vts" viewBox="0 0 '+W+' '+H+'" style="max-width:'+Math.round(W*1.08)+'px" role="img" aria-label="'+al.replace(/"/g,'')+'">'+s+'</svg>'}
/* sprongen: punten op gelijke afstand, met boogjes en wat erbij komt */
function jumpSvg(lab,arc,o){o=o||{};const n=lab.length,x0=34,x1=306,X=i=>x0+i*(x1-x0)/(n-1);let s='<line x1="'+(x0-14)+'" y1="70" x2="'+(x1+14)+'" y2="70" class="nla"/>';
  lab.forEach((t,i)=>{const x=X(i).toFixed(1);s+='<line x1="'+x+'" y1="61" x2="'+x+'" y2="79" class="nlt"/><text x="'+x+'" y="98" class="nll">'+t+'</text>'});
  arc.forEach((t,i)=>{if(t==null)return;const a=X(i),b=X(i+1),m=(a+b)/2;s+='<path d="M'+(a+3).toFixed(1)+' 60 Q'+m.toFixed(1)+' 14 '+(b-3).toFixed(1)+' 60" fill="none" stroke="'+(o.back?'#e03131':'#2a6fdb')+'" stroke-width="3"/>'+(o.back?'<path d="M'+(a+3).toFixed(1)+' 60 l9 -5 m-9 5 l1 -10" stroke="#e03131" stroke-width="3" fill="none" stroke-linecap="round"/>':'<path d="M'+(b-3).toFixed(1)+' 60 l-9 -5 m9 5 l-1 -10" stroke="#2a6fdb" stroke-width="3" fill="none" stroke-linecap="round"/>')+'<text x="'+m.toFixed(1)+'" y="30" class="ct" fill="'+(o.back?'#e03131':'#2a6fdb')+'">'+t+'</text>'});
  return '<svg class="fig nl" viewBox="0 0 340 106" role="img" aria-label="'+(o.aria||'Sprongen op een lijn')+'">'+s+'</svg>'}
/* filmpje: laadt pas na tikken (youtube-nocookie), met de naam van de maker */
function filmW(box,o){const cr='<p class="note">'+o.credit+' <a href="https://www.youtube.com/watch?v='+o.id+'" target="_blank" rel="noopener">Bekijk op YouTube</a></p>';
  box.innerHTML='<div class="film"><button class="btn filmb" type="button"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#fff"/><path d="M10 7.5l6.5 4.5-6.5 4.5z" fill="#d9620b"/></svg>Bekijk het filmpje</button>'+cr+'</div>';
  $('.filmb',box).onclick=()=>{sfx('tap');$('.film',box).innerHTML='<div class="filmv"><iframe src="https://www.youtube-nocookie.com/embed/'+o.id+'?autoplay=1&amp;rel=0" title="'+o.title+'" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>'+cr}}
/* ---------- echte getallenlijn op schaal met sprongen ----------
   P = punten [start, ..., eind]; labs = ['+ 5','+ 3']; o.show = aantal sprongen; o.q = eind als '?'; o.mark = getal dat oplicht */
function nlJ(P,labs,o){o=o||{};const show=o.show==null?labs.length:o.show,mn=Math.min(...P),mx=Math.max(...P);
  let lo=Math.floor(mn/10)*10,hi=Math.ceil(mx/10)*10;if(hi===lo)hi=lo+10;if(hi-lo<20)hi=lo+20;
  const x0=18,x1=302,u=(x1-x0)/(hi-lo),X=v=>x0+(v-lo)*u,Y=78,C=['#e8590c','#1769d2','#2b8a3e','#9c36b5','#c2255c','#0c8599'],dense=u<6,shown=P.slice(0,show+1);
  let s='<line x1="'+(x0-8)+'" y1="'+Y+'" x2="'+(x1+8)+'" y2="'+Y+'" stroke="#3a2412" stroke-width="2.5" stroke-linecap="round"/>';
  for(let v=lo;v<=hi;v++){const m10=v%10===0,m5=v%5===0;if(dense&&!m5)continue;const h=m10?9:m5?6:4;s+='<line x1="'+X(v).toFixed(1)+'" y1="'+(Y-h)+'" x2="'+X(v).toFixed(1)+'" y2="'+(Y+h)+'" stroke="#3a2412" stroke-width="'+(m10?2.2:1.3)+'"/>'}
  const near=v=>shown.some(p=>Math.abs(p-v)*u<26)||(o.mark!=null&&Math.abs(o.mark-v)*u<26);
  for(let v=lo;v<=hi;v+=10){if(near(v))continue;s+='<text x="'+X(v).toFixed(1)+'" y="'+(Y+26)+'" class="glt">'+v+'</text>'}
  if(o.mark!=null&&!shown.includes(o.mark))s+='<circle cx="'+X(o.mark).toFixed(1)+'" cy="'+Y+'" r="8" fill="#fff3bf" stroke="#f2c94c" stroke-width="2.5"/><text x="'+X(o.mark).toFixed(1)+'" y="'+(Y+26)+'" class="glp" style="fill:#2b8a3e">'+o.mark+'</text>';
  let pxm=-99,ply=0;
  for(let j=0;j<show;j++){const a=P[j],b=P[j+1],xa=X(a),xb=X(b),w=Math.abs(xb-xa),hg=Math.max(14,Math.min(40,w*0.45)),xm=(xa+xb)/2,c=C[j%C.length],ey=Y-6,cy=ey-2*hg;let ly=ey-hg-7;if(Math.abs(xm-pxm)<34)ly=Math.min(ly,ply)-16;pxm=xm;ply=ly;
    s+='<path d="M'+xa.toFixed(1)+' '+ey+' Q'+xm.toFixed(1)+' '+cy.toFixed(1)+' '+xb.toFixed(1)+' '+ey+'" fill="none" stroke="'+c+'" stroke-width="3"/>';
    const dx=xb-xm,dy=ey-cy,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,al=9,sn=Math.sin(0.45),cs=Math.cos(0.45);
    s+='<path d="M'+(xb-al*(ux*cs-uy*sn)).toFixed(1)+' '+(ey-al*(ux*sn+uy*cs)).toFixed(1)+'L'+xb.toFixed(1)+' '+ey+'L'+(xb-al*(ux*cs+uy*sn)).toFixed(1)+' '+(ey-al*(uy*cs-ux*sn)).toFixed(1)+'" fill="none" stroke="'+c+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    s+='<text x="'+xm.toFixed(1)+'" y="'+ly.toFixed(1)+'" class="glj" style="fill:'+c+'">'+labs[j]+'</text>'}
  let lx=-99,ly=Y+26,ll=0;
  shown.slice().map((v,j)=>[v,j]).sort((p,q)=>p[0]-q[0]).forEach(([v,j])=>{const q=o.q&&j===P.length-1,x=X(v),t=q?'?':String(v),gap=(ll+t.length)*5+6;let y=Y+26;if(Math.abs(x-lx)<gap)y=ly===Y+26?Y+44:Y+26;lx=x;ly=y;ll=t.length;
    s+='<circle cx="'+x.toFixed(1)+'" cy="'+Y+'" r="5" fill="'+(j===0?'#3a2412':C[(j-1)%C.length])+'"/><text x="'+x.toFixed(1)+'" y="'+y+'" class="glp"'+(q?' style="fill:#b08d6e"':'')+'>'+(q?'?':v)+'</text>'});
  return '<svg class="fig glijn" viewBox="0 0 320 '+(Y+52)+'" role="img" aria-label="'+(o.aria||'Getallenlijn met sprongen')+'">'+s+'</svg>'}
/* splitsen: n in a en b (zoals een splitsbeen) */
function splitSvg(n,a,b,o){o=o||{};const bx=(x,y,v,f,c)=>'<rect x="'+x+'" y="'+y+'" width="50" height="34" rx="9" fill="'+f+'" stroke="'+c+'" stroke-width="2.5"/><text x="'+(x+25)+'" y="'+(y+25)+'" style="fill:'+(c==='#3a2412'?'#3a2412':c)+'">'+v+'</text>';
  return '<svg class="fig split" viewBox="0 0 160 96" role="img" aria-label="'+(o.aria||(n+' splitsen in '+a+' en '+b))+'">'+bx(55,3,n,'#fff','#3a2412')+'<path d="M68 37L44 58M92 37L116 58" stroke="#3a2412" stroke-width="2.5" stroke-linecap="round"/>'+bx(17,59,a,'#fff1e0','#e8590c')+bx(93,59,b,'#e7f0ff','#1769d2')+'</svg>'}
/* widget: plus of min via 10 (5 + 8 = 5 + 5 + 3), stap voor stap */
function wVia10(box,EX,op){let i=0,k=0;const plus=op!=='−';
  const paint=()=>{const a=EX[i][0],b=EX[i][1],f=plus?10-a:a-10,r=b-f,end=plus?a+b:a-b,s=plus?'+ ':'− ';
    const fig=(k>=1?splitSvg(b,f,r):'')+nlJ([a,10,end],[s+f,s+r],{show:k<2?0:k===2?1:2,mark:k<2?10:null,aria:'Getallenlijn: '+a+(plus?' plus ':' min ')+b});
    const say=[(plus?'Hoe reken je <b>'+a+' + '+b+'</b>? Maak eerst 10.':'Hoe reken je <b>'+a+' − '+b+'</b>? Ga eerst terug naar 10.')+' Je begint bij '+a+'.',
      (plus?'Hoeveel moet er bij '+a+' om 10 te maken? <b>'+f+'</b>.':'Van '+a+' terug naar 10 is <b>'+f+'</b>.')+' Splits '+b+' in <b>'+f+'</b> en <b>'+r+'</b>.',
      'Spring eerst '+s+f+': '+a+' '+op+' '+f+' = <b>10</b>.',
      'Dan nog '+s+r+': 10 '+op+' '+r+' = <b>'+end+'</b>.',
      'Dus '+a+' '+op+' '+b+' = <b>'+end+'</b>.'][k];
    box.innerHTML='<div class="bigv">'+a+' '+op+' '+b+' = '+(k>=4?'<span class="t">'+end+'</span>':'?')+'</div>'+fig+'<div class="say">'+say+'</div>'
      +'<div class="row" style="justify-content:center">'+(k>0?'<button class="btn alt small" id="v0" type="button">Opnieuw</button>':'')+'<button class="btn" id="vb" type="button">'+(k<4?'Volgende stap':'Nieuwe som')+'</button></div>';
    $('#vb',box).onclick=()=>{sfx('tap');if(k<4)k++;else{k=0;i=(i+1)%EX.length}paint()};if(k>0)$('#v0',box).onclick=()=>{sfx('tap');k=0;paint()}};
  paint()}
