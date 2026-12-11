/* ---------- vragen: handige procenten ---------- */
const TIPP={50:n=>'50% is de helft. Deel door 2: '+nt(n)+' : 2 = '+nf(n/2)+'.',25:n=>'25% is een kwart. Deel door 4: '+nt(n)+' : 4 = '+nf(n/4)+'.',
  75:n=>'75% is driekwart. Eerst : 4 = '+nf(n/4)+'. Dan × 3 = '+nf(n*3/4)+'.',10:n=>'10%: deel door 10. '+nt(n)+' : 10 = '+nf(r6(n/10))+'.',1:n=>'1%: deel door 100. '+nt(n)+' : 100 = '+nf(r6(n/100))+'.'};
const M={
 veldp:()=>{const k=pick([5,10,20,25,30,40,45,50,60,70,75,80,90,95]);return mcN({key:'vp'+k,text:'Hoeveel procent van het honderdveld is oranje?',fig:g100(k),ans:k,f:PF,cand:[100-k,k/10,k+10,k-5,k+5],tip:'Het hele veld heeft 100 hokjes. Tel de oranje hokjes: '+k+' van de 100 is '+k+'%.'})},
 wit:()=>{const k=pick([10,20,25,30,40,60,70,75,80,90]);return mcN({key:'wt'+k,text:'Hoeveel procent van het honderdveld is wit?',fig:g100(k),ans:100-k,f:PF,cand:[k,(100-k)/10,100-k+10,100-k-10],tip:'Alles is 100%. Oranje is '+k+'%. Wit is 100% − '+k+'% = '+(100-k)+'%.'})},
 barq:()=>{const p=pick([10,25,50,75,90]);return mcN({key:'bq'+p,text:'De hele strook is 100%. Hoeveel procent is gekleurd?',fig:pctBar(p,{marks:[0,100]}),ans:p,f:PF,cand:[10,25,50,75,90].filter(x=>x!==p),tip:'Kijk hoe groot het gekleurde deel is. De helft is 50%. Een kwart is 25%. Driekwart is 75%.'})},
 rest:()=>{const p=pick([20,30,35,45,60,65,75,80,85,90,15]),C=pick(['Van de klas is '+p+'% een jongen. Hoeveel procent is een meisje?','Je telefoon is voor '+p+'% opgeladen. Hoeveel procent is nog leeg?','Je hebt '+p+'% van je huiswerk af. Hoeveel procent moet je nog doen?']);
   return numQ({key:'r'+p+C.slice(0,6),text:C,unit:'%',ans:100-p,ex:'40',tip:'Alles samen is 100%. 100% − '+p+'% = '+(100-p)+'%.'})},
 van100:()=>{const k=pick([12,37,45,8,63,99,21,74]),C=pick(['Van de 100 leerlingen hebben er '+k+' een huisdier. Hoeveel procent is dat?','In een zak zitten 100 snoepjes. Er zijn '+k+' rood. Hoeveel procent is rood?','Een toets heeft 100 punten. Jij haalt er '+k+'. Hoeveel procent is dat?']);
   return numQ({key:'vh'+k+C.slice(0,6),text:C,unit:'%',ans:k,ex:'40',tip:'Procent betekent: van de 100. '+k+' van de 100 is '+k+'%.'})},
 p50:()=>{const n=pick([24,36,48,60,80,90,120,150,250,18,46,300]);return numQ({key:'h'+n,text:'50% van '+n+' = …',say:'50 procent van '+n,ans:n/2,ex:'30',tip:TIPP[50](n)})},
 p25:()=>{const n=pick([40,80,120,200,60,24,36,100,400,48,32]);return numQ({key:'k'+n,text:'25% van '+n+' = …',say:'25 procent van '+n,ans:n/4,ex:'10',tip:TIPP[25](n)+' Of: de helft van de helft.',msg:v=>v===n/2?'Dat is 50%. Voor 25% deel je door 4.':null})},
 p75:()=>{const n=pick([40,80,120,200,60,400,24,100,160]);return numQ({key:'d'+n,text:'75% van '+n+' = …',say:'75 procent van '+n,ans:n*3/4,ex:'30',tip:TIPP[75](n),msg:v=>v===n/4?'Dat is 25%. Voor 75% doe je dat nog keer 3.':null})},
 steunq:()=>{const S=pick([[50,'de helft',['een kwart','driekwart','alles'],[1,2]],[25,'een kwart',['de helft','driekwart','een tiende'],[1,4]],[75,'driekwart',['een kwart','de helft','alles'],[3,4]],[100,'alles',['de helft','een kwart','driekwart'],null]]),r=Math.random(),T='100% is alles. 50% is de helft. 25% is een kwart. 75% is driekwart.';
   if(r<.4)return mcT({key:'st'+S[0],text:S[0]+'% is ...',say:S[0]+' procent is ...',ans:S[1],wr:S[2],two:true,tip:T});
   if(r<.7||!S[3])return mcN({key:'su'+S[0],text:S[1][0].toUpperCase()+S[1].slice(1)+' is ...',ans:S[0],f:PF,cand:[50,25,75,100,10].filter(x=>x!==S[0]),tip:T});
   return mcN({key:'sb'+S[0],text:frH(S[3][0],S[3][1])+' is hetzelfde als ...',say:sayFr(S[3][0],S[3][1])+' is hetzelfde als hoeveel procent?',ans:S[0],f:PF,cand:[50,25,75,100,10,S[3][0]+S[3][1]].filter(x=>x!==S[0]),tip:T})},
 ctx2:()=>{const C=pick([()=>{const n=pick([24,28,32]);return ['In de klas zitten '+n+' leerlingen. 25% gaat op de fiets naar school. Hoeveel leerlingen zijn dat?',n/4,TIPP[25](n),'leerlingen']},
     ()=>{const n=pick([40,60,80,120]);return ['Je hebt € '+n+' gespaard. Je geeft 75% uit aan een cadeau. Hoeveel euro geef je uit?',n*3/4,TIPP[75](n),'€']},
     ()=>{const n=pick([200,400,600]);return ['Een concert heeft '+n+' kaartjes. 50% is al verkocht. Hoeveel kaartjes zijn verkocht?',n/2,TIPP[50](n),'kaartjes']},
     ()=>{const n=pick([60,80,120]);return ['Een film duurt '+n+' minuten. Je hebt 75% gezien. Hoeveel minuten heb je gezien?',n*3/4,TIPP[75](n),'minuten']},
     ()=>{const n=pick([40,80,100]);return ['Een spel kost € '+n+'. Je hebt al 25% gespaard. Hoeveel euro heb je al?',n/4,TIPP[25](n),'€']}])();
   return C[3]==='€'?numE({key:'c2'+C[0].slice(0,14)+C[1],text:C[0],ans:C[1],ex:'20',tip:C[2]}):numQ({key:'c2'+C[0].slice(0,14)+C[1],text:C[0],unit:C[3],ans:C[1],ex:'20',tip:C[2]})},
 p10:()=>{const n=pick([60,80,120,250,30,90,350,500,1200,45,75]);return numQ({key:'t'+n,text:'10% van '+n+' = …',say:'10 procent van '+n,ans:n/10,ex:'6',tip:TIPP[10](n)+' De komma gaat 1 plaats naar links.'})},
 p1:()=>{const n=pick([300,500,1200,250,4500,800,50,2000,350]);return numQ({key:'e'+n,text:'1% van '+nt(n)+' = …',say:'1 procent van '+n,ans:n/100,ex:'3',tip:TIPP[1](n)+' De komma gaat 2 plaatsen naar links.',msg:v=>v===n/10?'Dat is 10%. Voor 1% deel je door 100.':null})},
 g10:()=>{const n=pick([45,7.5,129,18,64.5,250,3.9]);return numE({key:'g'+n,text:'10% van '+e0(n)+' = …',say:'10 procent van '+sayEur(n),ans:r2(n/10),ex:'4,50',tip:'10%: deel door 10. De komma gaat 1 plaats naar links. '+e0(n)+' : 10 = '+e0(r2(n/10))+'.'})},
 g1:()=>{const n=pick([350,1200,99,45,250,780,8]);return numE({key:'gg'+n,text:'1% van '+e0(n)+' = …',say:'1 procent van '+sayEur(n),ans:r2(n/100),ex:'3,50',tip:'1%: deel door 100. De komma gaat 2 plaatsen naar links. '+e0(n)+' : 100 = '+e0(r2(n/100))+'.'})},
 tien1:()=>{const v=pick([[10,8],[10,4.5],[1,3],[1,0.6],[10,12],[1,2.5],[10,25]]),p=v[0],x=v[1],tot=r6(x*100/p);
   return numE({key:'tn'+p+'_'+x,text:p+'% van een bedrag is '+e0(x)+'. Hoeveel is het hele bedrag (100%)?',say:p+' procent van een bedrag is '+sayEur(x)+'. Hoeveel is het hele bedrag, dus 100 procent?',ans:tot,ex:'80',tip:p===10?'100% is 10 keer zoveel als 10%. '+e0(x)+' × 10 = '+e0(tot)+'.':'100% is 100 keer zoveel als 1%. '+e0(x)+' × 100 = '+e0(tot)+'.'})},
 welkesom:()=>{const S=pick([[50,': 2',[': 50','× 2',': 4']],[25,': 4',[': 25','× 4',': 2']],[10,': 10',['× 10',': 100',': 1']],[1,': 100',[': 1','× 100',': 10']],[75,': 4 en dan × 3',[': 75',': 3 en dan × 4','× 4 en dan : 3']]]);
   return mcT({key:'ws'+S[0],text:'Je wilt '+S[0]+'% van een getal uitrekenen. Welke som doe je?',say:'Je wilt '+S[0]+' procent van een getal uitrekenen. Welke som doe je?',ans:S[1],wr:S[2],two:true,tip:'50%: deel door 2. 25%: deel door 4. 75%: deel door 4 en dan keer 3. 10%: deel door 10. 1%: deel door 100.'})},
 mix:()=>{const p=pick([1,10,25,50,75]),n=p===1?pick([300,800,1500,250]):p===10?pick([70,350,90,1200]):p===75?pick([40,80,120,200]):pick([36,60,160,240]);
   return numQ({key:'mx'+p+'_'+n,text:p+'% van '+nt(n)+' = …',say:p+' procent van '+n,ans:r6(n*p/100),ex:'12',tip:TIPP[p](n)})},
 meer:()=>{const L=[[25,80],[50,30],[10,300],[75,40],[1,2500],[10,90],[50,44],[25,100]],A=pick(L),B=pick(L),va=A[1]*A[0]/100,vb=B[1]*B[0]/100;if(A===B||va===vb)return null;
   return {key:'mr'+A+'_'+B,type:'mc',two:true,text:'Wat is meer?',opts:[O('a',A[0]+'% van '+nt(A[1])),O('b',B[0]+'% van '+nt(B[1]))],ans:va>vb?'a':'b',tip:A[0]+'% van '+nt(A[1])+' = '+nf(va)+'. '+B[0]+'% van '+nt(B[1])+' = '+nf(vb)+'.',show:va>vb?A[0]+'% van '+nt(A[1]):B[0]+'% van '+nt(B[1])}},
 schatq:()=>{const a=pick([19.95,79,49.99,198,39.5,59.95,119]),p=pick([10,25,50]),r=Math.round(a/10)*10,v=r*p/100,W=uniq([v*10,v/10,v*2,v+10,r-v].map(r2)).filter(x=>x!==v&&x>0);if(W.length<3)return null;
   return mcT({key:'sc'+a+'_'+p,text:'Ongeveer hoeveel is '+p+'% van '+e0(a)+'?',say:'Ongeveer hoeveel is '+p+' procent van '+sayEur(a)+'?',ans:'ongeveer '+e0(v),wr:shuffle(W).slice(0,3).map(x=>'ongeveer '+e0(x)),two:true,tip:'Maak de prijs eerst rond: '+e0(a)+' is ongeveer '+e0(r)+'. '+p+'% van '+e0(r)+' = '+e0(v)+'.'})},
 ctx4:()=>{const C=pick([()=>{const n=pick([300,500,800]);return ['Op school zitten '+n+' leerlingen. 1% komt met de boot. Hoeveel leerlingen zijn dat?',n/100,TIPP[1](n),'leerlingen']},
     ()=>{const n=pick([30,50,80]);return ['Een spel kost € '+n+'. Je hebt 10% gespaard. Hoeveel euro heb je gespaard?',n/10,TIPP[10](n),'€']},
     ()=>{const n=pick([60,100,120]);return ['Een busreis duurt '+n+' minuten. Je hebt 75% gehad. Hoeveel minuten heb je gehad?',n*3/4,TIPP[75](n),'minuten']},
     ()=>{const n=pick([40,80,120]);return ['Op een feest zijn '+n+' gasten. 25% is familie. Hoeveel gasten zijn familie?',n/4,TIPP[25](n),'gasten']},
     ()=>{const n=pick([1200,2000,3000]);return ['Een stad geeft € '+nt(n)+' uit aan een speeltuin. 1% is voor de zandbak. Hoeveel euro is dat?',n/100,TIPP[1](n),'€']}])();
   return C[3]==='€'?numE({key:'c4'+C[0].slice(0,14)+C[1],text:C[0],ans:C[1],ex:'5',tip:C[2]}):numQ({key:'c4'+C[0].slice(0,14)+C[1],text:C[0],unit:C[3],ans:C[1],ex:'5',tip:C[2]})}
};
const mk=plan=>()=>build(plan,t=>M[t]());
