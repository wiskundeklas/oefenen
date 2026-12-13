/* ---------- knoppen om mee te spelen ---------- */
/* tik of Enter op een stukje van een tekening */
function tapG(el,fn){el.onclick=fn;el.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();fn()}}}
const OKN=x=>'<div class="fb ok">'+x+'</div>',NON=x=>'<div class="fb tip">'+x+'</div>';
/* 1. kijkhoek en afstand: wie ziet de deurbel? */
const KP=[{x:-2.6,y:1.2,n:'A',col:C.OR},{x:.6,y:2.2,n:'B',col:'#7048e8'},{x:1.5,y:4.6,n:'C',col:'#0ca678'}];
function wKijk(box){let a=120,r=3;
  const paint=()=>{const b={a,r,alab:true,rlab:true},wel=KP.filter(p=>ziet(b,p)).map(p=>p.n);
    $('#kf',box).innerHTML=FIGC(plan({bells:[b],ppl:KP.map(p=>Object.assign({mark:ziet(b,p)?'ok':'no'},p)),aria:'Een deurbel met een kijkhoek van '+a+' graden en '+fm(r)+' meter. Drie personen: A, B en C.'}));
    $('#kv',box).innerHTML='De deurbel ziet: <span class="kw">'+(wel.length?wel.join(' en '):'niemand')+'</span>';
    $('#kat',box).textContent=a+'°';$('#krt',box).textContent=fm(r)+' m'};
  box.innerHTML='<div id="kf"></div><div class="verd" id="kv"></div>'
    +'<p style="margin:8px 0 0"><b>Kijkhoek: <span id="kat"></span></b></p><input class="slider" id="ka" type="range" min="40" max="180" step="5" value="'+a+'" aria-label="Kijkhoek">'
    +'<p style="margin:4px 0 0"><b>Afstand: <span id="krt"></span></b></p><input class="slider" id="kr" type="range" min="1" max="5.5" step="0.5" value="'+r+'" aria-label="Afstand">';
  $('#ka',box).oninput=e=>{a=+e.target.value;paint()};$('#kr',box).oninput=e=>{r=+e.target.value;paint()};paint()}
/* 6. het tweede been tekenen met de geodriehoek */
const TEK=[110,120,150];
function wTeken(box){let i=0,st=0,ab=['A','B'],msg='';
  const STB=['Leg de geodriehoek neer','Zet de stip','','Nog een keer'];
  function paint(){const a=TEK[i];
    const tx=['Het rode been is al getekend. De deurbel is het hoekpunt. Jij tekent een kijkhoek van <b>'+a+'°</b>.',
      'Leg het midden (0) van je geodriehoek op de deurbel. De lange rand ligt precies op het rode been.',
      'Waar zet je de stip voor <b>'+a+'°</b>? Tel vanaf de 0 die op het rode been ligt.',
      'Haal de geodriehoek weg. Trek een lijn van de deurbel door de stip. Nu heb je een kijkhoek van <b>'+a+'°</b>.'][st];
    let h='<p class="note center" style="margin:0">Kies een kijkhoek</p>'+chipsH(TEK,a,'data-t',x=>x+'°')+geoFig({a,st,ab,tap:st===2,aria:'Een rood been'+(st===1?' met een geodriehoek erop':st===2?' met een geodriehoek en twee stippen':st===3?' en een tweede been: een kijkhoek van '+a+' graden':'')})+(msg||'')+'<div class="say">'+tx+'</div>';
    if(st===2)h+='<div class="row" style="justify-content:center">'+['a','b'].map(k=>'<button class="btn alt" type="button" data-s="'+k+'">Stip '+(k==='a'?ab[0]:ab[1])+'</button>').join('')+'</div>';
    else h+='<div class="row" style="justify-content:center"><button class="btn" id="tn" type="button">'+STB[st]+'</button></div>';
    box.innerHTML=h;
    $$('[data-t]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=TEK.indexOf(+x.dataset.t);st=0;msg='';paint()});
    const kies=k=>{if(k==='a'){sfx('ok');st=3;msg=OKN('<b>Goed!</b> '+a+'° is stomp. De hoek staat wijd open.')}else{sfx('no');msg=NON('<b>Kijk nog eens.</b> Bij deze stip wordt de hoek <b>'+(180-a)+'°</b>. Die hoek is scherp. Je wilt '+a+'°: een stompe hoek. Tel vanaf de 0 op het rode been.')}paint()};
    $$('[data-s]',box).forEach(x=>{if(x.tagName==='BUTTON')x.onclick=()=>kies(x.dataset.s);else tapG(x,()=>kies(x.dataset.s))});
    const nx=$('#tn',box);if(nx)nx.onclick=()=>{sfx('tap');msg='';if(st>=3){st=0;i=(i+1)%TEK.length}else{st++;if(st===2)ab=shuffle(['A','B'])}paint()}}
  paint()}
/* 7. de boog tekenen met de passer */
function wPasser(box){let t={a:120,r:4},cm=2,klaar=false;
  const nieuw=()=>{let n;do{n={a:pick([110,120,130,140]),r:pick([3,4,5])}}while(n.r===t.r);t=n;cm=2;klaar=false;opbouw()};
  const fig=()=>{const ok=klaar&&cm===t.r,bells=[{a:t.a,r:8,fill:false,arc:false}];if(klaar)bells.push({a:t.a,r:cm,legs:false,dash:false,op:.18,col:ok?C.GR:C.OR});
    $('#pf',box).innerHTML=FIGC(plan({bells,aria:'Een kijkhoek met twee benen'+(klaar?' en een boog van '+fm(cm)+' centimeter':'')}))};
  const knop=()=>{const ok=cm===t.r;$('#pb',box).innerHTML=!klaar?'<div class="row" style="justify-content:center"><button class="btn" id="ptk" type="button">Teken de boog</button></div>'
      :(ok?OKN('<b>Goed!</b> De boog is '+fm(cm)+' cm. Dat is '+fm(cm)+' m in het echt.'):NON('Je boog is '+fm(cm)+' cm. Dat is '+fm(cm)+' m in het echt. De deurbel kijkt '+t.r+' m ver. Zet de passer op '+t.r+' cm.'))
       +'<div class="row" style="justify-content:center">'+(ok?'<button class="btn" id="pn" type="button">Nieuwe deurbel</button>':'<button class="btn" id="pa" type="button">Probeer opnieuw</button>')+'</div>';
    $('#ps',box).disabled=klaar;
    if(!klaar)$('#ptk',box).onclick=()=>{klaar=true;sfx(cm===t.r?'ok':'no');fig();knop()};
    else if(ok)$('#pn',box).onclick=()=>{sfx('tap');nieuw()};else $('#pa',box).onclick=()=>{sfx('tap');klaar=false;fig();knop()}};
  function opbouw(){box.innerHTML='<div class="say">De deurbel kijkt <b>'+t.r+' m</b> ver. Op de tekening is <b>1 m precies 1 cm</b>.</div><div id="pf"></div><div id="pp">'+passerFig(cm)+'</div>'
      +'<input class="slider" id="ps" type="range" min="1" max="6" step="0.5" value="'+cm+'" aria-label="Zet de passer verder open of dichter"><div id="pb"></div>';
    $('#ps',box).oninput=e=>{cm=+e.target.value;$('#pp',box).innerHTML=passerFig(cm)};fig();knop()}
  opbouw()}
const WID={kijk:wKijk,teken:wTeken,passer:wPasser};
