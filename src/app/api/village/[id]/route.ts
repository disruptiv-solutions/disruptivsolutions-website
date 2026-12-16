import { initFirebaseAdmin } from '@/lib/firebase-admin'
import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto'
import sharp from 'sharp'
import { generate, openai, villageKey } from '../../../../../scripts/village/art.mjs'
import { locate, suggest } from '../../../../../scripts/village/location.mjs'
import { find } from '../../../../../scripts/village/search.mjs'
import { research } from '../../../../../scripts/village/research.mjs'

export const maxDuration = 300
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/
const valid = (v:unknown):v is string => typeof v==='string' && uuid.test(v)
const db = () => initFirebaseAdmin().adminDb?.doc('experiences/little-village')
const headers = {'Cache-Control':'private, no-store'}
const json = (value:object,status=200)=>Response.json(value,{headers,status})
const fail = (error:string,status=400)=>json({error},status)
const unavailable = ()=>fail('The studio is busy. Please try again shortly.',503)
type Context = {params:Promise<{id:string}>}
export async function GET(_:Request, context:Context){
  const {id}=await context.params
  if(!valid(id))return new Response(null,{status:404})
  try{
    const image=(await db()?.collection('homes').doc(id).get())?.get('art')
    if(!image)return new Response(null,{status:404})
    return new Response(new Uint8Array(image),{headers:{...headers,'Content-Type':'image/webp'}})
  }catch{return unavailable()}
}

// Bind the save capability to the studio output. Unsaved images stay in the browser.
function signature(id:string, image:string){
  return createHmac('sha256',villageKey()!).update('village:'+id+':'+image).digest('hex')
}
async function reserve(req:Request, action:string){
  const limits=db()!.collection('limits')
  const ip=req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-real-ip')||'unknown'
  const day=new Date().toISOString().slice(0,10)
  const prefix=day+'-'+action
  const total=limits.doc(prefix)
  const user=limits.doc(createHash('sha256').update(prefix+ip).digest('hex'))
  const [personal,global]=action==='find'?[15,150]:action==='suggest'?[250,15000]:action==='save'?[15,250]:[3,Number(process.env.VILLAGE_DAILY_LIMIT||50)]
  return limits.firestore.runTransaction(async tx=>{
    const [a,b]=await tx.getAll(user,total)
    const n=a.get('count')||0,m=b.get('count')||0
    if(n>=personal||m>=global)return false
    tx.set(user,{count:n+1})
    tx.set(total,{count:m+1})
    return true
  })
}
export async function POST(req:Request,context:Context){
  if((await context.params).id!=='run'||req.headers.get('origin')!==new URL(req.url).protocol+'//'+req.headers.get('host')||
    req.headers.get('content-type')!=='application/json')return fail('Request refused.',403)
  if(Number(req.headers.get('content-length'))>4000000)return fail('Choose a smaller photo.',413)
  const data=await req.json().catch(()=>null)
  const action=data?.action
  if(!['list','find','suggest','memory','generate','save'].includes(action))return fail('Unknown request.')
  try{
    const collection=db()?.collection('homes')
    if(!collection)return unavailable()
    if(action==='list'){
      const rows=await collection.where('listed','==',true).select('name','neighbor','created').get()
      const docs=rows.docs.map(d=>({id:d.id,name:d.get('name'),neighbor:d.get('neighbor'),created:d.get('created')}))
      if(valid(data.id)&&!docs.some(d=>d.id===data.id)){
        const d=await collection.doc(data.id).get()
        if(d.exists)docs.push({id:d.id,name:d.get('name'),neighbor:d.get('neighbor'),created:d.get('created')})
      }
      return json({homes:docs.sort((a,b)=>a.created-b.created).map(({id,name,neighbor})=>({id,name,neighbor}))})
    }
    if(!villageKey())return unavailable()
    if(action==='save'){
      const {job,image,name,neighbor,listed}=data
      if(typeof job!=='string'||typeof image!=='string'||image.length>1400000)return fail('Please create your home again.')
      const [id,mac]=job.split('.')
      if(!valid(id)||!/^[a-f0-9]{64}$/.test(mac)||!timingSafeEqual(Buffer.from(mac),Buffer.from(signature(id,image))))return fail('Please create your home again.')
      if(typeof name!=='string'||!/^[-\p{L} ’']{0,24}$/u.test(name))return fail('Use letters only for your home name.')
      const ref=collection.doc(id)
      const existing=await ref.get()
      if(existing.exists)return json({id,name:existing.get('name')})
      if(!await reserve(req,'save'))return fail('Please try again tomorrow.',429)
      if(name&&(await openai('moderations',{model:'omni-moderation-latest',input:name})).results?.[0]?.flagged!==false)return fail('Please choose a different name.')
      const beside=typeof neighbor==='string'&&(/^[1-9]$/.test(neighbor)||(valid(neighbor)&&(await collection.doc(neighbor).get()).get('listed')===true))?neighbor:null
      const title=name||'Winter Lane Cottage'
      await ref.create({name:title,listed:listed===true,neighbor:beside,created:Date.now(),art:Buffer.from(image.split(',')[1],'base64')})
      return json({id,name:title})
    }
    if(action==='find'||action==='suggest'){
      const q=String(data.address||'').trim()
      if(!/^\d[\p{L}0-9 .,’'\-]{4,135}$/u.test(q))return fail('Enter a street number, street, city and state. Leave out the unit.')
      if(!await reserve(req,action))return fail('Please upload an exterior or build from memory.',429)
      if(action==='suggest')return json({rows:await suggest(q).catch(()=>[])})
      const building=await locate(q)
      const result=await find(building.address,building.name).catch(()=>({photos:[],listing:null}))
      if(result.photos.length)return json({...result,photos:result.photos.map(p=>({...p,location:building.location}))})
      const draft=await research(building.address,result.listing).catch(()=>null)
      return json({...result,draft})
    }
    const memory=typeof data.memory==='string'?data.memory.trim():''
    if(action==='memory'&&(memory.length<8||memory.length>450))return fail('Describe the home in 8 to 450 characters.')
    if(action==='generate'&&(typeof data.photo!=='string'||!data.photo.startsWith('data:image/jpeg;base64,')))return fail('Choose an exterior photo.')
    if(!await reserve(req,'generate'))return fail('The studio has reached its daily limit. Please try again tomorrow.',429)
    const photo=action==='memory'?null:await sharp(Buffer.from(data.photo.split(',')[1],'base64'),{limitInputPixels:24000000}).rotate().resize(1280,1280,{fit:'inside',withoutEnlargement:true}).jpeg().toBuffer()
    const art=await generate(photo,photo?'':memory)
    const output=art.length<950000?art:await sharp(art).resize(760,760,{fit:'inside'}).webp({quality:80}).toBuffer()
    const image='data:image/webp;base64,'+output.toString('base64')
    const id=randomUUID()
    return json({image,job:id+'.'+signature(id,image)})
  }catch(e){
    if(e instanceof Error&&/^(Try another|The cutout)/.test(e.message))return fail(e.message)
    return unavailable()
  }
}
