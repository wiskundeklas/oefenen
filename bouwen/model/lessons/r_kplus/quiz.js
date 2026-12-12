/* ---------- vragen: kommagetallen plus ---------- */
const d2=n=>(n<10?'0':'')+n;
const M={
 kk_onder:()=>{const a=ri(1,9),b=ri(1,9),c=ri(10,49),e=ri(11,99);if(e%10===0)return null;const x=a+','+b,y=c+','+e,sw=pick([0,1]),xs=sw?[y,x]:[x,y];
   return {key:'ko'+xs.join('+'),type:'mc',text:'Je rekent '+xs[0]+' + '+xs[1]+'. Hoe zet je de getallen goed onder elkaar?',say:'Je rekent '+xs[0]+' plus '+xs[1]+'. Hoe zet je de getallen goed onder elkaar?',
     opts:shuffle([O('goed',kgrid(xs,'komma',{small:true,op:'+'})),O('r',kgrid(xs,'rechts',{small:true,op:'+'})),O('l',kgrid(xs,'links',{small:true,op:'+'}))]),ans:'goed',show:'komma onder komma',
     tip:'Zet komma onder komma. Dan staan de eenheden onder de eenheden en de tienden onder de tienden.'}},
 kk_nul:()=>{const a=ri(1,9),b=ri(1,9),x=a+','+b;return mcT({key:'kn'+x,two:true,text:'Welk getal is even groot als '+x+'?',ans:x+'0',wr:[a+',0'+b,''+a+b,'0,'+a+b],tip:'Een 0 achteraan, na de komma, verandert niets: '+x+' = '+x+'0. Maar bij '+a+',0'+b+' staat de 0 op de plek van de tienden. Dat is een ander getal.'})},
 kk_waar:()=>{const a=ri(1,9),b=ri(1,9),c=ri(1,4),d=ri(0,9),e=ri(1,9),f=ri(1,9);if(new Set([d,e,f]).size<3)return null;const x=a+','+b,y=c+''+d+','+e+f;
   return mcT({key:'kw'+x+y,two:true,text:'Je zet '+y+' en '+x+' onder elkaar, komma onder komma. Onder welk cijfer van '+y+' komt de '+b+' van '+x+'?',ans:'Onder de '+e,wr:['Onder de '+f,'Onder de '+d],tip:'De '+b+' van '+x+' staat direct na de komma. Dat zijn de tienden. Bij '+y+' staat de '+e+' direct na de komma.'})},
 kk_geheel:()=>{const n=ri(3,9),y=ri(1,9)+','+ri(1,9)+ri(1,9);return mcT({key:'kg'+n+y,text:'Je rekent '+n+' + '+y+'. Waar staat de komma bij '+n+'?',ans:'Achter de '+n+'. Dus '+n+',00.',wr:['Voor de '+n+'. Dus 0,'+n+'.','Er is geen komma. Zet de '+n+' helemaal rechts.'],tip:'Een heel getal heeft de komma achteraan: '+n+' = '+n+',00. Zet die komma onder de komma van '+y+'.'})},
 kk_som:()=>{const t=ri(1,4),dd=ri(1,5),h=ri(1,9),e2=ri(1,5),d1=ri(1,4);const x='1'+t+','+dd+h,y=e2+','+d1,sw=pick([0,1]),xs=sw?[y,x]:[x,y],P=addDec(xs[0],xs[1]);
   return numQ({key:'ks'+xs.join('+'),text:'Reken uit. Zet komma onder komma.',say:xs[0]+' plus '+xs[1],fig:cijfQ(P),ans:pv(P),ex:'16,74',tip:planTip(P)})},
 dp1:()=>{const a=ri(1,9),b=ri(2,9),c=ri(1,9),d=ri(2,9);if(b+d<10)return null;const x=a+','+b,y=c+','+d,P=addDec(x,y);return numQ({key:'p1'+x+y,text:'Reken uit onder elkaar.',say:x+' plus '+y+'. Reken uit onder elkaar.',fig:cijfQ(P),ans:pv(P),ex:'8,2',tip:planTip(P)})},
 dp2:()=>{const c=ri(10,49),e=ri(11,99),a=ri(1,9),b=ri(1,9);if(e%10===0)return null;const y=c+','+d2(e),x=a+','+b,sw=pick([0,1]),xs=sw?[y,x]:[x,y],P=addDec(xs[0],xs[1]);
   return numQ({key:'p2'+xs.join('+'),text:'Reken uit onder elkaar. Let op de komma!',say:xs[0]+' plus '+xs[1]+'. Reken uit onder elkaar.',fig:cijfQ(P),ans:pv(P),ex:'17,15',tip:planTip(P)})},
 dpg:()=>{const n=ri(3,19),y=ri(1,9)+','+ri(1,9)+ri(1,9),sw=pick([0,1]),xs=sw?[y,String(n)]:[String(n),y],P=addDec(xs[0],xs[1]);
   return numQ({key:'pg'+xs.join('+'),text:'Reken uit onder elkaar. Waar staat de komma bij '+n+'?',say:xs[0]+' plus '+xs[1],fig:cijfQ(P),ans:pv(P),ex:'10,75',tip:planTip(P)})},
 dpc:()=>{const a=ri(1,8),b=ri(2,9),c=ri(1,8),d=ri(2,9),t=b+d;if(t<10||t===11)return null;const x=a+','+b,y=c+','+d;
   return mcT({key:'pc'+x+y,text:'Je rekent '+x+' + '+y+' onder elkaar. Bij de tienden staat '+b+' + '+d+' = '+t+'. Wat doe je?',ans:'Schrijf '+(t-10)+'. Onthoud 1 bij de eenheden.',wr:['Schrijf '+t+' bij de tienden.','Schrijf 1. Onthoud '+(t-10)+'.','Zet de komma tussen de 1 en de '+(t-10)+'.'],
     tip:'10 tienden is 1 hele. Schrijf de '+(t-10)+' bij de tienden. De 1 onthoud je: die gaat over de komma naar de eenheden.'})},
 dpe:()=>{const C=pick([['een broodje','een drankje'],['een schrift','een pen'],['een ijsje','een flesje water']]),p1=ri(105,495),p2=ri(105,395);if(p1%10===0||p2%10===0)return null;
   const x=nf(p1/100,2),y=nf(p2/100,2),P=addDec(x,y);return numQ({key:'pe'+x+y,text:'Je koopt '+C[0]+' van € '+x+' en '+C[1]+' van € '+y+'. Hoeveel betaal je samen?',pre:'€',ans:pv(P),dec:2,ex:'4,60',tip:'Zet € '+x+' en € '+y+' onder elkaar. '+planTip(P)})},
 dpm:()=>{const a=ri(105,295),b=ri(3,9);if(a%10===0)return null;const x=nf(a/100,2),y='0,'+b,P=addDec(x,y);return numQ({key:'pm'+x+y,text:'Een plank is '+x+' meter lang. Een andere plank is '+y+' meter. Hoe lang zijn ze samen?',unit:'meter',ans:pv(P),ex:'2,25',tip:'Zet '+x+' en '+y+' onder elkaar, komma onder komma. '+planTip(P)})},
 dpk:()=>{const a=ri(105,295),b=ri(2,9);if(a%10===0)return null;const x=nf(a/100,2),y='0,'+b,P=addDec(x,y);return numQ({key:'pk'+x+y,text:'Je koopt '+x+' kilo appels en '+y+' kilo peren. Hoeveel kilo is dat samen?',unit:'kilo',ans:pv(P),ex:'2,05',tip:'Zet '+x+' en '+y+' onder elkaar, komma onder komma. '+planTip(P)})},
 dpl:()=>{const x=pick(['1,5','0,75','2,25','1,25','1,8']),y=pick(['0,5','0,35','1,2','0,25','0,65']),P=addDec(x,y);return numQ({key:'pl'+x+y,text:'In een kan zit '+x+' liter water. Je doet er '+y+' liter bij. Hoeveel liter zit er nu in de kan?',unit:'liter',ans:pv(P),ex:'1,75',tip:'Zet '+x+' en '+y+' onder elkaar, komma onder komma. '+planTip(P)})},
 dps:()=>{const c=ri(10,49),e=ri(11,99),a=ri(1,9),b=ri(1,9);if(e%10===0)return null;const y=c+','+d2(e),x=a+','+b,rx=Math.round(kval(x)),ry=Math.round(kval(y)),s=rx+ry;
   return mcT({key:'ps'+x+y,two:true,text:'Schat eerst. Ongeveer hoeveel is '+y+' + '+x+'?',say:'Ongeveer hoeveel is '+y+' plus '+x+'?',ans:String(s),wr:[String(s*10),nf(s/10),String(s+10)],tip:'Rond af: '+y+' is ongeveer '+ry+'. '+x+' is ongeveer '+rx+'. Samen ongeveer '+s+'. Zo zie je ook of je komma goed staat.'})}
};
const mk=plan=>()=>build(plan,t=>M[t]());
