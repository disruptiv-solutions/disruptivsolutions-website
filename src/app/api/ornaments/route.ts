import { initFirebaseAdmin } from '@/lib/firebase-admin';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { FieldPath } from 'firebase-admin/firestore';

export const maxDuration=30;
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const fail=(error:string,status=400)=>json({error},status);
const unavailable=()=>fail('The tree is resting. Please try again in a moment.',503);
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
const tree=()=>initFirebaseAdmin().adminDb?.collection('experiences/ornament-tree/ornaments');

export async function GET(req:Request){
  const rows=tree();
  if(!rows)return unavailable();
  const params=new URL(req.url).searchParams;
  const id=params.get('id'),after=params.get('after');
  try{
    if(id){
      if(!uuid.test(id))return fail('Invalid ornament.');
      const doc=await rows.doc(id).get();
      return doc.exists?json({photo:doc.get('photo'),listed:doc.get('created')!==undefined}):fail('Ornament removed.',404);
    }
    // An explicit tie-breaker keeps the cursor usable even after an ornament is removed.
    let query=rows.orderBy('created','desc').orderBy(FieldPath.documentId(),'desc').select('thumb','created');
    if(after){
      const [key,time,...rest]=after.split('.');
      if(!uuid.test(key)||rest.length)return fail('Invalid page.');
      if(time===undefined){
        const cursor=await rows.doc(key).get();
        if(cursor.exists&&cursor.get('created')!==undefined)query=query.startAfter(cursor);
      }else{
        if(!/^\d{1,14}$/.test(time))return fail('Invalid page.');
        query=query.startAfter(Number(time),key);
      }
    }
    const [page, total] = await Promise.all([
      query.limit(10).get(),
      after ? undefined : rows.where('created', '>', 0).count().get().then(snapshot => snapshot.data().count).catch(() => undefined),
    ]);
    const docs=page.docs;
    return json({total,items:docs.slice(0,9).map(d=>({id:d.id,thumb:d.get('thumb')})),next:docs.length>9?docs[8].id+'.'+docs[8].get('created'):null});
  }catch{return unavailable();}
}

async function mutate(req:Request){
  if(req.headers.get('origin')!==new URL(req.url).protocol+'//'+req.headers.get('host')||req.headers.get('content-type')!=='application/json')return fail('Request refused.',403);
  if(Number(req.headers.get('content-length'))>900000)return fail('Image too large.',413);
  const data=await req.json().catch(()=>null);
  if(!data||!uuid.test(data.id)||!uuid.test(data.token))return fail('Invalid ornament.');
  const rows=tree();
  if(!rows)return unavailable();
  const ref=rows.doc(data.id),owner=hash(data.token);
  try{
    if(req.method==='DELETE'||req.method==='PATCH'){
      const doc=await ref.get();
      if(doc.get('owner')!==owner)return fail('Use the browser you hung it from.',403);
      if(req.method==='PATCH'){
        // Only the owner can list an already moderated, immutable cutout.
        if(doc.get('created')===undefined)await ref.update({created:Date.now()},{lastUpdateTime:doc.updateTime});
        return json({id:ref.id});
      }
      await ref.delete({lastUpdateTime:doc.updateTime});
      return json({removed:true});
    }
    if(typeof data.photo!=='string'||data.photo.length>850000||!/^data:image\/(webp|png);base64,/.test(data.photo))return fail('Choose another photo.');
    const source=sharp(Buffer.from(data.photo.split(',')[1],'base64'),{limitInputPixels:640*640});
    const info=await source.metadata();
    if(!['png','webp'].includes(info.format||'')||info.width!==640||info.height!==640||!info.hasAlpha||info.pages&&info.pages>1)return fail('Invalid cutout.');
    const key=process.env.OPENAI_API_KEY;
    if(!key)return unavailable();
    // Limit moderation costs per source without storing the visitor's IP address.
    const ip=req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-real-ip')||'unknown';
    const quota=rows.parent!.collection('limits').doc(hash(ip));
    const allowed=await rows.firestore.runTransaction(async tx=>{
      const now=Date.now();
      const times:number[]=((await tx.get(quota)).get('times')||[]).filter((t:number)=>t>now-600000);
      if(times.length>=8)return false;
      tx.set(quota,{times:[...times,now]});return true;
    });
    if(!allowed)return fail('Take a few minutes before hanging another ornament.',429);
    const cutout=await source.webp({quality:88}).toBuffer();
    const check=await sharp(cutout).flatten({background:'#eee4d9'}).jpeg().toBuffer();
    const response=await fetch('https://api.openai.com/v1/moderations',{
      method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify({model:'omni-moderation-latest',input:[{type:'image_url',image_url:{url:'data:image/jpeg;base64,'+check.toString('base64')}}]}),
      signal:AbortSignal.timeout(15000)
    });
    const verdict=response.ok?(await response.json()).results?.[0]?.flagged:null;
    if(verdict===true)return fail('Please pick a photo suitable for a public holiday tree.',422);
    if(verdict!==false)return fail('We couldn’t check this photo. Your ornament is still private. Try again later.',503);
    const photo='data:image/webp;base64,'+cutout.toString('base64');
    const thumb='data:image/webp;base64,'+(await sharp(cutout).resize(180).webp().toBuffer()).toString('base64');
    // Firestore orderBy('created') excludes unlisted links, which have no such field.
    const time=data.visibility==='link'?{savedAt:Date.now()}:{created:Date.now()};
    await ref.create({photo,thumb,owner,...time});
    return json({id:ref.id},201);
  }catch{return unavailable();}
}
export {mutate as POST,mutate as PATCH,mutate as DELETE};
