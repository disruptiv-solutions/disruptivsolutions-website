import {addressMatcher} from './address.mjs'

const line=p=>[p.housenumber+' '+p.street,p.city,p.state+' '+p.postcode].join(', ')
const house=p=>p?.type==='house'&&p.countrycode==='US'&&p.housenumber&&p.street&&p.city&&p.state&&/^\d{5}$/.test(p.postcode)&&p.osm_id&&p.osm_type

async function lookup(q,english){
 const params=new URLSearchParams({q,limit:5,...(english?{lang:'en'}:{})})
 const r=await fetch('https://photon.komoot.io/api/?'+params,{signal:AbortSignal.timeout(4000)})
 if(!r.ok)return []
 return (await r.json()).features.map(f=>f.properties)
}

export async function suggest(q){
 const number=q.match(/^(\d+[a-z]?)\s+.{4,}/i)?.[1]
 if(!number)return []
 const rows=await lookup(q,false)
 const exact=rows.filter(p=>house(p)&&p.housenumber.toLowerCase()===number.toLowerCase()).map(line)
 if(exact.length)return [...new Set(exact)].slice(0,3)
 const streets=rows.filter(p=>p.city&&p.countrycode==='US'&&p.type==='street'&&p.name)
 return [...new Set(streets.map(p=>number+' '+[p.name,p.city,p.state].join(', ')))].slice(0,3)
}

export function resolveBuilding(address,primary,english){
 const matches=addressMatcher(address)
 const match=[...primary,...english].find(p=>house(p)&&matches(line(p)))
 if(!match)return {address}
 // A street or ZIP match alone must never authorize changing the city.
 const same=p=>house(p)&&p.osm_id===match.osm_id&&p.osm_type===match.osm_type&&
  p.housenumber===match.housenumber&&p.street===match.street&&p.postcode===match.postcode&&p.state===match.state
 const best=primary.find(same)||match
 const name=best.osm_value==='apartments'?best.name:undefined
 if(best.city===match.city&&!name)return {address}
 return {address:line(best),name,location:[name,best.city,best.state].filter(Boolean).join(', ')}
}
export async function locate(q){
 const [primary,english]=await Promise.all([false,true].map(lang=>lookup(q,lang).catch(()=>[])))
 return resolveBuilding(q,primary,english)
}
