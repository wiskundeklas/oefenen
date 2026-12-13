/* ---------- videodeurbel: plattegrond met kijkhoek en afstand ---------- */
const rad=d=>d*Math.PI/180,deg=r=>r*180/Math.PI;
const f1=n=>(+n).toFixed(1);
const fm=x=>String(Math.round(x*10)/10).replace('.',',');
const cls=d=>Math.abs(d-90)<.5?'recht':d<90?'scherp':'stomp';
const ADJ={recht:'rechte',scherp:'scherpe',stomp:'stompe'};
const O3=()=>[O('scherp','Scherp'),O('recht','Recht'),O('stomp','Stomp')];
const C={INK:'#17324d',BLUE:'#2a6fdb',RO:'#d6336c',OR:'#e8870a',GR:'#2f9e44',SOFT:'#8aa3bd',GRIJS:'#6b7a8c'};
/* plattegrond: 1 m = K pixels. B = de deurbel. t = richting in graden: 0 = rechts, 90 = recht naar voren (omlaag), 180 = links */
const PW=320,PH=200,PK=26,PB=[160,34];
const PT=(B,t,L)=>[B[0]+L*Math.cos(rad(t)),B[1]+L*Math.sin(rad(t))];
const P2=p=>f1(p[0])+','+f1(p[1]);
const LN=(p,q,st,w,ex)=>'<line x1="'+f1(p[0])+'" y1="'+f1(p[1])+'" x2="'+f1(q[0])+'" y2="'+f1(q[1])+'" stroke="'+st+'" stroke-width="'+(w||3)+'" stroke-linecap="round"'+(ex||'')+'/>';
const TX=(p,t,col,cl)=>'<text class="'+(cl||'bub')+'" text-anchor="middle" dominant-baseline="middle" x="'+f1(p[0])+'" y="'+f1(p[1])+'"'+(col?' style="fill:'+col+'"':'')+'>'+t+'</text>';
/* kan de deurbel b (a = kijkhoek, r = meter) persoon p (x, y in meter) zien? */
const hoekVan=p=>Math.abs(deg(Math.atan2(p.x,p.y)));
const waarom=(b,p)=>hoekVan(p)>b.a/2+1e-9?'kant':Math.hypot(p.x,p.y)>b.r+1e-9?'ver':'ok';
const ziet=(b,p)=>waarom(b,p)==='ok';
/* een kijkhoek als taartpunt */
function sector(B,K,b){const h=b.a/2,t1=90-h,t2=90+h,R=b.r*K,p1=PT(B,t1,R),p2=PT(B,t2,R),col=b.col||C.BLUE;let s='';
  if(b.fill!==false)s+='<path d="M'+P2(B)+' L'+P2(p1)+' A'+f1(R)+' '+f1(R)+' 0 '+(b.a>180?1:0)+' 1 '+P2(p2)+' Z" fill="'+(b.fc||col)+'" fill-opacity="'+(b.op||.17)+'"/>';
  if(b.verder){const L=600;s+=LN(p1,PT(B,t1,L),col,2,' stroke-dasharray="4 6" stroke-opacity=".6"')+LN(p2,PT(B,t2,L),col,2,' stroke-dasharray="4 6" stroke-opacity=".6"')}
  if(b.legs!==false)s+=LN(B,p1,col,b.w||3)+LN(B,p2,col,b.w||3);
  if(b.arc!==false)s+='<path d="M'+P2(p1)+' A'+f1(R)+' '+f1(R)+' 0 '+(b.a>180?1:0)+' 1 '+P2(p2)+'" fill="none" stroke="'+col+'" stroke-width="2.5"'+(b.dash===false?'':' stroke-dasharray="7 5"')+'/>';
  if(b.alab||b.mark){const r0=18,q1=PT(B,t1,r0),q2=PT(B,t2,r0);
    s+=Math.abs(b.a-90)<.5?'<path d="M'+P2(PT(B,t1,14))+' L'+P2([PT(B,t1,14)[0]+PT(B,t2,14)[0]-B[0],PT(B,t1,14)[1]+PT(B,t2,14)[1]-B[1]])+' L'+P2(PT(B,t2,14))+'" fill="none" stroke="'+C.RO+'" stroke-width="2.5"/>'
      :'<path d="M'+P2(q1)+' A'+r0+' '+r0+' 0 0 1 '+P2(q2)+'" fill="none" stroke="'+C.RO+'" stroke-width="2.5"/>';
    if(b.alab)s+=TX(PT(B,90,b.a>150?33:36),b.alab===true?b.a+'°':b.alab,C.RO)}
  if(b.rlab){const t=90-Math.min(h*.55,48),q=PT(B,t,R+14);s+=TX(q,b.rlab===true?fm(b.r)+' m':b.rlab,col)}
  if(b.name){const q=PT(B,90+(b.nt||0)*h,Math.max(R*(b.nr||.62),40));s+=TX(q,b.name,col)}
  return s}
/* een persoon (van bovenaf): rondje met een letter */
function persoon(B,K,p){const c=[B[0]+p.x*K,B[1]+p.y*K];let s='<g'+(p.tap?' class="vdp" data-p="'+p.i+'" role="button" tabindex="0" aria-label="Persoon '+p.n+'" style="cursor:pointer"':'')+'>';
  if(p.tap)s+='<circle cx="'+f1(c[0])+'" cy="'+f1(c[1])+'" r="20" fill="#fff" fill-opacity=".01"/>';
  if(p.mark)s+='<circle cx="'+f1(c[0])+'" cy="'+f1(c[1])+'" r="16" fill="none" stroke="'+(p.mark==='ok'?C.GR:p.mark==='sel'?C.OR:C.RO)+'" stroke-width="3.5"'+(p.mark==='sel'?' stroke-dasharray="4 3"':'')+'/>';
  s+='<circle cx="'+f1(c[0])+'" cy="'+f1(c[1])+'" r="11" fill="'+(p.col||C.OR)+'" stroke="#fff" stroke-width="2.5"/>'+TX([c[0],c[1]+.5],p.n,'#fff','hp-n')+'</g>';
  return s}
/* de hele plattegrond */
function plan(o){o=o||{};const W=o.W||PW,H=o.H||PH,K=o.K||PK,B=o.B||[W/2,PB[1]];let s='';
  s+='<rect x="0" y="'+B[1]+'" width="'+W+'" height="'+(H-B[1])+'" fill="#f6f9fd"/>';
  if(o.grid){let g='';for(let x=B[0]%K;x<=W;x+=K)g+='M'+f1(x)+','+B[1]+'V'+H;for(let y=B[1]+K;y<=H;y+=K)g+='M0,'+f1(y)+'H'+W;s+='<path d="'+g+'" stroke="#c9d8ea" stroke-width="1"/>'}
  (o.bells||[]).forEach(b=>{if(b.under)s+=b.under});
  (o.bells||[]).forEach(b=>{s+=sector(b.at||B,K,b)});
  if(o.extra)s+=o.extra;
  const doors=o.doors||[B[0]];s+='<rect x="0" y="0" width="'+W+'" height="'+B[1]+'" fill="#e3e9f1"/>';
  const DX=d=>Array.isArray(d)?d[0]:d;
  doors.forEach(d=>{const x=DX(d);s+='<rect x="'+(x-24)+'" y="'+(B[1]-25)+'" width="48" height="25" rx="2" fill="#cbd6e3" stroke="#8aa3bd" stroke-width="1.5"/>'+(Array.isArray(d)?TX([x,B[1]-13],d[1],d[2]||C.INK,'lt'):TX([x,B[1]-13],o.lab||'deur',C.INK,'rn'))});
  (o.tags||[]).forEach(t=>{s+=TX([t[0],t[1]],t[2],t[3]||C.SOFT,'lt')});
  s+='<line x1="0" y1="'+B[1]+'" x2="'+W+'" y2="'+B[1]+'" stroke="'+C.BLUE+'" stroke-width="2.5"/>';
  (o.ppl||[]).forEach((p,i)=>{s+=persoon(B,K,Object.assign({i},p))});
  if(o.top)s+=o.top;
  doors.forEach(d=>{s+='<circle cx="'+DX(d)+'" cy="'+B[1]+'" r="5" fill="'+C.INK+'" stroke="#fff" stroke-width="2"/>'});
  return '<svg class="fig'+(o.cl?' '+o.cl:'')+'"'+(o.id?' id="'+o.id+'"':'')+' viewBox="0 0 '+W+' '+H+'" style="max-width:'+(o.max||340)+'px" role="img" aria-label="'+(o.aria||'Plattegrond van bovenaf: een deur met een videodeurbel en de kijkhoek')+'">'+s+'</svg>'}
const FIGC=svg=>'<div class="center">'+svg+'</div>';
/* een losse persoon maken: kind = 'ok' (te zien), 'ver' (te ver weg) of 'kant' (naast de kijkhoek) */
function persOf(b,kind,others){others=others||[];const h=b.a/2,mx=(PW/2-16)/PK,my=(PH-PB[1]-16)/PK;
  /* bij de getallen (kijkhoek en afstand) zetten we geen persoon */
  const phi=Math.min(h*.55,48),L=(b.r*PK+14)/PK,keep=[{x:0,y:1.35},{x:L*Math.sin(rad(phi)),y:L*Math.cos(rad(phi))}];
  for(let i=0;i<600;i++){let d,t;
    if(kind==='ok'){d=b.r*(.35+.5*Math.random());t=(Math.random()*2-1)*Math.max(h-10,4)}
    else if(kind==='ver'){d=b.r+.8+Math.random()*1.3;t=(Math.random()*2-1)*Math.min(h-10,50)}
    else{if(h>76)return null;d=Math.min(b.r*(.45+.45*Math.random()),4.6);t=(Math.random()<.5?-1:1)*(h+10+Math.random()*(82-h-10))}
    const p={x:Math.round(d*Math.sin(rad(t))*10)/10,y:Math.round(d*Math.cos(rad(t))*10)/10};
    if(p.y<.5||Math.abs(p.x)>mx||p.y>my)continue;
    if(waarom(b,p)!==kind)continue;
    const dd=Math.hypot(p.x,p.y),tt=hoekVan(p);
    /* duidelijk binnen of buiten: niet op een been of op de boog */
    if(kind==='ok'&&(dd>b.r-.6||dd*Math.sin(rad(h-tt))<.6))continue;
    if(kind==='ver'&&(dd<b.r+.8||dd*Math.sin(rad(h-tt))<.6))continue;
    if(kind==='kant'&&dd*Math.sin(rad(tt-h))<.7)continue;
    if(keep.some(q=>Math.abs(q.x-p.x)<1.4&&Math.abs(q.y-p.y)<.85))continue;
    if(others.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<1.1))continue;
    return p}
  return null}
/* hoeveel hokjes van 1 bij 1 meter liggen (met het midden) in het gebied? */
function hokjes(b){let n=0;for(let x=-8;x<8;x++)for(let y=0;y<8;y++){const p={x:x+.5,y:y+.5};if(ziet(b,p))n++}return n}
/* ---------- plaatjes bij "Laat zien" (alleen voor deze les) ---------- */
Object.assign(HP,{
  kijkhoek:()=>FIGC(plan({bells:[{a:120,r:4,alab:true}],max:300,aria:'Een deurbel met een kijkhoek van 120 graden'}))+'<p class="hcap">De hoek begint bij de <b>deurbel</b>: dat is het hoekpunt.<br>Het getal met het rondje (°) bij de deurbel is de <b>kijkhoek</b>. Hier is dat 120°.</p>',
  afstand:()=>FIGC(plan({bells:[{a:120,r:4,rlab:true}],max:300,aria:'Een deurbel die 4 meter ver kijkt'}))+'<p class="hcap">De <b>boog</b> laat zien hoe ver de deurbel kijkt.<br>Het getal met <b>m</b> (meter) bij de boog is de afstand. Hier is dat 4 m.</p>',
  gebied:()=>{const b={a:100,r:3.5,op:.45,fc:'#9aa5b1',col:C.INK,dash:false};
    return FIGC(plan({bells:[b],max:300,aria:'Het gebied tussen de twee benen en binnen de boog is gekleurd'}))+'<p class="hcap">Kleur alleen het stuk <b>tussen de twee benen</b> én <b>binnen de boog</b>.<br>Het lijkt op een punt van een taart.</p>'},
  geo120:()=>'<p class="hcap">Zo teken je een hoek van <b>120°</b>. Bij jou is het getal anders.</p>'+geoFig({a:120,st:2,one:true,max:300,aria:'Een geodriehoek op het rode been met een stip bij 120 graden'})+'<p class="hcap">❶ Het midden (0) ligt op de deurbel. ❷ De lange rand ligt op het rode been. ❸ Tel vanaf de 0 die <b>op het rode been</b> ligt. Zet een stip bij 120.</p>'+geoFig({a:120,st:3,max:300,aria:'Het tweede been door de stip: een hoek van 120 graden'})+'<p class="hcap">❹ Haal de geodriehoek weg. Trek een lijn van de deurbel door de stip.</p>',
  passer:()=>passerFig(5)+'<p class="hcap">Zet de punt van de passer op de <b>0</b> van je geodriehoek. Zet het potlood op de <b>5</b>. Nu staat de passer op 5 cm.<br>Zet daarna de punt op de <b>deurbel</b> en draai de boog van het ene been naar het andere been.</p>'
});
/* ---------- geodriehoek op een been ---------- */
/* a = kijkhoek die je tekent. Het rode been gaat linksaf naar beneden. st: 0 = alleen been, 1 = geodriehoek erop, 2 = twee stippen, 3 = tweede been */
function geoFig(o){const a=o.a,g=(180-a)/2,W=320,H=222,B=[160,82],L=132,rho=72;
  const u=[-Math.cos(rad(g)),Math.sin(rad(g))],n=[Math.sin(rad(g)),Math.cos(rad(g))];
  const at=(phi,r)=>[B[0]+r*(Math.cos(rad(phi))*u[0]+Math.sin(rad(phi))*n[0]),B[1]+r*(Math.cos(rad(phi))*u[1]+Math.sin(rad(phi))*n[1])];
  const leg1=[B[0]+u[0]*190,B[1]+u[1]*190],dir2=at(a,1),leg2=[B[0]+(dir2[0]-B[0])*190,B[1]+(dir2[1]-B[1])*190];
  let s='<rect x="0" y="'+B[1]+'" width="'+W+'" height="'+(H-B[1])+'" fill="#f6f9fd"/><rect x="0" y="0" width="'+W+'" height="'+B[1]+'" fill="#e3e9f1"/>'+TX([B[0]-62,B[1]-14],'videodeurbel',C.INK,'rn')+'<line x1="0" y1="'+B[1]+'" x2="'+W+'" y2="'+B[1]+'" stroke="'+C.BLUE+'" stroke-width="2.5"/>';
  s+=LN(B,leg1,C.RO,3.5);
  if(o.st>=3){s+=LN(B,leg2,C.RO,3.5);const r0=26,q1=at(0,r0),q2=at(a,r0);s+='<path d="M'+P2(q1)+' A'+r0+' '+r0+' 0 0 '+(u[0]*n[1]-u[1]*n[0]>0?1:0)+' '+P2(q2)+'" fill="none" stroke="'+C.OR+'" stroke-width="3"/>'+TX(at(a/2,44),a+'°',C.OR)}
  if(o.st>=1&&o.st<3||o.hint){const A=[B[0]+u[0]*L,B[1]+u[1]*L],Bq=[B[0]-u[0]*L,B[1]-u[1]*L],T=[B[0]+n[0]*L,B[1]+n[1]*L];
    let gg='<polygon points="'+P2(A)+' '+P2(Bq)+' '+P2(T)+'" fill="rgba(255,197,51,.30)" stroke="#b88600" stroke-width="2" stroke-linejoin="round"/>';
    const sw=(u[0]*n[1]-u[1]*n[0]>0?1:0),a0=at(0,rho),a1=at(180,rho);
    gg+='<path d="M'+P2(a0)+' A'+rho+' '+rho+' 0 0 '+sw+' '+P2(a1)+'" fill="none" stroke="#b88600" stroke-width="1.2" stroke-opacity=".7"/>';
    const LAB=[0,90,180,a,180-a];
    for(let phi=0;phi<=180;phi+=10){const big=LAB.includes(phi);gg+=LN(at(phi,rho),at(phi,rho-(big?10:5)),'#8a6a00',big?1.8:1)}
    [...new Set(LAB)].forEach(phi=>{gg+=TX(at(phi,rho+11),String(phi),'#4a3800','rn')+TX(at(phi,rho-20),String(180-phi),'#8a6a00','rn')});
    gg+=TX(at(90,20),'0','#4a3800','rn');
    s+='<g'+(o.hint&&o.st>=3?' opacity=".55"':'')+'>'+gg+'</g>'}
  if(o.st===2&&o.one){const pa=at(a,rho);s+='<circle cx="'+f1(pa[0])+'" cy="'+f1(pa[1])+'" r="6.5" fill="'+C.BLUE+'" stroke="#fff" stroke-width="2"/>'}
  else if(o.st===2){const pa=at(a,rho),pb=at(180-a,rho),ab=o.ab||['A','B'];
    const stip=(p,k,l)=>'<g'+(o.tap?' class="vdp" data-s="'+k+'" role="button" tabindex="0" aria-label="Stip '+l+'" style="cursor:pointer"':'')+'>'+(o.tap?'<circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="18" fill="#fff" fill-opacity=".01"/>':'')+'<circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="6.5" fill="'+C.BLUE+'" stroke="#fff" stroke-width="2"/></g>';
    s+=stip(pa,'a',ab[0])+stip(pb,'b',ab[1])+TX(at(a,rho+34),ab[0],C.BLUE)+TX(at(180-a,rho+34),ab[1],C.BLUE)}
  if(o.st>=3&&o.dot!==false){const pa=at(a,rho);s+='<circle cx="'+f1(pa[0])+'" cy="'+f1(pa[1])+'" r="5" fill="'+C.BLUE+'" stroke="#fff" stroke-width="2"/>'}
  s+='<circle cx="'+B[0]+'" cy="'+B[1]+'" r="5" fill="'+C.INK+'" stroke="#fff" stroke-width="2"/>';
  return FIGC('<svg class="fig" viewBox="0 0 '+W+' '+H+'" style="max-width:'+(o.max||340)+'px" role="img" aria-label="'+(o.aria||'Een rood been met een geodriehoek erop')+'">'+s+'</svg>')}
/* ---------- passer op de geodriehoek ---------- */
function passerFig(cm,o){o=o||{};const W=320,H=150,x0=40,k=30,y=112;
  let s='<rect x="'+(x0-14)+'" y="'+y+'" width="'+(k*8+28)+'" height="30" rx="4" fill="rgba(255,197,51,.30)" stroke="#b88600" stroke-width="2"/>';
  for(let i=0;i<=16;i++){const x=x0+i*k/2;s+=LN([x,y],[x,y+(i%2?7:12)],'#8a6a00',i%2?1:1.6);if(!(i%2))s+=TX([x,y+21],String(i/2),'#5c4600','rn')}
  const P=[x0,y-2],Q=[x0+cm*k,y-2],top=[(P[0]+Q[0])/2,Math.max(18,y-62-cm*4)];
  s+=LN(top,P,'#5b6b7d',5)+LN(top,Q,'#5b6b7d',5)+'<circle cx="'+f1(top[0])+'" cy="'+f1(top[1])+'" r="7" fill="#5b6b7d"/>'+LN([top[0],top[1]-6],[top[0],top[1]-16],'#5b6b7d',4);
  s+='<path d="M'+f1(P[0]-3)+','+f1(P[1]-10)+' L'+f1(P[0])+','+f1(P[1]+1)+' L'+f1(P[0]+3)+','+f1(P[1]-10)+'Z" fill="#17324d"/>';
  s+='<rect x="'+f1(Q[0]-4)+'" y="'+f1(Q[1]-16)+'" width="8" height="13" fill="#f2c14e" stroke="#8a6a00"/><path d="M'+f1(Q[0]-4)+','+f1(Q[1]-3)+' L'+f1(Q[0])+','+f1(Q[1]+2)+' L'+f1(Q[0]+4)+','+f1(Q[1]-3)+'Z" fill="#17324d"/>';
  s+=TX([(P[0]+Q[0])/2,y-12],fm(cm)+' cm',C.BLUE);
  return FIGC('<svg class="fig" viewBox="0 0 '+W+' '+H+'" style="max-width:'+(o.max||320)+'px" role="img" aria-label="Een passer die '+fm(cm)+' centimeter open staat op een geodriehoek">'+s+'</svg>')}
