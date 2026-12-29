import { createHash } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

const service='https://ian-mcdonald-ai-preview.disruptivsolutions.chatgpt.site'
export function mailchimpId(email) {
  return createHash('md5').update(email).digest('hex')
}

// Each server instance uses the same fixed-window counters. Firestore applies
// the increment atomically and returns the new count in the same request.
export async function increment(env, bucket, expires, database) {
  const project=JSON.parse(env.FIREBASE_SERVICE_ACCOUNT_KEY).project_id
  const root='projects/'+project+'/databases/(default)/documents/ianFormLimits/'
  const name=root+bucket
  const result=await database(env,':commit',{writes:[{
    update:{name,fields:{expires:{integerValue:String(expires)}}},
    updateMask:{fieldPaths:['expires']},
    updateTransforms:[{fieldPath:'hits',increment:{integerValue:'1'}}]
  }]})
  const count=Number(result.data?.writeResults?.[0]?.transformResults?.[0]?.integerValue)
  if(!Number.isSafeInteger(count)||count<1)throw Error('Counter unavailable')
  if(count===1 && Math.random()<0.07) {
    env.background((async()=>{
      const expired=await database(env,':runQuery',{structuredQuery:{
        from:[{collectionId:'ianFormLimits'}],select:{fields:[{fieldPath:'__name__'}]},
        where:{fieldFilter:{field:{fieldPath:'expires'},op:'LESS_THAN',value:{integerValue:String(Math.floor(Date.now()/1000))}}},
        limit:80
      }})
      const writes=(expired.data||[]).map(row=>row.document?.name)
        .filter(n=>n?.startsWith(root)).map(n=>({delete:n}))
      if(writes.length)await database(env,':commit',{writes})
    })().catch(()=>{}))
  }
  return count
}

// The existing archive cache and intake records remain in D1. Feedback
// uses the existing private integration. Never forward browser credentials.
export async function bridge(req,path) {
  const post=path==='/api/intake'||path==='/api/feedback'
  if(!post && !['/api/newsletter-archive','/api/newsletter-archive/status'].includes(path))return new Response(null,{status:404})
  if(req.method!==(post?'POST':'GET'))return new Response(null,{status:405})
  const headers={accept:'application/json'}
  let body
  if(post){
    if(req.headers.get('origin')!==new URL(req.url).origin || !/^application\/json(?:;|$)/i.test(req.headers.get('content-type')||''))return Response.json({error:'Use the website form.'},{status:403})
    body=await req.text()
    if(body.length>35000)return Response.json({error:'Please shorten your answers.'},{status:413})
    headers.origin=service
    headers['content-type']='application/json'
  }
  const r=await fetch(service+path,{method:req.method,headers,body,redirect:'error',cache:'no-store',signal:AbortSignal.timeout(55000)})
  if(!r.headers.get('content-type')?.includes('application/json'))throw Error('Service unavailable')
  return new Response(r.body,{status:r.status,headers:{'Content-Type':'application/json','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}})
}
export async function archive() {
  const r=await fetch(service+'/api/newsletter-archive',{cache:'no-store',redirect:'error',signal:AbortSignal.timeout(20000)})
  if(!r.ok)throw Error('Archive unavailable')
  return (await r.json()).entries
}
export const assets={async fetch(req){
  const path=new URL(req.url).pathname
  if(path==='/')return new Response(await readFile(join(process.cwd(),'public/ian-v2/index.html')),{headers:{'Content-Type':'text/html; charset=utf-8'}})
  if(path==='/village/0.webp')return new Response(await readFile(join(process.cwd(),'public/village/0.webp')),{headers:{'Content-Type':'image/webp'}})
  return new Response('Not found',{status:404})
}}
