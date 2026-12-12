/* ---------- vragen: plus ---------- */
const jfig=(J,lastQ)=>jumpSvg(J.L.map((v,j)=>j===J.L.length-1&&lastQ?'?':String(v)),J.A,{aria:'Sprongen op de getallenlijn'});
const jtip=(a,b,J)=>'Begin bij '+a+'. '+J.A.map((x,j)=>'Spring '+x+' naar '+J.L[j+1]).join('. ')+'. Dus '+a+' + '+b+' = '+(a+b)+'.';
const M={
 sp:()=>{const a=ri(5,9),b=ri(11-a,9),J=plusJumps(a,b);return numQ({key:'sp'+a+b,text:'Reken uit met de sprongen.<div class="bigv">'+a+' + '+b+' = ?</div>',say:a+' plus '+b+'. Reken uit met de sprongen.',fig:jfig(J,true),ans:a+b,ex:'13',tip:jtip(a,b,J)})},
 sp2:()=>{const t=ri(2,8),e=ri(5,9),a=t*10+e,b=ri(11-e,9),J=plusJumps(a,b);return numQ({key:'sq'+a+b,text:'Reken uit met de sprongen.<div class="bigv">'+a+' + '+b+' = ?</div>',say:a+' plus '+b,fig:jfig(J,true),ans:a+b,ex:'33',tip:jtip(a,b,J)})},
 kaal:()=>{const a=ri(4,9),b=ri(11-a,9);return numQ({key:'ka'+a+b,text:'<div class="bigv">'+a+' + '+b+' = ?</div>',say:a+' plus '+b,ans:a+b,ex:'13',tip:'Spring eerst naar 10: '+a+' + '+(10-a)+' = 10. Dan nog '+(b-10+a)+' erbij: 10 + '+(a+b-10)+' = '+(a+b)+'.'})},
 tien:()=>{const a=ri(12,58),b=pick([20,30,40]);return numQ({key:'ti'+a+b,text:'<div class="bigv">'+a+' + '+b+' = ?</div>',say:a+' plus '+b,ans:a+b,ex:'54',tip:'Spring met tientallen: '+Array(b/10).fill('+ 10').join(', ')+'. '+a+' → '+(a+b)+'. De eenheden blijven gelijk.'})},
 sp3:()=>{const a=ri(21,59),b=ri(1,3)*10+ri(2,8),J=tienJumps(a,b);if(a+b>99)return null;return numQ({key:'s3'+a+b,text:'Eerst de tientallen erbij, dan de eenheden.<div class="bigv">'+a+' + '+b+' = ?</div>',say:a+' plus '+b,fig:jfig(J,true),ans:a+b,ex:'73',tip:a+' + '+Math.floor(b/10)*10+' = '+(a+Math.floor(b/10)*10)+'. Dan + '+b%10+' = '+(a+b)+'.'})},
 ok:()=>{const a=ri(1,6)*10+ri(1,5),b=ri(1,3)*10+ri(1,4),P=addPlan(a,b);if(a%10+b%10>9||a+b>99)return null;return numQ({key:'ok'+a+b,text:'Reken uit onder elkaar.',say:a+' plus '+b+'. Reken uit onder elkaar.',fig:cijfQ(P),ans:a+b,ex:'68',tip:planTip(P)})},
 okc:()=>{const a=ri(1,6)*10+ri(4,9),b=ri(1,3)*10+ri(4,9),P=addPlan(a,b);if(a%10+b%10<10||a+b>99)return null;return numQ({key:'oc'+a+b,text:'Reken uit onder elkaar. Denk aan onthouden!',say:a+' plus '+b+'. Reken uit onder elkaar.',fig:cijfQ(P),ans:a+b,ex:'85',tip:planTip(P)})},
 okw:()=>{const t=ri(2,8),e=ri(1,8),a=t*10+e,b=ri(2,9);return {key:'ow'+a+b,type:'mc',two:true,text:'Je zet '+a+' + '+b+' onder elkaar. Onder welk cijfer zet je de '+b+'?',opts:[O('e','Onder de '+e+' (eenheden)'),O('t','Onder de '+t+' (tientallen)')],ans:'e',tip:'De '+b+' is een eenheid. Eenheden komen onder eenheden: helemaal rechts.',show:'Onder de '+e+' (eenheden)'}},
 okctx:()=>{const C=pick([()=>{const a=ri(24,29),b=ri(25,29);return ['In klas A zitten '+a+' leerlingen. In klas B zitten '+b+' leerlingen. Hoeveel leerlingen zijn het samen?',a,b,'leerlingen']},
     ()=>{const a=ri(35,48),b=ri(16,38);return ['Je hebt '+a+' stickers. Je krijgt er '+b+' bij. Hoeveel stickers heb je nu?',a,b,'stickers']},
     ()=>{const a=ri(26,47),b=ri(15,39);return ['Een bus rijdt '+a+' km. Daarna nog '+b+' km. Hoeveel km is dat samen?',a,b,'km']}])();if(C[1]+C[2]>99)return null;
   const P=addPlan(C[1],C[2]);return numQ({key:'cx'+C[0].slice(0,10)+C[1]+C[2],text:C[0],unit:C[3],ans:C[1]+C[2],ex:'55',tip:'Zet '+C[1]+' en '+C[2]+' onder elkaar. '+planTip(P)})},
 ho:()=>{const a=ri(121,589),b=ri(112,389),P=addPlan(a,b);if(a+b>999||(a%10+b%10<10&&Math.floor(a/10)%10+Math.floor(b/10)%10<10))return null;return numQ({key:'ho'+a+b,text:'Reken uit onder elkaar.',say:a+' plus '+b+'. Reken uit onder elkaar.',fig:cijfQ(P),ans:a+b,ex:'383',tip:planTip(P)})},
 ho2:()=>{const a=ri(213,789),b=ri(24,89),P=addPlan(a,b);if(a%10+b%10<10||a+b>999)return null;return numQ({key:'h2'+a+b,text:'Reken uit onder elkaar. Zet de getallen goed onder elkaar!',say:a+' plus '+b+'. Reken uit onder elkaar.',fig:cijfQ(P),ans:a+b,ex:'425',tip:planTip(P)})},
 hoctx:()=>{const C=pick([()=>{const a=ri(235,468),b=ri(128,349);return ['Op school zitten '+a+' jongens en '+b+' meisjes. Hoeveel leerlingen zijn dat samen?',a,b,'leerlingen']},
     ()=>{const a=ri(145,389),b=ri(156,399);return ['Op zaterdag komen '+a+' mensen naar de film. Op zondag komen er '+b+'. Hoeveel mensen zijn dat samen?',a,b,'mensen']},
     ()=>{const a=ri(125,456),b=ri(138,399);return ['Een fiets kost € '+a+'. Een helm en een slot kosten samen € '+(b%100+40)+'. Hoeveel betaal je samen?',a,b%100+40,'€']}])();if(C[1]+C[2]>999)return null;
   const P=addPlan(C[1],C[2]);return C[3]==='€'?numQ({key:'hx'+C[1]+C[2],text:C[0],pre:'€',ans:C[1]+C[2],ex:'250',tip:'Zet '+C[1]+' en '+C[2]+' onder elkaar. '+planTip(P)}):numQ({key:'hx'+C[0].slice(0,8)+C[1]+C[2],text:C[0],unit:C[3],ans:C[1]+C[2],ex:'500',tip:'Zet '+C[1]+' en '+C[2]+' onder elkaar. '+planTip(P)})}
};
const mk=plan=>()=>build(plan,t=>M[t]());
