import {useState,useRef,useEffect} from 'react';
import {Mountain,Leaf,Coffee,Landmark,Users,Play,X,MapPin,Compass,ChevronLeft,ChevronRight} from 'lucide-react';
import {sitePath} from './lib/site';
import {useContent} from './lib/content';
import Scenery,{FilmPlayer} from './Scenery';
import {scrollScrubScenes} from './scroll-scrub-scenes';
import {gsap,useScopedMotion} from './lib/motion';
import './valley-home.css';
const cards=[
 ['abra','Huayopata','world/huayopata-intro-poster','Huayopata','Entre Abra Málaga y la ceja de selva, recorre el distrito que reúne paisajes andinos, té, café y cacao.','abra-malaga','Explorar Abra Málaga'],
 ['tea','Té de Huyro','tea','Té de Huyro','De las hojas recién cosechadas a una taza de té verde o negro. Conoce el trabajo de los productores de Huyro.','te','Descubrir el té'],
 ['coffee','Café','coffee','Café del valle','Del fruto maduro al grano seco, descubre cómo las familias del valle trabajan el café.','cafe','Conocer el café'],
 ['wamanmarka','Wamanmarka','wamanmarka','Wamanmarka','Conoce el pasado inca del valle de Amaybamba a través de sus patios y recintos de piedra. La visita requiere permiso previo.','wamanmarka','Explorar el sitio'],
 ['community','Comunidades','valley','Comunidades','Conoce Huyro, sus celebraciones y las experiencias de ciclismo y observación de aves en el distrito.','comunidades','Conocer las comunidades']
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
 const [film,setFilm]=useState(false);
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
  const timeline=gsap.timeline({defaults:{ease:'power3.out',overwrite:'auto'}});
  timeline.addLabel('landscape',0).addLabel('story',outgoing ? .17 : .08);
  // The old photograph is a full-screen safety layer as the new film loads.
  if(incoming&&outgoing){
   gsap.set(outgoing,{opacity:1,zIndex:-3});
   timeline.fromTo(incoming,{opacity:0,scale:compact?1:1.045},{
    opacity:1,scale:1,duration:compact ? .55 : .95,clearProps:'opacity,transform'
   },'landscape').set(outgoing,{clearProps:'opacity,zIndex'},'>');
  }else if(incoming&&!compact&&!paused){
   timeline.fromTo(incoming,{scale:1.035},{scale:1,duration:1.3,clearProps:'transform'},'landscape');
  }
  if(copy){
   timeline.fromTo(copy.querySelector('.vista-location'),{opacity:.25,y:8},
    {opacity:1,y:0,duration:.42,clearProps:'opacity,transform'},'story');
   timeline.fromTo(copy.querySelector('h1'),{opacity:.12,y:compact?18:35},
    {opacity:1,y:0,duration:compact ? .56 : .85,clearProps:'opacity,transform'},'story+=0.06');
   timeline.fromTo(copy.querySelectorAll(':scope > p, :scope > .vista-actions'),{opacity:.2,y:compact?9:15},
    {opacity:1,y:0,duration:.5,stagger:.095,clearProps:'opacity,transform'},'story+=0.23');
  }
  const active=root.querySelector('.vista-base nav a[aria-current] .scene-line');
  if(active)timeline.fromTo(active,{scaleX:0},{scaleX:1,duration:.65,ease:'power2.inOut',clearProps:'transform'},'landscape');
 });
 useEffect(()=>{previousScene.current=id},[id]);
 useScopedMotion(dialog,[film],(element,compact)=>{
  if(!element.open||!film)return;
  gsap.fromTo(element,{opacity:.45,y:compact?4:12},{
   opacity:1,y:0,duration:.28,ease:'power2.out',clearProps:'opacity,transform'
  });
 });
 const scene=scenes.find(s=>s.id===id);
 const backup=scrollScrubScenes.find(s=>s.id===id);
 const sources=[...(small?[scene?.mobileClip,scene?.clip,backup?.mobileClip,backup?.clip]:[scene?.clip,scene?.mobileClip,backup?.clip,backup?.mobileClip])]
  .filter((url):url is string=>!!url);
 const films=[...new Set(sources)];
 const filmKey=films.join('|');
 const poster=photo(image);
 const touch=useRef([0,0]);
 function move(step:number){location.hash=cards[(idx+step+cards.length)%cards.length][0]}
 return <section ref={stage} className="vista" data-paused={paused} aria-label="Historias de Huayopata" onTouchStart={e=>{touch.current=[e.touches[0].clientX,e.touches[0].clientY]}} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-touch.current[0];if(!dialog.current?.open&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-touch.current[1])*1.6)move(dx<0?1:-1)}} onKeyDown={e=>{if(dialog.current?.open)return;if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}}>
 {cards.map(([key,,src])=><div key={key} data-landscape={key} className={'vista-bg '+(key===id?'lit':'')} style={{backgroundImage:'url('+photo(src)+')'}}/>)}
 <Scenery key={id+filmKey} sources={films} blocked={film} saved={paused} setSaved={setPaused} poster={poster} position={small?scene?.mobileObjectPosition:undefined}/>
 <div className="vista-body" aria-live="polite"><div key={id}>
 <span className="vista-location"><MapPin size={18}/> La Convención · Cusco, Perú</span>
 <div className="vista-title"><h1>{title}</h1></div><p>{body}</p>
 <div className="vista-actions"><a href={hash==='abra'||idx!==0?sitePath('descubre/'+slug+'/'):'#catalogo'}><Compass size={20}/>{idx===0&&hash!=='abra'?'Explorar Huayopata':cta}</a>
 {films.length>0&&<button onClick={()=>{setFilm(true);dialog.current?.showModal()}}><span><Play size={16} fill="currentColor"/></span>Ver video</button>}</div>
 </div></div>
 <div className="vista-base"><div className="vista-row"><div className="vista-chapter"><strong>Explora el valle</strong><span aria-label={'Historia '+(idx+1)+' de '+cards.length}>{String(idx+1).padStart(2,'0')}<i/> {String(cards.length).padStart(2,'0')}</span></div><a className="shop-local" href="#catalogo/produccion">Té, café y cacao</a><div><button aria-label="Historia anterior" onClick={()=>move(-1)}><ChevronLeft/></button><button aria-label="Historia siguiente" onClick={()=>move(1)}><ChevronRight/></button></div></div>
 <nav aria-label="Cambiar paisaje">{cards.map(([key,label,src],i)=>{const Icon=icons[i];return <a key={key} href={'#'+key} aria-current={idx===i?'true':undefined}><img src={photo(src)} alt=""/><span><Icon size={18}/>{label}</span><i aria-hidden="true" className="scene-line"/></a>})}</nav></div>
 <dialog ref={dialog} aria-label={'Video de '+title} onClose={()=>setFilm(false)} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}><div className="film-caption">Imágenes ilustrativas · procedencia por verificar</div><button aria-label="Cerrar video" onClick={()=>dialog.current?.close()}><X/></button>{film&&<FilmPlayer key={filmKey} sources={films} poster={poster} fallback={sitePath('descubre/'+slug+'/')}/>}</dialog>
 </section>
}
