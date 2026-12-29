document.getElementById('copy').addEventListener('click',async()=>{
 const prompt=document.getElementById('prompt')
 const status=document.querySelector('[role=status]')
 try{
  await navigator.clipboard.writeText(prompt.textContent);window.ianTrack?.('prompt_copy',{resource_type:'prompt'})
  status.textContent='Copied.'
 }catch{
  const range=document.createRange()
  range.selectNodeContents(prompt)
  const selection=window.getSelection()
  selection.removeAllRanges()
  selection.addRange(range)
  status.textContent='Prompt selected. Use Copy on your device.'
 }
})
