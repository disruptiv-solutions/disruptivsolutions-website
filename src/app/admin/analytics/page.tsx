'use client';

import {useEffect,useState} from 'react';
import Link from 'next/link';
import {AdminRoute} from '@/components/AdminRoute';
import {useAuth} from '@/contexts/AuthContext';
import type {Stats} from '@/lib/activity';
import s from './report.module.css';

const names:Record<string,string>={card:'Contact card',wishes:'A Thousand Wishes',ornaments:'A Thousand Ornaments',globe:'A Little World',radio:'North Pole Radio',calendar:'25 Days of AI',links:'Link in bio',play:'App library',site:'Other pages',village:'The Little Village'};
const format=(n:number)=>n.toLocaleString('en-US');
const metric=(label:string,n:number|string)=><div key={label}><dt>{label}</dt><dd>{typeof n==='number'?format(n):n}</dd></div>;
function Bars({rows}:{rows:[string,number][]}){
 const max=Math.max(1,...rows.map(r=>r[1]));
 return <>{rows.sort((a,b)=>b[1]-a[1]).map(([label,value])=><div className={s.row} key={label}>
  <span>{label}</span><strong>{format(value)}</strong>
  <div><i style={{width:value/max*100+'%'}}/></div>
 </div>)}</>;
}
function Report(){
 const {user}=useAuth();
 const [days,setDays]=useState(7),[reload,refresh]=useState(0);
 const [data,set]=useState<Stats|null>(null),[error,fail]=useState(false),[price,rate]=useState('');
 useEffect(()=>{
  if(!user)return;
  const controller=new AbortController();
  set(null);fail(false);
  user.getIdToken().then(token=>fetch('/api/activity?days='+days,{headers:{Authorization:'Bearer '+token},cache:'no-store',signal:controller.signal}))
   .then(r=>{if(!r.ok)throw Error();return r.json()})
   .then(result=>{if(!controller.signal.aborted)set(result)})
   .catch(()=>{if(!controller.signal.aborted)fail(true)});
  return ()=>controller.abort();
 },[days,user,reload]);
 const e=(key:string)=>data?.events[key]||0;
 const daily=Object.entries(data?.daily||{}),peak=Math.max(...daily.map(d=>d[1]),1);
 const minutes=Math.round(e('radio_radio_time')/60);
 return <main className={s.page}><div>
  <header><Link href="/admin">← Admin</Link><button onClick={()=>refresh(x=>x+1)}>Refresh ↻</button></header>
  <h1>Site activity<span>.</span></h1>
  <nav>{[1,7,30].map(d=><button key={d} aria-pressed={days===d} onClick={()=>setDays(d)}>{d===1?'Today':d+' days'}</button>)}<small>Central time</small></nav>
  {error?<p role="alert">Couldn’t load activity. Refresh to retry.</p>:!data?<p role="status">Loading activity…</p>:<>
  <dl className={s.hero}>{metric('Visitors',data.visitors)}{metric('Returning',data.returning)}{metric('Page views',data.views)}{metric('Public wishes · all time',data.live??'—')}</dl>
  {!data.views&&<p>No page views recorded for this period. Tracking starts when the update goes live.</p>}
  <section><h2>Daily page views</h2><div className={s.chart}>{daily.map(([date,count])=><button key={date} aria-label={date+' · '+count+' views'} style={{height:Math.max(2,count/peak*100)+'%'}}><span>{date.slice(5)} · {count}</span></button>)}</div>
  <footer><span>{daily[0]?.[0]}</span><span>{format(data.views)} views</span><span>{daily.at(-1)?.[0]}</span></footer></section>
  <div className={s.grid}>
   <section><h2>Most viewed</h2><Bars rows={Object.entries(names).filter(([k])=>k!=='village'||e(k+'_page_view')).map(([k,n])=>[n,e(k+'_page_view')])}/></section>
   <section><h2>Traffic sources</h2><p>Page views by session source</p><Bars rows={Object.entries(data.sources)}/><p>Direct includes untagged links from apps that hide the referring site.</p>
   <h2>Discovery</h2><dl>{metric('Bio clicks',e('links_bio_link_click'))}{metric('Doors opened',e('calendar_advent_open'))}{metric('Calendar launches',e('calendar_play_launch'))}{metric('Library launches',e('play_play_launch'))}</dl></section>
   <section><h2>A Thousand Wishes</h2><dl>{metric('Started',e('wishes_wish_start'))}{metric('Sent',e('wishes_wish_sent'))}{metric('Opened',e('wishes_wish_open'))}{metric('Shares & copies',e('wishes_wish_share')+e('wishes_wish_app_share')+e('wishes_wish_app_copy'))}</dl></section>
   <section><h2>A Thousand Ornaments</h2><dl>{metric('Started',e('ornaments_ornament_start'))}{metric('Created',e('ornaments_ornament_created'))}{metric('Hung on tree',e('ornaments_ornament_hung'))}{metric('Shares & copies',e('ornaments_ornament_share'))}{metric('Enhanced',e('ornaments_enhance_done'))}{metric('Enhance failures',e('ornaments_enhance_failed'))}</dl></section>
   <section><h2>A Little World</h2><dl>{metric('Started',e('globe_globe_start'))}{metric('Created',e('globe_globe_created'))}{metric('Gift links',e('globe_gift_created'))}{metric('Shares & copies',e('globe_gift_share'))}{metric('Failed',e('globe_globe_failed'))}</dl></section>
   <section><h2>North Pole Radio</h2><dl>{metric('Listeners',data.listeners)}{metric('Plays',e('radio_radio_play'))}{metric('Minutes played',minutes)}{metric('Minutes / listener',data.listeners?(e('radio_radio_time')/60/data.listeners).toFixed(1):'—')}</dl></section>
  </div>
  <section><h2>Image generation</h2><p>Ornaments and globes, including retries. Enter your average cost per returned image for an estimate. Excludes safety checks and other API calls.</p>
   <dl>{metric('Images returned',data.images)}{metric('Failed requests',data.failed)}
   <div><dt><label htmlFor="rate">USD per image</label></dt><dd><input id="rate" type="number" min="0" step="any" placeholder="0.00" value={price} onChange={evt=>rate(evt.target.value)}/></dd></div>
   {metric('Estimated cost',price&&+price>=0?'$'+(data.images*+price).toFixed(2):'—')}</dl>
  </section>
  <p>Visitors are anonymous browsers. Returning browsers started another session after 30 minutes away. Actions count each occurrence. Historical analytics aren’t imported. Public wishes exclude starter and hidden messages.</p>
  <footer><a href="https://analytics.google.com/">Google Analytics ↗</a>{data.configured?<a href="https://us.posthog.com/project/453564">PostHog ↗</a>:'PostHog unconfigured'}</footer>
  </>}
 </div></main>
}
export default function Analytics(){return <AdminRoute><Report/></AdminRoute>}
