const form=document.querySelector('form[data-public]')
const controls=form.elements
function syncFeature(){
 if(!controls.feature)return
 const enabled=controls.feature.checked
 document.getElementById('feature-url').hidden=!enabled
 controls.site_url.disabled=!enabled
 controls.site_url.required=enabled
}
form.addEventListener('change',syncFeature)
syncFeature()
form.addEventListener('submit',async e=>{
 e.preventDefault()
 const button=form.querySelector('button'),status=form.querySelector('[role=status]')
 if(button.disabled)return
 const fields=new FormData(form),data=Object.fromEntries(fields)
 const feedback=form.dataset.public==='feedback'
 if(feedback){
  data.rating=Number(data.rating)
  data.review_permission=fields.has('review_permission')
  data.feature=fields.has('feature')
  if(!data.feature)delete data.site_url
  data.next_topics=fields.getAll('next_topics')
  if(data.next_topic_other.trim())data.next_topics.push('other: '+data.next_topic_other.trim())
 }
 button.disabled=true
 status.textContent='Sending…'
 try{
  const r=await fetch(form.action,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data),signal:AbortSignal.timeout(20000)})
  const result=await r.json()
  if(!r.ok||!result.success){status.textContent=result.error||'Please check your answers and try again.';return}
  if(!feedback)window.ianTrack?.('cohort_inquiry',{form_location:'cohort'})
  form.reset()
  syncFeature()
  status.textContent=feedback?'Thank you for helping me improve the workshop.':'Thanks for your interest. I’ll reply by email with the next group’s details.'
  button.hidden=true
  for(const el of controls)el.disabled=true
 }catch{status.textContent='I couldn’t confirm delivery. Please email ian@ianmcdonald.ai.'}
 finally{if(!button.hidden)button.disabled=false;status.focus()}
})
