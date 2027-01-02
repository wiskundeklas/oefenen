// Gebruik: in de map van de site "python3 -m http.server 8765", dan "node bouwen/test_voortgang.js".
// Speelt Google na (docent-script.txt met een nep-Sheet) en test: les, project, dubbele berichten, oude dagen, docentpagina.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),vm=require('vm');
function Blad(){const R=[];const B={R,getLastRow:()=>{let n=R.length;while(n&&R[n-1].every(c=>c===''))n--;return n},appendRow:a=>{R[B.getLastRow()]=a.slice()},setFrozenRows(){},getMaxRows:()=>1e6,insertRowsAfter(){},deleteRows:(r,n)=>R.splice(r-1,n),
 getRange(r,c,h,w){if(typeof r==='string')return{setNumberFormat(){}};h=h||1;w=w||1;if(r<1)throw Error('rij');const g={setNumberFormat(){},getValues:()=>Array.from({length:h},(_,i)=>Array.from({length:w},(_,j)=>{const x=R[r-1+i];return x&&x[c-1+j]!=null?x[c-1+j]:''})),getValue:()=>g.getValues()[0][0],setValues(v){v.forEach((y,i)=>{const q=R[r-1+i]||(R[r-1+i]=[]);y.forEach((z,j)=>q[c-1+j]=z)})},setValue:v=>g.setValues([[v]]),clearContent(){g.setValues(Array.from({length:h},()=>Array(w).fill('')))}};return g}};return B}
const bl={},cache={};const cx=vm.createContext({console,SpreadsheetApp:{getActiveSpreadsheet:()=>({getSheetByName:n=>bl[n]||null,insertSheet:n=>bl[n]=Blad()}),flush(){}},LockService:{getScriptLock:()=>({waitLock(){},tryLock:()=>true,releaseLock(){}})},CacheService:{getScriptCache:()=>({get:k=>cache[k]||null,put:(k,v)=>cache[k]=v})},ContentService:{MimeType:{JSON:1},createTextOutput:t=>({t,setMimeType(){return this}})}});
vm.runInContext(fs.readFileSync(__dirname+'/../docent-script.txt','utf8').replace("WACHTWOORD = ''","WACHTWOORD = 'test-code-9'"),cx);
let n=0;const srv=http.createServer((q,r)=>{let b='';q.on('data',x=>b+=x);q.on('end',()=>{n++;r.setHeader('Access-Control-Allow-Origin','*');r.end(cx.doPost({postData:{contents:b}}).t)})}).listen(8799);
const H='http://localhost:8765/',ok=(t,x)=>{console.log((x?'goed  ':'FOUT  ')+t);if(!x)process.exitCode=1};
(async()=>{const b=await chromium.launch(),err=[];const c=await b.newContext({viewport:{width:360,height:780}});await c.addInitScript(()=>{window.WK_TEST_SERVER='http://localhost:8799/'});
const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));const nul=()=>p.evaluate(()=>localStorage.setItem('wk-laatst-v1','0'));
const haal=(v,t)=>JSON.parse(cx.doPost({postData:{contents:JSON.stringify({doe:'docent',ww:'test-code-9',van:v,tot:t})}}).t).rijen;
await p.goto(H+'index.html');await p.waitForSelector('.wkd');await p.screenshot({path:'/tmp/v1.png'});await p.fill('#wkn','=Noor');await p.fill('#wkk','1 a');await p.click('.wkd .hoofd');await p.waitForTimeout(900);
ok('ingelogd',(await p.innerText('.wkknop'))==='Noor · 1A');let d=haal();ok('direct in de lijst '+JSON.stringify(d),d.length===1&&d[0].naam==='Noor'&&d[0].klas==='1A'&&d[0].k===1);
await p.goto(H+'rekenles-tijd.html');await p.waitForTimeout(300);ok('les vraagt geen naam',await p.locator('.wkd').count()===0&&await p.locator('.lvb').count()>0);
await p.evaluate(()=>{const k='rekenles-tijd-v1',o=JSON.parse(localStorage.getItem(k));o.lv={0:{done:true,pts:4,n:1,qn:5}};localStorage.setItem(k,JSON.stringify(o));const t=JSON.parse(localStorage.getItem('wk-dagen-v1'));t[Object.keys(t)[0]].s=300;localStorage.setItem('wk-dagen-v1',JSON.stringify(t));localStorage.setItem('wk-gezien-v1',String(Date.now()-36e5))});await nul();
await p.goto(H+'projecten/verhalen.html');await p.waitForTimeout(400);await nul();await p.goto(H+'index.html');await p.waitForTimeout(400);d=haal();
ok('2 keer, 5 min, 5 oefeningen, niets dubbel '+JSON.stringify(d),d.length===1&&d[0].k===2&&d[0].m===5&&d[0].o===5&&d[0].l['rekenles-tijd-v1']===1);
const nu=d[0].d;
// uitloggen, dan een ander op hetzelfde apparaat
await p.click('.wkknop');await p.click('.wkd [data-x=weg]');await p.waitForTimeout(900);ok('uitgelogd en leeg',await p.evaluate(()=>!localStorage.getItem('wk-leerling-v1')&&!localStorage.getItem('rekenles-tijd-v1')));
await p.click('.wkknop');await p.fill('#wkn','Sam');await p.fill('#wkk','1B');await p.click('.wkd .hoofd');await p.waitForTimeout(900);d=haal();ok('twee leerlingen apart',d.length===2&&d.find(x=>x.naam==='Noor').m===5&&d.find(x=>x.naam==='Sam').m===0);
ok('niet breder dan scherm',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:'/tmp/v2.png'});
// zonder naam, via een directe link naar een les
const c2=await b.newContext({viewport:{width:1280,height:900}});await c2.addInitScript(()=>{window.WK_TEST_SERVER='http://localhost:8799/'});const q=await c2.newPage();q.on('pageerror',e=>err.push(e.message));
await q.goto(H+'rekenles-plus.html');await q.click('.wkd [data-x=later]');await q.fill('#nmi','Privenaam');await q.click('#go');await q.evaluate(()=>{const t={};const d=new Date();t[d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)]={s:120,o:0,k:1,l:{},a:'zzz'};localStorage.setItem('wk-dagen-v1',JSON.stringify(t))});
await q.goto(H+'index.html');await q.waitForTimeout(400);d=haal();ok('zonder naam telt mee, naam blijft thuis',d.length===3&&d.some(x=>!x.naam&&x.m===2)&&!/Privenaam/.test(JSON.stringify(bl.Berichten.R)));
// oude dagen
const oud=new Date(Date.now()-20*864e5).toISOString().slice(0,10);for(let i=0;i<1000;i++){bl.Berichten.R.push([oud,'nx'+i,i%2?'Kim':'',i%2?'2C':'',1,3,4,'{"rekenles-tijd-v1":1}']);if(i<50)bl.Berichten.R.push([oud,'nx1','Kim','2C',1,2,2,'{}'])}
d=haal();const kim=d.find(x=>x.naam==='Kim'),zn=d.find(x=>!x.naam&&x.d===oud);ok('oude dag samengevat',kim.k===500&&kim.m===1500&&kim.n===1&&zn.n===500&&bl.Bewaard.R.length===3&&!bl.Berichten.R.some(r=>r[0]===oud));ok('nog een keer gelijk',JSON.stringify(haal())===JSON.stringify(d));ok('tussen twee datums',haal(oud,oud).length===2&&haal(nu,nu).length===3);
// docentpagina
await q.goto(H+'docent.html');await q.fill('#ww','fout');await q.click('.hoofd');await q.waitForSelector('.fout');ok('foute code geweigerd',/niet goed/.test(await q.innerText('.fout')));
await q.fill('#ww','test-code-9');await q.click('.hoofd');await q.waitForSelector('.tegels');ok('7 dagen: 3 bezoeken',/Bezoeken\s*3/.test(await q.innerText('.tegels')));
await q.fill('#van',oud);await q.waitForTimeout(400);ok('zelf datum kiezen',/Kim/.test(await q.innerText('table')));await q.fill('#zk','noo');ok('zoek op naam',/Noor/.test(await q.innerText('table'))&&!/Kim/.test(await q.innerText('table')));
await q.click('.naam');ok('details',/Keer ingelogd\s*2/.test(await q.innerText('.tegels'))&&/Tijd: klokkijken/.test(await q.innerText('#uitkomst')));
await q.click('#weg');await q.click('#weg');await q.waitForTimeout(500);ok('naam verwijderd',!/Noor/.test(JSON.stringify(bl.Berichten.R)));ok('code niet onthouden',await q.evaluate(()=>!localStorage.getItem('wk-docent')));
await q.goto('about:blank');await q.goto(H+'docent.html#voorbeeld');await q.screenshot({path:'/tmp/v3.png',fullPage:true});
await p.goto(H+'docent.html#voorbeeld');for(const t of ['ll','dag','les']){await p.click('[data-t='+t+']');ok('telefoon '+t,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}await p.screenshot({path:'/tmp/v4.png'});
const r=await (await b.newContext()).newPage();r.on('pageerror',e=>err.push(e.message));const voor=n;await r.goto(H+'index.html');await r.waitForTimeout(300);ok('staat uit zonder link',await r.locator('.wkd,.wkknop').count()===0&&n===voor);await r.goto(H+'docent.html');ok('stappenplan',/Zo zet je het aan/.test(await r.innerText('#app')));
ok('geen fouten '+err.slice(0,3),!err.length);await b.close();srv.close()})().catch(e=>{console.log('FOUT',e.message);process.exit(1)});
