import type {ServicePlace} from '../service-data';
import type {Topic} from '../topic-data';
import type {ScrollScrubScene} from '../components/scroll-scrub/scroll-scrub';

export const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
export const strings=(v:Record<string,unknown>,fields:string[])=>fields.every(f=>typeof v[f]==='string');
export const https=(v:unknown):v is string=>{
 if(typeof v!=='string'||!v.startsWith('https://'))return false;
 try{const url=new URL(v);return url.protocol==='https:'&&!!url.hostname&&!url.username&&!url.password}catch{return false}
};
const stringArray=(v:unknown):v is string[]=>Array.isArray(v)&&v.every(x=>typeof x==='string');
const optional=(v:unknown,test:(x:unknown)=>boolean)=>v===undefined||test(v);
export const categories=['naturaleza','patrimonio','emergencias','sabores','dormir','comer','servicios'] as const;
export const chapterScenes={'abra-malaga':'abra',te:'tea',cafe:'coffee',wamanmarka:'wamanmarka',comunidades:'community'} as const;
type ChapterId=keyof typeof chapterScenes;
export function isChapterId(v:unknown):v is ChapterId{return typeof v==='string'&&Object.hasOwn(chapterScenes,v)}
export function validCoordinates(lat:unknown,lng:unknown):boolean{
 return (lat===null&&lng===null)||(typeof lat==='number'&&Number.isFinite(lat)&&Math.abs(lat)<=90&&typeof lng==='number'&&Number.isFinite(lng)&&Math.abs(lng)<=180);
}
export function validPlace(v:unknown):v is ServicePlace{
 if(!record(v)||!strings(v,['id','name','category','kind','area','description','source','sourceLabel','note']))return false;
 return /^[a-zA-Z0-9_-]+$/.test(v.id as string)&&(categories as readonly unknown[]).includes(v.category)&&validCoordinates(v.lat,v.lng)&&https(v.source)
 &&['image','coordinateSource','phoneSource'].every(k=>optional(v[k],https))
 &&optional(v.topic,isChapterId)&&optional(v.phone,x=>x===null||(typeof x==='string'&&/^\+?[0-9 ()-]{1,30}$/.test(x)))
 &&optional(v.phoneDisplay,x=>typeof x==='string')&&optional(v.whatsapp,x=>x===null||https(x))
 &&optional(v.contactOnly,x=>typeof x==='boolean');
}
export function validTopic(v:unknown):v is Topic{
 return record(v)&&strings(v,['number','title','eyebrow','intro','imageAlt','passage'])&&https(v.image)&&stringArray(v.visit)
 &&Array.isArray(v.steps)&&v.steps.every(x=>record(x)&&strings(x,['title','body']))
 &&Array.isArray(v.sources)&&v.sources.every(x=>record(x)&&typeof x.title==='string'&&https(x.url));
}
type SceneData=Omit<ScrollScrubScene,'actions'>;
function validScene(v:unknown,id:string):v is SceneData{
 if(!record(v)||v.id!==id||!strings(v,['label','title','body'])||!https(v.poster)||!https(v.clip))return false;
 return ['mobilePoster','mobileClip'].every(k=>optional(v[k],https))
 &&optional(v.kicker,x=>typeof x==='string')&&optional(v.tags,stringArray)
 &&optional(v.align,x=>x==='left'||x==='right')&&optional(v.playback,x=>x==='scroll'||x==='autoplay')
 &&optional(v.scroll,x=>typeof x==='number'&&Number.isFinite(x)&&x>0&&x<=20)
 &&optional(v.linger,x=>typeof x==='number'&&Number.isFinite(x)&&x>=0&&x<=.6)
 &&['objectPosition','mobileObjectPosition'].every(k=>optional(v[k],x=>typeof x==='string'&&/^(?:[0-9.]+%|center|left|right|top|bottom)(?:\s+(?:[0-9.]+%|center|left|right|top|bottom))?$/.test(x)));
}
/** Fully validate both feeds before they can replace the local snapshot. */
export function parseContent(places:unknown[],chapters:unknown[]){
 if(!places.length||chapters.length!==Object.keys(chapterScenes).length)throw Error('Incomplete content feed');
 const found=new Set<string>();const validPlaces:ServicePlace[]=[];
 for(const row of places){
  if(!record(row)||!validPlace(row.data)||row.id!==row.data.id||found.has(row.data.id))throw Error('Invalid service record');
  found.add(row.data.id);validPlaces.push(row.data);
 }
 const validChapters:{id:ChapterId;topic:Topic;scene:SceneData}[]=[];found.clear();
 for(const row of chapters){
  if(!record(row)||!isChapterId(row.id)||found.has(row.id)||!record(row.data)||!validTopic(row.data.topic)||!validScene(row.data.scene,chapterScenes[row.id]))throw Error('Invalid chapter record');
  const {id,poster,clip,label,title,body,mobilePoster,mobileClip,kicker,tags,align,playback,scroll,linger,objectPosition,mobileObjectPosition}=row.data.scene;
  // Explicit allowlist: no arbitrary remote props or React nodes.
  validChapters.push({id:row.id,topic:row.data.topic,scene:{id,poster,clip,label,title,body,mobilePoster,mobileClip,kicker,tags,align,playback,scroll,linger,objectPosition,mobileObjectPosition}});
  found.add(row.id);
 }
 return {places:validPlaces,chapters:validChapters};
}
