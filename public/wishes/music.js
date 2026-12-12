;(()=>{
 const music=new Audio('/wishes/still-water.mp3')
 music.loop=true
 music.volume=.45
 let resumeOnReturn=false
 let started=false
 let ctx
 const clips={}
 function preparePaper(){
  const Context=window.AudioContext||window.webkitAudioContext
  if(!Context)return
  if(!ctx){
   ctx=new Context()
   for(const key of ['fold','unfold']){
    clips[key]=fetch('/wishes/'+key+'.mp3?v=2')
     .then(r=>r.arrayBuffer()).then(data=>ctx.decodeAudioData(data)).catch(()=>null)
   }
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{})
 }
 window.paperSound=async opening=>{
  if(!ctx||ctx.state!=='running'||music.paused||document.hidden)return
  const start=performance.now()
  const buffer=await clips[opening?'unfold':'fold']
  if(!buffer||document.hidden||music.paused||performance.now()-start>100)return
  const source=ctx.createBufferSource(),gain=ctx.createGain()
  source.buffer=buffer
  gain.gain.value=.45
  source.connect(gain).connect(ctx.destination)
  source.start()
 }
 function play(){
  if(document.hidden||!music.paused)return
  // Browsers may refuse sound until a trusted interaction. Retry without a prompt.
  music.play().catch(()=>{})
 }
 music.addEventListener('playing',()=>{started=true;resumeOnReturn=false})
 function interact(){
  if(!started||resumeOnReturn)play()
  preparePaper()
 }
 for(const event of ['pointerup','keydown','click']){
  document.addEventListener(event,interact,{capture:true,passive:true})
 }
 function sync(){
  if(document.hidden){
   resumeOnReturn=resumeOnReturn||!music.paused
   music.pause()
  }else if(resumeOnReturn||!started)play()
 }
 document.addEventListener('visibilitychange',sync)
 window.addEventListener('pageshow',sync)
 play()
})()
