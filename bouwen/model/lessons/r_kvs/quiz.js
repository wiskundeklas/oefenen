/* ---------- vragen: komma verschuiven ---------- */
const kq=(key,s,k,ex,o)=>numQ(Object.assign({key,text:'<div class="bigv">'+s+' '+opLabel(k)+' = ?</div>',say:s+(k>0?' keer ':' gedeeld door ')+Math.pow(10,Math.abs(k)),ans:kval(kshift(s,k)),ex,tip:tipShift(s,k)},o||{}));
const d1s=()=>nf(ri(11,99)/10),d2s=()=>nf(ri(101,999)/100);
const okS=s=>!(s.includes(',')&&/0$/.test(s));
const M={
 k10:()=>{const s=pick([d2s(),d1s()]);if(!okS(s))return null;return kq('a'+s,s,1,'34,5')},
 k100:()=>{const s=pick([d2s(),d1s(),d1s()]);if(!okS(s))return null;return kq('b'+s,s,2,'345')},
 k1000:()=>{const s=pick([d2s(),d1s(),'0,'+ri(1,9),'0,'+ri(11,99)]);if(!okS(s))return null;return kq('c'+s,s,3,'3450')},
 kgeheel:()=>{const n=ri(2,99),k=ri(1,3);if(n%10===0)return null;return kq('g'+n+k,String(n),k,'4500')},
 kpl:()=>{const k=ri(1,3),opn=pick(['×',':']),dir=opn==='×'?'rechts':'links',other=opn==='×'?'links':'rechts',pl=n=>n+' plaats'+(n>1?'en':'');
   return mcT({key:'p'+k+opn,two:true,text:'Hoeveel plaatsen schuift de komma bij '+opn+' '+Math.pow(10,k)+'?',ans:pl(k)+' naar '+dir,wr:[pl(k)+' naar '+other].concat([1,2,3].filter(x=>x!==k).map(x=>pl(x)+' naar '+dir)),
     tip:Math.pow(10,k)+' heeft '+k+(k>1?' nullen':' nul')+'. Dus '+pl(k)+'. Bij '+(opn==='×'?'keer wordt het getal groter: de komma gaat naar rechts.':'delen wordt het getal kleiner: de komma gaat naar links.')})},
 kmis:()=>{const k=ri(1,3),s=d2s();if(!okS(s))return null;const r=kshift(s,k);return mcT({key:'m'+s+k,two:true,text:'Met welk getal doe je keer?<div class="bigv">'+s+' × ? = '+r+'</div>',say:s+' keer wat is '+r+'?',ans:String(Math.pow(10,k)),wr:[1,2,3].filter(x=>x!==k).map(x=>String(Math.pow(10,x))),tip:'De komma schuift van '+s+' naar '+r+'. Dat is '+k+' plaats'+(k>1?'en':'')+' naar rechts. Dus × '+Math.pow(10,k)+'.'})},
 d10:()=>{const s=pick([String(ri(12,99)),d1s(),String(ri(101,999))]);if(!okS(s)||/0$/.test(s))return null;return kq('d'+s,s,-1,'4,5')},
 d100:()=>{const s=pick([String(ri(101,999)),String(ri(12,99)),d1s()]);if(!okS(s)||/0$/.test(s))return null;return kq('e'+s,s,-2,'3,45')},
 d1000:()=>{const s=pick([String(ri(1001,9999)),String(ri(101,999)),String(ri(12,99)),String(ri(11,99)*100)]);if(/0$/.test(s)&&!/00$/.test(s))return null;return kq('f'+s,s,-3,'2,5')},
 dnul:()=>{const n=ri(12,99);if(n%10===0)return null;const s=String(n);return mcT({key:'n'+s,two:true,text:'Wat is goed?<div class="bigv">'+s+' : 100 = ?</div>',say:s+' gedeeld door 100',ans:kshift(s,-2),wr:[kshift(s,-1),kshift(s,-3),kshift(s,2)],tip:tipShift(s,-2)})},
 dpl:()=>{const k=ri(1,3),s=String(ri(101,999));if(/0$/.test(s))return null;return mcT({key:'q'+s+k,two:true,text:'Met welk getal deel je?<div class="bigv">'+s+' : ? = '+kshift(s,-k)+'</div>',say:s+' gedeeld door wat is '+kshift(s,-k)+'?',ans:String(Math.pow(10,k)),wr:[1,2,3].filter(x=>x!==k).map(x=>String(Math.pow(10,x))),tip:'De komma schuift '+k+' plaats'+(k>1?'en':'')+' naar links. Dus : '+Math.pow(10,k)+'.'})},
 cm:()=>{const a=ri(105,295);if(a%10===0)return null;const s=nf(a/100);return numQ({key:'cm'+s,text:'Een plank is '+s+' meter lang. Hoeveel centimeter is dat?<br><small>1 meter = 100 centimeter</small>',unit:'cm',ans:a,ex:'235',tip:'Van meter naar centimeter: × 100. '+tipShift(s,2)})},
 mtr:()=>{const a=ri(105,199);if(a%10===0)return null;return numQ({key:'mt'+a,text:'Je bent '+a+' centimeter lang. Hoeveel meter is dat?<br><small>1 meter = 100 centimeter</small>',unit:'m',ans:a/100,ex:'1,65',tip:'Van centimeter naar meter: : 100. '+tipShift(String(a),-2)})},
 gram:()=>{const s=pick(['0,75','1,5','2,25','0,5','3,2','0,25','1,8']);return numQ({key:'gr'+s,text:'Een zak appels weegt '+s+' kilo. Hoeveel gram is dat?<br><small>1 kilo = 1000 gram</small>',unit:'gram',ans:kval(kshift(s,3)),ex:'750',tip:'Van kilo naar gram: × 1000. '+tipShift(s,3)})},
 kg:()=>{const g=pick([2500,750,1200,500,3400,1250,600]);return numQ({key:'kg'+g,text:'Een pak weegt '+g+' gram. Hoeveel kilo is dat?<br><small>1 kilo = 1000 gram</small>',unit:'kilo',ans:g/1000,ex:'2,5',tip:'Van gram naar kilo: : 1000. '+tipShift(String(g),-3)})},
 geld100:()=>{const a=ri(15,95);if(a%10===0)return null;const s='0,'+a;return numQ({key:'gh'+a,text:'Eén pen kost € '+s+'. Hoeveel kosten 100 pennen?',pre:'€',ans:a,ex:'85',tip:'100 pennen: × 100. '+tipShift(s,2)})},
 geld10:()=>{const n=ri(12,99);if(n%10===0)return null;return numQ({key:'gt'+n,text:'10 kinderen delen € '+n+' eerlijk. Hoeveel krijgt ieder kind?',pre:'€',ans:n/10,dec:2,ex:'4,50',tip:'Delen door 10. '+tipShift(String(n),-1)})},
 liter:()=>{const ml=pick([250,500,750,330,1500,200]);return numQ({key:'li'+ml,text:'In een flesje zit '+ml+' milliliter. Hoeveel liter is dat?<br><small>1 liter = 1000 milliliter</small>',unit:'liter',ans:ml/1000,ex:'0,25',tip:'Van milliliter naar liter: : 1000. '+tipShift(String(ml),-3)})}
};
const mk=plan=>()=>build(plan,t=>M[t]());
