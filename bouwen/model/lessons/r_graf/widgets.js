/* ---------- knoppen om mee te spelen: tabellen en grafieken ---------- */
/* 1. een tabel lezen */
const SPORT=[['voetbal',6,8],['hockey',3,2],['zwemmen',4,5],['dansen',7,4],['geen sport',5,3]];
function wTab(box){let r=0,c=2;
  const paint=()=>{const v=SPORT[r][c];
    box.innerHTML='<p class="center" style="margin:4px 0"><b>Welke sport doe je?</b></p>'+tbl(['Sport','1A','1B'],SPORT.map(x=>[x[0],x[1],x[2]]),{rh:true,hl:[r,c]})
     +'<p class="mini">Rij (sport)</p>'+chipsH(SPORT.map((x,j)=>j),r,'data-r',j=>SPORT[j][0])+'<p class="mini">Kolom (klas)</p>'+chipsH([1,2],c,'data-c',j=>j===1?'1A':'1B')
     +'<div class="say">Ga in de rij <b>'+SPORT[r][0]+'</b> naar de kolom <b>'+(c===1?'1A':'1B')+'</b>. Daar staat <b>'+v+'</b>.<br>Dus '+v+' leerlingen uit '+(c===1?'1A':'1B')+' doen '+(r===4?'geen sport':'aan '+SPORT[r][0])+'.</div>';
    $$('[data-r]',box).forEach(x=>x.onclick=()=>{sfx('tap');r=+x.dataset.r;paint()});$$('[data-c]',box).forEach(x=>x.onclick=()=>{sfx('tap');c=+x.dataset.c;paint()})};
  paint()}
/* 2. rekenen met een tabel */
const TSOM=[['Totaal 1A',a=>{const L=SPORT.map(x=>x[1]);return L.join(' + ')+' = <b>'+L.reduce((p,q)=>p+q,0)+'</b> leerlingen in 1A.'},[-1,1]],['Totaal 1B',a=>{const L=SPORT.map(x=>x[2]);return L.join(' + ')+' = <b>'+L.reduce((p,q)=>p+q,0)+'</b> leerlingen in 1B.'},[-1,2]],
  ['Voetbal samen',a=>'1A: 6 + 1B: 8 = <b>14</b> leerlingen voetballen.',[0,-1]],['Verschil dansen',a=>'1A: 7, 1B: 4. 7 − 4 = <b>3</b>. In 1A dansen 3 leerlingen meer.',[3,-1]]];
function wTabSom(box){let i=0;
  const paint=()=>{const T=TSOM[i],hc=T[2];
    box.innerHTML=chipsH(TSOM.map((x,j)=>j),i,'data-i',j=>TSOM[j][0])+'<div class="tw"><table class="rt"><tr><th>Sport</th><th>1A</th><th>1B</th></tr>'+SPORT.map((x,j)=>'<tr><th>'+x[0]+'</th>'+[1,2].map(k=>'<td'+((hc[0]===j)||(hc[1]===k)?' class="hl"':'')+'>'+x[k]+'</td>').join('')+'</tr>').join('')+'</table></div>'
     +'<div class="say">'+T[1]()+'</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()})};
  paint()}
/* 3. een staafgrafiek lezen */
const FRUIT=[{l:'appel',v:7},{l:'banaan',v:5},{l:'aardbei',v:9},{l:'druif',v:3},{l:'mango',v:6}];
function wStaaf(box){let i=2;
  const paint=()=>{const d=FRUIT[i];box.innerHTML='<p class="center" style="margin:4px 0"><b>Lievelingsfruit van de klas</b></p>'+barChart({data:FRUIT,min:0,max:10,step:2,hl:i,guide:i,unit:'aantal',aria:'Staafgrafiek lievelingsfruit'})
     +chipsH(FRUIT.map((x,j)=>j),i,'data-i',j=>FRUIT[j].l)+'<div class="say">De staaf van <b>'+d.l+'</b> stopt bij <b>'+d.v+'</b>. Dus '+d.v+' leerlingen kiezen '+d.l+'.</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()})};
  paint()}
/* 4. let op de schaal */
const SCHAAL=[{step:2,max:10,v:[4,7,9,2],txt:'Elk hokje is <b>2</b>. Een staaf tot halverwege twee lijnen: oneven getal.'},{step:5,max:30,v:[15,25,10,20],txt:'Elk hokje is <b>5</b>. Tel: 5, 10, 15, 20 …'},{step:10,max:60,v:[35,50,25,45],txt:'Elk hokje is <b>10</b>. Stopt de staaf halverwege? Dan is het 5 meer: 35, 45 …'}];
function wSchaal(box){let i=2,k=0;
  const paint=()=>{const S=SCHAAL[i],D=['ma','di','wo','do'].map((l,j)=>({l,v:S.v[j]}));
    box.innerHTML=chipsH([0,1,2],i,'data-i',j=>'hokje = '+SCHAAL[j].step)+barChart({data:D,min:0,max:S.max,step:S.step,hl:k,guide:k,aria:'Staafgrafiek'})+chipsH([0,1,2,3],k,'data-k',j=>D[j].l)
     +'<div class="say">'+S.txt+'<br>De staaf van <b>'+D[k].l+'</b> stopt bij <b>'+D[k].v+'</b>.</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()});$$('[data-k]',box).forEach(x=>x.onclick=()=>{sfx('tap');k=+x.dataset.k;paint()})};
  paint()}
/* 5. een cirkeldiagram */
const VERVOER=[{l:'fiets',p:.5},{l:'bus',p:.25},{l:'lopen',p:.15},{l:'auto',p:.1}];
const PNAAM={50:'de helft',25:'een kwart',15:'iets minder dan een kwart',10:'een tiende'};
function pieHl(D,i){return pieChart(D.map((d,j)=>Object.assign({},d,{c:j===i?PIEC[j%6]:'#f1e6da'})),{aria:'Cirkeldiagram'})}
function wCirkel(box){let i=0;
  const paint=()=>{const d=VERVOER[i],p=Math.round(d.p*100);box.innerHTML='<p class="center" style="margin:4px 0"><b>Zo komen de leerlingen naar school</b></p>'+pieHl(VERVOER,i)+chipsH(VERVOER.map((x,j)=>j),i,'data-i',j=>VERVOER[j].l)
     +'<div class="say center"><b>'+d.l+'</b>: '+p+'%. Dat is '+PNAAM[p]+' van de cirkel.<br>Alle stukken samen: 50% + 25% + 15% + 10% = 100%.</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()})};
  paint()}
/* 6. van procent naar aantal */
function wCirkelAantal(box){let n=200,i=1;const OP={50:': 2',25:': 4',10:': 10'};
  const paint=()=>{const d=VERVOER[i],p=Math.round(d.p*100),v=n*p/100,ok=OP[p];
    box.innerHTML='<p class="mini">Aantal leerlingen (100%)</p>'+chipsH([200,400,80],n,'data-n',x=>String(x))+'<p class="mini">Welk stuk?</p>'+chipsH(VERVOER.map((x,j)=>j),i,'data-i',j=>VERVOER[j].l+' '+Math.round(VERVOER[j].p*100)+'%')
     +(ok?vt([['100%',String(n)],[p+'%',nf(v)]],[null,ok],['procent','leerlingen'],[1,1]):vt([['100%',String(n)],['1%',nf(n/100)],[p+'%',nf(v)]],[null,': 100','× '+p],['procent','leerlingen'],[1,2]))
     +'<div class="say center">'+p+'% van '+n+' = <b>'+nf(v)+'</b> leerlingen '+(d.l==='lopen'?'gaan lopend':'gaan met de '+d.l)+'.</div>';
    $$('[data-n]',box).forEach(x=>x.onclick=()=>{sfx('tap');n=+x.dataset.n;paint()});$$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()})};
  paint()}
/* 7. een lijngrafiek lezen */
const UREN=[{l:'8',v:6},{l:'10',v:9},{l:'12',v:13},{l:'14',v:15},{l:'16',v:14},{l:'18',v:11},{l:'20',v:8}];
function wLijn(box){let i=3;
  const paint=()=>{const d=UREN[i];box.innerHTML='<p class="center" style="margin:4px 0"><b>De temperatuur op een dag</b></p>'+lineChart({data:UREN,min:0,max:20,step:5,hl:i,guide:i,unit:'°C',aria:'Lijngrafiek temperatuur per uur'})
     +'<p class="mini">uur</p>'+chipsH(UREN.map((x,j)=>j),i,'data-i',j=>UREN[j].l+' uur')+'<div class="say">Om <b>'+d.l+' uur</b> was het <b>'+d.v+' °C</b>.<br>Ga vanaf de tijd omhoog naar de lijn. Ga dan naar links en lees af.</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()})};
  paint()}
/* 8. stijgen en dalen */
function wStijgL(box){let i=1;
  const paint=()=>{const a=UREN[i],b=UREN[i+1],d=b.v-a.v;
    box.innerHTML=lineChart({data:UREN,min:0,max:20,step:5,hl:i+1,unit:'°C',aria:'Lijngrafiek'})+chipsH(UREN.slice(0,-1).map((x,j)=>j),i,'data-i',j=>UREN[j].l+'–'+UREN[j+1].l)
     +'<div class="say center">Van '+a.l+' tot '+b.l+' uur: '+a.v+' → '+b.v+' °C.<br>'+(d>0?'De lijn gaat omhoog: <b>'+d+' graden warmer</b>.':d<0?'De lijn gaat omlaag: <b>'+(-d)+' graden kouder</b>.':'De lijn blijft gelijk.')+'</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()})};
  paint()}
const WID={tab:wTab,tabsom:wTabSom,staaf:wStaaf,schaal:wSchaal,cirkel:wCirkel,cirkelaantal:wCirkelAantal,lijn:wLijn,stijg:wStijgL};
