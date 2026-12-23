// All geometry is in mm, with the vertical coordinate increasing downwards.
function templatePDF(at,width,depth,hole,n,title){
 const f=x=>x.toFixed(5), scale=72/25.4
 const samples=Array.from({length:4097},(_,k)=>at(k/4096))
 const yy=samples.map(p=>p[1])
 const top=hole?Math.max(0,...yy):0
 const h=hole?top-Math.min(0,...yy):depth
 // Contact coordinates are centered. End profiles already start at x=0.
 const coord=([x,y])=>[x+(hole?width/2:0)+6,(hole?top-y:y)+12]
 const W=width+12,H=h+25
 function layout(pw,ph){
  let w=pw-30,b=ph-52,cols=Math.max(1,Math.ceil((W-10)/(w-10))),rows=Math.max(1,Math.ceil((H-10)/(b-10)))
  return {pw,ph,w,b,cols,rows,pages:cols*rows}
 }
 let l=layout(210,297),alt=layout(297,210)
 if(alt.pages<l.pages)l=alt
 const {pw,ph,w,b,cols,rows,pages}=l
 if(pages>100||!Number.isFinite(pages))throw Error('印刷は100枚までです。寸法を確認してください。')
 const line=(x,y,u,v)=>[x,y,'m',u,v,'l S'].join(' ')+'\n'
 const label=(x,y,t,size=3)=>'BT /F '+size+' Tf 1 0 0 -1 '+x+' '+y+' Tm ('+t+') Tj ET\n'
 const pair=p=>coord(p).map(f).join(' ')
 const y0=12+top
 let g='0.14 w 0.55 G [2 1] 0 d\n'+line(6,y0,W-6,y0)
 if(hole){
  g+=line(W/2,5,W/2,H-5)+label(W/2+1,5,'+ AXIS')+label(W/2+1,y0+4,'0')
 }else{
  for(let k=0;k<=n;k++){
   const x=6+width*k/n
   if(k===0||k===n)g+='0 G [] 0 d '+line(x,12,x,H-4)+'0.55 G [2 1] 0 d\n'
   else if(width/n>=1)g+=line(x,12,x,H-4)
   if(k===n||k===0||(k%Math.ceil(9*n/width)===0&&width*(n-k)/n>=9))g+=label(x-1,9,k)
  }
  g+='0 G [] 0 d '+line(6,H-4,W-6,H-4)+label(7,H-6,'KEEP',2.5)
 }
 g+='0 G 0.24 w [] 0 d\n'+samples.map((p,k)=>pair(p)+(k?' l':' m')).join('\n')+' S\n'
 if(hole||width/n>=1)for(let k=0;k<n;k++){
  let [x,y]=coord(at(k/n));g+=line(x-.35,y,x+.35,y)
 }
 const objects=['','<< /Type /Catalog /Pages 2 0 R >>','','<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>']
 const stream=(s,attr='')=>'<< '+attr+' /Length '+s.length+' >>\nstream\n'+s+'endstream'
 objects.push(stream(g,'/Type /XObject /Subtype /Form /BBox [0 0 '+W+' '+H+'] /Resources << /Font << /F 3 0 R >> >>'))
 const kids=[]
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  let x=15-col*(w-10),y=27-row*(b-10)
  let s='q '+scale+' 0 0 -'+scale+' 0 '+ph*scale+' cm\n'
  s+=label(15,14,title,3.2)+label(15,21,'A4   1:1    W '+width.toFixed(2)+' mm    N '+n+'    ROW '+(row+1)+'/'+rows+'    COL '+(col+1)+'/'+cols+(pages>1?'    Overlap 10 mm':''))
  s+='q 15 27 '+w+' '+b+' re W n 1 0 0 1 '+x+' '+y+' cm /G Do Q\n'
  s+='0.15 w 0 G\n'
  for(const xx of [20,pw-20])for(const y1 of [32,ph-30])s+=line(xx-2,y1,xx+2,y1)+line(xx,y1-2,xx,y1+2)
  s+=line(15,ph-16,115,ph-16)+line(15,ph-18,15,ph-14)+line(115,ph-18,115,ph-14)+label(120,ph-15,'100 mm   /   Print at 100%')+'Q\n'
  const id=objects.push(stream(s))-1
  kids.push((id+1)+' 0 R')
  objects.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+pw*scale+' '+ph*scale+'] /Contents '+id+' 0 R /Resources << /XObject << /G 4 0 R >> /Font << /F 3 0 R >> >> >>')
 }
 objects[2]='<< /Type /Pages /Count '+pages+' /Kids ['+kids.join(' ')+'] >>'
 let pdf='%PDF-1.4\n',xref='xref\n0 '+objects.length+'\n0000000000 65535 f \n'
 for(let i=1;i<objects.length;i++){
  xref+=String(pdf.length).padStart(10,'0')+' 00000 n \n'
  pdf+=i+' 0 obj\n'+objects[i]+'\nendobj\n'
 }
 return pdf+xref+'trailer\n<< /Size '+objects.length+' /Root 1 0 R >>\nstartxref\n'+pdf.length+'\n%%EOF\n'
}
