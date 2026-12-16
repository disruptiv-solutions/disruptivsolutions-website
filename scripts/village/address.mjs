const aliases={avenue:'ave',street:'st',road:'rd',drive:'dr',court:'ct',boulevard:'blvd',place:'pl',lane:'ln',circle:'cir',highway:'hwy',parkway:'pkwy',terrace:'ter',north:'n',south:'s',east:'e',west:'w',northeast:'ne',northwest:'nw',southeast:'se',southwest:'sw'}
const states='alabama alaska arizona arkansas california colorado connecticut delaware florida georgia hawaii idaho illinois indiana iowa kansas kentucky louisiana maine maryland massachusetts michigan minnesota mississippi missouri montana nebraska nevada new_hampshire new_jersey new_mexico new_york north_carolina north_dakota ohio oklahoma oregon pennsylvania rhode_island south_carolina south_dakota tennessee texas utah vermont virginia washington west_virginia wisconsin wyoming district_of_columbia'.split(' ')
const codes='al ak az ar ca co ct de fl ga hi id il in ia ks ky la me md ma mi mn ms mo mt ne nv nh nj nm ny nc nd oh ok or pa ri sc sd tn tx ut vt va wa wv wi wy dc'.split(' ')
const tokens=text=>text.toLowerCase().match(/[a-z0-9]+/g)||[]
const normalized=words=>words.map(w=>aliases[w]||w)
const contains=(all,part)=>all.some((_,i)=>part.every((w,j)=>w===all[i+j]))
export function addressMatcher(address){
 const words=tokens(address)
 const zip=/^\d{5}$/.test(words.at(-1))?words.pop():null
 const state=states.findIndex(s=>(' '+words.join('_')).endsWith('_'+s))
 const code=state>=0?codes[state]:codes.includes(words.at(-1))?words.at(-1):null
 if(code)words.splice(-(state>=0?states[state].split('_').length:1))
 // Keep lettered streets intact. Redfin puts the city before the street.
 const explicitCity=address.split(',')[1]?.trim()
 const cityWords=explicitCity&&words.join(' ').endsWith(' '+tokens(explicitCity).join(' '))?tokens(explicitCity).length:1
 const city=words.length>=3?normalized(words.splice(-cityWords)):null
 const street=normalized(words)
 return text=>{
  const raw=tokens(text)
  const parts=normalized(raw)
  if(street.length<2||!contains(parts,street))return false
  if(zip&&raw.some(w=>/^\d{5}$/.test(w)&&w!==street[0])&&!raw.includes(zip))return false
  if(code&&!raw.includes(code)&&!contains(raw,states[codes.indexOf(code)].split('_'))&&!(zip&&raw.includes(zip)))return false
  if(city&&!contains(parts,city))return false
  return true
 }
}
