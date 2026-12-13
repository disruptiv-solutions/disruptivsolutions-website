import {attachCalendar} from '/calendar-return.js'
import {cut,warm,surface} from '/ornaments/studio.js?v=6'
import {globe} from './render.js?v=2'

const $=id=>document.getElementById(id)
const canonical=document.querySelector('link[rel=canonical]').href
const id=new URLSearchParams(location.search).get('gift')
const link=id=>canonical+'?gift='+id
const magic='/api/ornaments/magic?scene=globe'
const api='/api/globe'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const message=s=>$('status').textContent=s
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
let scene,photo,original,enhanced,active,created,canEnhance=false,locked=false
const saved=()=>{
 try{return JSON.parse(localStorage.globeLinks||'[]')}catch{return []}
}
function remember(items){
 localStorage.globeLinks=JSON.stringify(items)
 $('manage').hidden=!items.length
}
async function request(path,method='GET',body){
 const r=await fetch(path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 const data=await r.json().catch(()=>null)
 if(!r.ok||!data)throw Error(data?.error||'Couldn’t reach the gift shop. Please try again.')
 return data
}
async function decode(src){
 const pic=new Image()
 pic.src=src
 await pic.decode()
 return pic
}
function lock(value){
 locked=value
 for(const button of document.querySelectorAll('#controls button,#letter button'))button.disabled=value
 $('plate').disabled=value
}
// A portrait that runs off the source image has no natural cutout at the
// border. Keep the whole photograph in a small freestanding brass frame.
function portrait(source){
 const c=surface(640)
 const scale=428/Math.max(source.width,source.height)
 const w=source.width*scale,h=source.height*scale
 const x=(640-w)/2,y=(640-h)/2
 const brass=c.createLinearGradient(x,y,x+w,y+h)
 ;['#693710','#ffe8a2','#af6721','#ffeabc','#9b5015','#ffe591'].forEach((color,i)=>brass.addColorStop(i/5,color))
 for(const [gap,color] of [[19,'#542a13'],[17,brass],[8,'#713508'],[6,'#ffe6af'],[1,'#191715']]){
  c.fillStyle=color
  c.beginPath();c.roundRect(x-gap,y-gap,w+2*gap,h+2*gap,Math.min(62,w*.18,h*.18)+gap);c.fill()
 }
 c.clip();c.drawImage(source,x,y,w,h)
 return c.canvas
}
function clipped(subject){
 const a=subject.getContext('2d').getImageData(0,0,640,640).data
 for(let i=0;i<640;i++){
  let run=0
  for(let j=0;j<640;j++){
   if(a[(i*640+j)*4+3]>100||a[(j*640+i)*4+3]>100){
    if(++run>145)return true
   }else run=0
  }
  if(i===45)i=593
 }
 return false
}
function choose(){
 if(locked)return
 $('file').click()
 try{warm()}catch{/* Cutout will offer a retry. */}
}
$('pick').onclick=$('change').onclick=choose
function select(pic){
 scene.set(pic,$('plate').value.trim())
 active=pic
 $('enhance').setAttribute('aria-pressed',String(pic===enhanced))
 $('original').setAttribute('aria-pressed',String(pic===original))
 scene.shake()
}
function versions(){
 $('versions').hidden=!canEnhance
 $('ai').hidden=!canEnhance||!!enhanced
 $('enhance').textContent=enhanced?'✦ Enhanced':'✦ Enhance'
}
$('file').onchange=async event=>{
 const file=event.target.files[0]
 event.target.value=''
 if(!file||locked)return
 if(file.size>25*1024*1024||file.type.includes('svg'))return message('Choose a JPG or PNG under 25 MB.')
 const src=URL.createObjectURL(file)
 lock(true)
 const btn=active?$('change'):$('pick')
 const label=btn.textContent
 btn.textContent='Making snow…'
 message('Cutting out your photo on this device…')
 try{
  const input=await decode(src)
  const ratio=Math.min(1,1500/Math.max(input.width,input.height))
  const c=surface(Math.max(1,Math.round(input.width*ratio)),Math.max(1,Math.round(input.height*ratio)))
  c.drawImage(input,0,0,c.canvas.width,c.canvas.height)
  let subject
  try{subject=await cut(c.canvas)}catch{subject=null}
  const framed=!subject||clipped(subject)
  if(framed)subject=portrait(c.canvas)
  $('original').textContent=framed?'Framed':'Original'
  scene.set(subject,$('plate').value.trim())
  original=subject;enhanced=null;photo=c.canvas;created=null
  if(location.search)history.replaceState(null,'',location.pathname)
  $('message').hidden=$('pick').hidden=true
  $('edit').hidden=$('extras').hidden=false
  $('manage').hidden=!saved().length
  versions();select(subject);message('')
  window.scrollTo(0,0)
 }catch(e){message(e.name==='Error'?e.message:'Try a clear JPG or PNG with a little room around the subject.')}
 finally{btn.textContent=label;lock(false);URL.revokeObjectURL(src)}
}
$('plate').oninput=()=>scene.set(null,$('plate').value.trim())
$('original').onclick=()=>select(original)
$('enhance').onclick=async()=>{
 if(enhanced)return select(enhanced)
 if(locked||!photo)return
 lock(true)
 $('enhance').textContent='Enhancing…'
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),180000)
 try{
  const body=await new Promise(resolve=>photo.toBlob(resolve,'image/jpeg',.87))
  const r=await fetch(magic,{method:'POST',body,signal:controller.signal})
  if(!r.ok)throw Error('AI enhancement unavailable. Your original is still here.')
  const url=URL.createObjectURL(await r.blob())
  try{
   const pic=await decode(url),c=surface(640)
   c.drawImage(pic,0,0,640,640)
   scene.set(c.canvas,$('plate').value.trim())
   enhanced=c.canvas;select(enhanced);message('')
  }finally{URL.revokeObjectURL(url)}
 }catch{message('AI enhancement unavailable. Your original is still here.')}
 finally{clearTimeout(timer);versions();lock(false)}
}
$('motion').onclick=async()=>{
 try{await scene.enable();$('motion').hidden=true;message('Shake your phone to make it snow.')}
 catch{message('Motion isn’t available here. Tap the globe instead.')}
}
function fields(){
 return Object.fromEntries(['plate','from','to','note'].map(k=>[k,$(k).value.trim()]))
}
function signature(){return JSON.stringify([fields(),active===enhanced])}
function ready(item){
 created=item
 $('letter').hidden=true;$('ready').hidden=false
 $('copied').textContent=''
 $('wrap').setAttribute('aria-label','Your gift is ready')
 $('wrap').removeAttribute('aria-labelledby')
 $('send').focus()
}
$('gift').onclick=()=>{
 $('letter').hidden=false;$('ready').hidden=true;$('error').textContent=''
 $('wrap').setAttribute('aria-labelledby','title')
 $('wrap').showModal()
}
$('cancel').onclick=$('close').onclick=()=>$('wrap').close()
$('wrap').oncancel=e=>{if(locked)e.preventDefault()}
$('letter').onsubmit=async e=>{
 e.preventDefault()
 if(locked)return
 if(created?.signature===signature()&&saved().some(x=>x.id===created.id))return ready(created)
 lock(true)
 $('create').textContent='Wrapping…'
 for(const k of ['to','from','note'])$(k).readOnly=true
 $('error').textContent=''
 const item={id:crypto.randomUUID(),token:crypto.randomUUID(),date:new Date().toLocaleString()}
 try{
  const data=fields(),sig=signature()
  remember([item,...saved()])
  await request(api,'POST',{...data,id:item.id,token:item.token,photo:active.toDataURL('image/webp',.92)})
  ready({...item,signature:sig})
 }catch(err){
  $('error').textContent=err.message
  try{remember(saved().filter(x=>x.id!==item.id))}catch{$('error').textContent='Allow browser storage to manage your links.'}
 }finally{lock(false);$('create').textContent='Create gift link';for(const k of ['to','from','note'])$(k).readOnly=false}
}
async function copy(item){
 try{await navigator.clipboard.writeText(link(item.id));$('copied').textContent='Gift link copied.'}
 catch{prompt('Copy your gift link',link(item.id))}
}
async function send(item){
 if(navigator.share){
  try{await navigator.share({title:'A Little World',url:link(item.id)});return}
  catch(e){if(e.name==='AbortError')return}
 }
 await copy(item)
}
$('send').onclick=()=>send(created)
$('copy').onclick=()=>copy(created)
$('preview').onclick=()=>window.open(link(created.id),'_blank','noopener')
$('done').onclick=()=>$('links').close()
$('manage').onclick=()=>{
 $('list').replaceChildren()
 for(const item of saved()){
  const row=document.createElement('div'),share=document.createElement('button'),remove=document.createElement('button')
  share.textContent='Share · '+item.date
  share.onclick=async()=>{await send(item);if($('copied').textContent)share.textContent='Copied'}
  remove.textContent='Disable'
  remove.onclick=async()=>{
   if(!confirm('Disable this link for everyone?'))return
   try{
    await request(api,'DELETE',{id:item.id,token:item.token})
    remember(saved().filter(x=>x.id!==item.id));row.remove()
    if(!saved().length)$('links').close()
   }catch{remove.textContent='Try again'}
  }
  row.append(share,remove);$('list').append(row)
 }
 $('links').showModal()
}
function download(blob,name){
 const a=document.createElement('a')
 a.download=name;a.href=URL.createObjectURL(blob);a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),60000)
}
$('save').onclick=()=>$('world').toBlob(b=>download(b,'A-Little-World.png'))
const type=window.MediaRecorder&&['video/mp4;codecs=avc1.42E01F','video/mp4','video/webm;codecs=vp8'].find(t=>MediaRecorder.isTypeSupported(t))
$('video').hidden=!type||!$('world').captureStream
$('video').onclick=async()=>{
 let stream
 lock(true)
 try{
  stream=$('world').captureStream(30)
  const recorder=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:6000000}),chunks=[]
  recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
  const stopped=new Promise((resolve,reject)=>{recorder.onstop=resolve;recorder.onerror=reject})
  recorder.start();scene.shake()
  for(let n=6;n>0;n--){$('video').textContent='Saving '+n+'s';await wait(1000)}
  recorder.stop();await stopped
  if(!chunks.length)throw Error()
  download(new Blob(chunks,{type}),'A-Little-World.'+(type.includes('mp4')?'mp4':'webm'))
 }catch{message('Video export isn’t available here. Try Save photo.')}
 finally{stream?.getTracks().forEach(t=>t.stop());lock(false);$('video').textContent='Save video'}
}
async function init(){
 attachCalendar(document.querySelector('.calendar-return'))
 if(id){$('present').hidden=false;document.querySelector('main').inert=true;document.querySelector('header').inert=true}
 request(magic).then(data=>{canEnhance=!!data.enabled;versions()}).catch(()=>{})
 scene=await globe($('world'))
 await document.fonts.ready
 scene.set(null,'')
 $('pick').disabled=false
 $('motion').hidden=!window.DeviceMotionEvent||!matchMedia('(pointer:coarse)').matches
 $('manage').hidden=!!id||!saved().length
 message('')
 if(!id)return
 const data=await request(api+'?id='+encodeURIComponent(id))
 scene.set(await decode(data.photo),data.plate)
 $('tag').textContent=data.to?'For '+data.to:'A little something for you.'
 $('sender').textContent=data.from?'A gift from '+data.from:'You have a gift'
 $('sub').textContent=data.from?'With love from '+data.from:'Someone made this for you.'
 $('message').textContent=data.note;$('message').hidden=!data.note
 $('pick').textContent='Make my own globe'
 $('open').disabled=false
 $('unseal').textContent='Tap to unwrap'
 $('open').focus({preventScroll:true})
 $('open').onclick=async()=>{
  $('present').classList.add('leaving')
  if(!reduced.matches)await wait(720)
  $('present').hidden=true;document.querySelector('main').inert=false;document.querySelector('header').inert=false
  scene.shake();$('world').focus({preventScroll:true})
 }
}
init().catch(()=>{
 $('present').hidden=true;document.querySelector('main').inert=false;document.querySelector('header').inert=false
 message(scene?'This gift couldn’t be opened. Check the link or try again.':'Couldn’t load the globe. Refresh to try again.')
})
