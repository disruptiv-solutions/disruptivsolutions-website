(()=>{
 const page=document.getElementById('archivePage')
 const $=s=>page.querySelector(s)
 const browse=$('#arBrowse'),read=$('#arRead'),query=$('#arQuery'),rows=$('#arRows'),more=$('#arMore')
 const types={all:'All',notes:'Launch & Learn',brief:'AI briefs','launchbox-weekly':'LaunchBox Weekly',newsletter:'Long reads'}
 const labels={...types,brief:'AI brief',newsletter:'Long read'}
 const esc=str=>String(str??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const ext=(url,text)=>/^https:\/\/[^\s]+$/.test(url)?'<a class="lh-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(text)+' ↗</a>':esc(text)
 const kind=e=>e.id.split('/')[0]
 const pretty=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'})
 const date=e=>'<time datetime="'+esc(e.day)+'">'+pretty.format(new Date(e.day+'T00:00:00Z'))+'</time>'
 const tag=e=>'<span class="arTag">'+labels[kind(e)]+'</span>'
 const meta=e=>'<div class="arMeta">'+tag(e)+date(e)+'</div>'
 const short=t=>t.length<=127?t:t.slice(0,125).replace(/\s+\S*$/,'')+'…'
 const p=v=>'<p>'+esc(v)+'</p>'
 const heading=v=>'<h2>'+esc(v)+'</h2>'
 const plain=v=>String(v).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim()
 let entries,loading,filter='all',limit=8,last,results=[],origin
 function list(){
  const terms=plain(query.value).split(' ')
  results=entries.filter(e=>(filter==='all'||filter===kind(e))&&terms.every(t=>e.search.includes(t)))
  for(const b of page.querySelectorAll('[data-filter]'))b.setAttribute('aria-pressed',String(b.dataset.filter===filter))
  const visible=results.slice(0,limit)
  $('#arCount').textContent=results.length===0?'No matches. Try another word or category.':'Showing '+visible.length+' of '+results.length+(results.length===1?' entry':' entries')
  rows.innerHTML=visible.map(e=>'<a href="#'+esc(e.id)+'" class="arRow">'+meta(e)+'<div><h3>'+esc(e.title)+'</h3>'+p(short(e.intro))+'</div><span aria-hidden="true">→</span></a>').join('')||'<button class="lh-link" data-clear>Clear search and filters</button>'
  more.hidden=visible.length>=results.length
 }
 function initialize(data){
  entries=data.map(e=>({...e,search:plain([labels[kind(e)],e.title,e.day,pretty.format(new Date(e.day+'T00:00:00Z')),e.intro,e.prompt,e.check,...(e.stories||[]).flatMap(s=>[s.headline,s.summary,s.source,s.tag]),...(e.highlights||[]).flatMap(s=>[s.headline,s.blurb,s.whatItMeansForYou]),...(e.links||[]).map(s=>s.label),...(e.body||[]).map(s=>s[1]),...Object.values(e.tool||{})].join(' '))}))
  const e=entries.find(e=>e.prompt)
  $('#arPick').innerHTML='<a class="arFeatured" href="#'+esc(e.id)+'"><span class="arTape">Try this prompt</span>'+meta(e)+'<h2>'+esc(e.title)+'</h2>'+p(e.intro.split('. ')[0]+'.')+'<span class="lh-link">Read the note →</span><img src="/assets/learn-crane.webp" alt="" width="440" height="440"></a>'
  $('.arFilters').innerHTML=Object.entries(types).map(([k,t])=>'<button type="button" data-filter="'+k+'">'+esc(t)+'</button>').join('')
  list()
 }
 function article(e){
  if(e.prompt)return '<div class="arPrompt">'+heading('Try this prompt')+'<blockquote>'+esc(e.prompt)+'</blockquote><div class="arActions"><button class="btn" data-copy="prompt">Copy prompt</button><span role="status"></span></div></div>'+heading('Check the result')+p(e.check)+ext(e.video,'Watch the original session')
  if(e.stories)return e.stories.map(s=>'<div class="arStory"><span class="arTag">'+esc(s.tag)+'</span>'+heading(s.headline)+p(s.summary)+ext(s.link,s.source||'Original post')+'</div>').join('')+
    (e.tool?'<div class="arPrompt"><span class="arTag">Tool of the day</span>'+heading(e.tool.name)+p(e.tool.description)+p(e.tool.verdict)+ext(e.tool.link,'See the tool')+'</div>':'')+(e.links.length?heading(e.links.every(l=>l.url)?'Quick links':'Also in this issue')+'<ul>'+e.links.map(l=>'<li>'+ext(l.url,l.label)+'</li>').join('')+'</ul>':'')
  if(e.highlights)return e.highlights.map(h=>'<div class="arStory">'+heading(h.headline)+p(h.blurb)+(h.whatItMeansForYou?'<p><strong>What it means for you</strong> '+esc(h.whatItMeansForYou)+'</p>':'')+'</div>').join('')+ext('https://www.launchbox.space/','Visit LaunchBox')
  return e.body.map(([t,value],i)=>t==='li'?(e.body[i-1]?.[0]==='li'?'':'<ol>')+'<li>'+esc(value)+'</li>'+(e.body[i+1]?.[0]==='li'?'':'</ol>'):t==='h2'?heading(value):t==='code'?'<pre style="white-space:pre-wrap">'+esc(value)+'</pre>':p(value)).join('')+(e.original?'<p>'+ext(e.original,'Original issue')+'</p>':'')+'<a class="lh-link" href="mailto:ian@ianmcdonald.ai">Reply to Ian ↗</a>'
 }
 function showEntry(e){
  if(!e){read.innerHTML='<h1 tabindex="-1" class="ian-title">Issue unavailable</h1><a href="#newsletter-directory" class="lh-link">Browse the archive</a>';return}
  const pool=results.includes(e)?results:entries,i=pool.indexOf(e)
  const next=(a,label)=>a?'<a class="lh-link" href="#'+esc(a.id)+'">'+label+'<b>'+esc(a.title)+'</b></a>':''
  read.innerHTML='<div class="arBar"><a class="lh-link" href="#newsletter-directory">← All notes and issues</a><div class="arActions"><button class="lh-link" data-copy="url">Copy link</button><span role="status"></span></div></div>'+
    '<article>'+meta(e)+'<h1 class="ian-title" tabindex="-1">'+esc(e.title)+'</h1><div class="arBy">By Ian McDonald'+(e.week?' · '+esc(e.week):'')+'</div><p class="arIntro">'+esc(e.intro)+'</p>'+article(e)+'</article>'+
    '<div class="arNext">'+next(pool[i-1],'← Newer')+next(pool[i+1],'Older →')+'</div><a class="lh-link" href="#newsletter-directory">Browse the archive</a>'
 }
 function jump(el){el.focus({preventScroll:true});el.scrollIntoView({block:'start'})}
 // The bundled issues render immediately. Newly published entries come from the Site's persistent cache.
 let baseline=[],inflight,refreshAt=0,revision=''
 function refresh(){
  if(inflight)return inflight
  if(page.hidden||Date.now()<refreshAt)return Promise.resolve()
  refreshAt=Date.now()+120000
  inflight=(async()=>{
   const response=await fetch('/api/newsletter-archive',{cache:'no-store',signal:AbortSignal.timeout(21000)})
   if(!response.ok)return
   const {entries:latest,healthy}=await response.json()
   if(!Array.isArray(latest))return
   if(healthy)refreshAt=Date.now()+900000
   const next=JSON.stringify(latest)
   if(next===revision)return
   const merged=new Map(baseline.map(e=>[e.id,e]))
   for(const e of latest)merged.set(e.id,e)
   const active=window.ianPageKey()
   const previous=entries?.find(e=>e.id===active)
   const returnTo=origin?.getAttribute('href')
   const focus=document.activeElement
   const keep=page.contains(focus)?focus.dataset.filter||focus.getAttribute('href'):null
   initialize([...merged.values()].sort((a,b)=>b.day.localeCompare(a.day)))
   revision=next
   if(returnTo)origin=Array.from(browse.querySelectorAll('a')).find(a=>a.getAttribute('href')===returnTo)
   if(keep&&!focus.isConnected)Array.from(browse.querySelectorAll('button,a')).find(a=>a.dataset.filter===keep||a.getAttribute('href')===keep)?.focus({preventScroll:true})
   const now=entries.find(e=>e.id===active)
   if(!page.hidden&&!read.hidden&&last===active&&JSON.stringify(now)!==JSON.stringify(previous)){
    showEntry(now)
    document.title=(now?.title||'Issue unavailable')+' · Ian McDonald AI'
   }
  })().catch(()=>{}).finally(()=>{inflight=null})
  return inflight
 }
 setInterval(()=>{if(entries&&!page.hidden&&!document.hidden)refresh()},60000)
 document.addEventListener('visibilitychange',()=>{if(entries&&!document.hidden)refresh()})


 async function route(){
  if(page.hidden){last='';origin=null;return}
  const k=window.ianPageKey()
  const signup=k==='newsletter-directory/subscribe'
  const index=k==='newsletter-directory'||signup
  browse.hidden=!index;read.hidden=index
  if(!entries){
   $('#arCount').textContent='Loading issues…'
   try{loading??=import('./archive-data.js').then(m=>{baseline=m.default;initialize(baseline)});await loading}
   catch{loading=null;const target=index?$('#arCount'):read;target.innerHTML='The archive couldn’t load. <button class="lh-link" data-retry>Try again</button>';return}
  }
  if(page.hidden||window.ianPageKey()!==k)return
  if(!index&&!entries.some(x=>x.id===k)){
   read.textContent='Looking up this issue…'
   await refresh()
   if(page.hidden||window.ianPageKey()!==k)return
   last=''
  }else refresh()
  const e=entries.find(x=>x.id===k)
  document.title=(index?'Newsletter archive':e?.title||'Issue unavailable')+' · Ian McDonald AI'
  if(!index&&last!==k)showEntry(e)
  if(index&&last===k&&!signup)window.scrollTo(0,0)
  if(signup){$('#arEmail').focus({preventScroll:true});$('#arSubscribe').scrollIntoView({block:'center'})}
  else if(index&&origin&&origin.isConnected){origin.focus({preventScroll:true});origin.scrollIntoView({block:'center'});origin=null}
  else if(last!==k){window.scrollTo(0,0);(index?browse:read).querySelector('h1')?.focus({preventScroll:true})}
  last=k
 }
 query.addEventListener('input',()=>{limit=8;if(entries)list()})
 more.onclick=()=>{const first=limit;limit+=8;list();rows.children[first]?.focus()}
 $('#arJump').onclick=()=>jump($('.arCatalog h2'))
 page.addEventListener('click',async ev=>{
  const a=ev.target.closest('a.arRow,a.arFeatured')
  if(a)origin=a
  const b=ev.target.closest('button')
  if(!b)return
  if(b.hasAttribute('data-retry')){route();return}
  if(b.dataset.filter){filter=b.dataset.filter;limit=8;list()}
  if(b.hasAttribute('data-clear')){query.value='';filter='all';limit=8;list();query.focus()}
  if(b.dataset.copy){
   const prompt=b.dataset.copy==='prompt'
   const text=prompt?read.querySelector('blockquote').textContent:location.origin+'/'+window.ianPageKey()
   try{await navigator.clipboard.writeText(text);if(prompt)window.ianTrack?.('prompt_copy',{resource_type:'prompt'});b.nextElementSibling.textContent=prompt?'Prompt copied.':'Link copied.'}
   catch{if(prompt){const r=document.createRange();r.selectNodeContents(read.querySelector('blockquote'));getSelection().removeAllRanges();getSelection().addRange(r);b.nextElementSibling.textContent='Selected. Choose Copy.'}else b.nextElementSibling.textContent=text}
  }
 })
 addEventListener('archivevisit',route);addEventListener('hashchange',()=>{if(page.hidden)route()});route()
})()
