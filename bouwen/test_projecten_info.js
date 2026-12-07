// Gebruik: in de map van de site "python3 -m http.server 8765", dan "node bouwen/test_projecten_info.js". Speelt alle verhalen en meldt vragen waarvan een getal uit de uitleg niet op het scherm staat (veel meldingen zijn tussenstappen die de leerling zelf uitrekent).
// Speelt elk verhaal (3 niveaus x seeds) en controleert per vraag of de getallen uit de uitleg op het scherm staan.
const {chromium}=require('playwright');
const SEEDS=(process.env.SEEDS||'11,222').split(',').map(Number);
const ONLY=process.env.ONLY?process.env.ONLY.split(','):null;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1000,height:900}});
const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('http://localhost:8765/projecten/verhalen.html');await p.waitForTimeout(500);
const ids=ONLY||await p.evaluate(()=>VK.VERHALEN.map(v=>v.id));
const report=[];
for(const id of ids)for(const niv of ['beginner','gevorderd','expert'])for(const seed of SEEDS){
 const r=await p.evaluate(async([id,niv,seed])=>{
  const sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const out={id,niv,seed,problemen:[],geenUitleg:[],nvragen:0,stappen:0};
  __vm.start(id,niv,seed);
  const app=document.getElementById('app');
  const txt=()=>app.innerText;
  const keyOf=g=>(g.tijd?'t':'n')+Math.round(g.v*100);
  for(let guard=0;guard<60;guard++){
   // interacties
   for(let rep=0;rep<6;rep++){
    let did=false;
    const kb=[...app.querySelectorAll('button.item:not([disabled])')];
    const klaarK=app.querySelector('button[data-act="kiesklaar"]');
    if(klaarK){ // kies min aantal: neem willekeurig maar deterministisch
      const k=klaarK.getAttribute('data-k'); const it=__vm.inter().find(x=>x.sleutel===k);
      const al=app.querySelectorAll('button.item.aan[data-k="'+k+'"]').length;
      if(al<it.min){const bs=[...app.querySelectorAll('button.item[data-k="'+k+'"]:not(.aan)')];const j=(seed+al*7)%bs.length;bs[j].click();did=true;}
      else{klaarK.click();did=true;}
    }
    const sk=app.querySelector('button[data-act="schuifklaar"]'); if(!did&&sk){sk.click();did=true;}
    const kn=app.querySelector('button[data-act="knop"]:not([disabled])'); if(!did&&kn){kn.click();did=true;}
    const pin=app.querySelector('button[data-act="pin"]:not([disabled])'); if(!did&&pin){pin.click();await sleep(700);did=true;}
    if(!did)break;
   }
   const open=__vm.open();
   const vrEl=[...app.querySelectorAll('.vraag:not(.is-ok):not(.is-shown)')];
   if(open.length&&vrEl.length){
     const el=vrEl[0]; const qid=el.id.slice(2); const q=open.find(x=>x.id===qid)||open[0];
     const before=txt(); (before.match(/[^\n]*dit verhaal[^\n]*/g)||[]).forEach(l=>{out.dv=out.dv||{};out.dv[l.slice(0,140)]=1;});
     const qtext=el.querySelector('.qt').innerText;
     // antwoord
     if(q.type==='mc'||q.type==='kies'){const bt=[...el.querySelectorAll('button.opt')].find(x=>x.getAttribute('data-v')===q.invoer)||el.querySelector('button.opt');bt.click();}
     else{const f=el.querySelector('form');if(q.type==='hm'){f.elements.u.value=q.invoer[0];f.elements.m.value=q.invoer[1];}else f.elements.v.value=q.invoer;f.requestSubmit();}
     await sleep(5);
     const el2=document.getElementById('q-'+qid);
     const uitEl=el2&&el2.querySelector('.uit'); const uit=uitEl?uitEl.innerText:'';
     out.nvragen++;
     if(!uit){out.geenUitleg.push({stap:__vm.stap(),q:qid,text:qtext.slice(0,140)});continue;}
     // nodig: getallen in uitleg die geen uitkomst zijn
     const zinnen=uit.replace(/([.!?;])\s+/g,'$1\n').split('\n');
     const zicht={}; VK.getallen(before).forEach(g=>zicht[keyOf(g)]=1);
     before.replace(/(\d+) uur(?: en (\d+) min)?/g,(m,a,c)=>{zicht['n'+(a*60+(+c||0))*100]=1;}); before.replace(/(\d+) min/g,(m,a)=>{zicht['n'+a*100]=1;});
     if(/kwartier/.test(before))zicht.n1500=1; if(/half uur/.test(before))zicht.n3000=1;
     const VASTE=[0,1,2,3,4,5,6,7,8,9,10,11,12,24,30,52,60,100,365,1000,0.5,50];
     const mis=[];
     const ansNums=[]; if(Array.isArray(q.invoer)){ansNums.push(+q.invoer[0],+q.invoer[1],(+q.invoer[0])*60+(+q.invoer[1]));} else if(typeof q.invoer==='string'){VK.getallen(q.invoer).forEach(g=>ansNums.push(g.v));}
     const basis=[...VK.getallen(qtext).map(g=>g.v),...VK.getallen(uit).filter(g=>zicht[keyOf(g)]).map(g=>g.v)];
     const eq=(a,b)=>Math.abs(a-b)<0.006;
     const resU=[]; zinnen.forEach(z=>{const re2=/(=|≈|\bdus\b|[Aa]fgerond|\bis\b|\bwordt\b)/g;let m2,gr2=-1;while((m2=re2.exec(z)))gr2=m2.index; if(gr2>-1)VK.getallen(z).forEach(g=>{if(g.pos>gr2)resU.push(g.v)});});
     const zu=VK.getallen(uit).filter(g=>zicht[keyOf(g)]||resU.some(r=>eq(r,g.v))).map(g=>g.v); basis.push(...resU,...zu);
     const subsum=v=>{const a=zu.slice(0,12);const n=a.length;for(let m=1;m<(1<<n);m++){let t=0;for(let i=0;i<n;i++)if(m&(1<<i))t+=a[i];if(eq(t,v))return true;}return false;};
     const afleid=v=>{ if(resU.some(r=>eq(r,v)))return true; if(subsum(v))return true; for(const a of basis){ if([a/100,1-a/100,1+a/100,a*1000,a/1000,a/60,Math.round(a/60*100)/100,a*60,a/2,a*a].some(x=>eq(x,v)))return true; } for(const a of basis){ if(eq(a%60,v)||eq(Math.floor(a/60),v))return true; for(const c of basis) if(eq(a*60+c,v))return true;} if(basis.some(a=>eq(100-a,v)||eq(100+a,v)))return true; for(const a of basis)for(const c of basis){ if(eq(a+c,v)||eq(a-c,v)||eq(a*c,v)||(c&&eq(a/c,v)))return true;} return false;};
     zinnen.forEach(z=>{let m,gr=-1;const re=/=|\bis\b|\bwordt\b/g;while((m=re.exec(z)))gr=m.index;
       VK.getallen(z).forEach(g=>{ if(gr>-1&&g.pos>gr)return; const k=keyOf(g); if(zicht[k])return; if(!g.tijd&&VASTE.includes(g.v))return; if(ansNums.some(a=>eq(a,g.v)))return; if(afleid(g.v))return; mis.push(g.s);});});
     if(mis.length)out.problemen.push({scherm:before.slice(-2500),stap:__vm.stap(),q:qid,mist:[...new Set(mis)],vraag:qtext.slice(0,160),uitleg:uit.slice(0,220)});
     continue;
   }
   const vb=document.getElementById('volgende');
   if(vb.disabled){ if(__vm.stap()>=0&&!open.length){out.vast=__vm.stap();} break;}
   vb.click(); out.stappen++; await sleep(5);
  }
  return out;
 },[id,niv,seed]);
 report.push(r);
 const n=r.problemen.length; if(n||r.vast!=null) console.log(id,niv,seed,'problemen',n,'vast',r.vast,'zonder uitleg',r.geenUitleg.length);
}
require('fs').writeFileSync(process.env.OUT||'/home/claude/werk/rapport.json',JSON.stringify(report,null,1));
console.log('verhalen',ids.length,'runs',report.length,'vragen',report.reduce((s,r)=>s+r.nvragen,0),'problemen',report.reduce((s,r)=>s+r.problemen.length,0),'errors',errs.slice(0,5));
await b.close();})();
