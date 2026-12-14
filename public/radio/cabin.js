import {crane} from './crane.js'

// Positions in the two full-bleed illustrations. The glass panes clip the snow.
const portrait = {
  width:941,height:1672, bird:[467,1015,.84], mug:[97,1175],fire:[888,1050],
  lamp:[822,640], dial:[469,1210], speaker:[470,1112],
  panes:'M138 527H305V720H161L138 659Z M325 527H522V720H325Z M542 527H703V720H542Z M169 740H305V961H241Z M325 740H522V961H325Z M542 740H703V961H542Z',
  window:[139,526,564,435],
  lights:[[38,117],[123,39],[182,20],[763,36],[830,54],[898,111],[34,614],[139,656],[104,698],[166,751],[132,798],[47,843],[202,877],[162,910],[68,949],[774,694],[830,702],[892,676],[170,1290],[513,1320],[631,1331],[830,1246]]
}
const wide = {
  width:1672,height:941,bird:[1100,519,.74],mug:[693,682],fire:[1600,581],
  lamp:[1550,176],dial:[1128,720],speaker:[1127,621],
  panes:'M788 79H962V265H788Z M983 79H1194V265H983Z M1214 79H1391V265H1214Z M788 284H962V483H788Z M983 284H1194V483H983Z M1214 284H1391V483H1214Z',
  window:[788,79,603,405],
  lights:[[613,187],[712,232],[583,244],[682,275],[740,324],[708,362],[628,400],[545,394],[772,428],[708,468],[649,498],[595,503],[514,548],[1503,231],[1564,240],[1626,216],[542,808],[779,798],[1168,833],[1309,839],[1503,821],[1553,742]]
}
export function animate(canvas,audio){
 const ctx=canvas.getContext('2d'),motion=matchMedia('(prefers-reduced-motion: reduce)')
 const landscape=matchMedia('(min-aspect-ratio: 11/10)')
 const texture=new Image()
 const {sin,cos,random,PI}=Math
 const flakes=Array.from({length:167},()=>[random(),random(),.6+random()*2.3,random()*6])
 let scene,panes,last=-100,request,energy=0
 function glow(x,y,r,alpha,color='255,165,48'){
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'rgba('+color+','+alpha+')');g.addColorStop(1,'rgba('+color+',0)')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 function frame(ms){
  if(!motion.matches) request=requestAnimationFrame(frame)
  if(ms-last<32)return
  last=ms
  const t=motion.matches?0:ms/1000
  const {width,height,window:[wx,wy,w,h],fire:[fx,fy],mug:[mx,my]}=scene
  ctx.clearRect(0,0,width,height)
  ctx.save();ctx.clip(panes)
  for(const [x,y,r,q] of flakes){
   ctx.fillStyle='rgba(255,251,241,'+(.2+r*.17)+')'
   ctx.beginPath();ctx.arc(wx+x*w+18*sin(q+t*.56),wy+(y*h+t*(12+7*r))%h,r,0,PI*2);ctx.fill()
  }
  ctx.restore()
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  for(const [x,y] of scene.lights)glow(x,y,36+7*sin(t*2+y),.33+.26*sin(t*1.75+x))
  const fire=.5+.18*sin(8*t)+.16*cos(11*t)+.085*sin(t*19)
  glow(fx,fy-40,232,.36*fire)
  glow(...scene.lamp,112,.12+.055*sin(4*t))
  for(let i=0;i<16;i++){
   const p=(i*.618+t*(.31+.04*(i%6)))%1
   glow(fx-58+i*7+sin(6*p+i)*14,fy-p*133,3+4*p,.68*sin(p*PI),'255,119,19')
  }
  for(let i=0;i<3;i++){
   for(let j=0;j<40;j++){
    const u=j/40,wind=sin(t*1.4-u*11+i*.81)*u*31
    glow(mx-16+16*i+wind+7*sin(t-u*6),my-u*170,9+u*17,.05*(1-u)*(.7+.3*sin(t*2-8*u+i)),'240,229,208')
   }
  }
  if(!audio.paused){
   glow(...scene.dial,163,.15+.04*sin(5*t))
   for(let i=-6;i<=6;i++){
    const bar=8+Math.abs(sin(i*.55+4*t)*cos(t*1.7-i*.7))*52
    ctx.fillStyle='#ffc35091';ctx.fillRect(scene.speaker[0]+20*i-3,scene.speaker[1]-bar/2,6,bar)
   }
  }
  ctx.restore()
  energy+=((audio.paused?0:1)-energy)*.09
  crane(ctx,texture,...scene.bird,t,motion.matches?0:energy)
 }
 function reset(){
  cancelAnimationFrame(request)
  scene=landscape.matches?wide:portrait
  canvas.width=scene.width
  canvas.height=scene.height
  panes=new Path2D(scene.panes)
  last=-100
  frame(performance.now())
 }
 texture.onload=()=>{
  landscape.onchange=motion.onchange=reset
  reset()
 }
 texture.src='/radio/cabin.webp'
}
