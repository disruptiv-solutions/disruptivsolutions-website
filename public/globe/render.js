// Orthographic camera. One scene unit is one pixel of the 1254 px studio plate.
const S=1254,R=494,X=621,Y=519
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v))
const {sin,cos,random,sqrt}=Math
function image(url){
 const pic=new Image()
 pic.src=url
 return pic.decode().then(()=>pic)
}
// Trace through a thin glass shell, then intersect a rotating subject plane.
// The studio photograph supplies the distant forest and the walnut base.
function glass(studio){
 const canvas=document.createElement('canvas')
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,preserveDrawingBuffer:true})
 if(!gl)return null
 const program=gl.createProgram()
 function shader(type,source){
  const s=gl.createShader(type)
  gl.shaderSource(s,'#version 300 es\n'+source)
  gl.compileShader(s)
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s))
  gl.attachShader(program,s)
 }
 shader(gl.VERTEX_SHADER,`
 out vec2 uv;
 void main(){
   vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
   uv=vec2(v.x,1.-v.y);
   gl_Position=vec4(2.*v-1.,0.,1.);
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 in vec2 uv;
 out vec4 pixel;
 uniform sampler2D plate,subject;
 uniform vec2 turn;
 uniform vec3 placement;
 void main(){
   vec3 color=texture(plate,uv).rgb;
   vec2 p=uv*1254.;
   vec2 q=(p-vec2(621.,519.))/494.;
   float d=dot(q,q);
   if(d<1. && p.y<893.){
     float z=sqrt(1.-d);
     vec3 normal=vec3(q.x,-q.y,z);
     vec3 dir=refract(vec3(0.,0.,-1.),normal,1./1.51);
     vec2 ray=p+vec2(dir.x,-dir.y)*(17.+22.*d);
     float a=turn.x, b=turn.y;
     float offset=sin(a)*90.;
     float u=(ray.x-621.-offset)/cos(a);
     float v=(ray.y-781.+b*23.+sin(b)*sin(a)*u)/cos(b);
     vec2 st=vec2(u,v)/placement.x+placement.yz;
     float shadow=length(vec2(u/(placement.x*.29),(p.y-783.+b*20.)/39.));
     if(placement.x>1.)color*=1.-.49*exp(-shadow*shadow*1.7);
     vec4 tex=texture(subject,clamp(st,0.,1.));
     if(all(greaterThan(st,vec2(0.))) && all(lessThan(st,vec2(1.)))){
       float light=.96+.09*sin(a)*q.x+.08*pow(abs(q.x),2.);
       color=mix(color,tex.rgb*light,tex.a*(1.-smoothstep(-4.,13.,v)));
     }
     vec3 refl=reflect(vec3(0.,0.,-1.),normal);
     vec3 lamp=normalize(vec3(-.75+.65*a,.56+b,.32));
     float sparkle=pow(max(dot(refl,lamp),0.),60.);
     float edge=pow(1.-z,3.);
     color+=vec3(.77,.89,1.)*(sparkle*.23+edge*.15);
     color+=vec3(1.,.82,.51)*pow(max(dot(refl,normalize(vec3(.9+a,.17-b,.22))),0.),160.)*.45;
   }
   pixel=vec4(color,1.);
 }`)
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Shader link failed')
 gl.useProgram(program)
 const loc=n=>gl.getUniformLocation(program,n)
 const tex=[gl.createTexture(),gl.createTexture()]
 function upload(src,i){
  gl.activeTexture(gl.TEXTURE0+i)
  gl.bindTexture(gl.TEXTURE_2D,tex[i])
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src)
 }
 upload(studio,0)
 gl.uniform1i(loc('subject'),1)
 const tilt=loc('turn'),placement=loc('placement')
 let last,previousA,previousB
 return (c,photo,box,a,b)=>{
  if(gl.isContextLost())return false
  if(canvas.width!==c.canvas.width){
   canvas.width=canvas.height=c.canvas.width
   gl.viewport(0,0,canvas.width,canvas.height)
   last=null
  }
  if(photo!==last){
   previousA=undefined
   upload(photo,1);last=photo
   gl.uniform3f(placement,box[0],box[1],box[2])
  }
  // Reuse the glass pass when only the flakes are moving.
  if(previousA===undefined||Math.abs(a-previousA)+Math.abs(b-previousB)>.003){
   gl.uniform2f(tilt,a,b)
   gl.drawArrays(gl.TRIANGLES,0,3)
   previousA=a;previousB=b
  }
  c.drawImage(canvas,0,0,S,S)
  return true
 }
}
function bounds(pic){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=128
 const c=canvas.getContext('2d')
 c.drawImage(pic,0,0,128,128)
 const data=c.getImageData(0,0,128,128).data
 let area=0,l=128,t=128,r=0,b=0
 for(let i=0;i<16384;i++){
  if(data[4*i+3]<72)continue
  area++
  const x=i%128,y=i>>7
  l=Math.min(x,l);r=Math.max(x,r);t=Math.min(y,t);b=Math.max(y,b)
 }
 if(r<=l||b<=t)throw Error('Try another photo with a clear subject.')
 // Wide, solid lower silhouettes need a foreground drift. Leave paws and frames visible.
 let width=0
 const row=b-Math.round((b-t)*.08)
 for(let x=l;x<=r;x++)if(data[(row*128+x)*4+3]>128)width++
 const portrait=width>.43*(r-l+1)&&area<.93*(r-l+1)*(b-t+1)
 if(portrait)return [Math.min(760,128*545/(b-t),128*580/(r-l)),(l+r)/256,(b+1)/128,data,true]
 return [Math.min(760,128*570/(b-t),128*650/(r-l)),(l+r)/256,(b+1)/128,data]
}
// Sample the studio snow once so the near bank shares its grain and color.
function snowbank(studio){
 const canvas=document.createElement('canvas')
 canvas.width=800;canvas.height=150
 const c=canvas.getContext('2d')
 c.beginPath();c.moveTo(0,150)
 for(let x=0;x<=800;x++){
  const y=32+15*cos((x-400)*.009)+4*sin(x*.03)+1.2*cos(x*.11)+sin(x*2)
  c.lineTo(x,y)
 }
 c.lineTo(800,150);c.closePath()
 c.clip()
 c.drawImage(studio,370,740,500,112,0,0,800,150)
 c.strokeStyle='#fffc';c.lineWidth=5;c.stroke()
 c.globalCompositeOperation='destination-in'
 for(const [gradient,stops] of [
  [c.createLinearGradient(0,0,800,0),[0,.14,.86,1]],
  [c.createLinearGradient(0,0,0,150),[0,.01,.46,1]]
 ]){
  stops.forEach((stop,i)=>gradient.addColorStop(stop,i===0||i===3?'transparent':'black'))
  c.fillStyle=gradient;c.fillRect(0,0,800,150)
 }
 return canvas
}
function flake(initial){
 const y=initial?random()*1.46-.92:-.95,angle=random()*6.283
 const d=sqrt(random())*.96
 return {x:d*cos(angle),z:d*sin(angle),y,angle,r:1.1+random()**2*3.6,speed:.1+random()*.22}
}
// Composite the glass and pedestal once, before rendering or exporting any frames.
function diorama(plate,paper){
 const layer=document.createElement('canvas')
 layer.width=layer.height=S
 const c=layer.getContext('2d')
 c.drawImage(paper,0,0,S,S)
 const outline=new Path2D('M244 872 C-48 571 127 8 620 8 C1101 8 1290 557 999 872 Q1034 880 1025 932 C1034 990 1062 1031 1075 1103 Q1110 1121 1095 1172 C1072 1231 183 1231 150 1172 Q136 1120 169 1103 C179 1044 208 999 218 932 Q207 887 244 872Z')
 c.shadowColor='#000b';c.shadowBlur=26;c.shadowOffsetY=14
 c.fill(outline)
 c.shadowColor='transparent'
 c.clip(outline)
 c.drawImage(plate,0,0,S,S)
 return layer
}
export async function globe(canvas){
 const [plate,pup,crane,paper]=await Promise.all([image('/globe/winter.webp'),image('/ornaments/pup.webp'),image('/ornaments/crane.webp'),image('/globe/paper.webp')])
 const studio=diorama(plate,paper)
 const c=canvas.getContext('2d',{alpha:false})
 const drift=snowbank(studio)
 let gpu
 try{gpu=glass(studio)}catch(e){console.warn(e.message);gpu=null}
 const blank=document.createElement('canvas')
 blank.width=blank.height=1
 const empty=[1,0,0,new Uint8Array(0)]
 let waiting=false
 let photo=pup,box=bounds(pup),text='Christmas 2026',power=0,clock=0,previous=0
 let drag,tilt=0,pitch=0,a=0,b=0,swirl=1,held=false
 const dots=Array.from({length:620},()=>flake(true))
 function shake(){
  power=1;swirl*=-1
  for(const f of dots)f.lift=.35+random()*1.4
  if(!reduced.matches)navigator.vibrate?.(12)
 }
 function fallback(){
  c.drawImage(studio,0,0,S,S)
  if(waiting)return
  const [size,u,v]=box
  c.save()
  c.translate(X+90*sin(a),781-b*23);c.scale(cos(a),cos(b))
  c.save();c.scale(1,.17)
  const shadow=c.createRadialGradient(0,0,0,0,0,size*.33)
  shadow.addColorStop(0,'#171328aa');shadow.addColorStop(1,'#17132800')
  c.fillStyle=shadow;c.fillRect(-size/2,-size/2,size,size);c.restore()
  c.drawImage(photo,-size*u,-size*v,size,size)
  c.restore()
 }
 function draw(dt){
  clock+=dt
  if(drag&&performance.now()-drag.start>360&&!drag.moved)held=true
  power=held?1:Math.max(0,power-dt*.29)
  a+=(tilt-a)*Math.min(1,dt*9)
  b+=(pitch-b)*Math.min(1,dt*9)
  if(!drag){tilt*=Math.exp(-dt*1.7);pitch*=Math.exp(-dt*1.7)}
  const yaw=a
  c.setTransform(canvas.width/S,0,0,canvas.height/S,0,0)
  if(!gpu?.(c,waiting?blank:photo,waiting?empty:box,yaw,b))fallback()
  c.save();c.beginPath();c.arc(X,Y,R,0,7);c.clip()
  c.beginPath();c.rect(0,0,S,884);c.clip()
  if(!waiting&&box[4]){
   c.save()
   c.shadowColor='#23304d99';c.shadowBlur=14*canvas.width/S
   c.drawImage(drift,X-400+70*sin(a),698-20*b)
   c.restore()
  }
  for(const f of dots){
   const spin=dt*(.08+power*swirl*(1.7+f.speed*5))
   const x=f.x*cos(spin)-f.z*sin(spin)
   f.z=f.x*sin(spin)+f.z*cos(spin);f.x=x
   const y=f.y+dt*(f.speed+power*(sin(f.angle+clock*3)*.94-.17)-(f.lift||0))
   if(f.lift)f.lift*=Math.exp(-dt*3.3)
   if(y>.58+.13*f.z||y>1||y<-.99)Object.assign(f,flake(false))
   else f.y=y
   const extent=sqrt(1-f.y*f.y)
   const px=extent*(f.x*cos(yaw)+f.z*sin(yaw)),z=extent*(f.z*cos(yaw)-f.x*sin(yaw))
   const sx=X+R*px,sy=Y+R*(f.y-b*z*.45)
   const [size,u,v,mask]=box
   const col=Math.floor(128*(u+(sx-X-90*sin(a))/cos(a)/size))
   const row=Math.floor(128*(v+(sy-781+b*23)/cos(b)/size))
   if(!waiting&&z<0&&col>=0&&col<128&&row>=0&&row<128&&mask[(row*128+col)*4+3]>72)continue
   const alpha=.52+.26*z+.18*sin(f.angle*12+clock*2)
   c.globalAlpha=alpha;c.fillStyle='#fffdfa'
   c.beginPath();c.arc(sx,sy,f.r*(1+.46*z),0,7);c.fill()
  }
  c.restore()
  for(const [x,y] of [[252,695],[932,662],[190,565],[1063,563],[546,145],[839,194]]){
   const r=60+16*sin(clock*1.7+x)
   const light=c.createRadialGradient(x,y,0,x,y,r)
   light.addColorStop(0,'#ffe09569');light.addColorStop(1,'#ffb33300')
   c.fillStyle=light;c.fillRect(x-r,y-r,2*r,2*r)
  }
  c.textAlign='center';c.textBaseline='middle';c.font='700 62px R, Georgia, serif'
  c.fillStyle='#ffe8a6';c.fillText(text,X,1059,590)
  c.fillStyle='#452005';c.fillText(text,X,1056,590)
  const flight=waiting&&!reduced.matches?(1-cos(clock*1.7))*.5:0
  c.drawImage(crane,882+flight*100,677-flight*260,242,242)
 }
 let last=0
 function loop(t){
  if(!document.hidden&&t-last>30&&(!reduced.matches||drag||power>0||Math.abs(tilt)+Math.abs(a)+Math.abs(b)>.005)){
   draw(Math.min(.055,(t-previous)/1000));previous=t;last=t
  }
  requestAnimationFrame(loop)
 }
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId)
  drag={x:e.clientX,y:e.clientY,start:performance.now()};held=false
 }
 canvas.onpointermove=e=>{
  if(!drag)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  if(Math.hypot(dx,dy)>6){drag.moved=true;held=false}
  tilt=clamp(dx/canvas.clientWidth*2,-.55,.55)
  pitch=clamp(dy/canvas.clientHeight,-.26,.26)
 }
 canvas.onpointerup=()=>{if(drag&&!drag.moved&&!held)shake();drag=null;held=false}
 canvas.onlostpointercapture=canvas.onpointercancel=()=>{drag=null;held=false}
 canvas.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();shake()}}
 canvas.onclick=e=>{if(!e.detail)shake()}
 canvas.oncontextmenu=e=>e.preventDefault()
 let lastShake=0,gravity
 function sense(event){
  const acc=event.accelerationIncludingGravity
  if(!acc||document.hidden)return
  const {x,y,z}=acc
  if(gravity&&Math.hypot(x-gravity.x,y-gravity.y,z-gravity.z)>13&&performance.now()-lastShake>950){
   lastShake=performance.now();shake()
  }
  gravity={x,y,z}
  if(!drag&&!reduced.matches)tilt=clamp(x*.054,-.32,.32)
 }
 async function enable(){
  const motion=window.DeviceMotionEvent
  if(!motion||motion.requestPermission&&await motion.requestPermission()!=='granted')throw Error('Tap the globe to shake it instead.')
  window.addEventListener('devicemotion',sense);shake()
 }
 canvas.width=canvas.height=Math.min(1254,Math.max(800,Math.round(canvas.clientWidth*devicePixelRatio*1.3)))
 draw(0);requestAnimationFrame(loop)
 return {shake,enable,waiting(value){waiting=value;draw(0)},set(pic,label){if(pic&&pic!==photo){box=bounds(pic);photo=pic}text=label||'Christmas 2026';draw(0)}}
}
