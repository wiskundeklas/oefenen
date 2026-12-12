/* ---------- vragen: kommagetallen delen ---------- */
const TELW={2:'Twee',3:'Drie',4:'Vier',5:'Vijf',6:'Zes'};
const dhQ=(key,P,ex,o)=>numQ(Object.assign({key,text:'<div class="bigv">'+P.x+' : '+P.d+' = ?</div>',say:P.x+' gedeeld door '+P.d,ans:kval(P.q),ex,tip:dhTip(P)},o||{}));
const dkQ=(key,P,ex,o)=>numQ(Object.assign({key,text:'<div class="bigv">'+P.x+' : '+P.y+' = ?</div>',say:P.x+' gedeeld door '+P.y,ans:kval(P.q),ex,tip:dkTip(P)},o||{}));
const M={
 dh1:()=>{const d=ri(2,9),q=ri(11,99),a=q*d;if(a%10===0||q%10===0)return null;return dhQ('a'+a+':'+d,dhPlan(nf(a/10),d),'2,5')},
 dh2:()=>{const d=ri(2,5),q=ri(101,399),a=q*d;if(a%10===0||q%10===0||a>999)return null;return dhQ('b'+a+':'+d,dhPlan(nf(a/100),d),'1,23')},
 dhmc:()=>{const d=ri(2,9),q=ri(11,99),a=q*d;if(a%10===0||q%10===0)return null;const P=dhPlan(nf(a/10),d);
   return mcT({key:'c'+a+':'+d,two:true,text:'Je rekent '+P.x+' : '+d+'. Zonder komma: '+a+' : '+d+' = '+q+'. Wat is het antwoord?',ans:P.q,wr:[String(q),kshift(String(q),-2),kshift(String(q),1)],tip:dhTip(P)})},
 dhgeld:()=>{const d=ri(2,6),q=ri(21,99)*5,a=q*d;if(a%100===0)return null;const x=nf(a/100,2),P=dhPlan(nf(a/100),d);if(!Number.isInteger(P.q0))return null;
   return numQ({key:'g'+a+':'+d,text:TELW[d]+' vrienden delen € '+x+' eerlijk. Hoeveel krijgt ieder?',pre:'€',ans:kval(P.q),dec:2,ex:'2,50',tip:'Reken '+nf(a/100)+' : '+d+'. '+dhTip(P)})},
 dk10:()=>{const b=ri(2,9),q=ri(2,30),y='0,'+b,x=nf(q*b/10);if(q%10===0)return null;return dkQ('d'+x+':'+y,dkPlan(x,y),'15')},
 dk10b:()=>{const b=ri(12,49),q=ri(2,12),y=nf(b/10),x=nf(q*b/10);if(b%10===0)return null;return dkQ('e'+x+':'+y,dkPlan(x,y),'6')},
 dk100:()=>{const c=pick([ri(2,9),ri(11,99)]),q=ri(2,40),y=nf(c/100),x=nf(q*c/100);if(c%10===0||q%10===0)return null;return dkQ('f'+x+':'+y,dkPlan(x,y),'30')},
 dkwhich:()=>{const c=pick([ri(2,9),ri(11,99),ri(2,9)*10+ri(1,9)]),ny=pick([1,2]),y=ny===1?'0,'+ri(2,9):nf(c/100),q=ri(3,20),x=nf(r6(q*kval(y)));const n=decN(y),f=Math.pow(10,n);if(n<1)return null;
   return mcT({key:'w'+x+':'+y,two:true,text:'Je rekent '+x+' : '+y+'. Met welk getal doe je allebei keer?',ans:'× '+f,wr:[1,2,3].filter(v=>v!==n).map(v=>'× '+Math.pow(10,v)),tip:y+' heeft '+n+' cijfer'+(n>1?'s':'')+' achter de komma. Dus allebei × '+f+'. Dan is '+y+' een heel getal: '+kshift(y,n)+'.'})},
 dkstep:()=>{const b=ri(2,9),q=ri(2,30),y='0,'+b,x=nf(q*b/10);if(q*b%10===0)return null;const P=dkPlan(x,y);
   return mcT({key:'s'+x+':'+y,two:true,text:'Je rekent '+x+' : '+y+'. Je doet allebei × 10. Welke som krijg je?',ans:P.X+' : '+P.Y,wr:[P.X+' : '+y,x+' : '+P.Y,kshift(x,2)+' : '+P.Y],tip:x+' × 10 = '+P.X+'. '+y+' × 10 = '+P.Y+'. Dus '+P.X+' : '+P.Y+'.'})},
 dkwhy:()=>mcT({key:'why',text:'Je rekent 4,5 : 0,3. Je maakt er 45 : 3 van. Waarom mag dat?',ans:'Allebei × 10: het antwoord blijft hetzelfde.',wr:['Het antwoord wordt 10 keer zo groot.','Dat mag alleen bij plus.','Het antwoord wordt 10 keer zo klein.'],tip:'Doe je bij allebei hetzelfde keer? Dan blijft het antwoord gelijk. 6 : 2 = 3 en 60 : 20 = 3.'}),
 flesjes:()=>{const s=pick(['0,25','0,5','0,2']),L=ri(1,5),P=dkPlan(String(L),s);return numQ({key:'fl'+s+L,text:'Je hebt '+L+' liter limonade. Je vult flesjes van '+s+' liter. Hoeveel flesjes kun je vullen?',unit:'flesjes',ans:kval(P.q),ex:'8',tip:'Reken '+L+' : '+s+'. '+dkTip(P)})},
 snoep:()=>{const p=pick([5,10,15,20,25,30,40,45]),n=ri(4,30),t=p*n;if(t>995)return null;const y=nf(p/100,2),x=nf(t/100,2),P=dkPlan(nf(t/100),nf(p/100));
   return numQ({key:'sn'+x+':'+y,text:'Je hebt € '+x+'. Een snoepje kost € '+y+'. Hoeveel snoepjes kun je kopen?',unit:'snoepjes',ans:n,ex:'30',tip:'Reken '+nf(t/100)+' : '+nf(p/100)+'. '+dkTip(P)})},
 touw:()=>{const s=pick(['0,5','0,25','1,5','0,75']),n=ri(3,20),x=nf(r6(n*kval(s))),P=dkPlan(x,s);return numQ({key:'tw'+x+':'+s,text:'Een touw is '+x+' meter lang. Je knipt stukken van '+s+' meter. Hoeveel stukken krijg je?',unit:'stukken',ans:n,ex:'15',tip:'Reken '+x+' : '+s+'. '+dkTip(P)})},
 schat:()=>{const a=ri(3,9),b=ri(2,4),x=nf(a*b+pick([-0.2,-0.1,0.1,0.2])),y=nf(b+pick([-0.1,0.1])),e=Math.round(kval(x))/Math.round(kval(y));if(!Number.isInteger(e))return null;
   return mcT({key:'sc'+x+':'+y,two:true,text:'Schat: '+x+' : '+y+' is ongeveer …',ans:nf(e),wr:[nf(e*10),nf(e/10),nf(e*100)],tip:'Rond af: '+x+' is ongeveer '+Math.round(kval(x))+'. '+y+' is ongeveer '+Math.round(kval(y))+'. '+Math.round(kval(x))+' : '+Math.round(kval(y))+' = '+e+'.'})}
};
const mk=plan=>()=>build(plan,t=>M[t]());
