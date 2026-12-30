// Gebruik: in de map van de site "python3 -m http.server 8765", dan "node bouwen/test_projecten_advies.js alle". Speelt elk verhaal en laat het advies op de laatste pagina zien.
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const err=[];
const p=await b.newPage({viewport:{width:360,height:800}});p.on('pageerror',e=>err.push(e.message));p.on('dialog',d=>d.accept());
await p.goto('http://localhost:8765/projecten/verhalen.html');
const run=(id,niv,seed,mode)=>p.evaluate(async([id,niv,seed,mode])=>{const sl=ms=>new Promise(r=>setTimeout(r,ms));__vm.start(id,niv,seed);const app=document.getElementById('app');let guard=0,n=0;
 while(guard++<900){const st=__vm.stap();const v=document.getElementById('volgende');
  const kk=app.querySelector('[data-act=kiesklaar]');if(kk){const it=__vm.inter().find(x=>x.sleutel===kk.dataset.k);if(app.querySelectorAll('.item.aan[data-k="'+kk.dataset.k+'"]').length<it.min)app.querySelector('.item:not(.aan)[data-k="'+kk.dataset.k+'"]').click();else kk.click();continue}
  const sk=app.querySelector('[data-act=schuifklaar],[data-act=knop]:not([disabled])');if(sk){sk.click();continue}
  const pin=app.querySelector('[data-act=pin]:not([disabled])');if(pin){pin.click();await sl(690);continue}
  const q=__vm.open()[0];if(q){n++;const el=document.getElementById('q-'+q.id);const fout=mode==='fout'||(mode==='tijd'&&(q.type==='time'||q.type==='hm'));
   if(q.type==='mc'||q.type==='kies'){const o=[...el.querySelectorAll('.opt:not([disabled])')];const w=o.find(x=>x.dataset.v!==String(q.invoer)&&!x.classList.contains('bad'));((fout&&q.type==='mc'&&w)||o.find(x=>x.dataset.v===String(q.invoer))||o[0]).click()}
   else{const f=el.querySelector('form');if(q.type==='hm'){f.elements.u.value=fout?'99':q.invoer[0];f.elements.m.value=fout?'1':q.invoer[1]}else f.elements.v.value=fout?(q.type==='time'?'03:03':'98765'):q.invoer;f.requestSubmit()}continue}
  if(v.disabled)break;v.click()}
 return {n,stap:__vm.stap(),adv:(app.querySelector('.advies')||{}).innerText,href:[...app.querySelectorAll('.advknop')].map(a=>a.getAttribute('href')),of:document.documentElement.scrollWidth}},[id,niv,seed,mode]);
const ids=await p.evaluate(()=>VK.VERHALEN.map(v=>v.id));
const alle=process.argv[2]==='alle';let k=0;
for(const id of alle?ids:['pretpark','natuurijs','vliegen'])for(const mode of alle?['fout']:['fout','tijd','goed']){const niv=['beginner','gevorderd','expert'][k++%3];const r=await run(id,niv,7,mode);console.log(id,niv,mode,r.stap,r.n,'breed',r.of,JSON.stringify(r.adv||'GEEN').slice(0,alle?210:600),r.href.join(' '));if(!alle&&mode!=='goed'){await p.evaluate(()=>document.querySelector('.advies').scrollIntoView());await p.screenshot({path:'/tmp/e_'+id+'_'+mode+'.png'})}}
console.log('fouten',err.slice(0,5));await b.close()})()
