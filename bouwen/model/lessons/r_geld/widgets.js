/* ---------- knoppen om mee te spelen: geld ---------- */
const e0=v=>'€ '+(Math.abs(v-Math.round(v))<1e-9?String(Math.round(v)):nf(v,2));
const cLab=c=>c>=500?'briefje van € '+c/100:c>=100?'€ '+c/100:c+' cent';
const cKort=c=>c>=100?'€ '+c/100:c+' cent';
const DEN=[5000,2000,1000,500,200,100,50,20,10,5];
const greedy=c=>{const L=[];DEN.forEach(d=>{while(c>=d-1e-9){L.push(d);c-=d}});return L};
/* 1. ons geld: munten en briefjes */
const ALLE=[5,10,20,50,100,200,500,1000,2000,5000];
function wMunt(box){let c=50;
  const paint=()=>{box.innerHTML='<div class="coins">'+ALLE.map(x=>'<button class="coin'+(x>=500?' bill':'')+(x===c?' sel':'')+'" type="button" data-c="'+x+'" aria-label="'+cLab(x)+'">'+coinSvg(x)+'</button>').join('')+'</div>'
     +'<div class="bigv" style="font-size:1.6rem">'+cLab(c)+'</div><div class="say center">'+(c<100?c+' cent = <b>€ 0,'+String(c).padStart(2,'0')+'</b>. Je hebt '+100/c+' van deze munten nodig voor € 1.':c<500?'€ '+c/100+' = <b>'+c+' cent</b>.':'Een briefje van € '+c/100+' = '+c/100+' euro.')+'<br>100 cent = € 1.</div>'
     +'<p class="mini">Er zijn ook munten van 1 en 2 cent. Maar de meeste winkels ronden af op 5 cent.</p>';
    $$('[data-c]',box).forEach(b=>b.onclick=()=>{sfx('tap');c=+b.dataset.c;paint()})};
  paint()}
/* 2. geld tellen: van groot naar klein */
const TELL=[[1000,500,200,100,50,20],[2000,500,100,100,50,10,10],[500,200,200,50,20,20,5],[1000,1000,200,50,50,20]];
function wTel(box){let i=0,k=0;
  const paint=()=>{const L=TELL[i],n=L.length,sum=L.slice(0,k).reduce((a,b)=>a+b,0);
    box.innerHTML='<p class="center" style="margin:4px 0">Hoeveel geld is dit?</p><div class="wal">'+L.map((c,j)=>'<span style="opacity:'+(j<k?1:.45)+'">'+coinSvg(c)+'</span>').join('')+'</div>'
     +'<div class="bigv">'+e0(sum/100)+'</div><div class="say">'+(k===0?'Begin bij het grootste: de briefjes. Tik op de knop.':k<n?'Erbij: '+cKort(L[k-1])+'. Samen: <b>'+e0(sum/100)+'</b>.':'Klaar! Samen is het <b>'+e0(sum/100)+'</b>.')+'</div>'
     +'<div class="row" style="justify-content:center"><button class="btn" id="tb" type="button">'+(k<n?'Tel de volgende':'Nieuwe portemonnee')+'</button></div>';
    $('#tb',box).onclick=()=>{sfx('tap');if(k<n)k++;else{k=0;i=(i+1)%TELL.length}paint()}};
  paint()}
/* 3. betalen: tik op het geld */
const BEDRAG=[750,1320,480,2670,915,1205];
function wBetaal(box){let bi=0,L=[];
  const paint=()=>{const doel=BEDRAG[bi],t=sumC(L),rest=doel-t;
    box.innerHTML='<div class="bigv">Betaal '+e0(doel/100)+'</div><div class="coins">'+[1000,500,200,100,50,20,10,5].map(c=>'<button class="coin'+(c>=500?' bill':'')+'" type="button" data-c="'+c+'" aria-label="'+cLab(c)+'">'+coinSvg(c)+'</button>').join('')+'</div>'
     +walletH(L)+'<div class="say center">'+(t===0?'Tik op munten en briefjes.':rest>0?'Je hebt '+e0(t/100)+'. Nog nodig: <b>'+e0(rest/100)+'</b>.':rest===0?'<b>Precies goed!</b> '+L.map(c=>cKort(c)).join(' + ')+' = '+e0(doel/100)+'.':'<b>Te veel.</b> Je hebt '+e0(t/100)+'. Tik op Terug.')+'</div>'
     +'<div class="row" style="justify-content:center"><button class="btn alt small" id="bt" type="button">Terug</button><button class="btn alt small" id="bn" type="button">Nieuw bedrag</button></div>';
    $$('[data-c]',box).forEach(b=>b.onclick=()=>{if(sumC(L)>=BEDRAG[bi]&&sumC(L)>0){sfx('no');return}L.push(+b.dataset.c);sfx(sumC(L)===BEDRAG[bi]?'ok':'tap');paint()});
    $('#bt',box).onclick=()=>{sfx('tap');L.pop();paint()};$('#bn',box).onclick=()=>{sfx('tap');bi=(bi+1)%BEDRAG.length;L=[];paint()}};
  paint()}
/* 4. afronden op 5 cent */
const rond5=v=>Math.round(v*20)/20;
const AFR=[3.42,7.98,12.36,4.04,9.57,5.63];
function wAfrond(box){let i=0;
  const paint=()=>{const a=AFR[i],r=rond5(a),lo=Math.floor(a*20)/20,hi=lo+.05,c=Math.round(a*100)%10;
    box.innerHTML=chipsH(AFR.map((x,j)=>j),i,'data-i',j=>e0(AFR[j]))
     +nlSvg({min:r2(lo-.05),max:r2(hi+.05),step:.01,lab:.05,fmt:v=>nf(v,2),pts:[{v:a,t:nf(a,2),c:'#7a5a40'},{v:r,t:'',c:'#d9620b'}],aria:'Getallenlijn met stappen van 5 cent'})
     +'<div class="bigv">'+e0(a)+' → <span class="t">'+e0(r)+'</span></div>'
     +'<div class="say">Kijk naar het laatste cijfer: <b>'+c+'</b>.<br>'+([1,2].includes(c)?'1 of 2: omlaag naar 0.':[3,4].includes(c)?'3 of 4: omhoog naar 5.':[6,7].includes(c)?'6 of 7: omlaag naar 5.':[8,9].includes(c)?'8 of 9: omhoog naar 10.':'Het eindigt al op 0 of 5.')+' Je betaalt <b>'+e0(r)+'</b>.</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()})};
  paint()}
/* 5. wisselgeld: optellen vanaf de prijs */
const WIS=[[3.6,5],[7.25,10],[12.8,20],[4.35,5],[16.5,20],[23.75,50]];
function wisSteps(p,P){const L=[e0(p)],A=[];let c=p;if(Math.abs(c-Math.round(c))>1e-9){const n=Math.ceil(c);A.push('+ '+e0(r2(n-c)));L.push(e0(n));c=n}if(c<P){A.push('+ '+e0(P-c));L.push(e0(P))}return {L,A,tot:r2(P-p)}}
function wWissel(box){let i=0,st=0;
  const paint=()=>{const [p,P]=WIS[i],W=wisSteps(p,P),n=W.A.length,sh=Math.min(st,n);
    box.innerHTML='<p class="center" style="margin:4px 0">Je koopt iets van <b>'+e0(p)+'</b>. Je betaalt met <b>'+e0(P)+'</b>.</p>'+jumpSvg(W.L.slice(0,sh+1).concat(Array(n-sh).fill('')),W.A.map((a,j)=>j<sh?a:null),{aria:'Aanvullen van de prijs naar wat je betaalt'})
     +'<div class="say">'+(st===0?'Begin bij de prijs: '+e0(p)+'. Tel op tot '+e0(P)+'.':st<n?'Eerst naar een heel bedrag: '+W.A[0]+'.':'Samen: '+W.A.map(x=>x.slice(2)).join(' + ')+' = <b>'+e0(W.tot)+' wisselgeld</b>.')+'</div>'
     +'<div class="row" style="justify-content:center"><button class="btn" id="wb" type="button">'+(st<n?'Volgende sprong':'Nieuwe aankoop')+'</button></div>';
    $('#wb',box).onclick=()=>{sfx('tap');if(st<n)st++;else{st=0;i=(i+1)%WIS.length}paint()}};
  paint()}
/* 6. wisselgeld tellen zoals de kassa: munten erbij tot je bij het betaalde bedrag bent */
const KAS=[[3.6,5],[6.75,10],[13.45,20],[8.2,10]];
function kasSteps(p,P){const S=[];let c=Math.round(p*100);const T=Math.round(P*100),B=[10,50,100,500,1000,2000,5000];
  while(c<T){let tgt=T;for(const b of B){if(c%b!==0){tgt=Math.min(T,Math.ceil(c/b)*b);break}}greedy(tgt-c).forEach(d=>{c+=d;S.push([d,c])})}return S}
function wKassa(box){let i=0,k=0;
  const paint=()=>{const [p,P]=KAS[i],S=kasSteps(p,P),n=S.length,got=S.slice(0,k),sum=got.reduce((a,b)=>a+b[0],0);
    box.innerHTML='<p class="center" style="margin:4px 0">Prijs <b>'+e0(p)+'</b>. Betaald: <b>'+e0(P)+'</b>.</p>'+walletH(got.map(x=>x[0]))
     +'<div class="say">'+(k===0?'De kassa telt op vanaf de prijs: <b>'+e0(p)+'</b>.':'Erbij '+cKort(S[k-1][0])+' → '+e0(S[k-1][1]/100)+(k===n?'. Klaar! Wisselgeld: <b>'+e0(sum/100)+'</b>.':'.'))+'</div>'
     +'<div class="row" style="justify-content:center"><button class="btn" id="kb" type="button">'+(k<n?'Volgende munt':'Nieuwe aankoop')+'</button></div>';
    $('#kb',box).onclick=()=>{sfx('tap');if(k<n)k++;else{k=0;i=(i+1)%KAS.length}paint()}};
  paint()}
/* 7. keer met geld */
const KEER=[['kaartjes',7.5],['broodjes',2.25],['flesjes water',1.2],['schriften',2.5]];
function wKeer(box){let i=0,n=3;
  const paint=()=>{const [w,p]=KEER[i],e=Math.floor(p),c=r2(p-e),t=r2(n*p);
    box.innerHTML=chipsH(KEER.map((x,j)=>j),i,'data-i',j=>KEER[j][0]+' '+e0(KEER[j][1]))+'<p class="mini">Hoeveel?</p>'+chipsH([2,3,4,6],n,'data-n',x=>x+' ×')
     +'<div class="bigv" style="font-size:1.6rem">'+n+' × '+e0(p)+' = <span class="t">'+e0(t)+'</span></div>'
     +'<div class="say">Splits de prijs: '+e0(p)+' = '+e0(e)+' + '+e0(c)+'.<br>'+n+' × '+e0(e)+' = '+e0(n*e)+'. '+n+' × '+e0(c)+' = '+e0(r2(n*c))+'.<br>Samen: '+e0(n*e)+' + '+e0(r2(n*c))+' = <b>'+e0(t)+'</b>.</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()});$$('[data-n]',box).forEach(x=>x.onclick=()=>{sfx('tap');n=+x.dataset.n;paint()})};
  paint()}
/* 8. sparen: elke week een beetje */
function spaarSvg(per,doel,w){const n=Math.ceil(doel/per),bw=Math.min(28,300/n);let s='';for(let j=0;j<n;j++){const h=(j+1)*per/doel*110;s+='<rect x="'+(20+j*bw+2).toFixed(1)+'" y="'+(130-h).toFixed(1)+'" width="'+(bw-4).toFixed(1)+'" height="'+h.toFixed(1)+'" fill="'+(j<w?'#8fd694':'#f1e3d3')+'" stroke="#3a2412" stroke-width="1"/>'}
  s+='<line x1="16" y1="20" x2="330" y2="20" stroke="#d9620b" stroke-width="2" stroke-dasharray="6 4"/><text x="330" y="14" class="cl e">doel '+e0(doel)+'</text><line x1="16" y1="130" x2="330" y2="130" class="ax"/>';
  return '<svg class="fig chart" viewBox="0 0 340 140" role="img" aria-label="Spaarpot per week">'+s+'</svg>'}
const SPAAR=[[5,60],[7.5,45],[10,120],[4,50]];
function wSparen(box){let i=0,w=0;
  const paint=()=>{const [per,doel]=SPAAR[i],n=Math.ceil(doel/per),have=r2(Math.min(w*per,per*n));
    box.innerHTML=chipsH(SPAAR.map((x,j)=>j),i,'data-i',j=>e0(SPAAR[j][0])+' per week')+'<p class="center" style="margin:4px 0">Je spaart voor iets van <b>'+e0(doel)+'</b>.</p>'+spaarSvg(per,doel,w)
     +'<div class="say">'+(w===0?'Tik op de knop: elke week komt er '+e0(per)+' bij.':'Na <b>'+w+(w===1?' week':' weken')+'</b> heb je '+w+' × '+e0(per)+' = <b>'+e0(have)+'</b>.'+(have>=doel?' Je hebt genoeg! '+e0(doel)+' : '+e0(per)+' = '+nf(doel/per)+(doel%per?' → dus '+n+' weken':'')+'.':''))+'</div>'
     +'<div class="row" style="justify-content:center"><button class="btn" id="sb" type="button"'+(w>=n?' disabled':'')+'>+1 week</button><button class="btn alt small" id="sr" type="button">Opnieuw</button></div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;w=0;paint()});$('#sb',box).onclick=()=>{if(w<n){sfx(w+1===n?'ok':'tap');w++;paint()}};$('#sr',box).onclick=()=>{sfx('tap');w=0;paint()}};
  paint()}
const WID={munt:wMunt,tel:wTel,betaal:wBetaal,afrond:wAfrond,wissel:wWissel,kassa:wKassa,keer:wKeer,sparen:wSparen};
