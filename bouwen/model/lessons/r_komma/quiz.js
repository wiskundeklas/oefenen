/* ---------- vragen: kommagetallen ---------- */
const dig3=()=>{const e=ri(1,9);let t=ri(1,9),h=ri(1,9);while(t===e)t=ri(1,9);while(h===e||h===t)h=ri(1,9);return [e,t,h]};
const NMW={t:['tiende','tienden'],h:['honderdste','honderdsten'],e:['eenheid','eenheden'],T:['tiental','tientallen']};
const nmw=(d,k)=>d+' '+NMW[k][d===1?0:1];
const M={
 waard:()=>{const [e,t,h]=dig3(),w=pick(['t','h']),d=w==='t'?t:h,num=e+','+t+h;
   return mcT({key:'w'+num+w,text:'Wat is de '+d+' waard in '+num+'?',ans:nmw(d,w)+' = '+(w==='t'?'0,'+d:'0,0'+d),wr:[nmw(d,w==='t'?'h':'t')+' = '+(w==='t'?'0,0'+d:'0,'+d),nmw(d,'e')+' = '+d,nmw(d,'T')+' = '+d+'0'],
     tip:'Het eerste cijfer na de komma zijn de tienden. Het tweede cijfer na de komma zijn de honderdsten.'})},
 geldk:()=>{const e=ri(0,4),t=ri(0,6),h=ri(1,6);if(!e&&!t)return null;const L=[].concat(Array(e).fill(100),Array(t).fill(10),Array(h).fill(1)),v=r2(e+t/10+h/100);
   return mcN({key:'g'+e+t+h,text:'Hoeveel geld is dit?',fig:walletH(L),ans:v,f:eur,say:'Hoeveel geld is dit?',cand:[h!==t?r2(e+h/10+t/100):r2(e+t/10),r2(e+t/10),r2(e+(t+h)/100),r2(e+1+t/10+h/100),r2(v+.1)],
     tip:'Tel eerst de euro\'s. Dan de munten van 10 cent: dat zijn de tienden. Dan de munten van 1 cent: de honderdsten.'})},
 tienden:()=>{const d=ri(1,9);return Math.random()<.5
   ?mcN({key:'td'+d,text:'Hoeveel tienden is 0,'+d+'?',ans:d,cand:[d*10,d/10,d+1,d-1,10-d],tip:'0,1 is één tiende. 0,'+d+' is dus '+nmw(d,'t')+'.'})
   :mcN({key:'tt'+d,text:nmw(d,'t')+' is ...',ans:d/10,cand:[d/100,d,d*10,(d+1)/10],tip:'Eén tiende schrijf je als 0,1. '+nmw(d,'t')+' is 0,'+d+'.'})},
 veldq:()=>{const k=pick([5,12,25,30,38,45,50,63,75,80,91]),rev=(k%10)/10+Math.floor(k/10)/100;
   return mcN({key:'v'+k,text:'Het hele veld is 1. Welk kommagetal hoort bij het oranje deel?',fig:g100(k),ans:k/100,cand:[k/10,k,rev,(100-k)/100,k/1000*10+.5],tip:'Het hele veld heeft 100 hokjes. '+k+' hokjes zijn '+k+' honderdsten. Dat is 0,'+String(k).padStart(2,'0')+'.'})},
 schrijf:()=>{const e=ri(1,9),c=Math.random()<.5?pick([5,8,3,9,7,4,6]):pick([35,60,85,20,45,95]);
   return numQ({key:'s'+e+c,text:'Schrijf als kommagetal: '+e+' euro en '+c+' cent.',pre:'€',ans:e+c/100,dec:2,ex:'3,50',
     tip:c<10?c+' cent is 0,0'+c+' euro. Je schrijft € '+e+',0'+c+'. Niet € '+e+','+c+'!':c+' cent is 0,'+c+' euro. Je schrijft het bedrag met 2 cijfers na de komma.'})},
 groot:()=>{const P=vglPair(),big=Math.max(P[0],P[1]);return {key:'gr'+P.join('-'),type:'mc',two:true,text:'Welk getal is groter?',opts:P.map(v=>O(K(v),nf(v))),ans:K(big),tip:why(P[0],P[1]),show:nf(big)}},
 teken:()=>{const eq=Math.random()<.25;let a,b;if(eq){a=r2(ri(1,9)+ri(1,9)/10);b=a}else{const P=vglPair();a=P[0];b=P[1]}
   const sa=nf(a),sb=eq?nf(b,2):nf(b),ans=a>b?'>':a<b?'<':'=';
   return {key:'tk'+sa+sb,type:'mc',text:'Kies het goede teken: '+sa+' … '+sb,say:sa+' en '+sb+'. Kies het goede teken.',opts:[O('<','&lt; (is kleiner dan)'),O('>','&gt; (is groter dan)'),O('=','= (is gelijk aan)')],ans,
     tip:eq?'Een 0 achteraan verandert niets: '+sa+' en '+sb+' zijn even groot.':why(a,b)+' De punt van het teken wijst naar het kleinste getal.',show:sa+' '+ans.replace('<','&lt;').replace('>','&gt;')+' '+sb}},
 meter:()=>{const N=shuffle(['Sam','Ali','Noa','Daan','Lina','Milan']).slice(0,2),P=vglPair().map(v=>r2(v%1+1));if(P[0]===P[1])return null;const big=P[0]>P[1]?0:1;
   return {key:'m'+P.join('-'),type:'mc',two:true,text:N[0]+' springt '+nf(P[0])+' meter ver. '+N[1]+' springt '+nf(P[1])+' meter ver. Wie springt het verst?',opts:[O('0',N[0]),O('1',N[1])],ans:String(big),tip:why(P[0],P[1]),show:N[big]}},
 klein:()=>{const V=vier(),mn=Math.min(...V);return {key:'kl'+V.join('-'),type:'mc',two:true,text:'Welk getal is het kleinst?',opts:shuffle(V).map(v=>O(K(v),nf(v))),ans:K(mn),tip:'Kijk eerst voor de komma. Dan naar de tienden. Zet er een 0 achter, dan hebben alle getallen 2 cijfers na de komma.',show:nf(mn)}},
 waar:()=>{const P=pick([[0.45,0.5],[0.38,0.4],[0.75,0.8],[1.25,1.3],[2.09,2.1],[0.6,0.55],[3.2,3.15],[0.9,0.85]]),a=P[0],b=P[1],ok=a>b;
   return {key:'wr'+a,type:'mc',two:true,text:'Klopt dit? '+nf(a)+' is groter dan '+nf(b)+'.',opts:[O('ja','Ja, dat klopt'),O('nee','Nee, dat klopt niet')],ans:ok?'ja':'nee',tip:'Zet er een 0 achter: '+nf(a,2)+' en '+nf(b,2)+'. Nu kun je ze goed vergelijken.',show:ok?'Ja, dat klopt':'Nee, dat klopt niet'}},
 pijl:()=>{const k=ri(1,9);return mcN({key:'p'+k,text:'Welk getal hoort bij de pijl?',fig:nlSvg({min:0,max:1,step:.1,lab:1,pts:[{v:k/10,t:'?'}]}),ans:k/10,cand:[k/100,k,(k+1)/10,(k-1)/10,(10-k)/10],tip:'Van 0 tot 1 zijn 10 stapjes. Elk stapje is 0,1. Tel de stapjes vanaf 0.'})},
 pijl2:()=>{const a=ri(1,8),k=ri(1,9),v=r2(a+k/10);return mcN({key:'q'+v,text:'Welk getal hoort bij de pijl?',fig:nlSvg({min:a,max:a+1,step:.1,lab:1,pts:[{v,t:'?'}]}),ans:v,cand:[r2(a+k/100),r2(a+1+k/10),r2(a+(k+1)/10),r2(a+(k-1)/10)],tip:'Van '+a+' tot '+(a+1)+' zijn 10 stapjes van 0,1. Tel de stapjes vanaf '+a+'.'})},
 orde:()=>{const V=vier(),so=V.slice().sort((a,b)=>a-b);return {key:'o'+V.join('-'),type:'order',text:'Zet de getallen op volgorde: van klein naar groot. Tik ze één voor één aan.',cards:V.map(v=>({h:nf(v),r:so.indexOf(v)})),tip:'Kijk eerst voor de komma, dan naar de tienden, dan naar de honderdsten. Zet er een 0 achter als dat helpt.',show:so.map(v=>nf(v)).join(' · ')}},
 tussen:()=>{const a=ri(1,8),t=ri(1,8),lo=r2(a+t/10),hi=r2(a+(t+1)/10),ans=r2(a+t/10+ri(1,9)/100);
   return mcN({key:'ts'+ans,text:'Welk getal ligt tussen '+nf(lo)+' en '+nf(hi)+'?',ans,cand:[r2(a+(t+2)/10),r2(a+(t-1)/10+.05),r2(a+ri(1,9)/100),r2(hi+.05)],tip:'Tussen '+nf(lo)+' en '+nf(hi)+' liggen '+nf(lo)+'1, '+nf(lo)+'2, … tot en met '+nf(lo)+'9.'})},
 midden:()=>Math.random()<.5
   ?(()=>{const a=ri(1,9);return mcN({key:'md'+a,text:'Welk getal ligt precies in het midden tussen '+a+' en '+(a+1)+'?',ans:a+.5,cand:[a+.05,a+.1,a+1.5,a+.15],tip:'Het midden tussen '+a+' en '+(a+1)+' is '+a+' en een half. Dat is '+nf(a+.5)+'.'})})()
   :(()=>{const a=ri(1,8);return mcN({key:'me'+a,text:'Welk getal ligt precies in het midden tussen 0,'+a+' en 0,'+(a+1)+'?',ans:r2(a/10+.05),cand:[r2(a/10+.5),r2(a/10+.15),r2(a/100+.05),r2((a+1)/10+.05)],tip:'Zet er een 0 achter: 0,'+a+'0 en 0,'+(a+1)+'0. In het midden ligt 0,'+a+'5.'})})(),
 aan1:()=>{if(Math.random()<.6){const k=ri(1,9);return numQ({key:'a'+k,text:'0,'+k+' + … = 1',say:'0,'+k+' plus hoeveel is 1?',fig:strip(10,k),ans:(10-k)/10,ex:'0,4',tip:'1 is 10 tienden. 0,'+k+' is '+nmw(k,'t')+'. Je hebt nog '+nmw(10-k,'t')+' nodig.'})}
   const k=pick([15,25,35,45,55,65,75,85,95,40,60]);return numQ({key:'ah'+k,text:nf(k/100)+' + … = 1',say:nf(k/100)+' plus hoeveel is 1?',fig:g100(k),ans:(100-k)/100,ex:'0,25',tip:'1 is 100 honderdsten. '+nf(k/100)+' is '+k+' honderdsten. Je hebt nog '+(100-k)+' honderdsten nodig: '+nf((100-k)/100)+'.'})},
 aanheel:()=>{const a=ri(1,8),k=ri(1,9),v=r2(a+k/10);return numQ({key:'ab'+v,text:nf(v)+' + … = '+(a+1),say:nf(v)+' plus hoeveel is '+(a+1)+'?',fig:nlSvg({min:a,max:a+1,step:.1,lab:1,pts:[{v,t:nf(v)}]}),ans:(10-k)/10,ex:'0,4',tip:'Van '+nf(v)+' naar '+(a+1)+' zijn '+(10-k)+' stapjes van 0,1. Dat is '+nf((10-k)/10)+'.'})},
 plus:()=>{const a=r2(ri(1,6)+ri(1,9)/10),b=r2(ri(1,3)+ri(1,9)/10),s=r2(a+b);return numQ({key:'pl'+K(a)+'-'+K(b),text:nf(a)+' + '+nf(b)+' = …',say:nf(a)+' plus '+nf(b),ans:s,ex:'5,3',tip:'Tel eerst de hele getallen op: '+Math.floor(a)+' + '+Math.floor(b)+'. Dan de tienden. 10 tienden is 1 hele.'})},
 plusgeld:()=>{const A=pick([['een broodje',2.25],['een tosti',3.5],['een salade',4.75],['een wrap',3.95]]),B=pick([['drinken',1.5],['een appel',0.6],['een koek',1.25],['soep',2.3]]),s=r2(A[1]+B[1]);
   return numQ({key:'pg'+A[0]+B[0],text:'Je koopt '+A[0]+' van '+eur(A[1])+' en '+B[0]+' van '+eur(B[1])+'. Hoeveel betaal je samen?',say:'Je koopt '+A[0]+' van '+sayEur(A[1])+' en '+B[0]+' van '+sayEur(B[1])+'. Hoeveel betaal je samen?',pre:'€',ans:s,dec:2,ex:'3,75',
     tip:'Komma onder komma: '+nf(A[1],2)+' + '+nf(B[1],2)+'. Tel eerst de centen op en dan de euro\'s.'})},
 helft:()=>{const t=pick([34,52,76,18,94,46,68,28,86]);return mcN({key:'h'+t,text:'Wat is de helft van '+nf(t/10)+'?',ans:t/20,cand:[t/200,t/2,r2(t/20+.5),Math.floor(t/20)+((t/2)%10)/100],tip:nf(t/10)+' is '+t+' tienden. De helft is '+t/2+' tienden. Dat is '+nf(t/20)+'.'})}
};
const mk=plan=>()=>build(plan,t=>M[t]());
