/* ---------- vragen ---------- */
const AS=[100,110,120,130,135,140,150,160,170];
function degOpts(ans,cand){const s=[ans];shuffle(cand.filter(x=>x>0&&x<=180&&x!==ans)).forEach(x=>{if(s.length<4&&!s.includes(x))s.push(x)});return shuffle(s).map(v=>O(String(v),v+'°'))}
function mOpts(ans,cand){const s=[ans];shuffle(cand.filter(x=>x>0&&x!==ans)).forEach(x=>{if(s.length<4&&!s.includes(x))s.push(x)});return shuffle(s).map(v=>O(String(v),fm(v)+' m'))}
const ZIE_OPT=()=>[O('ok','Ja, hij staat in het gebied'),O('ver','Nee, hij staat te ver weg'),O('kant','Nee, hij staat naast de kijkhoek')];
const ZIE_TIP={ok:'De persoon staat binnen de twee benen én binnen de boog. Dan ziet de deurbel hem.',ver:'De persoon staat wel tussen de benen, maar verder weg dan de boog. Dan ziet de deurbel hem niet.',kant:'De persoon staat niet tussen de twee benen. Dan ziet de deurbel hem niet.'};
const ZIE_SHOW={ok:'Ja, in het gebied',ver:'Nee, te ver weg',kant:'Nee, naast de kijkhoek'};
/* twee deurbellen naast elkaar aan één muur (voor vergelijken) */
function tweeFig(X,Y,o,K){o=o||{};K=K||26;const bx=Object.assign({at:[84,PB[1]],col:C.BLUE},X,o),by=Object.assign({at:[236,PB[1]],col:C.RO},Y,o),R=Math.max(X.r,Y.r)*K;
  return FIGC(plan({K,H:Math.round(PB[1]+R+14),doors:[[84,'A',C.BLUE],[236,'B',C.RO]],bells:[bx,by],aria:'Twee deurbellen naast elkaar: A en B'}))}
const M={
 kh:()=>{const a=pick(AS),r=pick([2,3,4,5]);return{key:'kh'+a+'-'+r,type:'mc',text:'Hoe groot is de kijkhoek van deze deurbel?',fig:FIGC(plan({bells:[{a,r,alab:true,rlab:true}]})),opts:degOpts(a,[180-a,a+10,a-10,a+20,a-20]),ans:String(a),tip:'De kijkhoek staat bij de deurbel. Het is het getal met het rondje (°).',show:a+'°'}},
 af:()=>{const a=pick(AS),r=pick([2,2.5,3,4,5]);return{key:'af'+a+'-'+r,type:'mc',text:'Hoe ver kan deze deurbel kijken?',say:'Hoe ver kan deze deurbel kijken? Kies het aantal meter.',fig:FIGC(plan({bells:[{a,r,alab:true,rlab:true}]})),opts:mOpts(r,[r+1,r-1,r+2,r*2,r-.5]),ans:String(r),tip:'Kijk bij de boog. Daar staat het getal met m (meter).',show:fm(r)+' m'}},
 zie:()=>{const k=pick(['ok','ver','kant']),b={a:k==='kant'?pick([90,100,110,120]):pick([100,120,140,160]),r:k==='ver'?pick([2,2.5,3]):pick([3,3.5,4])},p=persOf(b,k);if(!p)return null;
   return{key:'zi'+k+b.a+b.r+p.x+p.y,type:'mc',text:'Ziet de deurbel persoon P?',fig:FIGC(plan({bells:[{a:b.a,r:b.r,alab:true,rlab:true}],ppl:[{x:p.x,y:p.y,n:'P'}]})),opts:ZIE_OPT(),ans:k,tip:ZIE_TIP[k],show:ZIE_SHOW[k]}},
 wie:()=>{const b={a:pick([100,110,120,130]),r:pick([3,3.5,4])},wel=Math.random()<.5,kinds=wel?['ok',pick(['ver','kant']),pick(['ver','kant'])]:['ok','ok',pick(['ver','kant'])],ppl=[];
   for(const k of shuffle(kinds)){const p=persOf(b,k,ppl);if(!p)return null;p.k=k;ppl.push(p)}
   ppl.forEach((p,i)=>p.n='ABC'[i]);const one=ppl.find(p=>wel?p.k==='ok':p.k!=='ok');
   return{key:'wi'+(wel?1:0)+b.a+b.r+ppl.map(p=>p.x+'/'+p.y).join(),type:'mc',text:wel?'Welke persoon ziet de deurbel?':'Welke persoon ziet de deurbel <b>niet</b>?',fig:FIGC(plan({bells:[{a:b.a,r:b.r,alab:true,rlab:true}],ppl})),opts:ppl.map(p=>O(p.n,'Persoon '+p.n)),ans:one.n,tip:wel?'De deurbel ziet alleen wie binnen de twee benen én binnen de boog staat.':'Zoek de persoon die buiten de boog staat, of naast de kijkhoek.',show:'Persoon '+one.n}},
 soort:()=>{const a=pick([30,45,60,75,90,105,120,135,150,166,170]),c=cls(a);return{key:'so'+a,type:'mc',text:'Een deurbel heeft een kijkhoek van '+a+'°. Is dat een scherpe, rechte of stompe hoek?',opts:O3(),ans:c,tip:'Kleiner dan 90° is scherp. Precies 90° is recht. Groter dan 90° is stomp.',show:c}},
 straal:()=>{const R=pick([2,3,4,5,6]);return{key:'st'+R,type:'num',text:'Een deurbel kijkt '+R+' m ver. Op je tekening is 1 m precies 1 cm. Hoe groot maak je de boog met je passer?',say:'Een deurbel kijkt '+R+' meter ver. Op je tekening is 1 meter precies 1 centimeter. Hoe groot maak je de boog met je passer?',unit:'cm',ex:'3',ans:R,tip:'1 m in het echt is 1 cm op de tekening. Dus '+R+' m is '+R+' cm.',show:R+' cm'}},
 punt:()=>({key:'pu',type:'mc',text:'Je tekent de boog met je passer. Waar zet je de punt van de passer?',opts:shuffle([O('goed','Op de deurbel: het hoekpunt'),O('a','Aan het eind van een been'),O('b','Midden in het gebied'),O('c','Op de muur, naast de deur')]),ans:'goed',tip:'De boog moet overal even ver van de deurbel zijn. Daarom zet je de punt op de deurbel.',show:'op de deurbel'}),
 stip:()=>{const a=pick([110,120,130,135,140,150]),ab=shuffle(['A','B']);return{key:'sp'+a+ab[0],type:'mc',two:true,text:'Je tekent een kijkhoek van '+a+'°. Bij welke stip trek je het tweede been?',fig:geoFig({a,st:2,ab}),opts:[O(ab[0],'Stip '+ab[0]),O(ab[1],'Stip '+ab[1])].sort((x,y)=>x.v<y.v?-1:1),ans:ab[0],tip:'Tel vanaf de 0 die op het rode been ligt. '+a+'° is een stompe hoek: de hoek staat wijd open.',show:'Stip '+ab[0]}},
 meest:()=>{let X,Y;for(let i=0;i<99;i++){X={a:pick([90,110,130,150,170]),r:pick([2,2.5,3,3.5,4])};Y={a:pick([90,110,130,150,170]),r:pick([2,2.5,3,3.5,4])};const p=X.a*X.r*X.r,q=Y.a*Y.r*Y.r;if(Math.max(p,q)/Math.min(p,q)>=1.6)break}
   const ans=X.a*X.r*X.r>Y.a*Y.r*Y.r?'A':'B';
   return{key:'me'+X.a+X.r+Y.a+Y.r,type:'mc',two:true,text:'Welke deurbel ziet het grootste gebied?<br><span style="color:'+C.BLUE+'">A: kijkhoek '+X.a+'°, afstand '+fm(X.r)+' m.</span><br><span style="color:'+C.RO+'">B: kijkhoek '+Y.a+'°, afstand '+fm(Y.r)+' m.</span>',
     say:'Welke deurbel ziet het grootste gebied? A: kijkhoek '+X.a+' graden, afstand '+fm(X.r)+' meter. B: kijkhoek '+Y.a+' graden, afstand '+fm(Y.r)+' meter.',
     fig:tweeFig({a:X.a,r:X.r},{a:Y.a,r:Y.r},{op:.22},16),opts:[O('A','Deurbel A'),O('B','Deurbel B')],ans,tip:'Kijk naar de kijkhoek én naar de afstand. Welk gebied is het grootst?',show:'Deurbel '+ans}},
 meest2:()=>{const k=pick(['hoek','ver','zelfde']);let X,Y;
   if(k==='hoek'){const r=pick([2,3,4]),a=shuffle([90,110,130,150,170]);X={a:a[0],r};Y={a:a[1],r}}
   else if(k==='ver'){const a=pick([90,120,150]),r=shuffle([2,3,4,5]);X={a,r:r[0]};Y={a,r:r[1]}}
   else{const a=pick([100,120,140]),r=pick([2,3,4]);X={a,r};Y={a,r}}
   const ans=k==='zelfde'?'gelijk':X.a*X.r*X.r>Y.a*Y.r*Y.r?'A':'B';
   return{key:'m2'+X.a+X.r+Y.a+Y.r,type:'mc',text:'Deurbel A: kijkhoek '+X.a+'°, afstand '+X.r+' m.<br>Deurbel B: kijkhoek '+Y.a+'°, afstand '+Y.r+' m.<br>Welke deurbel ziet het grootste gebied?',say:'Deurbel A: kijkhoek '+X.a+' graden, afstand '+X.r+' meter. Deurbel B: kijkhoek '+Y.a+' graden, afstand '+Y.r+' meter. Welke deurbel ziet het grootste gebied?',opts:[O('A','Deurbel A'),O('B','Deurbel B'),O('gelijk','Ze zijn even groot')],ans,
     tip:k==='hoek'?'De afstand is hetzelfde. De grootste kijkhoek geeft het breedste gebied.':k==='ver'?'De kijkhoek is hetzelfde. De grootste afstand geeft het langste gebied.':'De kijkhoek en de afstand zijn hetzelfde. Dan zijn de gebieden even groot.',show:ans==='gelijk'?'even groot':'Deurbel '+ans}}
};
const mk=pl=>()=>build(pl,t=>M[t]());
