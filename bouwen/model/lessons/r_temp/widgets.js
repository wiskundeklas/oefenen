/* ---------- knoppen om mee te spelen: temperatuur ---------- */
const TC=x=>nf(x)+' °C';
/* ---------- het poppetje: andere kleren bij andere temperaturen ---------- */
const popState=t=>t<=0?0:t<=10?1:t<=17?2:t<=24?3:4;
const POPTXT=['Brrr, het vriest! Dikke jas, muts, sjaal en handschoenen aan.','Koud! Een warme jas, een muts en een sjaal.','Fris. Een trui en een lange broek.','Lekker weer! Een T-shirt is genoeg.','Warm! Een T-shirt, een korte broek en een pet.'];
function popSvg(t){const st=popState(t),SKIN='#f2c9a0',HAIR='#6b3e26',SKY=['#dfe9f5','#e3ecf5','#e4f3ff','#dff1ff','#fff1cc'][st],GR=['#f7fbff','#b8c99d','#a5d68a','#8fd16a','#9bd36b'][st];
  let s='<defs><clipPath id="popc"><rect x="0" y="0" width="170" height="230" rx="16"/></clipPath></defs><g clip-path="url(#popc)"><rect x="0" y="0" width="170" height="230" fill="'+SKY+'"/>';
  if(st>=3){const r=st===4?19:13;s+=[0,45,90,135,180,225,270,315].map(a=>{const A=a*Math.PI/180;return '<line x1="'+(140+(r+4)*Math.cos(A)).toFixed(1)+'" y1="'+(34+(r+4)*Math.sin(A)).toFixed(1)+'" x2="'+(140+(r+10)*Math.cos(A)).toFixed(1)+'" y2="'+(34+(r+10)*Math.sin(A)).toFixed(1)+'" stroke="#f5b800" stroke-width="3" stroke-linecap="round"/>'}).join('')+'<circle cx="140" cy="34" r="'+r+'" fill="#ffd43b"/>'}
  if(st===1||st===2)s+='<g fill="#fff"><ellipse cx="132" cy="36" rx="20" ry="11"/><ellipse cx="118" cy="41" rx="12" ry="8"/><ellipse cx="147" cy="41" rx="13" ry="8"/></g>';
  if(st===0)s+=[[18,28],[44,16],[30,72],[150,84],[132,22],[156,140],[14,124],[150,46],[24,170],[140,180]].map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3" fill="#fff" stroke="#b6c8e0" stroke-width="1"/>').join('');
  s+='<rect x="0" y="206" width="170" height="24" fill="'+GR+'"/>'+(st===0?'<line x1="0" y1="206" x2="170" y2="206" stroke="#c5d5ea" stroke-width="2"/>':'');
  /* benen en schoenen */
  const PANTS=['#34495e','#3d5a80','#4a6fa5','#4a6fa5'][st];
  if(st===4)s+='<rect x="68" y="150" width="15" height="50" fill="'+SKIN+'"/><rect x="87" y="150" width="15" height="50" fill="'+SKIN+'"/><rect x="65" y="148" width="40" height="24" rx="5" fill="#2b8a3e"/><line x1="85" y1="156" x2="85" y2="172" stroke="'+SKY+'" stroke-width="3"/>';
  else s+='<rect x="68" y="150" width="15" height="52" fill="'+PANTS+'"/><rect x="87" y="150" width="15" height="52" fill="'+PANTS+'"/>';
  s+=st===0?'<rect x="63" y="184" width="22" height="22" rx="5" fill="#6d4c41"/><rect x="85" y="184" width="22" height="22" rx="5" fill="#6d4c41"/>':'<ellipse cx="74" cy="203" rx="11" ry="5.5" fill="#333"/><ellipse cx="96" cy="203" rx="11" ry="5.5" fill="#333"/>';
  /* romp */
  if(st===0)s+='<rect x="50" y="86" width="70" height="88" rx="24" fill="#e03131"/><g stroke="#b02525" stroke-width="2.5"><line x1="55" y1="110" x2="115" y2="110"/><line x1="53" y1="130" x2="117" y2="130"/><line x1="54" y1="150" x2="116" y2="150"/></g><line x1="85" y1="92" x2="85" y2="172" stroke="#8f1d1d" stroke-width="2"/>';
  else if(st===1)s+='<rect x="54" y="88" width="62" height="86" rx="12" fill="#2f7d5b"/><g fill="#173f2c"><circle cx="85" cy="108" r="3.2"/><circle cx="85" cy="126" r="3.2"/><circle cx="85" cy="144" r="3.2"/></g>';
  else if(st===2)s+='<rect x="57" y="90" width="56" height="64" rx="14" fill="#7e57c2"/><rect x="57" y="147" width="56" height="7" rx="3" fill="#5e3fa0"/>';
  else s+='<rect x="58" y="90" width="54" height="62" rx="12" fill="'+(st===4?'#ffd43b':'#ff922b')+'"/>';
  /* armen en handen */
  const SL=['#e03131','#2f7d5b','#7e57c2','#ff922b','#ffd43b'][st];
  if(st<=2)s+='<line x1="62" y1="98" x2="46" y2="146" stroke="'+SL+'" stroke-width="14" stroke-linecap="round"/><line x1="108" y1="98" x2="124" y2="146" stroke="'+SL+'" stroke-width="14" stroke-linecap="round"/>';
  else s+='<line x1="54" y1="122" x2="46" y2="146" stroke="'+SKIN+'" stroke-width="12" stroke-linecap="round"/><line x1="116" y1="122" x2="124" y2="146" stroke="'+SKIN+'" stroke-width="12" stroke-linecap="round"/><line x1="62" y1="98" x2="54" y2="122" stroke="'+SL+'" stroke-width="15" stroke-linecap="round"/><line x1="108" y1="98" x2="116" y2="122" stroke="'+SL+'" stroke-width="15" stroke-linecap="round"/>';
  const HC=st===0?'#1c7ed6':SKIN;s+='<circle cx="46" cy="149" r="8" fill="'+HC+'"/><circle cx="124" cy="149" r="8" fill="'+HC+'"/>';
  /* hoofd */
  s+='<rect x="79" y="76" width="12" height="16" fill="'+SKIN+'"/><circle cx="85" cy="56" r="27" fill="'+SKIN+'"/>';
  if(st>=2)s+='<path d="M58 54 Q59 27 85 27 Q111 27 112 54 Q104 39 85 39 Q66 39 58 54 Z" fill="'+HAIR+'"/>';
  s+='<circle cx="75" cy="58" r="3.3" fill="#3a2412"/><circle cx="95" cy="58" r="3.3" fill="#3a2412"/><path d="M75 69 Q85 77 95 69" stroke="#3a2412" stroke-width="2.6" fill="none" stroke-linecap="round"/>';
  if(st<=1)s+='<circle cx="69" cy="67" r="5" fill="#ff8787" opacity=".6"/><circle cx="101" cy="67" r="5" fill="#ff8787" opacity=".6"/>';
  if(st===4)s+='<rect x="66" y="51" width="16" height="11" rx="4" fill="#212529"/><rect x="88" y="51" width="16" height="11" rx="4" fill="#212529"/><line x1="82" y1="55" x2="88" y2="55" stroke="#212529" stroke-width="2.5"/>'
    +'<path d="M59 45 Q61 22 85 22 Q109 22 111 45 Z" fill="#e03131"/><ellipse cx="101" cy="45" rx="22" ry="5" fill="#c92a2a"/>'+(t>=30?'<path d="M114 40 q4 7 0 10 q-4 -3 0 -10 z" fill="#74c0fc"/>':'');
  if(st<=1)s+='<path d="M57 52 Q58 22 85 22 Q112 22 113 52 Z" fill="'+(st===0?'#1c7ed6':'#c2255c')+'"/><rect x="56" y="45" width="58" height="9" rx="4" fill="'+(st===0?'#4dabf7':'#e64980')+'"/>'+(st===0?'<circle cx="85" cy="19" r="7" fill="#fff" stroke="#b6c8e0"/>':'')
    +'<rect x="63" y="80" width="44" height="13" rx="6" fill="'+(st===0?'#fab005':'#e8590c')+'"/><rect x="93" y="86" width="11" height="34" rx="4" fill="'+(st===0?'#fab005':'#e8590c')+'"/><line x1="93" y1="104" x2="104" y2="104" stroke="#fff" stroke-width="2"/><line x1="93" y1="112" x2="104" y2="112" stroke="#fff" stroke-width="2"/>';
  return '<svg class="fig pop" viewBox="0 0 170 230" role="img" aria-label="Poppetje bij '+nf(t)+' graden: '+POPTXT[st]+'">'+s+'</g></svg>'}
/* 1. de thermometer: trek omhoog of omlaag, het poppetje kleedt zich om */
function wTempGen(box,T0,mn,mx){let t=T0;
  const paint=()=>{$('#tf',box).innerHTML=thermoSvg(t,{min:mn,max:mx,step:mx-mn>40?2:1,lab:mx-mn>40?10:5});$('#pf',box).innerHTML=popSvg(t);
    $('#tv',box).innerHTML=TC(t);$('#tt',box).innerHTML=(t<0?'Onder nul: '+(-t)+' graden onder 0 = <b>'+TC(t)+'</b>.<br>':'')+POPTXT[popState(t)];$('#ts',box).value=t};
  box.innerHTML='<div class="tempw"><div id="tf" class="tdrag" title="Trek omhoog of omlaag"></div><div id="pf" class="popw"></div></div><div class="bigv" id="tv"></div><div class="say center" id="tt"></div>'
   +'<div class="row" style="justify-content:center;flex-wrap:nowrap"><button class="btn alt small" id="tm" type="button" aria-label="Kouder">❄ −1</button><input class="slider" id="ts" type="range" min="'+mn+'" max="'+mx+'" step="1" value="'+t+'" aria-label="Temperatuur" style="flex:1"><button class="btn alt small" id="tp" type="button" aria-label="Warmer">☀ +1</button></div>';
  const set=v=>{v=Math.max(mn,Math.min(mx,Math.round(v)));if(v!==t){t=v;paint()}};
  const tf=$('#tf',box),fromY=e=>{const sv=$('svg',tf);if(!sv)return;const R=sv.getBoundingClientRect(),y=(e.clientY-R.top)*230/R.height;set(mn+(190-y)/165*(mx-mn))};
  let drag=false;tf.onpointerdown=e=>{drag=true;try{tf.setPointerCapture(e.pointerId)}catch(_){}fromY(e)};tf.onpointermove=e=>{if(drag)fromY(e)};tf.onpointerup=tf.onpointercancel=()=>{if(drag){drag=false;sfx('tap')}};
  $('#ts',box).oninput=e=>set(+e.target.value);$('#tm',box).onclick=()=>{sfx('tap');set(t-1)};$('#tp',box).onclick=()=>{sfx('tap');set(t+1)};
  paint()}
const wTemp=box=>wTempGen(box,20,-20,40),wTempNeg=box=>wTempGen(box,-5,-20,15);
/* 2. streepjes tellen: verschillende thermometers */
const SCH=[{t:17,min:0,max:30,step:1,lab:5,txt:'Tussen 10 en 15 zitten 5 streepjes. Elk streepje is <b>1 graad</b>.'},{t:14,min:-10,max:30,step:2,lab:10,txt:'Tussen 10 en 20 zitten 5 streepjes. Elk streepje is <b>2 graden</b>.'},{t:25,min:-20,max:40,step:5,lab:10,txt:'Tussen 10 en 20 zitten 2 streepjes. Elk streepje is <b>5 graden</b>.'}];
function wSchaal(box){let i=1;
  const paint=()=>{const S=SCH[i];box.innerHTML=chipsH([0,1,2],i,'data-i',j=>'streepje = '+SCH[j].step+(SCH[j].step===1?' graad':' graden'))+thermoSvg(S.t,S)+'<div class="say">'+S.txt+'<br>Het rode stuk stopt bij <b>'+TC(S.t)+'</b>.</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()})};
  paint()}
/* 3. wat is kouder? */
const KP=[[-8,-3],[2,-2],[-10,-1],[5,-5],[-4,-7]];
function wKouder(box){let i=0;
  const paint=()=>{const [a,b]=KP[i],k=Math.min(a,b),w=Math.max(a,b);
    box.innerHTML=chipsH(KP.map((x,j)=>j),i,'data-i',j=>TC(KP[j][0])+' en '+TC(KP[j][1]))+nlSvg({min:-10,max:10,step:1,lab:5,fmt:v=>nf(v),pts:[{v:k,t:'koud',c:'#1c7ed6'},{v:w,t:'warm',c:'#e03131'}],aria:'Getallenlijn van min 10 tot 10'})
     +'<div class="say center"><b>'+TC(k)+'</b> is kouder dan <b>'+TC(w)+'</b>.<br>Hoe meer naar links (lager), hoe kouder.</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()})};
  paint()}
/* 4. verschil via 0 */
const VER=[[-2,8],[-5,3],[-4,6],[-7,2],[-3,12]];
function wVerschil(box){let i=0,st=0;
  const paint=()=>{const [a,b]=VER[i],n=2,sh=Math.min(st,n);
    box.innerHTML='<p class="center" style="margin:4px 0">\'s Nachts: <b>'+TC(a)+'</b>. Overdag: <b>'+TC(b)+'</b>.</p>'+jumpSvg([nf(a),sh>=1?'0':'',sh>=2?nf(b):''],[sh>=1?(-a)+' graden':null,sh>=2?b+' graden':null],{aria:'Sprongen via 0'})
     +'<div class="say">'+(st===0?'Spring eerst van '+TC(a)+' naar 0. Dan van 0 naar '+TC(b)+'.':st===1?'Sprong 1: van '+nf(a)+' naar 0 is '+(-a)+' graden.':'Sprong 2: van 0 naar '+b+' is '+b+' graden.<br>Het verschil is '+(-a)+' + '+b+' = <b>'+(b-a)+' graden</b>.')+'</div>'
     +'<div class="row" style="justify-content:center"><button class="btn" id="vb" type="button">'+(st<n?'Volgende sprong':'Nieuwe dag')+'</button></div>';
    $('#vb',box).onclick=()=>{sfx('tap');if(st<n)st++;else{st=0;i=(i+1)%VER.length}paint()}};
  paint()}
/* 5. warmer en kouder worden */
function wStijg(box){let a=-3,d=0;
  const paint=()=>{const b=a+d;
    box.innerHTML='<p class="mini">Begin</p>'+chipsH([-6,-3,2,5],a,'data-a',x=>TC(x))+nlSvg({min:-10,max:10,step:1,lab:5,fmt:v=>nf(v),pts:d?[{v:a,t:'begin',c:'#7a5a40'},{v:b,t:'nu',c:d>0?'#e03131':'#1c7ed6'}]:[{v:a,t:'begin',c:'#7a5a40'}],aria:'Getallenlijn'})
     +'<div class="bigv">'+TC(b)+'</div><div class="say center">'+(d===0?'Tik op warmer of kouder.':d>0?d+' graden warmer: '+nf(a)+' + '+d+' = <b>'+nf(b)+'</b>':(-d)+' graden kouder: '+nf(a)+' − '+(-d)+' = <b>'+nf(b)+'</b>')+'</div>'
     +'<div class="chips">'+[['5 kouder',-5],['2 kouder',-2],['2 warmer',2],['5 warmer',5]].map(x=>'<button type="button" class="c2" data-d="'+x[1]+'">'+x[0]+'</button>').join('')+'</div>';
    $$('[data-a]',box).forEach(x=>x.onclick=()=>{sfx('tap');a=+x.dataset.a;d=0;paint()});$$('[data-d]',box).forEach(x=>x.onclick=()=>{const nd=+x.dataset.d;if(Math.abs(a+nd)>10){sfx('no');return}sfx('tap');d=nd;paint()})};
  paint()}
/* 6. het weer van de week: een lijngrafiek */
const DAGEN=['ma','di','wo','do','vr','za','zo'],DAGW={ma:'maandag',di:'dinsdag',wo:'woensdag',do:'donderdag',vr:'vrijdag',za:'zaterdag',zo:'zondag'};
const WEEK=[{n:'Winterweek',v:[-2,1,4,3,-1,-4,0]},{n:'Lenteweek',v:[9,12,14,11,15,17,13]},{n:'Zomerweek',v:[22,25,28,24,21,26,30]}];
const weekOpt=v=>{const lo=Math.min(...v),hi=Math.max(...v),mn=Math.floor((lo-2)/5)*5,mx=Math.ceil((hi+2)/5)*5;return {min:mn,max:mx,step:5}};
function wWeek(box){let w=0,d=2;
  const paint=()=>{const W=WEEK[w],v=W.v,hi=Math.max(...v),lo=Math.min(...v);
    box.innerHTML=chipsH([0,1,2],w,'data-w',j=>WEEK[j].n)+lineChart(Object.assign(weekOpt(v),{data:v.map((x,j)=>({l:DAGEN[j],v:x})),hl:d,unit:'°C',aria:'Lijngrafiek van de temperatuur per dag'}))
     +chipsH(DAGEN.map((x,j)=>j),d,'data-d',j=>DAGEN[j])+'<div class="say">Op <b>'+DAGW[DAGEN[d]]+'</b> was het <b>'+TC(v[d])+'</b>.<br>Het warmst: '+DAGW[DAGEN[v.indexOf(hi)]]+' ('+TC(hi)+'). Het koudst: '+DAGW[DAGEN[v.indexOf(lo)]]+' ('+TC(lo)+').</div>';
    $$('[data-w]',box).forEach(x=>x.onclick=()=>{sfx('tap');w=+x.dataset.w;paint()});$$('[data-d]',box).forEach(x=>x.onclick=()=>{sfx('tap');d=+x.dataset.d;paint()})};
  paint()}
/* 7. een tabel met de laagste en hoogste temperatuur */
const TABT=[['maandag',-3,4],['dinsdag',-1,6],['woensdag',2,9],['donderdag',-5,1]];
function wTabelT(box){let i=0;
  const paint=()=>{const [n,lo,hi]=TABT[i];
    box.innerHTML=tbl(['Dag','Laagste','Hoogste'],TABT.map(r=>[r[0],TC(r[1]),TC(r[2])]),{hl:[i,0]})+chipsH(TABT.map((x,j)=>j),i,'data-i',j=>TABT[j][0])
     +'<div class="say">'+(lo<0?'Van '+TC(lo)+' naar 0 is '+(-lo)+' graden. Van 0 naar '+TC(hi)+' is '+hi+' graden. Samen: <b>'+(hi-lo)+' graden</b> verschil.':'Van '+TC(lo)+' naar '+TC(hi)+': '+hi+' − '+lo+' = <b>'+(hi-lo)+' graden</b> verschil.')+'</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()})};
  paint()}
const WID={temp:wTemp,schaal:wSchaal,tempneg:wTempNeg,kouder:wKouder,verschil:wVerschil,stijg:wStijg,week:wWeek,tabelt:wTabelT};
