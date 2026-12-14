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
window.measure=name=>window.ianActivity?.(name)
