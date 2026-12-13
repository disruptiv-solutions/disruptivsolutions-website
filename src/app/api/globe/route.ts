import {initFirebaseAdmin} from '@/lib/firebase-admin';
import {createHash} from 'node:crypto';
import sharp from 'sharp';

export const maxDuration=30;
const gifts=()=>initFirebaseAdmin().adminDb?.collection('experiences/little-world/gifts');
const json=(body:object,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}});
const fail=(error:string,status=400)=>json({error},status);
const unavailable=()=>fail('Gift links are unavailable right now. Please try again later.',503);
const hash=(text:string)=>createHash('sha256').update(text).digest('hex');
const valid=(v:unknown):v is string=>typeof v==='string'&&/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(v);

export async function GET(req:Request){
  const id=new URL(req.url).searchParams.get('id');
  if(!valid(id))return fail('Invalid gift link.');
  try{
    const rows=gifts();
    if(!rows)return unavailable();
    const gift=(await rows.doc(id).get()).data();
    if(!gift)return fail('This gift is no longer available.',404);
    const {photo,plate,to,from,note}=gift;
    return json({photo,plate,to,from,note});
  }catch{return unavailable();}
}
async function mutate(req:Request){
  if(req.headers.get('origin')!==new URL(req.url).protocol+'//'+req.headers.get('host')||
     req.headers.get('content-type')!=='application/json')return fail('Request refused.',403);
  if(Number(req.headers.get('content-length'))>900000)return fail('Image too large.',413);
  const data=await req.json().catch(()=>null);
  if(!valid(data?.id)||!valid(data?.token))return fail('Invalid gift.');
  try{
    const rows=gifts();
    if(!rows)return unavailable();
    const ref=rows.doc(data.id),owner=hash(data.token);
    if(req.method==='DELETE'){
      const doc=await ref.get();
      if(!doc.exists)return json({removed:true});
      if(doc.get('owner')!==owner)return fail('Use the browser that created this link.',403);
      await ref.delete({lastUpdateTime:doc.updateTime});
      return json({removed:true});
    }
    const {plate,to,from,note}=data;
    if([plate,to,from,note].some((v,i)=>typeof v!=='string'||v.length>[32,30,30,180][i]||/[\u202a-\u202e\u2066-\u2069]/u.test(v)))return fail('Check the length of your message.');
    if(typeof data.photo!=='string'||data.photo.length>850000||!/^data:image\/(webp|png);base64,/.test(data.photo))return fail('Choose a smaller photo.');
    const key=process.env.OPENAI_API_KEY;
    if(!key)return unavailable();
    const ip=req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-real-ip')||'unknown';
    const quota=rows.parent!.collection('limits').doc(hash(ip));
    const allowed=await rows.firestore.runTransaction(async tx=>{
      const now=Date.now();
      const times:number[]=((await tx.get(quota)).get('times')||[]).filter((t:number)=>t>now-600000);
      if(times.length>=8)return false;
      tx.set(quota,{times:[...times,now]});return true;
    });
    if(!allowed)return fail('Please wait a few minutes before making another link.',429);
    const image=sharp(Buffer.from(data.photo.split(',')[1],'base64'),{limitInputPixels:640*640});
    const meta=await image.metadata();
    if(!['webp','png'].includes(meta.format||'')||meta.width!==640||meta.height!==640||(meta.pages||1)>1)return fail('Invalid image.');
    const cutout=await image.webp({quality:90}).toBuffer();
    const check=await sharp(cutout).flatten({background:'#eee4d9'}).jpeg().toBuffer();
    const response=await fetch('https://api.openai.com/v1/moderations',{
      method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:JSON.stringify({model:'omni-moderation-latest',input:[
        {type:'image_url',image_url:{url:'data:image/jpeg;base64,'+check.toString('base64')}},
        {type:'text',text:[plate,to,from,note].join(' ').trim()||'Snow globe'}
      ]}),signal:AbortSignal.timeout(15000)
    });
    const verdict=response.ok?(await response.json()).results?.[0]?.flagged:null;
    if(verdict===true)return fail('Please try another photo or message for your gift.',422);
    if(verdict!==false)return fail('We couldn’t check your gift. Nothing was shared.',503);
    await ref.create({owner,photo:'data:image/webp;base64,'+cutout.toString('base64'),plate,to,from,note,savedAt:Date.now()});
    return json({id:ref.id},201);
  }catch{return unavailable();}
}
export {mutate as POST,mutate as DELETE};
