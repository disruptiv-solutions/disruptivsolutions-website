(()=>{
const main=document.querySelector('#fullLesson'),model=supplierModel()
const library={
 'find-leads':{key:'leads',host:'Harris County Precinct One',title:'Find leads <em>with AI.</em>',desc:'Find five prospects in Gemini. Check one against its source, give it a next step in Google Sheets and draft your first message.',film:'lead-finder-walkthrough-v4',poster:'lead-finder-walkthrough-v4',duration:'2:56',steps:['Start with your website','Decide who fits','Build your search','Research the gaps','Check the source','Make a tracker','Format the sheet','Run your own search','Draft the first message']},
 'meeting-follow-through':{key:'meetings',host:'Smart Brand System · Maria Elena Duron',title:'Good meeting. <em>Now follow through.</em>',desc:'Take one inquiry from discovery call to proposal, personal follow-up and a tentative appointment. You approve each decision.',film:'meeting-follow-through',poster:'lesson-poster',duration:'9:29',steps:['Prepare for the call','Bring the notes back','Draft a proposal','Check the calendar','Write the email','Hold the time']},
 'supplier-readiness-builder':{key:'suppliers',host:'HMSDC · MBE Leadership Academy',title:'AI Supplier <em>Readiness Builder</em>',desc:'Score your readiness for procurement, put your business facts in one place and use them to draft a capability statement and a strategic target list.',steps:['Readiness score','Business Brain','AI as a teammate','Prompt pack','What stays manual','Automations','Your next step']}
}
const names={leads:'Find leads with AI',meetings:'Meeting follow-through',suppliers:'AI Supplier Readiness Builder'}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const one=s=>main.querySelector(s)
const paragraphs=s=>'<p>'+s+'</p>'
const jump=(n,t)=>'<button type="button" class="lh-link" data-step="'+n+'">'+t+'</button>'
const out=(url,t)=>'<a class="lh-link" target="_blank" rel="noopener" href="'+url+'">'+t+' ↗</a>'
const tools=out('https://gemini.google.com/','Gemini')
const chapters=['Introduction','Understand the inquiry','Bring back the notes','Review before acting','Check the proposal','Verify the time','Read the email','Track the next step','Wrap up']
const times=[0,88.458,215.458,302.75,327.833,402.125,441.958,488.583,513.083]
const saveBtn=(id,title)=>'<button class="lh-link" data-download="'+id+'">'+title+'</button>'
let lesson,key,d,step,slug,states={},storeOk=true
function remember(){
 states[key]={d,step}
 try{sessionStorage.setItem('lesson-'+key,JSON.stringify(states[key]))}catch{storeOk=false}
}
function download(name,text){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([text],{type:name.endsWith('csv')?'text/csv':'text/plain;charset=utf-8'}))
 a.download='Ian-McDonald-'+name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
}
function field(k,l,h='',large=false){
 return '<label class="wField">'+esc(l)+(large?'<textarea rows="3"':'<input type="text"')+' maxlength="800" data-k="'+k+'" placeholder="'+esc(h)+'"'+(large?'>'+esc(d[k])+'</textarea>':' value="'+esc(d[k])+'">')+'</label>'
}
function ticks(list,k){return list.map((s,i)=>'<label class="wTick"><input type="checkbox" data-k="'+k+i+'" '+(d[k+i]?'checked':'')+'>'+esc(s)+'</label>').join('')}
function box(text,label='Copy prompt'){
 return '<div class="wPaper"><div class="wText">'+esc(text)+'</div><div class="wTools"><button class="wCopy" type="button">'+label+'</button><span role="status"></span></div></div>'
}
function pick(items,k){
 return '<select aria-label="'+(k==='job'?'Choose a task':'Choose a deliverable')+'" data-k="'+k+'">'+items.map((s,i)=>'<option value="'+i+'" '+(Number(d[k])===i?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select>'
}
function hero(){
 const {film,poster,duration}=lesson
 if(!film)return '<aside class="wScore"><strong>Your readiness score</strong><div><b>—</b> / 5</div><meter min="0" max="5" value="0" aria-label="Average score"></meter><p></p><small></small></aside>'
 return '<figure><video playsinline controls preload="none" aria-label="'+names[key]+' walkthrough" poster="/assets/'+poster+'.jpg" src="'+(key==='meetings'?'/media/meeting.mp4':'/assets/'+film+'.mp4')+'"><track src="/assets/'+film+'.vtt" kind="captions" srclang="en" label="English">'+(key==='meetings'?'<track src="/assets/meeting-follow-through-chapters.vtt" kind="chapters" srclang="en" label="Chapters">':'')+'</video><figcaption>'+duration+' · English captions · <a class="lh-link" download href="'+(key==='meetings'?'/media/meeting.mp4':'/assets/'+film+'.mp4')+'">Download video</a></figcaption>'+
 (key==='meetings'?'<details><summary>Jump to a chapter</summary>'+chapters.map((c,i)=>'<button data-time="'+times[i]+'">'+Math.floor(times[i]/60)+':'+String(Math.floor(times[i]%60)).padStart(2,'0')+' &nbsp; '+c+'</button>').join('')+'</details>':'')+'</figure>'
}
function intro(){
 if(key==='leads')return '<details><summary>Before you start · Tools and files</summary><p>Set aside 30 minutes. Bring your site or a short bio, your audience and your offer. Open '+tools+' and '+out('https://sheets.google.com/','Google Sheets')+'. This earlier recording shows a shorter version. The October 22, 2026 workshop adds a Drive step and outreach. If a connection is missing, copy the table to Sheets and review the draft yourself.</p>'+saveBtn('csv','Download the tracker')+'</details>'
 if(key==='meetings')return '<details><summary>Practice scenario, slides and recordings</summary><p>I recorded this run-through with Maria Elena Duron on August 25, 2026. We staged the inquiry and transcript with Ariel Santos’s permission using her business as context. You can practice with the fictional Northstar example below.</p><div class="wTools"><a class="lh-link" download href="/assets/meeting-practice.txt">Practice file</a>'+out('https://docs.google.com/presentation/d/1lFMst1oK5WP1perTlphQMQEE4vhYm66GiDgyXzJ1Ni0/edit','Workshop slides')+out('https://drive.google.com/file/d/1sMRuMqxURhZg4B_2DWqbLy-dclNppE38/view','Recording 1')+out('https://drive.google.com/file/d/1qmnvdztiz9KsK3drnMdovhqSvP_CdD87/view','Recording 2')+'</div><details><summary>Read the fictional scenario</summary>'+box(workshopData.practice,'Copy scenario')+'</details></details><details><summary>Tools, permissions and working without connections</summary><p>Use one conversation in '+tools+'. Only use material you have permission to process. Use your notes if you don’t have a transcript. Paste the relevant text, move the draft into Docs and check Calendar and Gmail yourself if integrations are unavailable.</p><div class="wTools">'+['meet','drive','docs','mail','calendar'].map((t,i)=>out('https://'+t+'.google.com/',['Meet','Drive','Docs','Gmail','Calendar'][i])).join('')+out('https://support.google.com/gemini/answer/15229592?hl=en','Connected apps')+out('https://support.google.com/meet/answer/12849897?hl=en','Meet transcripts')+'</div></details>'
 return '<details><summary>How to use this Academy kit</summary><p>Houston Minority Supplier Development Council · MBE Leadership Academy. Allow about an hour. Bring public business facts and examples you can share. Keep private customer details and confidential bid documents out. Your self-assessment helps you choose where to start. It doesn’t certify eligibility.</p><p>The kit assembles your prompts here. Paste them into your approved AI tool to draft your materials. Save your plan before leaving.</p></details>'
}
const leadChecks=['The event is real and still scheduled.','The date matches the organizer’s site.','The public contact or application route is current.','I checked the terms and know what still needs confirmation.']
const searchFields={type:'Opportunity type',location:'Location',dates:'Dates',offer:'Offer'}
const columns=['Opportunity','Date','Location','Contact','Public email or phone','Why it fits','Pitch angle','Apply link','Official source URL','Status','Next action']
function criteria(){return 'Use our business brief. Explain how you’ll check each opportunity against these criteria. Good fit — '+(d.fit||'[criteria]')+'. Rule out — '+(d.skip||'[exclusions]')+'. Flag anything that needs a source.'}
function leadPrompt(i){
 let t=workshopData.leads[i]
 for(const [k,l] of Object.entries({...searchFields,website:'Website',audience:'Audience'}))if(d[k]?.trim())t=t.replaceAll('['+l.toUpperCase()+']',()=>d[k].trim())
 return t
}
function leadStep(i){
 const p=paragraphs
 switch(i){
 case 0:return p('Open '+tools+' and start one conversation. Add your site or a short bio. Check the summary before you search.')+field('website','Website or short bio','ianmcdonald.ai')+field('audience','Audience','Small-business owners')+field('offer','Offer','Hands-on AI workshop')+box(leadPrompt(0))
 case 1:return p('A list of names won’t tell you who’s worth a call. For my workshops, I look for a room full of business owners, a place I can reach and a date I can make.')+field('fit','What would make a good fit?','Who’s in the room? What do they need?',true)+field('skip','What would rule it out?','For example, a closed speaker application')+box(criteria())
 case 2:return p('Change these four fields. The prompt updates as you type. Replace any remaining brackets before you use it.')+'<div class="wInputs">'+Object.entries(searchFields).map(([k,l],i)=>field(k,l,['Business or tech events','Houston or online','The next 90 days','Hands-on AI workshop'][i])).join('')+'</div>'+box(leadPrompt(1))
 case 3:return p('Keep the same chat. A form is a useful contact route. Leave a missing email blank and mark anything you can’t confirm for review.')+box(leadPrompt(2))
 case 4:return p('Open the organizer’s site for one candidate. For my Houston example, compare the '+out('https://www.thesmallbusinessexpo.com/city/houston/','event page')+' with the '+out('https://www.thesmallbusinessexpo.com/speaker-submission/','submission terms')+'. An open form doesn’t guarantee a speaking slot.')+field('lead','Opportunity')+field('source','Official source URL')+ticks(leadChecks,'verify')+'<strong class="wReview"></strong>'
 case 5:return p('Choose Google Drive in Gemini if it’s available. Open the file and check each source. If you get a table instead, copy it into a blank Sheet.')+box(leadPrompt(3))+field('next','Next action for your lead','Check the application deadline')+p('Download the eleven-column tracker. It includes the lead, source and next action you entered. Import it into Sheets to add the rest.')+saveBtn('csv','Download tracker CSV')
 case 6:return p('In '+out('https://sheets.google.com/','Sheets')+', use Gemini in the spreadsheet if available. Review the changes. You can also format the header, wrap text and widen columns yourself.')+box(leadPrompt(4))+p('Compare the results with your original table. Check all eleven columns, every row and the source links.')
 case 7:return p('Run the search for your own business. Keep the best five candidates and verify at least one.')+ticks(['I checked the brief and replaced the placeholders.','I compared five candidates with my criteria.','I opened an official source for one lead.','Every lead has a status and a next action.'],'run')+p('Next time, adjust the search based on who replied.')+saveBtn('csv','Download tracker CSV')
 case 8:return p('Bonus · Ask one easy question about availability. Review the recipient, the facts and the fit before sending anything. If your account can’t make drafts, copy the text into Gmail or the official form.')+box(leadPrompt(5))+'<details><summary>See my example</summary><p>Hi Small Business Expo team,</p><p>I’m Ian McDonald, a Houston-based AI builder and educator. Would a hands-on session on using Gemini and Google Sheets to research prospects fit your Houston programming? Attendees would leave with a source-linked tracker and a clear next action.</p><p>Are you considering workshop proposals, or is there someone I should contact about future dates?</p><p>Thanks,<br>Ian</p></details><a class="lh-link" href="#learn/meeting-follow-through">Next lesson · Meeting follow-through</a>'
 }
}


const meetingChecks=['The proposal reflects what was agreed.','The email has the right recipient and link.','The date, time and time zone match.','The hold is tentative with no guests.','Each next action has an owner.']
function meetingStep(i){
 const tip=['Start a conversation in Gemini with the inquiry and public website. Replace the brackets, then check the research and five discovery questions.','Stay in the same chat. Identify the right file, or paste approved notes. Compare the action list with the call. Check names, owners and dates.','Open the draft in Docs. Read it against your notes. Check scope, pricing, deadlines and sharing permissions before sharing anything.','Check your own calendar. Verify the day of the week, date, duration and time zone. The other person still needs to agree.','Read the draft in Gmail. Check recipient, access to the proposal, tone and proposed time. Remove placeholders. You choose when to send.','Keep the time private and tentative. Open your own calendar to check the hold. Wait for confirmation before inviting anyone.'][i]
 const part=workshopData.practice.split('PART 3')[0].split('PART 2')
 return paragraphs(tip)+(i<2?'<details><summary>Practice with fictional '+(i?'meeting notes':'inquiry')+'</summary>'+box((i?'PART 2':'')+part[i].trim(),'Copy example')+'</details>':'')+box(workshopData.meet[i])+field('note'+i,['Questions to ask','Commitments and open questions','Scope to verify','Times to propose','What I’ll check before sending','Owner and next action'][i],'Keep private details out.',true)+(i===5?'<h3>Close the loop</h3>'+ticks(meetingChecks,'check')+saveBtn('notes','Download notes and checks'):'')
}
function supplyStep(i){
 const r=model.report(d)
 switch(i){
 case 0:return paragraphs('How consistently do you do each of these? Choose 1 for “not yet,” 3 for “sometimes” and 5 for “every time.” Your average uses the items you’ve rated.')+model.checks.map((s,i)=>'<fieldset><legend>'+s+'</legend><div class="wScale">'+[1,2,3,4,5].map(n=>'<label><input type="radio" name="r'+i+'" data-k="s'+i+'" value="'+n+'" '+(Number(d['s'+i])===n?'checked':'')+'><span>'+n+'</span></label>').join('')+'</div></fieldset>').join('')+'<div class="wSummary" role="status"></div>'
 case 1:return paragraphs('Put the facts you repeat in proposals in one place. Use public details and leave anything you can’t verify blank. Your answers carry into each prompt.')+Object.entries(model.fields).map(([k,l],i)=>field(k,l,['Cedar Street Print','Owner','Commercial printing','Event signs and banners for Houston businesses','Public examples you can support','What makes the work different?','A buyer or opportunity','What should this draft focus on?'][i],i>=3)).join('')+box(r.profile,'Copy profile')
 case 2:return paragraphs('Give your AI teammate context, an assignment, source material and boundaries. Keep the review for yourself. Choose one task and give it the notes it needs.')+pick(model.tasks,'job')+field('notes','Source material','Paste a public example or fictional notes.',true)+box(r.teammate)+out('https://chatgpt.com/','Open ChatGPT')
 case 3:{const a=r.prompts[Number(d.pack)||0];return paragraphs('Start with your capability statement. Then try the strategic target list and procurement framework. Copy each prompt to your approved AI tool. Fill gaps and review the results with your team.')+pick(r.prompts.map(p=>p[0]),'pack')+paragraphs(esc(a[1]))+box(a[2])+out('https://chatgpt.com/','Open ChatGPT')+paragraphs('Missing details? '+jump(1,'Update your Business Brain')+' and come back.')}
 case 4:return paragraphs('Choose the checks you’ll keep before anything reaches a buyer. If a draft misses the mark, tell the tool exactly what to change.')+ticks(model.manual,'m')+box('I checked your draft against my source. Correct [specific issue] using [verified fact]. Show what changed and flag what I still need to confirm. Then write reusable instructions for this task.')
 case 5:return paragraphs('Start with a handoff you repeat. For example, when you finish a buyer call, turn your notes into a task list. Check owners and due dates before adding anything to the calendar.')+field('pain','What takes up the most time?','I keep retyping the same answers for bids.',true)+box(r.first)+paragraphs('Test with fictional details first. Check the draft and decide who will approve each change before you connect any tools.')
 case 6:return '<div class="wSummary"></div>'+paragraphs('Your plan includes the scorecard, Business Brain, all seven prompts, your review checklist and a first automation to test.')+field('intent','What will you do next, and when?','Friday · Check our capability statement with my team.',true)+saveBtn('plan','Download my plan')+
 '<details><summary>Email me my kit</summary><form id="kitEmail"><p>Enter your company in '+jump(1,'Business Brain')+' first. Review your downloaded plan before sharing it.</p><label class="wField">Name<input name="person" autocomplete="name" required maxlength="80"></label><label class="wField">Email<input type="email" name="address" autocomplete="email" required maxlength="254"></label><label class="wTick"><input name="agree" required type="checkbox">Email me this worksheet and prompt pack. Share my name, email and the full plan with Ian McDonald for follow-up.</label><button class="btn" type="submit">Email my kit</button><p role="status"></p></form></details><h3>Work through it with me</h3><p>Bring your SWOT and target list to a 90-minute working session. We’ll work on one section of your growth plan together.</p>'+box('I’d like to discuss a supplier readiness working session for '+(d.company||'[company]')+'. My growth focus is '+(d.focus||'[growth focus]')+'. The part I need help with is '+(d.pain||'[challenge]')+'.','Copy session request')+'<div class="wTools"><a href="#book" class="lh-link">Ask about a working session</a>'+out('https://calendar.app.google/okpHPUV8TA85GBaA6','Book a free fit call')+'</div>'
 }
}
function score(){
 const r=model.report(d)
 one('.wScore b').textContent=r.number
 one('meter').value=Number(r.number)||0
 one('.wScore p').textContent=r.advice
 one('.wScore small').textContent=r.count+' of 8 rated'
 if(one('.wSummary'))one('.wSummary').textContent=r.score+' · '+r.advice
}
function reviewed(){return !!(d.lead?.trim()&&/^https?:\/\/[^\s]+$/i.test(d.source?.trim())&&leadChecks.every((_,i)=>d['verify'+i]))}
function refresh(){
 if(key==='suppliers')score()
 if(one('.wReview'))one('.wReview').textContent=reviewed()?'Source checked · Confirm availability separately.':'Needs review · Add the opportunity, source URL and all four checks.'
}
function show(n,focus=true){
 step=n;remember()
 const final=n===lesson.steps.length-1
 main.querySelectorAll('nav [data-step]').forEach((b,i)=>{if(i===n)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')})
 one('#wSheet').innerHTML='<small>'+(key==='leads'&&n===8?'Bonus':'Step '+(n+1)+' of '+(key==='leads'?8:lesson.steps.length))+'</small><h2 tabindex="-1">'+lesson.steps[n]+'</h2>'+(key==='leads'?leadStep(n):key==='meetings'?meetingStep(n):supplyStep(n))+'<div class="wFoot">'+(n?jump(n-1,'Back'):'<a href="#workshop-resources" class="lh-link">All workshops</a>')+(final?'<a class="btn" href="#workshop-resources">All workshops</a>':'<button class="btn" data-step="'+(n+1)+'">'+(key==='leads'&&n===7?'Outreach bonus':'Next step')+' →</button>')+'</div>'
 refresh()
 if(focus){one('h2').focus({preventScroll:true});one('#wSheet').scrollIntoView({block:'start'})}
}
function open(){
 const path=window.ianPageKey()
 if(path==='learn/'+slug)return
 one('video')?.pause()
 slug=path.startsWith('learn/')?path.slice(6):''
 if(!Object.hasOwn(library,slug)){main.innerHTML='';slug='';return}
 lesson=library[slug];key=lesson.key
 let entry=states[key]
 try{entry??=JSON.parse(sessionStorage.getItem('lesson-'+key))}catch{storeOk=false}
 d=entry?.d||{}
 const n=entry?.step||0
 main.innerHTML='<div class="wrap"><div class="wCrumbs"><a class="lh-link" href="#workshop-resources">← Workshop resources</a><a class="lh-link" href="#learn">All lessons</a></div><div class="wHero"><div><span class="wHost">'+lesson.host+'</span><h1 tabindex="-1" class="ian-title">'+lesson.title+'</h1><p>'+lesson.desc+'</p><div class="wTools"><button class="btn" data-go>'+(n?'Resume':'Start')+(lesson.film?' lesson':' kit')+' ↓</button>'+(key==='meetings'?'<a class="lh-link" download href="/assets/meeting-prompts.txt">Get all six prompts</a>':key==='leads'?saveBtn('prompts','Save prompts'):saveBtn('plan','Download my plan'))+'</div></div>'+hero()+'</div><div class="wIntro">'+intro()+'</div><div class="wBody"><nav aria-label="Workshop steps">'+lesson.steps.map((t,i)=>'<button data-step="'+i+'"><b>'+(key==='leads'&&i===8?'+':String(i+1).padStart(2,'0'))+'</b>'+t+'</button>').join('')+'</nav><article id="wSheet"></article></div><div class="wAfter"><span>'+(storeOk?'Work stays in this tab until you close it.':'Download before you refresh.')+' '+(key==='suppliers'?'Only the optional email form shares your plan with Ian.':'')+'</span><button class="lh-link" data-reset>Clear my work</button></div></div>'
 show(n,false)
 one('h1').focus({preventScroll:true})
}
main.addEventListener('input',e=>{
 const el=e.target,k=el.dataset.k
 if(!k)return
 d[k]=el.type==='checkbox'?el.checked:el.value
 remember()
 if(el.tagName==='SELECT'){show(step,false);one('select').focus({preventScroll:true});return}
 const text=one('#wSheet .wText')
 if(key==='leads'&&step<=2)text.textContent=step===1?criteria():leadPrompt(step===2?1:0)
 if(key==='suppliers'&&text&&[1,2,5].includes(step))text.textContent=model.report(d)[{1:'profile',2:'teammate',5:'first'}[step]]
 refresh()
})
function files(which){
 if(which==='plan')return download('supplier-plan.txt',model.report(d).plan)
 if(which==='notes')return download('meeting-notes.txt',lesson.steps.map((s,i)=>s+'\n'+(d['note'+i]||'')).join('\n\n')+'\n\n'+meetingChecks.map((s,i)=>(d['check'+i]?'[x] ':'[ ] ')+s).join('\n'))
 if(which==='prompts')return download('lead-prompts.txt',[0,1,2,3,5,6,8].map((i,j)=>lesson.steps[i]+'\n'+(i===1?criteria():leadPrompt(j>1?j-1:j))).join('\n\n'))
 const row=[d.lead,'','','','',d.fit,d.offer,'',d.source,reviewed()?'Source checked':'Needs review',d.next||'Check the organizer’s site']
 const cell=v=>'"'+String(v||'').replace(/^(?=\s*[=+@-])/,"'").replaceAll('"','""')+'"'
 download('leads.csv','\uFEFF'+[columns,row].map(r=>r.map(cell).join(',')).join('\r\n'))
}
main.addEventListener('click',async e=>{
 const b=e.target.closest('button')
 if(!b)return
 if(b.hasAttribute('data-go')){window.ianTrack?.('lesson_step',{step_number:step+1});return show(step)}
 if(b.dataset.step!==undefined){const n=Number(b.dataset.step);if(n!==step)window.ianTrack?.('lesson_step',{step_number:n+1});return show(n)}
 if(b.dataset.download){files(b.dataset.download);window.ianTrack?.('resource_download',{resource_type:'lesson'});return}
 if(b.dataset.time){
  const v=one('video');v.currentTime=Number(b.dataset.time)
  v.scrollIntoView({block:'center'})
  try{await v.play()}catch{v.focus()}
 }
 if(b.hasAttribute('data-reset')&&confirm('Clear your work for this lesson in this tab?')){d={};show(0)}
 if(b.classList.contains('wCopy')){
  const text=b.closest('.wPaper').querySelector('.wText')
  try{await navigator.clipboard.writeText(text.textContent);window.ianTrack?.('prompt_copy',{resource_type:'lesson'});b.nextElementSibling.textContent='Copied.'}
  catch{const r=document.createRange();r.selectNodeContents(text);getSelection().removeAllRanges();getSelection().addRange(r);b.nextElementSibling.textContent='Selected. Choose Copy.'}
 }
})
main.addEventListener('submit',async e=>{
 e.preventDefault()
 const f=e.target,s=f.querySelector('[role=status]'),button=f.querySelector('[type=submit]')
 const {pack,...sheet}=d
 if(!model.valid(sheet)){s.textContent='Add your company in Business Brain first.';return}
 button.disabled=true;s.textContent='Sending…'
 try{
  const r=await fetch('/api/supplier-kit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:f.elements.person.value,email:f.elements.address.value,consent:f.elements.agree.checked,sheet})})
  const json=await r.json()
  if(!r.ok||!json.success)throw Error()
  window.ianTrack?.('supplier_kit_request',{form_location:'suppliers'})
  s.textContent='Your kit was accepted for delivery. Check your inbox.';f.reset()
 }catch{s.textContent='We couldn’t confirm delivery. Download your plan or try again later.'}
 finally{button.disabled=false}
})
addEventListener('hashchange',open);open()
})()
