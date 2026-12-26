import {useState,useRef,useEffect,useLayoutEffect} from 'react';
import {ArrowRight} from 'lucide-react';
import {sitePath} from './lib/site';
import {useContent} from './lib/content';
import Scenery from './Scenery';
import IntroShieldCurtain from './IntroShieldCurtain';
import {scrollScrubScenes} from './scroll-scrub-scenes';
import {gsap,useScopedMotion} from './lib/motion';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import './valley-home.css';
import './recorrido.css';
gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ignoreMobileResize:true});
const cards=[
 ['abra','La Convención  ·  Cusco  ·  Perú','world/huayopata-intro-poster','Huayopata','Del Abra Málaga a los campos de té de Huyro, sigue el curso del río Lucumayo.','','Explorar el distrito'],
 ['coffee','Valle del Lucumayo','coffee','Café de origen','Sigue el camino del café desde la cosecha de las cerezas hasta el secado del grano.','cafe','Ver cómo se cultiva'],
 ['tea','Huayopata · La Convención','tea','El té de Huyro','En Huyro, la misma hoja da origen al té verde y al té negro.','te','Descubrir el proceso'],
 ['wamanmarka','Valle de Amaybamba','wamanmarka','Wamanmarka','Un patio, un ushnu y recintos de piedra cuentan la historia inca del valle.','wamanmarka','Conocer el sitio'],
 ['community','Pasto Grande · Huyro','valley','Un valle que celebra','En Pasto Grande, el Unu Raymi reúne a las comunidades en torno al agua.','comunidades','Explorar las tradiciones']
];
const photo=(name:string)=>sitePath('assets/'+(name.includes('/')?'':'content/')+name+'.webp');
const preferStill=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||(navigator as Navigator & {connection?:{saveData:boolean}}).connection?.saveData===true;
export default function ValleyHome({hash}:{hash:string}){
 const {scenes}=useContent();
 const track=useRef<HTMLDivElement>(null);
 const fromHash=Math.max(0,cards.findIndex(item=>item[0]===hash));
 const [windowed,setWindowed]=useState(()=>({visible:1<<fromHash,warm:1<<fromHash}));
 const [paused,setPaused]=useState(preferStill);
 const [small,setSmall]=useState(()=>matchMedia('(max-width:1020px) and (orientation:portrait)').matches);
 // Native document scroll. Load the entering film in advance, and keep both
 // adjacent films running if both are visible. Distant scenes keep their posters.
 useLayoutEffect(()=>{
  const rail=track.current;
  if(!rail)return;
  const slots=Array.from(rail.querySelectorAll<HTMLElement>('.film-slot'));
  const header=document.querySelector<HTMLElement>('header.hv-tourism-nav');
  const measure=()=>rail.style.setProperty('--film-nav',(header?.getBoundingClientRect().height??0)+'px');
  measure();
  const observer=new ResizeObserver(measure);
  if(header)observer.observe(header);
  let frame=0,lastY=window.scrollY,direction=1;
  let pivot=lastY;
  const reveal=()=>{
   header?.removeAttribute('data-retracted');
   rail.removeAttribute('data-expanded');
   pivot=Math.max(0,window.scrollY);
  };
  header?.addEventListener('focusin',reveal);
  const sync=()=>{
   frame=0;
   const y=Math.max(0,Math.min(window.scrollY,document.documentElement.scrollHeight-innerHeight));
   if(y<8||header?.querySelector('details[open],:focus-visible'))reveal();
   else if(y>lastY){
    if(direction<0)pivot=lastY;
    if(y-pivot>=16){
     header?.setAttribute('data-retracted','');
     rail.setAttribute('data-expanded','');
    }
   }else if(y<lastY){
    if(direction>0)pivot=lastY;
    if(pivot-y>=6)reveal();
   }
   if(y!==lastY)direction=y>lastY?1:-1;
   lastY=y;
   const height=window.innerHeight,lead=Math.min(350,Math.max(150,height*.38));
   const rects=slots.map(slot=>slot.getBoundingClientRect());
   // A pinned outgoing film remains visible until the incoming slot reaches the top.
   const visible=rects.flatMap((r,i)=>r.top<height-1&&(rects[i+1]?.top??r.bottom)>1?[i]:[]);
   let warm=visible.reduce((mask,i)=>mask|(1<<i),0);
   if(visible.length===1){
    const i=visible[0]+direction,r=rects[i];
    if(r&&r.bottom>-lead&&r.top<height+lead)warm|=1<<i;
   }
   const mask=visible.reduce((value,i)=>value|(1<<i),0);
   setWindowed(old=>old.visible===mask&&old.warm===warm?old:{visible:mask,warm});
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(sync)};
  if(slots[fromHash])window.scrollTo({top:slots[fromHash].getBoundingClientRect().top+window.scrollY,behavior:'instant'});
  lastY=window.scrollY;
  sync();
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule,{passive:true});
  return()=>{header?.removeEventListener('focusin',reveal);reveal();observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)};
 },[hash,fromHash]);
 useEffect(()=>{
  const mq=matchMedia('(max-width:1020px) and (orientation:portrait)');
  const update=()=>setSmall(mq.matches);
  mq.addEventListener('change',update);return()=>mq.removeEventListener('change',update);
 },[]);
 useEffect(()=>{
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  const update=()=>{if(mq.matches)setPaused(true)};
  mq.addEventListener('change',update);return()=>mq.removeEventListener('change',update);
 },[]);
 useScopedMotion(track,[],(root,compact)=>{
  const slots=Array.from(root.querySelectorAll<HTMLElement>('.film-slot'));
  slots.forEach((slot,i)=>{
   const chapter=slot.querySelector<HTMLElement>('.film-chapter');
   const copy=slot.querySelector<HTMLElement>('.vista-body > div');
   const copyOuter=slot.querySelector<HTMLElement>('.vista-body');
   if(!chapter||!copy||!copyOuter)return;
   if(i===0)gsap.timeline({defaults:{duration:.68,ease:'power2.out'}}).from(copy.children,{y:16,opacity:0,stagger:.085,delay:.35});
   if(i>0){
    // Feather the leading edge over the preceding full-bleed film. The mask
    // shrinks continuously as this slot travels from the bottom to the top.
    gsap.fromTo(chapter,{'--blend-edge':'52%'},{
     '--blend-edge':'0%',ease:'none',
     scrollTrigger:{trigger:slot,start:'top bottom',end:'top top',scrub:true}
    });
    // The title enters separately so lettering from the two scenes never overlaps.
    gsap.fromTo(copy,{opacity:0,y:compact?18:34},{
     opacity:1,y:0,ease:'none',
     scrollTrigger:{trigger:slot,start:'top 52%',end:'top 8%',scrub:true}
    });
   }
   const next=slots[i+1];
   if(next){
    // The outgoing copy clears early, leaving the moving films to lead the transition.
    gsap.fromTo(copyOuter,{opacity:1,y:0},{opacity:0,y:compact?-12:-24,ease:'none',immediateRender:false,
     scrollTrigger:{trigger:next,start:'top 78%',end:'top 54%',scrub:true}
    });
    const cue=slot.querySelector('.film-scroll-cue');
    if(cue)gsap.to(cue,{opacity:0,ease:'none',scrollTrigger:{trigger:next,start:'top bottom',end:'top 82%',scrub:true}});
   }
  });
 });
 return <><div ref={track} className="film-track" aria-label="Recorrido por Huayopata"><span id="inicio" className="film-start-anchor" aria-hidden="true"/>
 {cards.map(([id,label,image,title,body,slug,cta],i)=>{
  const inView=!!(windowed.visible&(1<<i)),warm=!!(windowed.warm&(1<<i));
  const scene=scenes.find(s=>s.id===id);
  const backup=scrollScrubScenes.find(s=>s.id===id);
  const sources=[...(small?[scene?.mobileClip,scene?.clip,backup?.mobileClip,backup?.clip]:[scene?.clip,scene?.mobileClip,backup?.clip,backup?.mobileClip])]
   .filter((url):url is string=>!!url);
  const films=[...new Set(sources)],filmKey=films.join('|'),poster=small&&id==='abra'?sitePath('assets/world/huayopata-intro-mobile-poster.webp'):photo(image);
  const framing=small?(scene?.mobileObjectPosition??backup?.mobileObjectPosition??'50% 50%'):'50% 50%';
  return <div key={id} id={id} className="film-slot" data-slot={id}><section className="vista film-chapter" data-chapter={id} data-in-view={inView} data-paused={paused} aria-labelledby={'chapter-'+id}>
   <div data-landscape={id} className="vista-bg lit" style={{backgroundImage:'url('+poster+')',backgroundPosition:framing}}/>
   {warm&&<Scenery key={id+filmKey} sources={films} saved={paused} setSaved={setPaused} inView={inView} poster={poster} position={framing}/>}
   <div className="vista-body"><div>
    <span className="vista-location">{label}</span>
    <div className="vista-title">{id==='abra'?<h1 id="chapter-abra">{title}</h1>:<h2 id={'chapter-'+id}>{title}</h2>}</div>
    <p>{body}</p>
    <div className="vista-actions"><a href={slug?sitePath('descubre/'+slug+'/'):'#descubre'}>{cta}<ArrowRight size={17} aria-hidden="true"/></a></div>
   </div></div>
   <nav className="stops" aria-label="Capítulos del recorrido">{cards.map(([key],j)=><a key={key} href={'#'+key} aria-current={i===j?'step':undefined} onClick={e=>{e.preventDefault();const target=document.getElementById(key);if(target)window.scrollTo({top:window.scrollY+target.getBoundingClientRect().top,behavior:preferStill()?'instant':'smooth'})}}><b>0{j+1}</b> {['El valle','Café','Té','Wamanmarka','Fiestas'][j]}</a>)}</nav>
  </section></div>
 })}
 </div><IntroShieldCurtain/></>
}
