const workshopLibrary=[
 {
  key:'task',host:'SCORE South Wisconsin',name:'Stop repeating yourself',title:'Teach AI a task you do every week.',
  summary:'Start with a follow-up you write over and over. Use TASK to turn a draft you like into instructions you can use again.',
  exercise:'Write a two-sentence text to Mia. She wants a quote for a cedar fence. Ask how long the fence is. Don’t promise a price or a date. Keep it friendly.\n\nThen turn the writing rules into reusable instructions. Leave out the name and the details of this particular job. Do not send anything.',
  check:'Try the instructions in a new chat with Luis, who needs a concrete patio quote. Does the draft ask for the patio dimensions and leave Mia’s fence out?',
  link:'#learn/task',label:'Open the TASK lesson'
 },
 {
  key:'leads',host:'Harris County Precinct One',name:'Find your next customers',title:'Who’s worth a call?',
  summary:'We used a real estate business to practice finding potential customers, checking the fit and writing a first message. Try sorting two fictional opportunities first.',
  exercise:'I run a real estate business and teach free workshops for first-time buyers. Compare these fictional opportunities.\n\n• Oak Street Library lists a first-time buyer series and invites guest speakers.\n• Lake Center lists a private networking event for commercial brokers.\n\nMake a table with the opportunity, evidence of fit, missing information and one next action. Stick to the facts here. Don’t invent a contact or send a message.',
  check:'The library has evidence of a fit. The date and contact person are still unknown. With real leads, open the original source and confirm the details before reaching out.',
  link:'#learn/find-leads',label:'Open the lead research lesson'
 },
 {
  key:'suppliers',host:'Houston Minority Supplier Development Council',name:'Supplier readiness',title:'Turn your notes into a capability statement.',
  summary:'In the MBE Leadership Academy, suppliers started with their own notes and built drafts for their capstone projects. Try one part of the process with this fictional business.',
  exercise:'Draft a short capability statement for this fictional supplier using only the notes below. Group the information under services, experience and service area. List missing facts as questions.\n\nCedar Street Print produces signs and event banners in Houston. The team completed signs for three local conferences last year. No certifications, contract values or client names are provided.',
  check:'Trace every claim back to the notes. If the draft adds a certification, a dollar amount or a client name, remove it. Use the full workshop kit to work on your target list and readiness score.',
  link:'#learn/supplier-readiness-builder',label:'Open the supplier workshop kit'
 },
 {
  key:'meetings',host:'Smart Brand System',name:'Meeting follow-through',title:'Turn a good call into a clear next step.',
  summary:'In two guest sessions with Maria Elena Duron, we used Gemini to research opportunities and follow up after meetings. Try this with fictional call notes.',
  exercise:'Use these notes to write a short recap, a table of agreed actions with owners and deadlines, and a follow-up email for review. Separate open questions from decisions. Don’t send an email or book anything.\n\nTaylor asked for a workshop outline. I agreed to send it by Friday. Taylor will check the room size. We discussed a call next Tuesday, but nobody confirmed a time.',
  check:'The outline is due Friday. Taylor hasn’t promised a deadline for the room size. The email should ask about Tuesday without treating the call as booked.',
  link:'#learn/meeting-follow-through',label:'Open the meeting follow-up lesson'
 }
]
;(()=>{
 const video=document.getElementById('realMovie')
 const clips=document.querySelectorAll('.real-cuts button')
 let requestedStep=0
 let localMovie
 for(const b of clips)b.onclick=async()=>{
  const step=++requestedStep
  const start=Number(b.dataset.start)
  try{
   if(start&&(!video.seekable.length||video.seekable.end(0)<start)){
    // Some hosts serve the whole clip without byte ranges. Seek in a local copy.
    localMovie??=fetch(video.src).then(r=>{if(!r.ok)throw Error('Video unavailable');return r.blob()}).then(blob=>URL.createObjectURL(blob))
    const src=await localMovie
    if(step!==requestedStep||window.ianPageKey()!=='real-ai-app')return
    if(video.src!==src)video.src=src
   }
   video.currentTime=start
   await video.play()
  }catch{if(step===requestedStep)video.focus()}
 }
 function updateClips(){
  const active=[...clips].filter(b=>Number(b.dataset.start)<=video.currentTime).pop()
  for(const b of clips)b.setAttribute('aria-pressed',String(b===active&&!video.ended))
 }
 for(const evt of ['timeupdate','seeked','ended'])video.addEventListener(evt,updateClips)
 const menu=document.querySelector('.rs-menu'),sheet=document.getElementById('resourceSheet')
 menu.innerHTML=workshopLibrary.map(w=>`<a href="#resource-${w.key}"><strong>${w.name}</strong><span>${w.host}</span></a>`).join('')
 function routeResource(){
  const key=window.ianPageKey()
  if(key!=='real-ai-app')video.pause()
  if(key!=='workshop-resources'&&!key.startsWith('resource-'))return
  const entry=workshopLibrary.find(w=>'resource-'+w.key===key)||workshopLibrary[0]
  for(const link of menu.children){
   if(link.hash==='#resource-'+entry.key)link.setAttribute('aria-current','page')
   else link.removeAttribute('aria-current')
  }
  sheet.innerHTML=`<span class="rs-credit">${entry.host}</span>
   <h2 id="resourceName" tabindex="-1">${entry.title}</h2>
   <p>${entry.summary}</p>
   <div class="rs-practice"><h3>Try this prompt</h3><p>${entry.exercise}</p>
    <div><button class="tk-copy" type="button">Copy prompt</button><button class="lh-link" type="button">Save exercise</button><span role="status"></span></div>
   </div>
   <h3>Check the result</h3><p>${entry.check}</p>
   <a class="btn" href="${entry.link}">${entry.label}</a>`
  const status=sheet.querySelector('[role=status]')
  sheet.querySelector('.tk-copy').onclick=async()=>{
   try{await navigator.clipboard.writeText(entry.exercise);window.ianTrack?.('prompt_copy',{resource_type:'exercise'});status.textContent='Copied.'}
   catch{const range=document.createRange();range.selectNodeContents(sheet.querySelector('.rs-practice p'));const sel=getSelection();sel.removeAllRanges();sel.addRange(range);status.textContent='Text selected. Choose Copy.'}
  }
  sheet.querySelector('button.lh-link').onclick=()=>{
   const text=[entry.name,entry.host+' · Ian McDonald AI',entry.summary,'Practice prompt',entry.exercise,'Check the result',entry.check,entry.link.startsWith('#')?location.origin+'/'+entry.link:entry.link].join('\n\n')
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob([text],{type:'text/plain;charset=utf-8'}));a.download='Ian-McDonald-'+entry.key+'.txt';a.click()
   setTimeout(()=>URL.revokeObjectURL(a.href),15000)
   window.ianTrack?.('resource_download',{resource_type:'exercise'})
   status.textContent='Check your downloads.'
  }
  if(key.startsWith('resource-')){
   sheet.querySelector('h2').focus({preventScroll:true})
   if(innerWidth<=860)sheet.scrollIntoView({block:'start'})
  }
 }
 window.addEventListener('hashchange',routeResource)
 routeResource()
})()
