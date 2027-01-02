/* Voortgang van de leerling naar de docent (docent.html).
   De leerling schrijft een keer de voornaam en de klas op. Daarna gaat per les naar de Google Sheet van de docent:
   hoeveel gedaan, hoeveel goed, de toets en hoe vaak. Per dag ook: hoeveel minuten en hoeveel oefeningen.
   Zonder naam gaat alleen het aantal minuten en oefeningen mee, met een willekeurig nummer van het apparaat.
   Lezen kan alleen de docent, met het wachtwoord.
   Doet niets zolang SERVER leeg is. Hier komt de link van de web-app (zie docent-script.txt). */
(function(w){
  'use strict';
  var SERVER='';
  var NAMEN={'wiskunde-hoeken-tekenen-55-v1':'5.5 Hoeken tekenen','wiskunde-overal-56-v2':'5.6 Wiskunde is overal','wiskunde-videodeurbel-56-v1':'5.6 De videodeurbel (oude versie)','rekenles-breuken-wat-v1':'Wat is een breuk?','rekenles-breuken-vergelijken-v1':'Breuken vergelijken','rekenles-breuken-plus-v2':'Breuken plus','rekenles-breuken-min-v2':'Breuken min','rekenles-tafels-v1':'Tafels','rekenles-keer-v2':'Keer onder elkaar','rekenles-min-v2':'Min','wiskunde-recht-scherp-stomp-v2':'5.2 Recht, scherp en stomp','wiskunde-kompasroos-v2':'5.3 De kompasroos','wiskunde-hoeken-meten-v2':'5.4 Hoeken meten','wiskunde-hoeken-51-v2':'5.1 Hoeken','rekenles-breuken-v1':'Breuken','rekenles-breuken-keer-v2':'Breuken keer','rekenles-breuken-keer-regels-v1':'Breuken keer (2 regels)','rekenles-breuken-vereenvoudigen-v1':'Breuken vereenvoudigen','rekenles-breuken-delen-v2':'Breuken delen','wiskunde-hoeken51-v1':'Hoeken','wiskunde-hoeken-v1':'Lijnen en hoeken','rekenles-getallen-v1':'Getallen / Plus en min / Keer en delen','rekenles-kommagetallen-v1':'Kommagetallen','rekenles-procenten-handig-v1':'Procenten 1: handige procenten','rekenles-procenten-tabel-v1':'Procenten 2: de verhoudingstabel','rekenles-procenten-korting-v1':'Procenten 3: korting en prijsverhoging','rekenles-geld-v1':'Geld','rekenles-tijd-v1':'Tijd: klokkijken en hoe lang duurt het?','rekenles-temperatuur-v1':'Temperatuur','rekenles-meten-v1':'Meten','rekenles-tabellen-grafieken-v1':'Tabellen en grafieken','rekenles-getallen-v2':'Getallen en getalgevoel','rekenles-plus-v1':'Plus','rekenles-min-v1':'Min','rekenles-keer-v1':'Keer','rekenles-delen-v1':'Delen','rekenles-komma-plus-v1':'Kommagetallen plus','rekenles-komma-min-v1':'Kommagetallen min','rekenles-komma-verschuiven-v1':'Komma verschuiven','rekenles-komma-keer-v1':'Kommagetallen keer','rekenles-komma-delen-v1':'Kommagetallen delen','rekenles-breuken-plus-v1':'Breuken plus (oude versie)','rekenles-breuken-min-v1':'Breuken min (oude versie)'};
  var PROJ={"dag-als-student": "1. Een dag als student", "koningsdag": "2. Vrijmarkt op Koningsdag", "pretpark": "3. Pretparkdag met de klas", "bioscoop": "4. Filmavond met vrienden", "concert": "5. Je eerste concert", "escaperoom": "6. Escape room met vrienden", "stad": "7. Dagje stad met het OV", "zakgeld": "8. Zakgeld en sparen voor een nieuwe telefoon", "bijbaantje": "9. Je eerste bijbaantje", "sneakers": "10. Sneakers in de uitverkoop", "gamemunten": "11. Game en spelmunten", "blackfriday": "12. Black Friday: is het echt korting?", "verjaardag": "13. Je verjaardag vieren", "bakken": "14. Bakken voor het goede doel", "pizza": "15. Pizza-avond", "schoolkamp": "16. Op schoolkamp", "onderneming": "17. Je eigen mini-bedrijf", "fatbike": "18. Een e-bike of fatbike?", "strand": "19. Fietstocht naar het strand", "huisdier": "20. Een huisdier", "kamer": "21. Je kamer opknappen", "energie": "22. Energie en water thuis", "sporttoernooi": "23. Toernooi met je sportclub", "viraal": "24. Je video gaat viraal", "abonnement": "25. Het beste abonnement", "buitenland": "26. Op vakantie naar het buitenland", "cadeaus": "27. Lootjes trekken: het perfecte cadeau", "zwembad": "28. Zwemmen: wat is voordeliger?", "tweedehands": "29. Online verkopen: wat hou je echt over?", "koken": "30. Koken voor een groep", "streaming": "31. Muziek en series: welk abonnement?", "sportdag": "32. De sportdag organiseren", "natuurijs": "33. Schaatsen op natuurijs", "speurtocht": "34. Speurtocht met kaart en kompas", "vliegen": "35. Met het vliegtuig naar familie", "schoolfeest": "36. Het schoolfeest organiseren", "moestuin": "37. Moestuin op school", "sponsorloop": "38. Sponsorloop voor een goed doel", "enquete": "39. Een enquête in je klas", "verhuizen": "40. Je gezin gaat verhuizen"};
  var SZ={'wiskunde-hoeken-tekenen-55-v1':[5,5],'wiskunde-overal-56-v2':[5,5],'wiskunde-videodeurbel-56-v1':[5,5,5,5],'rekenles-breuken-wat-v1':[10,10,10],'rekenles-breuken-vergelijken-v1':[10,10,10],'rekenles-breuken-plus-v2':[6,8,8,8],'rekenles-breuken-min-v2':[6,8,8,8],'rekenles-tafels-v1':[60,10],'rekenles-keer-v2':[10,10],'rekenles-min-v2':[10,10],'wiskunde-recht-scherp-stomp-v2':[5,5,5,5],'wiskunde-kompasroos-v2':[5,5,5,5],'wiskunde-hoeken-meten-v2':[5,5,5,5],'wiskunde-hoeken-51-v2':[6,6,6],'rekenles-breuken-keer-v2':[15,10,10,10,15],'rekenles-breuken-keer-regels-v1':[15,15],'rekenles-breuken-vereenvoudigen-v1':[15,15],'rekenles-breuken-delen-v2':[15,15],'rekenles-kommagetallen-v1':[5,5,5,5],'rekenles-procenten-handig-v1':[5,5,5,5],'rekenles-procenten-tabel-v1':[5,5,5,5],'rekenles-procenten-korting-v1':[5,5,5,5],'rekenles-geld-v1':[5,5,5,5],'rekenles-tijd-v1':[5,5,5,5],'rekenles-temperatuur-v1':[5,5,5,5],'rekenles-meten-v1':[5,5,5,5],'rekenles-tabellen-grafieken-v1':[5,5,5,5],'rekenles-getallen-v2':[8,8,8,6],'rekenles-plus-v1':[10,10,10],'rekenles-min-v1':[10,10,10],'rekenles-keer-v1':[10,10,10],'rekenles-delen-v1':[10,10,10],'rekenles-komma-plus-v1':[10,10,10],'rekenles-komma-min-v1':[10,10,10],'rekenles-komma-verschuiven-v1':[10,10,10],'rekenles-komma-keer-v1':[10,10,10],'rekenles-komma-delen-v1':[10,10,10],'rekenles-breuken-plus-v1':[10,10,10],'rekenles-breuken-min-v1':[10,10,10]};
  var IK='wk-leerling-v1',UIT='wk-verstuurd-v1',VM='verhalenmaker-v1',DAG='project-dag-als-student-v1';
  var orig=Storage.prototype.setItem;
  function zet(k,v){try{orig.call(localStorage,k,v)}catch(e){}}
  function get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
  function server(){return w.WK_TEST_SERVER||SERVER}
  function pc(a,b){return b?Math.max(0,Math.min(100,Math.round(a/b*100))):0}
  function volgt(k){return !!NAMEN[k]||k===VM||k===DAG}
  /* g = gedaan, p = goed, t = toets, k = keer */
  function les(k){var o=get(k);if(!o)return null;
    if(o.lv){var sz=SZ[k],d=0,p=0,t=0,n=0;Object.keys(o.lv).forEach(function(i){var r=o.lv[i];if(!r||!r.done)return;var s=sz?sz[i]:10;if(!s)return;d++;t+=s;p+=(r.qn&&r.qn!==s)?(r.pts||0)*s/r.qn:(r.pts||0);n=Math.max(n,r.n||1)});
      var tt=o.toets&&typeof o.toets.last==='number'?o.toets.last:null;if(!d&&tt===null)return null;
      return {g:pc(d,sz?sz.length:6),p:d?pc(p,t):null,t:tt,k:n||1}}
    if(o.res){var ks=Object.keys(o.res),mx=1,q=0;ks.forEach(function(x){var v=o.res[x].pts||0;if(v>mx)mx=v;q+=v});return ks.length?{g:pc(ks.length,60),p:pc(q,ks.length*mx),t:null,k:1}:null}
    return null}
  function alles(){var uit={};
    Object.keys(NAMEN).forEach(function(k){var r=les(k);if(r)uit[k]=r});
    var V=get(VM);if(V){var B=V.best||{},G=V.voortgang||{};Object.keys(PROJ).forEach(function(id){var g=G[id];
      if(!g&&B[id]){var y=null;for(var l in B[id]){var b=B[id][l];if(!y||b.n/b.tot>y.n/y.tot)y=b}if(y)g={gedaan:100,goed:y.tot?pc(y.n,y.tot):null}}
      if(g&&g.gedaan)uit['p:'+id]={g:Math.min(100,g.gedaan),p:g.goed==null?null:g.goed,t:null,k:1}})}
    var D=get(DAG);if(D&&typeof D.max==='number'&&D.max>0){var n=0,ok=0;for(var k in D.ans){var x=D.ans[k];if(x&&(x.ok||x.shown)){n++;if(x.ster)ok++}}uit['p:dag-als-student']={g:pc(D.max,11),p:n?pc(ok,n):null,t:null,k:1}}
    return uit}
  function roep(d,keep){return fetch(server(),{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(d),keepalive:!!keep}).then(function(r){return r.json()})}
  /* ---------- per dag: minuten en oefeningen ----------
     We sturen het totaal van de dag. Komt een bericht twee keer aan, dan telt het toch maar een keer.
     Zonder naam tellen we iemand pas mee na een minuut of na een oefening. */
  var DK='wk-dagen-v1',LK='wk-laatst-v1';
  function vandaag(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  function tel(sec,oef){var t=get(DK)||{},d=vandaag(),x=t[d]||(t[d]={s:0,o:0});x.s+=sec;x.o+=oef;zet(DK,JSON.stringify(t))}
  /* hoeveel oefeningen zitten er in deze opgeslagen voortgang? */
  function aantal(k,t){var o;try{o=JSON.parse(t)}catch(e){}if(!o)return 0;var n=0;
    if(k===VM)o=o.huidig||{};
    if(o.ans)Object.keys(o.ans).forEach(function(i){var x=o.ans[i];if(x&&(x.ok||x.shown))n++});
    if(o.lv)Object.keys(o.lv).forEach(function(i){var r=o.lv[i];if(r&&r.done)n+=(r.n||1)*(r.qn||(SZ[k]&&SZ[k][i])||10)});
    if(o.toets)n+=(o.toets.n||0)*10;
    if(o.res)n+=Object.keys(o.res).length;
    return n}
  var raak=Date.now();
  function dev(){var d;try{d=localStorage.getItem('apparaat-id');if(!d){d=Math.random().toString(36).slice(2,12);zet('apparaat-id',d)}}catch(e){d='onbekend'}return d}
  var bezig=false,tm=null;
  function laatst(){return +(get(LK)||0)}
  function stuur(keep){var ik=get(IK);if(!server()||(bezig&&!keep))return Promise.resolve(false);
    var nu=ik?alles():{},oud=get(UIT)||{},v={},sig={};Object.keys(nu).forEach(function(k){var s=JSON.stringify(nu[k]);if(oud[k]!==s){v[k]=nu[k];sig[k]=s}});
    var t=get(DK)||{},dagen=Object.keys(t).filter(function(d){var x=t[d];return x.w!==x.s+'/'+x.o&&(ik||x.s>=60||x.o)}).slice(-8).map(function(d){return {d:d,m:Math.round(t[d].s/6)/10,o:t[d].o,w:t[d].s+'/'+t[d].o}});
    if(!Object.keys(v).length&&!dagen.length)return Promise.resolve(true);
    bezig=true;zet(LK,String(Date.now()));
    return roep({doe:'bewaar',naam:ik?ik.naam:'',klas:ik?ik.klas:'',app:dev(),v:v,dagen:dagen},keep).then(function(r){bezig=false;if(!r||!r.ok)return false;
      var o=get(UIT)||{};Object.keys(sig).forEach(function(k){o[k]=sig[k]});zet(UIT,JSON.stringify(o));
      var z=get(DK)||{};dagen.forEach(function(x){var q=z[x.d];if(!q)return;q.w=x.w;if(x.d!==vandaag())delete z[x.d]});zet(DK,JSON.stringify(z));return true}).catch(function(){bezig=false;return false})}
  /* hoogstens een keer per 3 minuten, en niet alle leerlingen op hetzelfde moment: zo kan een hele school tegelijk werken */
  var PAUZE=180000;
  function plan(){if(!server())return;clearTimeout(tm);tm=setTimeout(function(){stuur().then(plan)},Math.max(2000,PAUZE-(Date.now()-laatst()))+Math.random()*20000)}
  Storage.prototype.setItem=function(k){var mij=false,voor=0;try{mij=this===localStorage&&volgt(k)&&server();if(mij)voor=aantal(k,localStorage.getItem(k))}catch(e){}
    var r=orig.apply(this,arguments);
    try{if(mij){var n=aantal(k,arguments[1])-voor;if(n>0&&n<200)tel(0,n)}}catch(e){}return r};
  function wis(){Object.keys(NAMEN).concat([VM,DAG,UIT,DK,'apparaat-id','laatste-les','dagvraag-v1']).forEach(function(k){try{localStorage.removeItem(k)}catch(e){}})}
  function netNaam(t){return String(t||'').replace(/[^A-Za-z\u00C0-\u024F\u0370-\u1EFF .'\-]/g,'').replace(/\s+/g,' ').trim().slice(0,30)}
  function netKlas(t){return String(t||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,8)}

  /* ---------- venster: wie ben jij? ---------- */
  function stijl(){if(document.getElementById('wkst'))return;var s=document.createElement('style');s.id='wkst';
    s.textContent='.wkd{border:0;border-radius:20px;padding:22px;width:min(400px,calc(100vw - 28px));box-sizing:border-box;background:#fff;color:#102b5b;font:600 17px/1.5 "Plus Jakarta Sans",Inter,Arial,sans-serif;box-shadow:0 20px 60px rgba(10,30,70,.35)}.wkd::backdrop{background:rgba(10,30,70,.55)}.wkd h2{margin:0 0 6px;font-size:24px;color:#102b5b}.wkd p{margin:0 0 12px;color:#102b5b}.wkd label{display:block;font-weight:800;margin:10px 0 4px}.wkd input{width:100%;box-sizing:border-box;font:inherit;padding:11px 13px;border:2px solid #9db4d6;border-radius:12px;background:#fff;color:#102b5b}.wkd input:focus{outline:3px solid #ffc533;outline-offset:1px}.wkd button{font:inherit;font-weight:800;min-height:48px;padding:8px 18px;border-radius:12px;border:2px solid #0b336d;background:#fff;color:#0b336d;cursor:pointer}.wkd button.hoofd{background:#0b336d;color:#fff}.wkd .rij{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}.wkd .rij button{flex:1 1 130px}.wkd .klein{font-size:14px;font-weight:600}.wkd .fout{color:#b3261e;font-weight:800;margin:10px 0 0}.wkknop{font:inherit;font-size:14px;font-weight:800;border:0;border-radius:30px;min-height:38px;padding:6px 14px;background:#0b336d;color:#fff;cursor:pointer;white-space:nowrap}';
    document.head.appendChild(s)}
  function venster(h){stijl();var d=document.createElement('dialog');d.className='wkd';d.innerHTML=h;document.body.appendChild(d);d.addEventListener('close',function(){d.remove()});d.showModal();return d}
  function vraagNaam(){var d=venster('<h2>Wie ben jij?</h2><p>Schrijf je voornaam en je klas op.</p><form><label for="wkn">Voornaam</label><input id="wkn" maxlength="30" autocomplete="off"><label for="wkk">Klas</label><input id="wkk" maxlength="8" autocomplete="off" placeholder="Bijvoorbeeld 1A"><p class="fout" role="alert" hidden></p><div class="rij"><button type="button" data-x="later">Later</button><button class="hoofd" type="submit">Beginnen</button></div></form><p class="klein" style="margin:14px 0 0">Je docent ziet je naam, je klas en je voortgang.</p>');
    d.querySelector('[data-x=later]').onclick=function(){d.close()};
    d.querySelector('form').onsubmit=function(e){e.preventDefault();var n=netNaam(d.querySelector('#wkn').value),k=netKlas(d.querySelector('#wkk').value),f=d.querySelector('.fout');
      if(n.length<2||!k){f.hidden=false;f.textContent=n.length<2?'Schrijf je voornaam op.':'Schrijf je klas op.';return}
      d.close();if(Object.keys(alles()).length)vanJou(n,k);else binnen(n,k)}}
  function vanJou(n,k){var d=venster('<h2>Is dit van jou?</h2><p>Op dit apparaat zijn al lessen gemaakt. Heb jij die gemaakt?</p><div class="rij"><button type="button" data-x="nee">Nee, begin opnieuw</button><button type="button" class="hoofd" data-x="ja">Ja, van mij</button></div>');
    d.querySelector('[data-x=ja]').onclick=function(){d.close();binnen(n,k)};d.querySelector('[data-x=nee]').onclick=function(){wis();d.close();binnen(n,k)}}
  function binnen(n,k){zet(IK,JSON.stringify({naam:n,klas:k}));try{localStorage.removeItem(UIT)}catch(e){}
    var t=get(DK)||{},d=vandaag();t[d]=t[d]||{s:0,o:0};delete t[d].w;zet(DK,JSON.stringify(t));
    var weg=0,klaar=function(){if(!weg){weg=1;location.reload()}};setTimeout(klaar,6000);stuur(true).then(klaar)}
  function wissel(){var ik=get(IK);if(!ik)return vraagNaam();var d=venster('<h2></h2><p class="k"></p><p class="fout" role="alert" hidden></p><div class="rij"><button type="button" class="hoofd" data-x="blijf">Ja, dat ben ik</button><button type="button" data-x="weg">Nee, uitloggen</button></div><p class="klein" style="margin:14px 0 0">Bij uitloggen gaat je werk van dit apparaat af. Je docent houdt je voortgang.</p>');
    d.querySelector('h2').textContent='Ben jij '+ik.naam+'?';d.querySelector('.k').textContent='Klas '+ik.klas;
    d.querySelector('[data-x=blijf]').onclick=function(){d.close()};
    var nog=false;d.querySelector('[data-x=weg]').onclick=function(){var b=this,f=d.querySelector('.fout');function weg(){wis();try{localStorage.removeItem(IK)}catch(e){}location.reload()}
      if(nog)return weg();b.disabled=true;b.textContent='Even wachten…';stuur().then(function(ok){if(ok)return weg();nog=true;b.disabled=false;b.textContent='Toch uitloggen';f.hidden=false;f.textContent='Geen internet. Je laatste werk is nog niet verstuurd.'})}}
  function start(){if(!server()||w.WK_ALLEEN_LEZEN)return;var ik=get(IK);
    /* in een les: de naam is al bekend, dus niet nog een keer vragen */
    var nm=document.getElementById('nmi'),go=document.getElementById('go');if(ik&&nm&&go&&nm.tagName==='INPUT'){nm.value=ik.naam;go.click()}
    var rij=document.querySelector('.dprofielrij');
    if(rij){stijl();var b=document.createElement('button');b.type='button';b.className='wkknop';b.textContent=ik?ik.naam+' · '+ik.klas:'Inloggen';b.onclick=wissel;rij.appendChild(b);var dp=document.getElementById('dprofiel');if(dp)dp.style.display='none';
      var gezien=false;try{gezien=sessionStorage.getItem('wk-gevraagd');sessionStorage.setItem('wk-gevraagd','1')}catch(e){}
      if(!ik&&!gezien){[].forEach.call(document.querySelectorAll('dialog[open]'),function(x){x.close()});vraagNaam()}}
    if(!(get(DK)||{})[vandaag()])tel(0,0);
    ['pointerdown','keydown','scroll','touchstart'].forEach(function(x){w.addEventListener(x,function(){raak=Date.now()},{passive:true,capture:true})});
    setInterval(function(){if(!document.hidden&&Date.now()-raak<120000)tel(15,0)},15000);
    w.addEventListener('pagehide',function(){if(Date.now()-laatst()>60000)stuur(true)});
    plan()}
  w.WK={NAMEN:NAMEN,PROJ:PROJ,server:server,alles:alles};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else setTimeout(start,0);
})(window);
