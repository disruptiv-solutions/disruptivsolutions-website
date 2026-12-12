export function surface(w,h=w){
 const c=document.createElement('canvas')
 c.width=w;c.height=h
 return c.getContext('2d')
}
let idle,prepared
function release(){
 clearTimeout(idle)
 prepared?.terminate()
 prepared=null
}
export function warm(){
 if(!prepared){
  prepared=new Worker('/ornaments/segment.js?v=3')
  prepared.onerror=release
 }
 clearTimeout(idle)
 idle=setTimeout(release,60000)
}
function segment(data){
 return new Promise((resolve,reject)=>{
  warm();clearTimeout(idle)
  const worker=prepared
  const finish=mask=>{
   clearTimeout(timer);release()
   if(mask)resolve(mask)
   else reject(Error('The cutout tool couldn’t load. Check your connection and try again.'))
  }
  const timer=setTimeout(()=>finish(null),60000)
  worker.onerror=()=>finish(null)
  worker.onmessage=e=>finish(e.data)
  worker.postMessage(data,[data.buffer])
 })
}
// Keep substantial subjects together. Ignore loose background fragments.
export async function cut(photo){
 const n=320,ctx=surface(n)
 ctx.drawImage(photo,0,0,n,n)
 const pixels=ctx.getImageData(0,0,n,n)
 const mask=await segment(pixels.data)
 const seen=new Uint8Array(mask.length)
 const groups=[]
 for(let i=0;i<mask.length;i++){
  if(seen[i]||mask[i]<.35)continue
  const group=[i];seen[i]=1
  for(let j=0;j<group.length;j++){
   const p=group[j]
   for(const q of [p-n,p+n,p-1,p+1]){
    if(!seen[q]&&mask[q]>=.35&&Math.abs(p%n-q%n)<=1){group.push(q);seen[q]=1}
   }
  }
  if(group.length>=500)groups.push(group)
 }
 groups.sort((a,b)=>b.length-a.length)
 const best=groups.slice(0,6).filter(group=>group.length>=groups[0].length*.22).flat()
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
export function ornament(image,size=640){
 const face=surface(size),rim=surface(size)
 face.drawImage(image,0,0,size,size)
 const pixels=face.getImageData(0,0,size,size).data
 let x=size/2,y=size,score=Infinity
 for(let i=3;i<pixels.length;i+=4){
  if(pixels[i]<160)continue
  const u=(i>>2)%size,v=i>>2
  const height=Math.floor(v/size),cost=height+Math.abs(u-size/2)*.65
  if(cost<score){score=cost;x=u;y=height}
 }
 const ratio=size/640
 x/=ratio;y/=ratio
 const metal=(c,x1,y1,x2,y2)=>{
  const g=c.createLinearGradient(x1,y1,x2,y2)
  ;['#9e5a20','#fff1af','#c18943','#f8ce79','#83501b','#ffe6a1'].forEach((s,i)=>g.addColorStop(i/5,s))
  return g
 }
 function outline(c,r,color){
  r*=ratio
  for(let i=0;i<36;i++)c.drawImage(image,Math.sin(i*Math.PI/18)*r,Math.cos(i*Math.PI/18)*r,size,size)
  c.globalCompositeOperation='source-in';c.fillStyle=color;c.fillRect(0,0,size,size)
  c.globalCompositeOperation='source-over'
 }
 outline(rim,25,metal(rim,0,0,530*ratio,600*ratio))
 const edge=surface(size)
 edge.drawImage(rim.canvas,0,0)
 edge.globalCompositeOperation='source-atop';edge.fillStyle='#58250d85';edge.fillRect(0,0,size,size)
 const trim=surface(size)
 outline(trim,21,'#fff1d9')
 const paper=trim.getImageData(0,0,size,size)
 for(let i=0;i<paper.data.length;i+=4){
  if(!paper.data[i+3])continue
  const tint=Math.random()*22-14
  for(let k=0;k<3;k++)paper.data[i+k]+=tint
 }
 trim.putImageData(paper,0,0)
 rim.drawImage(trim.canvas,0,0);rim.drawImage(face.canvas,0,0)
 return function paint(ctx,yaw=0,pitch=0,swing=0,progress=1){
  const w=ctx.canvas.width,h=ctx.canvas.height
  ctx.clearRect(0,0,w,h)
  ctx.save()
  ctx.translate(w/2,0);ctx.scale(w/800,h/830)
  ctx.rotate(swing)
  const hook=y+104
  const ease=(start,end)=>{
   const u=Math.min(1,Math.max(0,(progress-start)/(end-start)))
   return u*u*(3-2*u)
  }
  const stack=ease(.22,.54),loop=ease(.53,.75),thread=ease(.72,.95)
  ctx.save()
  ctx.globalAlpha=thread
  ctx.translate(0,(thread-1)*hook)
  ctx.beginPath();ctx.moveTo(-1,-16);ctx.lineTo(-2,hook-42);ctx.lineTo(3,hook-42);ctx.lineTo(2,-16)
  ctx.fillStyle=metal(ctx,-2,0,3,0);ctx.fill()
  ctx.restore()
  ctx.translate(0,hook)
  const a=Math.cos(yaw),b=Math.sin(yaw),c=Math.cos(pitch),d=Math.sin(pitch)
  ctx.save()
  ctx.transform(a,b*d,0,c,0,0)
  ctx.scale(loop,loop)
  ctx.strokeStyle=metal(ctx,-36,-25,31,7);ctx.lineWidth=9
  ctx.beginPath();ctx.ellipse(0,-17,24,33,0,0,Math.PI*2);ctx.stroke()
  ctx.fillStyle=ctx.strokeStyle;ctx.fillRect(-19,-8,38,44)
  ctx.restore()
  ctx.save()
  ctx.globalAlpha=stack
  ctx.translate(0,38*(1-stack))
  for(let z=-37;z<=1;z+=2){
   ctx.save()
   ctx.transform(a,b*d,0,c,z*b,-z*a*d)
   ctx.drawImage(z===1?rim.canvas:edge.canvas,-x,24-y,640,640)
   ctx.restore()
  }
  ctx.restore()
  if(stack<1){
   ctx.save()
   ctx.transform(a,b*d,0,c,b,-a*d)
   ctx.beginPath()
   ctx.rect(-x,24-y,640,640*ease(0,.27))
   ctx.clip()
   ctx.drawImage(face.canvas,-x,24-y,640,640)
   ctx.restore()
  }
  ctx.translate(0,21)
  const punch=ease(.47,.62)
  ctx.scale(punch,punch);ctx.translate(0,-21)
  ctx.fillStyle=metal(ctx,-10,10,11,28)
  ctx.beginPath();ctx.arc(0,21,15,0,Math.PI*2);ctx.fill()
  ctx.fillStyle='#302517';ctx.beginPath();ctx.arc(0,21,7,0,Math.PI*2);ctx.fill()
  ctx.restore()
 }
}
export function mount(canvas,image,assemble=false){
 const ctx=canvas.getContext('2d')
 const draw=ornament(image)
 let yaw=-.24,pitch=0,swing=0,v=0,drag=null,raf
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const clamp=n=>Math.max(-1,Math.min(1,n))
 const started=performance.now()
 let building=assemble&&!reduced
 function update(){
  if(building){
   const t=Math.min(1,(performance.now()-started)/1250)
   yaw=-.43+.6*t
   swing=.08*Math.sin(3*Math.PI*t)*(1-t)
   draw(ctx,yaw,pitch,swing,t)
   building=t<1
   if(building)raf=requestAnimationFrame(update)
   return
  }
  if(!drag&&!reduced){
   yaw+=(.18-yaw)*.07;pitch*=.89
   v=(v-.035*swing)*.93;swing+=v
  }
  draw(ctx,yaw,pitch,swing)
  if(!drag&&!reduced&&Math.abs(yaw-.18)+Math.abs(pitch)+Math.abs(v)+Math.abs(swing)>.002)raf=requestAnimationFrame(update)
 }
 function refresh(){cancelAnimationFrame(raf);update()}
 canvas.onpointerdown=e=>{
  building=false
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
   e.preventDefault();building=false;yaw=e.key==='ArrowLeft'?-.85:.85;refresh()
  }
 }
 refresh()
 return ()=>cancelAnimationFrame(raf)
}

// Adjust midtones on the cutout only. Keep the source pixels and alpha mask intact.
export function polish(photo){
 const ctx=surface(photo.width,photo.height)
 ctx.drawImage(photo,0,0)
 const frame=ctx.getImageData(0,0,photo.width,photo.height),p=frame.data
 const light=i=>.2126*p[i]+.7152*p[i+1]+.0722*p[i+2]
 let sum=0,count=0
 for(let i=0;i<p.length;i+=4){
  if(p[i+3]<128)continue
  sum+=light(i);count++
 }
 const lift=Math.max(-14,Math.min(32,(136-sum/Math.max(1,count))*.45))
 for(let i=0;i<p.length;i+=4){
  if(!p[i+3])continue
  const y=light(i),mid=4*y*(255-y)/(255*255)
  const delta=(lift+(y-120)*.105)*mid
  for(let k=0;k<3;k++)p[i+k]+=delta+(p[i+k]-y)*.1
 }
 ctx.putImageData(frame,0,0)
 return ctx.canvas
}
