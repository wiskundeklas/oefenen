/* ---------- vragen: breuken plus ---------- */
const g2=()=>{const b=ri(3,10),a1=ri(1,b-2),a2=ri(1,b-1-a1);return [a1,b,a2]};
const M=Object.assign(bqs('+'),{
 g_som:()=>{const [a1,b,a2]=g2();return fsQ('gs'+a1+a2+b,a1,b,a2,b,'+')},
 g_bar:()=>{const [a1,b,a2]=g2();return fsQ('gb'+a1+a2+b,a1,b,a2,b,'+',{pre:'Hoeveel is het samen?',preSay:'Hoeveel is het samen? ',fig:frow(frH(a1,b),barS(b,fill(a1,FC.o)))+frow(frH(a2,b),barS(b,fill(a2,FC.b)))})},
 g_mc:()=>{const [a1,b,a2]=g2(),s=a1+a2;if(a1*a2===s)return null;return mcT({key:'gm'+a1+a2+b,two:true,text:'Wat is goed?<div class="bigv frs">'+sumH(a1,b,a2,b,'+')+' = ?</div>',say:sumSay(a1,b,a2,b,'+'),ans:frH(s,b),wr:[frH(s,2*b),frH(a1*a2,b),frH(s,b*b)],tip:'De noemers zijn gelijk. Doe alleen plus met de tellers: '+a1+' + '+a2+' = '+s+'. De noemer blijft '+b+'.'})},
 g_noem:()=>{const [a1,b,a2]=g2();return mcT({key:'gn'+a1+a2+b,text:'Je rekent '+sumH(a1,b,a2,b,'+')+'. Wat doe je met de noemer?',say:'Je rekent '+sumSay(a1,b,a2,b,'+')+'. Wat doe je met de noemer?',ans:'De noemer blijft '+b+'.',wr:['Je doet plus met de noemers: '+2*b+'.','Je doet keer met de noemers: '+b*b+'.'],tip:'De noemer zegt in hoeveel stukjes het geheel is verdeeld. Dat blijft '+b+'. Je doet alleen plus met de tellers.'})},
 g_ctx:()=>{const [a1,b,a2]=g2();return fsQ('gc'+a1+a2+b,a1,b,a2,b,'+',{text:'Je eet '+frH(a1,b)+' van een pizza. Je vriend eet '+frH(a2,b)+' van dezelfde pizza. Hoeveel pizza eten jullie samen?',say:'Je eet '+frSay(a1,b)+' van een pizza. Je vriend eet '+frSay(a2,b)+'. Hoeveel pizza eten jullie samen?'})},
 p_ctx:()=>{const C=pick([
     [1,2,1,4,(x,y)=>'Je loopt '+x+' km. Daarna loop je nog '+y+' km. Hoeveel km loop je samen?'],
     [1,3,1,6,(x,y)=>'Je drinkt '+x+' liter water. Later drink je nog '+y+' liter. Hoeveel liter drink je samen?'],
     [1,4,3,8,(x,y)=>'Je leest '+x+' uur. Daarna lees je nog '+y+' uur. Hoeveel uur lees je samen?'],
     [2,5,3,10,(x,y)=>'Jij verft '+x+' van een muur. Je vriend verft '+y+' van de muur. Welk deel is samen geverfd?']]);
   return fsQ('ox'+C[0]+C[1]+C[2]+C[3],C[0],C[1],C[2],C[3],'+',{text:C[4](frH(C[0],C[1]),frH(C[2],C[3])),say:C[4](frSay(C[0],C[1]),frSay(C[2],C[3]))})},
 k_ctx:()=>{const C=pick([
     [1,2,1,3,(x,y)=>'Je drinkt '+x+' liter melk. Je broer drinkt '+y+' liter. Hoeveel liter drinken jullie samen?'],
     [1,4,1,3,(x,y)=>'Je leest '+x+' uur. Daarna kijk je '+y+' uur tv. Hoeveel uur is dat samen?'],
     [2,5,1,3,(x,y)=>'Jij verft '+x+' van een hek. Je vriend verft '+y+' van het hek. Welk deel is samen geverfd?'],
     [1,5,1,2,(x,y)=>'Je loopt '+x+' km naar de bus. Daarna loop je nog '+y+' km. Hoeveel km loop je samen?']]);
   return fsQ('kx'+C.slice(0,4).join('.'),C[0],C[1],C[2],C[3],'+',{text:C[4](frH(C[0],C[1]),frH(C[2],C[3])),say:C[4](frSay(C[0],C[1]),frSay(C[2],C[3]))})},
 h_ctx:()=>{const C=pick([
     [1,1,4,2,2,4,(x,y)=>'Je hebt '+x+' liter sap. Je koopt er '+y+' liter bij. Hoeveel liter sap heb je nu?'],
     [2,1,4,1,1,2,(x,y)=>'Je fietst '+x+' uur. Daarna loop je '+y+' uur. Hoeveel uur ben je samen onderweg?'],
     [1,1,3,1,1,6,(x,y)=>'Jij koopt '+x+' kilo appels. Je vriend koopt '+y+' kilo. Hoeveel kilo kopen jullie samen?'],
     [3,1,2,2,1,3,(x,y)=>'Je werkt '+x+' uur op zaterdag en '+y+' uur op zondag. Hoeveel uur werk je samen?']]);
   return fmQ('hx'+C.slice(0,6).join('.'),C[0],C[1],C[2],C[3],C[4],C[5],'+',{text:C[6](mixH(C[0],C[1],C[2]),mixH(C[3],C[4],C[5])),say:C[6](mixSay(C[0],C[1],C[2]),mixSay(C[3],C[4],C[5]))})}
});
const mk=plan=>()=>build(plan,t=>M[t]());
