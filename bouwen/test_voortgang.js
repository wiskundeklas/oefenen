// Gebruik: in de map van de site "python3 -m http.server 8765", dan "node bouwen/test_voortgang.js".
// Speelt Google na (docent-script.txt met een nep-Sheet) en test: les, project, dubbele berichten, oude dagen, docentpagina.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),vm=require('vm');
function Blad(){const R=[];const B={R,getLastRow:()=>{let n=R.length;while(n&&R[n-1].every(c=>c===''))n--;return n},appendRow:a=>{R[B.getLastRow()]=a.slice()},setFrozenRows(){},deleteRows:(r,n)=>R.splice(r-1,n),
 getRange(r,c,h,w){if(typeof r==='string')return{setNumberFormat(){}};h=h||1;w=w||1;if(r<1)throw Error('rij');const g={getValues:()=>Array.from({length:h},(_,i)=>Array.from({length:w},(_,j)=>{const x=R[r-1+i];return x&&x[c-1+j]!=null?x[c-1+j]:''})),getValue:()=>g.getValues()[0][0],setValues(v){v.forEach((y,i)=>{const q=R[r-1+i]||(R[r-1+i]=[]);y.forEach((z,j)=>q[c-1+j]=z)})},setValue:v=>g.setValues([[v]]),clearContent(){g.setValues(Array.from({length:h},()=>Array(w).fill('')))}};return g}};return B}
const bl={},cache={};const cx=vm.createContext({console,SpreadsheetApp:{getActiveSpreadsheet:()=>({getSheetByName:n=>bl[n]||null,insertSheet:n=>bl[n]=Blad()}),flush(){}},LockService:{getScriptLock:()=>({waitLock(){},tryLock:()=>true,releaseLock(){}})},CacheService:{getScriptCache:()=>({get:k=>cache[k]||null,put:(k,v)=>cache[k]=v})},ContentService:{MimeType:{JSON:1},createTextOutput:t=>({t,setMimeType(){return this}})}});
vm.runInContext(fs.readFileSync(__dirname+'/../docent-script.txt','utf8').replace("WACHTWOORD = ''","WACHTWOORD = 'test-code-9'"),cx);
let n=0;const srv=http.createServer((q,r)=>{let b='';q.on('data',x=>b+=x);q.on('end',()=>{n++;r.setHeader('Access-Control-Allow-Origin','*');r.end(cx.doPost({postData:{contents:b}}).t)})}).listen(8799);
const H='http://localhost:8765/',ok=(t,x)=>{console.log((x?'goed  ':'FOUT  ')+t);if(!x)process.exitCode=1};
(async()=>{const b=await chromium.launch(),err=[];const c=await b.newContext({viewport:{width:360,height:780}});await c.addInitScript(()=>{window.WK_TEST_SERVER='http://localhost:8799/'});
const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));const nul=()=>p.evaluate(()=>localStorage.setItem('wk-laatst-v1','0'));
const haal=()=>JSON.parse(cx.doPost({postData:{contents:JSON.stringify({doe:'docent',ww:'test-code-9'})}}).t).dagen;
await p.goto(H+'index.html');await p.waitForTimeout(300);ok('geen naam gevraagd',await p.locator('.wkd').count()===0);
await p.goto(H+'rekenles-tijd.html');ok('kort bezoek telt niet',n===0);
await p.evaluate(()=>{const k='rekenles-tijd-v1',o={name:'Geheimenaam',lv:{0:{done:true,pts:4,n:1,qn:5}}};localStorage.setItem(k,JSON.stringify(o));o.lv[1]={done:true,pts:5,n:1,qn:5};localStorage.setItem(k,JSON.stringify(o));const t=JSON.parse(localStorage.getItem('wk-dagen-v1'));t[Object.keys(t)[0]].s=300;localStorage.setItem('wk-dagen-v1',JSON.stringify(t))});
await p.goto(H+'projecten/verhalen.html');await p.waitForTimeout(400);let d=haal();
ok('1 bezoeker, 5 min, 10 oefeningen, les 1 keer '+JSON.stringify(d),d.length===1&&d[0].n===1&&d[0].m===5&&d[0].o===10&&d[0].l['rekenles-tijd-v1']===1);
await p.evaluate(()=>localStorage.setItem('verhalenmaker-v1',JSON.stringify({niveau:'gevorderd',huidig:{id:'pretpark',ans:{a:{ok:1},b:{shown:1}}},best:{}})));await nul();
await p.goto(H+'index.html');await p.waitForTimeout(400);await nul();await p.goto(H+'rekenles-tijd.html');await p.waitForTimeout(400);d=haal();
ok('project erbij, niets dubbel',d[0].n===1&&d[0].o===12&&d[0].m===5&&d[0].l['p:pretpark']===1);ok('geen naam verstuurd',!/Geheimenaam/.test(JSON.stringify(bl.Berichten.R)));
// oude dagen worden samengevat; veel apparaten
const oud=new Date(Date.now()-20*864e5).toISOString().slice(0,10),nu=d[0].d;for(let i=0;i<2000;i++){bl.Berichten.R.push([i%2?oud:nu,'nx'+i,3,4,'{"rekenles-tijd-v1":1}']);if(i<50)bl.Berichten.R.push([oud,'nx1',2,2,'{}'])}
d=haal();ok('oude dag samengevat',d[0].n===1000&&d[0].m===3000&&bl['Per dag'].R.length===2&&!bl.Berichten.R.some(r=>r[0]===oud));ok('vandaag klopt',d[1].n===1001&&d[1].o===4012);ok('nog een keer gelijk',JSON.stringify(haal())===JSON.stringify(d));
const q=await (await b.newContext({viewport:{width:1280,height:900}})).newPage();q.on('pageerror',e=>err.push(e.message));await q.addInitScript(()=>{window.WK_TEST_SERVER='http://localhost:8799/'});
await q.goto(H+'docent.html');await q.fill('#ww','fout');await q.click('.hoofd');await q.waitForSelector('.fout');ok('foute code geweigerd',/niet goed/.test(await q.innerText('.fout')));
await q.fill('#ww','test-code-9');await q.click('.hoofd');await q.waitForSelector('.tegels');ok('docentpagina',/1\.001/.test(await q.innerText('.tegels'))&&/Tijd: klokkijken/.test(await q.innerText('#app')));await q.click('[data-p="0"]');ok('alles',/2\.001/.test(await q.innerText('.tegels')));
await q.goto('about:blank');await q.goto(H+'docent.html#voorbeeld');await q.screenshot({path:'/tmp/v3.png',fullPage:true});
await p.goto(H+'docent.html#voorbeeld');for(const t of [1,7,30,0]){await p.click('[data-p="'+t+'"]');ok('telefoon '+t,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
const r=await (await b.newContext()).newPage();r.on('pageerror',e=>err.push(e.message));const voor=n;await r.goto(H+'rekenles-tijd.html');ok('staat uit zonder link',await r.evaluate(()=>!localStorage.getItem('wk-dagen-v1'))&&n===voor);await r.goto(H+'docent.html');ok('stappenplan',/Zo zet je het aan/.test(await r.innerText('#app')));
ok('geen fouten '+err.slice(0,3),!err.length);await b.close();srv.close()})().catch(e=>{console.log('FOUT',e.message);process.exit(1)});
