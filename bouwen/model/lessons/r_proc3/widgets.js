/* ---------- knoppen om mee te spelen: korting en prijsverhoging ---------- */
const LB=['procent','bedrag'];
const SPUL=[['Een jas',80],['Schoenen',60],['Een koptelefoon',40],['Een fiets',400],['Een spelcomputer',300]];
const ERB=[['Een bioscoopkaartje',12],['Een abonnement',20],['Een pizza',10],['Een fietsreparatie',40],['Een jas',80]];
const kost=n=>/^Schoenen/.test(n)?'kosten':'kost';
const HANDIG={10:'10%: deel door 10.',20:'20% is 2 keer 10%.',25:'25% is een kwart: deel door 4.',30:'30% is 3 keer 10%.',50:'50% is de helft: deel door 2.',5:'5% is de helft van 10%.'};
/* 1. korting is een deel van de oude prijs */
function wKort(box){let i=0,p=25;
  const paint=()=>{const [n,a]=SPUL[i],k=r2(a*p/100);
    box.innerHTML=chipsH(SPUL.map((x,j)=>j),i,'data-i',j=>SPUL[j][0])+'<p class="center" style="margin:4px 0"><b>'+n+' '+kost(n)+' '+e0(a)+'</b></p>'+chipsH([10,20,25,30,50],p,'data-p',x=>x+'% korting')
     +kBar(a,p)+'<div class="say">De oude prijs is 100% = '+e0(a)+'.<br>'+HANDIG[p]+' Korting: '+p+'% van '+e0(a)+' = <b>'+e0(k)+'</b>.</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()});$$('[data-p]',box).forEach(x=>x.onclick=()=>{sfx('tap');p=+x.dataset.p;paint()})};
  paint()}
const plus=(S,t)=>{S[S.length-1].s+='<br>'+t;return S};
const EX_K=[{q:'Een jas kost € 60. Je krijgt 20% korting. Hoeveel euro korting is dat?',L:LB,st:plus(stPct(60,20,true),'De korting is <b>€ 12</b>.')},
  {q:'Schoenen kosten € 80. Je krijgt 15% korting. Hoeveel euro korting is dat?',L:LB,st:plus(stPct(80,15,true),'De korting is <b>€ 12</b>.')},
  {q:'Een fiets kost € 450. Je krijgt 35% korting. Hoeveel euro korting is dat?',L:LB,st:plus(stPct(450,35,true),'De korting is <b>€ 157,50</b>.')}];
/* 2. manier 1: de korting eraf */
function wBetaal1(box){let i=0,p=25;
  const paint=()=>{const [n,a]=SPUL[i],k=r2(a*p/100),b=r2(a-k);
    box.innerHTML=chipsH(SPUL.map((x,j)=>j),i,'data-i',j=>SPUL[j][0])+'<p class="center" style="margin:4px 0"><b>'+n+' '+kost(n)+' '+e0(a)+'</b></p>'+chipsH([10,20,25,50],p,'data-p',x=>x+'% korting')
     +kBar(a,p)+'<div class="say">1. Korting: '+p+'% van '+e0(a)+' = <b>'+e0(k)+'</b>.<br>2. Je betaalt: '+e0(a)+' − '+e0(k)+' = <b>'+e0(b)+'</b>.</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()});$$('[data-p]',box).forEach(x=>x.onclick=()=>{sfx('tap');p=+x.dataset.p;paint()})};
  paint()}
/* 3. manier 2: wat betaal je nog? 100% − korting */
function stPay(n,p){const q=100-p,S=stPct(n,q,true);S[0].s='<b>Stap 1.</b> Bij '+p+'% korting betaal je nog 100% − '+p+'% = <b>'+q+'%</b>. Zet dat in de tabel.';return plus(S,'Je betaalt <b>'+e0(n*q/100)+'</b>.')}
const EX_B=[{q:'Een jas kost € 60. Je krijgt 20% korting. Wat betaal je?',L:LB,st:stPay(60,20)},{q:'Schoenen kosten € 80. Je krijgt 25% korting. Wat betaal je?',L:LB,st:stPay(80,25)},{q:'Een tas kost € 120. Je krijgt 15% korting. Wat betaal je?',L:LB,st:stPay(120,15)}];
/* 4. de prijs gaat omhoog */
function wErbij(box){let i=0,p=20;
  const paint=()=>{const [n,a]=ERB[i],v=r2(a*p/100),nw=r2(a+v);
    box.innerHTML=chipsH(ERB.map((x,j)=>j),i,'data-i',j=>ERB[j][0])+'<p class="center" style="margin:4px 0"><b>'+n+' '+kost(n)+' '+e0(a)+'</b></p>'+chipsH([5,10,20,25,50],p,'data-p',x=>'+ '+x+'%')
     +upBar(a,p)+'<div class="say">1. Erbij: '+p+'% van '+e0(a)+' = <b>'+e0(v)+'</b>.<br>2. Nieuwe prijs: '+e0(a)+' + '+e0(v)+' = <b>'+e0(nw)+'</b>.<br>Of in één keer: 100% + '+p+'% = '+(100+p)+'% van '+e0(a)+'.</div>';
    $$('[data-i]',box).forEach(x=>x.onclick=()=>{sfx('tap');i=+x.dataset.i;paint()});$$('[data-p]',box).forEach(x=>x.onclick=()=>{sfx('tap');p=+x.dataset.p;paint()})};
  paint()}
function stUp(n,p){const q=100+p,S=stPct(n,q,true);S[0].s='<b>Stap 1.</b> De prijs gaat '+p+'% omhoog. Je betaalt 100% + '+p+'% = <b>'+q+'%</b>. Zet dat in de tabel.';return plus(S,'De nieuwe prijs is <b>'+e0(n*q/100)+'</b>.')}
const EX_V=[{q:'Een sporttas kost € 50. De prijs gaat 20% omhoog. Wat kost de tas nu?',L:LB,st:stUp(50,20)},{q:'Een abonnement kost € 40. Het wordt 15% duurder. Wat kost het nu?',L:LB,st:stUp(40,15)},{q:'Een telefoon kost € 250. Hij wordt 8% duurder. Wat kost hij nu?',L:LB,st:stUp(250,8)}];
/* 5. terugrekenen naar de oude prijs */
function stBackK(nw,p){const q=100-p,S=stBack(nw,q,true);S[0].s='<b>Stap 1.</b> Na '+p+'% korting betaal je 100% − '+p+'% = '+q+'%. Dus '+e0(nw)+' is <b>'+q+'%</b>. De oude prijs is 100%.';return plus(S,'De oude prijs was <b>'+e0(nw*100/q)+'</b>.')}
function stBackV(nw,p){const q=100+p,S=stBack(nw,q,true);S[0].s='<b>Stap 1.</b> De prijs ging '+p+'% omhoog. Dus '+e0(nw)+' is <b>'+q+'%</b>. De oude prijs is 100%.';return plus(S,'De oude prijs was <b>'+e0(nw*100/q)+'</b>.')}
const EX_TK=[{q:'Na 20% korting kost een jas € 64. Wat was de oude prijs?',L:LB,st:stBackK(64,20)},{q:'Na 25% korting kosten schoenen € 45. Wat was de oude prijs?',L:LB,st:stBackK(45,25)},{q:'Na 30% korting kost een fiets € 280. Wat was de oude prijs?',L:LB,st:stBackK(280,30)}];
const EX_TV=[{q:'De prijs ging 20% omhoog. Nu kost het € 120. Wat was de oude prijs?',L:LB,st:stBackV(120,20)},{q:'Een kaartje werd 10% duurder. Nu kost het € 55. Wat was de oude prijs?',L:LB,st:stBackV(55,10)},{q:'Een abonnement werd 20% duurder. Nu kost het € 72. Wat was de oude prijs?',L:LB,st:stBackV(72,20)}];
/* 6. pas op: er niet zomaar 20% bij doen */
function wValk(box){let m='fout';
  const paint=()=>{box.innerHTML='<p class="center" style="margin:4px 0">Na 20% korting kost een jas <b>€ 64</b>. Wat was de oude prijs?</p>'+chipsH(['fout','goed'],m,'data-m',x=>x==='fout'?'✗ Fout':'✓ Goed')
     +(m==='fout'?'<div class="fb no" style="margin-top:8px">Er 20% bij doen: 20% van € 64 = € 12,80.<br>€ 64 + € 12,80 = € 76,80.</div><div class="say">Controleer: 20% korting op € 76,80 is € 15,36. Dan betaal je € 61,44. Dat is <b>geen € 64</b>. Dus dit is fout.</div>'
       :vt([['80%','€ 64'],['1%','€ 0,80'],['100%','€ 80']],[null,': 80','× 100'],LB,[1,2])+'<div class="say">€ 64 is 80%. 1% is € 0,80. 100% is <b>€ 80</b>.<br>Controleer: 20% van € 80 = € 16. € 80 − € 16 = € 64. <b>Klopt!</b></div>')
     +'<p class="mini">De korting ging van de oude prijs af. Niet van € 64.</p>';
    $$('[data-m]',box).forEach(x=>x.onclick=()=>{sfx('tap');m=x.dataset.m;paint()})};
  paint()}
const WID={kort:wKort,tabk:b=>tabStep(b,EX_K),betaal1:wBetaal1,tabb:b=>tabStep(b,EX_B),erbij:wErbij,tabv:b=>tabStep(b,EX_V),tabtk:b=>tabStep(b,EX_TK),tabtv:b=>tabStep(b,EX_TV),valk:wValk};
