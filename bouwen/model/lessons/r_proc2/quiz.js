/* ---------- vragen: procenten met de verhoudingstabel ---------- */
const DING2=[['aantal appels','totale prijs','ap'],['aantal kaartjes','totale prijs','ka'],['aantal pakken','totale prijs','pa']];
const VER=[['Een jas kost € 80. Je krijgt 25% korting.','€ 80','€ 25','€ 20'],['In de klas zitten 30 leerlingen. 40% is een jongen.','30 leerlingen','40 leerlingen','12 leerlingen'],
  ['Een concertzaal heeft 1200 plaatsen. 75% is verkocht.','1200 plaatsen','75 plaatsen','900 plaatsen'],['Je hebt € 250 gespaard. Je geeft 10% uit.','€ 250','€ 10','€ 25'],
  ['Een fles heeft 1,5 liter. Je drinkt 20% op.','1,5 liter','20 liter','0,3 liter'],['Een toets heeft 40 vragen. Jij hebt 90% goed.','40 vragen','90 vragen','36 vragen']];
const HPC=[[20,[18,15,7,12,19]],[25,[15,20,8,23,11]],[50,[37,42,15,26,49]],[10,[7,3,9]],[40,[10,30,26,34]]];
const M={
 vtAppel:()=>{const D=pick(DING2),u=pick([2,3,4,5]),m1=pick([2,3,4]),m2=pick([2,3,5]),v=u*m1*m2;
   return numE({key:'va'+D[2]+u+m1+m2,text:'Maak de tabel af. Wat komt er op de plek van het vraagteken?',fig:vt([['1',e0(u)],[String(m1),e0(u*m1)],[String(m1*m2),'?']],[null,'× '+m1,['× '+m2,'']],[D[0],D[1]],[1,2]),ans:v,ex:'24',
     tip:'Boven doe je × '+m2+' ('+m1+' × '+m2+' = '+m1*m2+'). Onder doe je ook × '+m2+': '+e0(u*m1)+' × '+m2+' = '+e0(v)+'.'})},
 vtOp:()=>{const a=pick([2,3,4,5]),k=pick([2,3,4,5]),u=pick([2,3,4]),dir=Math.random()<.5,A=dir?a:a*k,B=dir?a*k:a,op=(dir?'× ':': ')+k;
   return mcT({key:'vo'+a+k+u+dir,text:'Welke som hoort bij de pijlen?',fig:vt([[String(A),e0(A*u)],[String(B),e0(B*u)]],[null,'?'],['aantal','prijs']),ans:op,wr:[(dir?': ':'× ')+k,(dir?'+ ':'− ')+Math.abs(B-A),(dir?'× ':': ')+(k+1)],two:true,
     tip:'Van '+A+' naar '+B+' is '+(dir?k+' keer zoveel':k+' keer zo weinig')+'. Dus '+op+'. Onder ook: '+e0(A*u)+' '+op+' = '+e0(B*u)+'.'})},
 wat100:()=>{const V=pick(VER);return mcT({key:'w1'+V[0].slice(0,12),text:V[0]+'<br><b>Wat is hier 100%?</b>',say:V[0]+' Wat is hier 100 procent?',ans:V[1],wr:[V[2],V[3],'dat moet je uitrekenen'],two:true,tip:'100% is altijd alles: het totaal of de oude prijs. Hier is dat '+V[1]+'.'})},
 vul:()=>{const S=pick([[50,': 2'],[25,': 4'],[10,': 10'],[20,': 5']]),n=pick([80,120,200,400,60,240]),v=r6(n*S[0]/100);if(!Number.isInteger(v))return null;
   return numQ({key:'vl'+S[0]+'_'+n,text:'Maak de tabel af. Wat komt er op de plek van het vraagteken?',fig:vt([['100%',String(n)],[S[0]+'%','?']],[null,[S[1],'']],LP,[1,1]),ans:v,ex:'20',tip:'Van 100% naar '+S[0]+'% doe je '+S[1]+'. Dat doe je onder ook: '+n+' '+S[1]+' = '+v+'.'})},
 onder:()=>{const S=pick([[': 4',25],[': 2',50],[': 10',10],[': 100',1],[': 5',20]]),n=pick([200,400,80,600]);let wr=uniq([S[0].replace(':','×'),': '+S[1],'− '+(100-S[1]),': 2','× 2']).filter(x=>x!==S[0]).slice(0,3);
   return mcT({key:'on'+S[0]+n,text:'Boven doe je <b>'+S[0]+'</b>. Wat doe je onder?',say:'Boven doe je gedeeld door '+S[0].slice(2)+'. Wat doe je onder?',fig:vt([['100%',nt(n)],[S[1]+'%','?']],[null,[S[0],'?']],LP,[1,1]),ans:S[0],wr,two:true,tip:'Wat je boven doet, doe je onder ook. Boven '+S[0]+', dus onder ook '+S[0]+'.'})},
 een:()=>{const n=pick([300,500,1200,250,4500,80,650,7000]);return numQ({key:'e'+n,text:'1% van '+nt(n)+' = …',say:'1 procent van '+n,ans:n/100,ex:'3',tip:'Van 100% naar 1%: deel door 100. '+nt(n)+' : 100 = '+nf(n/100)+'.',msg:v=>v===n/10?'Dat is 10%. Voor 1% deel je door 100.':null})},
 eenG:()=>{const n=pick([45,129,350,1200,86,64]);return numE({key:'eg'+n,text:'1% van '+e0(n)+' = …',say:'1 procent van '+sayEur(n),ans:r2(n/100),ex:'0,45',tip:'Deel door 100. De komma gaat 2 plaatsen naar links. '+e0(n)+' : 100 = '+e0(r2(n/100))+'.'})},
 eenT:()=>{const n=pick([600,2400,150,90,3500,48]);return numQ({key:'et'+n,text:'Maak de tabel af.',fig:vt([['100%',nt(n)],['1%','?']],[null,': 100'],LP,[1,1]),ans:r6(n/100),ex:'6',tip:'Deel door 100: '+nt(n)+' : 100 = '+nf(r6(n/100))+'.'})},
 kommaq:()=>{const n=pick([3450,780,96,12500,205]),v=r6(n/100);return mcN({key:'kq'+n,text:'1% van '+nt(n)+' is …',ans:v,cand:[r6(n/10),r6(n/1000),n,r6(n/10000)],tip:'Deel door 100: de komma gaat 2 plaatsen naar links. '+nt(n)+' wordt '+nf(v)+'.'})},
 op100:()=>mcT({key:'o100',text:'Hoe ga je in de tabel van 100% naar 1%?',say:'Hoe ga je in de tabel van 100 procent naar 1 procent?',fig:vt([['100%','…'],['1%','…']],[null,'?'],LP),ans:': 100',wr:['× 100',': 10','− 99'],two:true,tip:'1% past 100 keer in 100%. Dus deel door 100.'}),
 pp:()=>{const n=pick([200,300,400,500,600,800,1200]),p=pick([3,4,6,7,8,9,12,13,14,15,16,18,23]),v=n*p/100;
   return numQ({key:'pp'+n+'_'+p,text:p+'% van '+nt(n)+' = …',say:p+' procent van '+n,ans:v,ex:'39',tip:'Maak een tabel. Eerst 1%: '+nt(n)+' : 100 = '+nf(n/100)+'. Dan × '+p+': '+nf(n/100)+' × '+p+' = '+nf(v)+'.'})},
 ppT:()=>{const n=pick([300,700,250,1500,900]),p=pick([6,13,17,21,8,35]),o=n/100,v=r6(o*p);
   return numQ({key:'pt'+n+'_'+p,text:'Maak de tabel af. Hoeveel is '+p+'% van '+nt(n)+'?',say:'Maak de tabel af. Hoeveel is '+p+' procent van '+n+'?',fig:vt([['100%',nt(n)],['1%',nf(o)],[p+'%','?']],[null,': 100','× '+p],LP,[1,2]),ans:v,ex:'39',tip:'1% is '+nf(o)+'. Keer '+p+': '+nf(o)+' × '+p+' = '+nf(v)+'.'})},
 ppOp:()=>{const p=pick([13,7,18,24,9]);return mcT({key:'po'+p,text:'Je weet hoeveel 1% is. Je wilt '+p+'% weten. Welke som doe je?',say:'Je weet hoeveel 1 procent is. Je wilt '+p+' procent weten. Welke som doe je?',fig:vt([['1%','…'],[p+'%','…']],[null,'?'],LP),ans:'× '+p,wr:[': '+p,'+ '+p,'× 100'],two:true,tip:p+'% is '+p+' keer zoveel als 1%. Dus keer '+p+'.'})},
 ppCtx:()=>{const C=pick([['Op school zitten 600 leerlingen. 23% komt met de bus. Hoeveel leerlingen zijn dat?',138,'leerlingen','600 : 100 = 6. 6 × 23 = 138.'],
     ['Een festival heeft 2400 bezoekers. 15% is jonger dan 16 jaar. Hoeveel bezoekers zijn dat?',360,'bezoekers','2400 : 100 = 24. 24 × 15 = 360.'],
     ['Je verdient € 300 met je bijbaan. Je spaart 12% daarvan. Hoeveel euro spaar je?',36,'€','€ 300 : 100 = € 3. € 3 × 12 = € 36.'],
     ['Een sportclub heeft 800 leden. 7% is trainer. Hoeveel trainers zijn er?',56,'trainers','800 : 100 = 8. 8 × 7 = 56.'],
     ['In een doos zitten 500 schroeven. 3% is kapot. Hoeveel schroeven zijn kapot?',15,'schroeven','500 : 100 = 5. 5 × 3 = 15.'],
     ['Een school heeft 1200 leerlingen. 18% sport bij een club. Hoeveel leerlingen zijn dat?',216,'leerlingen','1200 : 100 = 12. 12 × 18 = 216.']]);
   return C[2]==='€'?numE({key:'pc'+C[0].slice(0,14),text:C[0],ans:C[1],ex:'36',tip:'Maak een tabel. 100% is € 300. '+C[3]}):numQ({key:'pc'+C[0].slice(0,14),text:C[0],unit:C[2],ans:C[1],ex:'56',tip:'Maak een tabel. Eerst 1%, dan keer het procent. '+C[3]})},
 ppVgl:()=>{const A=[pick([13,7,6,15]),pick([300,500,400,200])],B=[pick([8,12,9,4]),pick([600,400,300,800])],va=A[0]*A[1]/100,vb=B[0]*B[1]/100;if(va===vb)return null;
   return {key:'pv'+A+'_'+B,type:'mc',two:true,text:'Wat is meer?',opts:[O('a',A[0]+'% van '+A[1]),O('b',B[0]+'% van '+B[1])],ans:va>vb?'a':'b',tip:'Reken allebei uit via 1%. '+A[0]+'% van '+A[1]+' = '+nf(va)+'. '+B[0]+'% van '+B[1]+' = '+nf(vb)+'.',show:va>vb?A[0]+'% van '+A[1]:B[0]+'% van '+B[1]}},
 hp:()=>{const H=pick(HPC),tot=H[0],part=pick(H[1]),p=r6(part*100/tot);
   return numQ({key:'hp'+tot+'_'+part,text:'Je hebt '+part+' van de '+tot+' vragen goed. Hoeveel procent is dat?',unit:'%',ans:p,ex:'90',tip:'Alles is 100%. 1 vraag is 100 : '+tot+' = '+nf(100/tot)+'%. '+part+' vragen is '+part+' × '+nf(100/tot)+'% = '+nf(p)+'%.'})},
 hpT:()=>{const H=pick(HPC),tot=H[0],part=pick(H[1]),one=r6(100/tot),p=r6(part*one);
   return numQ({key:'ht'+tot+'_'+part,text:'Maak de tabel af. Hoeveel procent is '+part+' van de '+tot+'?',fig:vt([['100%',String(tot)],[PF(one),'1'],['?',String(part)]],[null,': '+tot,'× '+part],['procent','aantal'],[0,2]),unit:'%',ans:p,ex:'90',tip:'1 is '+PF(one)+'. Keer '+part+': '+nf(one)+' × '+part+' = '+nf(p)+'%.'})},
 hpOp:()=>{const tot=pick([20,25,50,40]);return mcT({key:'hO'+tot,text:'In de tabel hoort 100% bij '+tot+'. Hoeveel procent hoort bij 1? Welke som doe je?',fig:vt([['100%',String(tot)],['?','1']],[null,': '+tot],['procent','aantal'],[0,1]),ans:'100 : '+tot,wr:[tot+' : 100','100 × '+tot,'100 − '+tot],two:true,tip:'Van '+tot+' naar 1 doe je : '+tot+'. Boven ook: 100 : '+tot+' = '+nf(100/tot)+'%.'})},
 hpCtx:()=>{const C=pick([['Van de 25 leerlingen fietsen er 15 naar school. Hoeveel procent is dat?',60,'25 leerlingen is 100%. 1 leerling is 100 : 25 = 4%. 15 × 4% = 60%.'],
     ['Er zijn 200 kaartjes. Er zijn 50 verkocht. Hoeveel procent is verkocht?',25,'200 is 100%. 1 kaartje is 0,5%. 50 × 0,5% = 25%. Of: 50 is een kwart van 200.'],
     ['Een toets heeft 50 punten. Jij haalt 42 punten. Hoeveel procent is dat?',84,'50 punten is 100%. 1 punt is 2%. 42 × 2% = 84%.'],
     ['Een team speelt 20 wedstrijden. Het team wint er 13. Hoeveel procent is gewonnen?',65,'20 is 100%. 1 wedstrijd is 5%. 13 × 5% = 65%.'],
     ['In een zak zitten 40 snoepjes. 10 zijn rood. Hoeveel procent is rood?',25,'40 is 100%. 1 snoepje is 2,5%. 10 × 2,5% = 25%.']]);
   return numQ({key:'hc'+C[0].slice(0,12),text:C[0],unit:'%',ans:C[1],ex:'60',tip:C[2]})},
 hpSchat:()=>{const S=pick([[29,60,50],[11,40,25],[31,40,75],[19,20,100],[5,48,10],[61,80,75],[49,200,25]]),opts=['ongeveer 10%','ongeveer 25%','ongeveer 50%','ongeveer 75%','ongeveer 100%'],ans='ongeveer '+S[2]+'%';
   return mcT({key:'hs'+S[0]+'_'+S[1],text:S[0]+' van de '+S[1]+' is …',ans,wr:shuffle(opts.filter(x=>x!==ans)).slice(0,3),two:true,tip:S[2]+'% van '+S[1]+' is '+nf(S[1]*S[2]/100)+'. '+S[0]+' ligt daar dicht bij. Dus ongeveer '+S[2]+'%.'})}
};
const mk=plan=>()=>build(plan,t=>M[t]());
