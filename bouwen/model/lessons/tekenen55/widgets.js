/* ---------- knoppen om mee te spelen ---------- */
const C5=[130,130];
function svgPt(svg,e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());return [q.x,q.y]}
const brg=(p,c)=>{c=c||C5;return N360(Math.atan2(p[0]-c[0],-(p[1]-c[1]))*180/Math.PI)};
const OK5=x=>'<div class="fb ok">'+x+'</div>',TIP5=x=>'<div class="fb tip">'+x+'</div>';
const papier=()=>'<rect x="-10" y="-10" width="280" height="280" fill="#fff"/>'+(()=>{let g='';for(let v=10;v<270;v+=20)g+='M'+v+',-10V270M-10,'+v+'H270';return '<path d="'+g+'" stroke="#e3ecf7" stroke-width="1"/>'})();
/* ---------- 1. maak de hoek (zonder kompasroos) ---------- */
const OPDR=[
 {t:'Maak een <b>stompe</b> hoek.',ok:d=>d>92&&d<178,b1:305,goed:'stomp: groter dan 90°',fout:'Een stompe hoek is groter dan 90°. Hij staat wijder open dan de hoek van papier.'},
 {t:'Maak een <b>scherpe</b> hoek.',ok:d=>d>2&&d<88,b1:255,goed:'scherp: kleiner dan 90°',fout:'Een scherpe hoek is kleiner dan 90°. Hij past in de hoek van papier.'},
 {t:'Maak een hoek <b>tussen 45° en 90°</b>.',ok:d=>d>45&&d<90,b1:0,goed:'tussen 45° en 90°',fout:'Groter dan de helft van de hoek van papier, maar kleiner dan de hele hoek.'},
 {t:'Maak een hoek <b>tussen 150° en 180°</b>.',ok:d=>d>150&&d<180,b1:90,goed:'tussen 150° en 180°',fout:'Bijna een rechte lijn, maar net niet helemaal.'},
 {t:'Maak een hoek van <b>ongeveer 80°</b>.',ok:d=>d>=70&&d<=90,b1:0,goed:'bijna recht',fout:'80° is bijna de hoek van papier, maar net iets kleiner.'}];
function wMaak(box){let i=0,b2,klaar=false,hulp=false,drag=false;
  const hoek=()=>{const cw=N360(b2-OPDR[i].b1);return cw<=180?{d:cw,van:OPDR[i].b1}:{d:360-cw,van:b2}};
  function teken(){const O_=OPDR[i],h=hoek(),V=C5;let s=papier();
    if(hulp){const cw=N360(b2-O_.b1)<=180,a=PB(V,O_.b1,46),c=PB(V,O_.b1+(cw?90:-90),46),m=[a[0]+c[0]-V[0],a[1]+c[1]-V[1]];
      s+='<polygon points="'+P2(V)+' '+P2(a)+' '+P2(m)+' '+P2(c)+'" fill="'+GEEL+'" stroke="#b88600" stroke-width="1.5"/>'+LN5(V,m,'#b88600',1.5,' stroke-dasharray="4 3"')}
    if(klaar)s+='<g opacity=".9" transform="rotate('+h.van+' 130 130)">'+roseInner()+'</g>';
    s+=LN5(V,PB(V,O_.b1,118),BL,5)+LN5(V,PB(V,b2,118),RO5,5);
    s+='<circle cx="'+f1(PB(V,b2,118)[0])+'" cy="'+f1(PB(V,b2,118)[1])+'" r="9" fill="'+RO5+'" stroke="#fff" stroke-width="3"/>';
    if(klaar){const a=PB(V,h.van,24),c=PB(V,h.van+h.d,24);s+='<path d="M'+P2(a)+' A24 24 0 0 1 '+P2(c)+'" fill="none" stroke="#e8870a" stroke-width="3.5"/>'+TX5(PB(V,h.van+h.d/2,52),Math.round(h.d)+'°','#b35f00')}
    s+='<circle cx="130" cy="130" r="5" fill="'+INK5+'" stroke="#fff" stroke-width="2"/>';
    $('#mk5g',box).innerHTML=s}
  function knoppen(msg){const O_=OPDR[i],h=hoek(),ok=O_.ok(h.d);
    $('#mk5t',box).innerHTML='<b>Opdracht '+(i+1)+' van '+OPDR.length+'.</b> '+O_.t;
    $('#mk5m',box).innerHTML=msg||'';
    $('#mk5c',box).innerHTML=klaar?'<div class="row" style="justify-content:center"><button class="btn" type="button" id="mk5n">'+(ok?(i<OPDR.length-1?'Volgende opdracht':'Nog een keer'):'Probeer opnieuw')+'</button></div>'
      :'<div class="row" style="justify-content:center"><button class="btn alt" type="button" id="mk5h" aria-pressed="'+hulp+'">'+(hulp?'Hulp uit':'\u{1F4C4} Hulp: hoek van papier')+'</button><button class="btn" type="button" id="mk5k">Klaar</button></div>';
    if(klaar)$('#mk5n',box).onclick=()=>{sfx('tap');if(ok)i=(i+1)%OPDR.length;nieuw()};
    else{$('#mk5h',box).onclick=()=>{sfx('tap');hulp=!hulp;teken();knoppen()};
      $('#mk5k',box).onclick=()=>{klaar=true;hulp=false;const h2=hoek(),good=O_.ok(h2.d);sfx(good?'ok':'no');teken();
        knoppen(good?OK5('<b>Goed!</b> Je hoek is '+Math.round(h2.d)+'°: '+O_.goed+'.'):TIP5('<b>Bijna.</b> Je hoek is '+Math.round(h2.d)+'°. '+O_.fout))}}}
  function nieuw(){const O_=OPDR[i];b2=N360(O_.b1+(O_.ok(120)?30:120));klaar=false;hulp=false;teken();knoppen()}
  box.innerHTML='<div class="say" id="mk5t"></div><div class="center"><svg class="fig dr" id="mk5s" viewBox="-10 -10 280 280" style="max-width:300px;touch-action:none" role="img" aria-label="Een blauw been en een rood been. Sleep het rode been."><g id="mk5g"></g></svg></div><p class="note center" style="margin:0">Sleep het rode been. Of gebruik de knoppen ↺ ↻.</p><div class="row" style="justify-content:center"><button class="btn alt small" type="button" id="mk5l">↺</button><button class="btn alt small" type="button" id="mk5r">↻</button></div><div id="mk5m"></div><div id="mk5c"></div>';
  const svg=$('#mk5s',box);
  const zet=e=>{if(klaar)return;b2=Math.round(brg(svgPt(svg,e)));teken()};
  svg.onpointerdown=e=>{if(klaar)return;drag=true;try{svg.setPointerCapture(e.pointerId)}catch(_){}zet(e)};
  svg.onpointermove=e=>{if(drag)zet(e)};svg.onpointerup=svg.onpointercancel=()=>{drag=false};
  $('#mk5l',box).onclick=()=>{if(klaar)return;b2=N360(b2-5);teken()};$('#mk5r',box).onclick=()=>{if(klaar)return;b2=N360(b2+5);teken()};
  nieuw()}
/* ---------- 2. zelf een hoek tekenen met de kompasroos: 6 stappen ---------- */
const STAP6=['Punt','Been','Roos','Stipje','Been','Letter'];
const RONDES=[{n:'A',d:80},{n:'B',d:122},{n:'R',d:155,b1:270},{n:'C',d:40},{n:'Q',d:90,b1:330},{n:'D',d:140},{n:'P',d:60,b1:0}];
function wTeken(box){let ri=0,R,st,b1,rot,rc,dotB,legT,klaarRoos,drag=null,msg='',weg=false,anim=false;
  function start(){R=RONDES[ri];b1=R.b1==null?null:R.b1;st=b1==null?0:2;dotB=null;legT=null;klaarRoos=false;weg=false;msg='';if(st===2)legRoos();paint()}
  function legRoos(){rc=[C5[0]+68,C5[1]+64];rot=N360(b1+pick([70,110,150,200,250]))}
  const reading=()=>N360(Math.round(dotB-rot));
  function teken(){let s=papier();
    if(st===0)s+='<circle cx="130" cy="130" r="16" fill="rgba(255,197,51,.35)" stroke="#e8870a" stroke-width="2" stroke-dasharray="4 3"/>'+LN5([120,130],[140,130],INK5,2.5)+LN5([130,120],[130,140],INK5,2.5);
    if(b1!=null)s+=LN5(C5,PB(C5,b1,124),R.b1!=null?BL:INK5,4);
    if(st===1&&legT!=null)s+=LN5(C5,PB(C5,legT,124),INK5,4,' stroke-dasharray="7 5"');
    if(st>=2&&!weg){const dx=rc[0]-130,dy=rc[1]-130;
      s+='<g transform="translate('+f1(dx)+' '+f1(dy)+') rotate('+f1(rot)+' 130 130)" style="cursor:grab">'+roseInner()+LN5(C5,PB(C5,0,100),RO5,3)+TX5(PB(C5,0,86),'0',RO5,'lt')+'<circle cx="130" cy="130" r="7" fill="none" stroke="'+RO5+'" stroke-width="2.5"/></g>'}
    if(dotB!=null&&st>=3){const p=PB(C5,dotB,98);s+='<circle cx="'+f1(p[0])+'" cy="'+f1(p[1])+'" r="6.5" fill="#ffc533" stroke="#b35f00" stroke-width="2.5"/>';if(st===3)s+=TX5(PB(C5,dotB,120),reading()+'°','#b35f00')}
    if(st>=5){const q=PB(C5,b1+R.d,124);s+='<line x1="130" y1="130" x2="'+f1(q[0])+'" y2="'+f1(q[1])+'" stroke="'+INK5+'" stroke-width="4" stroke-linecap="round"'+(anim?' class="t6lijn"':'')+'/>';anim=false}
    if(st>=6){const d=R.d;if(d===90){const a=PB(C5,b1,16),c=PB(C5,b1+90,16),m=[a[0]+c[0]-130,a[1]+c[1]-130];s+='<path d="M'+P2(a)+' L'+P2(m)+' L'+P2(c)+'" fill="none" stroke="'+RO5+'" stroke-width="3"/>'}
      else{const a=PB(C5,b1,24),c=PB(C5,b1+d,24);s+='<path d="M'+P2(a)+' A24 24 0 0 1 '+P2(c)+'" fill="none" stroke="'+RO5+'" stroke-width="3"/>'}
      s+=TX5(PB(C5,b1+d/2,46),d+'°',RO5)+TX5(PB(C5,b1+d/2+180,20),R.n,INK5,'lt')}
    if(st>=1)s+='<circle cx="130" cy="130" r="4.5" fill="'+INK5+'"/>';
    $('#t6g',box).innerHTML=s}
  const TXT=()=>[
    'Tik op het kruisje. Daar komt het <b>hoekpunt</b>.',
    'Sleep vanaf het punt. Zo teken je <b>één been</b>.',
    klaarRoos?'Draai de roos. De rode <b>0</b> moet op het been.':'Sleep de roos. Het <b>rode rondje</b> moet op het punt.',
    'Tik op de rand bij <b>'+R.d+'°</b>. Dat is je stipje.',
    'Tik op het stipje. Dan komt het tweede been.',
    weg?'Welke letter schrijf je bij de hoek?':'Haal de kompasroos weg.',
    '<b>Klaar!</b> ∠'+R.n+' = '+R.d+'°. Een '+ADJ[cls(R.d)]+' hoek.'][st];
  function paint(){teken();
    $('#t6b',box).innerHTML=STAP6.map((n,k)=>'<span class="t6s'+(k<st?' ok':k===st?' nu':'')+'">'+(k<st?'✓':k+1)+' '+n+'</span>').join('');
    $('#t6t',box).innerHTML='<b>∠'+R.n+' = '+R.d+'°</b> · '+TXT();
    $('#t6m',box).innerHTML=msg;msg='';
    let c='';
    if(st===1)c='<button class="btn alt small" type="button" id="t6x">Teken het been voor mij</button>';
    if(st===2)c=klaarRoos?'<button class="btn alt small" type="button" id="t6l">↺</button><button class="btn alt small" type="button" id="t6r">↻</button>':'<button class="btn alt small" type="button" id="t6x">Leg de roos voor mij</button>';
    if(st===3)c='<button class="btn alt small" type="button" id="t6l">◀ 1°</button><button class="btn alt small" type="button" id="t6r">1° ▶</button><button class="btn" type="button" id="t6k">Klaar</button>';
    if(st===4)c='<button class="btn" type="button" id="t6k">Trek het been</button>';
    if(st===5)c=weg?['a','A','B'].map(x=>x===R.n.toLowerCase()&&x!==R.n?x:x).map(x=>'<button class="btn alt" type="button" data-l="'+x+'">'+x+'</button>').join(''):'<button class="btn" type="button" id="t6k">Roos weg</button>';
    if(st===6)c='<button class="btn" type="button" id="t6n">Nog een hoek</button>';
    $('#t6c',box).innerHTML='<div class="row" style="justify-content:center">'+c+'</div>';
    const on=(id,f)=>{const el=$('#'+id,box);if(el)el.onclick=f};
    on('t6x',()=>{sfx('tap');if(st===1){b1=pick([0,30,300,270,330,60]);st=2;legRoos()}else{rc=[130,130];klaarRoos=true}paint()});
    on('t6l',()=>{if(st===2){rot=N360(rot-5);check()}else{dotB=N360(dotB==null?rot:dotB-1);teken()}});
    on('t6r',()=>{if(st===2){rot=N360(rot+5);check()}else{dotB=N360(dotB==null?rot:dotB+1);teken()}});
    on('t6k',()=>{if(st===3){if(dotB==null){msg=TIP5('Tik eerst op de rand van de roos.');paint();return}
        const r=reading();if(Math.abs(r-R.d)<=1){sfx('ok');dotB=b1+R.d;st=4;msg=OK5('<b>Goed!</b> Het stipje staat bij '+R.d+'°.')}else{sfx('no');msg=TIP5('Je stipje staat bij '+r+'°. Je zoekt <b>'+R.d+'°</b>. Tel met de klok mee vanaf 0.')}paint()}
      else if(st===4){sfx('tap');st=5;anim=true;paint()}
      else if(st===5){sfx('tap');weg=true;paint()}});
    $$('[data-l]',box).forEach(x=>x.onclick=()=>{const l=x.dataset.l;if(l===R.n){sfx('ok');st=6;msg=''}else{sfx('no');msg=TIP5(l===R.n.toLowerCase()?'Gebruik een <b>hoofdletter</b>: '+R.n+'.':'De hoek heet ∠'+R.n+'.')}paint()});
    on('t6n',()=>{sfx('tap');ri=(ri+1)%RONDES.length;start()})}
  function check(){if(Math.abs(((rot-b1+540)%360)-180)<=3){rot=b1;sfx('ok');st=3;msg=OK5('<b>Goed zo!</b> 0 ligt op het been.');paint();return}teken()}
  box.innerHTML='<div class="t6bar" id="t6b"></div><div class="say" id="t6t"></div><div class="center"><svg class="fig dr" id="t6v" viewBox="-10 -10 280 280" style="max-width:320px;touch-action:none" role="img" aria-label="Een blad om een hoek te tekenen met een kompasroos"><g id="t6g"></g></svg></div><div id="t6m"></div><div id="t6c"></div>';
  const svg=$('#t6v',box);
  svg.onpointerdown=e=>{const p=svgPt(svg,e);
    if(st===0){if(Math.hypot(p[0]-130,p[1]-130)<34){sfx('ok');st=1;msg=OK5('<b>Goed!</b>');paint()}else{msg=TIP5('Tik op het kruisje in het midden.');paint()}return}
    try{svg.setPointerCapture(e.pointerId)}catch(_){}
    if(st===1){drag='leg';legT=Math.round(brg(p)/5)*5%360;teken();return}
    if(st===2){if(!klaarRoos){if(Math.hypot(p[0]-rc[0],p[1]-rc[1])<104){drag={t:'schuif',dx:p[0]-rc[0],dy:p[1]-rc[1]}}}
      else drag={t:'draai',a0:brg(p),r0:rot};return}
    if(st===3){drag='stip';dotB=Math.round(brg(p));teken();return}
    if(st===4){const q=PB(C5,dotB,98);if(Math.hypot(p[0]-q[0],p[1]-q[1])<26){sfx('tap');st=5;anim=true;paint()}}};
  svg.onpointermove=e=>{if(!drag)return;const p=svgPt(svg,e);
    if(drag==='leg'){legT=Math.round(brg(p)/5)*5%360;teken()}
    else if(drag==='stip'){dotB=Math.round(brg(p));teken()}
    else if(drag.t==='schuif'){rc=[p[0]-drag.dx,p[1]-drag.dy];teken()}
    else if(drag.t==='draai'){rot=N360(drag.r0+brg(p)-drag.a0);teken()}};
  svg.onpointerup=svg.onpointercancel=e=>{const d=drag;drag=null;if(!d)return;
    if(d==='leg'){const p=svgPt(svg,e);if(Math.hypot(p[0]-130,p[1]-130)>30&&legT!=null){b1=legT;st=2;sfx('ok');msg=OK5('<b>Goed!</b> Dat is één been.');legRoos();paint()}else{legT=null;teken()}}
    else if(d.t==='schuif'){if(Math.hypot(rc[0]-130,rc[1]-130)<18){rc=[130,130];klaarRoos=true;sfx('ok');msg=OK5('Het midden ligt op het punt.');paint()}}
    else if(d.t==='draai')check()};
  start()}
const WID={maak:wMaak,teken:wTeken};
