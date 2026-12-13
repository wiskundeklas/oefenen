/* ---------- vragen: tafels ---------- */
const tq=(a,t,o)=>numQ(Object.assign({key:'tf'+a+'x'+t,tag:t,text:'<div class="bigv">'+a+' × '+t+' = ?</div>',say:a+' keer '+t,ans:a*t,ex:'24',tip:TT[t](a)},o||{}));
/* zet de sommen door elkaar: nooit twee keer dezelfde tafel achter elkaar */
function mixG(G){const out=[];let last=null;
  for(;;){const ks=Object.keys(G).filter(k=>G[k].length);if(!ks.length)break;let c=ks.filter(k=>k!==last);if(!c.length)c=ks;
    const mx=Math.max(...c.map(k=>G[k].length)),top=c.filter(k=>G[k].length>=mx-1),k=pick(top);out.push(G[k].pop());last=k}
  return out}
/* onderdeel 1: 60 verschillende sommen, van elke tafel 6 */
function gen60(){const G={};TAF.forEach(t=>{G[t]=shuffle(TAF.slice()).slice(0,6).map(a=>tq(a,t))});return mixG(G)}
/* onderdeel 2: van elke moeilijke tafel 10 sommen (1 × t tot en met 10 × t), tafel na tafel */
function genExtra(){const P=extraPlan();
  if(P.why==='zwak'||P.why==='meeste')return [].concat(...P.T.map(t=>shuffle(TAF.slice()).map(a=>tq(a,t,{key:'ex'+a+'x'+t,text:'<div class="note center">Extra oefenen: tafel van '+t+'</div><div class="bigv">'+a+' × '+t+' = ?</div>'}))));
  const L=[];P.T.forEach(t=>shuffle([3,4,6,7,8,9]).slice(0,3).forEach(a=>L.push(tq(a,t))));return shuffle(L).slice(0,10)}
const M={taf:()=>tq(ri(2,10),ri(2,10))};
const mk=plan=>()=>build(plan,t=>M[t]());
