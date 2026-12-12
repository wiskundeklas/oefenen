/* Telt hoeveel keer elke les gedaan is, in een Google Sheet van de docent. ZONDER namen:
   er gaat alleen les, punten en een willekeurig apparaat-nummer naar de Sheet.
   Doet niets zolang SHEET_URL leeg is. De docent plakt hier de link van het Apps Script. */
(function(){
  var SHEET_URL='';
  if(!SHEET_URL)return;
  var NAMEN={'wiskunde-recht-scherp-stomp-v2':'5.2 Recht, scherp en stomp','wiskunde-kompasroos-v2':'5.3 De kompasroos','wiskunde-hoeken-meten-v2':'5.4 Hoeken meten','wiskunde-hoeken-51-v2':'5.1 Hoeken','rekenles-breuken-v1':'Breuken','rekenles-breuken-keer-v2':'Breuken keer','rekenles-breuken-keer-regels-v1':'Breuken keer (2 regels)','rekenles-breuken-vereenvoudigen-v1':'Breuken vereenvoudigen','rekenles-breuken-delen-v2':'Breuken delen','wiskunde-hoeken51-v1':'Hoeken','wiskunde-hoeken-v1':'Lijnen en hoeken','rekenles-getallen-v1':'Getallen / Plus en min / Keer en delen','rekenles-kommagetallen-v1':'Kommagetallen','rekenles-verhoudingen-v1':'Verhoudingen','rekenles-procenten-handig-v1':'Procenten 1: handige procenten','rekenles-procenten-tabel-v1':'Procenten 2: de verhoudingstabel','rekenles-procenten-korting-v1':'Procenten 3: korting en prijsverhoging','rekenles-geld-v1':'Geld','rekenles-tijd-v1':'Tijd: klokkijken en hoe lang duurt het?','rekenles-temperatuur-v1':'Temperatuur','rekenles-meten-v1':'Meten','rekenles-tabellen-grafieken-v1':'Tabellen en grafieken','rekenles-getallen-v2':'Getallen en getalgevoel','rekenles-plus-v1':'Plus','rekenles-min-v1':'Min','rekenles-keer-v1':'Keer','rekenles-delen-v1':'Delen'};
  var SZ={'wiskunde-recht-scherp-stomp-v2':[5,5,5,5],'wiskunde-kompasroos-v2':[5,5,5,5],'wiskunde-hoeken-meten-v2':[5,5,5,5],'wiskunde-hoeken-51-v2':[6,6,6],'rekenles-breuken-keer-v2':[15,10,10,10,15],'rekenles-breuken-keer-regels-v1':[15,15],'rekenles-breuken-vereenvoudigen-v1':[15,15],'rekenles-breuken-delen-v2':[15,15],'rekenles-kommagetallen-v1':[5,5,5,5],'rekenles-verhoudingen-v1':[5,5,5,5],'rekenles-procenten-handig-v1':[5,5,5,5],'rekenles-procenten-tabel-v1':[5,5,5,5],'rekenles-procenten-korting-v1':[5,5,5,5],'rekenles-geld-v1':[5,5,5,5],'rekenles-tijd-v1':[5,5,5,5],'rekenles-temperatuur-v1':[5,5,5,5],'rekenles-meten-v1':[5,5,5,5],'rekenles-tabellen-grafieken-v1':[5,5,5,5],'rekenles-getallen-v2':[8,8,8,6],'rekenles-plus-v1':[10,10,10],'rekenles-min-v1':[10,10,10],'rekenles-keer-v1':[10,10,10],'rekenles-delen-v1':[10,10,10]};
  var REK={1:'Getallen en getalgevoel',2:'Plus en min',3:'Keer en delen'};
  function get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
  function dev(){var d;try{d=localStorage.getItem('apparaat-id');if(!d){d=Math.random().toString(36).slice(2,10);localStorage.setItem('apparaat-id',d)}}catch(e){d='onbekend'}return d}
  function rows(k){var o=get(k);if(!o)return[];var out=[];
    if(o.lv){var d=0,p=0,n=0;Object.keys(o.lv).forEach(function(i){var r=o.lv[i];if(r&&r.done){d++;p+=r.pts||0;n=Math.max(n,r.n||1)}});if(d)out.push({les:NAMEN[k],gedaan:Math.round(d/(SZ[k]?SZ[k].length:6)*100),goed:Math.round(p/(SZ[k]?SZ[k].reduce(function(a,b){return a+b},0)*d/SZ[k].length:d*10)*100),keer:n,toets:(o.toets&&typeof o.toets.last==='number')?o.toets.last:''})}
    else if(o.res){var ks=Object.keys(o.res),mx=1,p2=0;ks.forEach(function(q){var v=o.res[q].pts||0;if(v>mx)mx=v;p2+=v});if(ks.length)out.push({les:NAMEN[k],gedaan:Math.round(ks.length/60*100),goed:Math.round(p2/(ks.length*mx)*100),keer:''})}
    else if(o.pupils){var best=null;Object.keys(o.pupils).forEach(function(i){var p=o.pupils[i],ss=p.sessions||[];if(ss.length&&(!best||ss[ss.length-1].id>best.s.id))best={p:p,s:ss[ss.length-1]}});
      if(best)[1,2,3].forEach(function(ch){var ss=best.p.sessions.filter(function(x){return x.chapter===ch});if(ss.length){var l=ss[ss.length-1];out.push({les:REK[ch],gedaan:100,goed:Math.round(l.points/l.max*100),keer:ss.length})}})}
    return out}
  var timers={};
  function stuur(k){clearTimeout(timers[k]);timers[k]=setTimeout(function(){rows(k).forEach(function(r){r.apparaat=dev();try{fetch(SHEET_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(r)})}catch(e){}})},2500)}
  var orig=Storage.prototype.setItem;
  Storage.prototype.setItem=function(k){var r=orig.apply(this,arguments);try{if(NAMEN[k])stuur(k)}catch(e){}return r};
})();
