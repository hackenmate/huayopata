import {useState,useRef,useEffect,useLayoutEffect} from 'react';
import {MapPin,Compass,ArrowDown} from 'lucide-react';
import {sitePath} from './lib/site';
import {useContent} from './lib/content';
import Scenery from './Scenery';
import {scrollScrubScenes} from './scroll-scrub-scenes';
import {gsap,useScopedMotion} from './lib/motion';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import './valley-home.css';
gsap.registerPlugin(ScrollTrigger);
const cards=[
 ['abra','Huayopata','world/huayopata-intro-poster','Huayopata','De la niebla del Abra Málaga a los campos de té de Huyro.','abra-malaga','Explorar Abra Málaga'],
 ['coffee','Café','coffee','Café del valle','Del fruto maduro al grano seco, descubre cómo las familias del valle trabajan el café.','cafe','Conocer el café'],
 ['tea','Té de Huyro','tea','Té de Huyro','De las hojas recién cosechadas a una taza de té verde o negro. Conoce el trabajo de los productores de Huyro.','te','Descubrir el té'],
 ['wamanmarka','Wamanmarka','wamanmarka','Wamanmarka','Conoce el pasado inca del valle de Amaybamba a través de sus patios y recintos de piedra. La visita requiere permiso previo.','wamanmarka','Explorar el sitio'],
 ['community','Comunidades','valley','Comunidades','Conoce Huyro, sus celebraciones y las experiencias de ciclismo y observación de aves en el distrito.','comunidades','Conocer las comunidades']
];
const photo=(name:string)=>sitePath('assets/'+(name.includes('/')?'':'content/')+name+'.webp');
const preferStill=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||(navigator as Navigator & {connection?:{saveData:boolean}}).connection?.saveData===true;
export default function ValleyHome({hash}:{hash:string}){
 const {scenes}=useContent();
 const track=useRef<HTMLDivElement>(null);
 const fromHash=Math.max(0,cards.findIndex(item=>item[0]===hash));
 const [windowed,setWindowed]=useState(()=>({visible:1<<fromHash,warm:1<<fromHash}));
 const [paused,setPaused]=useState(preferStill);
 const [small,setSmall]=useState(()=>matchMedia('(max-width:750px)').matches);
 // Native document scroll. Load the entering film in advance, and keep both
 // adjacent films running if both are visible. Distant scenes keep their posters.
 useLayoutEffect(()=>{
  const rail=track.current;
  if(!rail)return;
  const chapters=Array.from(rail.querySelectorAll<HTMLElement>('.film-chapter'));
  let frame=0,lastY=window.scrollY,direction=1;
  const sync=()=>{
   frame=0;
   const y=window.scrollY;
   if(y!==lastY)direction=y>lastY?1:-1;
   lastY=y;
   const height=window.innerHeight,lead=Math.min(350,Math.max(150,height*.38));
   const rects=chapters.map(chapter=>chapter.getBoundingClientRect());
   const visible=rects.flatMap((r,i)=>r.bottom>1&&r.top<height-1?[i]:[]);
   let warm=visible.reduce((mask,i)=>mask|(1<<i),0);
   if(visible.length===1){
    const i=visible[0]+direction,r=rects[i];
    if(r&&r.bottom>-lead&&r.top<height+lead)warm|=1<<i;
   }
   const mask=visible.reduce((value,i)=>value|(1<<i),0);
   setWindowed(old=>old.visible===mask&&old.warm===warm?old:{visible:mask,warm});
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(sync)};
  if(chapters[fromHash])window.scrollTo({top:chapters[fromHash].getBoundingClientRect().top+window.scrollY,behavior:'instant'});
  lastY=window.scrollY;
  sync();
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)};
 },[hash,fromHash]);
 useEffect(()=>{
  const mq=matchMedia('(max-width:750px)');
  const update=()=>setSmall(mq.matches);
  mq.addEventListener('change',update);return()=>mq.removeEventListener('change',update);
 },[]);
 useEffect(()=>{
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  const update=()=>{if(mq.matches)setPaused(true)};
  mq.addEventListener('change',update);return()=>mq.removeEventListener('change',update);
 },[]);
 useScopedMotion(track,[],(root,compact)=>{
  const chapters=root.querySelectorAll<HTMLElement>('.film-chapter');
  chapters.forEach((chapter,i)=>{
   const copy=chapter.querySelector('.vista-body > div');
   if(!copy)return;
   if(i===0){
    gsap.fromTo(copy,{opacity:.6,y:compact?12:22},{opacity:1,y:0,duration:.85,ease:'power3.out',clearProps:'opacity,transform'});
   }else{
    gsap.fromTo(copy,{opacity:.68,y:compact?20:45},{opacity:1,y:0,ease:'none',scrollTrigger:{trigger:chapter,start:'top bottom',end:'top 28%',scrub:.28}});
   }
  });
 });
 return <div ref={track} className="film-track" aria-label="Recorrido por Huayopata">
 {cards.map(([id,,image,title,body,slug,cta],i)=>{
  const scene=scenes.find(s=>s.id===id);
  const backup=scrollScrubScenes.find(s=>s.id===id);
  const sources=[...(small?[scene?.mobileClip,scene?.clip,backup?.mobileClip,backup?.clip]:[scene?.clip,scene?.mobileClip,backup?.clip,backup?.mobileClip])]
   .filter((url):url is string=>!!url);
  const films=[...new Set(sources)],filmKey=films.join('|'),poster=photo(image);
  const inView=!!(windowed.visible&(1<<i)),warm=!!(windowed.warm&(1<<i));
  const Heading=i===0?'h1':'h2';
  return <section key={id} id={i===0?'inicio':id} className="vista film-chapter" data-chapter={id} data-in-view={inView} data-paused={paused} aria-labelledby={'chapter-'+id}>
   <div data-landscape={id} className="vista-bg lit" style={{backgroundImage:'url('+poster+')'}}/>
   {warm&&<Scenery key={id+filmKey} sources={films} saved={paused} setSaved={setPaused} inView={inView} poster={poster} position={small?scene?.mobileObjectPosition:undefined}/>}
   <div className="vista-body"><div>
    {i===0&&<span className="vista-location"><MapPin size={18}/> La Convención · Cusco, Perú</span>}
    <div className="vista-title"><Heading id={'chapter-'+id}>{title}</Heading></div>
    <p className={i===0?'tour-intro':undefined}>{body}</p>
    <div className="vista-actions"><a href={sitePath('descubre/'+slug+'/')}><Compass size={20}/>{cta}</a>{id==='tea'&&<a className="film-text-link" href="#catalogo/produccion">Té, café y cacao</a>}</div>
   </div></div>
   {i===0&&<div className="film-scroll-cue" aria-hidden="true"><span>Desliza para descubrir el valle</span><ArrowDown size={19}/></div>}
  </section>
 })}
 </div>
}
