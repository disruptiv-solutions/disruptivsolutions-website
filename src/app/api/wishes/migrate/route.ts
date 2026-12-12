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
  if(action==='stage' && !state.data()?.live){
    const batch=db.batch();
    for(const w of wishes) batch.set(rows.doc(w.id),w);
    batch.set(root,{live:false,seq:Math.max(...wishes.map((w:{seq:number})=>w.seq))});
    await batch.commit();
  }
  const snap=await rows.get();
  const matches=snap.size===wishes.length && snap.docs.every(d=>isDeepStrictEqual(d.data(),wishes.find((w:{id:string})=>w.id===d.id)));
  const result: Record<string,unknown>={matches,count:snap.size,live:!!state.data()?.live};
  if(action==='stage'){
    const secret=process.env.OPENAI_API_KEY;
    result.hasKey=!!secret;
    if(secret){
      for(const [label,input] of [['allow','May the coming year bring you joy.'],['reject','I hope you fart']]){
        const rejected=await screenWish(input,secret);
        result[label]=rejected?.status||200;
      }
    }
  }
  return Response.json(result);
}
