/* ---------- vragen ---------- */
const SOORT_TXT={scherp:'Kleiner dan 90°',recht:'Precies 90°',stomp:'Groter dan 90°'};
const BAND=[['a','Tussen 0° en 45°',[15,25,30,35]],['b','Tussen 45° en 90°',[55,60,70,75]],['c','Tussen 90° en 150°',[105,115,125,135]],['d','Tussen 150° en 180°',[160,165,170]]];
const BIJNA=[[80,'s','Scherp en bijna recht'],[100,'t','Stomp en bijna recht'],[170,'l','Stomp en bijna een rechte lijn'],[10,'k','Scherp en heel klein']];
const SCHATTERS=[['Sam','Noor'],['Bo','Lina'],['Tim','Sara'],['Mo','Iris']];
const FIG5=(s,al)=>FIGC(SVG5('-10 -10 280 280',s,al,240));
const M={
 /* onderdeel 1 */
 groter:()=>{const k=pick(['scherp','stomp','recht']),w={scherp:'scherpe',stomp:'stompe',recht:'rechte'}[k];
   return{key:'gr'+k,type:'mc',text:'Is een '+w+' hoek kleiner of groter dan 90°?',opts:['scherp','recht','stomp'].map(x=>O(x,SOORT_TXT[x])),ans:k,tip:'Scherp is kleiner dan 90°. Recht is precies 90°. Stomp is groter dan 90°.',show:SOORT_TXT[k]}},
 welkbeen:()=>{const want=pick(['scherp','stomp']),b1=pick([0,30,60,90,180,210,240,270,300,330]);
   const ds=shuffle([pick([35,45,55]),90,pick([125,140,155])]),labs=['1','2','3'],goed=ds.findIndex(d=>cls(d)===want);
   let s=papier()+LN5(C5,PB(C5,b1,118),BL,5);ds.forEach((d,k)=>{s+=LN5(C5,PB(C5,b1+d,112),RO5,3.5)+TX5(PB(C5,b1+d,126),labs[k],INK5,'lt')});s+='<circle cx="130" cy="130" r="4.5" fill="'+INK5+'"/>';
   return{key:'wb'+want+'|'+b1+'|'+ds.join('-'),type:'mc',text:'Bij welk rood been wordt de hoek <b>'+want+'</b>?',say:'Bij welk rood been wordt de hoek '+want+'?',fig:FIG5(s,'Een blauw been en drie rode benen: 1, 2 en 3'),opts:labs.map(l=>O(l,'Been '+l)),ans:labs[goed],tip:want==='stomp'?'Stomp: wijder open dan de hoek van een blad papier.':'Scherp: kleiner dan de hoek van een blad papier.',show:'Been '+labs[goed]}},
 tussen:()=>{const B=pick(BAND),d=pick(B[2]),b1=pick([0,90,180,270,30,300]);
   return{key:'tu'+d+'-'+b1,type:'mc',text:'Hoe groot is deze hoek ongeveer?',fig:FIG5(papier()+hoekje(C5,b1,d,112,{r:22}),'Een hoek'),opts:BAND.map(x=>O(x[0],x[1])),ans:B[0],tip:'Vergelijk met de hoek van papier (90°), de helft daarvan (45°) en een rechte lijn (180°).',show:B[1]}},
 bijna:()=>{const B=pick(BIJNA);return{key:'bi'+B[0],type:'mc',text:'Een hoek is '+B[0]+'°. Welke zin klopt?',opts:shuffle(BIJNA.map(x=>O(x[1],x[2]))),ans:B[1],tip:'Kijk hoeveel '+B[0]+'° scheelt met 90° en met 180°.',show:B[2]}},
 beste:()=>{const nm=pick(SCHATTERS),h=pick([38,52,64,77,108,121,136,148]);let a,b;do{a=h+pick([-25,-18,-14,-9,-6,6,9,14,18,25]);b=h+pick([-25,-18,-14,-9,-6,6,9,14,18,25])}while(Math.abs(Math.abs(a-h)-Math.abs(b-h))<4);
   const w=Math.abs(a-h)<Math.abs(b-h)?0:1;
   return{key:'be'+h+a+b,type:'mc',two:true,text:'Je meet de hoek: <b>'+h+'°</b>.<br>'+nm[0]+' schatte '+a+'°. '+nm[1]+' schatte '+b+'°.<br>Wie had de beste schatting?',say:'Je meet de hoek: '+h+' graden. '+nm[0]+' schatte '+a+' graden. '+nm[1]+' schatte '+b+' graden. Wie had de beste schatting?',opts:nm.map(n=>O(n,n)),ans:nm[w],tip:nm[0]+' zit er '+Math.abs(a-h)+'° naast. '+nm[1]+' zit er '+Math.abs(b-h)+'° naast. Minder is beter.',show:nm[w]}},
 /* onderdeel 2 */
 volg:()=>({key:'vg',type:'order',text:'Zet de stappen in de goede volgorde. Tik ze één voor één aan.',cards:['Zet een punt en teken één been','Leg de kompasroos: midden op het punt, 0 op het been','Zet een stipje bij het getal','Trek het tweede been door het stipje'].map((h,i)=>({h,r:i})),tip:'Eerst punt en been. Dan de roos. Dan het stipje. Dan het tweede been.',show:'punt, roos, stipje, been'}),
 nul:()=>{if(Math.random()<.5)return{key:'nu0',type:'mc',text:'Waar leg je de lijn van <b>0</b> van de kompasroos?',say:'Waar leg je de lijn van 0 van de kompasroos?',opts:shuffle([O('goed','Op het been dat je al hebt getekend'),O('a','Altijd recht omhoog'),O('b','Op het stipje'),O('c','Naast het punt')]),ans:'goed',tip:'De 0 komt op het been dat er al is. Daarna tel je met de klok mee.',show:'op het been'};
   return{key:'nu1',type:'mc',text:'Waar leg je het <b>midden</b> van de kompasroos?',say:'Waar leg je het midden van de kompasroos?',opts:shuffle([O('goed','Op het punt: het hoekpunt'),O('a','Aan het eind van het been'),O('b','Bij het getal'),O('c','Ergens op het blad')]),ans:'goed',tip:'Het midden van de roos komt precies op het hoekpunt.',show:'op het hoekpunt'}},
 stip:()=>{const X=pick([40,60,80,110,130,150]),b1=pick([0,0,270,300,90]),cand=shuffle([X,180-X===X?X+30:180-X,X+(X<120?30:-40)]),labs=['A','B','C'];
   return{key:'sp'+X+'-'+b1+cand.join(''),type:'mc',text:'Je tekent een hoek van <b>'+X+'°</b>. Bij welk stipje trek je het tweede been?',say:'Je tekent een hoek van '+X+' graden. Bij welk stipje trek je het tweede been?',fig:FIGC(roseSvg({legs:[{b:b1}],rot:b1>180?b1-360:b1,hl:cand.map((c,k)=>({b:b1+c,t:labs[k]})),max:260,aria:'Kompasroos op een been met drie stipjes: A, B en C'})),opts:labs.map(l=>O(l,'Stipje '+l)),ans:labs[cand.indexOf(X)],tip:'Begin bij 0 op het been. Tel met de klok mee tot '+X+'.',show:'Stipje '+labs[cand.indexOf(X)]}},
 lees:()=>{const d=pick([35,50,65,80,95,110,125,140,155,170]),b1=pick([0,30,60,300,330,270]);const opts=[d,180-d,d+10,d-10].filter((x,i,a)=>x>0&&x<180&&a.indexOf(x)===i).slice(0,4);
   return{key:'le'+d+'-'+b1,type:'mc',text:'Je meet je hoek. Hoeveel graden is hij?',fig:FIGMEAS(b1,d,''),opts:shuffle(opts).map(v=>O(String(v),v+'°')),ans:String(d),tip:'De 0 ligt op het ene been. Lees het getal bij het andere been. Klopt het met scherp of stomp?',show:d+'°'}},
 check:()=>{const want=pick([140,155,122,137]),fout=Math.random()<.5,d=fout?180-want:want,b1=pick([0,270,300]);
   return{key:'ch'+want+(fout?1:0)+b1,type:'mc',text:'Je moest ∠R = <b>'+want+'°</b> tekenen. Dit is jouw tekening. Klopt hij?',say:'Je moest hoek R van '+want+' graden tekenen. Dit is jouw tekening. Klopt hij?',fig:FIG5(papier()+hoekje(C5,b1,d,112,{r:22,naam:'R'}),'Jouw tekening van hoek R'),opts:[O('ja','Ja, hij klopt'),O('nee','Nee, hij is scherp')],ans:fout?'nee':'ja',tip:want+'° is groter dan 90°. Dus de hoek moet stomp zijn.',show:fout?'Nee, hij is scherp':'Ja, hij klopt'}}
};
const mk=pl=>()=>build(pl,t=>M[t]());
