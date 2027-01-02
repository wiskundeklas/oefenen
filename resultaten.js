/* Hoe actief wordt de website gebruikt? (zie docent.html)
   Per dag gaat naar de Google Sheet van de maker: hoeveel minuten, hoeveel oefeningen en welke lessen.
   Geen naam, geen klas, geen cijfer. Het nummer van het apparaat is willekeurig en elke dag nieuw.
   Doet niets zolang SERVER leeg is. Hier komt de link van de web-app (zie docent-script.txt). */
(function(w){
  'use strict';
  var SERVER='';
  var NAMEN={'wiskunde-hoeken-tekenen-55-v1':'5.5 Hoeken tekenen','wiskunde-overal-56-v2':'5.6 Wiskunde is overal','wiskunde-videodeurbel-56-v1':'5.6 De videodeurbel (oude versie)','rekenles-breuken-wat-v1':'Wat is een breuk?','rekenles-breuken-vergelijken-v1':'Breuken vergelijken','rekenles-breuken-plus-v2':'Breuken plus','rekenles-breuken-min-v2':'Breuken min','rekenles-tafels-v1':'Tafels','rekenles-keer-v2':'Keer onder elkaar','rekenles-min-v2':'Min','wiskunde-recht-scherp-stomp-v2':'5.2 Recht, scherp en stomp','wiskunde-kompasroos-v2':'5.3 De kompasroos','wiskunde-hoeken-meten-v2':'5.4 Hoeken meten','wiskunde-hoeken-51-v2':'5.1 Hoeken','rekenles-breuken-v1':'Breuken','rekenles-breuken-keer-v2':'Breuken keer','rekenles-breuken-keer-regels-v1':'Breuken keer (2 regels)','rekenles-breuken-vereenvoudigen-v1':'Breuken vereenvoudigen','rekenles-breuken-delen-v2':'Breuken delen','wiskunde-hoeken51-v1':'Hoeken','wiskunde-hoeken-v1':'Lijnen en hoeken','rekenles-getallen-v1':'Getallen / Plus en min / Keer en delen','rekenles-kommagetallen-v1':'Kommagetallen','rekenles-procenten-handig-v1':'Procenten 1: handige procenten','rekenles-procenten-tabel-v1':'Procenten 2: de verhoudingstabel','rekenles-procenten-korting-v1':'Procenten 3: korting en prijsverhoging','rekenles-geld-v1':'Geld','rekenles-tijd-v1':'Tijd: klokkijken en hoe lang duurt het?','rekenles-temperatuur-v1':'Temperatuur','rekenles-meten-v1':'Meten','rekenles-tabellen-grafieken-v1':'Tabellen en grafieken','rekenles-getallen-v2':'Getallen en getalgevoel','rekenles-plus-v1':'Plus','rekenles-min-v1':'Min','rekenles-keer-v1':'Keer','rekenles-delen-v1':'Delen','rekenles-komma-plus-v1':'Kommagetallen plus','rekenles-komma-min-v1':'Kommagetallen min','rekenles-komma-verschuiven-v1':'Komma verschuiven','rekenles-komma-keer-v1':'Kommagetallen keer','rekenles-komma-delen-v1':'Kommagetallen delen','rekenles-breuken-plus-v1':'Breuken plus (oude versie)','rekenles-breuken-min-v1':'Breuken min (oude versie)'};
  var PROJ={"dag-als-student": "1. Een dag als student", "koningsdag": "2. Vrijmarkt op Koningsdag", "pretpark": "3. Pretparkdag met de klas", "bioscoop": "4. Filmavond met vrienden", "concert": "5. Je eerste concert", "escaperoom": "6. Escape room met vrienden", "stad": "7. Dagje stad met het OV", "zakgeld": "8. Zakgeld en sparen voor een nieuwe telefoon", "bijbaantje": "9. Je eerste bijbaantje", "sneakers": "10. Sneakers in de uitverkoop", "gamemunten": "11. Game en spelmunten", "blackfriday": "12. Black Friday: is het echt korting?", "verjaardag": "13. Je verjaardag vieren", "bakken": "14. Bakken voor het goede doel", "pizza": "15. Pizza-avond", "schoolkamp": "16. Op schoolkamp", "onderneming": "17. Je eigen mini-bedrijf", "fatbike": "18. Een e-bike of fatbike?", "strand": "19. Fietstocht naar het strand", "huisdier": "20. Een huisdier", "kamer": "21. Je kamer opknappen", "energie": "22. Energie en water thuis", "sporttoernooi": "23. Toernooi met je sportclub", "viraal": "24. Je video gaat viraal", "abonnement": "25. Het beste abonnement", "buitenland": "26. Op vakantie naar het buitenland", "cadeaus": "27. Lootjes trekken: het perfecte cadeau", "zwembad": "28. Zwemmen: wat is voordeliger?", "tweedehands": "29. Online verkopen: wat hou je echt over?", "koken": "30. Koken voor een groep", "streaming": "31. Muziek en series: welk abonnement?", "sportdag": "32. De sportdag organiseren", "natuurijs": "33. Schaatsen op natuurijs", "speurtocht": "34. Speurtocht met kaart en kompas", "vliegen": "35. Met het vliegtuig naar familie", "schoolfeest": "36. Het schoolfeest organiseren", "moestuin": "37. Moestuin op school", "sponsorloop": "38. Sponsorloop voor een goed doel", "enquete": "39. Een enquête in je klas", "verhuizen": "40. Je gezin gaat verhuizen"};
  var SZ={'wiskunde-hoeken-tekenen-55-v1':[5,5],'wiskunde-overal-56-v2':[5,5],'wiskunde-videodeurbel-56-v1':[5,5,5,5],'rekenles-breuken-wat-v1':[10,10,10],'rekenles-breuken-vergelijken-v1':[10,10,10],'rekenles-breuken-plus-v2':[6,8,8,8],'rekenles-breuken-min-v2':[6,8,8,8],'rekenles-tafels-v1':[60,10],'rekenles-keer-v2':[10,10],'rekenles-min-v2':[10,10],'wiskunde-recht-scherp-stomp-v2':[5,5,5,5],'wiskunde-kompasroos-v2':[5,5,5,5],'wiskunde-hoeken-meten-v2':[5,5,5,5],'wiskunde-hoeken-51-v2':[6,6,6],'rekenles-breuken-keer-v2':[15,10,10,10,15],'rekenles-breuken-keer-regels-v1':[15,15],'rekenles-breuken-vereenvoudigen-v1':[15,15],'rekenles-breuken-delen-v2':[15,15],'rekenles-kommagetallen-v1':[5,5,5,5],'rekenles-procenten-handig-v1':[5,5,5,5],'rekenles-procenten-tabel-v1':[5,5,5,5],'rekenles-procenten-korting-v1':[5,5,5,5],'rekenles-geld-v1':[5,5,5,5],'rekenles-tijd-v1':[5,5,5,5],'rekenles-temperatuur-v1':[5,5,5,5],'rekenles-meten-v1':[5,5,5,5],'rekenles-tabellen-grafieken-v1':[5,5,5,5],'rekenles-getallen-v2':[8,8,8,6],'rekenles-plus-v1':[10,10,10],'rekenles-min-v1':[10,10,10],'rekenles-keer-v1':[10,10,10],'rekenles-delen-v1':[10,10,10],'rekenles-komma-plus-v1':[10,10,10],'rekenles-komma-min-v1':[10,10,10],'rekenles-komma-verschuiven-v1':[10,10,10],'rekenles-komma-keer-v1':[10,10,10],'rekenles-komma-delen-v1':[10,10,10],'rekenles-breuken-plus-v1':[10,10,10],'rekenles-breuken-min-v1':[10,10,10]};
  var VM='verhalenmaker-v1',DAG='project-dag-als-student-v1',DK='wk-dagen-v1',LK='wk-laatst-v1';
  var orig=Storage.prototype.setItem;
  function zet(k,v){try{orig.call(localStorage,k,v)}catch(e){}}
  function get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
  function server(){return w.WK_TEST_SERVER||SERVER}
  function vandaag(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2)}
  /* s = seconden, o = oefeningen, l = keer gespeeld per les, a = nummer voor vandaag, w = al verstuurd */
  function tel(sec,oef,les){var t=get(DK)||{},d=vandaag(),x=t[d]||(t[d]={s:0,o:0,l:{},a:Math.random().toString(36).slice(2,12)});x.s+=sec;x.o+=oef;if(les)x.l[les]=(x.l[les]||0)+1;zet(DK,JSON.stringify(t))}
  /* hoeveel oefeningen zitten er in deze opgeslagen les? */
  function aantal(k,o){if(!o)return 0;var n=0;
    if(k===VM)o=o.huidig||{};
    if(o.ans)Object.keys(o.ans).forEach(function(i){var x=o.ans[i];if(x&&(x.ok||x.shown))n++});
    if(o.lv)Object.keys(o.lv).forEach(function(i){var r=o.lv[i];if(r&&r.done)n+=(r.n||1)*(r.qn||(SZ[k]&&SZ[k][i])||10)});
    if(o.toets)n+=(o.toets.n||0)*10;
    if(o.res)n+=Object.keys(o.res).length;
    return n}
  function lesId(k,o){return k===VM?(o.huidig&&o.huidig.id?'p:'+o.huidig.id:''):k===DAG?'p:dag-als-student':k}
  /* een les telt een keer als gespeeld per bezoek, zodra er iets is gemaakt */
  var gespeeld={};
  Storage.prototype.setItem=function(k){var mij=false,voor=null;
    try{mij=this===localStorage&&(NAMEN[k]||k===VM||k===DAG)&&server();if(mij)voor=get(k)}catch(e){}
    var r=orig.apply(this,arguments);
    try{if(mij){var na=get(k),id=lesId(k,na),zelfde=k!==VM||(voor&&lesId(k,voor)===id),n=aantal(k,na)-(zelfde?aantal(k,voor):0);
      if(n>0&&n<200){tel(0,n,id&&!gespeeld[id]?id:'');gespeeld[id]=1}}}catch(e){}
    return r};
  var bezig=false,raak=Date.now();
  function laatst(){return +(get(LK)||0)}
  /* We sturen het totaal van de dag. Komt een bericht twee keer aan, dan telt het toch maar een keer. */
  function stuur(keep){if(!server()||(bezig&&!keep))return Promise.resolve();
    var t=get(DK)||{},merk=function(x){return Math.floor(x.s/60)+'/'+x.o};
    var d=Object.keys(t).filter(function(k){var x=t[k];return x.w!==merk(x)&&(x.s>=60||x.o)}).slice(-8).map(function(k){var x=t[k];return {d:k,a:x.a,m:Math.round(x.s/6)/10,o:x.o,l:x.l}});
    if(!d.length)return Promise.resolve();
    var w0={};d.forEach(function(x){w0[x.d]=merk(t[x.d])});bezig=true;zet(LK,String(Date.now()));
    return fetch(server(),{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({doe:'tel',dagen:d}),keepalive:!!keep}).then(function(r){return r.json()}).then(function(r){bezig=false;if(!r||!r.ok)return;
      var z=get(DK)||{};d.forEach(function(x){if(!z[x.d])return;z[x.d].w=w0[x.d];if(x.d!==vandaag())delete z[x.d]});zet(DK,JSON.stringify(z))}).catch(function(){bezig=false})}
  /* Hoogstens een keer per 10 minuten, en niet iedereen tegelijk: zo kunnen veel scholen samen oefenen. */
  function plan(){setTimeout(function(){stuur().then(plan)},Math.max(5000,600000-(Date.now()-laatst()))+Math.random()*60000)}
  function start(){if(!server()||w.WK_ALLEEN_LEZEN)return;
    ['pointerdown','keydown','scroll','touchstart'].forEach(function(x){w.addEventListener(x,function(){raak=Date.now()},{passive:true,capture:true})});
    setInterval(function(){if(!document.hidden&&Date.now()-raak<120000)tel(15,0)},15000);
    w.addEventListener('pagehide',function(){if(Date.now()-laatst()>180000)stuur(true)});
    plan()}
  w.WK={NAMEN:NAMEN,PROJ:PROJ,server:server};
  start();
})(window);
