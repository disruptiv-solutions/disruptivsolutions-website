import {attachCalendar} from '/calendar-return.js'
import {surface} from '/ornaments/studio.js?v=6'
import {globe} from './render.js?v=8'

const $=id=>document.getElementById(id)
const canonical=document.querySelector('link[rel=canonical]').href
const id=new URLSearchParams(location.search).get('gift')
const link=id=>canonical+'?gift='+id
const magic='/api/ornaments/magic?scene=globe'
const api='/api/globe'
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const message=s=>$('status').textContent=s
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
let giftPlate='',scene,active,created,locked=false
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
function choose(){
 if(!locked)$('file').click()
}
$('pick').onclick=choose
$('change').onclick=choose

let restoreTimer
function immersive(on){
 clearTimeout(restoreTimer)
 document.body.classList.toggle('immersive',on)
 for(const el of [document.querySelector('.logo'),$('controls')])el.inert=on
 if(on)restoreTimer=setTimeout(()=>immersive(false),4500)
}
$('world').addEventListener('pointerdown',()=>{
 if(!locked&&scene)immersive(true)
})
document.addEventListener('click',e=>{
 if(e.target!==$('world')&&document.body.classList.contains('immersive'))immersive(false)
},true)
document.addEventListener('keydown',()=>immersive(false))
$('plate').onfocus=()=>immersive(false)
$('downloads').onclick=()=>$('formats').showModal()
$('dismiss').onclick=()=>$('formats').close()
for(const key of ['save','video'])$(key).addEventListener('click',()=>$('formats').close())
function generating(on){
 immersive(false)
 document.body.classList.toggle('generating',on)
 $('making').hidden=!on
 $('plate').hidden=true
 $('tip').hidden=true
}
function failure(status){
 if(status===429)return 'Today’s AI limit has been reached. Please come back tomorrow.'
 if(status===422||status===413)return 'Try another photo with a clear subject, suitable for all ages.'
 return 'We couldn’t make your globe. Please try again.'
}
$('file').onchange=async event=>{
 const file=event.target.files[0]
 event.target.value=''
 if(!file||locked)return
 if(file.size>25*1024*1024||file.type.includes('svg'))return message('Choose a JPG or PNG under 25 MB.')
 const src=URL.createObjectURL(file)
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),180000)
 const previousNote=$('message').hidden
 lock(true)
 $('edit').hidden=false
 $('gift').hidden=$('extras').hidden=$('pick').hidden=$('message').hidden=$('ai').hidden=true
 generating(true);window.ianActivity?.('globe_start')
 scene.waiting(true)
 scene.set(null,document.getElementById("plate").value.trim())
 message('')
 window.scrollTo(0,0)
 let error='Choose a readable JPG or PNG.'
 try{
  const input=await decode(src)
  const ratio=Math.min(1,1500/Math.max(input.width,input.height))
  const c=surface(Math.max(1,Math.round(input.width*ratio)),Math.max(1,Math.round(input.height*ratio)))
  c.drawImage(input,0,0,c.canvas.width,c.canvas.height)
  const body=await new Promise(resolve=>c.canvas.toBlob(resolve,'image/jpeg',.87))
  if(!body)throw Error(error)
  error=failure(0)
  const r=await fetch(magic,{method:'POST',body,signal:controller.signal})
  if(!r.ok){error=failure(r.status);throw Error()}
  const url=URL.createObjectURL(await r.blob())
  try{
   const pic=await decode(url),result=surface(640)
   result.drawImage(pic,0,0,640,640)
   scene.set(result.canvas,$('plate').value.trim())
   active=result.canvas;created=null;window.ianActivity?.('globe_created')
  }finally{URL.revokeObjectURL(url)}
  if(location.search)history.replaceState(null,'',location.pathname)
  $('manage').hidden=!saved().length
  $('sub').textContent='Give someone a little world of their own.'
  $('pick').textContent='Make mine'
  message('')
 }catch{
  window.ianActivity?.('globe_failed')
  $('message').hidden=previousNote
  if(!active)scene.set(null,giftPlate)
  message(error)
 }finally{
  clearTimeout(timer);URL.revokeObjectURL(src)
  generating(false)
  scene.waiting(false)
  $('gift').hidden=$('edit').hidden=$('extras').hidden=!active
  $('pick').hidden=!!active
  $('plate').hidden=!active
  $('tip').textContent=active?'Tap the brass plate to engrave':'Tap for snow · Drag to turn'
  $('tip').hidden=false
  $('ai').hidden=!!active
  lock(false)
 }
}
$('plate').oninput=()=>scene.set(null,$('plate').value.trim())
$('plate').onkeydown=e=>{if(e.key==='Enter')$('plate').blur()}
function fields(){
 return Object.fromEntries(['plate','from','to','note'].map(k=>[k,$(k).value.trim()]))
}
function signature(){return JSON.stringify(fields())}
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
  ready({...item,signature:sig});window.ianActivity?.('gift_created')
 }catch(err){
  $('error').textContent=err.message
  try{remember(saved().filter(x=>x.id!==item.id))}catch{$('error').textContent='Allow browser storage to manage your links.'}
 }finally{lock(false);$('create').textContent='Create gift link';for(const k of ['to','from','note'])$(k).readOnly=false}
}
async function copy(item){
 try{await navigator.clipboard.writeText(link(item.id));window.ianActivity?.('gift_share');$('copied').textContent='Gift link copied.'}
 catch{prompt('Copy your gift link',link(item.id))}
}
async function send(item){
 if(navigator.share){
  try{await navigator.share({title:'A Little World',url:link(item.id)});window.ianActivity?.('gift_share');return}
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
  for(let n=6;n>0;n--){$('downloads').textContent='Saving '+n+'s';await wait(1000)}
  recorder.stop();await stopped
  if(!chunks.length)throw Error()
  download(new Blob(chunks,{type}),'A-Little-World.'+(type.includes('mp4')?'mp4':'webm'))
 }catch{message('Video export isn’t available here. Try Save photo.')}
 finally{stream?.getTracks().forEach(t=>t.stop());lock(false);$('downloads').textContent='Save'}
}
async function init(){
 attachCalendar(document.querySelector('.calendar-return'))

 if(id){$('present').hidden=false;document.querySelector('main').inert=true;document.querySelector('header').inert=true}

 scene=await globe($('world'))
 await document.fonts.ready
 scene.set(null,'')
 $('pick').disabled=false
 $('manage').hidden=!!id||!saved().length
 message('')
 if(!id)return
 const data=await request(api+'?id='+encodeURIComponent(id))
 scene.set(await decode(data.photo),data.plate)
 giftPlate=data.plate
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
