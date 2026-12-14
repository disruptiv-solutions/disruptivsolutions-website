import {attachCalendar} from '/calendar-return.js'
import {warm,cut,mount,ornament,surface} from './studio.js?v=6'
attachCalendar(document.querySelector('.calendar-return'))
const $=id=>document.getElementById(id)
const api='/api/ornaments'
let magicEnabled=false,project,photo,art,stop,active,selectedId,busy=false,notice,card
let grove,returnSpot,chime
function message(text){
 clearTimeout(notice);$('status').textContent=text;$('status').hidden=false
 notice=setTimeout(()=>$('status').hidden=true,5500)
}
function clearLink(){
 if(location.search)history.replaceState(null,'',location.pathname)
}
$('more').onclick=()=>$('options').showModal()
$('options').addEventListener('click',e=>{
 if(e.target.closest('button'))$('options').close()
},true)
function mode(which){
 $('browse').hidden=which==='done'&&listed
 for(const id of ['selected','done','visitor'])$(id).hidden=id!==which
 $('preview').hidden=which!=='selected'
 $('piece').hidden=which==='selected'
 $('tip').textContent=which==='selected'?'Ready to cut out your subject?':'↔  Drag to turn'
 $('caption').textContent={selected:'Your photo stays on this device.',done:'Your ornament is ready.',visitor:'From the community tree.'}[which]
 $('browse').textContent=which==='visitor'?'← Back to the tree':'See the community tree →'
}
async function image(src){
 const img=new Image();img.src=src
 await img.decode()
 return img
}
function display(pic,assemble=false){
 stop?.();stop=mount($('piece'),pic,assemble)
}
function choose(){$('photo').click();warm()}
$('pick').onclick=$('replace').onclick=choose
$('photo').onchange=async e=>{
 const file=e.target.files[0];e.target.value=''
 if(!file)return
 if(file.size>25*1024*1024||file.type.includes('svg'))return message('Choose a photo under 25 MB.')
 warm()
 request('/magic').then(data=>{
  magicEnabled=data.enabled===true
  refreshMagic()
 }).catch(()=>{})
 const url=URL.createObjectURL(file)
 try{
  const pic=await image(url)
  const scale=Math.min(1,1600/Math.max(pic.width,pic.height))
  const ctx=surface(Math.max(1,Math.round(pic.width*scale)),Math.max(1,Math.round(pic.height*scale)))
  ctx.drawImage(pic,0,0,ctx.canvas.width,ctx.canvas.height)
  if(busy)return
  leaveViewer();project?.controller?.abort();project=null;refreshMagic()
  clearLink();art=null;card=null;setSaved(null)
  $('studio').hidden=false;$('forest').hidden=true;scrollTo(0,0)
  photo=ctx.canvas;$('preview').src=photo.toDataURL('image/jpeg',.85);mode('selected')
  await makeCutout()
 }catch{message('Please choose a photo your browser can open, like JPG or PNG.')}
 finally{URL.revokeObjectURL(url)}
}
function lock(value){
 busy=value
 for(const el of document.querySelectorAll('button'))el.disabled=value
 if(!value)refreshMagic()
}
$('cut').onclick=makeCutout
async function makeCutout(){
 if(!photo||busy)return
 lock(true);$('cut').textContent='Cutting out…';window.ianActivity?.('ornament_start');$('tip').textContent='The first cut can take a moment.'
 try{
  art=await cut(photo);window.ianActivity?.('ornament_created')
  project={source:photo,version:'original',original:{canvas:art}}
  refreshMagic()
  card=null
  photo=null;$('preview').removeAttribute('src')
  display(art,true);mode('done');setSaved(null)
 }catch(e){message(e.message);$('tip').textContent='Try again or choose another photo.'}
 finally{lock(false);$('cut').textContent='Make my ornament'}
}
$('again').onclick=$('mine').onclick=choose
function refreshMagic(){
 const pending=!!project?.controller
 const ready=!!project?.enhanced
 const selected=project?.version==='enhanced'
 $('magicBar').hidden=!magicEnabled&&!ready&&!pending
 $('studio').classList.toggle('busy-magic',pending)
 $('original').setAttribute('aria-pressed',String(!selected))
 $('enhance').setAttribute('aria-pressed',String(selected))
 $('enhance').disabled=busy||pending
 $('editLabel').textContent=pending?'Enhancing…':ready?'Enhanced':'Enhance'
 if(!pending)$('working').textContent=ready?'':'Enhance sends your photo to OpenAI.'
}
function showVersion(key){
 const item=project[key]
 project.version=key
 art=item.canvas;card=null
 display(art);setSaved(item.id,item.listed);refreshMagic()
}
$('original').onclick=()=>{
 project.keepOriginal=true
 if(project.version!=='original')showVersion('original')
}
$('enhance').onclick=async()=>{
 const job=project
 if(!job||job.controller||busy)return
 if(job.enhanced)return showVersion('enhanced')
 job.keepOriginal=false;window.ianActivity?.('enhance_start')
 const controller=job.controller=new AbortController()
 const hints=['Checking your photo…','Refining your ornament…','You can still turn the original.','You can browse the tree while you wait.']
 let tick=0
 $('working').textContent=hints[0];refreshMagic()
 const timer=setInterval(()=>{
  if(project===job)$('working').textContent=hints[1+tick++%(hints.length-1)]
 },6500)
 const timeout=setTimeout(()=>controller.abort(),185000)
 const fallback='The edit couldn’t finish. You can still use your original.'
 try{
  const src=job.source,scale=Math.min(1,1024/Math.max(src.width,src.height))
  const ctx=surface(Math.max(1,Math.round(src.width*scale)),Math.max(1,Math.round(src.height*scale)))
  ctx.fillStyle='#fff';ctx.fillRect(0,0,ctx.canvas.width,ctx.canvas.height)
  ctx.drawImage(src,0,0,ctx.canvas.width,ctx.canvas.height)
  const body=await new Promise(resolve=>ctx.canvas.toBlob(resolve,'image/jpeg',.91))
  if(!body)throw Error(fallback)
  const res=await fetch(api+'/magic',{method:'POST',body,signal:controller.signal})
  if(!res.ok)throw Error((await res.json().catch(()=>null))?.error||fallback)
  const url=URL.createObjectURL(await res.blob())
  try{const edited=await image(url)
   const result=surface(640);result.drawImage(edited,0,0,640,640)
   job.enhanced={canvas:result.canvas}}finally{URL.revokeObjectURL(url)}
  job.source=null;window.ianActivity?.('enhance_done')
  if(project!==job)return
  if(!job.keepOriginal&&!busy&&!document.querySelector('dialog[open]')&&!$('studio').hidden&&!$('done').hidden)showVersion('enhanced')
  else{
   job.previewOnReturn=!job.keepOriginal&&$('studio').hidden
   message('Your enhanced ornament is ready.')
  }
 }catch(e){
  window.ianActivity?.('enhance_failed')
  if(project===job)message(e.name==='Error'?e.message:fallback)
 }finally{
  clearInterval(timer);clearTimeout(timeout);job.controller=null
  if(project===job)refreshMagic()
 }
}
function postcard(){
 const c=surface(1080,1350)
 const glow=c.createRadialGradient(540,560,50,540,560,860)
 glow.addColorStop(0,'#29634c');glow.addColorStop(1,'#051b19')
 c.fillStyle=glow;c.fillRect(0,0,1080,1350)
 c.fillStyle='#fbd697';c.textAlign='center'
 for(let i=0;i<36;i++){
  const x=(i*397)%1080,y=(i*503)%1140
  if(x>185&&x<895)continue
  c.font=(i%3?18:42)+'px serif';c.fillText('✦',x,y)
 }
 const piece=surface(1200,1245)
 ornament(art)(piece,.31,-.06,-.028)
 c.drawImage(piece.canvas,-60,0)
 c.font='600 34px M, sans-serif'
 c.fillText('A Thousand Ornaments  ·  ianmcdonald.ai',540,1290)
 return new Promise(resolve=>c.canvas.toBlob(resolve,'image/png'))
}
function download(file){
 const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download='my-ornament.png';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('save').onclick=async()=>download(await (card??=postcard()))
function ornamentLink(id){
 const url=new URL(document.querySelector('link[rel=canonical]').href)
 url.searchParams.set('ornament',id)
 return url.href
}
async function shareLink(id){
 const url=ornamentLink(id)
 if(navigator.share){
  try{
   await navigator.share({title:'A Thousand Ornaments',url});window.ianActivity?.('ornament_share')
   return
  }catch(error){
   if(error.name==='AbortError')return
   if(error.name==='NotAllowedError'&&!navigator.userActivation?.isActive){
    message('Your link is ready. Tap Share ornament again to send it.')
    return
   }
  }
 }
 try{await navigator.clipboard.writeText(url);window.ianActivity?.('ornament_share');message('Ornament link copied')}
 catch{prompt('Copy your ornament link',url)}
}
let listed=false
function setSaved(id,isPublic=false){
 active=id;listed=isPublic
 if(project)Object.assign(project[project.version],{id,listed})
 $('hang').textContent=listed?'View community tree':'Hang on the community tree'
 $('disable').hidden=!active||listed
 if(!$('done').hidden)$('browse').hidden=listed
}
async function storeOrnament(visibility){
 const id=crypto.randomUUID(),token=crypto.randomUUID()
 try{localStorage.setItem('ornament-'+id,token)}catch{throw Error('Allow browser storage so you can remove your ornament later.')}
 await request('','POST',{id,token,visibility,photo:art.toDataURL('image/webp',.88)})
 setSaved(id,visibility==='tree')
}
$('share').onclick=()=>active?shareLink(active):$('linkConsent').showModal()
$('cancelLink').onclick=()=>$('linkConsent').close()
$('makeLink').onclick=async()=>{
 $('linkConsent').close()
 if(busy)return
 if(!active){
  lock(true);$('shareLabel').textContent='Making a link…'
  try{await storeOrnament('link')}
  catch(e){message(e.message);return}
  finally{lock(false);$('shareLabel').textContent='Share ornament'}
 }
 await shareLink(active)
}
$('reshare').onclick=()=>shareLink(selectedId)
async function request(path='',method='GET',body){
 const response=await fetch(api+path,{method,headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
 const data=await response.json().catch(()=>{throw Error('Couldn’t reach the tree. Please try again.')})
 if(!response.ok)throw Error(data.error||'Please try again.')
 return data
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
function sound(){
 if(!chime||chime.state!=='running')return
 for(const [hz,delay] of [[659,0],[988,.13]]){
  const start=chime.currentTime+delay
  const tone=chime.createOscillator(),volume=chime.createGain()
  tone.frequency.value=hz
  volume.gain.setValueAtTime(0,start)
  volume.gain.linearRampToValueAtTime(.026,start+.035)
  volume.gain.exponentialRampToValueAtTime(.0001,start+1.4)
  tone.connect(volume).connect(chime.destination)
  tone.start(start);tone.stop(start+1.45)
 }
}
function celebration(show){
 $('celebrate').hidden=!show
 $('pick').hidden=show
}
$('shareTree').onclick=()=>shareLink(active)
$('dismiss').onclick=()=>{celebration(false);$('pick').focus({preventScroll:true})}
function arrive(button){
 button.classList.add('arrival')
 sound()
 if(reduced.matches)return
 const crown=button.parentElement
 crown.style.transformOrigin=button.style.left+' '+button.style.top
 crown.animate([{transform:'scale(1)'},{transform:'scale(1.24)',offset:.4},{transform:'scale(1.24)',offset:.58},{transform:'scale(1)'}],{duration:1900,easing:'ease-in-out'})
 button.animate([{translate:'0 -65%',opacity:0,rotate:'-15deg'},{translate:'0 0',opacity:1,rotate:'8deg',offset:.52},{rotate:'-4deg',offset:.78},{rotate:'0deg'}],{duration:1200,easing:'ease-out'})
}

// Keep canvases only near the viewport. The button remains in place while offscreen.
const nearby=new IntersectionObserver(entries=>{
 for(const {target:b,isIntersecting} of entries){
  if(!b.isConnected||!grove)continue
  if(!isIntersecting){b.replaceChildren();continue}
  if(b.firstChild)continue
  const pic=new Image(),mini=surface(184,191)
  b.append(mini.canvas)
  pic.onload=()=>{
   if(!mini.canvas.isConnected)return
   ornament(pic,192)(mini,.18,0,0)
   if(grove.arrival===b.dataset.id){
    grove.arrival=null
    arrive(b)
   }
  }
  pic.src=b.thumbnail
 }
},{rootMargin:'280px'})
const branches=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries)target.classList.toggle('near',isIntersecting)
},{rootMargin:'550px'})
const slots=[[50,19],[36,34],[64,34],[25,51],[50,51],[75,51],[22,71],[50,71],[78,71]]
function branch(state){
 const row=document.createElement('div')
 const level=state.rows.length
 row.className=level?'bough':'crown'
 row.style.setProperty('--level',Math.min(level,5))
 row.style.setProperty('--flip',level%2?-1:1)
 if(level%6===3){
  const crane=new Image()
  crane.src='/ornaments/crane.webp';crane.alt='';crane.className='perched'
  row.append(crane)
 }
 state.rows.push(row)
 $('tree').append(row)
 if(level)branches.observe(row)
 return row
}
function appendBatch(state,data){
 for(const {id,thumb} of data.items){
  if(state.seen.has(id))continue
  const i=state.seen.size
  state.seen.add(id)
  const top=i<9,col=i%3
  const row=!top&&!col?branch(state):state.rows.at(-1)
  const b=document.createElement('button')
  b.dataset.id=id;b.thumbnail=thumb
  b.setAttribute('aria-label',id==='example'?'Open the example dog ornament':'Open ornament '+(i+1))
  if(top&&!state.arrival){
   b.style.setProperty('--drop',(.54+i*.095)+'s')
   b.classList.add('fall')
   b.onanimationend=e=>{if(e.target===b)b.classList.remove('fall')}
  }
  const [x,y]=id==='example'?[state.seen.size===1?50:63,48]:top?slots[i]:[50+(col-1)*30+3*Math.sin(i*1.6),38+10*Math.sin(i*2.4)]
  b.style.left=x+'%';b.style.top=y+'%'
  b.style.setProperty('--delay',-(i*1.73%4)+'s')
  b.style.setProperty('--period',(4+i%5*.53)+'s')
  b.onclick=()=>view(id,false,b)
  row.append(b);nearby.observe(b)
 }
 state.cursor=data.next
 $('loadPoint').hidden=!state.cursor
 $('progress').textContent=''
}
async function older(){
 const state=grove
 if(!state?.cursor||state.pending||$('forest').hidden)return
 state.pending=true
 $('retry').hidden=true
 $('progress').textContent='Loading more ornaments…'
 try{
  const data=await request('?after='+encodeURIComponent(state.cursor))
  if(state!==grove)return
  if(data.next===state.cursor)throw Error()
  appendBatch(state,data)
  if(state.cursor)requestAnimationFrame(checkScroll)
 }catch{
  if(state===grove){
   $('progress').textContent='Couldn’t load the next branches.'
   $('retry').hidden=false
  }
 }finally{state.pending=false}
}
$('retry').onclick=()=>grove?.cursor?older():tree()
let scrollFrame
function checkScroll(){
 scrollFrame=null
 if($('forest').hidden||!grove)return
 $('treetop').hidden=scrollY<innerHeight*.55
 if(grove.cursor&&$('retry').hidden&&$('loadPoint').getBoundingClientRect().top<innerHeight+400)older()
 if(!reduced.matches&&grove.rows.length>1){
  const h=grove.rows[1].offsetHeight
  const y=grove.rows[1].getBoundingClientRect().top
  const start=Math.max(0,Math.floor(-y/h)-1)
  for(let i=start;i<Math.min(grove.rows.length-1,start+Math.ceil(innerHeight/h)+4);i++){
   grove.rows[i+1].style.setProperty('--depth',Math.round((y+i*h-innerHeight/2)*.045)+'px')
  }
 }
}
function scheduleScroll(){scrollFrame??=requestAnimationFrame(checkScroll)}
addEventListener('scroll',scheduleScroll,{passive:true})
addEventListener('resize',scheduleScroll)
$('treetop').onclick=()=>scrollTo({top:0,behavior:reduced.matches?'instant':'smooth'})
async function tree(arrival=null){
 clearLink();leaveViewer();celebration(false)
 nearby.disconnect();branches.disconnect()
 const state=grove={seen:new Set(),rows:[],arrival}
 $('tree').replaceChildren()
 $('tree').classList.remove('growing')
 branch(state)
 const crown=state.rows[0]
 if(!reduced.matches&&!arrival){
  crown.classList.add('enter')
  crown.onanimationend=crown.onanimationcancel=e=>{
   if(e.animationName==='unfold')crown.classList.remove('enter')
  }
 }
 $('goal').textContent='';$('goal').hidden=false;$('retry').hidden=true;$('loadPoint').hidden=true
 $('tree-tip').textContent=''
 $('back').hidden=!art&&!photo
 $('back').textContent=art?'Back to my ornament':'Back to my photo'
 $('studio').hidden=true;$('forest').hidden=false;scrollTo(0,0)
 $('treetop').hidden=true
 try{
  const data=await request()
  if(state!==grove)return
  $('tree').classList.toggle('growing',!!data.next||data.items.length>9)
  $('goal').hidden=!Number.isInteger(data.total)
  if(!$('goal').hidden)$('goal').textContent=data.total.toLocaleString()+' of 1,000 ornaments hung'
  if(arrival){
   celebration(true)
   $('tree-tip').textContent='You’re part of the tree. ❤️'
  }else $('tree-tip').textContent=data.next?'Tap to open · Scroll for more':'Tap an ornament to open it'
  if(!data.next&&data.items.length<4)data.items.push({id:'example',thumb:'/ornaments/pup.webp'})
  appendBatch(state,data)
  scheduleScroll()
 }catch{
  if(state!==grove)return
  $('tree-tip').textContent='Couldn’t load the ornaments.'
  $('loadPoint').hidden=false;$('retry').hidden=false
  $('progress').textContent=''
 }
}
// Keep the real tree in place while its ornament is in the foreground.
const studio=$('studio'),piece=$('piece'),header=document.querySelector('header')
function branchPose(button){
 const from=button.getBoundingClientRect(),to=piece.getBoundingClientRect()
 const x=from.left+from.width/2-to.left-to.width/2
 const y=from.top+from.height/2-to.top-to.height/2
 return 'translate('+x+'px,'+y+'px) scale('+from.width/to.width+')'
}
function lift(button){
 const spot=returnSpot={button}
 const ctx=piece.getContext('2d')
 ctx.clearRect(0,0,piece.width,piece.height)
 if(button.firstChild)ctx.drawImage(button.firstChild,0,0,piece.width,piece.height)
 button.classList.add('lifted')
 header.inert=$('forest').inert=true
 studio.classList.add('viewing')
 studio.setAttribute('role','dialog')
 studio.setAttribute('aria-modal','true')
 studio.setAttribute('aria-label','Community ornament')
 studio.scrollTop=0
 $('closeView').focus({preventScroll:true})
 if(!reduced.matches){
  spot.motion=piece.animate([{transform:branchPose(button)},{transform:'none'}],
   {duration:460,easing:'cubic-bezier(.19,.78,.27,1)'})
 }
 return spot
}
function leaveViewer(){
 if(!returnSpot)return
 const {button,motion}=returnSpot
 returnSpot=null
 motion?.cancel()
 stop?.()
 studio.hidden=true
 studio.classList.remove('viewing','returning')
 for(const key of ['role','aria-modal','aria-label'])studio.removeAttribute(key)
 button.classList.remove('lifted')
 header.inert=$('forest').inert=false
}
async function closeView(){
 const spot=returnSpot
 if(!spot||spot.closing||busy)return
 spot.closing=true
 const {button}=spot
 studio.classList.add('returning')
 if(!reduced.matches){
  const start=getComputedStyle(piece).transform
  spot.motion?.cancel()
  spot.motion=piece.animate([{transform:start},{transform:branchPose(button)}],
   {duration:320,easing:'cubic-bezier(.4,0,.22,1)',fill:'forwards'})
  await spot.motion.finished.catch(()=>{})
 }
 if(spot!==returnSpot)return
 leaveViewer()
 button.focus({preventScroll:true})
 scheduleScroll()
}
$('closeView').onclick=closeView
studio.onclick=e=>{
 if(returnSpot&&(e.target===studio||e.target===$('stage')))closeView()
}
addEventListener('keydown',e=>{if(e.key==='Escape'&&returnSpot)closeView()})
async function view(id,direct=false,button=null){
 if(returnSpot||busy)return
 const example=id==='example'
 if(direct)lock(true)
 selectedId=id;mode('visitor')
 $('closeView').hidden=!button
 $('reshare').hidden=true
 $('remove').hidden=true
 studio.hidden=false
 const spot=button?lift(button):null
 if(direct){
  $('caption').textContent='Someone shared this ornament with you.'
  $('browse').textContent='See the community tree →'
 }
 $('tip').textContent='Opening ornament…'
 try{
  const {photo,listed:publiclyVisible}=example?{photo:'/ornaments/pup.webp'}:await request('?id='+encodeURIComponent(id))
  const pic=await image(photo)
  if(spot&&(spot!==returnSpot||spot.closing))return
  display(pic)
  $('tip').textContent='↔  Drag to turn'
  $('reshare').hidden=example
  $('remove').textContent=publiclyVisible?'Take mine down':'Disable link'
  try{$('remove').hidden=!localStorage.getItem('ornament-'+id)}catch{}
 }catch{
  if(spot&&(spot!==returnSpot||spot.closing))return
  if(direct)tree()
  else await closeView()
  message('Couldn’t open that ornament. It may have been removed.')
 }finally{if(direct)lock(false)}
}
$('browse').onclick=()=>returnSpot?closeView():tree()
$('back').onclick=()=>{
 $('studio').hidden=false;$('forest').hidden=true;scrollTo(0,0)
 if(art){
  mode('done')
  if(project.previewOnReturn){project.previewOnReturn=false;showVersion('enhanced')}
  else display(art)
 }
 else if(photo)mode('selected')
 else tree()
}
$('hang').onclick=()=>listed?tree():$('consent').showModal()
$('cancel').onclick=()=>$('consent').close()
$('publish').onclick=async()=>{
 if(busy)return
 try{
  chime??=new AudioContext()
  chime.resume().catch(()=>{})
 }catch{}
 lock(true);$('publish').textContent='Checking…'
 try{
  if(active){
   await request('','PATCH',{id:active,token:localStorage.getItem('ornament-'+active)})
   setSaved(active,true)
  }else await storeOrnament('tree')
  window.ianActivity?.('ornament_hung')
 }catch(e){message(e.message)}
 finally{$('consent').close();lock(false);$('publish').textContent='Hang publicly'}
 if(listed)await tree(active)
}
async function revoke(id,fromViewer){
 if(!confirm('Disable this link and remove the ornament from the tree if it’s hanging there?'))return
 lock(true)
 try{
  await request('','DELETE',{id,token:localStorage.getItem('ornament-'+id)})
  localStorage.removeItem('ornament-'+id)
  for(const item of [project?.original,project?.enhanced]){
   if(item?.id===id)Object.assign(item,{id:null,listed:false})
  }
  if(active===id)setSaved(null)
  if(fromViewer){
   leaveViewer();clearLink()
   if(art){$('forest').hidden=true;$('studio').hidden=false;scrollTo(0,0);mode('done');display(art)}
   else tree()
  }
  message('Ornament link disabled.')
 }catch(e){message(e.message)}
 finally{lock(false)}
}
$('remove').onclick=()=>revoke(selectedId,true)
$('disable').onclick=()=>revoke(active,false)
const inbound=new URLSearchParams(location.search).get('ornament')
if(inbound){
 $('tip').textContent='Opening your ornament…'
 view(inbound,true)
}else tree()
