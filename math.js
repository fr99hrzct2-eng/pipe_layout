function profile(D,d,angle,miter,side){
 const R=D/2,r=d/2,a=angle*Math.PI/180,c=Math.cos(a),s=Math.sin(a),k=r/Math.tan(a/2)
 const root=u=>Math.sqrt(Math.max(0,R*R-r*r+u*u))
 const t=u=>(root(u)+u*c)/s
 const lo=miter?-k:t(Math.max(-r,Math.min(r,-c*Math.sqrt(R*R-r*r)/s)))
 const hi=miter?k:Math.max(t(r),t(-r))
 const hole=!miter&&side
 const width=2*Math.PI*(side?R:r)
 function at(f){
  const u=r*Math.cos(2*Math.PI*f)
  return hole?[R*Math.asin(Math.max(-1,Math.min(1,r*Math.sin(2*Math.PI*f)/R))),(root(u)*c+u)/s]:[width*f,(miter?k*u/r:t(u))-lo]
 }
 return {at,width,hi,lo,hole,depth:hi-lo}
}
