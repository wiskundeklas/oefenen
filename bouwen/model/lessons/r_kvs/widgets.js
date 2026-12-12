/* ---------- komma verschuiven: × en : 10, 100, 1000 ---------- */
/* widget: kies een som en kijk hoe de komma springt */
function wSchuif(box,ops,nums){let i=0,op=0;
  const paint=()=>{const s=nums[i];
    let h='<div class="bigv">'+(op?s+' '+opLabel(op)+' = <span class="t">'+kshift(s,op)+'</span>':s)+'</div>'+schuifSvg(s,op,{after:!!op});
    h+='<div class="say">'+(op?tipShift(s,op,true):'Kies een som. Kijk hoe de komma springt.'+(s.indexOf(',')<0?' '+s+' is een heel getal. De komma staat achteraan: '+s+',0.':''))+'</div>';
    h+='<div class="tafk" role="group" aria-label="Kies een som">'+ops.map(k=>'<button type="button" data-k="'+k+'" aria-pressed="'+(k===op)+'"'+(k===op?' class="on"':'')+'>'+opLabel(k)+'</button>').join('')+'</div>';
    h+='<div class="row" style="justify-content:center"><button class="btn alt small" id="sn" type="button">Ander getal</button></div>';
    box.innerHTML=h;
    box.querySelectorAll('.tafk button').forEach(b=>b.onclick=()=>{sfx('tap');op=+b.dataset.k;paint()});
    $('#sn',box).onclick=()=>{sfx('tap');op=0;i=(i+1)%nums.length;paint()}};
  paint()}
const WID={keer:b=>wSchuif(b,[1,2,3],['3,45','4,5','0,6','45']),
  deel:b=>wSchuif(b,[-1,-2,-3],['345','45','4,5','2500']),
  echt:b=>wSchuif(b,[2,-2,3,-3],['2,35','185','0,75','2500'])};
