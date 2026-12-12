/* ---------- de 30 vragen van Getallen en getalgevoel (zelfde soort en zwaarte als de oude les) ---------- */
const TIPS={herk:'Lees het getal van links naar rechts. Zeg het zachtjes hardop.',lijn:'Kijk naar de streepjes. Hoe groot is één sprongetje?',plaats:'H is honderdtallen, T is tientallen en E is eenheden.',gevoel:'Kijk eerst naar het cijfer helemaal links.'};
const swap2=n=>(n%10)*10+Math.floor(n/10);
function digit3(){let h,t,e;do{h=ri(1,9);t=ri(1,9);e=ri(1,9)}while(h===t||t===e||h===e);return {h,t,e,n:h*100+t*10+e}}
function fill(c,wr){const w=uniq(wr.filter(x=>x!==c&&x>=0));let g=0;while(w.length<3&&g++<60){const x=c+ri(-12,12);if(x>=0&&x!==c&&!w.includes(x))w.push(x)}return w.slice(0,3)}
function mcQ(key,skill,text,c,wr,o){o=o||{};const opts=shuffle([c].concat(fill(c,wr))).map(v=>O(String(v),o.lab?o.lab(v):String(v)));return Object.assign({key,type:'mc',two:true,text,opts,ans:String(c),tip:TIPS[skill]+(o.tip?' '+o.tip:''),show:o.lab?o.lab(c):String(c)},o.fig?{fig:o.fig}:{})}
function wordQ(key,skill,text,c,wr){const cw=nlWord(c),ws=uniq(wr.filter(x=>x>0&&x<1000&&x!==c).map(nlWord)).filter(x=>x!==cw).slice(0,3);let g=0;while(ws.length<3&&g++<40){const w=nlWord(Math.max(1,c+ri(-9,9)));if(w!==cw&&!ws.includes(w))ws.push(w)}
  return {key,type:'mc',text,opts:shuffle([cw].concat(ws)).map(v=>O(v,v)),ans:cw,tip:TIPS[skill],show:cw}}
const numIn=(key,skill,text,c,o)=>numQ(Object.assign({key,text,ans:c,ex:'43',tip:TIPS[skill]},o||{}));
function tapQ(key,text,line,target,snap){let tw=null;return {key,type:'custom',text,tip:TIPS.lijn+' Het goede getal is '+target+'.',show:String(target),
  mount(box,done){box.innerHTML='<div class="tw"></div><div class="row" style="justify-content:center"><button class="btn" type="button" disabled>Klaar</button></div>';const b=$('button',box);tw=tapLine($('.tw',box),line,snap,()=>{b.disabled=false});b.onclick=()=>done(tw.get()===target,tw.get()==null?null:'Je tikte op '+tw.get()+'. Probeer het nog een keer.')},
  reveal(){if(tw)tw.set(target)},solve(g){if(!tw)return;const v=g?target:(target===line.min?line.min+snap:line.min);tw.set(v);const b=document.querySelector('#cq button');b.disabled=false;b.click()}}}
function buildQ(key,text,cols,target){let bw=null;return {key,type:'custom',text,tip:TIPS.plaats+' '+target+' = '+(target>=100?Math.floor(target/100)+' H, ':'')+Math.floor(target/10)%10+' T en '+target%10+' E.',show:String(target),
  mount(box,done){box.innerHTML='<div class="bw"></div><div class="row" style="justify-content:center"><button class="btn" type="button">Klaar</button></div>';bw=buildWidget($('.bw',box),cols);$('button',box).onclick=()=>done(bw.get()===target,'Je maakte '+bw.get()+'. Probeer het nog een keer.')},
  reveal(){if(bw){bw.set(target);bw.lock()}},solve(g){if(!bw)return;bw.set(g?target:target+1);document.querySelector('#cq button').click()}}}
function cmpQ(key,a,b){const c=a<b?'<':a>b?'>':'=';return {key,type:'mc',text:'Welk teken hoort er tussen de twee getallen?<div class="bigv" style="font-size:2.2rem">'+a+' &nbsp;?&nbsp; '+b+'</div>',say:'Welk teken hoort er tussen '+a+' en '+b+'?',opts:[O('<','&lt; kleiner dan'),O('=','= even groot'),O('>','&gt; groter dan')],ans:c,tip:TIPS.gevoel+' De punt van het teken wijst naar het kleinste getal.',show:a+' '+c+' '+b}}
const M={
 h1:()=>{let n;do{n=ri(21,89)}while(n%10===0||n%11===0);return mcQ('h1'+n,'herk','Welk getal is '+kw(nlWord(n))+'?',n,[swap2(n),n+10,n-10,n+1])},
 h2:()=>{let n;do{n=ri(41,98)}while(n%10===0||n%11===0);return numIn('h2'+n,'herk','Schrijf het getal met cijfers: '+kw(nlWord(n))+'.',n)},
 h3:()=>{const t=ri(2,8);let e;do{e=ri(1,9)}while(e===t);const n=t*10+e;return mcQ('h3'+n,'herk','Welk getal zie je?',n,[swap2(n),t+e,n+10,n-1],{fig:blocksSvg(0,t,e)})},
 h4:()=>{let n;do{n=ri(21,89)}while(n%10===0||n%11===0);return wordQ('h4'+n,'herk','Welk woord hoort bij '+big(n)+'?',n,[swap2(n),n+10,n-1,n+1])},
 h5:()=>{const h=ri(1,3),t=ri(1,5),e=ri(1,9),n=h*100+t*10+e;return numIn('h5'+n,'herk','Welk getal zie je? Typ het getal.',n,{fig:blocksSvg(h,t,e)})},
 h6:()=>{const h=ri(1,8),e=ri(1,9),n=h*100+e;return mcQ('h6'+n,'herk','Welk getal is '+kw(nlWord(n))+'?',n,[h*100+e*10,h*10+e,e*100+h,n+10])},
 h7:()=>{const d=digit3();return wordQ('h7'+d.n,'herk','Hoe spreek je '+big(d.n)+' uit?',d.n,[d.h*100+d.e*10+d.t,d.t*100+d.h*10+d.e,d.h*100+d.t,d.n+10])},
 h8:()=>{const x=pick([29,39,49,59,69,79,89,99,199,299,399,499]);return numIn('h8'+x,'herk','Welk getal komt direct na '+big(x)+'? Typ het getal.',x+1)},
 l1:()=>{let v;do{v=ri(2,19)}while(v%5===0);return mcQ('l1'+v,'lijn','Welk getal hoort bij de pijl?',v,[v-1,v+1,v+2,v-2],{fig:numberLine({min:0,max:20,minor:1,labels:[0,5,10,15,20],arrow:v})})},
 l2:()=>{const t=ri(2,18);return tapQ('l2'+t,'Tik op het getal '+big(t)+' op de getallenlijn.',{min:0,max:20,minor:1,labels:[0,5,10,15,20]},t,1)},
 l3:()=>{const v=pick([10,20,30,40,60,70,80,90]);return numIn('l3'+v,'lijn','Welk getal hoort bij de pijl? Typ het getal.',v,{fig:numberLine({min:0,max:100,minor:10,labels:[0,50,100],arrow:v})})},
 l4:()=>{const t=pick([10,20,30,40,60,70,80,90]);return tapQ('l4'+t,'Tik op het getal '+big(t)+' op de getallenlijn.',{min:0,max:100,minor:10,labels:[0,50,100]},t,10)},
 l5:()=>{const s=pick([5,10,100]),a=s*ri(1,5),seq=[0,1,2,3,4].map(i=>a+i*s),hole=pick([2,3]),c=seq[hole],txt=seq.map((v,i)=>i===hole?'<b style="color:#d9620b">?</b>':v).join(' – ');
   return mcQ('l5'+s+a+hole,'lijn','<span class="bign" style="font-size:1.5rem">'+txt+'</span><br>Welk getal mist? Kijk naar de sprongen.',c,[c+s,c-s,c+(s===100?10:1),c-(s===100?10:1)])},
 l6:()=>{const t=pick([100,200,300,400,600,700,800,900]);return tapQ('l6'+t,'Tik op het getal '+big(t)+' op de getallenlijn.',{min:0,max:1000,minor:100,labels:[0,500,1000]},t,100)},
 l7:()=>{const v=pick([100,200,300,400,600,700,800,900]);return numIn('l7'+v,'lijn','Welk getal hoort bij de pijl? Typ het getal.',v,{fig:numberLine({min:0,max:1000,minor:100,labels:[0,500,1000],arrow:v})})},
 l8:()=>{const t=pick([15,25,35,45,55,65,75,85]);return tapQ('l8'+t,'Tik op het getal '+big(t)+' op de getallenlijn.',{min:0,max:100,minor:5,labels:[0,50,100]},t,5)},
 p1:()=>{let t,e;do{t=ri(2,9);e=ri(1,9)}while(t===e);const n=t*10+e;return mcQ('p1'+n,'plaats','Hoeveel <b style="color:#1a9a62">tientallen</b> zitten er in '+big(n)+'?',t,[e,t+1,t-1,e+1])},
 p2:()=>{let n;do{n=ri(12,58)}while(n%10===0);return buildQ('p2'+n,'Maak het getal '+big(n)+' met blokjes.',['T','E'],n)},
 p3:()=>{const d=digit3();return mcQ('p3'+d.n,'plaats','Welk cijfer staat op de plaats van de <b style="color:#1a9a62">tientallen</b> in '+big(d.n)+'?',d.t,[d.h,d.e,(d.t+3)%10])},
 p4:()=>{const h=ri(1,5),t=ri(1,9),e=ri(0,9),n=h*100+t*10+e;return numIn('p4'+n,'plaats','<b style="color:#2a6fdb">'+h+' honderdtallen</b>, <b style="color:#1a9a62">'+t+' tientallen</b> en <b style="color:#e8870a">'+e+' eenheden</b>. Welk getal is dat? Typ het getal.',n,{fig:blocksSvg(h,t,e)})},
 p5:()=>{const d=digit3();return mcQ('p5'+d.n,'plaats','Wat is de waarde van de '+kw(d.t)+' in '+big(d.n)+'?',d.t*10,[d.t,d.t*100,d.t+10],{tip:'De '+d.t+' staat op de plaats van de tientallen. Dus '+d.t+' × 10 = '+d.t*10+'.'})},
 p6:()=>{const h=ri(1,5),t=ri(1,9),n=h*100+t*10;return buildQ('p6'+n,'Maak het getal '+big(n)+' met blokjes.',['H','T','E'],n)},
 p7:()=>{const h=ri(1,9),t=ri(1,9),e=ri(1,9),n=h*100+t*10+e;return numIn('p7'+n,'plaats','<span class="bign" style="font-size:1.6rem">'+h*100+' + '+t*10+' + '+e+' = ?</span><br>Typ het getal.',n,{say:h*100+' plus '+t*10+' plus '+e+'. Typ het getal.'})},
 p8:()=>{const d=digit3(),good=d.h*100+' + '+d.t*10+' + '+d.e,wr=[d.t*100+' + '+d.h*10+' + '+d.e,d.h*100+' + '+d.e*10+' + '+d.t,d.h*10+' + '+d.t*10+' + '+d.e];
   return {key:'p8'+d.n,type:'mc',text:'Welke som past bij '+big(d.n)+'?',opts:shuffle([good].concat(wr)).map(v=>O(v,v)),ans:good,tip:TIPS.plaats,show:good}},
 g1:()=>{let a;do{a=ri(2,8)*10+ri(1,9)}while(Math.floor(a/10)===a%10);return cmpQ('g1'+a,a,swap2(a))},
 g2:()=>{const nums=shuffle(Array.from({length:80},(_,i)=>i+10)).slice(0,4),so=nums.slice().sort((x,y)=>x-y);return {key:'g2'+nums.join('_'),type:'order',text:'Zet de getallen van <b>klein naar groot</b>. Tik ze in de goede volgorde.',cards:nums.map(n=>({h:String(n),r:so.indexOf(n)})),tip:TIPS.gevoel,show:so.join(' < ')}},
 g3:()=>{const a=ri(1,8)*10,b=a+10,c=a+ri(3,7);return mcQ('g3'+a+c,'gevoel','Welk getal ligt <b>tussen</b> '+big(a)+' en '+big(b)+'?',c,[a-ri(2,6),b+ri(2,6),a-ri(7,9)])},
 g4:()=>{const c=100+pick([-1,1])*ri(1,7);return mcQ('g4'+c,'gevoel','Welk getal ligt het <b>dichtst bij</b> '+big(100)+'?',c,[100-ri(15,25),100+ri(26,35),100-ri(26,35)])},
 g5:()=>{let n;do{n=ri(11,98)}while(n%10===0||n%10===5);const f=Math.floor(n/10)*10,near=n%10<5?f:f+10;return mcQ('g5'+n,'gevoel','Rond '+big(n)+' af op een heel tiental. Welk tiental ligt het dichtst bij?',near,[near===f?f+10:f,f-10,f+20],{tip:n%10<5?'Het laatste cijfer is kleiner dan 5: naar beneden.':'Het laatste cijfer is 6 of meer: naar boven.'})},
 g6:()=>{const h=ri(1,9);let t,e;do{t=ri(1,9);e=ri(1,9)}while(t===e);return cmpQ('g6'+h+t+e,h*100+t*10+e,h*100+e*10+t)}
};
const mk=plan=>()=>build(plan,t=>M[t]());
