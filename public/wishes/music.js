;(()=>{
 const clips={}
 function preparePaper(){
  for(const key of ['fold','unfold']){
   if(clips[key])continue
   clips[key]=fetch('/wishes/'+key+'.mp3?v=2').then(r=>{
    if(!r.ok)throw Error('No paper clip')
    return r.arrayBuffer()
   }).then(data=>ctx.decodeAudioData(data)).catch(()=>{delete clips[key];return null})
  }
 }
 window.paperSound=async opening=>{
  if(!enabled||document.hidden)return
  const started=performance.now()
  const buffer=await clips[opening?'unfold':'fold']
  if(!enabled||document.hidden||!buffer||performance.now()-started>100)return
  const effect=ctx.createBufferSource()
  effect.buffer=buffer;effect.connect(gain);effect.start()
 }
 const button=document.getElementById('sound')
 let ctx,gain,source,loading,enabled=false,stopTimer
 function status(on){
  enabled=on
  button.setAttribute('aria-pressed',String(on))
  button.title=on?'Mute music and paper sounds':'Play music and paper sounds'
 }
 async function start(){
  const Context=window.AudioContext||window.webkitAudioContext
  if(!ctx){
   ctx=new Context()
   gain=ctx.createGain()
   gain.gain.value=0
   gain.connect(ctx.destination)
  }
  await ctx.resume()
  if(!enabled||document.hidden)return
  preparePaper()
  if(!source){
   loading??=fetch('/wishes/still-water.mp3').then(r=>{
    if(!r.ok)throw Error('Music unavailable')
    return r.arrayBuffer()
   }).then(data=>ctx.decodeAudioData(data))
   const buffer=await loading
   if(!enabled||document.hidden)return
   if(!source){
    source=ctx.createBufferSource()
    source.buffer=buffer;source.loop=true
    source.connect(gain);source.start()
   }
  }
  gain.gain.cancelScheduledValues(ctx.currentTime)
  gain.gain.setTargetAtTime(.7,ctx.currentTime,.32)
 }
 function pause(){
  if(!ctx)return
  gain.gain.cancelScheduledValues(ctx.currentTime)
  gain.gain.setTargetAtTime(0,ctx.currentTime,.045)
  stopTimer=setTimeout(()=>{if(!enabled||document.hidden)ctx.suspend().catch(()=>{})},240)
 }
 function sync(){
  clearTimeout(stopTimer)
  if(!enabled||document.hidden)return pause()
  start().catch(()=>{
   loading=null
   if(!enabled)return
   status(false);pause()
   if(typeof toast==='function')toast('Music couldn’t start. Tap Sound to retry.')
  })
 }
 button.onclick=()=>{status(!enabled);sync()}
 document.addEventListener('visibilitychange',sync)
})()
