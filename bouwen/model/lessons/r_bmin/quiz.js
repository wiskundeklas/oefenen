/* ---------- vragen: breuken min ---------- */
const g2=()=>{const b=ri(3,10),a1=ri(2,b-1),a2=ri(1,a1-1);return [a1,b,a2]};
const M=Object.assign(bqs('−'),{
 m_ver:()=>{const [a1,b,a2]=g2();return fsQ('mv'+a1+a2+b,a1,b,a2,b,'−')},
 m_bar:()=>{const [a1,b,a2]=g2();return fsQ('mb'+a1+a2+b,a1,b,a2,b,'−',{pre:'Er gaat '+frH(a2,b)+' af. Hoeveel blijft er over?',preSay:'Er gaat '+frSay(a2,b)+' af. Hoeveel blijft er over? ',fig:frow(frH(a1,b),barS(b,fill(a1,FC.o)))})},
 m_mc:()=>{const [a1,b,a2]=g2(),s=a1-a2;return mcT({key:'mm'+a1+a2+b,two:true,text:'Wat is goed?<div class="bigv frs">'+sumH(a1,b,a2,b,'−')+' = ?</div>',say:sumSay(a1,b,a2,b,'−'),ans:frH(s,b),wr:[frH(a1+a2,b),frH(s,2*b),String(s)],tip:'De noemers zijn gelijk. Doe alleen min met de tellers: '+a1+' − '+a2+' = '+s+'. De noemer blijft '+b+'.'})},
 m_noem:()=>{const [a1,b,a2]=g2();return mcT({key:'mn'+a1+a2+b,text:'Je rekent '+sumH(a1,b,a2,b,'−')+'. Wat doe je met de noemer?',say:'Je rekent '+sumSay(a1,b,a2,b,'−')+'. Wat doe je met de noemer?',ans:'De noemer blijft '+b+'.',wr:['Je doet min met de noemers: 0.','Je doet plus met de noemers: '+2*b+'.'],tip:'Het geheel blijft in '+b+' stukjes verdeeld. Je haalt alleen stukjes weg: doe min met de tellers.'})},
 m_ctx:()=>{const [a1,b,a2]=g2();return fsQ('mc'+a1+a2+b,a1,b,a2,b,'−',{text:'Er is nog '+frH(a1,b)+' van een taart. Jij eet '+frH(a2,b)+' van de taart. Hoeveel taart is er nog over?',say:'Er is nog '+frSay(a1,b)+' van een taart. Jij eet '+frSay(a2,b)+'. Hoeveel taart is er nog over?'})},
 h_wis:()=>{const b=ri(3,9),a1=ri(1,b-2),a2=ri(a1+1,b-1),w1=ri(2,5);if(ggd(a1,b)>1||ggd(a2,b)>1)return null;return fmQ('hw'+w1+a1+a2+b,w1,a1,b,0,a2,b,'−',{pre:'Denk aan inwisselen!',preSay:'Denk aan inwisselen. '})},
 h_mix:()=>{const b=ri(3,8),a1=ri(1,b-2),a2=ri(a1+1,b-1),w1=ri(2,5),w2=ri(1,w1-1);if(ggd(a1,b)>1||ggd(a2,b)>1)return null;return fmQ('hm'+w1+a1+w2+a2+b,w1,a1,b,w2,a2,b,'−')},
 p_ctx:()=>{const C=pick([
     [3,4,1,2,(x,y)=>'Je hebt '+x+' liter limonade. Je drinkt '+y+' liter. Hoeveel liter heb je nog?'],
     [5,6,1,3,(x,y)=>'Een pad is '+x+' km lang. Je hebt al '+y+' km gelopen. Hoeveel km moet je nog?'],
     [7,8,1,4,(x,y)=>'Er is '+x+' van de pizza over. Jij eet '+y+' van de pizza. Hoeveel is er nog over?'],
     [9,10,2,5,(x,y)=>'Je hebt '+x+' van je boek gelezen. Je vriend heeft '+y+' gelezen. Hoeveel meer heb jij gelezen?']]);
   return fsQ('ox'+C[0]+C[1]+C[2]+C[3],C[0],C[1],C[2],C[3],'−',{text:C[4](frH(C[0],C[1]),frH(C[2],C[3])),say:C[4](frSay(C[0],C[1]),frSay(C[2],C[3]))})},
 k_ctx:()=>{const C=pick([
     [1,2,1,3,(x,y)=>'Je hebt '+x+' liter limonade. Je drinkt '+y+' liter. Hoeveel liter heb je nog?'],
     [3,4,1,3,(x,y)=>'Een pad is '+x+' km lang. Je hebt al '+y+' km gelopen. Hoeveel km moet je nog?'],
     [2,3,1,4,(x,y)=>'Er is '+x+' van de taart over. Jij eet '+y+' van de taart. Hoeveel is er nog over?'],
     [4,5,1,2,(x,y)=>'Je wilt vandaag '+x+' van je boek lezen. Je hebt al '+y+' gelezen. Welk deel moet je nog lezen?']]);
   return fsQ('kx'+C.slice(0,4).join('.'),C[0],C[1],C[2],C[3],'−',{text:C[4](frH(C[0],C[1]),frH(C[2],C[3])),say:C[4](frSay(C[0],C[1]),frSay(C[2],C[3]))})},
 h_ctx:()=>{const C=pick([
     [5,3,4,2,1,4,(x,y)=>'Je hebt '+x+' liter sap. Je drinkt '+y+' liter. Hoeveel liter sap heb je nog?'],
     [4,1,2,1,1,6,(x,y)=>'Een wandeling duurt '+x+' uur. Je hebt al '+y+' uur gelopen. Hoeveel uur moet je nog?'],
     [6,2,3,2,1,4,(x,y)=>'Je hebt '+x+' kilo meel. Je gebruikt '+y+' kilo. Hoeveel kilo heb je nog?']]);
   return fmQ('hx'+C.slice(0,6).join('.'),C[0],C[1],C[2],C[3],C[4],C[5],'−',{text:C[6](mixH(C[0],C[1],C[2]),mixH(C[3],C[4],C[5])),say:C[6](mixSay(C[0],C[1],C[2]),mixSay(C[3],C[4],C[5]))})}
});
const mk=plan=>()=>build(plan,t=>M[t]());
