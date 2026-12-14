export const groups: Record<string,string[]> = {
 card:['card_qr','card_save'],site: [], links:['bio_link_click'], calendar:['advent_open','advent_prompt_copy','play_launch','play_community_click'], play:['play_launch','play_community_click'],
 wishes:['wish_start','wish_open','wish_sent','wish_share','wish_app_share','wish_app_copy','wish_gallery'],
 ornaments:['ornament_start','ornament_created','enhance_start','enhance_done','enhance_failed','ornament_hung','ornament_share'],
 globe:['globe_start','globe_created','globe_failed','gift_created','gift_share'],
 radio:['radio_play','radio_time'],
 village:['home_start','home_created','home_failed','home_saved']
};
export const dayKey=(date=new Date())=>date.toLocaleDateString('sv-SE',{timeZone:'America/Chicago'});
export type Stats={views:number,visitors:number,returning:number,listeners:number,sources:Record<string,number>,events:Record<string,number>,daily:Record<string,number>,images:number,failed:number,live:number|null,configured:boolean};
export function summarize(rows:Record<string,unknown>[],dates:string[]){
 const events:Record<string,number>={},sources:Record<string,number>={},daily:Record<string,number>={};
 const visitors=new Set(),returning=new Set(),listeners=new Set();
 for(const date of dates) daily[date]=0;
 for(const row of rows){
  if(typeof row.day!=='string'||!(row.day in daily))continue;
  const counts=row.counts as Record<string,number>;
  for(const [key,n] of Object.entries(counts||{})){
   events[key]=(events[key]||0)+n;
   if(key.endsWith('_page_view')){
    daily[row.day]+=n;
    visitors.add(row.browser);
    if(row.repeat)returning.add(row.browser);
   }
   if(key==='radio_radio_play'||key==='radio_radio_time')listeners.add(row.browser);
   if(key.startsWith('source_'))sources[key.slice(7)]=(sources[key.slice(7)]||0)+n;
  }
 }
 return {views:Object.values(daily).reduce((a,b)=>a+b,0),visitors:visitors.size,returning:returning.size,listeners:listeners.size,sources,events,daily};
}
