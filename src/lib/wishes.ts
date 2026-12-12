import {createHash, randomUUID} from 'node:crypto';
import { FieldValue, type DocumentData, type DocumentReference } from 'firebase-admin/firestore';

const json=(data:unknown,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store'}});
const fail=(error:string,status=400)=>json({error},status);
const valid=(id:unknown):id is string=>typeof id==='string' && /^[a-z0-9-]{1,40}$/.test(id);
function visible(w:DocumentData) {
  return {id:w.id,body:w.body,color:w.color,opens:w.opens,sample:Number(w.owner==='editor')};
}
export async function wishes(root:DocumentReference, action:string, url:URL, raw?:string) {
  const rows=root.collection('wishes');
  const db=root.firestore;
  const id=url.searchParams.get('id');
  // Read both queries at one snapshot. Legacy visible records may lack a
  // hidden flag. A hidden starter has already been excluded from the count.
  const publicTotal=()=>db.runTransaction(async tx=>{
    const count=await tx.get(rows.where('owner','!=','editor').count());
    const flagged=await tx.get(rows.where('hidden','!=',0).select('owner','hidden'));
    return count.data().count-flagged.docs.filter(doc=>{
      const w=doc.data();
      return w.hidden && w.owner!==undefined && w.owner!=='editor';
    }).length;
  },{readOnly:true});
  if(action==='total')return json({total:await publicTotal()});
  if(action==='feed'){
    const cursor=Number(url.searchParams.get('before'))||Number.MAX_SAFE_INTEGER;
    const items=[];
    let before=cursor;
    while(items.length<25){
      const snap=await rows.where('seq','<',before).orderBy('seq','desc').limit(25).get();
      for(const doc of snap.docs){
        const w=doc.data();
        before=w.seq;
        if(!w.hidden)items.push({...visible(w),seq:w.seq});
      }
      if(snap.size<25)break;
    }
    const total=url.searchParams.has('before')?undefined:await publicTotal().catch(()=>undefined);
    return json({items:items.slice(0,24),next:items.length>24?items[23].seq:null,total});
  }
  if(action==='wish'){
    const w=valid(id)?(await rows.doc(id).get()).data():null;
    return w&&!w.hidden?json(visible(w)):fail('This crane is no longer available.',404);
  }
  let data;
  try {data=JSON.parse(raw||'');} catch {return fail('Please reload the page.');}
  if(typeof data?.token!=='string'||!/^[-a-f0-9]{36}$/.test(data.token))return fail('Please reload the page.');
  const owner=Array.from(createHash('sha256').update(data.token).digest()).join('-');
  if(action==='gallery'){
    const ids=data.ids;
    if(!Array.isArray(ids)||!ids.length||ids.length>24||!ids.every(valid))return fail('Invalid gallery selection.');
    const docs=await db.getAll(...Array.from(new Set<string>(ids),key=>rows.doc(key)));
    return json({wishes:docs.flatMap(doc=>{
      const w=doc.data();
      return w&&!w.hidden?[visible(w)]:[];
    })});
  }
  if(action==='open'&&valid(id)){
    const ref=rows.doc(id);
    await db.runTransaction(async tx=>{
      const w=(await tx.get(ref)).data();
      if(w&&!w.hidden&&w.owner!=='editor'&&w.owner!==owner)tx.update(ref,{opens:FieldValue.increment(1)});
    });
    return json({ok:true});
  }
  if(action!=='new')return fail('Unknown crane.');
  const body=typeof data.body==='string'?data.body.normalize('NFKC').replace(/\s+/gu,' ').trim():''
  if(!body||body.length>140||!Number.isInteger(data.color)||data.color<0||data.color>5)return fail('Write a wish of up to 140 characters.')
  if(/(@|https?:|www\.|[\w-]+\.[a-z]{2,}|(?:\d\D*){7}|[<>\p{Cc}\p{Cf}]|\b(?:buy now|promo code|use my code|subscribe to my|follow me on)\b)/iu.test(body))return fail('Leave out ads, links, handles and contact information.')
  const rate=root.collection('rates').doc(owner);
  const recent=(doc:DocumentData|undefined):number[] =>
    (doc?.times||[]).filter((t:number)=>t>Date.now()-600000);
  const limited=()=>fail('Let your cranes drift for a few minutes, then try again.',429);
  if(recent((await rate.get()).data()).length>=6)return limited();
  const rejected=await checkWish(body,data.color,data.token);
  if(rejected)return rejected;
  if(data.checkOnly===true)return json({checked:true,shared:false});
  const ref=rows.doc(randomUUID());
  return db.runTransaction(async tx=>{
    const times=recent((await tx.get(rate)).data());
    if(times.length>=6)return limited();
    const meta=(await tx.get(root)).data();
    if(!meta?.live)throw Error('Inactive store');
    const created=Date.now();
    const seq=meta.seq+1;
    const w={id:ref.id,body,owner,seq,created,color:data.color,hidden:0,opens:0};
    tx.update(root,{seq});
    tx.create(ref,w);
    tx.set(rate,{times:[...times,created]});
    return json(visible(w),201);
  });
}

// Only an explicit successful dry run can authorize a Firestore insert.
async function checkWish(body:string,color:number,token:string){
  const origin='https://a-thousand-wishes.disruptivsolutions.chatgpt.site';
  const res=await fetch(origin+'/api/new',{
    method:'POST',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(18000),
    headers:{Origin:origin,'Content-Type':'application/json'},
    body:JSON.stringify({body,color,token,checkOnly:true})
  });
  const verdict=await res.json();
  if(res.status===200 && verdict.checked===true && verdict.shared===false)return null;
  if([400,422,429].includes(res.status)&&typeof verdict.error==='string')return fail(verdict.error,res.status);
  return fail('We couldn’t check your wish. It hasn’t been shared. Please try again.',503);
}
