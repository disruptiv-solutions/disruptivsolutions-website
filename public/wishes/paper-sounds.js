;(()=>{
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
  if(!ctx||ctx.state!=='running'||document.hidden)return
  const start=performance.now()
  const buffer=await clips[opening?'unfold':'fold']
  if(!buffer||document.hidden||performance.now()-start>100)return
  const source=ctx.createBufferSource(),gain=ctx.createGain()
  source.buffer=buffer
  gain.gain.value=.45
  source.connect(gain).connect(ctx.destination)
  source.start()
 }
 for(const event of ['pointerup','keydown','click']){
  document.addEventListener(event,preparePaper,{capture:true,passive:true})
 }
})()
