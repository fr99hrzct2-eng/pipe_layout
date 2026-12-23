const $=id=>document.getElementById(id),L=i=>String.fromCharCode(65+i),fmt=x=>{
 // Remove trigonometric round-off before rounding half away from zero.
 const units=Math.round(Math.abs(x)*1e8)
 const cents=Math.floor((units+500000)/1000000)
 return (Math.sign(x)*cents/100).toFixed(2)
}
let pipes=[{d:60.5},{d:42.7,p:0,a:60,m:'branch',n:16}],i=1,side=false,data
try{let v=JSON.parse(localStorage.pipeV1);if(v){pipes=v.pipes;i=v.i}}catch{}
const j=()=>pipes[i]
function openJoint(idx){
 i=idx;side=false
 const b=j()
 $('parent').innerHTML=pipes.slice(0,i).map((_,k)=>'<option value="'+k+'">'+L(k)+'</option>').join('')
 $('parent').value=b.p;$('mode').value=b.m;$('angle').value=b.a;$('count').value=b.n
 $('diaA').value=pipes[b.p].d;$('diaB').value=b.d
 $('remove').hidden=i!==pipes.length-1||i===1;$('unit').hidden=!$('remove').hidden
 tabs();render()
}
function tabs(){
 $('tabs').innerHTML=pipes.slice(1).map((p,k)=>'<button class="'+(k+1===i?'on':'')+'" onclick="openJoint('+(k+1)+')">'+L(p.p)+' ─ '+L(k+1)+'</button>').join('')+(pipes.length<26?'<button class="add" onclick="add()">＋ 管を追加</button>':'')
}
function add(){
 pipes.push({p:i,d:j().d,a:90,n:j().n,m:'branch'});openJoint(pipes.length-1);$('tabs').scrollLeft=9999
}
$('remove').onclick=()=>{if(confirm(L(i)+' を削除しますか？')){pipes.pop();openJoint(i-1)}}
$('parent').onchange=e=>{j().p=+e.target.value;openJoint(i)}
$('mode').onchange=e=>{j().m=e.target.value;render()}
for(let [id,key] of Object.entries({diaA:'d',diaB:'d',angle:'a',count:'n'}))$(id).oninput=e=>{(id==='diaA'?pipes[j().p]:j())[key]=+e.target.value;render()}
document.querySelectorAll('.controls button').forEach(el=>el.onclick=()=>{$('count').value=j().n=+el.textContent;render()})
function switchSide(v){side=v;render()}
function sketch(A,B,D,d,a,m){
 const t=a*Math.PI/180,c=Math.cos(t),s=Math.sin(t),r=32*d/D
 const grad=(id,col)=>'<linearGradient id="'+id+'" x2="0" y2="1">'+col.map((x,k)=>'<stop offset="'+[0,.24,.65,1][k]+'" stop-color="'+x+'"/>').join('')+'</linearGradient>'
 function pipe(id,h,angle,len,start,name,dia){
 return '<g transform="rotate('+(-angle)+')"><path d="M'+start+' L'+len+' '+h+' V'+(-h)+' Z" fill="url(#'+id+')" stroke="#b2e5eb"/><ellipse cx="'+len+'" rx="9" ry="'+h+'" fill="#123446" stroke="#c5e8ec" stroke-width="3"/><path d="M-16 0H'+(len+21)+'" stroke="#e0faff" stroke-dasharray="9 5 2 5"/><g transform="translate('+(len+40)+' 0) rotate('+angle+')"><text y="5" fill="'+(id==='a'?'#a0d8ff':'#64f4d9')+'" font-size="20" font-weight="bold">'+name+'</text><text y="23" font-size="14" fill="white">φ'+dia+'</text></g></g>'
 }
 const k=Math.min(70,32/Math.tan(t/2)),end=m?155:185
 // Project the front half of the cylinder intersection onto the drawing plane.
 const radius=m?32:Math.min(32,65*Math.tan(Math.min(t,Math.PI-t)/2))
 const rb=radius*d/D
 const seam=Array.from({length:161},(_,k)=>{
  const u=rb*(k/80-1)
  return (Math.sqrt(Math.max(0,radius**2-rb**2+u*u))+c*u)/s+' '+u
 }).join(' L')
 let left=m?Math.min(-80,195*c-54):-239,right=m?247:245
 return '<svg viewBox="'+left+' -250 '+(right-left)+' 335" text-anchor="middle">'+grad('a',['#568fc0','#b5d9f3','#518bbe','#26577a'])+grad('b',['#2a9a91','#9cf4db','#32b6a6','#10675f'])+
 pipe('a',radius,0,end,m?k+' -32 L'+(-k)+' 32':'-157 '+(-radius)+' V'+radius,A,D)+
 (m?'':'<path d="M-174 0H0" stroke="white" stroke-dasharray="8 4"/>')+
 pipe('b',rb,a,155,m?(-k)+' '+(-r)+' L'+k+' '+r:seam,B,d)+
 '<path d="M76 0 A76 76 0 0 0 '+76*c+' '+(-76*s)+'" stroke="#ffbd5e" stroke-width="2.5" fill="none"/><g transform="translate('+108*Math.cos(t/2)+' '+(-108*Math.sin(t/2))+')"><rect x="-33" y="-15" width="66" height="30" rx="8" fill="#153749"/><text fill="#ffce7a" font-size="19" font-weight="bold" y="6">'+a+'°</text></g></svg>'
}
function render(){
 const {p,d,a,m:mode,n}=j(),D=pipes[p].d,A=L(p),B=L(i),m=mode==='miter'
 $('la').textContent=A+(m?'（基準管）':'（主管）');$('lb').textContent=B+(m?'（相手管）':'（枝管）')
 $('note').textContent=m?'同径の管を等角度で切断します。直線は180°。':B+' の端を '+A+' の側面に合わせます。'
 $('legend').textContent=A+(m?' 基準管':' 主管')+' φ'+D+' ／ '+B+(m?' 相手管':' 枝管')+' φ'+d
 $('parts').innerHTML=[B+' の小口',A+(m?' の小口':' の交線')].map((x,k)=>'<button class="'+(+side===k?'active':'')+'" onclick="switchSide('+!!k+')">'+x+'</button>').join('')
 const err=!(D>0&&d>0&&D<=100000&&d<=100000)?'外径は 0 より大きく 100000 mm 以下にしてください。':!(a>0&&a<180)?'角度は 0° より大きく 180° 未満にしてください。':m&&D!==d?'留め継ぎは同じ外径を入力してください。':!m&&d>D?'枝管 '+B+' の外径を '+A+' 以下にしてください。':''
 $('drawing').innerHTML=err?'条件を確認してください':sketch(A,B,D,d,a,m)
 $('msg').textContent=err
 if(!err&&j().flip){
  const svg=$('drawing').firstElementChild
  svg.style.transform='scaleY(-1)'
  svg.querySelectorAll('text').forEach(el=>{
   el.style.transformBox='fill-box';el.style.transformOrigin='center';el.style.transform='scaleY(-1)'
  })
 }
 $('flip').setAttribute('aria-pressed',!!j().flip)
 $('readout').textContent=''
 $('print').disabled=true
 document.querySelectorAll('.controls button').forEach(el=>el.classList.toggle('on',+el.textContent===n))
 ;['stats','chart','guide','head','rows'].forEach(id=>$(id).innerHTML='')
 $('csv').disabled=true
 if(err)return
 if(!Number.isInteger(n)||n<2||n>720){$('guide').textContent='分割数は 2〜720 の整数です。';return}
 try{localStorage.pipeV1=JSON.stringify({pipes,i})}catch{}
 const {width,depth,at,hole}=profile(D,d,a,m,side)
 const points=Array.from({length:n+1},(_,k)=>at(k/n))
 const stats=hole?[[A+' 展開幅',width],[B+' 分割ピッチ',Math.PI*d/n],['交線の周方向幅',D*Math.asin(d/D)]]:[['展開幅',width],['分割ピッチ',width/n],['最大切込',depth]]
 $('stats').innerHTML=stats.map(([label,val])=>'<div><small>'+label+'</small><strong>'+fmt(val)+'</strong></div>').join('')
 $('guide').textContent=hole?'原点は両中心軸の交点から '+B+' 側へ、'+A+' の軸に直角に進んだ管表面の点。軸方向の＋は図の '+A+' 側。点番号は '+B+' の小口と共通です。周方向は曲面に沿った距離です。':'点0は '+(side?B:A)+' 側を向く母線。最も突き出た先端を通る直角の線から、管の奥へ切込を測ります。薄緑が残す側です。'
 $('print').disabled=false
 $('print').onclick=()=>{
  try{
   const title=A+' OD '+D+' / '+B+' OD '+d+'   '+a+' deg   '+(side?A:B)+(hole?'  CONTACT':m?'  MITER':'  SADDLE')
   const pdf=templatePDF(at,width,depth,hole,n,title)
   const url=URL.createObjectURL(new Blob([pdf],{type:'application/pdf'}))
   const link=document.createElement('a')
   link.href=url;link.target='_blank';link.rel='noopener';link.click()
   setTimeout(()=>URL.revokeObjectURL(url),300000)
  }catch(e){alert(e.message)}
 }
 const head=['点','角度 °',...(hole?['周方向 mm','軸方向 mm']:['幅位置 mm','切込 mm'])]
 data=[head,...points.map(([x,y],k)=>[k,fmt(360*k/n),fmt(x),fmt(y)])]
 $('head').innerHTML='<tr>'+head.map(v=>'<th>'+v+'</th>').join('')+'</tr>'
 $('rows').innerHTML=data.slice(1).map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')
 $('csv').disabled=false
 let chosen=0
 function select(k){
  chosen=k
  draw(at,points,n,hole,width,depth,k)
  $('readout').textContent='点 '+k+'　'+(hole?'周方向 ':'幅位置 ')+data[k+1][2]+'　'+(hole?'軸方向 ':'切込 ')+data[k+1][3]+' mm'
  $('rows').querySelector('.selected')?.classList.remove('selected')
  $('rows').rows[k].classList.add('selected')
 }
 $('rows').onclick=e=>{let row=e.target.closest('tr');if(row)select(row.sectionRowIndex)}
 $('chart').onclick=e=>{
  const box=$('chart').firstChild.getBoundingClientRect()
  const x=(e.clientX-box.left)*600/box.width,y=(e.clientY-box.top)*256/box.height
  let best=Infinity,idx=chosen
  $('chart').querySelectorAll('circle').forEach((el,k)=>{
   const dist=Math.hypot(x-el.cx.baseVal.value,hole?y-el.cy.baseVal.value:0)
   if(dist<best){best=dist;idx=k}
  })
  select(idx)
  const row=$('rows').rows[idx]
  row.closest('.scroll').scrollTop=idx*row.offsetHeight
 }
 select(0)
}
$('flip').onclick=()=>{j().flip=!j().flip;render()}
function draw(at,points,n,hole,w,h,selected){
 const series=Array.from({length:1441},(_,k)=>at(k/1440))
 const ys=series.map(p=>p[1]),low=hole?Math.min(0,...ys):0,high=hole?Math.max(0,...ys):h
 if(hole)w=4*at(.25)[0]
 const X=x=>78+480*(x/w+(hole?.5:0)),Y=y=>hole?208-170*(y-low)/(high-low):38+154*y/h
 const xy=([x,y])=>X(x)+','+Y(y)
 let svg='<svg viewBox="0 0 600 256" xmlns="http://www.w3.org/2000/svg" fill="#365363" font-size="17" text-anchor="middle">'
 const ticks=new Map()
 for(const [,val] of points)ticks.set(fmt(val),val)
 const current=points[selected][1]
 const list=[...ticks.values()].sort((a,b)=>Y(a)-Y(b))
 const visible=list.length<=9?list:[current]
 if(list.length>9)for(const v of list)if(visible.every(u=>Math.abs(Y(u)-Y(v))>=22))visible.push(v)
 visible.sort((a,b)=>Y(a)-Y(b))
 let prev=12
 visible.forEach((v,k)=>{
  const z=Y(v),pos=Math.min(206-21*(visible.length-1-k),Math.max(prev+21,z))
  prev=pos
  const active=fmt(v)===fmt(current)
  svg+='<path d="M69 '+pos+' L78 '+z+'H558" stroke="'+(active?'#df892c':'#b6ccd4')+'" fill="none"/><text x="66" y="'+(pos+5)+'" fill="'+(active?'#a25000':'#365363')+'" text-anchor="end">'+fmt(v)+'</text>'
 })
 if(hole)svg+='<path d="M318 25V222 M78 '+Y(0)+'h480" stroke="#77919a" stroke-dasharray="5 4"/><text x="318" y="244">周方向 (mm)　／　縦軸は軸方向</text>'
 else svg+='<path d="M78 38H558" stroke="#dc852e" stroke-width="2"/><text x="318" y="244">横軸は点番号　／　縦軸は切込 (mm)</text>'
 const path='M'+series.map(xy).join(' L')
 svg+='<path d="'+path+(hole?'Z':' V213 H78Z')+'" fill="'+(hole?'#deedf9':'#cbefe5')+'"/>'
 const step=Math.ceil(n/10)
 points.forEach(([x,y],k)=>{
 if(!hole&&(n<=72||k%step===0||k===n))svg+='<path d="M'+X(x)+' 38V213" stroke="#9abdc1" stroke-dasharray="4 3"/>'
 if(!hole&&((k%step===0&&n-k>=step*.65)||k===n))svg+='<text x="'+X(x)+'" y="25">'+k+'</text>'
 })
 svg+='<path d="'+path+'" stroke="#007d71" stroke-width="3.5" fill="none"/>'
 points.forEach(([x,y],k)=>{
 svg+='<circle cx="'+X(x)+'" cy="'+Y(y)+'" r="'+(k===selected?6:n>96?0:n>36?2:4)+'" fill="' + (k===selected?'#e58825':'#086e68') + '" stroke="white"/>'
 if(hole&&k<n&&(4*k)%n===0)svg+='<text x="'+(X(x)+13)+'" y="'+(Y(y)-6)+'">'+k+'</text>'
 })
 $('chart').innerHTML=svg+'</svg>'
}
$('csv').onclick=()=>{
 const link=document.createElement('a'),url=URL.createObjectURL(new Blob(['\ufeff'+data.map(r=>r.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}))
 link.href=url;link.download=L(j().p)+'-'+L(i)+'_'+j().a+'deg_'+(side?L(j().p):L(i))+'_'+j().n+'.csv';link.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
openJoint(i)
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').then(()=>navigator.serviceWorker.ready).then(()=>$('status').textContent='オフライン利用の準備完了').catch(()=>$('status').textContent='オフライン保存を利用できません')
if('serviceWorker' in navigator&&navigator.serviceWorker.controller){
 navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true})
}
