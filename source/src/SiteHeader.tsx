import {useEffect,useRef,useState} from 'react';
import {MapPinned,Menu,X,House,Compass,Mountain,CalendarDays,Map} from 'lucide-react';
import {sitePath} from './lib/site';
type Section='home'|'stories'|'calendar';
const stories=[['abra-malaga','Bosques de Abra Málaga'],['cafe','Café de origen'],['te','Té de Huyro'],['wamanmarka','Wamanmarka'],['comunidades','Pueblos y tradiciones']];
export default function SiteHeader({section='home',view}:{section?:Section;view?:string}){
 const [active,setActive]=useState('descubre');
 const [cinematic,setCinematic]=useState(section==='home');
 const header=useRef<HTMLElement>(null);
 useEffect(()=>{
  if(view!=='home')return;
  const sync=()=>{if(header.current)header.current.dataset.away=String(window.scrollY>60)};
  sync();window.addEventListener('scroll',sync,{passive:true});
  return()=>window.removeEventListener('scroll',sync);
 },[view]);
 const storySlug=window.location.pathname.split('/descubre/')[1]?.replace(/\/$/,'');
 useEffect(()=>{
  if(view){setCinematic(view==='home');setActive(({routes:'planifica',plan:'planifica',discover:'descubre'} as Record<string,string>)[view]||view);return}if(section!=='home')return;
  const update=()=>{
   const nodes=['inicio','descubre','rutas','celebra','planifica'].map(id=>document.getElementById(id)).filter((el):el is HTMLElement=>!!el);
   const reached=nodes.filter(el=>el.getBoundingClientRect().top<=Math.min(window.innerHeight*.3,180));
   const id=reached.at(-1)?.id||'inicio';
   const discovery=document.getElementById('descubre');
   setCinematic(!!discovery&&discovery.getBoundingClientRect().top>90);
   setActive(id==='rutas'?'planifica':id==='celebra'?'calendar':id==='planifica'?'planifica':'descubre');
  };
  let frame=0;const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;update()})};
  update();window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule)};
 },[section,view]);
 useEffect(()=>{
  const close=(event:KeyboardEvent)=>{if(event.key!=='Escape')return;const open=header.current?.querySelector<HTMLDetailsElement>('details[open]');if(open){header.current?.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(d=>d.open=false);open.querySelector('summary')?.focus()}};
  const outside=(event:PointerEvent)=>{if(!header.current?.contains(event.target as Node))header.current?.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(d=>d.open=false)};
  const reset=()=>header.current?.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(d=>d.open=false);
  const desktop=matchMedia('(min-width:1021px)');const resize=()=>{if(desktop.matches)reset()};
  window.addEventListener('keydown',close);document.addEventListener('pointerdown',outside);window.addEventListener('hashchange',reset);desktop.addEventListener('change',resize);
  return()=>{window.removeEventListener('keydown',close);document.removeEventListener('pointerdown',outside);window.removeEventListener('hashchange',reset);desktop.removeEventListener('change',resize)};
 },[]);
 const anchor=(id:string)=>section==='home'?'#'+id:sitePath('/#'+id);
 const items=[{id:'home',label:'Inicio',href:anchor('inicio'),icon:House},{id:'descubre',label:'El destino',href:anchor('descubre'),icon:Compass},{id:'catalog',label:'Qué ver y hacer',href:anchor('catalogo'),icon:Mountain},{id:'calendar',label:'Festividades',href:sitePath('/calendario/'),icon:CalendarDays},{id:'planifica',label:'Guía de viaje',href:anchor('planifica'),icon:Map}];
 const current=(id:string):'page'|'location'|undefined=>section==='calendar'&&id==='calendar'?'page':section==='stories'&&id==='descubre'?'location':section==='home'&&active===id?'location':undefined;
 const closeMenu=(event:React.MouseEvent<HTMLElement>)=>{if((event.target as HTMLElement).closest('a')){header.current?.querySelectorAll<HTMLDetailsElement>('details[open]').forEach(d=>d.open=false)}};
 const storyLinks=()=>stories.map(([slug,label])=><a key={slug} href={sitePath('/descubre/'+slug+'/')} aria-current={section==='stories'&&storySlug===slug?'page':undefined}>{label}</a>);
 return <header onClick={e=>{closeMenu(e);if((e.target as HTMLElement).closest('a[href="#inicio"]'))window.scrollTo(0,0)}} ref={header} className="hv-nav hv-global-nav hv-tourism-nav" data-cinematic={cinematic}>{section!=='calendar'&&<a className="hv-skip-link" href="#contenido-principal" onClick={e=>{const target=document.getElementById("contenido-principal");if(target){e.preventDefault();target.focus({preventScroll:true});target.scrollIntoView({behavior:"instant"})}}}>Ir al contenido</a>}<a className="hv-brand" href={sitePath('/')} aria-label="Distrito de Huayopata, volver al inicio" aria-current={section==='home'&&view==='home'?'page':undefined}><img className="hv-official-shield" src={sitePath('assets/identity/escudo-huayopata.webp')} alt="" width="34" height="34"/><span className="hv-wordmark"><strong>Distrito de Huayopata</strong><small>La Convención · Cusco</small></span></a><nav className="hv-global-links" aria-label="Navegación principal">{items.filter(x=>x.id!=='home').map(x=><div className="hv-nav-item" key={x.id}><a href={x.href} aria-current={current(x.id)}>{x.label}</a>{x.id==='descubre'&&<details className="hv-story-menu"><summary aria-label="Explorar temas del destino"><svg className="hv-discovery-chevron" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg></summary><nav aria-label="Temas de Huayopata" onClick={closeMenu}><small>CONOCE EL DISTRITO</small>{storyLinks()}</nav></details>}</div>)}</nav><a className="hv-map-access" href={anchor("mapa")} aria-label="Abrir mapa y servicios" aria-current={section==='home'&&view==='map'?'location':undefined}><MapPinned size={19} aria-hidden="true"/><span>Mapa</span></a><details className="hv-global-menu"><summary aria-label="Menú de navegación"><Menu className="hv-menu-open-icon" size={22} aria-hidden="true"/><X className="hv-menu-close-icon" size={22} aria-hidden="true"/><span>Menú</span></summary><nav aria-label="Navegación móvil" onClick={closeMenu}>{items.map(x=><a key={x.id} href={x.href} aria-current={current(x.id)}><x.icon size={20} aria-hidden="true"/><span>{x.label}</span></a>)}<details className="hv-mobile-group"><summary>Historias del valle</summary><div className="hv-global-sub">{storyLinks()}</div></details></nav></details></header>
}
