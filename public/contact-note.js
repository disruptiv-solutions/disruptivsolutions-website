const contactReady=import('/inquiry-check.js').then(({initBotId})=>{
 initBotId({protect:[{path:'/api/inquiry',method:'POST'}]})
 return true
}).catch(()=>false)
document.getElementById('contact-note').addEventListener('submit',async e=>{
 e.preventDefault()
 const form=e.currentTarget,button=form.querySelector('button'),status=form.querySelector('[role=status]')
 if(button.disabled)return
 const {name,email,interest,message}=Object.fromEntries(new FormData(form))
 if(!message.trim()){status.textContent='Please include your question.';status.focus();return}
 button.disabled=true
 status.textContent='Sending…'
 try{
  if(!await contactReady){status.textContent='Please refresh to verify your browser or email ian@ianmcdonald.ai.';return}
  const response=await fetch('/api/inquiry',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({form:'Contact Ian',topic:'contact',name,email,note:interest+'\n'+message})})
  const result=await response.json()
  if(response.ok&&result.success){window.ianTrack?.('generate_lead',{form_location:'contact'});form.reset();status.textContent='Thanks for the note. I’ll get back to you by email.'}
  else status.textContent=result.error||'Please email me at ian@ianmcdonald.ai.'
 }catch{status.textContent='I couldn’t confirm delivery. Please email ian@ianmcdonald.ai.'}
 finally{button.disabled=false;status.focus()}
})
