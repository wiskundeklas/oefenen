/* ---------- vragen: delen ---------- */
const noZ=n=>!/0/.test(String(n));
const TELW={2:'Twee',3:'Drie',4:'Vier',5:'Vijf',6:'Zes',7:'Zeven',8:'Acht',9:'Negen'};
const dtip=(p,d)=>'Welke som uit de tafel van '+d+' geeft '+p+'? '+p/d+' × '+d+' = '+p+'. Dus '+p+' : '+d+' = '+p/d+'.';
const sdQ=(key,P,ex)=>numQ({key,text:'Maak een staartdeling.<div class="bigv">'+P.a+' : '+P.d+' = ?</div>',say:P.a+' gedeeld door '+P.d+'. Maak een staartdeling.',fig:divQ(P),ans:P.q,ex,tip:divTip(P)});
const M={
 kaal:()=>{const d=ri(2,9),q=ri(2,10),p=q*d;return numQ({key:'k'+p+':'+d,text:'<div class="bigv">'+p+' : '+d+' = ?</div>',say:p+' gedeeld door '+d,ans:q,ex:'6',tip:dtip(p,d)})},
 past:()=>{const d=ri(3,9),q=ri(3,9),p=q*d;return numQ({key:'pa'+p+':'+d,text:'Hoe vaak past '+d+' in '+p+'?',unit:'keer',ans:q,ex:'5',tip:'Tel in sprongen van '+d+': '+Array.from({length:q},(_,i)=>(i+1)*d).join(', ')+'. Dat zijn '+q+' sprongen. Dus '+q+' keer.'})},
 fam:()=>{const a=ri(3,9),b=ri(3,9);if(a===b)return null;const p=a*b;return mcT({key:'fa'+a+'x'+b,text:'Welke deelsom hoort bij '+a+' × '+b+' = '+p+'?',ans:p+' : '+b+' = '+a,wr:[a+' : '+b+' = '+p,b+' : '+a+' = '+p,p+' : '+b+' = '+(a+1)],tip:'Bij '+a+' × '+b+' = '+p+' horen '+p+' : '+b+' = '+a+' en '+p+' : '+a+' = '+b+'.'})},
 mis:()=>{const d=ri(3,9),q=ri(3,9),p=q*d;return numQ({key:'mi'+p+':'+d,text:'Welk getal moet op de plek van het vraagteken?<div class="bigv">'+p+' : ? = '+q+'</div>',say:p+' gedeeld door wat is '+q+'?',ans:d,ex:'4',tip:'Welk getal keer '+q+' is '+p+'? '+d+' × '+q+' = '+p+'. Dus '+p+' : '+d+' = '+q+'.'})},
 vctx:()=>{const d=ri(3,6),q=ri(3,8),p=q*d,C=pick([['Je verdeelt '+p+' snoepjes eerlijk over '+d+' kinderen. Hoeveel snoepjes krijgt ieder kind?','snoepjes'],['Je verdeelt '+p+' knikkers eerlijk over '+d+' zakjes. Hoeveel knikkers gaan er in elk zakje?','knikkers']]);
   return numQ({key:'vc'+p+':'+d+C[1],text:C[0],unit:C[1],ans:q,ex:'5',tip:'Eerlijk verdelen is delen: '+p+' : '+d+' = '+q+'. Want '+d+' × '+q+' = '+p+'.'})},
 vctx2:()=>{const d=ri(3,6),q=ri(3,8),p=q*d;return numQ({key:'v2'+p+':'+d,text:'In de klas zitten '+p+' leerlingen. Ze maken groepjes van '+d+'. Hoeveel groepjes zijn er?',unit:'groepjes',ans:q,ex:'6',tip:'Hoe vaak past '+d+' in '+p+'? '+q+' × '+d+' = '+p+'. Dus '+q+' groepjes.'})},
 splt:()=>{const d=ri(2,4),t1=ri(1,Math.floor(9/d)),e1=ri(1,Math.floor(9/d)),T=10*d*t1,E=d*e1,a=T+E;return numQ({key:'st'+a+':'+d,text:'Je rekent '+a+' : '+d+'. Je splitst '+a+' in '+T+' en '+E+'.<br>Hoeveel is '+T+' : '+d+'?',say:'Hoeveel is '+T+' gedeeld door '+d+'?',ans:T/d,ex:'20',tip:'Denk aan '+T/10+' : '+d+' = '+T/10/d+'. Met een 0 erachter: '+T/d+'.'})},
 spl:()=>{const d=ri(2,4),t1=ri(1,Math.floor(9/d)),e1=ri(1,Math.floor(9/d)),T=10*d*t1,E=d*e1,a=T+E;return numQ({key:'sp'+a+':'+d,text:'Splits en reken uit.<div class="bigv">'+a+' : '+d+' = ?</div>',say:a+' gedeeld door '+d+'. Splits en reken uit.',ans:a/d,ex:'21',tip:'Splits '+a+' in '+T+' en '+E+'. '+T+' : '+d+' = '+T/d+'. '+E+' : '+d+' = '+E/d+'. Samen '+T/d+' + '+E/d+' = '+a/d+'.'})},
 spl3:()=>{const d=ri(2,3),m=Math.floor(9/d),h=ri(1,m),t=ri(1,m),e=ri(1,m),a=d*(100*h+10*t+e);return numQ({key:'s3'+a+':'+d,text:'Splits en reken uit.<div class="bigv">'+a+' : '+d+' = ?</div>',say:a+' gedeeld door '+d+'. Splits en reken uit.',ans:a/d,ex:'213',tip:'Splits '+a+' in '+100*h*d+', '+10*t*d+' en '+e*d+'. '+100*h*d+' : '+d+' = '+100*h+'. '+10*t*d+' : '+d+' = '+10*t+'. '+e*d+' : '+d+' = '+e+'. Samen '+(100*h+10*t+e)+'.'})},
 splctx:()=>{const d=ri(2,4),t1=ri(1,Math.floor(9/d)),e1=ri(1,Math.floor(9/d)),a=10*d*t1+d*e1;return numQ({key:'sc'+a+':'+d,text:TELW[d]+' vrienden krijgen samen € '+a+'. Ze delen het geld eerlijk. Hoeveel euro krijgt ieder?',pre:'€',ans:a/d,ex:'21',tip:'Reken '+a+' : '+d+'. Splits '+a+' in '+10*d*t1+' en '+d*e1+'. '+10*d*t1+' : '+d+' = '+10*t1+'. '+d*e1+' : '+d+' = '+e1+'. Samen € '+a/d+'.'})},
 sd2:()=>{const d=ri(2,9),q=ri(12,49),a=q*d;if(a>99||!noZ(q)||+String(a)[0]<d)return null;return sdQ('d2'+a+':'+d,divPlan(a,d),'18')},
 sd3:()=>{const d=ri(2,9),q=ri(21,199),a=q*d;if(a<100||a>999||!noZ(q))return null;return sdQ('d3'+a+':'+d,divPlan(a,d),'147')},
 sd4:()=>{const d=ri(2,4),q=ri(1111,2999),a=q*d;if(a>9999||!noZ(q))return null;return sdQ('d4'+a+':'+d,divPlan(a,d),'1211')},
 sdpast:()=>{const d=ri(3,9),q=ri(12,99),a=q*d;if(a<100||a>999||!noZ(q))return null;const P=divPlan(a,d),b=P.B[0];
   return mcN({key:'dp'+a+':'+d,text:'Je maakt de staartdeling '+a+' : '+d+'. Bij de eerste stap kijk je naar '+b.cur+'. Hoe vaak past '+d+' in '+b.cur+'?',ans:b.qd,cand:[b.qd-1,b.qd+1,b.qd+2,b.qd+3],min:1,tip:b.qd+' × '+d+' = '+b.prod+'. '+(b.qd+1)+' × '+d+' = '+(b.qd+1)*d+' is te veel. Dus '+b.qd+' keer.'})},
 sdnaar:()=>{const d=ri(3,9),q=ri(12,49),a=q*d;if(a>99||!noZ(q)||+String(a)[0]<d)return null;const P=divPlan(a,d),b=P.B[0];if(b.rem===0)return null;const dig=P.A[1];
   return numQ({key:'dn'+a+':'+d,text:'Je maakt de staartdeling '+a+' : '+d+'. Na de eerste stap blijft er '+b.rem+' over. Je haalt de '+dig+' naar beneden. Welk getal staat er nu?',fig:divSvg(P,2,{nohl:true}),ans:b.rem*10+dig,ex:'32',tip:'Je schrijft de '+dig+' achter de '+b.rem+'. Dan staat er '+b.rem+''+dig+'. Daarmee reken je verder.'})},
 sdctx:()=>{const C=pick([()=>{const d=ri(3,6),q=ri(12,32);return ['Je verdeelt '+q*d+' kaartjes eerlijk over '+d+' klassen. Hoeveel kaartjes krijgt elke klas?',q*d,d,'kaartjes']},
     ()=>{const d=ri(2,5),q=ri(12,45);return ['Een touw is '+q*d+' meter lang. Je knipt het in '+d+' gelijke stukken. Hoe lang is elk stuk?',q*d,d,'meter']},
     ()=>{const d=ri(3,8),q=ri(12,24);return [TELW[d]+' vrienden betalen samen € '+q*d+' voor een uitje. Ze delen het eerlijk. Hoeveel betaalt ieder?',q*d,d,'€']}])();
   const a=C[1],d=C[2],u=C[3],q=a/d;if(!noZ(q))return null;const P=divPlan(a,d),tip='Reken '+a+' : '+d+' met een staartdeling. '+divTip(P);
   return u==='€'?numQ({key:'dc'+a+':'+d+'e',text:C[0],pre:'€',ans:q,ex:'24',tip}):numQ({key:'dc'+a+':'+d+u.slice(0,2),text:C[0],unit:u,ans:q,ex:'24',tip})}
};
const mk=plan=>()=>build(plan,t=>M[t]());
