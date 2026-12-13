/* ---------- tafels: het tafelblad en de uitslag per tafel ---------- */
const TAF=[1,2,3,4,5,6,7,8,9,10];
/* trucjes per tafel (a = voorbeeld): alleen als tip na een fout */
const TT={1:a=>'Tafel van 1: het antwoord is het getal zelf. '+a+' × 1 = '+a+'.',
 2:a=>'Tafel van 2: neem het <b>dubbele</b>. '+a+' × 2 = '+a+' + '+a+' = '+2*a+'.',
 3:a=>'Tafel van 3: tel steeds <b>3</b> erbij. '+Array.from({length:a},(_,i)=>3*(i+1)).join(', ')+'. Dus '+a+' × 3 = '+3*a+'.',
 4:a=>'Tafel van 4: neem <b>twee keer het dubbele</b>. '+a+' × 4: '+a+' → '+2*a+' → '+4*a+'.',
 5:a=>'Tafel van 5: neem <b>de helft van keer 10</b>. '+a+' × 10 = '+10*a+'. De helft is '+5*a+'.',
 6:a=>'Tafel van 6: <b>keer 5 en nog 1 keer</b>. '+a+' × 6 = '+5*a+' + '+a+' = '+6*a+'.',
 7:a=>'Tafel van 7: <b>keer 5 en nog 2 keer</b>. '+a+' × 7 = '+5*a+' + '+2*a+' = '+7*a+'.',
 8:a=>'Tafel van 8: neem <b>drie keer het dubbele</b>. '+a+' × 8: '+a+' → '+2*a+' → '+4*a+' → '+8*a+'.',
 9:a=>'Tafel van 9: <b>keer 10 min 1 keer</b>. '+a+' × 9 = '+10*a+' − '+a+' = '+9*a+'.',
 10:a=>'Tafel van 10: zet een <b>0</b> achter het getal. '+a+' × 10 = '+10*a+'.'};
/* tafelblad: alle tafels. Tik op een tafel: dan zie je de sommen groot */
function wBlad(box){let sel=0,hide=false,open=new Set();
  const paint=()=>{let h='<div class="tblad" aria-label="Tafelblad met de tafels van 1 tot en met 10"><div class="tr thd" aria-hidden="true"><span class="tc x">×</span>'+TAF.map(a=>'<span class="tc">'+a+'</span>').join('')+'</div>';
    TAF.forEach(t=>{h+='<button type="button" class="tr'+(t===sel?' on':'')+'" data-t="'+t+'" aria-pressed="'+(t===sel)+'" aria-label="Tafel van '+t+'"><span class="tc x">'+t+'</span>'+TAF.map(a=>'<span class="tc">'+a*t+'</span>').join('')+'</button>'});
    h+='</div>';
    if(sel)h+='<p class="center" style="margin:10px 0 2px"><b>Tafel van '+sel+'</b></p><div class="tafl">'+TAF.map(a=>{const v=!hide||open.has(a);return '<button type="button" data-a="'+a+'"'+(v?'':' class="hid"')+'><span>'+a+' × '+sel+' =</span><b>'+(v?a*sel:'?')+'</b></button>'}).join('')+'</div>'
      +'<div class="say">'+(hide?'Weet je het antwoord? Tik op de som om te kijken.':'Lees de sommen hardop. Probeer ze te onthouden.')+'</div>'
      +'<div class="row" style="justify-content:center"><button class="btn alt small" id="thide" type="button">'+(hide?'Laat alles zien':'Verstop de antwoorden')+'</button></div>';
    else h+='<div class="say">Tik op een tafel. Dan zie je de sommen groot.</div>';
    box.innerHTML=h;
    box.querySelectorAll('.tblad button').forEach(b=>b.onclick=()=>{sfx('tap');const t=+b.dataset.t;sel=sel===t?0:t;open=new Set();paint()});
    box.querySelectorAll('.tafl button').forEach(b=>b.onclick=()=>{if(!hide)return;sfx('tap');const a=+b.dataset.a;if(open.has(a))open.delete(a);else open.add(a);paint()});
    const th=$('#thide',box);if(th)th.onclick=()=>{sfx('tap');hide=!hide;open=new Set();paint()}};
  paint()}
/* uitslag van onderdeel 1: per tafel [fout, totaal]. Fout = niet meteen goed */
function tafStats(){const r=DB.lv&&DB.lv[0];return r&&r.tags?r.tags:null}
const slecht=x=>!!(x&&x[1]&&x[0]/x[1]>0.5);
function zwak(tg){return TAF.filter(t=>slecht(tg[t]))}
const tafNamen=T=>{const a=T.map(t=>'tafel '+t);return a.length<2?a[0]:a.slice(0,-1).join(', ')+' en '+a[a.length-1]};
function chipsHtml(tg){return '<div class="tchips">'+TAF.map(t=>{const x=tg[t];if(!x)return '';return '<span class="'+(slecht(x)?'no':'ok')+'">Tafel '+t+': '+(x[1]-x[0])+' van '+x[1]+' goed</span>'}).join('')+'</div>'}
/* welke tafels oefen je extra? */
function extraPlan(){const tg=tafStats();if(!tg)return {T:[6,7,8,9],why:'geen'};
  const w=zwak(tg);if(w.length)return {T:w,why:'zwak'};
  let mx=0,best=0;TAF.forEach(t=>{const f=tg[t]?tg[t][0]:0;if(f>mx){mx=f;best=t}});
  return mx>0?{T:[best],why:'meeste'}:{T:[6,7,8,9],why:'alles'}}
function wExtra(box){const tg=tafStats(),P=extraPlan();
  box.innerHTML=(tg?chipsHtml(tg):'')+'<div class="say">'+(P.why==='zwak'?'Bij '+tafNamen(P.T)+' had je meer dan de helft fout. Die oefen je nu extra: 10 sommen per tafel.'
    :P.why==='meeste'?'Bij geen enkele tafel had je meer dan de helft fout. Knap! Je oefent nu '+tafNamen(P.T)+'. Daar had je de meeste fouten.'
    :P.why==='alles'?'Alles was meteen goed. Super! Je oefent nu 10 lastige sommen door elkaar.'
    :'Maak eerst onderdeel 1. Dan weet je welke tafels nog moeilijk zijn. Nu oefen je 10 lastige sommen door elkaar.')+'</div>'}
/* na onderdeel 1: hoe ging het per tafel? */
function afterO1(r){const tg=r&&r.tags;if(!tg)return '';const w=zwak(tg);
  return '<h3 style="margin:14px 0 6px">Zo ging het per tafel</h3>'+chipsHtml(tg)+'<div class="fb '+(w.length?'tip':'ok')+'">'+(w.length?'Bij '+tafNamen(w)+' had je meer dan de helft fout. In onderdeel 2 oefen je '+(w.length>1?'die tafels':'die tafel')+' extra.':'Bij geen enkele tafel had je meer dan de helft fout. Goed gedaan!')+'</div>'}
const WID={blad:wBlad,extra:wExtra};
