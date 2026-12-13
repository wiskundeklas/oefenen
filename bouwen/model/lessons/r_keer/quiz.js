/* ---------- vragen: keer ---------- */
const M={
 m1a:()=>{const t=ri(1,4),e=ri(1,4),a=t*10+e,m=ri(2,9);if(e*m>9||t*m>9)return null;const P=mulPlan(a,m);return numQ({key:'ma'+a+'x'+m,text:'Reken uit onder elkaar.',say:m+' keer '+a+'. Reken uit onder elkaar.',fig:cijfQ(P),ans:a*m,ex:'69',tip:planTip(P)})},
 m1b:()=>{const t=ri(1,9),e=ri(2,9),a=t*10+e,m=ri(2,9);if(e*m<10)return null;const P=mulPlan(a,m);return numQ({key:'mb'+a+'x'+m,text:'Reken uit onder elkaar. Denk aan onthouden!',say:m+' keer '+a+'. Reken uit onder elkaar.',fig:cijfQ(P),ans:a*m,ex:'138',tip:planTip(P)})},
 m1w:()=>{const e=ri(2,9),m=ri(2,9),t=e*m;if(t<10)return null;const a=ri(1,8)*10+e;return mcT({key:'mw'+a+'x'+m,text:'Je rekent '+m+' × '+a+' onder elkaar. Je begint met '+m+' × '+e+' = '+t+'. Wat doe je?',ans:'Schrijf '+t%10+'. Onthoud '+Math.floor(t/10)+'.',wr:['Schrijf '+Math.floor(t/10)+'. Onthoud '+t%10+'.','Schrijf '+t+'. Je onthoudt niets.','Schrijf '+t%10+'. Je onthoudt niets.'],tip:'Bij de eenheden schrijf je alleen de '+t%10+'. De '+Math.floor(t/10)+' onthoud je. Die zet je boven de tientallen.'})},
 m1ctx:()=>{const C=pick([()=>{const a=ri(12,49),m=ri(3,6);return ['Een kaartje voor het pretpark kost € '+a+'. Je koopt '+m+' kaartjes. Hoeveel betaal je?',a,m,'€']},
     ()=>{const a=ri(21,32),m=ri(3,8);return ['In een klas zitten '+a+' leerlingen. Er zijn '+m+' klassen. Hoeveel leerlingen zijn dat samen?',a,m,'leerlingen']},
     ()=>{const a=ri(15,48),m=ri(4,9);return ['Een rol heeft '+a+' snoepjes. Je hebt '+m+' rollen. Hoeveel snoepjes zijn dat?',a,m,'snoepjes']}])();
   const a=C[1],m=C[2],u=C[3];if(a%10===0)return null;const P=mulPlan(a,m),tip='Reken '+m+' × '+a+' onder elkaar. '+planTip(P);
   return u==='€'?numQ({key:'mc'+a+'x'+m+'e',text:C[0],pre:'€',ans:a*m,ex:'96',tip}):numQ({key:'mc'+a+'x'+m+u.slice(0,2),text:C[0],unit:u,ans:a*m,ex:'96',tip})},
 m2:()=>{const a=ri(1,6)*10+ri(1,9),b=ri(1,3)*10+ri(2,9),P=mul2Plan(a,b);return numQ({key:'m2'+a+'x'+b,text:'Reken uit onder elkaar.',say:a+' keer '+b+'. Reken uit onder elkaar.',fig:cijfQ(P),ans:a*b,ex:'322',tip:mul2Tip(P)})},
 m2s1:()=>{const a=ri(1,6)*10+ri(1,9),bT=ri(1,3),bE=ri(2,9),b=bT*10+bE;if(bE===bT)return null;return mcT({key:'s1'+a+'x'+b,text:'Je rekent '+a+' × '+b+' onder elkaar. Wat reken je bij stap 1?',ans:bE+' × '+a+' = '+a*bE,wr:[bT+' × '+a+' = '+a*bT,bE+' × '+bT+' = '+bE*bT,a+' + '+b+' = '+(a+b)],tip:'Bij stap 1 reken je keer de eenheden van '+b+'. Dat is de '+bE+': '+bE+' × '+a+' = '+a*bE+'.'})},
 m2s2:()=>{const a=ri(1,6)*10+ri(1,9),bT=ri(2,3),bE=ri(2,9),b=bT*10+bE;return mcT({key:'s2'+a+'x'+b,text:'Je rekent '+a+' × '+b+' onder elkaar. Bij stap 2 reken je keer de '+bT+'0. Wat schrijf je eerst bij de eenheden?',ans:'Een 0',wr:['Een '+bT,'Een 1','Niets'],tip:'Je doet keer '+bT+'0, niet keer '+bT+'. Daarom zet je eerst een 0 bij de eenheden. Dan reken je '+bT+' × '+a+'.'})},
 m2why:()=>{const bT=ri(1,3);return mcT({key:'wy'+bT,text:'Bij stap 2 zet je eerst een 0 bij de eenheden. Waarom?',ans:'Omdat je keer '+bT+'0 doet, niet keer '+bT+'.',wr:['Omdat het mooi staat.','Omdat het antwoord dan kleiner wordt.','Omdat je gaat delen.'],tip:'De '+bT+' staat bij de tientallen. Het is dus '+bT+'0. Keer '+bT+'0 is keer '+bT+' en dan nog keer 10. Daarom komt er een 0.'})},
 m2part:()=>{const a=ri(1,6)*10+ri(1,9),b=ri(1,3)*10+ri(2,9),P=mul2Plan(a,b);
   const fig=cijf({cols:P.C,rows:[{d:P.A},{d:P.B,op:'×'},{d:P.P1},{d:P.P2,op:'+'},{d:Array(P.w).fill(''),cls:'rs'}],lines:[1,3],aria:'Keersom onder elkaar'});
   return numQ({key:'pt'+a+'x'+b,text:'Stap 1 en stap 2 zijn klaar. Nu stap 3: tel op. Wat is het antwoord?',say:'Stap 1 geeft '+P.p1+'. Stap 2 geeft '+P.p2+'. Tel op.',fig,ans:a*b,ex:'322',tip:'Tel op: '+P.p1+' + '+P.p2+' = '+a*b+'. Dus '+a+' × '+b+' = '+a*b+'.'})},
 m2ctx:()=>{const C=pick([()=>{const a=ri(12,36),b=ri(12,28);return ['Op een plank staan '+a+' boeken. Er zijn '+b+' planken. Hoeveel boeken zijn dat?',a,b,'boeken']},
     ()=>{const a=ri(21,32),b=ri(12,19);return ['Een bus heeft '+a+' stoelen. Er rijden '+b+' bussen. Hoeveel stoelen zijn dat samen?',a,b,'stoelen']},
     ()=>{const a=ri(12,25),b=ri(13,24);return ['Een kaartje kost € '+a+'. Een groep koopt '+b+' kaartjes. Hoeveel betaalt de groep?',a,b,'€']}])();
   const a=C[1],b=C[2],u=C[3];if(a%10===0||b%10<2)return null;const P=mul2Plan(a,b),tip='Zet '+a+' en '+b+' onder elkaar. '+mul2Tip(P);
   return u==='€'?numQ({key:'cx'+a+'x'+b+'e',text:C[0],pre:'€',ans:a*b,ex:'300',tip}):numQ({key:'cx'+a+'x'+b+u.slice(0,2),text:C[0],unit:u,ans:a*b,ex:'300',tip})}
};
const mk=plan=>()=>build(plan,t=>M[t]());
