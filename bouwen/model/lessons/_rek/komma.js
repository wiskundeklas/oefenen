/* ---------- kommagetallen als rij hokjes: komma onder komma, rechts of links tegen elkaar ---------- */
function kgrid(xs,mode,o){o=o||{};const S=xs.map(x=>String(x).replace('.',','));
  const dec=s=>s.indexOf(',')<0?0:s.length-s.indexOf(',')-1,dmax=Math.max(...S.map(dec));
  const R=S.map(s=>{const t=s.split('').map(ch=>({ch,pd:false}));if(o.pad&&dec(s)<dmax){if(dec(s)===0)t.push({ch:',',pd:true});for(let k=dec(s);k<dmax;k++)t.push({ch:'0',pd:true})}return t});
  const cI=R.map(t=>{const k=t.findIndex(c=>c.ch===',');return k<0?t.length:k}),L=R.map(t=>t.length);
  let off;if(mode==='komma'){const m=Math.max(...cI);off=cI.map(c=>m-c)}else if(mode==='rechts'){const m=Math.max(...L);off=L.map(l=>m-l)}else off=R.map(()=>0);
  const W=Math.max(...R.map((t,i)=>off[i]+t.length)),cc=mode==='komma'?Math.max(...cI):-1;
  let h='<table class="kg'+(o.small?' sm':'')+'" role="img" aria-label="'+(o.aria||'Getallen onder elkaar')+'">';
  R.forEach((t,i)=>{h+='<tr><td class="op">'+(o.op&&i===R.length-1?o.op:'')+'</td>';
    for(let c=0;c<W;c++){const k=c-off[i],cell=k>=0&&k<t.length?t[k]:null;h+='<td class="'+(c===cc&&o.hlc?'hc ':'')+(cell&&cell.pd?'pd ':'')+(cell&&cell.ch===','&&o.bad?'bad':'')+'">'+(cell?cell.ch:'')+'</td>'}
    h+='</tr>'});
  if(o.line)h+='<tr class="ln"><td></td>'+'<td></td>'.repeat(W)+'</tr><tr><td></td>'+'<td></td>'.repeat(W)+'</tr>';
  return h+'</table>'}
/* waarde van een plan (plus of min) als kommagetal */
const pv=P=>r6(P.ans/Math.pow(10,P.dec||0));
