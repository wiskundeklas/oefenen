/* ---------- knoppen om mee te spelen: wat is een breuk? ---------- */
const ding=k=>k==='pizza'?'de pizza':'de reep';
const kindBtns=kind=>'<div class="tafk" role="group" aria-label="Kies pizza of reep">'+[['pizza','Pizza'],['reep','Reep']].map(([v,l])=>'<button type="button" data-k="'+v+'" aria-pressed="'+(v===kind)+'"'+(v===kind?' class="on"':'')+'>'+l+'</button>').join('')+'</div>';
/* zelf snijden en kleuren */
function wSnij(box){let kind='pizza',n=4,on=Array(4).fill(false);
  const paint=()=>{const k=on.filter(Boolean).length;
    box.innerHTML=kindBtns(kind)+'<p class="center" style="margin:6px 0 2px">In hoeveel stukken snijd je '+ding(kind)+'?</p><div class="tafk" role="group" aria-label="Aantal stukken">'+[2,3,4,5,6,8,10,12].map(x=>'<button type="button" data-n="'+x+'" aria-pressed="'+(x===n)+'"'+(x===n?' class="on"':'')+'>'+x+'</button>').join('')+'</div>'
      +'<div class="kfig center">'+shapeSvg(kind,n,on,{tap:true,aria:'Tik op een stuk om het te kleuren'})+'</div>'
      +'<div class="bwrow"><div class="bigv frs">'+frH(k,n)+'</div><div class="bwlab"><span><b>'+k+'</b> boven: de <b>teller</b>. Zoveel stukken heb je gekleurd.</span><span><b>'+n+'</b> onder: de <b>noemer</b>. In zoveel stukken is '+ding(kind)+' gesneden.</span></div></div>'
      +'<div class="say">'+(k===0?'Tik op een stuk om het te kleuren.':k===n?'Alles is gekleurd: '+frH(n,n)+' is 1 hele '+(kind==='pizza'?'pizza':'reep')+'.':'Je hebt '+k+' van de '+n+' stukken gekleurd. Dat is '+frH(k,n)+'. Je zegt: <b>'+frWord(k,n)+'</b>.')+'</div>';
    box.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{sfx('tap');kind=b.dataset.k;paint()});
    box.querySelectorAll('[data-n]').forEach(b=>b.onclick=()=>{sfx('tap');n=+b.dataset.n;on=Array(n).fill(false);paint()});
    tapPieces($('.kfig',box),i=>{sfx('tap');on[i]=!on[i];paint()})};
  paint()}
/* spel: eerlijk verdeeld of niet? */
function wEerlijk(box){let it=null,ans=null,goed=0,keer=0;
  const nieuw=()=>{const n=pick([2,3,4,5,6]),fair=Math.random()<0.5;it={n,fair,kind:pick(['pizza','reep']),w:fair?null:oneerlijk(n)};ans=null};
  const paint=()=>{let h='<p class="center" style="margin:4px 0">Zijn alle stukken even groot?</p><div class="kfig center">'+shapeSvg(it.kind,it.n,Array(it.n).fill(false),{w:it.w,aria:(it.kind==='pizza'?'Pizza':'Reep')+' in '+it.n+' stukken'})+'</div>';
    if(ans===null)h+='<div class="row" style="justify-content:center"><button class="btn" data-a="1" type="button">Eerlijk</button><button class="btn" data-a="0" type="button">Niet eerlijk</button></div>';
    else h+='<div class="fb '+(ans===it.fair?'ok':'no')+'">'+(ans===it.fair?'Goed! ':'Kijk nog eens. ')+(it.fair?'Alle stukken zijn even groot. Eén stuk is '+frH(1,it.n)+'.':'De stukken zijn niet even groot. Dan is één stuk geen '+frH(1,it.n)+'.')+'</div><div class="row" style="justify-content:center"><button class="btn" id="enx" type="button">Volgende</button></div>';
    box.innerHTML=h+'<p class="center note">'+goed+' van '+keer+' goed</p>';
    box.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{ans=b.dataset.a==='1';keer++;if(ans===it.fair){goed++;sfx('ok')}else sfx('no');paint()});
    const nx=$('#enx',box);if(nx)nx.onclick=()=>{sfx('tap');nieuw();paint()}};
  nieuw();paint()}
/* zelf een breuk maken met − en + */
function wBouw(box){let t=3,n=5,kind='reep';
  const pm=(id,lab,v)=>'<button class="btn alt" type="button" data-d="'+id+'-" aria-label="'+lab+' 1 minder">−</button><span class="bv">'+v+'</span><button class="btn alt" type="button" data-d="'+id+'+" aria-label="'+lab+' 1 meer">+</button>';
  const paint=()=>{if(t>n)t=n;
    box.innerHTML=kindBtns(kind)+'<div class="bouw">'+pm('t','Teller',t)+'<small>teller</small><span class="bl"></span><span></span>'+pm('n','Noemer',n)+'<small>noemer</small></div>'
      +'<div class="kfig center">'+shapeSvg(kind,n,onArr(n,t),{aria:frWord(t,n)})+'</div>'
      +'<div class="say">'+(t===0?'De teller is 0. Je hebt nog niets.':t===n?frH(t,n)+' is alles: 1 hele.':'Verdeel in <b>'+n+'</b> gelijke stukken. Neem er <b>'+t+'</b>. Dat is '+frH(t,n)+': <b>'+frWord(t,n)+'</b>.')+'</div>';
    box.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{sfx('tap');kind=b.dataset.k;paint()});
    box.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{sfx('tap');const d=b.dataset.d;if(d==='t+'&&t<n)t++;if(d==='t-'&&t>0)t--;if(d==='n+'&&n<12)n++;if(d==='n-'&&n>1)n--;paint()})};
  paint()}
/* spel: snoepjes eerlijk verdelen over bordjes */
const SNP=[[12,3],[10,2],[12,4],[15,5],[8,4],[9,3]];
const snoep=k=>Array(k).fill('<i class="snp-c"></i>').join('');
function wSnoep(box){let i=0,pl=[],left=0;
  const start=()=>{const [t,k]=SNP[i];pl=Array(k).fill(0);left=t};
  const paint=()=>{const [t,k]=SNP[i],klaar=left===0,eerlijk=klaar&&pl.every(x=>x===pl[0]);
    let h='<p class="center" style="margin:4px 0">Verdeel <b>'+t+'</b> snoepjes eerlijk over <b>'+k+'</b> kinderen. Tik op een bordje.</p>'
      +'<div class="snp-stapel" role="img" aria-label="Nog '+left+' snoepjes">'+snoep(left)+'</div>'
      +'<div class="snp-borden">'+pl.map((c,j)=>'<button type="button" class="snp-bord" data-j="'+j+'"'+(klaar?' disabled':'')+' aria-label="Bordje van kind '+(j+1)+': '+c+' snoepjes"><span>Kind '+(j+1)+'</span><span class="snp-in">'+snoep(c)+'</span><b>'+c+'</b></button>').join('')+'</div>';
    if(klaar)h+='<div class="fb '+(eerlijk?'ok':'no')+'">'+(eerlijk?'Eerlijk! Ieder kind krijgt '+pl[0]+' snoepjes. Ieder krijgt '+frH(1,k)+' van de snoepjes: '+frH(1,k)+' van '+t+' = '+pl[0]+'.':'Niet eerlijk: '+pl.join(', ')+'. Probeer het nog een keer.')+'</div>';
    h+='<div class="row" style="justify-content:center">'+(klaar?'<button class="btn alt small" id="snr" type="button">Opnieuw</button><button class="btn" id="snn" type="button">Nieuwe opdracht</button>':'<button class="btn alt small" id="snh" type="button">Help: geef ieder kind 1</button>')+'</div>';
    box.innerHTML=h;
    box.querySelectorAll('.snp-bord').forEach(b=>b.onclick=()=>{if(!left)return;sfx('tap');pl[+b.dataset.j]++;left--;if(!left)sfx(pl.every(x=>x===pl[0])?'ok':'no');paint()});
    const r=$('#snr',box),nn=$('#snn',box),hp=$('#snh',box);
    if(r)r.onclick=()=>{sfx('tap');start();paint()};
    if(nn)nn.onclick=()=>{sfx('tap');i=(i+1)%SNP.length;start();paint()};
    if(hp)hp.onclick=()=>{sfx('tap');for(let j=0;j<pl.length&&left;j++){pl[j]++;left--}if(!left)sfx(pl.every(x=>x===pl[0])?'ok':'no');paint()}};
  start();paint()}
/* een deel van een groep: tik op de groepjes */
const GRP=[[12,4],[12,3],[10,5],[8,2],[15,3],[20,4]];
function wGroep(box){let i=0,a=1;
  const paint=()=>{const [t,k]=GRP[i],c=t/k;
    box.innerHTML='<p class="center" style="margin:4px 0"><b>'+t+'</b> snoepjes in <b>'+k+'</b> gelijke groepjes. Eén groepje is '+frH(1,k)+'. Tik op de groepjes.</p>'
      +'<div class="kfig center">'+groepSvg(t,k,a,{tap:true})+'</div>'
      +'<div class="bigv frs">'+frH(a,k)+' van '+t+' = <span class="t">'+a*c+'</span></div>'
      +'<div class="say">'+(a===0?'Tik op een groepje.':'1 groepje is '+t+' : '+k+' = '+c+'.'+(a>1?' '+a+' groepjes is '+a+' × '+c+' = '+a*c+'.':''))+'</div>'
      +'<div class="row" style="justify-content:center"><button class="btn" id="gnx" type="button">Andere som</button></div>';
    tapPieces($('.kfig',box),r=>{sfx('tap');a=(r+1===a)?r:r+1;paint()});
    $('#gnx',box).onclick=()=>{sfx('tap');i=(i+1)%GRP.length;a=1;paint()}};
  paint()}
const WID={snij:wSnij,eerlijk:wEerlijk,bouw:wBouw,snoep:wSnoep,groep:wGroep};
