import {NatureSection,useEditorialReveal} from './Editorial';
import {UpcomingCalendar} from './calendar/UpcomingCalendar';
import RouteExplorer from './RouteExplorer';
import SiteHeader from './SiteHeader';
import LocalGallery from './LocalGallery';
import PlanningIcon from './PlanningIcon';
import JourneyInterlude from './JourneyInterlude';
import {MapPinned,CloudSun,Handshake,ChevronDown} from 'lucide-react';
import ModuleBoundary from './ModuleBoundary';
import ValleyTour from './ValleyTour';
import ValleyHome from './ValleyHome';
import {gsap,useScopedMotion} from './lib/motion';
import { lazy, Suspense, useEffect, useRef, useState } from "react";

const Catalog=lazy(()=>import('./Catalog'));
const ValleyDirectory = lazy(() => import("@/valley-directory"));

export default function Index(){
const [hash,setHash]=useState(()=>location.hash.slice(1));
const map=hash.startsWith('mapa/ruta/')||['mapa','servicios-del-valle','mapa-servicios','quedate','emergencias','directorio-del-valle'].includes(hash);
const panel=hash.split('/')[0]==='catalogo'?'catalog':map?'map':(['planifica','guia-llegada','dudas-visita'].includes(hash)?'plan':(hash.startsWith('rutas/ruta/')||['rutas','experiencias'].includes(hash)?'routes':(['descubre','galeria','naturaleza','celebra','archivo'].includes(hash)?'discover':'home')));
const panelRef=useRef<HTMLDivElement>(null);
useScopedMotion(panelRef,[hash],(root,compact)=>{
 // Keep the map's containing block stable so Leaflet and anchored links
 // do not inherit a temporary transform.
 if(panel==='catalog')return;
 if(map)gsap.fromTo(root,{opacity:.68},{opacity:1,duration:.24,ease:'power2.out',clearProps:'opacity'});
 else gsap.fromTo(root,{opacity:.58,y:compact?5:10},{
  opacity:1,y:0,duration:.32,ease:'power2.out',clearProps:'opacity,transform'
 });
});
useEditorialReveal(hash);
useEffect(()=>{const update=()=>setHash(location.hash.slice(1));window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update)},[]);
useEffect(()=>{window.scrollTo({top:0,behavior:'instant'});if(hash==='guia-llegada'||hash==='dudas-visita'){const d=document.getElementById(hash) as HTMLDetailsElement;if(d)d.open=true}},[hash]);
useEffect(()=>{if(map&&!hash.startsWith('mapa/ruta/')&&hash!=='servicios-del-valle'&&hash!=='mapa'){const go=()=>{const el=document.getElementById(hash);if(el)el.scrollIntoView();return !!el};if(go())return;const observer=new MutationObserver(()=>{if(go())observer.disconnect()});observer.observe(document.body,{childList:true,subtree:true});return()=>observer.disconnect()}},[hash]);
return <main className={'hv-site portal '+panel}>
<SiteHeader key={panel} view={panel}/>
{panel==='home'?<><ValleyHome hash={hash}/><ValleyTour/></>:<div ref={panelRef} className="valley-panel" key={hash}>
{(map||panel==="discover")&&<nav className="valley-sub">
{panel==='discover'&&<><a href="#catalogo">Catálogo</a><a href="#descubre">El distrito</a><a href="#naturaleza">Naturaleza</a><a href="#celebra">Próximas fechas</a></>}
{panel==='map'&&<><a href="#catalogo">Catálogo</a><a href="#planifica">Planifica</a><a href="#mapa">Mapa</a><a href="#quedate">Alojamiento</a><a href="#emergencias">Emergencias</a></>}
</nav>}
{panel==='discover'&&(hash==='naturaleza'?<><NatureSection/><JourneyInterlude/></>:hash==='celebra'?<UpcomingCalendar/>:<section className="hv-discovery"><LocalGallery/></section>)}
{panel==='catalog'&&<Suspense fallback={<p>Cargando catálogo…</p>}><Catalog initial={hash.split('/')[1]}/></Suspense>}
{panel==='routes'&&<RouteExplorer/>}
{map&&<ModuleBoundary><Suspense fallback={<p>Preparando el mapa…</p>}><ValleyDirectory active/></Suspense></ModuleBoundary>}
{panel==='plan'&&<><section className="hv-guide hv-arrival hv-planning-unified" id="planifica" aria-labelledby="guide-title"><div className="hv-section-head"><span>PLANIFICA · A TU RITMO</span><h2 id="guide-title">Lo esencial,<br/>a mano.</h2></div><p className="hv-arrival-intro">Llegada, servicios y dudas. Abre solo lo que necesitas.</p><div className="hv-planning-panels">
<a href="#mapa" className="direct-map"><MapPinned/>Mapa y servicios</a>
<details className="hv-planning-panel" name="planning" id="guia-llegada"><summary><span className="hv-planning-number">02</span><span><strong>Antes de salir</strong><small>Llegada, camino y clima</small></span><PlanningIcon kind="arrival"/><ChevronDown aria-hidden="true"/></summary><div className="hv-planning-body"><div className="hv-arrival-grid"><article><MapPinned className="hv-arrival-icon" aria-hidden="true"/><h3>Cómo llegar</h3><p>Desde Cusco, Ollantaytambo o Quillabamba. Confirma transporte y horarios con el operador.</p><a href="https://www.google.com/maps/search/?api=1&query=Huyro%20Huayopata%20Cusco%20Peru" target="_blank" rel="noreferrer">Ubicar Huyro ↗</a></article><article><CloudSun className="hv-arrival-icon" aria-hidden="true"/><h3>Camino y clima</h3><p>Abrigo, impermeable y protección solar. Revisa la carretera antes de viajar.</p><a href="https://www.gob.pe/sutran" target="_blank" rel="noreferrer">Estado de las vías ↗</a></article><article><Handshake className="hv-arrival-icon" aria-hidden="true"/><h3>Durante la visita</h3><p>Coordina el ingreso a fincas. Pide permiso para fotografiar personas o utilizar drones.</p></article></div></div></details>
<details className="hv-planning-panel" name="planning" id="dudas-visita"><summary><span className="hv-planning-number">03</span><span><strong>Dudas de la visita</strong><small>Fincas, accesos y ayuda</small></span><PlanningIcon kind="questions"/><ChevronDown aria-hidden="true"/></summary><div className="hv-planning-body hv-faq"><details name="visit-faq"><summary>¿Puedo visitar una finca sin reservar?</summary><p>Coordina antes de ir. Las visitas y degustaciones dependen del productor y de la temporada.</p></details><details name="visit-faq"><summary>¿Están garantizados los accesos?</summary><p>Confirma la vía, el clima y los permisos con responsables locales antes de salir.</p></details><details name="visit-faq"><summary>¿Dónde encuentro ayuda?</summary><p>Abre «Mapa y servicios» para consultar los contactos de emergencia. La cobertura y la disponibilidad pueden variar.</p></details></div></details>
</div><div className="hv-municipal-close hv-municipal-close-impact"><span>HUAYOPATA VIVA</span><strong>Información turística de Huayopata.</strong></div></section>
<footer className="hv-footer"><div><strong>HUAYOPATA VIVA</strong><p>Una ventana digital al territorio de Huayopata.</p></div><div><span>FUENTES DE REFERENCIA</span><a href="https://www.munihuayopata.gob.pe/" target="_blank" rel="noreferrer">Municipalidad Distrital de Huayopata</a><a href="https://consultasenlinea.mincetur.gob.pe/fichaInventario/index.aspx?cod_Ficha=6915" target="_blank" rel="noreferrer">Inventario MINCETUR: Wamanmarka</a><a href="https://www.gob.pe/munihuayopata" target="_blank" rel="noreferrer">Escudo: ficha institucional en Gob.pe</a></div><p>© 2026 · Cusco, Perú<br/>Proyecto turístico independiente · en desarrollo</p></footer>
</>}</div>}</main>}