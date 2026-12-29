(() => {
 const root=document.querySelector('#assessmentPage')
 const panel=root.querySelector('#snapPanel')
 const model=snapshotModel()
 const {questions,platforms}=model
 let started=false,completed=false,requested=false
 let step=0,answers={dreamTask:''},selected=0,mail='',extra='',sending=false,attempt=0
 const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const icons={
  coaching:'M3 4h18v12H9l-6 5z M7 8h10M7 12h6',
  community:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
  service:'M3 10l9-7 9 7M5 9v12h14V9M10 21v-7h4v7',
  agency:'M4 7h16a1 1 0 0 1 1 1v12H3V8a1 1 0 0 1 1-1M8 7V4h8v3M3 11q9 4 18 0M12 12v3',
  ecom:'M4 7h16l1 14H3L4 7M8 10V6a4 4 0 0 1 8 0v4',
  pro:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h4',
  other:'M5 12h.05M12 12h.05M19 12h.05'
 }
 const icon=k=>'<svg aria-hidden="true" width="23" height="23" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(k==='other'?3.5:1.65)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'
 function focusPanel(){
  const title=panel.querySelector('h2')
  title.focus({preventScroll:true})
  const rect=panel.getBoundingClientRect()
  if(rect.top<0||rect.bottom>innerHeight||innerWidth<=860)window.scrollTo({top:Math.max(0,scrollY+rect.top-16),behavior:'instant'})
 }
 function ready(q){
  const a=answers[q.key]
  if(q.key==='timeLeak'&&a?.includes('other'))return !!answers.otherTask?.trim()
  return !q.items||!!(a?.length&&(q.key!=='community'||a!=='yes'||answers.communityPlatform))
 }
 function refresh(q){
  const next=panel.querySelector('[type=submit]')
  next.disabled=!ready(q)
  const group=panel.querySelector('#snapPlatform')
  if(group)group.hidden=answers.community!=='yes'
  const field=panel.querySelector('#snapOther')
  if(field){
   field.hidden=!answers.timeLeak?.includes('other')
   field.querySelector('textarea').disabled=field.hidden
  }
  const full=q.max===2&&answers[q.key]?.length===2
  for(const el of panel.querySelectorAll('input[name="option"]'))el.disabled=!!full&&!el.checked
  const note=panel.querySelector('#snapNote')
  if(note)note.textContent=full?'Two selected. Clear one to choose another.':q.hint
 }
 function draw(focus=true){
  root.classList.toggle('has-plan',step===questions.length)
  if(step===questions.length){showPlan();if(focus)focusPanel();return}
  const q=questions[step],a=answers[q.key],multi=!!q.max
  const options=Object.entries(q.items||{}).map(([key,title])=>
   `<label class="snap-option">${step===0?icon(key):''}<span>${title}</span><input type="${multi?'checkbox':'radio'}" name="option" value="${key}" ${(multi?a?.includes(key):a===key)?'checked':''}></label>`).join('')
  const other=q.key==='timeLeak'?`<div id="snapOther" hidden>
   <label for="snapOtherTask">What else takes up your time?</label>
   <textarea id="snapOtherTask" name="otherTask" rows="2" maxlength="160" required aria-describedby="snapOtherHint" placeholder="For example, matching receipts to job expenses">${esc(answers.otherTask||'')}</textarea>
   <small id="snapOtherHint">Leave out names and private details.</small></div>`:''
  const platform=q.key==='community'?`<label id="snapPlatform" hidden>Where do you host it?
   <select name="platform"><option value="">Choose a platform</option>${Object.entries(platforms).map(([k,v])=>'<option value="'+k+'" '+(answers.communityPlatform===k?'selected':'')+'>'+v+'</option>').join('')}</select></label>`:''
  panel.innerHTML=`<div class="snap-meter"><strong>Question ${step+1} of ${questions.length}</strong><span>${step===0?'About 2 minutes':step===7?'Last question':'Free AI Snapshot'}</span></div>
   <div class="snap-bars" aria-hidden="true">${questions.map((_,i)=>'<i class="'+(i<=step?'done':'')+'"></i>').join('')}</div>
   <h2 id="snapTitle" tabindex="-1">${q.title}</h2>
   <p class="snap-note" id="snapNote" aria-live="polite">${q.hint}</p>
   <form id="snapQuiz" autocomplete="off">
   ${q.items?`<div class="snap-options" role="group" aria-labelledby="snapTitle" aria-describedby="snapNote">${options}</div>${other}${platform}`:
    `<textarea name="task" aria-labelledby="snapTitle" aria-describedby="snapNote" maxlength="200" rows="4" placeholder="I’d like to draft a follow-up after I send an estimate.">${esc(a)}</textarea>`}
   <div class="snap-actions">${step?'<button class="snap-link" type="button" data-go="back">Back</button>':'<span>See results without an email.</span>'}
    <button type="submit" class="btn" disabled>${q.items?'Continue':'See my snapshot'}</button></div></form>`
  const form=panel.querySelector('form')
  refresh(q)
  form.onchange=e=>{
   if(!started&&e.target.name==='option'){started=true;window.ianTrack?.('ai_assessment_started')}
   const {name,value,checked}=e.target
   if(name==='platform')answers.communityPlatform=value
   if(name==='option'){
    if(multi){
     let values=(answers[q.key]||[]).filter(x=>x!==value&&x!=='none')
     if(checked)values=value==='none'?['none']:[...values,value]
     answers[q.key]=values
     if(q.key==='timeLeak'&&!values.includes('other'))delete answers.otherTask
     if(q.key==='timeLeak'&&value==='other'&&checked)answers.otherTask=form.elements.otherTask.value
     for(const el of form.querySelectorAll('input[name=option]'))el.checked=values.includes(el.value)
    }else{
     answers[q.key]=value
     if(q.key==='community'&&value!=='yes')delete answers.communityPlatform
    }
   }
   refresh(q)
   if(q.key==='timeLeak'&&name==='option'&&value==='other'&&checked)form.elements.otherTask.focus()
  }
  if(q.key==='timeLeak')form.elements.otherTask.oninput=e=>{
   answers.otherTask=e.target.value
   form.querySelector('[type=submit]').disabled=!ready(q)
  }
  if(!q.items)form.elements.task.oninput=e=>answers.dreamTask=e.target.value
  form.onsubmit=e=>{
   e.preventDefault()
   if(!ready(q))return
   if(q.key==='timeLeak'&&answers.otherTask)answers.otherTask=answers.otherTask.trim()
   if(!q.items)answers.dreamTask=form.elements.task.value.trim()
   step++;draw()
   if(step===questions.length&&!completed){completed=true;window.ianTrack?.('ai_assessment_completed')}
  }
  if(focus)focusPanel()
 }
 function lessonUrl(t){return location.origin+'/#learn/'+t.lesson}
 function lesson(t){
  if(t.lesson==='task')return '<a class="snap-link" href="#learn/task">'+t.label+'</a>'
  return '<a class="snap-link" href="/#learn/'+t.lesson+'" target="_blank" rel="noopener noreferrer">'+t.label+'</a>'
 }
 function showPlan(){
  const r=model.result(answers),{tasks,readout,app,team,custom}=r
  const choices=tasks.concat(custom?[{title:'Your own task',prompt:custom,check:'Check each assumption against what you actually do. Replace anything that doesn’t fit before you use the draft.'}]:[])
  const task=choices[selected]
  panel.innerHTML=`<span class="tape">Your AI Snapshot</span>
   <h2 tabindex="-1">Here’s where <em>I’d start.</em></h2>
   <p class="snap-summary"><span class="snap-stage">Your stage · ${readout.stage.name}</span><br>${readout.stage.blurb} ${readout.quickWin}</p>
   ${choices.length>1?`<div class="snap-picks" role="group" aria-label="Choose a practice task">${choices.map((item,i)=>`<button type="button" aria-pressed="${selected===i}" data-pick-task="${i}">${item.title}</button>`).join('')}</div>`:''}
   <article class="snap-work">
    <h3>${task.title}</h3>
    <p>Paste this into ${app}.${selected<tasks.length&&!task.asksForExample?' I’ve included fictional notes so you can try it right away.':''}</p>
    <div class="snap-prompt">${esc(task.prompt)}</div>
    <div class="snap-controls"><button class="btn" data-go="copy">Copy prompt</button><button class="snap-link" data-go="save">Save full plan</button><span role="status" id="copyNote"></span></div>
    <div class="snap-check"><h3>Before you use it</h3><p>${task.check} ${team}</p></div>
    ${readout.launchbox.fit?`<p>${readout.launchbox.note}</p>`:''}
    ${lesson(task.lesson?task:tasks[0])}
   </article>
   <details class="snap-mail" ${mail||sending?'open':''}><summary>Email me my snapshot</summary>
    <p>Requesting a copy shares your name, email and answers with Ian’s assessment service. Leave out private details. <a class="snap-link" href="/privacy" target="_blank" rel="noopener noreferrer">Privacy policy</a></p>
    <form id="snapEmail" ${mail?'hidden':''}>
     <label>First name<input name="firstName" autocomplete="given-name" required maxlength="60"></label>
     <label>Email address<input type="email" name="email" autocomplete="email" required maxlength="254"></label>
     <input class="form-trap" name="website" aria-hidden="true" tabindex="-1" autocomplete="off">
     <button class="btn" type="submit" ${sending?'disabled':''}>Request my snapshot</button>
    </form>
    <p id="snapStatus" role="status">${esc(mail||(sending?'Requesting your snapshot…':''))}</p><p class="snap-extra">${esc(extra)}</p>
   </details>
   <div class="snap-next"><h3>Want to try it together?</h3>
    <a class="snap-link" href="#community">Join Launch &amp; Learn for free</a>
    ${answers.teamSize!=='solo'?'<a class="snap-link" href="#formats">Compare team workshops</a>':''}
    <a class="snap-link" href="https://www.disruptiv.solutions/book" target="_blank" rel="noopener noreferrer">Book a one-on-one Game Plan</a>
    ${readout.launchbox.fit?'<a class="snap-link" href="https://launchbox.space/" target="_blank" rel="noopener noreferrer">Explore LaunchBox for your group</a>':''}
   </div>
   <div class="snap-actions"><button class="snap-link" data-go="edit">Review answers</button><button class="snap-link" data-go="reset">Start over</button></div>`
  panel.querySelector('#snapEmail').onsubmit=send
  panel.querySelector('[data-go=copy]').onclick=async()=>{
   const note=panel.querySelector('#copyNote')
   try{await navigator.clipboard.writeText(task.prompt);window.ianTrack?.('prompt_copy',{resource_type:'prompt'});note.textContent='Copied.'}
   catch{const range=document.createRange();range.selectNodeContents(panel.querySelector('.snap-prompt'));const s=getSelection();s.removeAllRanges();s.addRange(range);note.textContent='Prompt selected. Choose Copy.'}
  }
  panel.querySelector('[data-go=save]').onclick=()=>{
   const text=['My AI Snapshot · Ian McDonald AI',readout.stage.name,readout.stage.blurb,readout.quickWin,
    ...choices.flatMap(t=>['',t.title,'Try this in '+app,t.prompt,'Check: '+t.check,t.lesson?lessonUrl(t):'']),
    team,readout.launchbox.note,extra,'','https://www.ianmcdonald.ai/assessment'].join('\n')
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'text/plain'}));a.download='My-AI-Snapshot.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)
   window.ianTrack?.('resource_download',{resource_type:'plan'})
   panel.querySelector('#copyNote').textContent='Plan prepared for download.'
  }
 }
 async function send(e){
  e.preventDefault()
  if(sending||mail)return
  const f=e.currentTarget,fields=new FormData(f),id=++attempt
  const body={answers,consent:true,name:fields.get('firstName').trim(),email:fields.get('email').trim(),website:fields.get('website')}
  if(!body.name){panel.querySelector('#snapStatus').textContent='Enter your first name.';return}
  sending=true;f.querySelector('button').disabled=true
  panel.querySelector('#snapStatus').textContent='Requesting your snapshot…'
  let error='I couldn’t confirm your request. You can still save the full plan above.'
  try{
   const res=await fetch('/api/assessment',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(37000)})
   const data=await res.json()
   if(id!==attempt)return
   if(res.ok&&data.success){if(!requested){requested=true;window.ianTrack?.('ai_snapshot_request',{form_location:'assessment'})}mail='Request received. Check your inbox for your snapshot.';extra=data.personal||''}
   else if(data.error&&res.status<500)error=data.error
  }catch{}finally{
   if(id===attempt){
    sending=false
    const form=panel.querySelector('#snapEmail')
    form.hidden=!!mail;form.querySelector('button').disabled=false
    panel.querySelector('#snapStatus').textContent=mail||error
    panel.querySelector('.snap-extra').textContent=extra
   }
  }
 }
 panel.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.pickTask!==undefined){
   const form=panel.querySelector('#snapEmail'),details=form.parentElement
   selected=Number(b.dataset.pickTask);showPlan()
   panel.querySelector('.snap-mail').replaceWith(details)
   panel.querySelector('[aria-pressed=true]').focus({preventScroll:true})
   return
  }
  switch(b.dataset.go){
   case 'back':step--;break
   case 'edit':case 'reset':
    attempt++;sending=false;mail=extra='';selected=0
    if(b.dataset.go==='reset'){answers={dreamTask:''};started=completed=requested=false}
    step=0;break
   default:return
  }
  draw()
 })
 draw(false)
})()
