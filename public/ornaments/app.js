import {attachCalendar} from '/calendar-return.js'
import {polish,warm,cut,mount,ornament,surface} from './studio.js?v=4'
attachCalendar(document.querySelector('.calendar-return'))
const $=id=>document.getElementById(id)
const api='/api/ornaments'
let magicEnabled=false,project,photo,art,stop,active,selectedId,busy=false,notice,page=0,more=false,card
const pages=['']
function message(text){
 clearTimeout(notice);$('status').textContent=text;$('status').hidden=false
 notice=setTimeout(()=>$('status').hidden=true,5500)
}
function clearLink(){
 if(location.search)history.replaceState(null,'',location.pathname)
}
function mode(which){
 for(const id of ['start','selected','done','visitor'])$(id).hidden=id!==which
 $('preview').hidden=which!=='selected'
 $('piece').hidden=which==='selected'
 $('tip').textContent=which==='selected'?'Ready to cut out your subject?':'↔  Drag to turn'
 $('caption').textContent={start:'One photo. One ornament. One shared tree.',selected:'Your photo stays on this device.',done:'Your ornament is ready.',visitor:'From the community tree.'}[which]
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
async function start(){
 mode('start')
 const sample=await image('/ornaments/pup.webp')
 if(!$('start').hidden&&!art)display(sample)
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
  photo=ctx.canvas;$('preview').src=photo.toDataURL('image/jpeg',.85);mode('selected')
 }catch{message('Please choose a photo your browser can open, like JPG or PNG.')}
 finally{URL.revokeObjectURL(url)}
}
function lock(value){
 busy=value
 for(const el of document.querySelectorAll('button'))el.disabled=value
}
$('cut').onclick=async()=>{
 if(!photo||busy)return
 lock(true);$('cut').textContent='Cutting out…';$('tip').textContent='The first cut can take a moment.'
 try{
  art=await cut(photo)
  project={source:photo,version:'original',original:{canvas:art},polished:{}}
  refreshMagic()
  card=null
  photo=null;$('preview').removeAttribute('src')
  display(art,true);mode('done');setSaved(null)
 }catch(e){message(e.message);$('tip').textContent='Try again or choose another photo.'}
 finally{lock(false);$('cut').textContent='Make my ornament'}
}
$('again').onclick=$('mine').onclick=()=>{
 project?.controller?.abort();project=null;refreshMagic()
 clearLink();art=null;photo=null;card=null;setSaved(null);start();choose()}
function refreshMagic(){
 const pending=!!project?.controller
 $('working').hidden=!pending
 $('studio').classList.toggle('busy-magic',pending)
 $('magic').hidden=!magicEnabled||pending||!!project?.enhanced
 $('enhanced').hidden=!project?.enhanced
 for(const key of ['original','polished','enhanced'])$(key).setAttribute('aria-pressed',String(project?.version===key))
}
function showVersion(key){
 const item=project[key]
 if(key==='polished')item.canvas??=polish(project.original.canvas)
 project.version=key
 art=item.canvas;card=null
 display(art);setSaved(item.id,item.listed);refreshMagic()
}
$('polished').onclick=()=>showVersion('polished')
$('original').onclick=()=>showVersion('original')
$('enhanced').onclick=()=>showVersion('enhanced')
$('magic').onclick=()=>$('explain').showModal()
$('keep').onclick=()=>$('explain').close()
$('enhance').onclick=async()=>{
 $('explain').close()
 const job=project
 if(!job||job.controller||job.enhanced)return
 const controller=job.controller=new AbortController()
 const hints=['Checking your photo…','A little elf is on it…','You can still spin your original.','Take a peek at the tree while you wait.','Still working on the details…']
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
  job.source=null
  if(project!==job)return
  if(!busy&&!$('consent').open&&!$('studio').hidden&&!$('done').hidden)showVersion('enhanced')
  else message('Your Magic version is ready. Compare it on your ornament.')
 }catch(e){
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
   await navigator.share({title:'A Thousand Ornaments',url})
   return
  }catch(error){
   if(error.name==='AbortError')return
   if(error.name==='NotAllowedError'&&!navigator.userActivation?.isActive){
    message('Your link is ready. Tap Share ornament again to send it.')
    return
   }
  }
 }
 try{await navigator.clipboard.writeText(url);message('Ornament link copied')}
 catch{prompt('Copy your ornament link',url)}
}
let listed=false
function setSaved(id,isPublic=false){
 active=id;listed=isPublic
 if(project)Object.assign(project[project.version],{id,listed})
 $('hang').textContent=listed?'View tree':'Hang on the tree'
 $('disable').hidden=!active||listed
 $('privacy').textContent=listed?'On the community tree.':active?'Only people with the link can view this ornament.':'Sharing saves the cutout after an OpenAI safety check. Anyone with the link can view it.'
}
async function storeOrnament(visibility){
 const id=crypto.randomUUID(),token=crypto.randomUUID()
 try{localStorage.setItem('ornament-'+id,token)}catch{throw Error('Allow browser storage so you can remove your ornament later.')}
 await request('','POST',{id,token,visibility,photo:art.toDataURL('image/webp',.88)})
 setSaved(id,visibility==='tree')
}
$('share').onclick=async()=>{
 if(busy)return
 if(!active){
  lock(true);$('share').textContent='Making a link…'
  try{await storeOrnament('link')}
  catch(e){message(e.message);return}
  finally{lock(false);$('share').textContent='Share ornament'}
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
const slots=[[50,20],[35,35],[65,35],[22,52],[50,52],[78,52],[19,72],[50,72],[81,72]]
async function tree(index=0,arrival=null){
 if(busy)return
 lock(true)
 try{
  const data=await request(pages[index]?'?after='+pages[index]:'')
  clearLink();page=index;more=!!data.next;pages[index+1]=data.next
  $('tree').getAnimations().forEach(animation=>animation.cancel())
  $('tree').replaceChildren()
  $('goal').hidden=!Number.isInteger(data.total)
  if(!$('goal').hidden)$('goal').textContent=data.total.toLocaleString()+' of 1,000 ornaments hung'
  $('tree-tip').textContent=arrival&&data.items.some(item=>item.id===arrival)?'Your ornament is on the tree!':data.items.length?'Tap an ornament to see it up close.':'Be the first to hang an ornament.'
  data.items.forEach(({id,thumb},i)=>{
   const b=document.createElement('button'),pic=new Image()
   b.setAttribute('aria-label','Open ornament '+(i+1))
   b.style.left=slots[i][0]+'%';b.style.top=slots[i][1]+'%'
   pic.alt='';const mini=surface(200,208)
   pic.onload=()=>{
    ornament(pic)(mini,.2,0,0)
    if(id!==arrival||!b.isConnected)return
    b.classList.add('arrival')
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
    const [x,y]=slots[i]
    $('tree').style.transformOrigin=x+'% '+y+'%'
    $('tree').animate([{transform:'scale(1)'},{transform:'scale(1.27)',offset:.38},{transform:'scale(1.27)',offset:.55},{transform:'scale(1)'}],{duration:1850,easing:'ease-in-out'})
    mini.canvas.animate([{transform:'translateY(-55%) scale(.6)',opacity:0},{transform:'translateY(0) rotate(11deg)',opacity:1,offset:.45},{transform:'rotate(-7deg)',offset:.7},{transform:'rotate(0)'}],{duration:1150,easing:'ease-out'})
   }
   pic.src=thumb
   b.append(mini.canvas);b.onclick=()=>view(id);$('tree').append(b)
  })
  $('newer').hidden=!page;$('older').hidden=!more
  $('back').textContent=art?'Back to my ornament':'Make an ornament'
  $('studio').hidden=true;$('forest').hidden=false;scrollTo(0,0)
 }catch(e){message(e.message)}
 finally{lock(false)}
}
async function view(id,direct=false){
 lock(true)
 try{
  const {photo,listed:publiclyVisible}=await request('?id='+encodeURIComponent(id))
  const pic=await image(photo)
  selectedId=id;mode('visitor');$('forest').hidden=true;$('studio').hidden=false
  if(direct){
   $('caption').textContent='Someone shared this ornament with you.'
   $('browse').textContent='See the community tree →'
  }
  $('remove').textContent=publiclyVisible?'Take mine down':'Disable link'
  display(pic);scrollTo(0,0)
  $('remove').hidden=true
  try{$('remove').hidden=!localStorage.getItem('ornament-'+id)}catch{}
 }catch{
  if(direct){clearLink();start()}
  message('Couldn’t open that ornament. It may have been removed.')
 }
 finally{lock(false)}
}
$('browse').onclick=()=>tree($('visitor').hidden?0:page)
$('older').onclick=()=>tree(page+1)
$('newer').onclick=()=>tree(page-1)
$('back').onclick=()=>{
 $('studio').hidden=false;$('forest').hidden=true
 if(art){mode('done');display(art)}
 else if(photo)mode('selected')
 else start()
}
$('hang').onclick=()=>listed?tree():$('consent').showModal()
$('cancel').onclick=()=>$('consent').close()
$('publish').onclick=async()=>{
 if(busy)return
 lock(true);$('publish').textContent='Checking…'
 try{
  if(active){
   await request('','PATCH',{id:active,token:localStorage.getItem('ornament-'+active)})
   setSaved(active,true)
  }else await storeOrnament('tree')
 }catch(e){message(e.message)}
 finally{$('consent').close();lock(false);$('publish').textContent='Hang publicly'}
 if(listed)await tree(0,active)
}
async function revoke(id,fromViewer){
 if(!confirm('Disable this link and remove the ornament from the tree if it’s hanging there?'))return
 lock(true)
 try{
  await request('','DELETE',{id,token:localStorage.getItem('ornament-'+id)})
  localStorage.removeItem('ornament-'+id)
  for(const item of [project?.original,project?.polished,project?.enhanced]){
   if(item?.id===id)Object.assign(item,{id:null,listed:false})
  }
  if(active===id)setSaved(null)
  if(fromViewer){clearLink();if(art){mode('done');display(art)}else start()}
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
}else start()
