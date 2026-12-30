// GA4 for V2. This file never sends preview, localhost or staging traffic to Google.
;(() => {
 'use strict'
 if(window.ianTrack)return
 const id='G-F7F28TQPBP'
 const live=['https://ianmcdonald.ai','https://www.ianmcdonald.ai'].includes(location.origin)
 const query=new URLSearchParams(location.search)
 const audit=!live && query.get('analytics_test')==='1'
 const disabled=()=>{try{return localStorage.getItem('ian.analytics.off')==='1'}catch{return false}}
 const privateMode=navigator.globalPrivacyControl===true||navigator.doNotTrack==='1'
 const blocked=privateMode||disabled()||!live||query.has('analytics_test')||window.top!==window.self
 const optout='ga-disable-'+id
 if(blocked)window[optout]=true
 let last='',previous='',panel
 const routeNames=new Set(['home','about','speaking','workshops','learn','assessment','real-ai-app','workshop-resources','newsletter-directory','learn/task','learn/find-leads','learn/meeting-follow-through','learn/supplier-readiness-builder'])
 const learn=/^\/(?:learn\/|free-class\/1$|resources\/classes\/class-2(?:\/slide-\d+)?$)/
 const resource=/^\/(?:resources\/|workshop-resources|brief\/|launchbox-weekly\/|notes\/|newsletter\/|score$|summit$|class-videos$|calendar$|follow-up$)/
 const holiday=new Set(['globe','ornaments','radio','village','wishes','dot-by-dot'])
 function page(){
  const path=location.pathname.replace(/\.html$/,'').replace(/\/index$/,'').replace(/\/$/,'')||'/'
  const h=location.hash.slice(1)
  if(!h&&path==='/speaking')return '/speaking'
  if(!window.ianPageKey&&path!=='/'&&path!=='/speaking'||window.ianPageKey&&!h&&path!=='/'){
   if(/^\/resources\/[\w-]+$/.test(path))return path
   if(/^\/play\//.test(path)&&!holiday.has(path.split('/')[2]))return '/play'
   return /^\/[a-z0-9/-]{1,82}$/.test(path)?path:'/'
  }
  if(routeNames.has(h))return h==='home'?'/':'/'+h
  if(/^resource-(task|leads|suppliers|meetings)$/.test(h))return '/workshop-resources/'+h.slice(9)
  if(/^(brief|launchbox-weekly|newsletter|notes)\/[\d-]{5,12}$/.test(h))return '/'+h
  if(/^newsletter\/resource-[a-zA-Z0-9_-]{1,64}$/.test(h))return '/'+h
  if(h==='newsletter-directory/subscribe')return '/newsletter-directory'
  if(['lessons','learn-live'].includes(h))return '/learn'
  if(/^(about-|my-beginning|my-why|mission|why-crane)/.test(h))return '/about'
  if(/^(team|job-|formats|own$|paths$|task$|video$|follow-up$|automation$|sample)/.test(h))return '/workshops'
  if(/^(talk-|talks-list|event)/.test(h))return '/speaking'
  return window.ianPageKey?path:'/'
 }
 function externalSource(){
  try{const u=new URL(document.referrer);return u.protocol==='https:'||u.protocol==='http:'?u.origin+'/':''}catch{return ''}
 }
 // Never use form text, queries, link text, tokenized URLs, or an app's user-provided title.
 function context(p){
  return {page_location:location.origin+p,page_title:p==='/'?'Ian McDonald AI':p.slice(1).replaceAll('/',' · ').replaceAll('-',' ')+' | Ian McDonald AI',
   page_referrer:previous||externalSource(),site_version:'v2'}
 }
 const labels=new Set(['home','learn','archive','other','speaking','workshops','open','newsletter','contact','cohort','intake','assessment','class','task','leads','meetings','suppliers','community','event','replay','launchbox','calendar','disruptiv','consulting','header','footer','content','dialog','video','speaker_kit','workbook','download','prompt','plan','lesson','exercise','document','guide','contact_card','demo','project','check_in','game_plan','training','full','series','talk','first','second','theme','both','custom','workshop','any','general','pricing'])
 const events=new Set(('inquiry_started ai_assessment_started ai_assessment_completed ai_snapshot_request newsletter_signup newsletter_existing speaking_inquiry workshop_inquiry generate_lead consulting_request cohort_inquiry free_class_signup booking_open booking_form_open consulting_click speaker_kit_download community_visit lesson_view lesson_step resource_view resource_download prompt_copy supplier_kit_request lesson_video_start').split(' '))
 function emit(name,detail={}){
  if(!events.has(name)||(!audit&&(blocked||window[optout])))return
  const p=page()
  const params={...context(p),content_id:p.slice(1).replaceAll('/','_')||'home'}
  for(const k of ['form_location','inquiry_type','destination','placement','resource_type'])if(labels.has(detail[k]))params[k]=detail[k]
  if(Number.isInteger(detail.step_number)&&detail.step_number>0&&detail.step_number<=30)params.step_number=detail.step_number
  if(holiday.has(detail.experience))params.experience=detail.experience
  if(Number.isFinite(detail.listen_seconds))params.listen_seconds=Math.max(0,Math.min(86400,Math.round(detail.listen_seconds)))
  if(audit){
   if(!panel){
    panel=document.createElement('details')
    panel.style.cssText='position:fixed;bottom:6px;right:6px;z-index:2147483646;max-width:88vw;max-height:32vh;overflow:auto;background:#181818;color:#fff;padding:8px 12px;font:13px/1.6 monospace;border-radius:8px'
    panel.append(document.createElement('summary'))
    document.body.append(panel)
   }
   panel.firstChild.textContent='Analytics test · local only · '+panel.childElementCount
   const row=document.createElement('div')
   row.textContent=name+' · '+params.content_id+(params.step_number?' · '+params.step_number:'')
   panel.append(row)
   return
  }
  window.gtag('event',name,{...params,send_to:id})
 }
 window.ianTrack=(name,detail)=>{try{emit(name,detail)}catch{}}
 const track=window.ianTrack
 events.add('page_view')
 const appEvents='home_saved home_start home_failed home_share gift_created gift_share wish_sent wish_gallery wish_open wish_start wish_share wish_app_copy wish_app_share globe_created globe_failed globe_start ornament_created ornament_hung ornament_share ornament_start radio_play radio_time calendar_return village_start village_created village_share village_failed'.split(' ')
 for(const key of appEvents)events.add(key)
 function view(){
  const p=page()
  if(last===p)return
  previous=last?location.origin+last:''
  last=p
  if(!blocked)window.gtag('set',context(p))
  track('page_view')
  if(learn.test(p))track('lesson_view')
  else if(resource.test(p))track('resource_view')
 }
 function click(e){
  if(e.type==='auxclick'&&e.button!==1)return
  const el=e.target.closest?.('a[href],button')
  if(!el)return
  const placement=el.closest('header,nav')?'header':el.closest('footer')?'footer':el.closest('dialog')?'dialog':'content'
  const link=el.getAttribute('href')
  if(!link)return
  let u
  try{u=new URL(link,location.href)}catch{return}
  const host=u.hostname.replace(/^www\./,''),path=u.pathname
  if(u.protocol!=='https:'&&u.origin!==location.origin)return
  if(host==='launchbox.space'||host.endsWith('.launchbox.space')){
   track('community_visit',{placement,destination:path.includes('/help/')?'replay':path.includes('/e/')?'event':path.includes('ianmcdonaldai')?'community':'launchbox'})
  }else if(host==='calendar.app.google'||host==='calendar.google.com'&&path.includes('/appointments/')){
   track('booking_open',{placement,destination:'calendar'})
  }else if(host==='disruptiv.solutions'){
   if(/^\/book\/?$/.test(path))track('booking_open',{placement,destination:'game_plan'})
   else track('consulting_click',{placement,destination:path.includes('pricing')?'pricing':u.searchParams.has('interest')?'check_in':'project'})
  }else if(u.origin===location.origin){
   if(/\/Ian-McDonald-Speaker-Kit\.zip$/i.test(path))track('speaker_kit_download',{placement,resource_type:'speaker_kit'})
   else if(el.hasAttribute('download')||/\.(zip|pdf|docx|xlsx|ics|csv)$/i.test(path))track('resource_download',{placement,resource_type:path.endsWith('.pdf')?'workbook':'document'})
   else if(u.hash==='#book'||path==='/book')track('booking_form_open',{placement})
   else if(['/build','/consulting','/intake','/contact','/cohort'].includes(path)&&path!==location.pathname)track('consulting_click',{placement,destination:({'/build':'consulting','/consulting':'consulting','/intake':'intake','/cohort':'cohort','/contact':'contact'})[path]})
  }
 }
 function settings(){
  const b=document.querySelector('#analytics-choice')
  if(!b)return
  b.disabled=privateMode
  b.textContent=privateMode?'Analytics disabled by your browser':disabled()?'Allow analytics':'Turn off analytics'
  b.onclick=()=>{
   try{
    if(disabled())localStorage.removeItem('ian.analytics.off')
    else{localStorage.setItem('ian.analytics.off','1');window[optout]=true}
    location.reload()
   }catch{b.textContent='Use your browser settings to block analytics.'}
  }
 }
 function start(){
  settings()
  if(blocked&&!audit)return
  if(!blocked){
   window.dataLayer=window.dataLayer||[]
   window.gtag=function(){window.dataLayer.push(arguments)}
   window.gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'})
   window.gtag('set','linker',{domains:['ianmcdonald.ai','disruptiv.solutions'],accept_incoming:true})
   window.gtag('js',new Date())
   const options={...context(page()),send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_flags:'SameSite=Lax;Secure'}
   for(const field of ['source','medium','campaign','content','term','id']){
    const value=query.get('utm_'+field)
    if(value&&/^[a-z0-9 _.-]{1,80}$/i.test(value)&&!/\d{8,}/.test(value))options['campaign_'+(field==='campaign'?'name':field)]=value
   }
   window.gtag('config',id,options)
   const tag=document.createElement('script')
   tag.src='https://www.googletagmanager.com/gtag/js?id='+id
   tag.async=true
   tag.referrerPolicy='no-referrer'
   document.head.append(tag)
  }
  view()
  window.addEventListener('hashchange',view)
  window.addEventListener('pageshow',e=>{if(e.persisted){last='';view()}})
  window.addEventListener('storage',e=>{if(e.key==='ian.analytics.off'&&e.newValue==='1')window[optout]=true})
  window.addEventListener('ian-site-event',e=>{const name=e.detail?.name;if(name==='prompt_copy'||name==='advent_prompt_copy')track('prompt_copy',{resource_type:'prompt'});if(name==='consulting_request')track(name,{form_location:'intake'});if(name==='community_visit'&&(page().startsWith('/resources/classes/')||page()==='/free-class/1'))track(name,{destination:'community'})})
  document.addEventListener('click',click,true)
  document.addEventListener('auxclick',click,true)
  // One start per form per page load. Never read input values.
  const started=new WeakSet()
  document.addEventListener('input',e=>{
   const form=e.target.form
   if(!e.isTrusted||!form||started.has(form)||e.target.name==='website')return
   if(form.id!=='contact-note'&&form.dataset.kind!=='inquiry')return
   started.add(form)
   track('inquiry_started',{form_location:form.id==='contact-note'?'contact':form.dataset.source})
  },true)
  const played=new WeakSet()
  document.addEventListener('play',e=>{
   if(e.target.tagName!=='VIDEO'||played.has(e.target)||e.target.autoplay)return
   if(learn.test(page())||resource.test(page())){played.add(e.target);track('lesson_video_start')}
  },true)
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start,{once:true})
 else start()
})()
