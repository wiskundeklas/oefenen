// Gebruik: in de map van de site "python3 -m http.server 8765", dan "node bouwen/test_voortgang.js".
// Speelt Google na (docent-script.txt met een nep-Sheet) en test: inloggen, les, project, docentpagina, uitloggen.
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),vm=require('vm');
function Blad(){const R=[];const B={R,getLastRow:()=>{let n=R.length;while(n&&R[n-1].every(c=>c===''))n--;return n},appendRow:a=>{R[B.getLastRow()]=a.slice()},setFrozenRows(){},deleteRow:r=>R.splice(r-1,1),
 getRange(r,c,h,w){if(typeof r==='string')return{setNumberFormat(){}};h=h||1;w=w||1;if(r<1)throw Error('rij');const g={getValues:()=>Array.from({length:h},(_,i)=>Array.from({length:w},(_,j)=>{const x=R[r-1+i];return x&&x[c-1+j]!=null?x[c-1+j]:''})),getValue:()=>g.getValues()[0][0],setValues(v){v.forEach((y,i)=>{const q=R[r-1+i]||(R[r-1+i]=[]);y.forEach((z,j)=>q[c-1+j]=z)})},setValue:v=>g.setValues([[v]]),clearContent(){g.setValues(Array.from({length:h},()=>Array(w).fill('')))}};return g}};return B}
const bl={},cache={};const cx=vm.createContext({console,SpreadsheetApp:{getActiveSpreadsheet:()=>({getSheetByName:n=>bl[n]||null,insertSheet:n=>bl[n]=Blad()}),flush(){}},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},CacheService:{getScriptCache:()=>({get:k=>cache[k]||null,put:(k,v)=>cache[k]=v})},ContentService:{MimeType:{JSON:1},createTextOutput:t=>({t,setMimeType(){return this}})}});
vm.runInContext(fs.readFileSync(__dirname+'/../docent-script.txt','utf8').replace("WACHTWOORD = ''","WACHTWOORD = 'test-code-9'"),cx);
let n=0;const srv=http.createServer((q,r)=>{let b='';q.on('data',x=>b+=x);q.on('end',()=>{n++;r.setHeader('Access-Control-Allow-Origin','*');r.end(cx.doPost({postData:{contents:b}}).t)})}).listen(8799);
const H='http://localhost:8765/',ok=(t,x)=>{console.log((x?'goed  ':'FOUT  ')+t);if(!x)process.exitCode=1};
(async()=>{const b=await chromium.launch(),err=[];const c=await b.newContext({viewport:{width:360,height:780}});await c.addInitScript(()=>{window.WK_TEST_SERVER='http://localhost:8799/'});
const p=await c.newPage();p.on('pageerror',e=>err.push(e.message));
await p.goto(H+'index.html');await p.waitForSelector('.wkd');await p.screenshot({path:'/tmp/v1.png'});
await p.fill('#wkn','=Noor');await p.fill('#wkk','1 a');await p.click('.wkd .hoofd');await p.waitForLoadState();await p.waitForTimeout(700);
ok('ingelogd',(await p.innerText('.wkknop'))==='Noor · 1A');ok('rij in de Sheet',bl.Leerlingen.R[1][0]==='Noor'&&bl.Leerlingen.R[1][1]==='1A');
ok('niet breder dan scherm',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await p.screenshot({path:'/tmp/v2.png'});
await p.goto(H+'rekenles-tijd.html');await p.waitForTimeout(300);ok('les vraagt geen naam',await p.locator('#nmi').count()===0&&await p.locator('.lvb').count()>0);
await p.evaluate(()=>{const k='rekenles-tijd-v1',o=JSON.parse(localStorage.getItem(k));o.lv={0:{done:true,pts:4,n:1,qn:5}};localStorage.setItem(k,JSON.stringify(o));localStorage.setItem('wk-laatst-v1','0');const t=JSON.parse(localStorage.getItem('wk-dagen-v1'));t[Object.keys(t)[0]].s+=300;localStorage.setItem('wk-dagen-v1',JSON.stringify(t))});
await p.goto(H+'projecten/verhalen.html');await p.waitForTimeout(800);
let v=JSON.parse(bl.Leerlingen.R[1][4]);ok('les opgeslagen '+JSON.stringify(v),v['rekenles-tijd-v1']&&v['rekenles-tijd-v1'].p===80&&v['rekenles-tijd-v1'].g===25);
ok('minuten en oefeningen '+bl.Dagen.R[1],bl.Dagen.R.length===2&&bl.Dagen.R[1][3]===5&&bl.Dagen.R[1][4]===5);
await p.evaluate(()=>{const o={niveau:'gevorderd',huidig:{id:'pretpark',ans:{a:{ok:1},b:{shown:1}}},best:{},voortgang:{pretpark:{gedaan:50,goed:60}}};localStorage.setItem('verhalenmaker-v1',JSON.stringify(o));localStorage.setItem('wk-laatst-v1','0')});
await p.goto(H+'index.html');await p.waitForTimeout(600);v=JSON.parse(bl.Leerlingen.R[1][4]);ok('project opgeslagen',v['p:pretpark']&&v['p:pretpark'].p===60);ok('oefeningen nu 7 '+JSON.stringify(bl.Dagen.R),bl.Dagen.R[1][4]===7&&bl.Dagen.R[1][3]===5);
// zonder naam
const c2=await b.newContext({viewport:{width:1280,height:800}});await c2.addInitScript(()=>{window.WK_TEST_SERVER='http://localhost:8799/'});const q=await c2.newPage();q.on('pageerror',e=>err.push(e.message));
await q.goto(H+'index.html');await q.click('.wkd [data-x=later]');await q.evaluate(()=>{localStorage.setItem('wk-laatst-v1','0');const t=JSON.parse(localStorage.getItem('wk-dagen-v1'));t[Object.keys(t)[0]].s=90;localStorage.setItem('wk-dagen-v1',JSON.stringify(t))});await q.goto(H+'rekenles-plus.html');await q.waitForTimeout(600);ok('bezoeker zonder naam telt mee',bl.Dagen.R.length===3&&bl.Dagen.R[2][1]==='zonder naam'&&bl.Leerlingen.R.length===2);
// docent
await q.goto(H+'docent.html');await q.fill('#ww','fout');await q.click('.hoofd');await q.waitForSelector('.fout');ok('foute code geweigerd',/niet goed/.test(await q.innerText('.fout')));
await q.fill('#ww','test-code-9');await q.click('.hoofd');await q.waitForSelector('.tegels');ok('bezoekers vandaag 2',/Bezoekers vandaag\s*2/.test(await q.innerText('.tegels')));
await q.click('[data-t=ll]');ok('leerling in de lijst',/Noor/.test(await q.innerText('table')));await q.click('.naam');ok('details',/Tijd: klokkijken/.test(await q.innerText('table'))&&/Pretparkdag/.test(await q.innerText('table')));
await q.click('#weg');await q.click('#weg');await q.waitForSelector('.tegels');await q.waitForTimeout(300);ok('leerling verwijderd',!/noor/i.test(JSON.stringify(bl.Leerlingen.R)+JSON.stringify(bl.Dagen.R)));
await q.goto('about:blank');await q.goto(H+'docent.html#voorbeeld');await q.screenshot({path:'/tmp/v3.png',fullPage:true});await q.click('[data-t=ll]');await q.screenshot({path:'/tmp/v4.png'});
await p.goto('about:blank');await p.goto(H+'docent.html#voorbeeld');for(const t of ['dag','ll','les']){await p.click('[data-t='+t+']');ok('telefoon '+t,await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))}
// uitloggen
await p.goto(H+'index.html');await p.click('.wkknop');await p.click('.wkd [data-x=weg]');await p.waitForTimeout(900);ok('uitgelogd en leeg',await p.evaluate(()=>!localStorage.getItem('wk-leerling-v1')&&!localStorage.getItem('rekenles-tijd-v1')));
// uit: geen server
const c3=await b.newContext(),r=await c3.newPage();r.on('pageerror',e=>err.push(e.message));const voor=n;await r.goto(H+'index.html');await r.waitForTimeout(500);ok('staat uit zonder link',await r.locator('.wkknop,.wkd').count()===0&&n===voor);await r.goto(H+'docent.html');ok('stappenplan',/Zo zet je het aan/.test(await r.innerText('#app')));await r.screenshot({path:'/tmp/v5.png',fullPage:true});
ok('geen fouten '+err.slice(0,3),!err.length);await b.close();srv.close()})().catch(e=>{console.log('FOUT',e.message);process.exit(1)});
