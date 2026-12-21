import {useEffect,useSyncExternalStore} from 'react';
import {servicePlaces,type ServicePlace} from '../service-data';
import {topics,type Topic} from '../topic-data';
import {scrollScrubScenes} from '../scroll-scrub-scenes';
import type {ScrollScrubScene} from '../components/scroll-scrub/scroll-scrub';
import {readPublishedRows} from './supabase';
import {parseContent} from './content-validation';
import {sitePath} from './site';

type ContentSnapshot={status:'loading'|'live'|'backup';places:ServicePlace[];topics:Record<string,Topic>;scenes:ScrollScrubScene[]};
const backup={places:servicePlaces,topics,scenes:scrollScrubScenes};
let snapshot:ContentSnapshot={status:'loading',...backup};
let pending:Promise<void>|undefined;
const listeners=new Set<()=>void>();
const subscribe=(listener:()=>void)=>{listeners.add(listener);return ()=>{listeners.delete(listener)}};
const getSnapshot=()=>snapshot;
function publish(value:ContentSnapshot){snapshot=value;listeners.forEach(listener=>listener())}
export function loadContent(){
 return pending??=(async()=>{
  try{
   const [places,chapters]=await Promise.all([readPublishedRows('places','id,data'),readPublishedRows('chapters','id,data,sort_order','sort_order')]);
   const valid=parseContent(places,chapters);
   const nextTopics={...backup.topics};
   for(const chapter of valid.chapters)nextTopics[chapter.id]=chapter.topic;
   const scenes=backup.scenes.map(original=>{
    const remote=valid.chapters.find(chapter=>chapter.scene.id===original.id)?.scene;
    if(!remote)return original;
    const updates=Object.fromEntries(Object.entries(remote).filter(([,v])=>v!==undefined));
    const scene:ScrollScrubScene={...original,...updates,actions:original.actions};
    if(scene.id==='community')scene.playback='autoplay';
    if(scene.id==='abra'){scene.poster=sitePath('assets/world/huayopata-intro-poster.webp');scene.mobilePoster=sitePath('assets/world/huayopata-intro-mobile-poster.webp')}
    return scene;
   });
   publish({status:'live',places:valid.places,topics:nextTopics,scenes});
  }catch(error){publish({status:'backup',...backup});console.warn('Using bundled Huayopata content:',error)}
 })();
}
/** One stable, atomic snapshot for every consumer; no mutation of fallback data. */
export function useContent(){
 const current=useSyncExternalStore(subscribe,getSnapshot,getSnapshot);
 useEffect(()=>{void loadContent()},[]);
 return current;
}
