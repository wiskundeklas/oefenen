/* ---------- knoppen om mee te spelen: breuken vergelijken ---------- */
const pm=(id,lab)=>'<div class="row" style="justify-content:center"><button class="btn alt small" type="button" data-d="'+id+'-" aria-label="'+lab+' 1 minder">−</button><button class="btn alt small" type="button" data-d="'+id+'+" aria-label="'+lab+' 1 meer">+</button></div>';
/* dezelfde noemer: twee repen, verander de tellers */
function wVgl1(box){const n=8;let a=3,b=5;
  const paint=()=>{const T=teken(a,b);
    box.innerHTML='<p class="center" style="margin:4px 0">Twee even grote repen, allebei in <b>'+n+'</b> stukken.</p>'
      +'<div class="vgl"><div class="vc"><div class="bigv frs">'+frH(a,n)+'</div>'+pm('a','Teller links')+'</div><div class="vs" aria-label="'+tekenW(T)+'">'+tekenH(T)+'</div><div class="vc"><div class="bigv frs">'+frH(b,n)+'</div>'+pm('b','Teller rechts')+'</div></div>'
      +reepSvg(n,onArr(n,a),{aria:frWord(a,n)})+reepSvg(n,onArr(n,b),{col:PC.on2,aria:frWord(b,n)})
      +'<div class="say">'+(T==='='?'Evenveel stukken: '+frH(a,n)+' = '+frH(b,n)+'.':'De stukken zijn even groot. Tel de stukken. Dus '+frH(a,n)+' '+tekenW(T)+' '+frH(b,n)+'.')+'</div>';
    box.querySelectorAll('[data-d]').forEach(x=>x.onclick=()=>{sfx('tap');const d=x.dataset.d;if(d==='a+'&&a<n)a++;if(d==='a-'&&a>0)a--;if(d==='b+'&&b<n)b++;if(d==='b-'&&b>0)b--;paint()})};
  paint()}
/* dezelfde teller: twee pizza's, verander de noemers */
function wVgl2(box){let t=1,na=2,nb=4;
  const paint=()=>{na=Math.max(na,t);nb=Math.max(nb,t);const T=teken(t/na,t/nb);
    box.innerHTML='<div class="tafk" role="group" aria-label="Kies de teller">'+[1,2,3].map(x=>'<button type="button" data-t="'+x+'" aria-pressed="'+(x===t)+'"'+(x===t?' class="on"':'')+'>Teller '+x+'</button>').join('')+'</div>'
      +'<div class="vgl"><div class="vc">'+pizzaSvg(na,onArr(na,t),{small:true,aria:frWord(t,na)})+'<div class="bigv frs">'+frH(t,na)+'</div>'+pm('a','Noemer links')+'</div><div class="vs" aria-label="'+tekenW(T)+'">'+tekenH(T)+'</div><div class="vc">'+pizzaSvg(nb,onArr(nb,t),{small:true,col:PC.on2,aria:frWord(t,nb)})+'<div class="bigv frs">'+frH(t,nb)+'</div>'+pm('b','Noemer rechts')+'</div></div>'
      +'<div class="say">'+(T==='='?'Dezelfde breuk: even veel.':'Allebei '+t+' '+(t===1?'stuk':'stukken')+'. Bij '+frH(t,Math.max(na,nb))+' zijn de stukken kleiner. Dus '+frH(t,na)+' '+tekenW(T)+' '+frH(t,nb)+'.')+'</div>';
    box.querySelectorAll('[data-t]').forEach(x=>x.onclick=()=>{sfx('tap');t=+x.dataset.t;paint()});
    box.querySelectorAll('[data-d]').forEach(x=>x.onclick=()=>{sfx('tap');const d=x.dataset.d;if(d==='a+'&&na<12)na++;if(d==='a-'&&na>Math.max(2,t))na--;if(d==='b+'&&nb<12)nb++;if(d==='b-'&&nb>Math.max(2,t))nb--;paint()})};
  paint()}
const WID={vgl1:wVgl1,vgl2:wVgl2,vgl3:b=>frStep(b,[[cmpPlan(2,3,3,4),'Noemers keer elkaar.'],[cmpPlan(1,2,3,8),'Kleine noemer wordt de grote.'],[cmpPlan(3,5,1,2),'Noemers keer elkaar.']])};
