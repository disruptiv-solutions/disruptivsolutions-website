import {verify} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';
import {initFirebaseAdmin} from '@/lib/firebase-admin';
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
  if(action==='finish' && state.data()?.live){
    await db.runTransaction(async tx=>{
      const all=await tx.get(rows);
      const missing=wishes.filter((w:Row)=>!all.docs.some(d=>d.id===w.id));
      for(const w of missing){
        if(w.seq!==30 || all.docs.some(d=>d.data().seq===w.seq))throw Error("Unexpected change");
        const rate=root.collection('rates').doc(w.owner);
        const times=(await tx.get(rate)).data()?.times||[];
        tx.create(rows.doc(w.id),w);
        tx.set(rate,{times:[...times,w.created]});
      }
    });
  }
  const snap=await rows.get();
  const matches=wishes.every((w:Row)=>{const d=snap.docs.find(d=>d.id===w.id)?.data();
    return d && d.opens>=w.opens && isDeepStrictEqual({...d,opens:w.opens},w);
  });
  return Response.json({matches,count:snap.size,live:state.data()?.live});
}
