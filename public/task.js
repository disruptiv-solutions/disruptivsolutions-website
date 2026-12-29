function taskLesson(example,custom,own={}){
 const job=custom?.trim().replace(/[.]+$/,'')||example.job
 const personal=!!custom?.trim()
 const style=personal?'Ask me what the result should look like and wait for my answer before drafting.':example.voice+' '+example.layout
 const first=personal?'Make up a short, fictional example and show me the input first.':example.first
 const second=personal?'Create a different fictional example with fresh details and show me that example before using it.':example.test
 const base='Draft '+job+'. '+style+' Use only the supplied information. Flag anything missing and wait for my approval. Do not send, schedule or change anything.'
 const saved=own.instructions?.trim()||base
 const review=personal?'Would you use this draft? Tell the AI which line to keep and one thing you’d change.':example.checkFirst
 const check=personal?'Compare both drafts. Make sure names, dates and other details from the first example didn’t carry over.':example.checkTest
 const steps=[
  {name:'Take stock',intro:'Open your AI chat and paste this in. Answer one question at a time. Keep the chat open for the next two steps.',
   prompt:'Help me create a repeatable way to produce '+job+'. Interview me one question at a time. Ask when I do this, what information I use, what a good result looks like and what needs my approval. Then summarize the job in one sentence.',
   tip:personal?'Choose one clear outcome. Use made-up names and details while you practice.':'Here’s a starting point. '+example.when+', I use '+example.source.toLowerCase()+'.',
   next:'Ask & adjust'},
  {name:'Ask & adjust',intro:'Try the first example in that same chat. Read the draft out loud. Tell AI exactly what to keep and what to change, then ask it to try again.',
   prompt:base+'\n\n'+(personal?'':'Practice notes: ')+first,
   tip:review,next:'Save what works'},
  {name:'Save what works',intro:'Ask the same chat to turn your approved draft into instructions. Paste its answer below or edit the starter version. Remove any names, dates or details that belong to the first example.',
   prompt:'Turn the version we just approved into reusable instructions for '+job+'. Include the inputs, tone, format and approval rules. Remove all names, dates and facts specific to this example. Give it a short name. Return only the instructions.',
   tip:check,next:'Keep it running'},
  {name:'Keep it running',intro:'Pick a moment that will remind you to use your instructions. Run it by hand first and check what comes back.',
   prompt:'Help me decide when to run these instructions. Give me a manual trigger and a short review checklist. If scheduling is supported, explain what access it needs, how I could test one run and how to stop it. Do not schedule, send or change anything.\n\n'+saved,
   tip:'Try it twice with different inputs before you rely on it. If you keep fixing the same line, go back and add that rule to your instructions.'}
 ]
 const test=saved+'\n\n'+(personal?'':'Fresh practice notes: ')+second
 const trigger=own.trigger?.trim()||(personal?'When I’m ready to do this job again':example.when)
 const file=['TASK · Ian McDonald AI',job,'','My reusable instructions',saved,'','When to use them',trigger,'','Check the output',review,check,'Review the result before acting. Nothing has been scheduled.','','Practice prompts',...steps.flatMap((s,i)=>[s.name,s.prompt,...(i===2?['Second test in a fresh chat',test]:[]),''])].join('\n')
 return {job,steps,base,test,saved,trigger,file}
}

;(()=>{
 const root=document.querySelector('#taskPage')
 const $=selector=>root.querySelector(selector)
 const picker=$('#tk-job'),custom=$('#tk-own'),tabs=$('#tk-steps'),area=$('#tk-content')
 const ownIndex=taskExamples.length-1
 const work=taskExamples.map(()=>({step:0}))
 const get=()=>work[picker.selectedIndex]
 const make=()=>taskLesson(taskExamples[picker.selectedIndex],picker.selectedIndex===ownIndex?custom.value:'',get())
 const esc=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 taskExamples.forEach((item,i)=>picker.add(new Option(item.label,String(i))))
 const copy=(id,label)=>'<button type="button" class="tk-copy" data-tk-copy="'+id+'"><svg width="18" height="18" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M15 5V3H3v12h2"/></svg>'+label+'</button><span class="tk-notice" role="status"></span>'
 const prompt=(text,id,label)=>'<div class="tk-prompt"><p>'+esc(text)+'</p><div>'+copy(id,label)+'</div></div>'
 function render(focus=false){
  const x=get(),i=x.step,l=make(),s=l.steps[i]
  tabs.innerHTML=l.steps.map((a,n)=>`<button type="button" data-tk-step="${n}" ${n===i?'aria-current="step"':''}><b aria-hidden="true">${'TASK'[n]}</b><span>${a.name}</span></button>`).join('')
  area.innerHTML=`<p class="tk-progress">Step ${i+1} of 4 · ${taskExamples[picker.selectedIndex].label}</p>
   <h2 tabindex="-1">${s.name}</h2>
   <p>${s.intro}</p>${prompt(s.prompt,'main','Copy prompt')}
   ${i===2?`<label for="tk-notes">My reusable instructions</label>
     <textarea id="tk-notes" rows="6" maxlength="6000" spellcheck="true" aria-describedby="tk-local">${esc(x.instructions??l.base)}</textarea>
     <small id="tk-local">Your edits stay on this page until you refresh or close it. Download a copy at the last step.</small>
     <h3>Test it in a new chat.</h3>
     <p>Copy your instructions with a different example. Paste them into a fresh chat so the first conversation can’t fill in the gaps.</p>
     <div class="tk-second">${prompt(l.test,'second','Copy second test')}</div>`:''}
   <div class="tk-check"><strong>${['Try this','Check the draft','Check the second result','Before you rely on it'][i]}</strong><p>${s.tip}</p></div>
   ${i===3?`<label for="tk-trigger">When will you use it?</label>
     <input type="text" id="tk-trigger" autocomplete="off" maxlength="240" placeholder="After each customer call">
     <details><summary>Review my saved instructions</summary><p>${esc(l.saved)}</p><button class="lh-link" data-tk-step="2">Edit instructions</button></details>
     <p class="tk-save-hint">Save your instructions, both practice examples and the review steps as a text file. Nothing is scheduled or sent.</p>`:''}
   <div class="tk-actions">
    ${i?'<button class="lh-link" data-tk-step="'+(i-1)+'">Back</button>':'<small>Use fictional details as you practice.</small>'}
    ${i<3?'<button class="btn" data-tk-step="'+(i+1)+'">'+s.next+'</button>':'<button class="btn" id="tk-save">Download my TASK plan</button>'}
   </div><p role="status" id="tk-message"></p>
   ${i===3?'<div class="tk-finish"><button class="lh-link" id="tk-again">Try another task</button><a class="lh-link" href="#lessons">Browse lessons</a></div>':''}`
  if(i===2){
   const notes=$('#tk-notes')
   function update(){
    x.instructions=notes.value
    const empty=!notes.value.trim()
    $('.tk-second p').textContent=empty?'Add your instructions above to prepare the second test.':make().test
    $('.tk-second button').disabled=empty
    $('.tk-second .tk-notice').textContent=''
    $('.tk-actions .btn').disabled=empty
   }
   notes.oninput=update
   if(x.instructions!==undefined)update()
  }
  if(i===3){
   const field=$('#tk-trigger')
   field.value=x.trigger??l.trigger
   field.oninput=()=>{x.trigger=field.value;$('#tk-message').textContent=''}
  }
  if(focus){
   $('h2').focus({preventScroll:true})
   const y=area.getBoundingClientRect().top
   if(innerWidth<=860||y<0||y>innerHeight*.34)window.scrollTo({top:window.scrollY+y-20,behavior:'instant'})
  }
 }
 picker.onchange=()=>{$('#tk-custom').hidden=picker.selectedIndex!==ownIndex;render();if(picker.selectedIndex===ownIndex)custom.focus()}
 custom.oninput=()=>{
  const x=get()
  x.step=0
  delete x.instructions;delete x.trigger
  render()
 }
 root.addEventListener('click',async e=>{
  const b=e.target.closest('button')
  if(!b)return
  if(b.dataset.tkStep!==undefined){
   const n=Number(b.dataset.tkStep)
   if(n===3&&get().instructions!==undefined&&!get().instructions.trim()){
    if(get().step!==2){get().step=2;render(true)}
    $('#tk-notes').focus();return
   }
   if(n!==get().step)window.ianTrack?.('lesson_step',{step_number:n+1})
   get().step=n;render(true);return
  }
  if(b.dataset.tkCopy){
   const node=b.closest('.tk-prompt').querySelector('p'),status=b.nextElementSibling
   try{await navigator.clipboard.writeText(node.textContent);window.ianTrack?.('prompt_copy',{resource_type:'lesson'});status.textContent='Copied.'}
   catch{const range=document.createRange();range.selectNodeContents(node);const sel=getSelection();sel.removeAllRanges();sel.addRange(range);status.textContent='Text selected. Choose Copy.'}
  }
  if(b.id==='tk-save'){
   const link=document.createElement('a')
   link.href=URL.createObjectURL(new Blob([make().file],{type:'text/plain;charset=utf-8'}))
   link.download='TASK-'+taskExamples[picker.selectedIndex].label.replaceAll(' ','-')+'.txt'
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
   window.ianTrack?.('resource_download',{resource_type:'plan'})
   $('#tk-message').textContent='Your TASK plan is ready. Check your downloads.'
  }
  if(b.id==='tk-again'){
   get().step=0;render();picker.focus();picker.scrollIntoView({block:'center'})
  }
 })
 render()
})()
