/* ---------- knoppen om mee te spelen: procenten met de verhoudingstabel ---------- */
const LP=['procent','getal'],LB=['procent','bedrag'];
/* 1. zo werkt een verhoudingstabel: de tabel groeit stap voor stap */
const EX_AP=[
 {q:'1 appel kost € 2.',L:['aantal appels','totale prijs'],st:[
  {c:[['1','€ 2']],o:[null],s:'1 appel kost € 2. Dat zet je in de tabel.'},
  {c:[['1','€ 2'],['3','€ 6']],o:[null,'× 3'],a:[1,1],s:'3 appels is 3 keer zoveel. Boven doe je <b>× 3</b>. Onder doe je ook × 3: € 2 × 3 = <b>€ 6</b>.'},
  {c:[['1','€ 2'],['3','€ 6'],['6','€ 12']],o:[null,'× 3','× 2'],a:[1,2],s:'6 appels: boven <b>× 2</b>. Onder ook × 2: € 6 × 2 = <b>€ 12</b>.'},
  {c:[['1','€ 2'],['3','€ 6'],['6','€ 12'],['24','?']],o:[null,'× 3','× 2',['× 4','']],a:[1,3],s:'24 appels: boven <b>× 4</b>. Wat doe je onder?'},
  {c:[['1','€ 2'],['3','€ 6'],['6','€ 12'],['24','€ 48']],o:[null,'× 3','× 2','× 4'],a:[1,3],s:'Onder ook × 4: € 12 × 4 = <b>€ 48</b>.<br><b>Wat je boven doet, doe je onder ook.</b>'}]},
 {q:'12 eieren kosten € 3.',L:['aantal eieren','totale prijs'],st:[
  {c:[['12','€ 3']],o:[null],s:'12 eieren kosten € 3. Dat zet je in de tabel.'},
  {c:[['12','€ 3'],['6','€ 1,50']],o:[null,': 2'],a:[1,1],s:'6 eieren is de helft. Boven doe je <b>: 2</b>. Onder ook : 2: € 3 : 2 = <b>€ 1,50</b>.'},
  {c:[['12','€ 3'],['6','€ 1,50'],['18','?']],o:[null,': 2',['× 3','']],a:[1,2],s:'18 eieren: boven <b>× 3</b>. Wat doe je onder?'},
  {c:[['12','€ 3'],['6','€ 1,50'],['18','€ 4,50']],o:[null,': 2','× 3'],a:[1,2],s:'Onder ook × 3: € 1,50 × 3 = <b>€ 4,50</b>.<br><b>Wat je boven doet, doe je onder ook.</b>'}]}];
/* 2. reken via 1 */
const EX_V1=[
 {q:'10 broodjes kosten € 15. Wat kosten 4 broodjes?',L:['broodjes','prijs'],st:[
  {c:[['10','€ 15'],['4','?']],o:[null,''],a:[1,1],s:'Zet in de tabel wat je weet en wat je zoekt. Van 10 naar 4 is lastig.'},
  {c:[['10','€ 15'],['1','€ 1,50'],['4','?']],o:[null,': 10',''],a:[1,1],s:'Ga eerst naar <b>1</b>. Boven : 10. Onder ook : 10: € 15 : 10 = <b>€ 1,50</b>.'},
  {c:[['10','€ 15'],['1','€ 1,50'],['4','€ 6']],o:[null,': 10','× 4'],a:[1,2],s:'Dan van 1 naar 4: <b>× 4</b>. € 1,50 × 4 = <b>€ 6</b>.<br>Eerst delen, dan keer. Zo reken je <b>via 1</b>.'}]},
 {q:'4 pakken sap kosten € 6. Wat kosten 7 pakken?',L:['pakken','prijs'],st:[
  {c:[['4','€ 6'],['7','?']],o:[null,''],a:[1,1],s:'Zet in de tabel wat je weet en wat je zoekt. Van 4 naar 7 is lastig.'},
  {c:[['4','€ 6'],['1','€ 1,50'],['7','?']],o:[null,': 4',''],a:[1,1],s:'Ga eerst naar <b>1</b>. Boven : 4. Onder ook : 4: € 6 : 4 = <b>€ 1,50</b>.'},
  {c:[['4','€ 6'],['1','€ 1,50'],['7','€ 10,50']],o:[null,': 4','× 7'],a:[1,2],s:'Dan van 1 naar 7: <b>× 7</b>. € 1,50 × 7 = <b>€ 10,50</b>.<br>Eerst delen, dan keer. Zo reken je <b>via 1</b>.'}]}];
/* 3. procenten in de tabel: van 100% naar een handig procent */
function wPijl(box){let p=50,a=200;const OP={50:': 2',25:': 4',20:': 5',10:': 10',1:': 100'};
  const paint=()=>{const v=r6(a*p/100);
    box.innerHTML='<p class="mini">100% is</p>'+chipsH([200,80,600],a,'data-a',x=>String(x))+'<p class="mini">Ga naar</p>'+chipsH([50,25,20,10,1],p,'data-p',x=>x+'%')
     +vt([['100%',nt(a)],[p+'%',nf(v)]],[null,OP[p]],LP,[1,1])
     +'<div class="say">Van 100% naar '+p+'%: <b>'+OP[p]+'</b>. Onder doe je hetzelfde: '+nt(a)+' '+OP[p]+' = <b>'+nf(v)+'</b>.</div>';
    $$('[data-a]',box).forEach(x=>x.onclick=()=>{sfx('tap');a=+x.dataset.a;paint()});$$('[data-p]',box).forEach(x=>x.onclick=()=>{sfx('tap');p=+x.dataset.p;paint()})};
  paint()}
/* 4. van 100% naar 1% */
function st1(n,m){const F=x=>MO(x,m),o=r6(n/100);return [
  {c:[['100%',F(n)],['1%','?']],o:[null,''],a:[1,1],s:'<b>Stap 1.</b> 100% is '+F(n)+'. Je zoekt 1%.'},
  {c:[['100%',F(n)],['1%',F(o)]],o:[null,': 100'],a:[1,1],s:'<b>Stap 2.</b> 1% past 100 keer in 100%. Dus <b>: 100</b>. Onder ook: '+F(n)+' : 100 = <b>'+F(o)+'</b>.'}]}
const EX_1=[{q:'Hoeveel is 1% van 300?',L:LP,st:st1(300)},{q:'Hoeveel is 1% van 4500?',L:LP,st:st1(4500)},{q:'Hoeveel is 1% van € 80?',L:LB,st:st1(80,true)},{q:'Hoeveel is 1% van 250?',L:LP,st:st1(250)}];
/* 5. van 1% naar elk procent */
const EX_P=[{q:'Hoeveel is 13% van 300?',L:LP,st:stPct(300,13)},{q:'Hoeveel is 7% van 400?',L:LP,st:stPct(400,7)},{q:'Hoeveel is 18% van 250?',L:LP,st:stPct(250,18)},{q:'Hoeveel is 15% van € 120?',L:LB,st:stPct(120,15,true)}];
/* 6. zelf proberen: de tabel rekent mee */
function wZelf(box){let a=300,p=13;
  const paint=()=>{const o=r6(a/100),v=r6(a*p/100);$('#zt',box).innerHTML=vt([['100%',nt(a)],['1%',nf(o)],[p+'%',nf(v)]],[null,': 100','× '+p],LP,[1,2]);$('#zs',box).value=p;$('#zv',box).innerHTML=p+'% van '+nt(a)+' = <b>'+nf(v)+'</b>'};
  const chips=()=>{$('#zc',box).innerHTML=chipsH([300,450,1200,80],a,'data-a',x=>String(x));$$('[data-a]',box).forEach(x=>x.onclick=()=>{sfx('tap');a=+x.dataset.a;chips();paint()})};
  box.innerHTML='<p class="mini">100% is</p><div id="zc"></div><div id="zt"></div><div class="say center" id="zv"></div><input class="slider" id="zs" type="range" min="1" max="100" step="1" value="13" aria-label="Procent">';
  chips();$('#zs',box).oninput=e=>{p=+e.target.value;paint()};paint()}
/* 7. hoeveel procent is het? */
const EX_HP=[{q:'Je hebt 18 van de 20 vragen goed. Hoeveel procent is dat?',L:['procent','vragen'],st:stHP(20,18)},{q:'15 van de 25 leerlingen fietsen naar school. Hoeveel procent is dat?',L:['procent','leerlingen'],st:stHP(25,15)},{q:'Je haalt 37 van de 50 punten. Hoeveel procent is dat?',L:['procent','punten'],st:stHP(50,37)}];
/* 8. een deel van het geheel: schat eerst */
function wDeel(box){let t=40,k=10;
  const paint=()=>{const p=r6(k*100/t);$('#df',box).innerHTML=pctBar(p,{marks:[0,25,50,75,100]});$('#dv',box).innerHTML=k+' van de '+t+' = <span class="t">'+nf(p)+'%</span>';$('#dt',box).textContent='1 van de '+t+' is '+nf(r6(100/t))+'%.';$('#ds',box).max=t;$('#ds',box).value=k};
  const chips=()=>{$('#dc',box).innerHTML=chipsH([20,25,40,50],t,'data-t',x=>String(x));$$('[data-t]',box).forEach(x=>x.onclick=()=>{sfx('tap');t=+x.dataset.t;k=Math.min(k,t);chips();paint()})};
  box.innerHTML='<p class="mini">Alles (100%) is</p><div id="dc"></div><div id="df"></div><div class="bigv" id="dv" style="font-size:1.6rem"></div><p class="mini" id="dt"></p><input class="slider" id="ds" type="range" min="0" max="40" step="1" value="10" aria-label="Deel">';
  chips();$('#ds',box).oninput=e=>{k=+e.target.value;paint()};paint()}
const WID={appel:b=>tabStep(b,EX_AP),via1:b=>tabStep(b,EX_V1),pijl:wPijl,tab1:b=>tabStep(b,EX_1),komma:wKomma,tabp:b=>tabStep(b,EX_P),zelf:wZelf,tabhp:b=>tabStep(b,EX_HP),deel:wDeel};
