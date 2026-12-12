/* ---------- vragen: kommagetallen keer ---------- */
const kkQ=(key,x,y,ex,o)=>{const P=kkPlan(x,y);return numQ(Object.assign({key,text:'<div class="bigv">'+x+' × '+y+' = ?</div>',say:x+' keer '+y,ans:kval(P.res),ex,tip:kkTip(P)},o||{}))};
const s1=()=>ri(1,9)+','+ri(1,9),s2=()=>ri(1,9)+','+ri(1,9)+ri(1,9);
const M={
 kk1:()=>{const x=s1(),n=ri(2,9);return kkQ('a'+x+n,x,String(n),'20,4')},
 kk2:()=>{const x=s2(),n=ri(2,9);return kkQ('b'+x+n,x,String(n),'9,4')},
 kkz:()=>{const x=s1(),n=ri(3,9),P=kkPlan(x,String(n));if(P.p%10===0)return null;
   return mcT({key:'z'+x+n,two:true,text:'Je rekent '+x+' × '+n+'. Zonder komma is dat '+P.a+' × '+n+' = '+P.p+'. Wat is het antwoord?',ans:P.res,wr:[kshift(String(P.p),-2),String(P.p),kshift(String(P.p),-3)],tip:kkTip(P)})},
 kkn:()=>{const x=pick([s1(),s2()]),y=pick([String(ri(2,9)),s1()]),P=kkPlan(x,y);return mcN({key:'n'+x+y,text:'Je rekent '+x+' × '+y+'. Hoeveel cijfers staan er samen achter de komma in '+x+' en '+y+'?',ans:P.n,cand:[0,1,2,3,4].filter(v=>v!==P.n),min:0,tip:cntT(x,P.nx)+'. '+cntT(y,P.ny)+'. Samen '+P.n+'.'})},
 kctx:()=>{const C=pick([['een schrift','schriften'],['een pak sap','pakken sap'],['een kaartje','kaartjes']]),p=ri(21,79)*5,n=ri(2,6);const x=nf(p/100,2),P=kkPlan(x,String(n));
   return numQ({key:'c'+x+n,text:C[0][0].toUpperCase()+C[0].slice(1)+' kost € '+x+'. Je koopt '+n+' '+C[1]+'. Hoeveel betaal je?',pre:'€',ans:kval(P.res),dec:2,ex:'5,00',tip:'Reken '+x+' × '+n+'. '+kkTip(P)})},
 kk3:()=>{const x=s1(),y=s1();if(x===y)return null;return kkQ('d'+x+y,x,y,'3,6')},
 kk0:()=>{const a=ri(1,9),b=ri(1,9),x='0,'+a,y=pick(['0,'+b,String(b)]);if(y===String(b)&&b<2)return null;return kkQ('e'+x+y,x,y,'0,12')},
 kkcnt:()=>{const x=s1(),y=pick([s1(),s2()]),P=kkPlan(x,y);return mcN({key:'f'+x+y,text:'Je rekent '+x+' × '+y+'. Hoeveel cijfers staan er samen achter de komma in '+x+' en '+y+'?',ans:P.n,cand:[0,1,2,3,4].filter(v=>v!==P.n),min:0,tip:cntT(x,P.nx)+'. '+cntT(y,P.ny)+'. Samen '+P.n+'.'})},
 kkmc:()=>{const x=s1(),y=s1(),P=kkPlan(x,y);if(P.p<100)return null;return mcT({key:'g'+x+y,two:true,text:'Zonder komma: '+P.a+' × '+P.b+' = '+P.p+'. Hoeveel is '+x+' × '+y+'?',ans:P.res,wr:[kshift(String(P.p),-1),kshift(String(P.p),-3),String(P.p)],tip:kkTip(P)})},
 ksch:()=>{const x=s1(),y=s1(),e=est(x)*est(y);if(e<2)return null;return mcT({key:'h'+x+y,two:true,text:'Schat eerst. '+x+' × '+y+' is ongeveer …',ans:nf(e),wr:[nf(e/10),nf(e*10),nf(e*100)],tip:'Rond af: '+x+' is ongeveer '+est(x)+'. '+y+' is ongeveer '+est(y)+'. '+est(x)+' × '+est(y)+' = '+e+'.'})},
 kwaar:()=>{const x=s1(),y=s1(),P=kkPlan(x,y),e=est(x)*est(y);if(P.p<100||e<2)return null;return mcT({key:'w'+x+y,two:true,text:'Zonder komma: '+P.a+' × '+P.b+' = '+P.p+'. Schat eerst. Hoeveel is '+x+' × '+y+'?',ans:P.res,wr:[kshift(String(P.p),-1),kshift(String(P.p),-3),kshift(String(P.p),-4)],tip:'Schatting: '+est(x)+' × '+est(y)+' = '+e+'. Het antwoord moet daar dichtbij zijn: '+P.res+'. '+kkTip(P)})},
 kctx2:()=>{const C=pick([['kaas',ri(8,16)],['appels',ri(2,4)],['tomaten',ri(3,5)]]),kg=pick(['1,5','2,5','0,5','1,2']),pr=nf(C[1]+pick([0,0.25,0.5,0.75]),2),P=kkPlan(kg,pr);
   return numQ({key:'k'+C[0]+kg+pr,text:'Je koopt '+kg+' kilo '+C[0]+'. Een kilo kost € '+pr+'. Hoeveel betaal je?',pre:'€',ans:kval(P.res),dec:2,ex:'18,60',tip:'Reken '+kg+' × '+pr+'. '+kkTip(P)})},
 kplank:()=>{const x=pick(['2,5','1,25','0,75','3,5','1,8']),n=ri(2,6),P=kkPlan(x,String(n));return numQ({key:'p'+x+n,text:'Een plank is '+x+' meter lang. Je legt '+n+' planken achter elkaar. Hoe lang is dat samen?',unit:'meter',ans:kval(P.res),ex:'7,5',tip:'Reken '+n+' × '+x+'. '+kkTip(P)})},
 ktuin:()=>{const x=pick(['4,5','3,5','6,5','2,5']),y=pick(['3,2','2,4','4,2','1,6']),P=kkPlan(x,y);return numQ({key:'t'+x+y,text:'Een tuin is '+x+' meter lang en '+y+' meter breed. Hoe groot is de tuin?<br><small>Oppervlakte = lengte × breedte</small>',unit:'m²',ans:kval(P.res),ex:'14,4',tip:'Reken '+x+' × '+y+'. '+kkTip(P)})}
};
const mk=plan=>()=>build(plan,t=>M[t]());
