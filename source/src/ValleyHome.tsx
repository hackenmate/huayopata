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
ScrollTrigger.config({ignoreMobileResize:true});
const cards=[
 ['cover','La Convención · Cusco, Perú','catalog/42','Distrito de Huayopata','Té, café, naturaleza y patrimonio en el valle del Lucumayo.','','Iniciar recorrido'],
 ['abra','Del Abra Málaga a Huyro','world/huayopata-intro-poster','De los Andes al valle','Desde las cumbres del Abra Málaga hasta las chacras de Huyro, el paisaje cambia con cada descenso.','','Conoce el distrito'],
 ['coffee','Café de La Convención','coffee','Café de origen','En las chacras del valle, cada cosecha comienza con una cereza. Acércate al trabajo de los caficultores de Huayopata.','cafe','De la cereza a la taza'],
 ['tea','Huyro · Tradición productiva','tea','El té de Huyro','Las laderas verdes guardan una tradición que pasa de las manos de los agricultores a la taza: té negro y té verde elaborados en el distrito.','te','Conoce su origen'],
 ['wamanmarka','Valle de Amaybamba','wamanmarka','Wamanmarka','Patios, recintos y andenes conservan la huella inca de Amaybamba, a pocos kilómetros de Huyro.','wamanmarka','Descubre el legado inca'],
 ['community','Pueblos y tradiciones','valley','Un valle que celebra','Del Unu Raymi en Pasto Grande al encuentro de productores en Huyro, la vida del distrito se comparte en sus fiestas, mercados y comunidades.','comunidades','Conoce sus tradiciones']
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
  const slots=Array.from(rail.querySelectorAll<HTMLElement>('.film-slot'));
  let frame=0,lastY=window.scrollY,direction=1;
  const sync=()=>{
   frame=0;
   const y=window.scrollY;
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
  const slots=Array.from(root.querySelectorAll<HTMLElement>('.film-slot'));
  slots.forEach((slot,i)=>{
   const chapter=slot.querySelector<HTMLElement>('.film-chapter');
   const copy=slot.querySelector<HTMLElement>('.vista-body > div');
   const copyOuter=slot.querySelector<HTMLElement>('.vista-body');
   if(!chapter||!copy||!copyOuter)return;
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
   }else{
    gsap.fromTo(copy.querySelector('.hv-cover-shield'),{opacity:.4,y:compact?8:14},{opacity:1,y:0,duration:.65,ease:'power2.out',clearProps:'opacity,transform'});
    gsap.fromTo(copy.querySelector('.vista-title'),{opacity:.6,y:compact?12:22},{opacity:1,y:0,duration:.85,ease:'power3.out',clearProps:'opacity,transform'});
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
 return <div ref={track} className="film-track" aria-label="Recorrido por Huayopata">
 {cards.map(([id,label,image,title,body,slug,cta],i)=>{
  const inView=!!(windowed.visible&(1<<i)),warm=!!(windowed.warm&(1<<i));
  if(id==='cover')return <div key={id} id="inicio" className="film-slot" data-slot={id}>
    <section className="vista film-chapter film-cover" data-chapter={id} data-in-view={inView} aria-labelledby="chapter-cover">
     <div className="vista-body hv-cover-copy"><div>
      <img className="hv-cover-shield" src={sitePath('assets/identity/escudo-huayopata.webp')} alt="Escudo del distrito de Huayopata" width="280" height="280" fetchPriority="high" decoding="async"/>
      <span className="vista-location"><MapPin size={17} aria-hidden="true"/> {label}</span>
      <div className="vista-title"><h1 id="chapter-cover"><span>Distrito de</span>{' '}<span>Huayopata</span></h1></div>
      <p className="hv-cover-lead">{body}</p>
      <div className="vista-actions"><a href="#abra" onClick={e=>{if(e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;const first=document.getElementById("abra");if(first){e.preventDefault();window.scrollTo({top:window.scrollY+first.getBoundingClientRect().top,behavior:preferStill()?"instant":"smooth"})}}}>{cta} <ArrowDown size={20} aria-hidden="true"/></a></div>
      <small className="hv-cover-project">Guía turística independiente</small>
     </div></div>
     <figure className="hv-cover-photo">
      <img src={photo(image)} alt="Vista panorámica de Huyro y su plaza principal entre las laderas de Huayopata" width="1040" height="780" decoding="async" fetchPriority="high"/>
      <figcaption><strong>Huyro, Huayopata</strong><small>Fotografía de archivo · <a href="https://commons.wikimedia.org/wiki/File:PobladoHuyro.jpg" target="_blank" rel="noreferrer">Munihuayopata, 2015</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a></small></figcaption>
     </figure>
    </section>
   </div>;
  const scene=scenes.find(s=>s.id===id);
  const backup=scrollScrubScenes.find(s=>s.id===id);
  const sources=[...(small?[scene?.mobileClip,scene?.clip,backup?.mobileClip,backup?.clip]:[scene?.clip,scene?.mobileClip,backup?.clip,backup?.mobileClip])]
   .filter((url):url is string=>!!url);
  const films=[...new Set(sources)],filmKey=films.join('|'),poster=photo(image);
  return <div key={id} id={id} className="film-slot" data-slot={id}><section className="vista film-chapter" data-chapter={id} data-in-view={inView} data-paused={paused} aria-labelledby={'chapter-'+id}>
   <div data-landscape={id} className="vista-bg lit" style={{backgroundImage:'url('+poster+')'}}/>
   {warm&&<Scenery key={id+filmKey} sources={films} saved={paused} setSaved={setPaused} inView={inView} poster={poster} position={small?scene?.mobileObjectPosition:undefined}/>}
   <div className="vista-body"><div>
    <span className="vista-location"><MapPin size={18}/> {label}</span>
    <div className="vista-title"><h2 id={'chapter-'+id}>{title}</h2></div>
    <p className={id==='abra'?'tour-intro':undefined}>{body}</p>
    <div className="vista-actions"><a href={slug?sitePath('descubre/'+slug+'/'):'#descubre'}><Compass size={20}/>{cta}</a>{id==='tea'&&<a className="film-text-link" href="#catalogo/produccion">Productos del valle</a>}</div>
   </div></div>
   {id==='abra'&&<div className="film-scroll-cue" aria-hidden="true"><span>Sigue bajando para recorrer Huayopata</span><ArrowDown size={19}/></div>}
  </section></div>
 })}
 </div>
}
