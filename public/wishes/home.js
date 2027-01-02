// Keep the homepage lightweight until the ocean approaches the viewport.
;(() => {
 const section = document.getElementById('wishes')
 if (!section) return
 const reader = section.querySelector('#wish-reader')
 const paper = reader.querySelector('.wish-paper')
 const message = paper.querySelector('p')
 const another = reader.querySelector('.wish-options button')
 const count = section.querySelector('#wish-count')
 const cranes = [...section.querySelectorAll('.wish-sea a')]
 const choices = [...section.querySelectorAll('[data-open-wish]')]
 let pending, queue = [], current
 function stored(key) {
  try { return new Set(JSON.parse(localStorage.getItem(key) || '[]')) }
  catch { return new Set() }
 }
 function remember(wish) {
  let token = crypto.randomUUID()
  try {
   const seen = stored('openedCranes')
   seen.delete(wish.id)
   seen.add(wish.id)
   localStorage.openedCranes = JSON.stringify([...seen].slice(-2000))
   token = localStorage.wishKey || token
   localStorage.wishKey = token
  } catch {}
  window.ianTrack?.('wish_open', {experience:'wishes',placement:'home'})
  fetch('/api/wishes/open?id=' + encodeURIComponent(wish.id), {
   method:'POST', headers:{'Content-Type':'application/json'},
   body: JSON.stringify({token}), keepalive:true
  }).catch(() => {})
 }
 function draw() {
  cranes.forEach((link, i) => {
   const wish = queue[i % queue.length]
   if (wish) link.querySelector('img').src = '/wishes/c' + wish.color + '.webp'
  })
 }
 async function load() {
  const response = await fetch('/api/wishes/feed', {signal:AbortSignal.timeout(8000)})
  if (!response.ok) throw Error()
  const {items,total} = await response.json()
  const blocked = stored('blockedWishes'), seen = stored('openedCranes')
  queue = items.filter(w => !w.sample && !blocked.has(w.id) && w.body && /^[0-5]$/.test(w.color))
  if (!queue.length) throw Error()
  for (let i = queue.length - 1; i > 0; --i) {
   const j = Math.floor(Math.random() * (i + 1))
   ;[queue[i],queue[j]] = [queue[j],queue[i]]
  }
  queue.sort((a,b) => Number(seen.has(a.id)) - Number(seen.has(b.id)))
  // Give the three visible cranes distinct colors when the feed allows.
  const colors = new Set()
  for (let i = 0; i < Math.min(cranes.length,queue.length); ++i) {
   const j = queue.findIndex((w,k) => k >= i && !colors.has(w.color) && seen.has(w.id) === seen.has(queue[i].id))
   if (j > i) queue.splice(i,0,queue.splice(j,1)[0])
   colors.add(queue[i].color)
  }
  draw()
  if (Number.isSafeInteger(total) && total >= 0) {
   const next = [100,250,500,1000].find(n => n > total)
   count.textContent = total.toLocaleString('en-US') + (total === 1 ? ' wish' : ' wishes') +
    ' afloat' + (next ? '  ·  Help us reach ' + next.toLocaleString('en-US') : '  ·  We reached 1,000!')
  }
 }
 function prepare() {
  return pending ||= load().catch(() => { pending = null })
 }
 function reveal(index) {
  const wish = queue.splice(index % queue.length,1)[0]
  queue.push(wish)
  for (const el of [paper,message]) el.getAnimations().forEach(a => a.cancel())
  current = wish
  message.textContent = wish.body
  paper.style.backgroundImage = 'url(/wishes/p' + wish.color + '.webp)'
  paper.dataset.color = wish.color
  another.hidden = queue.length < 2
  if (!reader.open) reader.showModal()
  message.style.fontSize = ''
  let size = parseFloat(getComputedStyle(message).fontSize)
  while (message.scrollHeight > message.clientHeight && size > 15) {
   message.style.fontSize = --size + 'px'
  }
  unfold(wish)
  remember(wish)
 }
 async function unfold(wish) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const sprite = new Image()
  sprite.src = '/wishes/f' + wish.color + '.webp'
  // Skip the animation on slow connections instead of covering a note mid-read.
  paper.style.opacity = '0'
  const ready = await Promise.race([
   sprite.decode().then(() => true, () => false),
   new Promise(resolve => setTimeout(() => resolve(false), 320))
  ])
  if (current !== wish) return
  paper.style.opacity = ''
  if (!ready) return
  if (!reader.open || current !== wish) return
  const frames = Array.from({length:16}, (_,i) => {
   const n = 15-i
   return {backgroundImage:'url(' + sprite.src + ')', backgroundSize:'400% 400%',
    backgroundPosition:(n%4)*100/3 + '% ' + Math.floor(n/4)*100/3 + '%',
    transform:'rotate(-2deg) scale(' + (.72+i*.035) + ')'}
  })
  paper.animate(frames, {duration:720,easing:'steps(15,end)'})
  message.animate([{opacity:0},{opacity:0,offset:.8},{opacity:1}],800)
 }
 let waiting = false
 choices.forEach(link => link.addEventListener('click', async e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
  e.preventDefault()
  if (waiting) return
  waiting = true
  if (!queue.length) count.textContent = 'Finding a wish…'
  await prepare()
  waiting = false
  if (!queue.length) {
   count.textContent = 'We couldn’t reach the ocean. Try again or visit A Thousand Wishes.'
   return
  }
  if (section.getClientRects().length) reveal(Math.max(0,cranes.indexOf(link)))
 }))
 reader.querySelector('.wish-close').onclick = () => reader.close()
 reader.addEventListener('click', e => { if (e.target === reader) reader.close() })
 reader.onclose = () => { current = null; paper.style.opacity = ''; draw() }
 another.onclick = () => reveal(0)
 section.querySelector('details').addEventListener('toggle', e => {
  if (e.target.open) window.ianTrack?.('lesson_view', {experience:'wishes',placement:'home'})
 })
 if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
   if (entries.some(entry => entry.isIntersecting)) {
    observer.disconnect()
    prepare()
   }
  }, {rootMargin:'350px'})
  observer.observe(section)
 }
})()
