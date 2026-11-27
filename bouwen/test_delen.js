// Speelt de les Breuken delen door: uitleg + alle vragen (eerst soms fout, dan goed).
// Gebruik: NODE_PATH=$(npm root -g) node test_delen.js BESTAND BREEDTE [SHOTDIR]
const {chromium}=require('playwright');
const FILE=process.argv[2],W=+(process.argv[3]||360),SHOT=process.argv[4]||'';
(async()=>{const b=await chromium.launch();const bad=[];
 const p=await b.newPage({viewport:{width:W,height:760}});
 p.on('pageerror',e=>bad.push('PAGEERR '+e.message));
 await p.addInitScript(()=>{window.speechSynthesis={getVoices:()=>[],addEventListener(){},cancel(){},speak(){}}});
 await p.goto('file://'+FILE);await p.fill('#nmi','Test');await p.click('#go');
 const chk=async tag=>{const r=await p.evaluate(()=>({w:document.documentElement.scrollWidth,t:document.body.innerText}));
   if(r.w>W+1)bad.push(tag+' te breed '+r.w);const m=r.t.match(/.{0,30}(undefined|NaN|\{\d|\[object).{0,30}/);if(m)bad.push(tag+' RAW '+m[0])};
 const shot=async n=>{if(SHOT)await p.screenshot({path:SHOT+'/'+n+'.png',fullPage:true})};
 await shot('menu');
 const NL=await p.evaluate(()=>BR.LV.length);
 for(let l=0;l<NL;l++){
  const ns=await p.evaluate(l=>BR.LV[l].steps.length,l);
  for(let k=0;k<ns;k++){await p.evaluate(([l,k])=>explain(l,k),[l,k]);await chk('ex'+l+'.'+k);
   for(let r=0;r<10;r++){const bt=await p.$$('#wd button:not([disabled])');if(bt.length){try{await bt[r%3===0?bt.length-1:Math.floor(Math.random()*bt.length)].click({timeout:800})}catch(e){}}}
   await chk('exw'+l+'.'+k);await shot('ex'+l+'-'+k)}
  await p.evaluate(l=>startQuiz(l),l);
  const n=await p.evaluate(()=>BR.S().qs.length);
  for(let q=0;q<n;q++){await chk('q'+l+'.'+q);if(q<2)await shot('q'+l+'-'+q);
   const Q=await p.evaluate(()=>{const S=BR.S(),x=S.qs[S.i];return {type:x.type,ans:x.ans,a1:x.a1,a2:x.a2,map:x.map,key:x.key}});
   const wrong=q%4===1;
   if(Q.type==='mc'){if(wrong){await p.click('.opt:not([data-v="'+Q.ans+'"])');await p.click('#bMain')}await p.click('.opt[data-v="'+Q.ans+'"]');await p.click('#bMain')}
   else if(Q.type==='num'){if(wrong){await p.fill('#nu',String(Q.ans+1));await p.click('#bMain')}await p.fill('#nu',String(Q.ans));await p.click('#bMain')}
   else if(Q.type==='frac'){if(wrong){await p.fill('#ft','99');await p.fill('#fd','7');await p.click('#bMain')}await p.fill('#ft',String(Q.ans.n));await p.fill('#fd',String(Q.ans.d));await p.click('#bMain')}
   else if(Q.type==='two'){if(wrong){await p.fill('#t1',String(Q.a1));await p.fill('#t2','99');await p.click('#bMain')}await p.fill('#t1',String(Q.a1));await p.fill('#t2',String(Q.a2));await p.click('#bMain')}
   else if(Q.type==='match'){for(let i=0;i<Q.map.length;i++){await p.click('.mt[data-l="'+i+'"]');await p.click('.mt[data-r="'+Q.map[i]+'"]')}}
   const lk=await p.evaluate(()=>BR.S().locked);if(!lk)bad.push('q'+l+'.'+q+' '+Q.key+' niet goed gerekend');
   await p.click('#bMain')}
  const t=await p.evaluate(()=>document.body.innerText);if(!/klaar!/.test(t))bad.push('niet klaar '+l);await chk('fin'+l);
 }
 console.log(W+'px',bad.length?bad.join('\n'):'OK, geen fouten');await b.close()})();
