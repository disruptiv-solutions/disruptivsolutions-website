(() => {
const $=s=>document.querySelector(s);
const inquiryReady=document.querySelector('form[data-kind="inquiry"]')
 ? import('/inquiry-check.js').then(({initBotId})=>{
    initBotId({protect:[{path:'/api/inquiry',method:'POST'}]});
    return true;
   }).catch(()=>false)
 : null;
const eventForm=$('#signup');
let next;
const direct='https://www.launchbox.space/ianmcdonaldai/e/bVf3mwv8aSCFC4TfyTAS';
const format=e=>{
 const day=new Date(e.day+'T12:00:00Z');
 const locale=(options)=>day.toLocaleDateString('en-US',{...options,timeZone:'UTC'});
 const [hours,minutes]=e.time.split(':').map(Number);
 const hour=h=>(h%12||12)+':'+String(minutes).padStart(2,'0')+(h%24>=12?' PM':' AM');
 return {month:locale({month:'short'}).toUpperCase(),date:locale({weekday:'long',month:'long',day:'numeric'}),day:day.getUTCDate(),time:hour(hours)+'–'+hour(hours+1)+' Central'};
};
async function getDate(){
 try{
  const res=await fetch('/api/session',{cache:'no-store',signal:AbortSignal.timeout(18000)});
  if(!res.ok)throw Error();
  const data=await res.json();
  if(!data.day||!data.time)throw Error();
  const d=format(data);
  if(!eventForm){
   $('#nextdate').textContent=d.date;
   $('.session-time .when').textContent=d.time+' · Online';
   $('.joinbtn').textContent=data.left===0?'View full session':'Save my spot';
   return;
  }
  $('.date b').textContent=d.month;$('.date span').textContent=d.day;
  $('.when h2 time').dateTime=data.day;$('.when h2 time').textContent=d.date;
  $('.time time').dateTime=data.day+'T'+data.time;$('.time time').textContent=d.time;
  const count=$('.center');
  count.textContent=data.left===null?'Free online session':data.left+' of '+data.cap+' spots left';
  if(data.question)throw Error();
  next=data;
  $('.action').disabled=data.left===0;
  if(data.left===0){count.textContent='This session is full.';$('.action').textContent='Session full'}
 }catch{
  if(eventForm){
    $('.center').textContent='Check availability on LaunchBox.';
    $('.action').hidden=true;
    $('.action').style.display='none';
    $('.event-link').classList.add('prominent');
  }else $('#nextdate').textContent='Wednesdays on LaunchBox';
 }
}
getDate();
if(!eventForm){
  window.addEventListener('pageshow',e=>{if(e.persisted)getDate()});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)getDate()});
  return;
}
function setMessage(node,message,link){
 node.textContent=message;
 if(link){
  const a=document.createElement('a');a.href=link;a.textContent='Open the lesson';a.target='_blank';a.rel='noopener noreferrer';node.append(' ',a);
 }
}
for(const form of document.querySelectorAll('form[data-kind]')){
 const kind=form.dataset.kind, btn=form.querySelector('button[type=submit]'), status=form.querySelector('[role=status]');
 const input=n=>form.elements.namedItem(n)?.value.trim()||'';
 const trap=document.createElement('input');
 trap.className='form-trap';trap.name='website';trap.type='text';trap.autocomplete='off';trap.tabIndex=-1;trap.setAttribute('aria-hidden','true');form.append(trap);
 form.addEventListener('submit',async e=>{
  e.preventDefault();
  if(btn.disabled||form.dataset.busy||kind==='register'&&!next)return;
  const body={email:input('email'),name:input('name'),website:input('website')};
  if(kind==='register')Object.assign(body,{day:next.day,time:next.time,marketing:$('#offers').checked});
  if(kind==='inquiry'){
    body.form=form.dataset.form;
    for(const key of ['topic','budget','location','tools','date','group','note'])body[key]=input(key);
  }
  form.dataset.busy='yes';btn.disabled=true;
  setMessage(status,kind==='register'?'Saving your spot…':'Sending…');
  const controls=Array.from(form.querySelectorAll('input,select,textarea'));controls.forEach(el=>el.disabled=true);
  try{
    if(kind==='inquiry' && !(await inquiryReady)){
      setMessage(status,'Please refresh to verify your browser or email ian@ianmcdonald.ai.');
      status.focus();return;
    }
    const res=await fetch('/api/'+kind,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(38000)});
    const result=await res.json();
    if(!res.ok||result.success!==true){
      setMessage(status,result.error||'We couldn’t confirm that. Please try again.');
      status.focus();return;
    }
    if(kind==='register'){
      window.ianTrack?.('free_class_signup',{form_location:'class'});
      form.reset();form.hidden=true;$('.done').hidden=false;
      const d=format(next);$('.done strong').textContent=d.date+' · '+d.time;
      $('.done h2').focus();
    }else if(kind==='newsletter'){
      window.ianTrack?.(result.newSignup===true?'newsletter_signup':'newsletter_existing',{form_location:'class'});
      form.reset();
      setMessage(status,result.welcome?'You’re subscribed. Your lesson is on its way.':'You’re subscribed. Here’s your free lesson.','/#learn/task');
      status.focus();
    }else{
      for(const el of controls)if(el.tagName!=='SELECT')el.value='';
      form.querySelector('[name=budget]').value='';
      setMessage(status,'Thanks, '+body.name.split(/\s+/)[0]+'. Your inquiry is on its way to Ian. He’ll reply by email.');
      status.focus();
    }
  }catch{
    setMessage(status,'We couldn’t confirm that. Check your inbox or email ian@ianmcdonald.ai.');
    status.focus();
  }finally{
    controls.forEach(el=>el.disabled=false);btn.disabled=false;delete form.dataset.busy;
  }
 });
 form.addEventListener('input',()=>{if(!form.dataset.busy)setMessage(status,'')});
}
})();
