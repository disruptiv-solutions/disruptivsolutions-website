export function surface(w,h=w){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 return c.getContext('2d')
}
function segment(data){
 return new Promise((resolve,reject)=>{
  const worker=new Worker('/ornaments/segment.js')
  const finish=mask=>{
   clearTimeout(timer);worker.terminate()
   if(mask)resolve(mask)
   else reject(Error('The cutout tool couldn’t load. Check your connection and try again.'))
  }
  const timer=setTimeout(()=>finish(null),60000)
  worker.onerror=()=>finish(null)
  worker.onmessage=e=>finish(e.data)
  worker.postMessage(data,[data.buffer])
 })
}
// Keep the main connected subject. Ignore loose background fragments.
export async function cut(photo){
 const n=320,ctx=surface(n)
 ctx.drawImage(photo,0,0,n,n)
 const pixels=ctx.getImageData(0,0,n,n)
 const mask=await segment(pixels.data)
 const seen=new Uint8Array(mask.length)
 let best=[]
 for(let i=0;i<mask.length;i++){
  if(seen[i]||mask[i]<.35)continue
  const group=[i];seen[i]=1
  for(let j=0;j<group.length;j++){
   const p=group[j]
   for(const q of [p-n,p+n,p-1,p+1]){
    if(!seen[q]&&mask[q]>=.35&&Math.abs(p%n-q%n)<=1){group.push(q);seen[q]=1}
   }
  }
  if(group.length>best.length)best=group
 }
 if(best.length<500||best.length>n*n*.97)throw Error('Try a photo with one clear subject and a little space around it.')
 let l=n,t=n,r=0,b=0
 const alpha=ctx.createImageData(n,n)
 for(const i of best){
  const x=i%n,y=Math.floor(i/n)
  l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y)
  alpha.data[i*4+3]=(mask[i]-.35)*680
 }
 ctx.putImageData(alpha,0,0)
 const w=r-l+1,h=b-t+1
 const scale=560/Math.max(w*photo.width,h*photo.height)
 const dw=w*photo.width*scale,dh=h*photo.height*scale
 const result=surface(640),dest=[(640-dw)/2,(640-dh)/2,dw,dh]
 result.drawImage(photo,l*photo.width/n,t*photo.height/n,w*photo.width/n,h*photo.height/n,...dest)
 result.globalCompositeOperation='destination-in'
 result.drawImage(ctx.canvas,l,t,w,h,...dest)
 result.globalCompositeOperation='source-over'
 return result.canvas
}

// Orthographic projection of a die-cut slab. Each slice has the photo's
// silhouette, and the cord attaches to the highest point near the middle.
export function ornament(image){
 const face=surface(640),rim=surface(640)
 face.drawImage(image,0,0,640,640)
 const pixels=face.getImageData(0,0,640,640).data
 let x=320,y=640,score=Infinity
 for(let i=3;i<pixels.length;i+=4){
  if(pixels[i]<160)continue
  const u=(i>>2)%640,v=i>>2
  const height=Math.floor(v/640),cost=height+Math.abs(u-320)*.65
  if(cost<score){score=cost;x=u;y=height}
 }
 const metal=(c,x1,y1,x2,y2)=>{
  const g=c.createLinearGradient(x1,y1,x2,y2)
  ;['#9e5a20','#fff1af','#c18943','#f8ce79','#83501b','#ffe6a1'].forEach((s,i)=>g.addColorStop(i/5,s))
  return g
 }
 function outline(c,r,color){
  for(let i=0;i<36;i++)c.drawImage(image,Math.sin(i*Math.PI/18)*r,Math.cos(i*Math.PI/18)*r,640,640)
  c.globalCompositeOperation='source-in';c.fillStyle=color;c.fillRect(0,0,640,640)
  c.globalCompositeOperation='source-over'
 }
 outline(rim,18,metal(rim,0,0,530,600))
 const edge=surface(640)
 edge.drawImage(rim.canvas,0,0)
 edge.globalCompositeOperation='source-atop';edge.fillStyle='#58250d85';edge.fillRect(0,0,640,640)
 const trim=surface(640)
 outline(trim,13,'#fff4dc')
 rim.drawImage(trim.canvas,0,0);rim.drawImage(face.canvas,0,0)
 return function paint(ctx,yaw=0,pitch=0,swing=0){
  const w=ctx.canvas.width,h=ctx.canvas.height
  ctx.clearRect(0,0,w,h)
  ctx.save()
  ctx.translate(w/2,0);ctx.scale(w/800,h/830)
  ctx.rotate(swing)
  const hook=y+104
  ctx.beginPath();ctx.moveTo(-1,-16);ctx.lineTo(-2,hook-42);ctx.lineTo(3,hook-42);ctx.lineTo(2,-16)
  ctx.fillStyle=metal(ctx,-2,0,3,0);ctx.fill()
  ctx.translate(0,hook)
  const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch)
  ctx.save()
  ctx.transform(a,b*d,0,c,0,0)
  ctx.strokeStyle=metal(ctx,-36,-25,31,7);ctx.lineWidth=9
  ctx.beginPath();ctx.ellipse(0,-17,24,33,0,0,Math.PI*2);ctx.stroke()
  ctx.fillStyle=ctx.strokeStyle;ctx.fillRect(-19,-8,38,44)
  ctx.restore()
  for(let z=-29;z<=1;z+=2){
   ctx.save()
   ctx.transform(a,b*d,0,c,z*b,-z*a*d)
   ctx.drawImage(z===1?rim.canvas:edge.canvas,-x,24-y)
   ctx.restore()
  }
  ctx.fillStyle=metal(ctx,-10,10,11,28)
  ctx.beginPath();ctx.arc(0,21,11,0,Math.PI*2);ctx.fill()
  ctx.restore()
 }
}
export function mount(canvas,image){
 const ctx=canvas.getContext('2d')
 const draw=ornament(image)
 let yaw=-.24,pitch=0,swing=0,v=0,drag=null,raf
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const clamp=n=>Math.max(-1,Math.min(1,n))
 function update(){
  if(!drag&&!reduced){
   yaw+=(.18-yaw)*.07;pitch*=.89
   v=(v-.035*swing)*.93;swing+=v
  }
  draw(ctx,yaw,pitch,swing)
  if(!drag&&!reduced&&Math.abs(yaw-.18)+Math.abs(pitch)+Math.abs(v)+Math.abs(swing)>.002)raf=requestAnimationFrame(update)
 }
 function refresh(){cancelAnimationFrame(raf);update()}
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch];v=0
 }
 canvas.onpointermove=e=>{
  if(!drag)return
  const dx=(e.clientX-drag[0])/canvas.clientWidth
  yaw=clamp(drag[2]+dx*3);pitch=.55*clamp(drag[3]/.55+(drag[1]-e.clientY)/canvas.clientHeight*4)
  swing=-clamp(dx*3)*.105;refresh()
 }
 canvas.onlostpointercapture=()=>{drag=null;refresh()}
 canvas.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();yaw=e.key==='ArrowLeft'?-.85:.85;refresh()
  }
 }
 refresh()
 return ()=>cancelAnimationFrame(raf)
}
