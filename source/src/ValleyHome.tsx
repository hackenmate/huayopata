import {useState,useRef,useEffect} from 'react';
import {Mountain,Leaf,Coffee,Landmark,Users,Play,X,MapPin,Compass,ChevronLeft,ChevronRight} from 'lucide-react';
import {sitePath} from './lib/site';
import {useContent} from './lib/content';
import Scenery from './Scenery';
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
 const [film,setFilm]=useState(''),[failed,setFailed]=useState(false);
 const [paused,setPaused]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches||(navigator as Navigator & {connection?:{saveData:boolean}}).connection?.saveData===true);
 const [small,setSmall]=useState(()=>matchMedia('(max-width:750px)').matches);
 useEffect(()=>{
  const mq=matchMedia('(max-width:750px)');
  const update=()=>setSmall(mq.matches);
  mq.addEventListener('change',update);return()=>mq.removeEventListener('change',update);
 },[]);
 const scene=scenes.find(s=>s.id===id);
 const url=(small&&scene?.mobileClip)||scene?.clip||'';
 const touch=useRef([0,0]);
 function move(step:number){location.hash=cards[(idx+step+cards.length)%cards.length][0]}
 return <section className="vista" data-paused={paused} aria-label="Historias de Huayopata" onTouchStart={e=>{touch.current=[e.touches[0].clientX,e.touches[0].clientY]}} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-touch.current[0];if(!dialog.current?.open&&Math.abs(dx)>60&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-touch.current[1])*1.6)move(dx<0?1:-1)}} onKeyDown={e=>{if(dialog.current?.open)return;if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1)}}>
 {cards.map(([key,,src])=><div key={key} className={'vista-bg '+(key===id?'lit':'')} style={{backgroundImage:'url('+photo(src)+')'}}/>)}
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
