import {readPublishedRows,type PublicTable} from '../lib/supabase';
import {record,strings,https,validCoordinates} from '../lib/content-validation';
import {useEffect,useSyncExternalStore} from 'react';
import seed from './seed.json';
import {categories,statuses,type CalendarData,type Event} from './model';
type CalendarSnapshot={data:CalendarData;status:'loading'|'live'|'backup'};
let snapshot:CalendarSnapshot={data:seed as CalendarData,status:'loading'};
const listeners=new Set<()=>void>();
const subscribe=(listener:()=>void)=>{listeners.add(listener);return()=>{listeners.delete(listener)}};
const getSnapshot=()=>snapshot;
function publish(next:CalendarSnapshot){snapshot=next;listeners.forEach(listener=>listener())}
let pending:Promise<void>|undefined;
const sources=(v:unknown)=>Array.isArray(v)&&v.length>0&&v.every(s=>record(s)&&strings(s,['label','kind','accessedAt'])&&https(s.url));
const integer=(v:unknown,min:number,max:number):boolean=>typeof v==='number'&&Number.isInteger(v)&&v>=min&&v<=max;
function isoDate(v:unknown):v is string{
 if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
 const date=new Date(v+'T12:00:00Z');
 return Number.isFinite(date.valueOf())&&date.toISOString().slice(0,10)===v;
}
function validRule(v:unknown){
 if(!record(v))return false;
 if(v.kind==='unknown')return true;
 if(v.kind==='one-off')return isoDate(v.start)&&(v.end===undefined||(isoDate(v.end)&&v.end>=v.start));
 if(!integer(v.month,1,12))return false;
 if(v.kind==='annual')return integer(v.day,1,new Date(2024,v.month as number,0).getDate());
 return v.kind==='nth-weekday'&&integer(v.weekday,0,6)&&integer(v.nth,1,5);
}
function validEvent(value:unknown){
 if(!record(value)||!strings(value,['id','slug','title','locality','organizerId','summary','history','editorialNote','updatedAt','relatedTopic']))return false;
 const e=value as unknown as Event;
 return /^[a-z0-9-]+$/.test(e.slug)&&categories.includes(e.category)&&statuses.includes(e.status)&&validRule(e.dateRule)&&sources(e.sources)&&Array.isArray(e.editions)&&e.editions.every(a=>record(a)&&typeof a.year==='number'&&typeof a.description==='string'&&https(a.source))&&(e.location===null||(record(e.location)&&validCoordinates(e.location.lat,e.location.lng)&&e.location.lat!==null&&typeof e.location.label==='string'&&https(e.location.source)));
}
const validators=[validEvent,
 (v:unknown)=>record(v)&&strings(v,['id','eventId','name','place','description','organizerId'])&&categories.includes(v.category as never)&&statuses.includes(v.status as never)&&(v.date===null||isoDate(v.date))&&(v.time===null||typeof v.time==='string')&&https(v.source),
 (v:unknown)=>record(v)&&strings(v,['id','eventId','alt','represented','author','license','authorization','transformation'])&&['image','video'].includes(v.kind as string)&&https(v.url)&&(v.mobileUrl===undefined||https(v.mobileUrl))&&https(v.source)&&https(v.licenseUrl),
 (v:unknown)=>record(v)&&strings(v,['id','name'])&&(v.url===null||https(v.url)),
 (v:unknown)=>record(v)&&strings(v,['id','name','modularCode','locality','level','anniversaryStatus','note'])&&sources(v.sources)
];
export function loadCalendar(){
 return pending??= (async()=>{try{
  const names:PublicTable[]=['calendar_events','event_activities','event_media','event_organizers','educational_institutions'];
  const rows=await Promise.all(names.map(async(table)=>{
   const rows=await readPublishedRows(table,'data,updated_at');
   return rows.map(row=>{if(!record(row)||!record(row.data)||typeof row.updated_at!=='string')throw Error('Invalid calendar row');return {...row.data,updatedAt:row.updated_at.slice(0,10)} as Record<string,unknown>});
  }));
  if(!rows[0].length||rows.some((list,i)=>!list.every(validators[i])))throw Error('Invalid calendar data');
  const updatedAt=rows.flat().map(row=>row.updatedAt).filter(isoDate).sort().at(-1)||seed.updatedAt;
  publish({data:{events:rows[0],activities:rows[1],media:rows[2],organizers:rows[3],institutions:rows[4],updatedAt} as unknown as CalendarData,status:'live'});
 }catch{publish({data:seed as CalendarData,status:'backup'})}})();
}
export function useCalendar(enabled=true){
 const current=useSyncExternalStore(subscribe,getSnapshot,getSnapshot);
 useEffect(()=>{if(enabled)void loadCalendar()},[enabled]);
 return current;
}
