// Only bounded event names and coarse traffic categories leave the page.
(() => {
 const standalone = document.currentScript.dataset.app
 const ga = 'G-F7F28TQPBP'
 const path = () => location.pathname.replace(/\/$/,'')
 function channel() {
  const hint = new URLSearchParams(location.search).get('utm_source')?.toLowerCase()
  let host = ''
  try { host = new URL(document.referrer).hostname } catch {}
  if (['facebook','fb','meta'].includes(hint) || /(^|\.)facebook\.com$/.test(host) || location.search.includes('fbclid=')) return 'facebook'
  for (const name of ['tiktok','instagram','google','youtube','linkedin'])
   if (name === hint || host.split('.').includes(name)) return name
  return hint || (host && host !== location.hostname) ? 'other' : 'direct'
 }
 let state = {}
 function session() {
  try { state = JSON.parse(localStorage.getItem('ian.stats.v1')) || state } catch {}
  const now = Date.now()
  if (!state.id) state = {id:crypto.randomUUID()}
  if (!state.last || now-state.last>1800000) {
   state.returning = !!state.last
   state.session = crypto.randomUUID()
   state.source = channel()
  }
  state.last = now
  try {localStorage.setItem('ian.stats.v1',JSON.stringify(state))} catch {}
  return state
 }
 let previous
 window.ianActivity = (event, seconds=0) => {
  try {
   const page = path()
   if (/^\/(admin|api|login|auth)(\/|$)/.test(page)) return
   const app = standalone || ({'/calendar':'calendar','/links':'links','/play':'play'})[page] || 'site'
   if (event==='page_view') {
    if (previous===page) return
    previous=page
   }
   const {id,source,returning,session:visit} = session()
   const data = {app,event,id,source,returning,visit,seconds}
   fetch('/api/activity',{method:'POST',body:JSON.stringify(data),headers:{'Content-Type':'application/json'},keepalive:true,referrerPolicy:'no-referrer'}).catch(()=>{})
   if (standalone && event!=='page_view') window.gtag('event',event,{experience:app,traffic_group:source,...(seconds?{listen_seconds:seconds}:{})})
  } catch {}
 }
 if (standalone==='card') document.addEventListener('click',e=>{if(e.target.closest('#show-qr'))window.ianActivity('card_qr');if(e.target.closest('#save-contact'))window.ianActivity('card_save')})
 if (standalone) {
  window.dataLayer = window.dataLayer || []
  window.gtag = function(){window.dataLayer.push(arguments)}
  window.gtag('js',new Date())
  window.gtag('config',ga,{page_location:location.origin+(standalone==='card'?'/card':'/play/'+standalone),page_referrer:'',page_title:document.title,allow_google_signals:false,traffic_group:channel()})
  const tag = document.createElement('script')
  tag.src='https://www.googletagmanager.com/gtag/js?id='+ga
  tag.referrerPolicy='no-referrer'
  document.head.append(tag)
  document.addEventListener('click',e=>{if(e.target.closest('.calendar-return'))window.ianActivity('calendar_return')})
 }
 window.ianActivity('page_view')
})()
