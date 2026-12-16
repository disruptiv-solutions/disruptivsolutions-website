import {attachCalendar} from '/calendar-return.js'
attachCalendar(document.querySelector('.calendar-return'))
const $=id=>document.getElementById(id)
const canvas=$('world'), c=canvas.getContext('2d',{alpha:false})
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const {min,max,PI,cos,sin,abs,exp}=Math
const clamp=(x,lo,hi)=>max(lo,min(hi,x))
const mod=(x,n)=>((x%n)+n)%n
const names=['14 Peppermint Lane','2 Holly Lane','8 Ivy Court','7 Starling Hill','3 Pine Hollow','5 Frost Lane','9 Bell Street','8 Lantern Bay','12 Snowbell Lane']
const ids=names.map((_,i)=>String(i+1))
let count=names.length,length,building=false,working=false,revealAt=0
const width=[.643,.307,.27,.29,.32,.28,.3,.643,.49]
const base=[.994,.945,.945,.945,.923,.925,.925,.99,.96]
const start=[0]
function layout(){
count=names.length;start.length=1
for(let i=0;i<count;i++)start.push(start[i]+(width[i]+width[(i+1)%count])/2+.13)
length=start[count]
}
layout()
const art=[]
let W,H,U,D,sky,grain,hits=[],selected=-1,zoom=0,magnification=0,painted=null,velocity=0,drag=null
const link=new URL(location.href)
let first=0
let position=start[first],target=position,focus=first,returnAt=position
let seed=137
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const particles=Array.from({length:310},()=>[random(),random(),random(),random()*6])
function glow(x,y,r,a,color='255,167,55'){
 const g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,'rgba('+color+','+a+')')
 g.addColorStop(1,'rgba('+color+',0)')
 c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)
}
function star(x,y,r){
 c.save();c.translate(x,y);c.beginPath()
 for(let i=0;i<8;i++){const a=i*PI/4,l=i%2?r*.21:r;c.lineTo(cos(a)*l,sin(a)*l)}
 c.closePath();c.fillStyle='#ffe6a7';c.fill();c.restore()
}
function resize(){
 painted=null
 W=canvas.clientWidth;H=canvas.clientHeight
 U=min(W,H*(W>=H?.72:.60));D=min(devicePixelRatio,2,2400/max(W,H))
 canvas.width=W*D;canvas.height=H*D
 c.setTransform(D,0,0,D,0,0)
 const bg=c.createLinearGradient(0,0,0,H*.73)
 bg.addColorStop(0,'#050e24');bg.addColorStop(.55,'#102858');bg.addColorStop(1,'#5273ac')
 c.fillStyle=bg;c.fillRect(0,0,W,H)
 for(const [x,y,r,a] of particles){
  c.globalAlpha=.25+.74*r
  if(a>5.54&&y>.23){glow(x*W,y*H,13,.24);star(x*W,y*H,2+5*r)}
  else{c.fillStyle='#fff4db';c.beginPath();c.arc(x*W,y*H,.4+r,0,2*PI);c.fill()}
 }
 c.globalAlpha=1
 const mx=W*.82,my=H*.255,mr=U*.056
 glow(mx,my,mr*2,.23)
 c.save();c.translate(mx,my);c.rotate(.53)
 c.beginPath();c.arc(0,0,mr,-1.52,1.52);c.bezierCurveTo(mr*.73,mr*.57,mr*.73,-mr*.57,mr*.05,-mr)
 c.fillStyle='#ffe09a';c.fill();c.restore()
 sky=document.createElement('canvas');sky.width=canvas.width;sky.height=canvas.height
 sky.getContext('2d').drawImage(canvas,0,0)
 const tile=document.createElement('canvas');tile.width=tile.height=384
 const g=tile.getContext('2d')
 for(const size of [32,96,384]){
  const tex=document.createElement('canvas');tex.width=tex.height=size
  const t=tex.getContext('2d'),data=t.createImageData(size,size)
  for(let i=0;i<data.data.length;i+=4){
   data.data.fill(random()*255,i,i+3);data.data[i+3]=255
  }
  t.putImageData(data,0,0);g.globalAlpha=size===32?1:.55;g.drawImage(tex,0,0,384,384)
 }
 grain=c.createPattern(tile,'repeat')
}
function nearest(p){
 let best=Infinity,index=0,at=0
 for(let i=0;i<count;i++){
  const v=start[i]+Math.round((p-start[i])/length)*length
  if(abs(v-p)<best){best=abs(v-p);at=v;index=i}
 }
 return {index,at}
}
function updateLabel(i){
 if(i===selected)return
 selected=i
 $('place').textContent=names[i]
 $('place').setAttribute('aria-label','Visit '+names[i])
}
function scene(t){
 c.drawImage(sky,0,0,W,H)
 const radius=U*(W/H>1?max(2.35,W/U*.72):1.48)
 const tilt=(W/H>1?-.17:-.32)*(1-zoom)
 const scale=1+magnification
 const unit=U*scale
 const ground=working?(H<=510?H*.72:min(H*.59,H-226)):H*(.565+.083*zoom)
 const R=radius*scale
 const cx=(working&&H<=510?W*.26:W/2)-R*sin(tilt),cy=ground+R*cos(tilt)
 function locate(distance,offset=0){
  const a=tilt+distance*U/radius
  return [cx+(R+offset)*sin(a),cy-(R+offset)*cos(a),a]
 }
 function onArc(distance,offset,fn){
  const [x,y,a]=locate(distance,offset)
  if(abs(a)>1.52||x< -unit||x>W+unit)return
  c.save();c.translate(x,y);c.rotate(a);fn(x,y,a);c.restore()
 }
 // Each snowbank follows the same circular horizon, with a different parallax rate.
 function bank(depth,shade,low,phase){
  const front=depth*unit
  const path=new Path2D(),lights=[]
  const shift=position*(1+depth)*2.2
  for(let i=-160;i<=160;i++){
   const a=(i+(phase===1?mod(-shift*100/7,4):0))*.01
   const drift=phase?unit*(.039*sin(phase+shift+7*a)+.014*cos(shift+13*a)+.004*sin(23*a+phase)):0
   const r=R-front+drift
   const x=cx+r*sin(a),y=cy-r*cos(a)
   path.lineTo(x,y)
   if(phase===1&&x>-30&&x<W+30&&y<H*.8&&i%4===0)lights.push([x,y])
  }
  path.lineTo(W,H+R);path.lineTo(-R,H+R);path.closePath()
  const gradient=c.createRadialGradient(cx,cy,max(0,R-front-unit*.24),cx,cy,R-front+unit*.04)
  gradient.addColorStop(0,low);gradient.addColorStop(.83,shade);gradient.addColorStop(1,'#fff6e3')
  c.shadowColor=phase?'#884c3670':'#38578a';c.shadowBlur=12*D;c.shadowOffsetY=-3*D
  c.fillStyle=gradient;c.fill(path);c.shadowColor='transparent'
  c.lineWidth=1.3;c.strokeStyle='#fff5df';c.stroke(path)
  for(const [x,y] of lights){
   glow(x,y-3,unit*.042,.54+.17*sin(t*1.5+x*.046),'255,154,30')
   c.fillStyle='#fffbdc';c.beginPath();c.arc(x,y-3,unit*.004,0,2*PI);c.fill()
  }
 }
 // Distant tree line.
 for(let i=-32;i<=32;i++){
  const d=i*.108-mod(position*.59,.108)
  if(abs(d)>W/U*.7+.8)continue
  onArc(d,-.024*unit,()=>{
   const h=unit*(.155+.055*sin(43*d+position*25.37))
   c.globalAlpha=.52;c.drawImage(art.pine,-h*.35,-h,h*.7,h)
  })
 }
 hits=[]
 const span=W/U*.62+1.1
 for(let cycle=Math.floor((position-span)/length)-1;cycle<=Math.ceil((position+span)/length);cycle++){
  for(let i=0;i<count;i++){
   const at=start[i]+cycle*length,d=at-position
   if(abs(d)>span)continue
   if(!art[i]){
    for(let k=-4;k<=4;k++)onArc(d+k*.051,.02*unit,()=>{
     glow(0,0,unit*.06,.45+.32*sin(t*3+k))
     star(0,0,unit*.009)
    })
    continue
   }
   const w=width[i]*unit,h=w*art[i].height/art[i].width
   onArc(d+width[i]/2+.066,-unit*.02,()=>{
    const th=unit*(.24+.06*sin(i*7))
    c.drawImage(art.pine,-th*.35,-th,th*.7,th)
   })
   const sink=ids[i]==='8'?unit*.038:w*w/(8*R)+unit*.011
   onArc(d,-sink,(x,y,a)=>{
    const top=-h*base[i]
    if(working&&i===focus&&!reduced.matches){
     const age=(performance.now()-revealAt)/1000
     c.globalAlpha=clamp(age*1.8,0,1)
     c.translate(0,h*.38*exp(-age*5))
     c.filter='brightness('+clamp(.42+age*.58,0,1)+')'
    }
    if(ids[i]!=='8')c.drawImage(art[i],-w/2,top,w,h)
    hits.push({at,i,x,y,a,w,h:-top})
    c.globalCompositeOperation='lighter'
    glow(i===0?w*.196:0,top*.48,h*.24,.17+.06*sin(t*2+i))
    if(working&&i===focus){
     c.filter='none'
     for(let k=0;k<5;k++)glow(w*(k-2)*.17,top*.45,h*.18,.28*clamp((performance.now()-revealAt)/350-k,0,1))
    }
    if(!i)for(let j=0;j<31;j++)glow(w*(j/32-.466),top*.845,w*.026,.22+.18*sin(t*2+j))
   })
   onArc(d-width[i]/2-.035,-.009*unit,()=>{
    const h=unit*.164
    c.drawImage(art.lamp,-h*.135,-h,h*.27,h)
    glow(0,-h*.8,h*.45,.47+.07*sin(t*3+i))
   })
  }
 }
 bank(0,'#f9e8d6','#a0a9c4',0)
 // Let the dock project over the snow so the boat stays visible.
 for(const {i,x,y,a,w,h} of hits){
  if(ids[i]!=='8')continue
  c.save();c.translate(x,y);c.rotate(a)
  c.shadowColor='#30233e60';c.shadowBlur=8*D;c.shadowOffsetY=4*D
  c.drawImage(art[i],-w/2,-h,w,h/base[i]);c.restore()
 }
 for(const {at,w} of hits){
  onArc(at-position,0,()=>{
   c.save();c.scale(1,.23);glow(0,0,.55*w,.45);c.restore()
  })
 }
 bank(.142,'#e5d9dc','#828cad',1)
 bank(.237,'#ddd8df','#9199b5',4)
 bank(.324,'#ffdfb6','#dca479',2)
 bank(.382,'#fff0df','#cec8d5',5)
 // The nearest paper layer extends beyond the sphere, behind the controls.
 const haze=c.createLinearGradient(0,H*.69,0,H)
 haze.addColorStop(0,'#ffefdc00');haze.addColorStop(.57,'#f2e4d9ef');haze.addColorStop(1,'#fff0de')
 c.fillStyle=haze;c.fillRect(0,H*.69,W,H*.31)
 c.globalCompositeOperation='overlay';c.globalAlpha=.24;c.fillStyle=grain;c.fillRect(0,0,W,H)
 c.globalCompositeOperation='source-over';c.globalAlpha=1
 const bird=U*.186
 c.save();c.translate(building?W*(.5+.31*sin(t*.8)):W*.226+U*.058*sin(t*.38+position),H*.29+U*.022*sin(t*1.6))
 c.rotate(.15+.095*sin(t*.94));c.drawImage(art.crane,-bird/2,-bird*.36,bird,bird*.72);c.restore()
 for(const [x,y,r,q] of particles.slice(0,building?310:W>850?240:120)){
  const yy=mod(y*H+t*(building?65+75*r:10+25*r),H)
  c.fillStyle='rgba(255,255,250,'+(.21+r*.53)+')'
  c.beginPath();c.arc(mod(x*W+15*sin(q+t*.44)-position*(10+30*r),W),yy,(building?1.1:.46)+1.66*r**4,0,2*PI);c.fill()
 }
}
let visiting=false,last=0,wheelTimer,toastTimer
function visit(i,at){
 if(!visiting)returnAt=nearest(position).at
 focus=i;target=at;visiting=true;velocity=0;updateLabel(i)
 $('hint').textContent='Tap to return to the village'
 $('place').setAttribute('aria-label','Return to the village')
 $('share').hidden=false
 $('add').textContent=ids[i]===link.searchParams.get('beside')?'Build next door':'Add my home'
}
function leave(){
 visiting=false;target=returnAt;velocity=0
 $('hint').textContent='Swipe to explore · Tap a home to visit'
 $('place').setAttribute('aria-label','Visit '+names[selected])
 $('share').hidden=true
 $('add').textContent='Add my home'
}
function step(dir){
 const {index,at}=nearest(target??position)
 const i=mod(index+dir,count)
 const next=at+dir*(width[index]/2+width[i]/2+.13)
 velocity=0
 if(visiting)visit(i,next)
 else target=next
}
function toggle(){
 if(visiting)return leave()
 const {index,at}=nearest(position)
 visit(index,at)
}
$('prev').onclick=()=>step(-1)
$('next').onclick=()=>step(1)
$('place').onclick=toggle
function hit(x,y){
 return hits.find(o=>{
  const dx=x-o.x,dy=y-o.y
  const left=dx*cos(o.a)+dy*sin(o.a),height=dx*sin(o.a)-dy*cos(o.a)
  return abs(left)<o.w/2+4&&height>=-3&&height<=o.h
 })
}
canvas.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return
 clearTimeout(wheelTimer);canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,origin:position,time:e.timeStamp,moved:false,id:e.pointerId}
 velocity=0;target=null
}
canvas.onpointermove=e=>{
 if(!drag){canvas.style.cursor=visiting||hit(e.clientX,e.clientY)?'pointer':'grab';return}
 if(e.pointerId!==drag.id)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.moved&&Math.hypot(dx,dy)<6)return
 if(!drag.moved)drag.horizontal=abs(dx)>abs(dy)
 drag.moved=true
 const p=drag.origin-(drag.horizontal?dx:dy)*1.12/U
 const dt=max(.008,(e.timeStamp-drag.time)/1000)
 velocity=.58*velocity+.42*(p-position)/dt
 drag.time=e.timeStamp
 position=p
}
function release(e){
 if(!drag||drag.id!==e.pointerId)return
 const d=drag;drag=null
 if(!d.moved&&e.type==='pointerup'){
  if(visiting)return leave()
  const home=hit(e.clientX,e.clientY)
  if(home)return visit(home.i,home.at)
 }
 const distance=position-d.origin
 const carry=reduced.matches||e.timeStamp-d.time>95?0:clamp(velocity*.125,-.77,.77)*min(1,(abs(distance)/.6)**2)
 let stop=nearest(position+carry)
 if(abs(distance)>.083&&stop.at===nearest(d.origin).at){
  const dir=Math.sign(distance),i=stop.index
  stop=nearest(stop.at+dir*((width[i]+width[mod(i+dir,count)])/2+.13))
 }
 target=stop.at
 if(visiting)visit(stop.index,target)
}
canvas.onpointerup=canvas.onpointercancel=release
canvas.onwheel=e=>{
 e.preventDefault()
 if(drag)return
 const d=abs(e.deltaX)>abs(e.deltaY)?e.deltaX:e.deltaY
 position+=clamp(d*(e.deltaMode?18:1)/U*.66,-.32,.32)
 target=null;clearTimeout(wheelTimer)
 wheelTimer=setTimeout(()=>{
  const {index,at}=nearest(position)
  if(visiting)visit(index,at)
  else target=at
 },100)
}
window.addEventListener('keydown',e=>{
 if(working||$('sheet').open)return
 if(e.key==='Escape'&&visiting)leave()
 if(e.key==='ArrowRight'||e.key==='ArrowDown')step(1)
 if(e.key==='ArrowLeft'||e.key==='ArrowUp')step(-1)
})
$('share').onclick=async()=>{
 const url=new URL(location.href);url.search='?home='+ids[focus]
 try{
  if(navigator.share)await navigator.share({title:names[focus],url:url.href})
  else{
   await navigator.clipboard.writeText(url.href)
   $('share').textContent='Link copied'
   clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('share').textContent='Share this home',1800)
  }
 }catch(err){if(err.name!=='AbortError')window.prompt('Copy this home link',url.href)}
}
const music=document.querySelector('audio')
music.volume=.43
$('music').onclick=async()=>{
 if(!music.paused)return music.pause()
 music.currentTime=Date.now()/1000%3742.433
 try{await music.play()}catch{$('music').querySelector('span').textContent='Retry radio'}
}
music.onplay=music.onpause=()=>{
 $('music').setAttribute('aria-pressed',String(!music.paused))
 $('music').setAttribute('aria-label',music.paused?'Play North Pole Radio':'Pause North Pole Radio')
 $('music').querySelector('span').textContent=music.paused?'North Pole Radio':'Pause radio'
}
let paintedZoom
function frame(ms){
 requestAnimationFrame(frame)
 if(ms-last<1000/45)return
 const dt=clamp((ms-last)/1000,0,.064);last=ms
 const ease=reduced.matches?1:1-exp(-dt*8)
 if(target!==null)position+=(target-position)*ease
 zoom+=(Number(visiting)-zoom)*ease
 magnification+=((visiting?(min(1.16,.945/width[focus]-1)):0)-magnification)*ease
 if(reduced.matches&&painted===position&&paintedZoom===magnification)return
 painted=position;paintedZoom=magnification
 if(!visiting)updateLabel(nearest(position).index)
 scene(reduced.matches?0:ms/1000)
}
async function init(){
 await Promise.all([...names.keys(),'pine','lamp','crane'].map(async id=>{
  const image=new Image();image.src='/village/'+id+'.webp'
  await image.decode();art[id]=image
 }))
 const requested=link.searchParams.get('home')
 try{
  const {homes}=await api('list',{id:requested})
  const loaded=await Promise.allSettled(homes.map(async row=>{
   const img=new Image();img.src='/api/village/'+row.id;await img.decode();return img
  }))
  homes.forEach((row,i)=>{
   if(loaded[i].value)insert(row.id,row.name,row.neighbor,loaded[i].value)
  })
 }catch{ $('hint').textContent='Community homes are temporarily unavailable.' }
 first=max(0,ids.indexOf(requested))
 focus=first;position=target=returnAt=start[first]
 resize()
 window.addEventListener('resize',resize)
 updateLabel(first)
 $('load').hidden=true;document.querySelector('footer').hidden=false
 if(ids.includes(requested))visit(first,target)
 else if(requested)$('hint').textContent='That home is unavailable. Explore the village instead.'
 requestAnimationFrame(frame)
}
init().catch(()=>{$('load').textContent='The village couldn’t load. Refresh to try again.'})

async function api(action,fields={}){
 const response=await fetch('/api/village/run',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...fields})})
 if(!response.headers.get('content-type')?.includes('application/json'))throw Error('The studio is offline. Please try again later.')
 const result=await response.json()
 if(result.error)throw Error(result.error)
 return result
}
function sizeOf(img){return img?clamp(.36*img.width/img.height,.25,.62):.54}
function insert(id,name,neighbor,img){
 const at=ids.includes(neighbor)?ids.indexOf(neighbor)+1:count
 ids.splice(at,0,id);names.splice(at,0,name);art.splice(at,0,img)
 width.splice(at,0,sizeOf(img));base.splice(at,0,.99)
 layout()
 return at
}
const sheet=$('sheet'),footer=document.querySelector('footer')
let generation=0,suggestionTimer,photos=[],photoIndex=0,previous,jobId,neighbor,savedUrl,timer
const pause=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function waitFor(action,fields,token,onStage){
 const response=await api(action,fields)
 if(generation!==token)return
 if(!response.pending && (response.image || response.photos))return response
 const {job}=response
 while(generation===token){
  await pause(1300)
  if(generation!==token)return
  const result=await api('status',{id:job})
  if(generation!==token)return
  if(result.stage)onStage?.(result.stage)
  if(!result.pending)return {...result,job}
 }
}
const originalIntro=$('memoryIntro').textContent
function memoryMode(on){
 $('memoryIntro').textContent=originalIntro
 $('references').replaceChildren()
 $('references').hidden=true
 $('memoryForm').hidden=!on
 for(const id of ['upload','privacy','remember'])$(id).hidden=on
}
$('remember').onclick=()=>{
 resetSearch()
 memoryMode(true)
 $('lookup').hidden=true
 $('question').innerHTML='Picture home<b>.</b>'
 sheet.scrollTop=0
}
$('memoryBack').onclick=()=>{
 if(!$('references').hidden)$('memory').value=''
 resetSearch()
}
function reviewDraft(draft){
 $('remember').click()
 $('question').innerHTML='Does this sound like home<b>?</b>'
 $('memoryIntro').textContent='We found property records, but no clear photo. Details may be outdated. Edit the description and add colors or features you remember.'
 $('memory').value=draft.description
 const refs=$('references')
 refs.hidden=false
 refs.append('Sources ')
 const hosts=new Set()
 for(const href of draft.sources){
  const host=new URL(href).hostname.replace(/^www\./,'')
  if(hosts.has(host))continue
  if(hosts.size)refs.append(' · ')
  hosts.add(host)
  const a=document.createElement('a')
  a.href=href;a.textContent=host;a.target='_blank';a.rel='noreferrer'
  refs.append(a)
 }
}
function resetSearch(){
 memoryMode(false)
 clearTimeout(suggestionTimer)
 $('address').readOnly=false
 generation++
 photos=[]
 $('upload').className='text';$('retryAddress').hidden=true
 $('lookup').hidden=false;$('confirm').hidden=true
 $('error').textContent='';$('question').innerHTML='Where’s home<b>?</b>'
 $('find').disabled=false;$('find').textContent='Find my home'
 $('photo').removeAttribute('src');$('suggestions').replaceChildren()
}
$('add').onclick=()=>{
 neighbor=ids[visiting?focus:selected]
 resetSearch();sheet.showModal()
}
$('close').onclick=()=>sheet.close()
sheet.onclose=()=>{if(!working){resetSearch();$('memory').value='';$('address').value=''}}
$('again').onclick=$('retryAddress').onclick=resetSearch
$('address').oninput=()=>{
 clearTimeout(suggestionTimer)
 const address=$('address').value.trim()
 $('suggestions').replaceChildren()
 if(address.length<8)return
 suggestionTimer=setTimeout(async()=>{
  try{
   const {rows}=await api('suggest',{address})
   if(!sheet.open||$('address').value.trim()!==address||$('find').disabled)return
   $('suggestions').replaceChildren(...rows.map(row=>{
    const el=document.createElement('button');el.type='button';el.textContent=row
    el.onclick=()=>{$('address').value=row;$('suggestions').replaceChildren()}
    return el
   }))
  }catch{/* Manual entry remains available. */}
 },550)
}
function showPhoto(i){
 $('remember').hidden=true
 $('upload').className='text';$('retryAddress').hidden=true
 photoIndex=mod(i,photos.length)
 const {photo,source,location:building}=photos[photoIndex]
 $('lookup').hidden=true;$('confirm').hidden=false
 $('question').innerHTML='Is this the one<b>?</b>'
 $('photo').src=photo;$('error').textContent=''
 $('older').hidden=$('newer').hidden=photos.length<2
 $('source').replaceChildren()
 if(source){
  const a=document.createElement('a')
  a.href=source;a.target='_blank';a.rel='noreferrer'
  a.textContent=new URL(source).hostname.replace(/^www\./,'')
  if(building)$('source').append(building,document.createElement('br'))
  $('source').append((photoIndex+1)+' of '+photos.length+' · ',a)
 }else $('source').textContent='Your photo'
 sheet.scrollTop=0
}
$('older').onclick=()=>showPhoto(photoIndex-1)
$('newer').onclick=()=>showPhoto(photoIndex+1)
let swipeX
$('photo').ontouchstart=e=>swipeX=e.touches[0].clientX
$('photo').ontouchend=e=>{
 const delta=swipeX-e.changedTouches[0].clientX
 if(abs(delta)>35)showPhoto(photoIndex+Math.sign(delta))
}
$('lookup').onsubmit=async e=>{
 e.preventDefault()
 const token=++generation
 clearTimeout(suggestionTimer)
 $('address').readOnly=true
 $('address').blur();$('suggestions').replaceChildren()
 $('find').disabled=true;$('find').textContent='Finding your home…'
 const progress=setTimeout(()=>{
  if(generation===token)$('find').textContent='Checking listing photos…'
 },9000)
 $('error').textContent=''
 try{
  const result=await waitFor('find',{address:$('address').value.trim()},token,stage=>{
   if(stage==='research'){
    clearTimeout(progress)
    $('find').textContent='Looking up home details…'
   }
  })
  if(!result)return
  if(result.draft)return reviewDraft(result.draft)
  if(!result.photos.length){
   if(!result.listing)throw Error('We couldn’t verify a photo for this address. Check the city and ZIP or upload an exterior photo.')
   const source=document.createElement('a')
   source.href=result.listing;source.rel='noreferrer';source.target='_blank'
   source.textContent='View property on '+new URL(result.listing).hostname.replace(/^www\./,'')
   $('lookup').hidden=true
   $('question').innerHTML='One more thing<b>.</b>'
   $('error').replaceChildren('We found the address. You can use a photo or describe the home as you remember it.',source)
   $('upload').className='primary'
   $('retryAddress').hidden=false
   return
  }
  photos=result.photos;showPhoto(0)
 }catch(err){if(generation===token)$('error').textContent=err.message}
 finally{clearTimeout(progress);if(generation===token){$('address').readOnly=false;$('find').disabled=false;$('find').textContent='Find my home'}}
}
$('upload').onclick=()=>$('file').click()
$('file').onchange=async()=>{
 const file=$('file').files[0];$('file').value=''
 if(!file)return
 $('address').readOnly=false
 const token=++generation
 try{
  const img=await createImageBitmap(file)
  if(token!==generation){img.close();return}
  const out=document.createElement('canvas'),ratio=min(1,1440/max(img.width,img.height))
  out.width=img.width*ratio;out.height=img.height*ratio
  out.getContext('2d').drawImage(img,0,0,out.width,out.height);img.close()
  photos=[{photo:out.toDataURL('image/jpeg',.88)}];showPhoto(0)
 }catch{resetSearch();$('error').textContent='Try a JPEG, PNG or WebP photo.'}
}
function exitStudio(){
 generation++;clearInterval(timer)
 if(ids[focus]==='draft'){
  for(const list of [ids,names,art,width,base])list.splice(focus,1)
  layout()
  focus=ids.indexOf(previous)
 }
 document.body.classList.remove('busy')
 working=building=false;painted=null;selected=-1
 position=target=returnAt=start[focus]
 footer.hidden=false;$('finish').hidden=true
 updateLabel(focus);leave()
}
$('cancel').onclick=exitStudio
$('make').onclick=()=>build()
$('memoryForm').onsubmit=e=>{
 e.preventDefault()
 const memory=$('memory').value.trim()
 if(memory.length<8){$('error').textContent='Add a few details about the outside of the house.';return}
 build(memory)
}
async function build(memory=''){
 const token=++generation
 const photo=memory?null:photos[photoIndex].photo
 working=building=true;window.ianActivity?.('home_start');clearTimeout(wheelTimer);drag=null
 sheet.close();$('address').value='';$('photo').removeAttribute('src');photos=[]
 footer.hidden=true;document.body.classList.add('busy')
 $('finish').hidden=false;$('choices').hidden=$('saved').hidden=true
 $('cancel').textContent='Cancel';$('nickname').value=''
 previous=neighbor
 focus=insert('draft','Your home',neighbor,null)
 position=start[ids.indexOf(previous)];target=start[focus];visiting=true;painted=null
 const messages=['Checking the blueprints…','Cutting tiny windows…','Untangling the lights…','Dusting the roof with snow…','Adding a little magic…']
 let n=0
 $('status').textContent=messages[0]
 timer=setInterval(()=>$('status').textContent=messages[++n%messages.length],6500)
 try{
  const result=memory?await waitFor('memory',{memory},token):await waitFor('generate',{photo},token)
  if(!result)return
  const img=new Image();img.src=result.image;await img.decode()
  if(token!==generation)return
  jobId=result.job;window.ianActivity?.('home_created');$('memory').value=''
  clearInterval(timer);building=false
  art[focus]=img;width[focus]=sizeOf(img);layout();target=start[focus];painted=null
  revealAt=performance.now()
  $('status').textContent='Welcome home.'
  await pause(reduced.matches?0:1100)
  if(token===generation){$('choices').hidden=false;$('cancel').textContent='Discard'}
 }catch(err){
  if(token!==generation)return
  exitStudio();resetSearch();sheet.showModal();window.ianActivity?.('home_failed');if(memory)$('remember').click();$('error').textContent=err.message
 }
}
async function save(listed){
 $('join').disabled=$('private').disabled=$('cancel').disabled=true
 $('status').textContent='Saving your home…'
 try{
  const result=await api('save',{job:jobId,image:art[focus].src,listed,name:$('nickname').value.trim(),neighbor})
  ids[focus]=result.id;window.ianActivity?.('home_saved');names[focus]=result.name
  const url=new URL(location.href)
  url.search='?home='+result.id
  if(listed)url.searchParams.set('beside',result.id)
  savedUrl=url.href
  history.replaceState(null,'',url)
  $('choices').hidden=true;$('saved').hidden=false
  $('status').textContent=result.name
  $('invite').textContent=listed?'Invite a neighbor':'Share private link'
  $('note').textContent=listed?'Your invitation opens here so a friend can build next door.':'Unlisted. Anyone with the link can see your miniature.'
  $('cancel').textContent='Back to the village'
 }catch(err){$('status').textContent=err.message}
 finally{$('join').disabled=$('private').disabled=$('cancel').disabled=false}
}
$('join').onclick=()=>save(true)
$('private').onclick=()=>save(false)
$('invite').onclick=async()=>{
 const text=savedUrl.includes('beside=')?'Won’t you be my neighbor? Come build your Christmas home next to mine.':'Visit my little Christmas home.'
 try{
  if(navigator.share)await navigator.share({title:'The Little Village',text,url:savedUrl})
  else{await navigator.clipboard.writeText(savedUrl);$('invite').textContent='Link copied'}
 }catch(err){if(err.name!=='AbortError')window.prompt('Copy this link',savedUrl)}
}
