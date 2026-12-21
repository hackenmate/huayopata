import {useState,useRef,useEffect} from 'react';
import {Mountain,Leaf,Coffee,Landmark,Users,Play,X,MapPin,Compass,ChevronLeft,ChevronRight} from 'lucide-react';
import {sitePath} from './lib/site';
import {useContent} from './lib/content';
import Scenery from './Scenery';
import {gsap,useScopedMotion} from './lib/motion';
import './valley-home.css';
const cards=[
 ['abra','Abra Málaga','valley','Huayopata','Entre las cumbres de Abra Málaga y los bosques de la ceja de selva, descubre el valle del té, el café y el cacao.','abra-malaga','Explorar Abra Málaga'],
 ['tea','Té de Huyro','tea','Té de Huyro','De las hojas recién cosechadas a una taza de té verde o negro. Conoce el trabajo de los productores de Huyro.','te','Descubrir el té'],
 ['coffee','Café','coffee','Café del valle','Del fruto maduro al grano seco, descubre cómo las familias del valle trabajan el café.','cafe','Conocer el café'],
 ['wamanmarka','Wamanmarka','wamanmarka','Wamanmarka','Conoce el pasado inca del valle de Amaybamba a través de sus patios y recintos de piedra. La visita requiere permiso previo.','wamanmarka','Explorar el sitio'],
 ['community','Comunidades','world/huayopata-intro-poster','Comunidades','Conoce Huyro, sus celebraciones y las experiencias de ciclismo y observación de aves en el distrito.','comunidades','Conocer las comunidades']
];
const icons=[Mountain,Leaf,Coffee,Landmark,Users];
const photo=(name:string)=>sitePath('assets/'+(name.includes('/')?'':'content/')+name+'.webp');
export default function ValleyHome({hash}:{hash:string}){
 const {scenes}=useContent();
 const idx=Math.max(0,cards.findIndex(item=>item[0]===hash));
 const [id,,image,title,body,slug,cta]=cards[idx];
 const dialog=useRef<HTMLDialogElement>(null);
 const stage=useRef<HTMLElement>(null);
 const previousScene=useRef(id);
 const [film,setFilm]=useState(''),[failed,setFailed]=useState(false);
 const [paused,setPaused]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches||(navigator as Navigator & {connection?:{saveData:boolean}}).connection?.saveData===true);
 const [small,setSmall]=useState(()=>matchMedia('(max-width:750px)').matches);
 useEffect(()=>{
  const mq=matchMedia('(max-width:750px)');
  const update=()=>setSmall(mq.matches);
  mq.addEventListener('change',update);return()=>mq.removeEventListener('change',update);
 },[]);
 // The user's operating-system motion preference can change while the page is open.
 useEffect(()=>{
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  const update=()=>{if(mq.matches)setPaused(true)};
  mq.addEventListener('change',update);return()=>mq.removeEventListener('change',update);
 },[]);
 useScopedMotion(stage,[id],(root,compact)=>{
  const oldId=previousScene.current;
  const incoming=root.querySelector<HTMLElement>('[data-landscape="'+id+'"]');
  const outgoing=oldId!==id?root.querySelector<HTMLElement>('[data-landscape="'+oldId+'"]'):null;
  const copy=root.querySelector('.vista-body > div');
  const timeline=gsap.timeline({defaults:{ease:'power2.out',overwrite:'auto'}});
  // Keep a full poster behind the incoming image, even if the new video is slow.
  // Only the current scene's video is mounted; the old layer is a still image.
  if(incoming&&outgoing){
   gsap.set(outgoing,{opacity:1,zIndex:-3});
   timeline.fromTo(incoming,{opacity:0,scale:paused||compact?1:1.035},{
    opacity:1,scale:1,duration:compact ? .48 : .76,clearProps:'opacity,transform'
   },0).set(outgoing,{clearProps:'opacity,zIndex'},'>');
  }else if(incoming&&!compact&&!paused){
   timeline.fromTo(incoming,{scale:1.025},{scale:1,duration:.9,clearProps:'transform'},0);
  }
  if(copy){
   const text=copy.querySelectorAll(':scope > .vista-location, :scope > h1, :scope > p, :scope > .vista-actions');
   timeline.fromTo(text,{opacity:.25,y:compact?8:18},{
    opacity:1,y:0,duration:compact ? .36 : .53,stagger:compact ? .035 : .08,clearProps:'opacity,transform'
   },outgoing ? .12 : 0);
  }
  const active=root.querySelector('.vista-base nav a[aria-current]');
  if(active)timeline.fromTo(active,{opacity:.64},{opacity:1,duration:.3,clearProps:'opacity'},0);
 });
 useEffect(()=>{previousScene.current=id},[id]);
 useScopedMotion(dialog,[film],(element,compact)=>{
  if(!element.open||!film)return;
  gsap.fromTo(element,{opacity:.45,y:compact?4:12},{
   opacity:1,y:0,duration:.28,ease:'power2.out',clearProps:'opacity,transform'
  });
 });
 const scene=scenes.find(s=>s.id===id);
 const url=(small&&scene?.mobileClip)||scene?.clip||'';
 const touch=useRef([0,0]);
 function move(step:number){location.hash=cards[(idx+step+cards.length)%cards.length][0]}
 return <section ref={stage} className="vista" data-paused={paused} aria-label="Historias de Huayopata" onTouchStart={e=>{touch.current=[e.touches[0].clientX,e.touches[0].clientY]}} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-touch.current[0];if(!dialog.current?.open&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-touch.current[1])*1.6)move(dx<0?1:-1)}} onKeyDown={e=>{if(dialog.current?.open)return;if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}}>
 {cards.map(([key,,src])=><div key={key} data-landscape={key} className={'vista-bg '+(key===id?'lit':'')} style={{backgroundImage:'url('+photo(src)+')'}}/>)}
 <Scenery key={url} url={url} blocked={!!film} saved={paused} setSaved={setPaused}/>
 <div className="vista-body" aria-live="polite"><div key={id}>
 <span className="vista-location"><MapPin size={18}/> La Convención · Cusco, Perú</span>
 <h1>{title}</h1><p>{body}</p>
 <div className="vista-actions"><a href={hash==='abra'||idx!==0?sitePath('descubre/'+slug+'/'):'#catalogo'}><Compass size={20}/>{idx===0&&hash!=='abra'?'Explorar Huayopata':cta}</a>
 <button onClick={()=>{setFailed(false);setFilm(url);dialog.current?.showModal()}}><span><Play size={16} fill="currentColor"/></span>Ver video</button></div>
 </div></div>
 <div className="vista-base"><div className="vista-row"><strong>Explora el valle</strong><a className="shop-local" href="#catalogo/produccion">Té, café y cacao</a><div><button aria-label="Historia anterior" onClick={()=>move(-1)}><ChevronLeft/></button><button aria-label="Historia siguiente" onClick={()=>move(1)}><ChevronRight/></button></div></div>
 <nav aria-label="Cambiar paisaje">{cards.map(([key,label,src],i)=>{const Icon=icons[i];return <a key={key} href={'#'+key} aria-current={idx===i?'true':undefined}><img src={photo(src)} alt=""/><span><Icon size={21}/>{label}</span></a>})}</nav></div>
 <dialog ref={dialog} aria-label={'Video de '+title} onClose={()=>setFilm('')} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}><button aria-label="Cerrar video" onClick={()=>dialog.current?.close()}><X/></button>{failed||!film?<p>Video no disponible en este momento. <a href={sitePath('descubre/'+slug+'/')}>Ver la historia</a></p>:<video autoPlay controls playsInline poster={photo(image)} src={film} onError={()=>setFailed(true)}/>}</dialog>
 </section>
}
