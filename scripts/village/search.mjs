import {gallery,isCommunityPage} from './gallery.mjs'
import {addressMatcher} from './address.mjs'
import {openai,inspect} from './art.mjs'
import sharp from 'sharp'
const pages=['www.homes.com','www.realtor.com','www.redfin.com','www.apartments.com','www.zillow.com','www.ezhomesearch.com','www.umovefree.com','www.trulia.com']
const images=['imagescdn.homes.com','images.homes.com','ap.rdcpix.com','ssl.cdn-redfin.com','images1.apartments.com','photos.zillowstatic.com','images.ezhomesearch.com','picturescdn.alndata.com']
function allowed(value,hosts){
 try{const u=new URL(value);return u.protocol==='https:'&&!u.port&&!u.username&&!u.password&&hosts.includes(u.hostname)}catch{return false}
}
async function download(url,type,limit){
 const res=await fetch(url,{redirect:'error',signal:AbortSignal.timeout(8500)})
 if(!res.ok||!res.headers.get('content-type')?.startsWith(type))throw Error()
 let size=0
 const parts=[]
 for await(const part of res.body){
  if((size+=part.length)>limit)throw Error()
  parts.push(part)
 }
 return Buffer.concat(parts)
}
export async function find(address,community){
 const r=await openai('responses',{model:'gpt-6.3-astra',store:false,reasoning:{effort:'low'},
 tools:[{type:'web_search',search_content_types:['image','text'],image_settings:{max_results:8,caption:true}}],
 include:['web_search_call.results'],input:'Find exterior photos at this exact US address only. Search real estate listing pages as well as images. For apartments identify the community name, then search for its exact Apartments.com property page by name and return that link. Use Homes.com, Realtor.com, Apartments.com, Zillow and Redfin. No people or owner data. Return a brief list of source URLs. Address data: '+JSON.stringify({address,community})})
 const results=r.output.flatMap(o=>o.results||[])
 const matches=addressMatcher(address)
 const citations=r.output.flatMap(o=>o.content||[]).flatMap(x=>x.annotations||[]).map(x=>x.url)
 const candidates=new Map()
 for(const x of results){
  if(allowed(x.image_url,images)&&allowed(x.source_website_url,pages)&&matches(x.caption+' '+x.source_website_url))candidates.set(x.image_url,x.source_website_url)
 }
 const links=[...new Set([...results.map(x=>x.url||x.source_website_url),...citations]
  .filter(u=>allowed(u,pages)).map(u=>new URL(u).origin+new URL(u).pathname))]
 const named=links.filter(isCommunityPage).sort((a,b)=>Number(!a.startsWith('https://www.apartments.com/'))-Number(!b.startsWith('https://www.apartments.com/')))
 const listings=[...new Set([...named.slice(0,4),...links.filter(matches).slice(0,5)])]
 const galleries=await Promise.allSettled(listings.map(async url=>{
  const html=(await download(url,'text/html',4000000)).toString()
  return gallery(html,address)?.filter(u=>allowed(u,images))||null
 }))
 const ordered=new Map()
 for(let j=0;j<5;j++)galleries.forEach((g,i)=>{if(g.value?.[j])ordered.set(g.value[j],listings[i])})
 for(const [url,source] of candidates)if(!ordered.has(url))ordered.set(url,source)
 const items=await Promise.allSettled([...ordered].slice(0,9).map(async ([url,source])=>{
  const data=await sharp(await download(url,'image/',8000000),{limitInputPixels:32000000}).rotate().resize(1080,850,{fit:'inside',withoutEnlargement:true}).jpeg().toBuffer()
  return {data,source,label:new URL(url).pathname.split('/').pop()}
 }))
 const photos=items.filter(x=>x.value).map(x=>x.value)
 if(!photos.length)return {photos:[],listing:listings.find((_,i)=>Array.isArray(galleries[i].value))||null}
 const {indices}=await inspect(photos.map(x=>x.data),'Select clear, distinct exterior photos of this property, front view first. These are address-checked listing pages. For an apartment property prefer a clear residential tower or facade labeled with its street number, even from across a lawn or waterfront. Skip amenities without a substantial visible building. Exclude photos of interiors, maps, people, duplicates, floor plans, unclear or unrelated images. Return up to four zero-based photo indices as {"indices":[0]}. If unsure return an empty array. Address and indexed sources: '+JSON.stringify([address,community,photos.map(x=>[x.source,x.label])]))
 const selected=[...new Set(indices)].filter(i=>Number.isInteger(i)&&photos[i]).slice(0,4).map(i=>({source:photos[i].source,photo:'data:image/jpeg;base64,'+photos[i].data.toString('base64')}))
 return {photos:selected,listing:photos[0].source}
}
