import {addressMatcher} from './address.mjs'

export function isCommunityPage(url){
 const {hostname,pathname:path}=new URL(url)
 switch(hostname){
  case 'www.apartments.com':return /^\/(?:es\/)?[^/]+\/[a-z0-9]{6,10}\/?$/i.test(path)
  case 'www.zillow.com':return path.startsWith('/apartments/')
  case 'www.homes.com':return path.startsWith('/property/')
  case 'www.redfin.com':return path.includes('/apartment/')
  default:return false
 }
}

export function gallery(html,address){
 const matches=addressMatcher(address)
 const title=html.match(/<title[^>]*>([^<]+)/i)?.[1]||''
 const description=html.match(/<meta name="description" content="([^"]+)/i)?.[1]||''
 if(!matches(title)&&!matches(description))return null
 const hero=html.match(/<meta[^>]+(?:property|name)=["']og:image["'][^>]*content=["']([^"']+)/i)?.[1]
 if(!hero)return []
 const number=address.trim().split(/\s/)[0].toLowerCase()
 const ranked=new Map([[hero,2]])
 // Only use photos sharing the property's slug, excluding adjacent buildings.
 const slug=hero.split('/').pop().match(/^(.+?-[a-z]{2})-(?:primaryphoto|aerial|buildingphoto|[^/]+\.jpg)/i)?.[1]
 if(slug){
  for(const [url] of html.matchAll(/https:\/\/(?:images1\.apartments|imagescdn\.homes)\.com\/i2\/[\w-]+\/\d+\/[\w.-]+\.jpg(?:\?p=\d+)?/g)){
   const filename=url.split('/').pop()
   if(!filename.startsWith(slug+'-'))continue
   const label=filename.slice(slug.length+1).toLowerCase()
   const labeled=label.match(/^(\d{3,6})-/)?.[1]
   if(labeled&&labeled!==number)continue
   if(/floor|plan|bedroom|interior|kitchen|lobby|pool|gym|picnic|trail|gazebo|parking|volleyball/.test(label))continue
   if(labeled===number)ranked.set(url,0)
   else if(/exterior|facade|building-front|front-view|street-view|waterfront|main-entry/.test(label))ranked.set(url,1)
   else if(/buildingphoto/.test(label))ranked.set(url,4)
  }
 }
 for(const [url] of html.matchAll(/https:\/\/images\.homes\.com\/listings\/[^" <>]+?-buildingphoto-\d+\.jpg/g)){
  if(url.split('/').pop().split('-buildingphoto')[0]===hero.split('/').pop().split('-primaryphoto')[0])ranked.set(url,3)
 }
 return [...ranked].sort((a,b)=>a[1]-b[1]).map(([url])=>url).slice(0,5)
}
