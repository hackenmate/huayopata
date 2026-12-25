import archive from '../catalog-photos.json';
import {gsap} from 'gsap';
import {useGSAP} from '@gsap/react';
import {useState,useRef} from 'react';
import {ArrowRight,MapPin,Flower2,GraduationCap,Leaf,Landmark,Music,Flag,Utensils,Trophy,Users} from 'lucide-react';
import {sitePath} from '../lib/site';
import {dateKey,nextOccurrence,formatDate,editionStatus,type Event,type CalendarData,type Category,type Media} from './model';
const icons={Cultura:Music,Religión:Flower2,Educación:GraduationCap,Institucional:Landmark,Producción:Leaf,Gastronomía:Utensils,Deportes:Trophy,Comunidad:Users};
export const url=(slug='')=>sitePath('/calendario/'+(slug?slug+'/':''));
export function Icon({category}:{category:Category}){const C=icons[category]||Flag;return <C size={30} aria-hidden="true"/>}
export function Photo({media,hero=false}:{media:Media;hero?:boolean}){const [failed,setFailed]=useState(false);return failed?<div className="cal-photo-error">Fotografía no disponible · {media.represented}</div>:<picture><source media="(max-width: 650px)" srcSet={media.mobileUrl||media.url}/><img src={media.url} alt={media.alt} loading={hero?'eager':'lazy'} decoding="async" fetchPriority={hero?'high':'auto'} width="1600" height="1200" onError={()=>setFailed(true)}/></picture>}
export function Art({event}:{event:Event}){return <div className={'cal-art cal-art-'+event.category} aria-label="Diseño editorial, fotografía local pendiente"><span className="cal-art-orbit"/><Icon category={event.category}/><span>{event.locality.split(' · ')[0]}</span><small>HUAYOPATA</small></div>}
export function Card({event,data,date}:{event:Event;data:CalendarData;date?:Date|null}){const media=data.media.find(m=>m.eventId===event.id&&m.kind==='image');const d=date===undefined?nextOccurrence(event):date;return <a className="cal-card" href={url(event.slug)}><div className="cal-card-image">{festivals[event.slug]?<FestivalPhoto slug={event.slug}/>:media?<Photo media={media}/>:<Art event={event}/>}<span className="cal-category">{event.category}</span>{!festivals[event.slug]&&media?.contextOnly&&<span className="cal-context-photo">Imagen del lugar, no de la fiesta</span>}</div><div className="cal-card-copy"><span className="cal-card-date">{d?formatDate(d):'Fecha por confirmar'}</span><h3>{event.title}</h3><p><MapPin size={14} aria-hidden="true"/>{event.locality}</p><span className="cal-status">{editionStatus(event,d?.getFullYear()||new Date().getFullYear())}</span><small>Conocer la celebración <ArrowRight size={16}/></small></div></a>}
export function Credit({media}:{media:Media}){return <p className="cal-credit">{media.represented} · <a href={media.source} target="_blank" rel="noreferrer">{media.author}, {media.year}</a> · <a href={media.licenseUrl} target="_blank" rel="noreferrer">{media.license}</a>. {media.transformation}</p>}

/** Photos from the existing MINCETUR catalogue, paired with their documented festivities. */
export const festivals:Record<string,{code:keyof typeof archive;when:string}>={
 'huamanmarca-raymi':{code:'12953',when:'Segundo domingo de junio'},
 'unu-raymi':{code:'13023',when:'22 de marzo'},
 'virgen-del-carmen':{code:'13004',when:'16 de julio'},
 'expoferia-huayopata':{code:'13024',when:''}
};
export function FestivalPhoto({slug,hero=false}:{slug:string;hero?:boolean}){
 const photo=archive[festivals[slug].code];
 return <img className="festival-photo" src={sitePath('assets/'+photo.file+'.webp')} alt={photo.alt} loading={hero?'eager':'lazy'} decoding="async" fetchPriority={hero?'high':'auto'}/>;
}
export function FestivalCredit({slug}:{slug:string}){
 const photo=archive[festivals[slug].code];
 return <a className="festival-source" href={photo.href} target="_blank" rel="noreferrer">Foto de archivo · {photo.credit} ↗</a>
}
export function FestivalCover({data}:{data:CalendarData}){
 const items=Object.keys(festivals).flatMap(slug=>data.events.filter(e=>e.slug===slug));
 const [selected,setSelected]=useState('huamanmarca-raymi');
 const active=items.find(e=>e.slug===selected)||items[0];
 const scope=useRef<HTMLElement>(null);
 // Two fixed lines, using the Fade Up timing from UberDesigner Text Motion Studio.
 useGSAP(()=>{
  const mm=gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)',()=>{
   gsap.from('.festival-intro h1 > span',{y:'0.25em',opacity:0,duration:.85,delay:.1,stagger:.11,ease:'power3.out',clearProps:'transform,opacity'});
  },scope);
  return ()=>mm.revert();
 },{scope});
 return <section ref={scope} className="festival-cover" aria-label="Festividades destacadas">
  <div className="festival-intro">
   <p className="cal-eyebrow">Tradiciones de La Convención</p>
   <h1><span>Huayopata</span><span><em>celebra</em></span></h1>
   <p>Del culto al agua en Pasto Grande a las danzas de Huamanmarca y las procesiones de Huyro: descubre cuándo y cómo se celebran las tradiciones del distrito.</p>
   <a className="cal-button cal-button-light" href="#calendar-content">Ver fechas y celebraciones <ArrowRight size={18}/></a>
  </div>
  {active&&<div className="festival-gallery">
   <div className="festival-scene" key={active.slug}>
    <FestivalPhoto slug={active.slug} hero/>
    <div className="festival-caption" aria-live="polite" aria-atomic="true">
     <span>{festivals[active.slug].when?'Tradición · '+festivals[active.slug].when:'Fecha por confirmar'}</span>
     <a className="festival-name" href={url(active.slug)}>{active.title} <ArrowRight size={23}/></a>
     <FestivalCredit slug={active.slug}/>
    </div>
   </div>
   <div className="festival-strip" role="group" aria-label="Seleccionar festividad">
    {items.map(e=><button key={e.slug} aria-label={'Mostrar '+e.title} aria-pressed={active===e} onClick={()=>setSelected(e.slug)}><span>{e.title.replace(' · Fiesta del Agua','').replace(' de Huyro','')}</span></button>)}
   </div>
  </div>}
 </section>
}
