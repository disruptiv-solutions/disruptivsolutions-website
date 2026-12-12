// Receive only public crane IDs. Clear the fragment before loading analytics.
window.importedGallery=false
if(location.hash.startsWith('#cranes=')){
 const ids=location.hash.slice(8).split(',').filter(id=>/^(paper[1-8]|[a-f0-9-]{36})$/.test(id)).slice(-2000)
 history.replaceState(null,'',location.pathname)
 if(ids.length&&confirm('Add '+ids.length+' opened cranes from the original site to this browser’s gallery?')){
  try{
   const combined=new Set([...ids,...JSON.parse(localStorage.openedCranes||'[]')])
   localStorage.openedCranes=JSON.stringify([...combined].slice(-2000))
   window.importedGallery=true
  }catch{alert('Allow local storage to save your gallery.')}
 }
}
window.dataLayer=window.dataLayer||[]
function gtag(){window.dataLayer.push(arguments)}
window.measure=function(name){gtag('event',name,{experience:'wishes'})}
gtag('js',new Date())
gtag('config','G-F7F28TQPBP',{page_location:location.origin+'/play/wishes',page_title:'A Thousand Wishes',allow_google_signals:false})
const analytics=document.createElement('script')
analytics.src='https://www.googletagmanager.com/gtag/js?id=G-F7F28TQPBP'
document.head.append(analytics)
document.addEventListener('click', event => {
 if(event.target.closest('.calendar-return'))gtag('event','calendar_return',{day:11})
})
