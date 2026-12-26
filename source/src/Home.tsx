import {NatureSection,useEditorialReveal} from './Editorial';
import {UpcomingCalendar} from './calendar/UpcomingCalendar';
import RouteExplorer from './RouteExplorer';
import SiteHeader from './SiteHeader';
import LocalGallery from './LocalGallery';
import PlanningIcon from './PlanningIcon';
import JourneyInterlude from './JourneyInterlude';
import {MapPinned,CloudSun,Handshake,ChevronDown} from 'lucide-react';
import ModuleBoundary from './ModuleBoundary';
import ValleyHome from './ValleyHome';
import {gsap,useScopedMotion} from './lib/motion';
import { lazy, Suspense, useEffect, useRef, useState } from "react";

const Catalog=lazy(()=>import('./Catalog'));
const ValleyDirectory = lazy(() => import("@/valley-directory"));

export default function Index(){
const [hash,setHash]=useState(()=>location.hash.slice(1));
const map=hash.startsWith('mapa/ruta/')||['mapa','servicios-del-valle','mapa-servicios','quedate','emergencias','directorio-del-valle'].includes(hash);
const plan=hash.split('/')[0]==='planifica'||hash.startsWith('rutas/ruta/')||['guia-llegada','dudas-visita','rutas','experiencias','itinerarios'].includes(hash);
const preparations=['planifica/preparativos','guia-llegada','dudas-visita'].includes(hash);
const panel=hash.split('/')[0]==='catalogo'?'catalog':map?'map':plan?'plan':(['descubre','historias','galeria','naturaleza','celebra','archivo'].includes(hash)?'discover':'home');
const panelRef=useRef<HTMLDivElement>(null);
useScopedMotion(panelRef,[hash],(root,compact)=>{
 // Keep the map's containing block stable so Leaflet and anchored links
 // do not inherit a temporary transform.
 if(panel==='catalog'||panel==='plan'){
  const head=root.querySelector('.atlas-head, .hv-trip-heading');
  if(head) gsap.timeline().from(head.children,{y:compact?6:12,opacity:.4,duration:.38,stagger:.07,ease:'power2.out',clearProps:'transform,opacity'});
  return;
 }
 if(map)gsap.fromTo(root,{opacity:.68},{opacity:1,duration:.24,ease:'power2.out',clearProps:'opacity'});
 else gsap.fromTo(root,{opacity:.58,y:compact?5:10},{
  opacity:1,y:0,duration:.32,ease:'power2.out',clearProps:'opacity,transform'
 });
});
useEditorialReveal(hash);
useEffect(()=>{const names={home:"Distrito de Huayopata | Guía turística",discover:hash==="naturaleza"?"Naturaleza":"El destino",catalog:"Qué ver y hacer",map:"Mapa y servicios",plan:"Planifica tu viaje"};document.title=panel==="home"?names.home:names[panel]+" | Distrito de Huayopata"},[panel,hash]);
useEffect(()=>{const update=()=>setHash(location.hash.slice(1));window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update)},[]);
useEffect(()=>{if(panel==='home')return;if(hash==='historias'){document.getElementById('historias')?.scrollIntoView();return}window.scrollTo({top:0,behavior:'instant'});if(hash==='guia-llegada'||hash==='dudas-visita'){const d=document.getElementById(hash) as HTMLDetailsElement;if(d)d.open=true}if(hash==='archivo')document.getElementById('archivo')?.scrollIntoView({behavior:'instant'})},[hash]);
useEffect(()=>{if(map&&!hash.startsWith('mapa/ruta/')&&hash!=='servicios-del-valle'&&hash!=='mapa'){const go=()=>{const el=document.getElementById(hash);if(el)el.scrollIntoView();return !!el};if(go())return;const observer=new MutationObserver(()=>{if(go())observer.disconnect()});observer.observe(document.body,{childList:true,subtree:true});return()=>observer.disconnect()}},[hash]);
return <main id="contenido-principal" tabIndex={-1} className={'hv-site portal '+panel}>
<SiteHeader key={"header-"+panel} view={panel}/>
{panel==='home'?<ValleyHome hash={hash}/>:<div ref={panelRef} className="valley-panel" key={panel==='plan'?'view-plan':'view-'+hash}>
{panel==="discover"&&hash!=="celebra"&&<nav className="valley-sub" aria-label="Explorar el distrito"><a href="#abra">← Volver al video</a>{hash==='naturaleza'?<a href="#descubre">El distrito</a>:<a href="#naturaleza">Naturaleza →</a>}</nav>}
{panel==='discover'&&(hash==='naturaleza'?<><NatureSection/><JourneyInterlude/></>:hash==='celebra'?<UpcomingCalendar/>:<section className="hv-discovery"><LocalGallery/></section>)}
{panel==='catalog'&&<Suspense fallback={<p>Cargando catálogo…</p>}><Catalog initial={hash.split('/')[1]}/></Suspense>}
{map&&<ModuleBoundary><Suspense fallback={<p>Preparando el mapa…</p>}><ValleyDirectory active/></Suspense></ModuleBoundary>}
{panel==='plan'&&<><div className="hv-trip-page" id="planifica" aria-labelledby="guide-title"><div className="hv-trip-heading"><span className="route-label">{preparations?"Información para visitantes":"Rutas por el Lucumayo"}</span><h1 id="guide-title">Planifica tu viaje</h1></div>
<nav className="hv-planning-tabs" aria-label="Opciones para planificar tu viaje"><a href="#planifica" aria-current={!preparations?'location':undefined}>Itinerarios</a><a href="#planifica/preparativos" aria-current={preparations?'location':undefined}>Antes de viajar</a></nav>
<div className="hv-plan-view" hidden={preparations}><RouteExplorer active={!preparations} hash={'#'+hash}/></div>
<div className="hv-plan-view" hidden={!preparations}><section className="hv-guide hv-arrival hv-planning-unified hv-trip-preparations" id="preparativos" aria-labelledby="preparations-title"><div className="hv-preparations-heading"><h2 id="preparations-title">Información práctica</h2><p className="tour-section-lead">Consulta el acceso, coordina tus visitas y lleva a mano los contactos que puedas necesitar.</p></div><div className="hv-planning-panels">
<details className="hv-planning-panel" name="planning" id="guia-llegada" open={hash!=='dudas-visita'}><summary><span className="hv-planning-topic"><strong>Llegada, clima y permisos</strong></span><PlanningIcon kind="arrival"/><ChevronDown aria-hidden="true"/></summary><div className="hv-planning-body"><div className="hv-arrival-grid"><article><MapPinned className="hv-arrival-icon" aria-hidden="true"/><h3>Cómo llegar</h3><p>Desde Cusco se recorre el corredor de Ollantaytambo y Abra Málaga hacia Huyro. Desde Quillabamba se accede en sentido contrario. Confirma el transporte y los horarios con tu operador.</p><a href="https://www.google.com/maps/search/?api=1&query=Huyro%20Huayopata%20Cusco%20Peru" target="_blank" rel="noreferrer">Ubicar Huyro ↗</a></article><article><CloudSun className="hv-arrival-icon" aria-hidden="true"/><h3>De la altura al valle</h3><p>El clima cambia durante el descenso del Abra Málaga. Lleva abrigo, impermeable, protección solar y revisa la carretera antes de partir.</p><a href="https://www.gob.pe/sutran" target="_blank" rel="noreferrer">Estado de las vías ↗</a></article><article><Handshake className="hv-arrival-icon" aria-hidden="true"/><h3>Permisos y actividades</h3><p>Acuerda el ingreso a fincas y sitios arqueológicos con sus responsables. Las visitas y degustaciones dependen del productor y la temporada. Pide permiso antes de fotografiar personas o usar drones.</p></article></div></div></details>
<details className="hv-planning-panel" name="planning" id="dudas-visita"><summary><span className="hv-planning-topic"><strong>Si necesitas ayuda</strong></span><PlanningIcon kind="questions"/><ChevronDown aria-hidden="true"/></summary><div className="hv-planning-body hv-faq"><p>Consulta los números de emergencia y los establecimientos del distrito antes de viajar. La cobertura y disponibilidad pueden variar.</p><a className="hv-help-link" href="#emergencias">Contactos de emergencia</a></div></details>
</div></section></div></div>
<footer className="hv-footer"><div><strong>Distrito de Huayopata</strong><p>Guía turística independiente</p></div><div><span>FUENTES DE REFERENCIA</span><a href="https://www.munihuayopata.gob.pe/" target="_blank" rel="noreferrer">Municipalidad Distrital de Huayopata</a><a href="https://consultasenlinea.mincetur.gob.pe/fichaInventario/index.aspx?cod_Ficha=6915" target="_blank" rel="noreferrer">Inventario MINCETUR: Wamanmarka</a><a href="https://www.gob.pe/munihuayopata" target="_blank" rel="noreferrer">Escudo: ficha institucional en Gob.pe</a></div><p>© 2026 · La Convención, Cusco, Perú</p></footer>
</>}</div>}</main>}