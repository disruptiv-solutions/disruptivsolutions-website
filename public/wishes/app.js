const $=id=>document.getElementById(id)
const colors=['Ivory','Poppy','Marigold','Sage','Slate','Lilac']
const img=(type,i)=>'/wishes/'+type+i+'.webp'
const wait=t=>new Promise(r=>setTimeout(r,t))
let token=crypto.randomUUID(),blocked=[]
try{
 token=localStorage.wishKey||token;localStorage.wishKey=token
 blocked=JSON.parse(localStorage.blockedWishes||'[]')
}catch{}
let seen=new Set()
try{seen=new Set(JSON.parse(localStorage.openedCranes||'[]'))}catch{}
const motion=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches
let items=[],cursor=null,offset=0,current,color=0,busy=false,toastId
const ocean=$('ocean'),paper=$('paper'),words=$('words'),flight=$('flight')
async function api(path,data){
 const r=await fetch('/api/wishes/'+path,data?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...data,token})}:{})
 const result=await r.json()
 if(!r.ok)throw Error(result.error)
 return result
}
function toast(t){
 clearTimeout(toastId);$('toast').textContent=t;$('toast').hidden=false
 toastId=setTimeout(()=>$('toast').hidden=true,2700)
}
function page(name){
 if(name==='choose')measure('wish_start')
 if(name==='gallery')measure('wish_gallery')
 document.body.dataset.page=name
 for(const id of ['home','choose','note','gallery'])$(id).hidden=id!==name
 $('toast').hidden=true
 window.scrollTo(0,0)
}
function pick(n){
 color=n
 $('label').textContent=colors[n]
 const stack=[1,2,3,4,5,0].filter(i=>i!==n).concat(n)
 for(let i=0;i<6;i++){
  const k=stack.indexOf(i),b=$('fan').children[i]
  b.style.zIndex=k;b.style.transform='translateX('+(-59+4*k)+'%) rotate('+(-28+8*k)+'deg)'
  $('swatches').children[i].setAttribute('aria-pressed',i===n)
 }
 paper.dataset.tone=n
 paper.style.backgroundImage='url('+img('p',n)+')'
 const f=new Image();f.src=img('f',n)
}
colors.forEach((name,i)=>{
 for(const id of ['fan','swatches']){
  const b=document.createElement('button')
  b.setAttribute('aria-label',name)
  if(id==='fan')b.tabIndex=-1
  b.style.backgroundImage='url('+img('p',i)+')'
  b.onclick=()=>pick(i);$(id).append(b)
 }
})
function fit(){
 const el=words.hidden?$('message'):words
 if(!el.clientWidth)return
 const limit=Math.floor(paper.clientHeight*.69)
 // Measure natural line breaks before centering the editable text.
 if(el===words){el.style.paddingTop='0';el.style.height='1px'}
 let lo=10,hi=Math.min(36,el.clientWidth*.112)
 const measure=size=>{
  el.style.fontSize=size+'px'
  return el.scrollHeight<=limit&&el.scrollWidth<=el.clientWidth+1
 }
 if(measure(hi))lo=hi
 else for(let i=0;i<7;i++){
  const mid=(lo+hi)/2
  if(measure(mid))lo=mid
  else hi=mid
 }
 measure(lo)
 if(el===words){
  const gap=Math.max(0,(limit-el.scrollHeight)/2)
  el.style.height='70%';el.style.paddingTop=gap+'px';el.scrollTop=0
 }
}
new ResizeObserver(fit).observe(paper)
document.fonts?.load('600 20px M').then(fit,fit)
paper.addEventListener('click',()=>{if(!words.hidden&&document.activeElement!==words)words.focus({preventScroll:true})})
function count(){
 words.value=words.value.replace(/[\r\n]+/g,' ')
 $('counter').textContent=words.value.length+' / 140'
 $('send').disabled=!words.value.trim()
 $('error').textContent=''
 fit()
}
words.oninput=count
$('make').onclick=()=>{if(!busy){page('choose');pick(color)}}
$('choose').querySelector('button').onclick=()=>page('home')
function note(edit){
 $('return').textContent=edit?'←':'×'
 $('return').setAttribute('aria-label',edit?'Choose paper':'Close wish')
 words.hidden=$('compose').hidden=!edit
 $('message').hidden=$('reading').hidden=edit
 page('note');fit()
}
$('write').onclick=()=>{note(true);count();words.focus({preventScroll:true})}
$('return').onclick=()=>{if(busy)return;if(words.hidden)foldBack();else page('choose')}
function draw(){
 $('flock').replaceChildren()
 for(const w of items.slice(offset,offset+4)){
  const b=document.createElement('button'),im=document.createElement('img')
  b.className='crane';im.src=img('c',w.color);im.alt=''
  b.setAttribute('aria-label','Open '+colors[w.color]+' crane'+(seen.has(w.id)?' again':''))
  b.dataset.id=w.id;b.append(im);b.onclick=()=>openWish(w,b)
  $('flock').append(b)
 }
 const revisiting=items.length&&items.slice(offset,offset+4).every(w=>seen.has(w.id))
 $('hint').textContent=!items.length?'No wishes yet':revisiting?'Wishes you’ve opened':'Tap to open · Swipe for more'
}
let countRequest=0
function showTotal(total){
 if(!Number.isSafeInteger(total)||total<0)return
 const goal=document.createElement('span')
 goal.textContent=total.toLocaleString('en-US')
 $('wish-total').replaceChildren(goal,total===1?' wish afloat':' wishes afloat')
 $('wish-total').hidden=false
}
async function refreshTotal(){
 if(document.hidden)return
 const request=++countRequest
 try{
  const {total}=await api('total')
  if(request===countRequest)showTotal(total)
 }catch{/* Keep the last confirmed total until the next refresh. */}
}
setInterval(refreshTotal,30000)
document.addEventListener('visibilitychange',refreshTotal)
window.addEventListener('pageshow',event=>{if(event.persisted)refreshTotal()})
window.addEventListener('online',refreshTotal)
async function more(refresh=false){
 const request=refresh||!cursor?++countRequest:null
 const r=await api('feed'+(!refresh&&cursor?'?before='+cursor:''))
 if(request===countRequest)showTotal(r.total)
 cursor=r.next
 const ids=new Set(items.map(w=>w.id))
 const fresh=r.items.filter(w=>!blocked.includes(w.id)&&!ids.has(w.id))
 items.push(...fresh)
 // Stable order keeps untouched cranes in their places.
 items.sort((a,b)=>Number(seen.has(a.id))-Number(seen.has(b.id)))
}
async function fill(end){
 while(cursor&&(!items[end-1]||seen.has(items[end-1].id)))await more()
}
async function browse(dir){
 if(busy)return
 busy=true
 try{
  if(dir>0)await fill(offset+8)
  if(dir>0&&offset+4>=items.length){await more(true);offset=0}
  else offset=dir<0&&offset===0?Math.max(0,Math.floor((items.length-1)/4)*4):offset+4*dir
  draw()
  if(motion()){
   $('flock').animate([{opacity:0,transform:'translateX('+dir*145+'px)'},{opacity:1,transform:'none'}],{duration:530,easing:'ease-out'})
  }
 }catch{toast('Could not load more wishes. Try again.')}finally{busy=false}
}
$('prev').onclick=()=>browse(-1);$('next').onclick=()=>browse(1)
let origin,ignoreUntil=0
ocean.addEventListener('touchstart',e=>origin=e.touches.length===1?e.touches[0]:null,{passive:true})
function pull(x){
 ocean.dataset.drag=String(!!x)
 ocean.style.setProperty('--pull',Math.max(-66,Math.min(66,x*.56))+'px')
}
ocean.addEventListener('touchmove',e=>{
 if(!origin||busy||e.touches.length!==1)return
 const t=e.touches[0],dx=t.clientX-origin.clientX
 if(Math.abs(dx)>Math.abs(t.clientY-origin.clientY))pull(dx)
},{passive:true})
ocean.addEventListener('touchcancel',()=>{origin=null;pull(0)})
ocean.addEventListener('touchend',e=>{
 pull(0)
 if(!origin)return
 const t=e.changedTouches[0],dx=t.clientX-origin.clientX,dy=t.clientY-origin.clientY;origin=null
 if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)){
  if(e.cancelable)e.preventDefault()
  ignoreUntil=Date.now()+360;browse(dx<0?1:-1)
 }
},{passive:false})
function frame(i){
 flight.style.backgroundPosition=((i%4)*100/3)+'% '+(Math.floor(i/4)*100/3)+'%'
}
function paperBox(){
 const r=paper.getBoundingClientRect()
 return {x:r.left+r.width/2-innerWidth/2,y:r.top+r.height/2-innerHeight/2,width:paper.offsetWidth}
}
async function animate(b,opening,box){
 if(!b||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const src=img('f',current.color)
 const atlas=new Image();atlas.src=src
 try{await atlas.decode()}catch{return}
 const dest=(b===galleryCard||b.parentElement===grid?b.querySelector('img'):b).getBoundingClientRect(),size=Math.min(innerWidth*.95,innerHeight*.56,520)
 const x=dest.left+dest.width/2-innerWidth/2,y=dest.top+dest.height/2-innerHeight/2
 Object.assign(flight.style,{backgroundImage:'url('+src+')',width:size+'px',left:(innerWidth-size)/2+'px',top:(innerHeight-size)/2+'px'})
 b.style.visibility='hidden';flight.hidden=false
 frame(opening?15:0)
 const path=[{transform:'translate('+x+'px,'+y+'px) scale('+dest.width*1.16/size+')'},{transform:'translate('+(x*.55)+'px,'+(y*.2-54)+'px) rotate(-9deg) scale(.73)'},{transform:'none'}]
 const square={transform:'translate('+box.x+'px,'+box.y+'px) rotate(-2deg) scale('+box.width*1.28/size+')'}
 const expand=()=>flight.animate(opening?[{transform:'none'},square]:[square,{transform:'none'}],{duration:265,easing:'ease-in-out',fill:'forwards'}).finished
 const fly=()=>flight.animate(opening?path:path.slice().reverse(),{duration:540,easing:'ease-in-out',fill:'forwards'}).finished
 try{
  if(opening)await fly();else await expand()
  window.paperSound?.(opening)
  for(let i=0;i<16;i++){frame(opening?15-i:i);await wait(65)}
  if(!opening)await fly();else await expand()
 }finally{
  flight.hidden=true;flight.getAnimations().forEach(a=>a.cancel());b.style.visibility=''
 }
}
const findCrane=()=>Array.from($('flock').children).find(b=>b.dataset.id===current.id)
const gallery=$('gallery'),grid=$('collection')
let galleryCard=null,galleryY=0,remaining=[],generation=0
function remember(id){
 seen.delete(id);seen.add(id)
 if(seen.size>2000)seen.delete(seen.values().next().value)
 try{localStorage.openedCranes=JSON.stringify([...seen])}catch{}
}
async function loadShelf(){
 const run=generation,more=$('older'),status=$('galleryStatus')
 more.disabled=true
 try{
  while(remaining.length){
   const ids=remaining.slice(0,24)
   const {wishes}=await api('gallery',{ids})
   if(run!==generation)return
   remaining.splice(0,ids.length)
   for(const w of wishes){
    const card=document.createElement('button'),bird=document.createElement('img'),caption=document.createElement('span')
    bird.src=img('c',w.color);bird.alt=''
    caption.textContent=w.body
    card.append(bird);card.append(caption)
    card.onclick=()=>openWish(w,card,true)
    grid.append(card)
   }
   if(wishes.length)break
  }
  status.textContent=grid.children.length?'Tap a crane to read its wish again.':'Open a crane in the ocean and it’ll appear here.'
  more.hidden=!remaining.length;more.textContent='Show earlier cranes'
 }catch{
  if(run!==generation)return
  status.textContent='Couldn’t load your cranes.'
  more.hidden=false;more.textContent='Try again'
 }finally{if(run===generation)more.disabled=false}
}
function slideIn(el,dir){
 if(motion())el.animate([{transform:'translateY('+dir*90+'px)',opacity:.2},{transform:'none',opacity:1}],{duration:360,easing:'ease-out'})
}
function showGallery(){
 if(busy)return
 generation++;galleryCard=null
 remaining=[...seen].reverse().filter(id=>!blocked.includes(id))
 grid.replaceChildren();$('older').hidden=true
 $('galleryStatus').textContent='Finding your cranes…'
 page('gallery');gallery.scrollTop=0;slideIn(gallery,1)
 $('toOcean').focus({preventScroll:true})
 return loadShelf()
}
function leaveGallery(){
 if(busy)return
 generation++;galleryCard=null;page('home');slideIn($('home'),-1)
 $('toGallery').focus({preventScroll:true})
}
$('toGallery').onclick=showGallery
$('toOcean').onclick=leaveGallery
$('older').onclick=loadShelf
function verticalSwipe(el,sign,go){
 let start
 el.addEventListener('touchstart',e=>{
  start=!busy&&e.touches.length===1&&(sign<0||!el.scrollTop||el.scrollTop<=1)?e.touches[0]:null
 },{passive:true})
 el.addEventListener('touchcancel',()=>start=null)
 el.addEventListener('touchmove',e=>{
  if(e.touches.length!==1)start=null
  if(!start)return
  const t=e.touches[0],dy=sign*(t.clientY-start.clientY),dx=Math.abs(t.clientX-start.clientX)
  if(dy < -10||dx>18&&dx>dy){start=null;return}
  if(dy>dx&&e.cancelable)e.preventDefault()
 },{passive:false})
 el.addEventListener('touchend',e=>{
  if(!start)return
  const t=e.changedTouches[0],dy=sign*(t.clientY-start.clientY),dx=Math.abs(t.clientX-start.clientX)
  start=null
  if(!busy&&dy>46&&dy>dx*1.25){
   if(e.cancelable)e.preventDefault()
   return go()
  }
 },{passive:false})
}
verticalSwipe($('home'),-1,showGallery)
verticalSwipe(gallery,1,leaveGallery)
async function openWish(w,b,fromGallery=false){
 if(busy||Date.now()<ignoreUntil)return
 measure('wish_open');busy=true;current=w
 galleryCard=fromGallery?b:null;galleryY=gallery.scrollTop||0
 $('message').textContent=w.body
 paper.dataset.tone=w.color
 paper.style.backgroundImage='url('+img('p',w.color)+')'
 $('info').textContent=w.sample?'Starter wish':'Anonymous wish'
 if(!w.sample){
   api('open?id='+w.id,{}).catch(()=>{})
   api('wish?id='+w.id).then(v=>{if(current===w&&v.opens)$('info').textContent='Opened '+v.opens+(v.opens===1?' time':' times')}).catch(()=>{})
 }
 $('note').style.visibility='hidden';$('note').style.position='absolute';$('note').style.inset='0'
 $('note').hidden=false;$('compose').hidden=true;$('reading').hidden=false;$('return').textContent='×'
 const box=paperBox()
 $('note').hidden=true;$('note').style.cssText=''
 try{await animate(b,true,box)}finally{remember(w.id);note(false);$('share').textContent=inviteOnce()?'Share this wish with someone who needs it':'Share wish';busy=false;$('close').focus({preventScroll:true})}
}
async function foldBack(){
 if(busy)return
 busy=true;const box=paperBox()
 if(galleryCard){
  const card=galleryCard;galleryCard=null
  page('gallery');gallery.scrollTop=galleryY
  try{await animate(card,false,box)}
  finally{busy=false;card.focus({preventScroll:true})}
  return
 }
 page('home')
 const b=findCrane()
 try{
  const refill=cursor&&offset+4>=items.length?more().catch(()=>{}):null
  await animate(b,false,box)
  await refill
  const pos=items.indexOf(current)
  if(pos<0)return
  const next=items.findIndex((w,i)=>(i<offset||i>=offset+4)&&!seen.has(w.id))
  if(next!==-1){
   if(motion()&&b)await b.animate([{opacity:1},{opacity:0,transform:'translate(95px,-36px) scale(.58) rotate(10deg)'}],{duration:520,easing:'ease-in',fill:'forwards'}).finished
   items[pos]=items[next]
   // Keep the visible positions stable when drawing from earlier pages.
   if(next<offset)items[next]=current
   else{items.splice(next,1);items.push(current)}
   const incoming=items[pos]
   draw()
   const replacement=Array.from($('flock').children).find(n=>n.dataset.id===incoming.id)
   if(motion()&&replacement)replacement.animate([{opacity:0,transform:'translate(-100px,12px) scale(.75)'},{opacity:1,transform:'none'}],{duration:680,easing:'ease-out'})
   replacement?.focus({preventScroll:true})
  }else{
   b?.focus({preventScroll:true})
   if(items.every(w=>seen.has(w.id)))$('hint').textContent='All caught up · Tap to revisit'
  }
 }finally{busy=false;history.replaceState(null,'','/play/wishes')}
}
$('close').onclick=foldBack
$('send').onclick=async()=>{
 if(busy||!words.value.trim())return
 busy=true;words.blur();words.readOnly=true;$('send').disabled=true;$('return').disabled=true;$('send').textContent='Checking…'
 try{
  current=await api('new',{color,body:words.value})
  refreshTotal()
  measure('wish_sent');items.unshift(current);offset=0;draw();words.value=''
  const box=paperBox();page('home');await animate(findCrane(),false,box)
  if(motion())$('wish-total').animate([{transform:'translateY(4px)',opacity:.35},{transform:'none',opacity:.8}],{duration:550,easing:'ease-out'})
  $('wish-story').hidden=false
  toast('Your wish is afloat.')
  if(inviteOnce()){
   $('social').classList.add('inviting')
   shareLabel.textContent='Share with someone who needs it'
   setTimeout(resetShare,9000)
  }
 }catch(e){$('error').textContent=e.message}
 finally{busy=false;words.readOnly=false;$('return').disabled=false;$('send').disabled=false;$('send').textContent='Fold my wish'}
}
// One invitation total, whichever happens first. Keep both links available afterwards.
let invited=false
function inviteOnce(){
 if(invited)return false
 invited=true
 try{
  if(localStorage.wishShareInvited)return false
  localStorage.wishShareInvited='1'
 }catch{}
 return true
}
const shareLabel=$('share-app').querySelector('span')
function resetShare(){
 $('social').classList.remove('inviting')
 shareLabel.textContent='Share'
}
async function shareLink(wishId){
 const link=new URL(new URL(location.pathname,location.origin).href)
 if(wishId)link.searchParams.set('wish',wishId)
 const payload={title:'A Thousand Wishes',url:link.href}
 // Invoke the native sheet within the tap so the browser retains user activation.
 try{
  if(navigator.share && (!navigator.canShare||navigator.canShare(payload))){
   await navigator.share(payload)
   measure(wishId?'wish_share':'wish_app_share')
   return true
  }
 }catch(e){
  if(e.name==='AbortError')return false
 }
 try{
  await navigator.clipboard.writeText(link.href)
  toast(wishId?'Wish link copied':'App link copied')
  measure(wishId?'wish_share':'wish_app_copy')
 }catch{
  prompt(wishId?'Copy this wish link':'Copy the A Thousand Wishes link',link.href)
 }
 return true
}
$('share-app').onclick=async()=>{
 if(await shareLink()){inviteOnce();resetShare()}
}
$('share').onclick=()=>shareLink(current.id)
document.addEventListener('keydown',e=>{
 if(busy)return
 if(e.key==='Escape'&&!$('note').hidden)$('return').click()
 else if(e.key==='Escape'&&!gallery.hidden)leaveGallery()
 else if(e.key==='Escape'&&!$('choose').hidden)page('home')
 else if(!$('home').hidden&&['ArrowLeft','ArrowRight'].includes(e.key))browse(e.key==='ArrowLeft'?-1:1)
})
async function init(){
 try{
  await more();await fill(4);draw()
  if(importedGallery){showGallery();return}
  const id=new URLSearchParams(location.search).get('wish')
  if(id&&!blocked.includes(id)&&!busy&&!$('home').hidden){
   const w=items.find(w=>w.id===id)||await api('wish?id='+encodeURIComponent(id))
   items=[w,...items.filter(x=>x.id!==id)];draw();await openWish(w,$('flock').firstChild)
  }
 }catch(e){toast(e.message);if(!items.length)$('hint').textContent='Tap › to retry'}
}
init()

// Keep the paper and submit action together when the keyboard shrinks the viewport.
let beforeKeyboard=window.innerHeight
function fitKeyboard(){
 const viewport=window.visualViewport
 const typing=!$('note').hidden&&!$('compose').hidden && viewport && viewport.height<beforeKeyboard-125
 $('note').classList.toggle('typing',!!typing)
 if(typing)$('note').style.setProperty('--visible',viewport.height+'px')
}
window.visualViewport?.addEventListener('resize',fitKeyboard)
words.addEventListener('focus',()=>{if(!$('note').classList.contains('typing'))beforeKeyboard=window.innerHeight;fitKeyboard()})
