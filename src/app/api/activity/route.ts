import { PostHog } from 'posthog-node';
import {createHash} from 'node:crypto';
import {FieldValue} from 'firebase-admin/firestore';
import {initFirebaseAdmin} from '@/lib/firebase-admin';
import {verifyAdminBearer} from '@/lib/verify-admin-request';
import {dayKey,groups,summarize} from '@/lib/activity';
import {wishes} from '@/lib/wishes';

const token=process.env.POSTHOG_PROJECT_TOKEN;
if(!token && process.env.NODE_ENV==='development') console.warn('POSTHOG_PROJECT_TOKEN variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once POSTHOG_PROJECT_TOKEN is configured');
const ph=token?new PostHog(token,{host:'https://us.i.posthog.com',disableGeoip:true,fetchRetryCount:0,requestTimeout:2500}):null;
const uuid=(s:unknown)=>typeof s==='string' && /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(s);
const empty=(status:number)=>new Response(null,{status});
const limits=new Map<string,number>();
let minute=0;
export async function POST(req:Request){
 if(req.headers.get('origin')!==new URL(req.url).origin||req.headers.get('content-type')!=='application/json')return empty(403);
 if(!(Number(req.headers.get('content-length'))<=512))return empty(413);
 const raw=await req.text();
 if(raw.length>512)return empty(413);
 const {app,event,source,id,visit,returning,seconds}=await Promise.resolve().then(()=>JSON.parse(raw)).catch(()=>null)||{};
 if(typeof app!=='string'||!Object.hasOwn(groups,app)||!uuid(id)||!uuid(visit)||
 !['facebook','tiktok','instagram','google','youtube','linkedin','direct','other'].includes(source)||
 !['page_view','calendar_return',...groups[app]].includes(event)||typeof returning!=='boolean'||
 (event==='radio_time'? !Number.isInteger(seconds)||seconds<1||seconds>3600:seconds!==0))return empty(400);
 const now=Math.floor(Date.now()/60000);
 if(now!==minute){minute=now;limits.clear()}
 const ip=req.headers.get('x-vercel-forwarded-for')||req.headers.get('x-real-ip')||id;
 const n=(limits.get(ip)||0)+1;
 if(n>180)return empty(429);
 limits.set(ip,n);
 const day=dayKey(),browser=createHash('sha256').update('ian-v1:'+id).digest('hex');
 const path=['wishes','ornaments','radio','globe','village'].includes(app)?'/play/'+app:app==='site'?'/':'/'+app;
 const counts:Record<string,FieldValue>={[app+'_'+event]:FieldValue.increment(seconds||1)};
 if(event==='page_view')counts['source_'+source]=FieldValue.increment(1);
 const results=await Promise.allSettled([
  (async()=>{
   const db=initFirebaseAdmin().adminDb;
   if(!db)throw Error('Storage offline');
   await db.collection('activityDaily').doc(day+'-'+browser).set({day,browser,counts,...(returning?{repeat:true}:{})},{merge:true});
  })(),
  ph?.captureImmediate({event:event==='page_view'?'$pageview':event,distinctId:browser,options:{process_person_profile:false},properties:{
   $session_id:visit,$host:'www.ianmcdonald.ai',$pathname:path,$current_url:'https://www.ianmcdonald.ai'+path,
   experience:app,traffic_group:source,returning,...(seconds?{listen_seconds:seconds}:{})
  }})
 ]);
 if(results.some(x=>x.status==='rejected'))console.warn('Activity delivery',results.map(x=>x.status));
 return empty(results[0].status==='rejected'?503:results[1].status==='rejected'?502:204);
}

export async function GET(req:Request){
 if(!await verifyAdminBearer(req))return empty(403);
 const db=initFirebaseAdmin().adminDb;
 if(!db)return empty(503);
 const days=Number(new URL(req.url).searchParams.get('days'));
 if(![1,7,30].includes(days))return empty(400);
 const end=Date.parse(dayKey()+'T12:00:00Z');
 const dates=Array.from({length:days},(_,i)=>dayKey(new Date(end-(days-1-i)*86400000)));
 const [rows,ai,live]=await Promise.all([
  db.collection('activityDaily').where('day','>=',dates[0]).get(),
  db.collection('activityAI').where('day','>=',dates[0]).get(),
  wishes(db.doc('experiences/thousand-wishes'),'total',new URL(req.url)).then(r=>r.json()).then(r=>r.total).catch(()=>null)
 ]);
 const sum=(key:string)=>ai.docs.reduce((n,d)=>n+(d.get(key)||0),0);
 return Response.json({...summarize(rows.docs.map(d=>d.data()),dates),images:sum('images'),failed:sum('failed'),live,configured:!!ph},{headers:{'Cache-Control':'private, no-store'}});
}
