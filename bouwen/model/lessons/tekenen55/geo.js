/* ---------- meetkunde: kompasroos en hoeken ---------- */
const rad=d=>d*Math.PI/180;
const f1=n=>(+n).toFixed(1);
const N360=b=>((b%360)+360)%360;
const RC=[130,130],RR=100;
const PB=(C,b,r)=>[C[0]+r*Math.sin(rad(b)),C[1]-r*Math.cos(rad(b))];
const cls=d=>Math.abs(d-90)<.5?'recht':d<90?'scherp':'stomp';
const ADJ={recht:'rechte',scherp:'scherpe',stomp:'stompe'};
const O3=()=>[O('recht','Recht'),O('scherp','Scherp'),O('stomp','Stomp')];
function roseInner(){const C=RC,R=RR;let s='<circle cx="130" cy="130" r="100" fill="rgba(238,246,255,.55)" stroke="#17324d" stroke-width="2"/><circle cx="130" cy="130" r="72" fill="rgba(255,255,255,.35)" stroke="#9fbbd6" stroke-width="1"/>';
  s+='<line x1="130" y1="58" x2="130" y2="202" stroke="#c4dcf2" stroke-width="1"/><line x1="58" y1="130" x2="202" y2="130" stroke="#c4dcf2" stroke-width="1"/>';
  for(let a=0;a<360;a+=5){const L=a%30===0?14:a%10===0?9:5,p=PB(C,a,R),q=PB(C,a,R-L);s+='<line x1="'+f1(p[0])+'" y1="'+f1(p[1])+'" x2="'+f1(q[0])+'" y2="'+f1(q[1])+'" stroke="#17324d" stroke-width="'+(a%10===0?1.4:.8)+'"/>'}
  for(let a=0;a<360;a+=30){const p=PB(C,a,R-23);s+='<text class="rn" text-anchor="middle" dominant-baseline="middle" x="'+f1(p[0])+'" y="'+f1(p[1])+'">'+a+'</text>'}
  [['N',0],['O',90],['Z',180],['W',270]].forEach(x=>{const p=PB(C,x[1],R-47);s+='<text class="rl" text-anchor="middle" dominant-baseline="middle" x="'+f1(p[0])+'" y="'+f1(p[1])+'">'+x[0]+'</text>'});
  return s}
function arcD(b1,b2,r){let d=N360(b2-b1);const p=PB(RC,b1,r),q=PB(RC,b2,r);return 'M'+f1(p[0])+','+f1(p[1])+' A'+r+' '+r+' 0 '+(d>180?1:0)+' 1 '+f1(q[0])+','+f1(q[1])}
function sqD(b1,b2,s){const p=PB(RC,b1,s),q=PB(RC,b2,s),m=[p[0]+q[0]-RC[0],p[1]+q[1]-RC[1]];return 'M'+f1(p[0])+','+f1(p[1])+' L'+f1(m[0])+','+f1(m[1])+' L'+f1(q[0])+','+f1(q[1])}
/* o: legs [{b,col,w,len}], rot (graden), noRose, hl [{b,t}], arc [b1,b2], arcs [{a:[b1,b2],r,col}], right (vierkantje), name (hoekletter), max, id, rid, aria, ends [{b,t}], full (vaste kijkdoos) */
function roseSvg(o){o=o||{};const nr=!!o.noRose;
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const add=(x,y,m)=>{m=m||0;x0=Math.min(x0,x-m);y0=Math.min(y0,y-m);x1=Math.max(x1,x+m);y1=Math.max(y1,y+m)};
  add(130,130,4);
  let s='';
  if(!nr)s+='<g'+(o.rid?' id="'+o.rid+'"':'')+' style="transform-origin:130px 130px;transform:rotate('+(o.rot||0)+'deg)">'+roseInner()+'</g>';
  (o.legs||[]).forEach(l=>{const L=l.len||(nr?112:120),q=PB(RC,l.b,L);add(q[0],q[1],4);s+='<line x1="130" y1="130" x2="'+f1(q[0])+'" y2="'+f1(q[1])+'" stroke="'+(l.col||'#2a6fdb')+'" stroke-width="'+(l.w||4)+'" stroke-linecap="round"/>'});
  const AR=(a,r,col,w)=>{[a[0],a[1],a[0]+N360(a[1]-a[0])/2].forEach(b=>{const p=PB(RC,b,r);add(p[0],p[1],3)});return '<path d="'+arcD(a[0],a[1],r)+'" fill="none" stroke="'+(col||'#d6336c')+'" stroke-width="'+(w||3)+'"/>'};
  if(o.arc){if(o.right){[o.arc[0],o.arc[1]].forEach(b=>{const p=PB(RC,b,22);add(p[0],p[1],3)});s+='<path d="'+sqD(o.arc[0],o.arc[1],22)+'" fill="none" stroke="#d6336c" stroke-width="3" stroke-linejoin="round"/>'}else s+=AR(o.arc,nr?30:20)}
  (o.arcs||[]).forEach(a=>{s+=AR(a.a,a.r,a.col,a.w)});
  (o.ends||[]).forEach(e=>{const p=PB(RC,e.b,nr?126:126);add(p[0],p[1],10);s+='<text class="bub" text-anchor="middle" dominant-baseline="middle" x="'+f1(p[0])+'" y="'+f1(p[1])+'" style="fill:#17324d">'+e.t+'</text>'});
  (o.hl||[]).forEach(h=>{const p=PB(RC,h.b,RR-4),q=PB(RC,h.b,RR+16);add(q[0],q[1],14);s+='<circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="6" fill="#ffc533" stroke="#b35f00" stroke-width="2"/><text class="bub" text-anchor="middle" dominant-baseline="middle" x="'+f1(q[0])+'" y="'+f1(q[1])+'">'+h.t+'</text>'});
  if(o.name){const bis=(o.arc?o.arc[0]+N360(o.arc[1]-o.arc[0])/2:0)+180,p=PB(RC,bis,nr?22:34);add(p[0],p[1],8);s+='<text class="lt" text-anchor="middle" dominant-baseline="middle" x="'+f1(p[0])+'" y="'+f1(p[1])+'">'+o.name+'</text>'}
  s+='<circle cx="130" cy="130" r="4.5" fill="#d6336c" stroke="#fff" stroke-width="1.5"/>';
  let vb;
  if(!nr||o.full){vb='-10 -10 280 280'}
  else{x0-=14;y0-=14;x1+=14;y1+=14;let w=x1-x0,h=y1-y0,cx=(x0+x1)/2,cy=(y0+y1)/2;w=Math.max(w,150);h=Math.max(h,110);if(w/h>2)h=w/2;if(h/w>1.25)w=h/1.25;vb=f1(cx-w/2)+' '+f1(cy-h/2)+' '+f1(w)+' '+f1(h)}
  return '<svg class="fig'+(o.dr?' dr':'')+'"'+(o.id?' id="'+o.id+'"':'')+' viewBox="'+vb+'" style="max-width:'+(o.max||300)+'px;max-height:'+(nr?230:320)+'px" role="img" aria-label="'+(o.aria||'Kompasroos met een hoek')+'">'+s+'</svg>'}
const FIGC=svg=>'<div class="center">'+svg+'</div>';
/* aflezen: 0°-lijn (grijs) en blauwe lijn */
const FIGREAD=X=>FIGC(roseSvg({legs:[{b:0,col:'#8aa3bd',w:3},{b:X}],hl:[{b:X,t:'?'}],aria:'Kompasroos. De blauwe lijn wijst naar een getal.'}));
/* meten: roos met 0° op het eerste been */
const FIGMEAS=(b1,d,nm)=>FIGC(roseSvg({legs:[{b:b1},{b:b1+d}],rot:b1,hl:[{b:b1+d,t:'?'}],arc:[b1,b1+d],name:nm,aria:'Kompasroos op een hoek. De 0° ligt op een been.'}));
/* alleen een hoek */
const FIGANG=(b1,d,nm)=>FIGC(roseSvg({noRose:true,legs:[{b:b1},{b:b1+d}],arc:[b1,b1+d],right:Math.abs(d-90)<.5,name:nm,max:240,aria:'Een hoek'}));
const FIGLEG=(b1,d,L1,L2)=>FIGC(roseSvg({noRose:true,legs:[{b:b1},{b:b1+d}],ends:[{b:b1,t:L1},{b:b1+d,t:L2}],arc:[b1,b1+d],max:240,aria:'Een hoek met twee benen'}));
/* ---------- extra voor 5.5 Hoeken tekenen ---------- */
const BL='#2a6fdb',RO5='#d6336c',INK5='#17324d',GEEL='rgba(255,197,51,.38)';
const P2=p=>f1(p[0])+','+f1(p[1]);
const LN5=(p,q,c,w,ex)=>'<line x1="'+f1(p[0])+'" y1="'+f1(p[1])+'" x2="'+f1(q[0])+'" y2="'+f1(q[1])+'" stroke="'+c+'" stroke-width="'+(w||4)+'" stroke-linecap="round"'+(ex||'')+'/>';
const TX5=(p,t,c,cl)=>'<text class="'+(cl||'bub')+'" text-anchor="middle" dominant-baseline="middle" x="'+f1(p[0])+'" y="'+f1(p[1])+'"'+(c?' style="fill:'+c+'"':'')+'>'+t+'</text>';
/* een hoek met hoekpunt V: eerste been b1, tweede been b1+d (met de klok mee) */
function hoekje(V,b1,d,L,o){o=o||{};const p=PB(V,b1,L),q=PB(V,b1+d,L);let s='';
  if(o.papier){const a=PB(V,b1,34),c=PB(V,b1+90,34),m=[a[0]+c[0]-V[0],a[1]+c[1]-V[1]];s+='<polygon points="'+P2(V)+' '+P2(a)+' '+P2(m)+' '+P2(c)+'" fill="'+GEEL+'" stroke="#b88600" stroke-width="1.5"/>'}
  s+=LN5(V,p,o.c1||BL,o.w||4)+LN5(V,q,o.c2||BL,o.w||4);
  if(o.boog!==false){if(Math.abs(d-90)<.5){const a=PB(V,b1,13),c=PB(V,b1+90,13),m=[a[0]+c[0]-V[0],a[1]+c[1]-V[1]];s+='<path d="M'+P2(a)+' L'+P2(m)+' L'+P2(c)+'" fill="none" stroke="'+RO5+'" stroke-width="2.5"/>'}
    else{const r=o.r||18,a=PB(V,b1,r),c=PB(V,b1+d,r);s+='<path d="M'+P2(a)+' A'+r+' '+r+' 0 '+(d>180?1:0)+' 1 '+P2(c)+'" fill="none" stroke="'+RO5+'" stroke-width="2.5"/>'}}
  if(o.lab)s+=TX5(PB(V,b1+d/2,(o.r||18)+17),o.lab,RO5);
  s+='<circle cx="'+f1(V[0])+'" cy="'+f1(V[1])+'" r="3.5" fill="'+INK5+'"/>';
  if(o.naam)s+=TX5(PB(V,b1+d/2+180,15),o.naam,INK5,'lt');
  return s}
const SVG5=(vb,s,al,mx)=>'<svg class="fig" viewBox="'+vb+'" style="max-width:'+(mx||320)+'px" role="img" aria-label="'+al+'">'+s+'</svg>';
/* plaatje: 45°, 90° en 180° (hulp om te schatten) */
function hulpFig(){let s='';
  const V1=[22,92],V2=[120,92],V3=[248,92];
  s+='<rect x="'+V2[0]+'" y="'+(V2[1]-62)+'" width="62" height="62" fill="#fff" stroke="#c9d3df" stroke-width="1.5"/>';
  s+=hoekje(V1,90,-45,64,{lab:'45°',boog:false})+'<path d="M'+P2(PB(V1,90,20))+' A20 20 0 0 0 '+P2(PB(V1,45,20))+'" fill="none" stroke="'+RO5+'" stroke-width="2.5"/>';
  s+=hoekje(V2,0,90,64,{lab:'90°',papier:true});
  s+=LN5([V3[0]-44,V3[1]],[V3[0]+44,V3[1]],BL,4)+'<path d="M'+(V3[0]+16)+','+V3[1]+' A16 16 0 0 0 '+(V3[0]-16)+','+V3[1]+'" fill="none" stroke="'+RO5+'" stroke-width="2.5"/>'+TX5([V3[0],V3[1]-30],'180°',RO5)+'<circle cx="'+V3[0]+'" cy="'+V3[1]+'" r="3.5" fill="'+INK5+'"/>';
  s+=TX5([V1[0]+28,V1[1]+22],'de helft','#5b6b7d','rn')+TX5([V2[0]+31,V2[1]+22],'hoek van papier','#5b6b7d','rn')+TX5([V3[0],V3[1]+22],'rechte lijn','#5b6b7d','rn');
  return SVG5('0 0 300 122',s,'Drie hoeken: 45 graden is de helft van de hoek van papier, 90 graden is de hoek van papier, 180 graden is een rechte lijn',340)}
Object.assign(HP,{
  helft:()=>'<div class="center">'+hulpFig()+'</div><p class="hcap">De hoek van een blad papier is <b>90°</b>. Vouw hem dubbel: dat is <b>45°</b>. Een rechte lijn is <b>180°</b>.</p>',
  stipje:()=>FIGC(roseSvg({legs:[{b:0}],hl:[{b:40,t:'40°'}],arcs:[{a:[0,40],r:60,col:'#e8870a',w:3}],aria:'Kompasroos met 0 graden op het been en een stipje bij 40 graden',max:260}))+'<p class="hcap">Zo zet je een stipje bij <b>40°</b>. Bij jou is het getal anders.<br>Begin bij <b>0</b> op het been. Tel <b>met de klok mee</b> tot je getal. Zet daar het stipje.</p>',
  draai:()=>FIGC(roseSvg({legs:[{b:300}],rot:-60,aria:'Een schuin been. De kompasroos is gedraaid: 0 graden ligt op het been.',max:260}))+'<p class="hcap">Staat het been <b>schuin</b>? Draai dan de kompasroos tot de lijn van <b>0°</b> precies op het been ligt.</p>'
});
