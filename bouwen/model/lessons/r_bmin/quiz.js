/* ---------- vragen: breuken aftrekken ---------- */
const g2=()=>{const b=ri(3,10),a1=ri(2,b-1),a2=ri(1,a1-1);return [a1,b,a2]};
const M={
 m_ver:()=>{const [a1,b,a2]=g2();return fsQ('mv'+a1+a2+b,a1,b,a2,b,'−')},
 m_bar:()=>{const [a1,b,a2]=g2();return fsQ('mb'+a1+a2+b,a1,b,a2,b,'−',{pre:'Haal er '+frH(a2,b)+' af. Hoeveel blijft er over?',preSay:'Haal er '+frSay(a2,b)+' af. Hoeveel blijft er over? ',fig:frow(frH(a1,b),barS(b,fill(a1,FC.o)))})},
 m_mc:()=>{const [a1,b,a2]=g2(),s=a1-a2;return mcT({key:'mm'+a1+a2+b,two:true,text:'Wat is goed?<div class="bigv frs">'+sumH(a1,b,a2,b,'−')+' = ?</div>',say:sumSay(a1,b,a2,b,'−'),ans:frH(s,b),wr:[frH(a1+a2,b),frH(s,2*b),String(s)],tip:'De noemers zijn gelijk. Trek alleen de tellers af: '+a1+' − '+a2+' = '+s+'. De noemer blijft '+b+'.'})},
 m_noem:()=>{const [a1,b,a2]=g2();return mcT({key:'mn'+a1+a2+b,text:'Je rekent '+sumH(a1,b,a2,b,'−')+'. Wat doe je met de noemer?',say:'Je rekent '+sumSay(a1,b,a2,b,'−')+'. Wat doe je met de noemer?',ans:'De noemer blijft '+b+'.',wr:['Je haalt de noemers van elkaar af: 0.','Je telt de noemers op: '+2*b+'.'],tip:'Het geheel blijft in '+b+' stukjes verdeeld. Je haalt alleen stukjes weg: trek de tellers af.'})},
 m_simp:()=>{const b=pick([4,6,8,9,10,12]),a1=ri(2,b-1),a2=ri(1,a1-1);if(ggd(a1-a2,b)===1)return null;return fsQ('ms'+a1+a2+b,a1,b,a2,b,'−',{pre:'Trek af en vereenvoudig.',preSay:'Trek af en vereenvoudig. ',simp:true})},
 m_ctx:()=>{const [a1,b,a2]=g2();return fsQ('mc'+a1+a2+b,a1,b,a2,b,'−',{text:'Er is nog '+frH(a1,b)+' van een taart. Jij eet '+frH(a2,b)+' van de taart. Hoeveel taart is er nog over?',say:'Er is nog '+frSay(a1,b)+' van een taart. Jij eet '+frSay(a2,b)+'. Hoeveel taart is er nog over?'})},
 o_N:()=>{const p=pick(BPAIRS),sw=pick([0,1]),b1=p[sw],b2=p[1-sw],a1=ri(1,b1-1),a2=ri(1,b2-1),G=gelijk(b1,b2);if(ggd(a1,b1)>1||ggd(a2,b2)>1)return null;return numQ({key:'oN'+a1+b1+a2+b2,text:'Je rekent '+sumH(a1,b1,a2,b2,'−')+'. Wat wordt de nieuwe noemer?',say:'Je rekent '+sumSay(a1,b1,a2,b2,'−')+'. Wat wordt de nieuwe noemer?',ans:G.N,ex:'12',tip:gelijkTxt(b1,b2)})},
 o_conv:()=>{const p=pick(BPAIRS),N=gelijk(p[0],p[1]).N,b=pick(p.filter(x=>x!==N)),a=ri(1,b-1),k=N/b;
   return frQ({key:'oc'+a+b+N,text:'Schrijf '+frH(a,b)+' met de noemer '+N+'.',say:'Schrijf '+frSay(a,b)+' met de noemer '+N+'.',ans:{w:0,n:a*k,d:N},exact:true,tip:'De noemer gaat van '+b+' naar '+N+': dat is × '+k+'. Doe de teller ook × '+k+': '+a+' × '+k+' = '+a*k+'. Dus '+frH(a,b)+' = '+frH(a*k,N)+'.'})},
 o_ver:()=>{const p=pick(BPAIRS),sw=pick([0,1]),b1=p[sw],b2=p[1-sw],a1=ri(1,b1-1),a2=ri(1,b2-1);if(ggd(a1,b1)>1||ggd(a2,b2)>1||a1/b1<=a2/b2)return null;return fsQ('ov'+a1+b1+a2+b2,a1,b1,a2,b2,'−')},
 o_kies:()=>{const p=pick(BPAIRS),b1=p[0],b2=p[1],a1=ri(1,b1-1),a2=ri(1,b2-1),N=gelijk(b1,b2).N;if(ggd(a1,b1)>1||ggd(a2,b2)>1)return null;
   return mcN({key:'ok'+a1+b1+a2+b2,text:'Welke noemer kies je bij '+sumH(a1,b1,a2,b2,'−')+'?',say:'Welke noemer kies je bij '+sumSay(a1,b1,a2,b2,'−')+'?',ans:N,cand:[b1+b2,b1*b2,Math.min(b1,b2),N*2].filter(v=>v!==N),min:2,tip:gelijkTxt(b1,b2)})},
 o_ctx:()=>{const C=pick([
     [3,4,1,2,(x,y)=>'Je hebt '+x+' liter limonade. Je drinkt '+y+' liter. Hoeveel liter heb je nog?'],
     [5,6,1,3,(x,y)=>'Een pad is '+x+' km lang. Je hebt al '+y+' km gelopen. Hoeveel km moet je nog?'],
     [7,8,1,4,(x,y)=>'Er is '+x+' van de pizza over. Jij eet '+y+' van de pizza. Hoeveel is er nog over?'],
     [9,10,2,5,(x,y)=>'Je hebt '+x+' van je boek gelezen. Je vriend heeft '+y+' gelezen. Hoeveel meer heb jij gelezen?']]);
   return fsQ('ox'+C[0]+C[1]+C[2]+C[3],C[0],C[1],C[2],C[3],'−',{text:C[4](frH(C[0],C[1]),frH(C[2],C[3])),say:C[4](frSay(C[0],C[1]),frSay(C[2],C[3]))})},
 h_ver:()=>{const b=ri(3,9),a1=ri(2,b-1),a2=ri(1,a1-1),w1=ri(2,5),w2=ri(1,w1-1);if(ggd(a1,b)>1||ggd(a2,b)>1)return null;return fmQ('hv'+w1+a1+w2+a2+b,w1,a1,b,w2,a2,b,'−')},
 h_wis:()=>{const b=ri(3,9),a1=ri(1,b-2),a2=ri(a1+1,b-1),w1=ri(2,5);if(ggd(a1,b)>1||ggd(a2,b)>1)return null;return fmQ('hw'+w1+a1+a2+b,w1,a1,b,0,a2,b,'−',{pre:'Denk aan inwisselen!',preSay:'Denk aan inwisselen. '})},
 h_heel:()=>{const b=ri(2,8),a2=ri(1,b-1),w1=ri(1,4);return fmQ('hh'+w1+a2+b,w1,0,b,0,a2,b,'−')},
 h_mix:()=>{const b=ri(3,8),a1=ri(1,b-2),a2=ri(a1+1,b-1),w1=ri(2,5),w2=ri(1,w1-1);if(ggd(a1,b)>1||ggd(a2,b)>1)return null;return fmQ('hm'+w1+a1+w2+a2+b,w1,a1,b,w2,a2,b,'−')},
 h_wismc:()=>{const b=ri(3,9),a1=ri(1,b-2),a2=ri(a1+1,b-1),w1=ri(2,5);if(ggd(a1,b)>1||ggd(a2,b)>1)return null;return mcT({key:'hq'+w1+a1+a2+b,text:'Je rekent '+mixH(w1,a1,b)+' − '+frH(a2,b)+'. '+frH(a1,b)+' − '+frH(a2,b)+' kan niet. Wat doe je?',say:'Je rekent '+mixSay(w1,a1,b)+' min '+frSay(a2,b)+'. Wat doe je?',ans:'Wissel 1 hele in: '+mixH(w1,a1,b)+' = '+mixH(w1-1,a1+b,b)+'.',wr:['Reken '+frH(a2,b)+' − '+frH(a1,b)+'.','Haal 1 van de noemer af.','Tel de helen op.'],tip:'1 hele = '+frH(b,b)+'. Dus '+mixH(w1,a1,b)+' = '+mixH(w1-1,a1+b,b)+'. Nu kun je '+frH(a1+b,b)+' − '+frH(a2,b)+' doen.'})},
 h_ctx:()=>{const C=pick([
     [2,1,2,0,3,4,(x,y)=>'Je hebt '+x+' liter sap. Je drinkt '+y+' liter. Hoeveel liter sap heb je nog?'],
     [3,1,4,1,3,4,(x,y)=>'Een wandeling duurt '+x+' uur. Je hebt al '+y+' uur gelopen. Hoeveel uur moet je nog?'],
     [2,0,3,0,1,3,(x,y)=>'Je hebt '+x+' pizza\'s. Je eet '+y+' pizza op. Hoeveel pizza is er nog over?']]);
   return fmQ('hx'+C.slice(0,6).join(''),C[0],C[1],C[2],C[3],C[4],C[5],'−',{text:C[6](mixH(C[0],C[1],C[2]),mixH(C[3],C[4],C[5])),say:C[6](mixSay(C[0],C[1],C[2]),mixSay(C[3],C[4],C[5]))})}
};
const mk=plan=>()=>build(plan,t=>M[t]());
