/* ---------- knoppen om mee te spelen: kommagetallen plus en min ---------- */
const KKX=[['12,35','4,5'],['8','2,75'],['3,6','15,25']];
function wKomma(box){let i=0,k=0;
  const paint=()=>{const xs=KKX[i],pads=xs.filter(x=>(x.split(',')[1]||'').length<2);
    const fig=k===0?kgrid(xs,'rechts',{op:'+',bad:true}):k===1?kgrid(xs,'komma',{op:'+',hlc:true}):kgrid(xs,'komma',{op:'+',hlc:true,pad:true});
    const say=k===0?'Zo is het <b>fout</b>. De getallen staan rechts tegen elkaar. De komma\'s staan niet onder elkaar.'
      :k===1?'Zo is het <b>goed</b>: komma onder komma. Nu staan de eenheden onder de eenheden. En de tienden onder de tienden.'
      :'Vul aan met nullen. Dan hebben de getallen evenveel cijfers achter de komma. '+pads.map(x=>x.indexOf(',')<0?x+' = '+x+',00. Een heel getal heeft de komma achteraan.':x+' = '+x+'0.').join(' ');
    box.innerHTML='<div class="bigv">'+xs[0]+' + '+xs[1]+'</div>'+fig+'<div class="say">'+say+'</div><div class="row" style="justify-content:center"><button class="btn" id="kb" type="button">'+(k<2?'Volgende':'Andere getallen')+'</button></div>';
    $('#kb',box).onclick=()=>{sfx('tap');if(k<2)k++;else{k=0;i=(i+1)%KKX.length}paint()}};
  paint()}
const WID={komma:wKomma,
  plus:b=>cijfStep(b,[[addDec('3,7','4,5'),'Komma onder komma.'],[addDec('12,35','4,8'),'Vul aan met een 0.'],[addDec('8','2,75'),'Een heel getal: 8 = 8,00.']]),
  min:b=>cijfStep(b,[[subDec('8,2','3,7'),'Lenen over de komma.'],[subDec('12,5','4,35'),'Vul aan met een 0.'],[subDec('10','3,25'),'10 = 10,00. Lenen over de nullen.']])};
