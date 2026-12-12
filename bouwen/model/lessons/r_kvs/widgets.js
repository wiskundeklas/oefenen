/* ---------- komma verschuiven: × en : 10, 100, 1000 ---------- */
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
