/* ---------- knoppen om mee te spelen: delen ---------- */
/* eerlijk verdelen: p stippen over g bakjes, r rondes gedaan */
function verdeelSvg(p,g,r){const left=p-r*g,W=320,pc=8,ds=20,R=7,py0=16,rowsP=Math.ceil(p/pc);let h='';
  for(let i=0;i<left;i++){const row=Math.floor(i/pc),col=i%pc,nr=Math.min(pc,left-row*pc);h+='<circle cx="'+(W/2-(nr-1)*ds/2+col*ds).toFixed(1)+'" cy="'+(py0+row*ds)+'" r="'+R+'" fill="#e8590c"/>'}
  const by=py0+rowsP*ds+8,bw=Math.min(70,(W-16-(g-1)*8)/g),per=Math.ceil(p/g),bh=Math.ceil(per/2)*ds+12,x0=(W-(g*bw+(g-1)*8))/2;
  for(let k=0;k<g;k++){const bx=x0+k*(bw+8);h+='<rect x="'+bx.toFixed(1)+'" y="'+by+'" width="'+bw.toFixed(1)+'" height="'+bh+'" rx="10" fill="#fff" stroke="#c9a582" stroke-width="2"/>';
    for(let i=0;i<r;i++){const row=Math.floor(i/2),col=i%2;h+='<circle cx="'+(bx+bw/2-ds/2+col*ds).toFixed(1)+'" cy="'+(by+16+row*ds)+'" r="'+R+'" fill="#1769d2"/>'}}
  return '<svg class="fig verdeel" viewBox="0 0 '+W+' '+(by+bh+4)+'" role="img" aria-label="'+p+' snoepjes eerlijk verdelen over '+g+' bakjes">'+h+'</svg>'}
const VX=[[12,3],[10,2],[15,5],[16,4]];
function wVerdeel(box){let i=0,r=0;
  const paint=()=>{const p=VX[i][0],g=VX[i][1],q=p/g,done=r===q;
    box.innerHTML='<div class="bigv">'+p+' : '+g+' = '+(done?'<span class="t">'+q+'</span>':'?')+'</div>'+verdeelSvg(p,g,r)
     +'<div class="say">'+(r===0?'Verdeel <b>'+p+'</b> snoepjes eerlijk over <b>'+g+'</b> kinderen. Elk bakje is van één kind.':!done?'Ronde '+r+': ieder kind krijgt er 1 bij. Er zijn nog '+(p-r*g)+' snoepjes over.':'Alles is verdeeld. Ieder kind krijgt <b>'+q+'</b>.<br>'+p+' : '+g+' = <b>'+q+'</b>. Want '+g+' × '+q+' = '+p+'.')+'</div>'
     +'<div class="row" style="justify-content:center"><button class="btn" id="vb" type="button">'+(done?'Andere som':'Verdeel')+'</button></div>';
    $('#vb',box).onclick=()=>{sfx('tap');if(!done)r++;else{r=0;i=(i+1)%VX.length}paint()}};
  paint()}
/* keer en delen horen bij elkaar */
const FX=[[4,6],[3,8],[7,5],[6,9]];
function wFamilie(box){let i=0,k=0;
  const paint=()=>{const a=FX[i][0],b=FX[i][1],p=a*b;
    box.innerHTML='<div class="bigv">'+a+', '+b+' en '+p+'</div><div class="fam"><div class="k">'+a+' × '+b+' = '+p+'</div><div class="k">'+b+' × '+a+' = '+p+'</div>'
     +(k?'<div class="d">'+p+' : '+b+' = '+a+'</div><div class="d">'+p+' : '+a+' = '+b+'</div>':'')+'</div>'
     +'<div class="say">'+(k?'Bij een keersom horen <b>twee deelsommen</b>. Weet je '+a+' × '+b+' = '+p+'? Dan weet je ook '+p+' : '+b+' = '+a+' en '+p+' : '+a+' = '+b+'.':'Deze drie getallen horen bij elkaar. Je kunt er twee keersommen mee maken.')+'</div>'
     +'<div class="row" style="justify-content:center"><button class="btn" id="fb" type="button">'+(k?'Andere getallen':'Laat de deelsommen zien')+'</button></div>';
    $('#fb',box).onclick=()=>{sfx('tap');if(!k)k=1;else{k=0;i=(i+1)%FX.length}paint()}};
  paint()}
/* delen met splitsen: 63 : 3 = 60 : 3 + 3 : 3 */
const SPD=[[63,3,60,3],[84,4,80,4],[96,3,90,6],[72,4,40,32]];
function wSplitsD(box){let i=0,k=0;
  const paint=()=>{const a=SPD[i][0],d=SPD[i][1],x=SPD[i][2],y=SPD[i][3],q=a/d;
    let h='<div class="bigv">'+a+' : '+d+(k>=3?' = <span class="t">'+q+'</span>':'')+'</div><div class="spl">';
    if(k>=1)h+='<div class="sb t">'+x+' : '+d+' = '+x/d+'</div>';
    if(k>=2)h+='<div class="sb e">'+y+' : '+d+' = '+y/d+'</div>';
    h+='</div>';
    const say=['Splits '+a+' in <b>'+x+'</b> en <b>'+y+'</b>.'+(i===3?' Kies getallen die je makkelijk door '+d+' kunt delen.':''),
      x+' : '+d+' = <b>'+x/d+'</b>. Denk aan '+x/10+' : '+d+' = '+x/10/d+'. Met een 0 erachter.',
      y+' : '+d+' = <b>'+y/d+'</b>.',
      'Tel op: '+x/d+' + '+y/d+' = <b>'+q+'</b>. Dus '+a+' : '+d+' = '+q+'.'][k];
    box.innerHTML=h+'<div class="say">'+say+'</div><div class="row" style="justify-content:center"><button class="btn" id="sdb" type="button">'+(k<3?'Volgende stap':'Nieuwe som')+'</button></div>';
    $('#sdb',box).onclick=()=>{sfx('tap');if(k<3)k++;else{k=0;i=(i+1)%SPD.length}paint()}};
  paint()}
const WID={verdeel:wVerdeel,familie:wFamilie,splitsd:wSplitsD,
  staart1:b=>divStep(b,[[63,3],[46,2],[4844,4]]),
  staart2:b=>divStep(b,[[72,4],[96,6],[156,4],[735,5]]),
  film:b=>filmW(b,{id:'E4naZqfGBEs',title:'Delen 4 – Een staartdeling maken',credit:'Filmpje: "Delen 4 – Een staartdeling maken" van Goed Rekenonderwijs.'})};
