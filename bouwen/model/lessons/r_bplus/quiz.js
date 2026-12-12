/* ---------- vragen: breuken optellen ---------- */
const g2=()=>{const b=ri(3,10),a1=ri(1,b-2),a2=ri(1,b-1-a1);return [a1,b,a2]};
const M={
 g_som:()=>{const [a1,b,a2]=g2();return fsQ('gs'+a1+a2+b,a1,b,a2,b,'+')},
 g_bar:()=>{const [a1,b,a2]=g2();return fsQ('gb'+a1+a2+b,a1,b,a2,b,'+',{pre:'Hoeveel is het samen?',preSay:'Hoeveel is het samen? ',fig:frow(frH(a1,b),barS(b,fill(a1,FC.o)))+frow(frH(a2,b),barS(b,fill(a2,FC.b)))})},
 g_mc:()=>{const [a1,b,a2]=g2(),s=a1+a2;if(a1*a2===s)return null;return mcT({key:'gm'+a1+a2+b,two:true,text:'Wat is goed?<div class="bigv frs">'+sumH(a1,b,a2,b,'+')+' = ?</div>',say:sumSay(a1,b,a2,b,'+'),ans:frH(s,b),wr:[frH(s,2*b),frH(a1*a2,b),frH(s,b*b)],tip:'De noemers zijn gelijk. Tel alleen de tellers op: '+a1+' + '+a2+' = '+s+'. De noemer blijft '+b+'.'})},
 g_noem:()=>{const [a1,b,a2]=g2();return mcT({key:'gn'+a1+a2+b,text:'Je rekent '+sumH(a1,b,a2,b,'+')+'. Wat doe je met de noemer?',say:'Je rekent '+sumSay(a1,b,a2,b,'+')+'. Wat doe je met de noemer?',ans:'De noemer blijft '+b+'.',wr:['Je telt de noemers op: '+2*b+'.','Je doet de noemers keer: '+b*b+'.'],tip:'De noemer zegt in hoeveel stukjes het geheel is verdeeld. Dat blijft '+b+'. Je telt alleen de tellers op.'})},
 g_simp:()=>{const b=pick([4,6,8,9,10,12]),a1=ri(1,b-2),a2=ri(1,b-1-a1);if(ggd(a1+a2,b)===1)return null;return fsQ('gv'+a1+a2+b,a1,b,a2,b,'+',{pre:'Tel op en vereenvoudig.',preSay:'Tel op en vereenvoudig. ',simp:true})},
 g_ctx:()=>{const [a1,b,a2]=g2();return fsQ('gc'+a1+a2+b,a1,b,a2,b,'+',{text:'Je eet '+frH(a1,b)+' van een pizza. Je vriend eet '+frH(a2,b)+' van dezelfde pizza. Hoeveel pizza eten jullie samen?',say:'Je eet '+frSay(a1,b)+' van een pizza. Je vriend eet '+frSay(a2,b)+'. Hoeveel pizza eten jullie samen?'})},
 o_N:()=>{const p=pick(BPAIRS),sw=pick([0,1]),b1=p[sw],b2=p[1-sw],a1=ri(1,b1-1),a2=ri(1,b2-1),G=gelijk(b1,b2);if(ggd(a1,b1)>1||ggd(a2,b2)>1)return null;return numQ({key:'oN'+a1+b1+a2+b2,text:'Je rekent '+sumH(a1,b1,a2,b2,'+')+'. Wat wordt de nieuwe noemer?',say:'Je rekent '+sumSay(a1,b1,a2,b2,'+')+'. Wat wordt de nieuwe noemer?',ans:G.N,ex:'12',tip:gelijkTxt(b1,b2)})},
 o_conv:()=>{const p=pick(BPAIRS),N=gelijk(p[0],p[1]).N,b=pick(p.filter(x=>x!==N)),a=ri(1,b-1),k=N/b;
   return frQ({key:'oc'+a+b+N,text:'Schrijf '+frH(a,b)+' met de noemer '+N+'.',say:'Schrijf '+frSay(a,b)+' met de noemer '+N+'.',ans:{w:0,n:a*k,d:N},exact:true,tip:'De noemer gaat van '+b+' naar '+N+': dat is × '+k+'. Doe de teller ook × '+k+': '+a+' × '+k+' = '+a*k+'. Dus '+frH(a,b)+' = '+frH(a*k,N)+'.'})},
 o_som:()=>{const p=pick(BPAIRS),sw=pick([0,1]),b1=p[sw],b2=p[1-sw],a1=ri(1,b1-1),a2=ri(1,b2-1);if(ggd(a1,b1)>1||ggd(a2,b2)>1)return null;return fsQ('os'+a1+b1+a2+b2,a1,b1,a2,b2,'+')},
 o_kies:()=>{const p=pick(BPAIRS),b1=p[0],b2=p[1],a1=ri(1,b1-1),a2=ri(1,b2-1),N=gelijk(b1,b2).N;if(ggd(a1,b1)>1||ggd(a2,b2)>1)return null;
   return mcN({key:'ok'+a1+b1+a2+b2,text:'Welke noemer kies je bij '+sumH(a1,b1,a2,b2,'+')+'?',say:'Welke noemer kies je bij '+sumSay(a1,b1,a2,b2,'+')+'?',ans:N,cand:[b1+b2,b1*b2,Math.min(b1,b2),N*2].filter(v=>v!==N),min:2,tip:gelijkTxt(b1,b2)})},
 o_mul:()=>{const p=pick(BPAIRS),N=gelijk(p[0],p[1]).N,b=Math.min(p[0],p[1]);if(b===N)return null;const a=ri(1,b-1),k=N/b;
   return numQ({key:'om'+a+b+N,text:'Welk getal moet op de plek van het vraagteken?<div class="bigv frs">'+frH(a,b)+' = '+frH('?',N)+'</div>',say:frSay(a,b)+' is hoeveel '+(FRN[N]?FRN[N][0]:'gedeeld door '+N)+'?',ans:a*k,ex:'4',tip:'De noemer gaat van '+b+' naar '+N+': × '+k+'. De teller ook × '+k+': '+a+' × '+k+' = '+a*k+'.'})},
 o_ctx:()=>{const C=pick([
     [1,2,1,4,(x,y)=>'Je loopt '+x+' km. Daarna loop je nog '+y+' km. Hoeveel km loop je samen?'],
     [1,3,1,6,(x,y)=>'Je drinkt '+x+' liter water. Later drink je nog '+y+' liter. Hoeveel liter drink je samen?'],
     [1,4,3,8,(x,y)=>'Je leest '+x+' uur. Daarna lees je nog '+y+' uur. Hoeveel uur lees je samen?'],
     [2,5,3,10,(x,y)=>'Jij verft '+x+' van een muur. Je vriend verft '+y+' van de muur. Welk deel is samen geverfd?']]);
   return fsQ('ox'+C[0]+C[1]+C[2]+C[3],C[0],C[1],C[2],C[3],'+',{text:C[4](frH(C[0],C[1]),frH(C[2],C[3])),say:C[4](frSay(C[0],C[1]),frSay(C[2],C[3]))})},
 h_som:()=>{const b=ri(3,9),a1=ri(1,b-2),a2=ri(1,b-1-a1),w1=ri(1,4),w2=ri(1,3);if(ggd(a1,b)>1||ggd(a2,b)>1)return null;return fmQ('hs'+w1+a1+w2+a2+b,w1,a1,b,w2,a2,b,'+')},
 h_over:()=>{const b=ri(3,8),a1=ri(2,b-1),a2=ri(Math.max(1,b-a1),b-1);if(a1+a2<=b)return null;return fsQ('ho'+a1+a2+b,a1,b,a2,b,'+',{pre:'Je antwoord is meer dan 1 hele.',preSay:'Je antwoord is meer dan 1 hele. ',mixed:true})},
 h_carry:()=>{const b=ri(3,8),a1=ri(2,b-1),a2=ri(Math.max(1,b-a1+1),b-1),w1=ri(1,3),w2=ri(1,3);if(a1+a2<=b||ggd(a1,b)>1||ggd(a2,b)>1)return null;return fmQ('hc'+w1+a1+w2+a2+b,w1,a1,b,w2,a2,b,'+')},
 h_simp:()=>{const p=pick([[3,6],[2,6],[4,8],[2,4],[6,12],[3,12],[4,12],[5,10],[2,10]]),b1=p[0],b2=p[1],a1=ri(1,b1-1),a2=ri(1,b2-1),P=frPlan(a1,b1,a2,b2,'+');if(P.g===1||P.ans.w||ggd(a1,b1)>1||ggd(a2,b2)>1)return null;
   return fsQ('hv'+a1+b1+a2+b2,a1,b1,a2,b2,'+',{pre:'Tel op en vereenvoudig.',preSay:'Tel op en vereenvoudig. ',simp:true})},
 h_ctx:()=>{const C=pick([
     [1,1,2,0,3,4,(x,y)=>'Je hebt '+x+' liter sap. Je koopt er '+y+' liter bij. Hoeveel liter sap heb je nu?'],
     [2,1,4,1,1,4,(x,y)=>'Je fietst '+x+' uur. Daarna loop je '+y+' uur. Hoeveel uur ben je samen onderweg?'],
     [1,1,3,1,1,3,(x,y)=>'Jij koopt '+x+' kilo appels. Je vriend koopt '+y+' kilo. Hoeveel kilo kopen jullie samen?']]);
   return fmQ('hx'+C.slice(0,6).join(''),C[0],C[1],C[2],C[3],C[4],C[5],'+',{text:C[6](mixH(C[0],C[1],C[2]),mixH(C[3],C[4],C[5])),say:C[6](mixSay(C[0],C[1],C[2]),mixSay(C[3],C[4],C[5]))})}
};
const mk=plan=>()=>build(plan,t=>M[t]());
