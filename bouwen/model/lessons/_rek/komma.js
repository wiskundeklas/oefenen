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
/* ---------- komma verschuiven (gedeeld): × en : 10, 100, 1000 ---------- */
/* k > 0: keer 10^k (komma naar rechts), k < 0: delen door 10^|k| (komma naar links) */
function shiftInfo(s,k){const t=String(s).replace('.',','),p=t.indexOf(','),D=(p<0?t:t.replace(',','')).split(''),c0=p<0?D.length:p,c1=c0+k,pre=Math.max(0,1-c1),post=Math.max(0,c1-D.length);
  return {digs:Array(pre).fill('0').concat(D,Array(post).fill('0')),pre,post,c0:c0+pre,c1:c1+pre,n:D.length+pre+post,whole:p<0}}
function kshiftRaw(s,k){const I=shiftInfo(s,k);return {a:I.digs.slice(0,I.c1).join(''),b:I.digs.slice(I.c1).join('')}}
function kshift(s,k){const r=kshiftRaw(s,k),a=r.a.replace(/^0+(?=\d)/,''),b=r.b.replace(/0+$/,'');return a+(b?','+b:'')}
const opLabel=k=>(k>0?'× ':': ')+Math.pow(10,Math.abs(k));
const kval=s=>parseFloat(String(s).replace(',','.'));
/* uitleg in woorden */
function tipShift(s,k,html){const I=shiftInfo(s,k),n=Math.abs(k),B=x=>html?'<b>'+x+'</b>':x,pl=n+' plaats'+(n>1?'en':''),r=kshiftRaw(s,k);
  let t=(I.whole?s+' is een heel getal. De komma staat achteraan: '+s+',0. ':'')+'Bij '+opLabel(k)+' schuift de komma '+B(pl+' naar '+(k>0?'rechts':'links'))+'. ';
  if(I.post)t+=(I.post===1?'Er is een plek zonder cijfer. Zet daar een 0. ':'Er zijn '+I.post+' plekken zonder cijfer. Zet daar nullen. ');
  if(I.pre)t+='Zet '+(I.pre===1?'een 0':I.pre+' nullen')+' vooraan. ';
  if(/0$/.test(r.b))t+='Nullen achteraan, na de komma, mag je weglaten. ';
  return t+'Dus '+s+' '+opLabel(k)+' = '+B(kshift(s,k))+'.'}
/* tekening: de cijfers in hokjes, de komma springt */
function schuifSvg(s,k,o){o=o||{};const after=!!o.after&&k!==0,I=shiftInfo(s,after?k:0),cw=36,X0=24,n=I.n,W=X0*2+n*cw,bx=c=>X0+c*cw;let h='';
  I.digs.forEach((d,i)=>{const pad=i<I.pre||i>=n-I.post;h+='<text x="'+(bx(i)+cw/2)+'" y="80" class="ksd'+(pad?' pd':'')+'">'+d+'</text>'});
  const cm=(c,cls)=>'<text x="'+(bx(c)+1)+'" y="86" class="ksc '+cls+'">,</text>';
  if(after){h+=cm(I.c0,'old')+cm(I.c1,I.c1===n?'ghost':'cur');const st=k>0?1:-1,col=k>0?'#1f5fc9':'#e03131';
    for(let j=0;j<Math.abs(k);j++){const c=I.c0+j*st,x1=bx(c)+4*st,x2=bx(c+st)-4*st,xm=(x1+x2)/2;
      h+='<path d="M'+x1+' 46 Q'+xm+' 10 '+x2+' 46" fill="none" stroke="'+col+'" stroke-width="3"/><path d="M'+x2+' 46 l'+(-8*st)+' -5 m'+(8*st)+' 5 l'+(-1*st)+' -10" stroke="'+col+'" stroke-width="3" fill="none" stroke-linecap="round"/>'}}
  else h+=cm(I.c0,I.whole?'ghost':'cur');
  return '<svg class="fig schuif" viewBox="0 0 '+W+' 98" style="max-width:'+Math.round(W*1.15)+'px" role="img" aria-label="'+(o.aria||'De komma verschuift')+'">'+h+'</svg>'}
/* ---------- widget: komma onder komma (fout – goed – nullen aanvullen). op = '+' of '−' ---------- */
function wKomma(box,EX,op){let i=0,k=0;op=op||'+';
  const dec=x=>(String(x).split(',')[1]||'').length;
  const paint=()=>{const xs=EX[i],dm=Math.max(...xs.map(dec)),pads=xs.filter(x=>dec(x)<dm);
    const fig=k===0?kgrid(xs,'rechts',{op,bad:true}):k===1?kgrid(xs,'komma',{op,hlc:true}):kgrid(xs,'komma',{op,hlc:true,pad:true});
    const say=k===0?'Zo is het <b>fout</b>. De getallen staan rechts tegen elkaar. De komma\'s staan niet onder elkaar.'
      :k===1?'Zo is het <b>goed</b>: komma onder komma.'+(op==='−'?' Het grootste getal staat boven.':'')+' Nu staan de eenheden onder de eenheden. En de tienden onder de tienden.'
      :'Vul aan met nullen. Dan hebben de getallen evenveel cijfers achter de komma. '+pads.map(x=>dec(x)===0&&String(x).indexOf(',')<0?x+' = '+x+','+'0'.repeat(dm)+'. Een heel getal heeft de komma achteraan.':x+' = '+x+'0'.repeat(dm-dec(x))+'.').join(' ');
    box.innerHTML='<div class="bigv">'+xs[0]+' '+op+' '+xs[1]+'</div>'+fig+'<div class="say">'+say+'</div><div class="row" style="justify-content:center"><button class="btn" id="kb" type="button">'+(k<2?'Volgende':'Andere getallen')+'</button></div>';
    $('#kb',box).onclick=()=>{sfx('tap');if(k<2)k++;else{k=0;i=(i+1)%EX.length}paint()}};
  paint()}
