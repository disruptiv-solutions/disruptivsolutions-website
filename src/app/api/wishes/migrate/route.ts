import {wishes as serve} from "@/lib/wishes";
import {randomUUID} from "node:crypto";
import {verify} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {initFirebaseAdmin} from '@/lib/firebase-admin';
import {screenWish} from '@/lib/wish-screen';
export const maxDuration = 60;
const key = `-----BEGIN PUBLIC KEY-----
MCowBQYDK2VwAyEAlBGP828UH/9gDVnccSeE0vlQkQ/hvL0oR/ag5uj196o=
-----END PUBLIC KEY-----`;

export async function POST(req: Request) {
  const raw = await req.text();
  if (!verify(null, Buffer.from(raw),key,Buffer.from(req.headers.get('x-signature')||'', 'base64'))) return new Response(null,{status:403});
  const {ts,action,wishes,reports} = JSON.parse(raw);
  if(Math.abs(Date.now()-ts)>120000 || !wishes.length || reports.length) return new Response(null,{status:400});
  const db=initFirebaseAdmin().adminDb;
  if(!db) return Response.json({db:false});
  const root=db.doc('experiences/thousand-wishes');
  const rows=root.collection('wishes');
  const state=await root.get();
  type Row={id:string,owner:string,seq:number,created:number,opens:number};
  if(action==='sync'&&!state.data()?.live){
    const batch=db.batch();
    for(const w of wishes) batch.set(rows.doc(w.id),w);
    batch.update(root,{seq:1000000},{lastUpdateTime:state.updateTime!});
    await batch.commit();
  }
  if(action==='live'&&!state.data()?.live){
    await db.runTransaction(async tx=>{
      const meta=await tx.get(root);
      if(meta.data()?.live)throw Error('Already active');
      const data=await tx.get(rows);
      if(data.size!==wishes.length||!data.docs.every(d=>isDeepStrictEqual(d.data(),wishes.find((w:Row)=>w.id===d.id))))throw Error('Snapshot changed');
      const owners=new Map<string,number[]>();
      for(const w of wishes){
        if(w.created>Date.now()-600000)owners.set(w.owner,[...(owners.get(w.owner)||[]),w.created]);
      }
      for(const [owner,times] of owners)tx.set(root.collection('rates').doc(owner),{times});
      tx.update(root,{live:true,seq:1000000});
    });
  }
  const snap=await rows.get();
  const matches=snap.size===wishes.length && snap.docs.every(d=>isDeepStrictEqual(d.data(),wishes.find((w:Row)=>w.id===d.id)));
  const result: Record<string,unknown>={matches,count:snap.size,live:!!(await root.get()).data()?.live};
  if(action==='test'){
    const secret=process.env.OPENAI_API_KEY;
    const rejected=await screenWish('May this year bring you joy.',secret);
    result.native=rejected?(await rejected.json()).check||rejected.status:200;
    const tmp=db.collection('experiences').doc('wish-smoke-'+randomUUID());
    await tmp.create({seq:0,live:true});
    try{
      const token=randomUUID();
      const run=(action:string,payload?:object,id='')=>serve(tmp,action,new URL('https://localhost/?id='+id),payload?JSON.stringify({token,...payload}):undefined);
      const bad=await run('new',{body:'I hope you fart',color:2});
      result.rejected=bad.status;
      const good=await run('new',{body:'May this year bring you joy.',color:3});
      result.accepted=good.status;
      if(good.status===201){
        const {id}=await good.json();
        await run('open',{},id);
        await run('open',{token:randomUUID()},id);
        const w=await (await run('wish',undefined,id)).json();
        result.opens=w.opens;
        result.gallery=(await (await run('gallery',{ids:[id,id]})).json()).wishes.length;
        result.feed=(await (await run('feed')).json()).items.length;
        result.private=!('owner' in w);
      }
    } finally {
      for(const name of ['rates','wishes']){
        for(const doc of (await tmp.collection(name).get()).docs)await doc.ref.delete();
      }
      await tmp.delete();
    }
  }
  return Response.json(result);
}
