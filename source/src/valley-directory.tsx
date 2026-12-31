import {useContent} from "./lib/content";
import { sitePath } from "@/lib/site";
import {useEffect,useRef,useState,useMemo} from "react";
import {Mountain,Satellite,ArrowUpRight,ArrowDown,Search,Heart,MapPin,Sprout,BedDouble,UtensilsCrossed,Navigation,Stethoscope,Fuel,BusFront,Landmark,Store,Tent,LocateFixed,Download,Phone,ExternalLink,X,SlidersHorizontal,ShieldCheck,Flame,Ambulance} from "lucide-react";
import type {Map as LeafletMap,MarkerClusterGroup,Marker} from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import {type ServicePlace} from "./service-data";
import "./valley-directory.css";
import {journeys,readTrip,stagePhoto,tripHash} from './journeys';
import {ChevronLeft as BackStage,ChevronRight as NextStage} from 'lucide-react';
import {attractions} from "./attractions";
// Reference geometry, UBIGEO 080903. GeoJSON uses longitude first, Leaflet latitude first.
// https://github.com/juaneladio/peru-geojson/blob/master/peru_distrital_simple.geojson
const districtRing:[number,number][]=[[-13.117152, -72.305557], [-13.142385, -72.303468], [-13.172701, -72.400615], [-13.099726, -72.490285], [-13.082346, -72.542056], [-13.106737, -72.600722], [-13.085231, -72.619303], [-13.004493, -72.625839], [-12.947888, -72.589249], [-12.931648, -72.558627], [-12.945213, -72.473704], [-12.97623, -72.447486], [-13.011787, -72.37284], [-13.103539, -72.329314], [-13.117152, -72.305557]];
const corridor=[
 {name:'Amaybamba',lat:-13.00316,lng:-72.51603,area:'Valle de Amaybamba',description:'Desde Cusco, es la primera de las tres zonas del recorrido. En el valle se encuentra Wamanmarka.',source:'https://mapcarta.com/es/N415166333'},
 {name:'Huyro',lat:-13.00697,lng:-72.55418,area:'Capital distrital',description:'Centro del recorrido y capital de Huayopata. Aquí se encuentran la plaza, el mercado y la municipalidad.',source:'https://mapcarta.com/es/20223400'},
 {name:'Huayopata',lat:-13.004081,lng:-72.593637,area:'Sector bajo del valle',description:'Centro poblado situado después de Huyro en dirección a Quillabamba. Comparte su nombre con el distrito.',source:'https://www.deperu.com/centros-poblados/huayopata-45189'},
 {name:'Chuyamayo',lat:-13.004547,lng:-72.598613,area:'Hacia Quillabamba',description:'Caserío de referencia a la salida del recorrido. El punto identifica el poblado, no el límite administrativo ni la ubicación del monumento al oso de anteojos.',source:'https://www.deperu.com/centros-poblados/chuyamayo-45182'}
];
const settlements:ServicePlace[]=corridor.map((p,i)=>({...p,id:'pueblo-'+i,category:'poblados',kind:i===3?'Caserío':'Centro poblado',sourceLabel:i<2?'Mapcarta':'DePerú',note:'Referencia del poblado. Confirma el acceso a cada lugar.'}));
const backgrounds=[
 {label:'Calles',icon:MapPin,url:'https://tile.openstreetmap.org/{z}/{x}/{y}.png',native:19,credit:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'},
 {label:'Satélite',icon:Satellite,url:'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg',native:14,credit:'<a href="https://s2maps.eu">Sentinel-2 cloudless</a> by <a href="https://eox.at">EOX IT Services GmbH</a> (Contains modified Copernicus Sentinel data 2016) · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>'},
 {label:'Relieve',icon:Mountain,url:'https://tile.opentopomap.org/{z}/{x}/{y}.png',native:14,credit:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>, SRTM · © <a href="https://opentopomap.org">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA</a>)'}
] as const;
const cats=[
{id:"poblados",name:"Centros poblados",short:"Poblados",line:"Referencias del valle",icon:MapPin,img:""},
{id:"naturaleza",name:"Naturaleza",short:"Naturaleza",line:"Bosques, agua y paisajes.",icon:Sprout,img:""},
{id:"patrimonio",name:"Patrimonio",short:"Patrimonio",line:"Memoria de piedra.",icon:Landmark,img:""},
{id:"emergencias",name:"Servicios de emergencia",short:"Emergencias",line:"Contactos de ayuda y atención local.",icon:ShieldCheck,img:""},
{id:"sabores",name:"Fincas y sabores",short:"Sabores",line:"Conoce de dónde viene tu próxima taza.",icon:Sprout,img:"https://rhghpitzpdstrraxuogz.supabase.co/storage/v1/object/public/huayopata-media/assets/world/tea-harvest-poster.jpg"},
{id:"dormir",name:"Dormir en el valle",short:"Dormir",line:"Dale una noche más a este paisaje.",icon:BedDouble,img:"https://rhghpitzpdstrraxuogz.supabase.co/storage/v1/object/public/huayopata-media/assets/content/valley.jpg"},
{id:"comer",name:"Una pausa con sabor",short:"Comer",line:"Cocina local, té y conversación.",icon:UtensilsCrossed,img:"https://rhghpitzpdstrraxuogz.supabase.co/storage/v1/object/public/huayopata-media/assets/world/coffee-process-poster.jpg"},
{id:"servicios",name:"A mano en el camino",short:"Servicios",line:"Lo que necesitas para seguir disfrutando.",icon:Navigation,img:"https://rhghpitzpdstrraxuogz.supabase.co/storage/v1/object/public/huayopata-media/assets/world/huayopata-intro-poster.jpg"}
];
const norm=(s:string)=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const aliases:Record<string,string>={
 hotel:'alojamiento',hoteles:'alojamiento',hospedaje:'alojamiento',hospedajes:'alojamiento',hostal:'alojamiento',alojamientos:'alojamiento',dormir:'alojamiento',alojarse:'alojamiento',
 comer:'restaurante',comida:'restaurante',restaurantes:'restaurante',almorzar:'restaurante',
 grifo:'combustible',gasolina:'combustible',gasolinera:'combustible',catarata:'cascada',cataratas:'cascada',cascadas:'cascada',
 huayro:'huyro',huiro:'huyro',huamanmarca:'wamanmarka',wamanmarca:'wamanmarka',huamanmarka:'wamanmarka',fincas:'finca',atractivos:'atractivo',cafes:'cafe',policia:'pnp',posta:'salud'
};
function terms(value:string){
 const words=norm(value).split(/[^a-z0-9]+/).filter(w=>w&&!/^(en|de|del|al|la|las|el|los|un|una|para|donde|por|cerca|y|a|quiero|buscar)$/.test(w));
 return words.filter(w=>w!=='huayopata'||words.length===1).map(w=>aliases[w]??w);
}
const searchLink=(p:ServicePlace)=>"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(p.name+" "+p.area+" Huayopata Cusco Perú");
const routeLink=(p:ServicePlace)=>"https://www.google.com/maps/dir/?api=1&destination="+encodeURIComponent(p.lat!=null?p.lat+","+p.lng:p.name+" "+p.area+" Huayopata Cusco Perú");
function placeIcon(p:Pick<ServicePlace,"category"|"kind">){
 const kind=norm(p.kind);
 if(/comisaría|comisaria|policial|serenazgo|carretera/.test(kind))return ShieldCheck;
 if(/incendio|rescate/.test(kind))return Flame;
 if(/ambulancia/.test(kind))return Ambulance;
 if(/salud|posta|farmacia|hospital/.test(kind))return Stethoscope;
 if(/combustible|grifo/.test(kind))return Fuel;
 if(/transporte|terminal|paradero/.test(kind))return BusFront;
 if(/banco|cajero/.test(kind))return Landmark;
 if(/tienda|compras|mercado/.test(kind))return Store;
 if(/camping/.test(kind))return Tent;
 return cats.find(c=>c.id===p.category)?.icon||MapPin;
}
function Icon({place}:{place:Pick<ServicePlace,"category"|"kind">}){const C=placeIcon(place);return <C size={20} strokeWidth={2.1} aria-hidden="true"/>;}
const markerArt:Record<string,string>={
 naturaleza:'<path d="M3 20 9 6l5 9 3-5 4 10H3Z"/>',
 patrimonio:'<path d="M3 21h18M5 21V9m7 12V9m7 12V9M2 9h20L12 3 2 9Z"/>',
 sabores:'<path d="M5 8h12v7a6 6 0 0 1-12 0V8Zm12 1h2a3 3 0 0 1 0 6h-2M4 21h15M8 3v2m4-2v2"/>',
 dormir:'<path d="M3 18V8m0 6h18m0 4V9H3m2 0V5h6v4m2 0V5h6v4M3 18v2m18-2v2"/>',
 comer:'<path d="M4 3v7a3 3 0 0 0 6 0V3M7 3v18m12-18c-4 2-5 6-5 10h5V3Zm0 10v8"/>',
 emergencias:'<path d="M12 3 3 7v5c0 5 9 9 9 9s9-4 9-9V7l-9-4Z"/>',
 servicios:'<path d="M12 21s7-6 7-12A7 7 0 1 0 5 9c0 6 7 12 7 12Zm0-9a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"/>'
};
function pinArt(p:ServicePlace){const kind=norm(p.kind);const path=/salud|posta|farmacia|hospital/.test(kind)?'<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6V3Z"/>':/combustible|grifo/.test(kind)?'<path d="M4 21V4a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v17M4 9h11m-11 9h12m2-12 3 3v9a2 2 0 0 1-4 0v-5h-2M2 21h16"/>':markerArt[p.category]||markerArt.servicios;return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`}
function createPin(p:ServicePlace,number:string){
 const wrapper=document.createElement("span");
 const category=cats.some(c=>c.id===p.category)?p.category:"servicios";
 wrapper.classList.add("vd-pin","vd-pin-"+category);
 // pinArt selects only constant SVG paths; no user content enters this markup.
 const icon=document.createElement("span");
 icon.innerHTML=pinArt({...p,category});
 while(icon.firstChild)wrapper.appendChild(icon.firstChild);
 const label=document.createElement("span");label.className="vd-pin-number";label.textContent=number;
 wrapper.appendChild(label);return wrapper;
}
const visitTip=(p:ServicePlace)=>p.category==="emergencias"?"Indica qué ocurrió, tu ubicación y cuántas personas necesitan ayuda.":p.category==="dormir"?"Consulta habitaciones, precio y horario de ingreso.":p.category==="comer"?"Consulta el horario de atención y el menú del día.":p.category==="sabores"?"Coordina la visita o degustación antes de acudir.":"Consulta atención, horario y disponibilidad antes de ir.";
export default function ValleyDirectory({active=true}:{active?:boolean}){
 const {places:servicePlaces,status:contentStatus}=useContent();
 const [trip,setTrip]=useState(()=>readTrip(location.hash));
 const guide=useRef<HTMLDivElement>(null),routePicker=useRef<HTMLDetailsElement>(null);
 useEffect(()=>{const mq=matchMedia("(min-width:761px)");const sync=()=>{if(mq.matches&&routePicker.current)routePicker.current.open=true};mq.addEventListener("change",sync);return()=>mq.removeEventListener("change",sync)},[]);
 const stage=trip?journeys[trip.route].stops[trip.step]:null;
 const [topicContext,setTopicContext]=useState(()=>{if(trip)return null;const value=new URLSearchParams(window.location.search).get("tema");return value==="te"||value==="cafe"||value==="cacao"?value:null});
 const [mobileView,setMobileView]=useState<"mapa"|"lugares"|"guardados">(topicContext?"lugares":"mapa"),[category,setCategory]=useState(topicContext?"sabores":"todos"),[query,setQuery]=useState(""),[savedOnly,setSavedOnly]=useState(false),[saved,setSaved]=useState<string[]>([]),[ready,setReady]=useState(false),[selected,setSelected]=useState<ServicePlace|null>(null),[notice,setNotice]=useState(""),[expanded,setExpanded]=useState(false);
 const [zone,setZone]=useState('valle');
 const [baseIndex,setBaseIndex]=useState(0);
 const [layerNotice,setLayerNotice]=useState("");
 const [moveMap,setMoveMap]=useState(false);
 const [mapReady,setMapReady]=useState(false),[tilesReady,setTilesReady]=useState(false),[mapError,setMapError]=useState(""),[loadMap,setLoadMap]=useState(false),[mapAttempt,setMapAttempt]=useState(0),[fit,setFit]=useState(0);
 const mount=useRef<HTMLDivElement>(null),map=useRef<LeafletMap|null>(null),layer=useRef<MarkerClusterGroup|null>(null),markers=useRef<Record<string,Marker>>({}),lib=useRef<typeof import("leaflet")|null>(null);
 const detailRef=useRef<HTMLDivElement>(null),selectionTrigger=useRef<HTMLButtonElement|null>(null);
 const selectFromMap=(p:ServicePlace)=>{leaveTour();setSelected(p);setMobileView("mapa")};
 const selectedRef=useRef(selectFromMap); selectedRef.current=selectFromMap;
 useEffect(()=>{if(selected&&window.innerWidth<=760)requestAnimationFrame(()=>detailRef.current?.focus({preventScroll:true}))},[selected]);
 const places=useMemo(()=>[...attractions.map(p=>{
  const files:Record<string,string>={'attraction-pasto-grande':'12460','attraction-12465':'12465','attraction-12942':'12942','attraction-6916':'6916','attraction-6911':'6911','attraction-abra-malaga':'3700'};
  return files[p.id]?{...p,image:sitePath('assets/catalog/'+files[p.id]+'.webp')}:p;
 }),...settlements,...servicePlaces],[servicePlaces]);
 const visible=useMemo(()=>{
  const words=terms(query);
  const results=places.filter(p=>(!topicContext||(p.category==="sabores"&&new RegExp("\\b"+topicContext+"\\b").test(norm(p.name+" "+p.kind+" "+p.description))))&&(category==="todos"||(category==="atractivos"&&["naturaleza","patrimonio"].includes(p.category))||p.category===category)&&(!savedOnly||saved.includes(p.id)));
  if(!words.length)return results;
  if(words.join(' ')==='huayopata')return results.filter(p=>p.name==='Huayopata'||p.name.includes('Huayopata'));
  return results.map(p=>{
   const name=terms(p.name),area=terms(p.area);
   const keys=terms([p.kind,p.category,p.topic, cats.find(c=>c.id===p.category)?.short,p.phone,p.phone?.replace(/\D/g,''),p.description,
    p.category==='dormir'?'alojamiento dormir':'',p.category==='comer'?'restaurante':'',
    p.category==='naturaleza'||p.category==='patrimonio'?'atractivo':''].join(' '));
   const score=words.map(w=>name.includes(w)?12:name.some(n=>n.startsWith(w))?8:area.includes(w)?6:
    keys.includes(w)?4:w==="te"?0:[...keys,...area].some(k=>k.startsWith(w))?2:0);
   return {p,rank:score.every(Boolean)?score.reduce<number>((a,b)=>a+b,0):0};
  }).filter(x=>x.rank).sort((a,b)=>b.rank-a.rank).map(x=>x.p);
 },[category,query,savedOnly,saved,places,topicContext]);
 const mapped=useMemo(()=>visible.filter(p=>p.lat!=null&&p.lng!=null),[visible]);
 const current=selected&&visible.some(p=>p.id===selected.id)?selected:null;
 useEffect(()=>{try{const s=JSON.parse(localStorage.getItem("hv-saved-services")||"[]");if(Array.isArray(s))setSaved(s.filter((id:unknown)=>typeof id==="string"&&places.some(p=>p.id===id)))}catch{}setReady(true)},[]);
 useEffect(()=>{if(ready)try{localStorage.setItem("hv-saved-services",JSON.stringify(saved))}catch{setNotice("No se pudo guardar en este navegador. Puedes descargar tus lugares.")}},[saved,ready]);
 useEffect(()=>{if(active)setLoadMap(true)},[active]);
 useEffect(()=>{if(!active||!loadMap||!mount.current)return;let cancelled=false;let observer:ResizeObserver|undefined;
 setMapReady(false);setTilesReady(false);setMapError("");
 import("leaflet").then(async ({default:L})=>{await import("leaflet.markercluster");if(cancelled||!mount.current)return;lib.current=L;const m=L.map(mount.current,{scrollWheelZoom:false,dragging:!matchMedia("(max-width:760px) and (pointer:coarse)").matches,maxZoom:19}).setView([-13.007,-72.546],13);map.current=m;layer.current=L.markerClusterGroup({
  showCoverageOnHover:false,maxClusterRadius:64,spiderfyDistanceMultiplier:1.6,
  animate:false,
  iconCreateFunction:cluster=>{const count=cluster.getChildCount();return L.divIcon({className:"vd-cluster",iconSize:[52,52],html:`<span aria-label="${count} lugares cercanos. Acercar el mapa"><strong>${count}</strong><small>lugares</small></span>`})}
 }).addTo(m);
 const labelClusters=()=>mount.current?.querySelectorAll<HTMLElement>(".vd-cluster").forEach(el=>{el.setAttribute("aria-label",el.querySelector("span")?.getAttribute("aria-label")||"Acercar grupo de lugares")});
 m.on("layeradd zoomend",labelClusters);
 layer.current.on("animationend",labelClusters);
 L.polygon(districtRing,{className:'hv-boundary',interactive:false,color:'#155d4b',weight:2,dashArray:'7 5',fillOpacity:.065}).addTo(m);
 observer=new ResizeObserver(()=>m.invalidateSize());observer.observe(mount.current);
 requestAnimationFrame(()=>{if(!cancelled){m.invalidateSize();setMapReady(true)}});

 }).catch(()=>{if(!cancelled)setMapError("No se pudo iniciar el mapa. Reintenta o utiliza las fichas para consultar los lugares.")});
 return()=>{cancelled=true;observer?.disconnect();map.current?.remove();map.current=null;lib.current=null;layer.current=null;markers.current={}}
 },[active,loadMap,mapAttempt]);
 // Swap only the basemap so zoom, route, clusters and the selected place survive.
 useEffect(()=>{
  const m=map.current,L=lib.current;
  if(!mapReady||!m||!L)return;
  const base=backgrounds[baseIndex];
  const tiles=L.tileLayer(base.url,{maxZoom:19,maxNativeZoom:base.native,attribution:base.credit,updateWhenIdle:true,keepBuffer:1});
  let failed=0,loaded=0,done=false;
  setMapError('');setTilesReady(false);
  const recover=()=>{
   if(done)return;
   done=true;
   if(baseIndex){setLayerNotice('No se pudo cargar '+base.label+'. Volvimos a Calles.');setBaseIndex(0)}
   else setMapError('No se pudo cargar la cartografía. Prueba otra vista o reintenta.');
  };
  const timer=window.setTimeout(()=>{if(!loaded)recover()},15000);
  tiles.on('loading',()=>{failed=0;loaded=0});
  tiles.on('tileload',()=>{loaded++});
  tiles.on('tileerror',()=>{failed++});
  tiles.on('load',()=>{
   if(done)return;
   window.clearTimeout(timer);
   if(!loaded&&failed){recover();return}
   setTilesReady(true);
   if(failed)setLayerNotice('La cobertura de esta vista es parcial. Puedes cambiar de capa.');
  });
  tiles.addTo(m);
  return()=>{done=true;window.clearTimeout(timer);if(m.hasLayer(tiles))tiles.remove();tiles.off()};
 },[mapReady,baseIndex,mapAttempt]);

 useEffect(()=>{
  if(!mapReady)return;
  const mq=matchMedia('(max-width:760px) and (pointer:coarse)');
  const sync=()=>{const m=map.current;if(!m)return;if(mq.matches&&!moveMap)m.dragging.disable();else m.dragging.enable()};
  sync();mq.addEventListener('change',sync);return()=>mq.removeEventListener('change',sync);
 },[mapReady,moveMap]);
 useEffect(()=>{if(mobileView!=="mapa")setMoveMap(false)},[mobileView]);
 useEffect(()=>{const L=lib.current,m=map.current,g=layer.current;if(!mapReady||!L||!m||!g)return;g.clearLayers();markers.current={};
 mapped.forEach((p,index)=>{const number=String(index+1).padStart(2,"0");const marker=L.marker([p.lat!,p.lng!],{title:`Punto ${number}: ${p.name}`,icon:L.divIcon({className:"vd-pin-wrap",html:createPin(p,number),iconSize:[44,48],iconAnchor:[22,45]})}).addTo(g);const popup=document.createElement("div");const title=document.createElement("strong");title.textContent=p.name;const sub=document.createElement("p");sub.textContent=p.kind+" · "+p.area;const a=document.createElement("a");a.href=routeLink(p);a.target="_blank";a.rel="noreferrer";a.textContent="Cómo llegar ↗";const detail=document.createElement("p");detail.textContent=visitTip(p);popup.append(title,sub,detail,a);marker.bindPopup(popup);marker.on("click",()=>selectedRef.current(p));markers.current[p.id]=marker});

 },[mapReady,mapped]);
 const overview=!trip&&!query.trim()&&!topicContext&&!savedOnly&&category==='todos'&&!current;
 const exactName=terms(query).join(' ');
 const named=exactName?visible.find(p=>p.name.split('·').some(part=>terms(part).join(' ')===exactName)):undefined;
 const target=current??named??(visible.length===1?visible[0]:undefined);
 const noPoint=!!target&&(target.lat==null||target.lng==null);
 useEffect(()=>{
  const m=map.current,L=lib.current,container=mount.current;
  if(!mapReady||!m||!L||!container)return;
  m.stop();m.closePopup();
  Object.entries(markers.current).forEach(([id,item])=>item.getElement()?.classList.toggle('is-active',id===current?.id));
  if((overview&&zone!=='servicios')||(stage&&!current))return;
  // A mobile list hides Leaflet. Fit only after layout has a measurable viewport.
  const focus=()=>{
   if(!container.clientWidth||!container.clientHeight||map.current!==m)return;
   m.stop();m.invalidateSize({pan:false});
   const marker=target?markers.current[target.id]:undefined;
   if(marker){
    m.setView(marker.getLatLng(),current?17:16,{animate:false});
    if(current||named){
     const popup=marker.getPopup();
     if(popup)popup.setLatLng(marker.getLatLng()).openOn(m);
     marker.getElement()?.classList.add('is-active');
    }
   }else if(noPoint||!mapped.length){
    m.fitBounds(districtRing,{padding:[20,20],animate:false});
   }else{
    m.fitBounds(L.latLngBounds(mapped.map(p=>[p.lat!,p.lng!])),{padding:[35,35],maxZoom:15,animate:false});
   }
  };
  const frame=requestAnimationFrame(focus);
  const resize=new ResizeObserver(focus);resize.observe(container);
  return()=>{cancelAnimationFrame(frame);resize.disconnect()};
 },[current,target,noPoint,overview,zone,stage,mapReady,mapped,mobileView,fit,expanded]);
 useEffect(()=>{
  const m=map.current,L=lib.current;
  if(!mapReady||!m||!L||!overview||zone==='servicios')return;
  const group=L.layerGroup().addTo(m);
  const focus=corridor.find(p=>p.name===zone);
  const district=zone==='distrito';
  const toggleClusters=()=>{
   m.getContainer().classList.toggle('hv-overview',!focus&&m.getZoom()<=13);
   m.getContainer().classList.toggle('hv-far',m.getZoom()<=11);
  };
  m.on('zoomend',toggleClusters);
  toggleClusters();
  const draw=()=>{
   m.invalidateSize({pan:false});
   if(district)m.fitBounds(districtRing,{padding:[18,18],animate:false});
   else if(focus)m.setView([focus.lat,focus.lng],15,{animate:false});
   else m.fitBounds(corridor.map(p=>[p.lat,p.lng] as [number,number]),{padding:[58,40],maxZoom:14,animate:false});
  };
  const frame=requestAnimationFrame(draw);
  corridor.forEach((p,i)=>{
   if(i===3&&!focus)return;
   const color=['#855123','#155641','#364e86','#514637'][i];
   const pin=L.marker([p.lat,p.lng],{title:p.name,alt:p.name,zIndexOffset:1200,
    icon:L.divIcon({className:district?'hv-town-pin hv-town-small':'hv-town-pin',iconSize:[30,30],iconAnchor:[15,15],html:'<span style="background:'+color+'">'+(i===3?'↗':i+1)+'</span>'})}).addTo(group);
   pin.on('click',()=>setZone(p.name));
   if(!district&&(!focus||p.name===focus.name))pin.bindTooltip(p.name,{permanent:true,direction:i===1?'bottom':'top',offset:[0,i===1?17:-17],className:'hv-town-name'});
  });
  return()=>{cancelAnimationFrame(frame);m.off('zoomend',toggleClusters);m.getContainer().classList.remove('hv-overview','hv-far');group.remove()};
 },[zone,overview,mapReady,expanded,mobileView,fit,mapped]);
 // Animate to a documented point only. Unlocated stops keep the district overview.
 useEffect(()=>{
  const m=map.current,L=lib.current;
  if(!m||!mapReady||!L||!stage||current||mobileView!=='mapa')return;
  m.stop();m.invalidateSize({pan:false});
  const point=mapped.find(p=>p.id===stage.pin);
  if(!point){
   m.fitBounds(districtRing,{padding:[20,20],animate:false});
   return;
  }
  const coords=L.latLng(point.lat!,point.lng!);
  const halo=L.circleMarker(coords,{radius:26,color:'#975317',weight:3,fillColor:'#ffcc60',fillOpacity:.32,interactive:false,className:'trip-halo'}).addTo(m);
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)m.setView(coords,stage.zoom,{animate:false});
  else m.flyTo(coords,stage.zoom,{duration:1.15});
  return()=>{halo.remove();if(map.current===m)m.stop()};
 },[stage,mapReady,mapped,current,mobileView]);
 useEffect(()=>{
  if(!trip)return;
  const handle=requestAnimationFrame(()=>{
   const el=guide.current;
   if(el)window.scrollTo({top:el.getBoundingClientRect().top+scrollY-98,behavior:'instant'});
  });
  return()=>cancelAnimationFrame(handle);
 },[trip]);
 function guideTo(route:number,step:number){
  clearTopic();setSelected(null);setSavedOnly(false);setQuery('');setCategory('todos');setMobileView('mapa');
  setTrip({route,step});
  history.replaceState(null,'',tripHash('mapa',route,step));
 }
 function leaveTour(){
  if(!trip)return;
  setTrip(null);setFit(v=>v+1);history.replaceState(null,'','#mapa');
 }
 function clearTopic(){
  setTopicContext(null);
  const url=new URL(window.location.href);
  if(url.searchParams.has("tema")){url.searchParams.delete("tema");window.history.replaceState(null,"",url)}
 }
 function resetValley(){
  showAll();setMobileView('mapa');setZone('valle');setFit(n=>n+1);
  setExpanded(false);setMoveMap(false);setBaseIndex(0);setLayerNotice('');
  if(routePicker.current&&innerWidth<=760)routePicker.current.open=false;
  document.querySelector('.vd-filter-panel')?.removeAttribute('open');
  requestAnimationFrame(()=>{
   document.querySelector('.vd-list')?.scrollTo(0,0);
   document.querySelector('.valley-map-head')?.scrollIntoView({block:'start',behavior:'instant'});
  });
 }
 function showAll(keepQuery=false){leaveTour();
  clearTopic();setCategory("todos");if(!keepQuery)setQuery("");setSavedOnly(false);setSelected(null);setMobileView("lugares");
 }
 function showSaved(enabled:boolean){leaveTour();
  clearTopic();setCategory("todos");setQuery("");setSavedOnly(enabled);setSelected(null);setMobileView(enabled?"guardados":"lugares");
 }
 function choose(id:string){clearTopic();setMobileView("lugares");setCategory(id);setQuery("");setSavedOnly(false);setSelected(null);document.getElementById("resultados-servicios")?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"})}
 function selectPlace(p:ServicePlace,trigger:HTMLButtonElement){leaveTour();selectionTrigger.current=trigger;setMobileView(v=>v==="guardados"?v:"lugares");setSelected(p);if(window.innerWidth<=760)requestAnimationFrame(()=>document.querySelector(".vd-detail")?.scrollIntoView({behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth",block:"start"}))}
 function toggle(p:ServicePlace){setSaved(s=>s.includes(p.id)?s.filter(id=>id!==p.id):[...s,p.id]);setNotice(saved.includes(p.id)?"Lugar retirado de tus guardados.":"Lugar guardado en este navegador.")}
 function download(){const list=places.filter(p=>saved.includes(p.id));const t=["MIS LUGARES · HUAYOPATA VIVA","Confirma atención y acceso antes de visitar.",...list.map(p=>p.name+"\n"+p.area+"\n"+routeLink(p)+"\n"+(p.phone||"")+"\n"+p.source)].join("\n\n");const url=URL.createObjectURL(new Blob([t],{type:"text/plain;charset=utf-8"}));const a=document.createElement("a");a.href=url;a.download="Mis-lugares-Huayopata.txt";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);setNotice("Tus lugares están descargados. Los mapas necesitan conexión.")}
 function locate(){leaveTour();if(!navigator.geolocation){setNotice("Tu navegador no ofrece ubicación.");return}setNotice("Buscando tu ubicación…");navigator.geolocation.getCurrentPosition(pos=>{const L=lib.current,m=map.current;if(!L||!m)return;L.circleMarker([pos.coords.latitude,pos.coords.longitude],{radius:8}).addTo(m).bindPopup("Tu ubicación aproximada").openPopup();m.setView([pos.coords.latitude,pos.coords.longitude],14,{animate:false});setNotice("Ubicación mostrada. No se guarda en este sitio.")},()=>setNotice("No se pudo obtener tu ubicación. Puedes explorar el mapa manualmente."),{timeout:10000,maximumAge:60000})}
 return <section className="vd" id="quedate" aria-labelledby="stay-title">
 <span className="vd-page-anchor" id="mapa" aria-hidden="true"/><div className="vd-tool-intro valley-map-head"><div><h1 id="stay-title">Mapa y servicios</h1><a href="#emergencias"><ShieldCheck size={16}/> Emergencias</a></div></div>
 <div className="vd-directory" id="directorio-del-valle">

 <div className="vd-map-entry" data-view={mobileView}><span id="mapa-servicios" className="vd-anchor" aria-hidden="true"/>
{topicContext&&<div className="vd-topic-context" role="status"><div><strong>{topicContext==="te"?"Lugares relacionados con el té":topicContext==="cacao"?"Lugares relacionados con el cacao":"Lugares relacionados con el café"}</strong><p>Referencias del directorio. Consulta atención y coordina antes de ir.</p><a href={sitePath(topicContext==="cacao"?"/#catalogo/produccion":"/descubre/"+topicContext+"/#visita")}>← Volver</a></div><button onClick={()=>showAll()}>Ver todos los lugares</button></div>}

 <div className="vd-controls vd-controls-simplified" id="resultados-servicios"><div className="vd-search"><label htmlFor="vd-query" style={{cursor:'text',display:'grid',placeItems:'center',minHeight:44}}><Search size={20} aria-hidden="true"/></label><input id="vd-query" aria-label="Buscar servicios" type="search" enterKeyHint="search" onKeyDown={e=>{if(e.key==='Enter'){e.currentTarget.blur();document.querySelector<HTMLElement>('.vd-results')?.scrollIntoView({block:'center'})}}} name="buscar-servicios"  autoComplete="off" placeholder="Buscar lugar o servicio…" value={query} onChange={e=>{showAll(true);setQuery(e.target.value)}}/>{query&&<button aria-label="Limpiar búsqueda" onClick={()=>setQuery("")}><X size={17}/></button>}</div><button className="vd-saved" aria-pressed={savedOnly} onClick={()=>showSaved(!savedOnly)}><Heart size={18}/> <span>Guardados</span><b>{saved.length}</b></button></div>
 <div className="vd-filter-row"><details className="vd-filter-panel"><summary><SlidersHorizontal size={17}/> Filtrar <span>{category==="todos"?"Todos":category==="atractivos"?"Atractivos":cats.find(c=>c.id===category)?.short||"Todos"}</span></summary><div className="vd-filters" aria-label="Filtrar servicios">{[{id:"todos",short:"Todos"},{id:"atractivos",short:"Atractivos"},...cats].map(c=><button key={c.id} aria-pressed={category===c.id} onClick={e=>{leaveTour();clearTopic();setCategory(c.id);setMobileView("lugares");setSelected(null);e.currentTarget.closest("details")!.open=false}}>{c.short}<span>{c.id==="todos"?places.length:c.id==="atractivos"?attractions.length:places.filter(p=>p.category===c.id).length}</span></button>)}</div></details>{saved.length>0&&<button className={"vd-download-link"+(mobileView==="guardados"?" is-saved-view":"")} onClick={download}><Download size={16}/> Descargar guardados</button>}</div>
 {(category!=="todos"||topicContext||savedOnly)&&<div className="vd-filter-context"><button onClick={()=>showAll()}>Restablecer filtros</button></div>}
 <div className="vd-mobile-tabs" role="group" aria-label="Vista del directorio"><button aria-pressed={mobileView==="mapa"} onClick={()=>{setMobileView("mapa");requestAnimationFrame(()=>document.querySelector(".hv-wayfinding")?.scrollIntoView({block:"start",behavior:"instant"}))}}><MapPin size={16} aria-hidden="true"/>Mapa</button><button aria-pressed={mobileView==="lugares"} onClick={()=>{leaveTour();setMobileView("lugares");setSavedOnly(false)}}><Search size={16} aria-hidden="true"/>Lugares</button><button aria-pressed={mobileView==="guardados"} onClick={()=>showSaved(true)}><Heart size={16} aria-hidden="true"/>Guardados ({saved.length})</button></div>
 {trip&&stage&&<div className="trip-guide" ref={guide}>
  <img key={stage.photo} src={stagePhoto(stage)} alt={stage.caption}/>
  <div aria-live="polite"><small>Día {stage.day} · Parada {trip.step+1} de {journeys[trip.route].stops.length}{stage.caption.startsWith('Opción')?' · '+stage.caption.split(' · ')[0]:''}</small>
   <strong>{stage.title}</strong><span>{stage.pin&&!mapped.some(p=>p.id===stage.pin)?'Referencia no disponible en esta vista':stage.reference}</span></div>
  <div className="trip-nav">
   <button aria-label="Parada anterior en el mapa" disabled={!trip.step} onClick={()=>guideTo(trip.route,trip.step-1)}><BackStage/></button>
   <button aria-label="Parada siguiente en el mapa" disabled={trip.step===journeys[trip.route].stops.length-1} onClick={()=>guideTo(trip.route,trip.step+1)}><NextStage/></button>
   <a href={tripHash('planifica',trip.route,trip.step)}>Ver itinerario</a>
   <button onClick={leaveTour}>Mapa libre</button>
  </div>
 </div>}
 <div className={"vd-map-layout vd-mobile-"+mobileView+(expanded?" vd-expanded":"")}><div className="vd-results"><div className="vd-result-count" aria-live="polite"><SlidersHorizontal size={15}/>{visible.length} fichas · {mapped.length} puntos en el mapa</div><div className="vd-list">{visible.map(p=><article key={p.id} className={"vd-result"+(current?.id===p.id?" is-selected":"")}><button className="vd-select" onClick={e=>selectPlace(p,e.currentTarget)} aria-pressed={current?.id===p.id}><span className={"vd-list-icon vd-color-"+p.category}><Icon place={p}/></span><span><small>{p.kind} · {p.area}</small><strong>{p.name}</strong><span className="vd-location-label">{p.contactOnly?"Atención telefónica · "+(p.phoneDisplay||p.phone):p.lat!=null?<>Punto {String(mapped.findIndex(item=>item.id===p.id)+1).padStart(2,"0")} · Ubicado en el mapa</>:"Ubicación exacta por confirmar"}</span></span></button><button className="vd-heart" aria-label={(saved.includes(p.id)?"Quitar guardado: ":"Guardar: ")+p.name} aria-pressed={saved.includes(p.id)} onClick={()=>toggle(p)}><Heart size={19} fill={saved.includes(p.id)?"currentColor":"none"}/></button></article>)}{!visible.length&&<div className="vd-empty">{savedOnly&&!saved.length?<Heart aria-hidden="true"/>:<Search aria-hidden="true"/>}<h3>{savedOnly&&!saved.length?"Tu viaje empieza con un lugar":"No encontramos esa parada"}</h3><p>{savedOnly&&!saved.length?"Toca el corazón de una ficha para guardarla aquí y consultarla después.":savedOnly?"Ningún guardado coincide con esta búsqueda. Prueba otro nombre.":"No hay coincidencias en esta selección. Revisa los filtros o prueba otro nombre."}</p>{query.trim()&&(category!=="todos"||topicContext||savedOnly)&&<button onClick={()=>showAll(true)}>Buscar «{query.trim()}» en todo el directorio</button>}<button onClick={()=>showAll()}>{savedOnly&&!saved.length?"Descubrir lugares":"Mostrar todos los lugares"}</button></div>}</div></div>
 <div className="vd-map-side" data-base={baseIndex}>
 <style>{`
 #root .vd .valley-map-head{scroll-margin-top:78px;padding:4px 0 12px}
 #root .vd .valley-map-head>div{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}
 #root .vd .valley-map-head h1{font-size:clamp(26px,4vw,48px);margin:0}
 #root .vd .valley-map-head a{display:inline-flex;align-items:center;gap:5px;min-height:44px;color:#803721;font:600 13px system-ui}
 #root .vd .vd-shortcuts{display:block;margin:16px 0}
 #root .vd .vd-shortcuts .vd-trip-picker{width:100%}
 .hv-wayfinding{scroll-margin-top:80px;background:#164639;color:white;display:flex;gap:6px;align-items:center;justify-content:space-between;padding:5px 10px}
 .hv-wayfinding select,.hv-wayfinding button,.hv-wayfinding strong{min-width:0;color:white;background:transparent;font:600 14px system-ui;border:0;min-height:44px;cursor:pointer}
 .hv-wayfinding strong{display:flex;align-items:center;overflow-wrap:anywhere;cursor:auto}
 .hv-wayfinding select{flex:1;max-width:240px}
 .hv-wayfinding select option{background:white;color:#143c31}
 .hv-wayfinding button{flex:none;padding:0 6px;color:#ffe3a6}
 .hv-wayfinding :focus-visible{outline:2px solid white}
 .hv-route-key{padding:14px 16px;color:#24483c;font:14px/1.5 system-ui}
 .hv-route-key p{margin:4px 0}
 .hv-route-key a{color:inherit;text-decoration:underline}
 .vd .vd-detail:has(.vd-map-invite){display:none}
 #root .vd .vd-map-side .vd-map-tools{padding:3px 8px}
 #root .vd .vd-map-side .vd-map-tools button{min-height:44px}
 @media(max-width:760px){
 #root .portal.map .vd{padding-top:6px}
 #root .vd .vd-map-entry{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px}
 #root .vd .vd-map-entry>*{grid-column:1/-1;margin-block:0}
 #root .vd .vd-map-entry .vd-controls{grid-column:1;min-width:0;margin:0}
 #root .vd .vd-map-entry .vd-filter-row{grid-column:2;margin:0;align-self:center}
 #root .vd .vd-filter-panel summary span{display:none}
 #root .vd .vd-filter-panel summary{padding:6px 9px;min-height:44px}
 #root .vd .vd-search{padding-inline:9px;gap:6px}
 #root .vd .vd-search input{width:100%;min-width:0}
 #root .vd .vd-mobile-tabs{margin:0}
 #root .vd .vd-map-entry .vd-filter-row:has(details[open]),#root .vd .vd-map-entry .vd-filter-row:has(.vd-download-link){grid-column:1/-1}
 .vd :is(.vd-mobile-lugares,.vd-mobile-guardados) :is(.hv-wayfinding,.hv-route-key){display:none}
 .hv-wayfinding select,.hv-wayfinding strong,.hv-wayfinding button{font-size:13px}
 #root .vd .vd-map-tools button{font-size:12px;padding:4px}
 #root .vd .vd-shortcuts{margin-top:8px}
 }
 @media(max-width:360px){#root .vd .valley-map-head h1{font-size:23px}#root .vd .valley-map-head a{font-size:11px}}

 .vd .hv-layers{display:flex;gap:4px;background:#eff3eb;padding:6px;border-block:1px solid #d6dfd3}
 .vd .hv-layers button{flex:1;display:flex;justify-content:center;align-items:center;gap:6px;min-height:44px;padding:4px;border:0;border-radius:8px;background:transparent;color:#264d40;font:600 14px system-ui;cursor:pointer}
 .vd .hv-layers button[aria-pressed=true]{background:#174c3e;color:white}
 .vd .hv-layers button:focus-visible{outline:3px solid #bf741d;outline-offset:-3px}
 .vd .hv-layer-note{font:13px/1.4 system-ui;color:#24483c;background:#fff9e8;padding:8px 14px;margin:0}
 .vd .hv-far .hv-town-name{display:none}
 .vd .hv-far .hv-town-pin span{transform:scale(.74)}
 .vd [data-base="1"] .hv-boundary{stroke:#ffe599;fill-opacity:0}
 .vd .vd-map .leaflet-control-attribution{max-width:100%;white-space:normal;line-height:1.3;font-size:10px}
 @media(max-width:760px){.vd :is(.vd-mobile-lugares,.vd-mobile-guardados) :is(.hv-layers,.hv-layer-note){display:none}}
 @media(max-width:370px){.vd .hv-layers button{font-size:12px;gap:3px}}
 `}</style><div className="hv-wayfinding">{overview?<select aria-label="Vista del distrito" value={zone} onChange={e=>{setZone(e.target.value);if(e.target.value==='servicios')setFit(x=>x+1)}}>
 <option value="valle">Las tres zonas</option><option value="distrito">Todo el distrito</option>
 {corridor.map((p,i)=><option key={p.name} value={p.name}>{i===3?'Salida':i+1} · {p.name}{i===1?' (capital)':''}</option>)}<option value="servicios">Todos los puntos</option></select>:<strong aria-live="polite">{stage?stage.title:target?.name|| (savedOnly?'Guardados':query.trim()||cats.find(c=>c.id===category)?.short||'Resultados')} · {stage?'Ruta':visible.length===1?'1 lugar':visible.length+' lugares'}</strong>}
 <button type="button" onClick={resetValley}>↶ Volver al valle</button></div><div className="vd-map-tools"><span>Huayopata · Cusco</span><div><button disabled={!mapReady} onClick={()=>{leaveTour();setSelected(null);setZone("servicios");setFit(x=>x+1)}}>Ver servicios</button><button disabled={!mapReady} onClick={locate} aria-label="Mostrar mi ubicación"><LocateFixed size={18}/></button><button className="vd-touch-move" disabled={!mapReady} aria-pressed={moveMap} onClick={()=>setMoveMap(v=>!v)}>{moveMap?"Soltar mapa":"Mover mapa"}</button><button onClick={()=>setExpanded(!expanded)} aria-pressed={expanded}>{expanded?"Reducir":"Ampliar"}</button></div></div> {!trip&&(noPoint||!mapped.length)&&<p role="status" className="hv-layer-note">{noPoint?target?.name+' · Sin coordenadas verificadas.':'Sin puntos para esta búsqueda.'} Se muestra el distrito completo.</p>}
 {(layerNotice||baseIndex===1)&&<p role="status" className="hv-layer-note">{layerNotice||'Sentinel-2 · Imágenes de 2016. Para ubicar accesos actuales, consulta Calles.'}</p>}
 <div className={"vd-map"+(moveMap?" vd-map-moving":"")} ref={mount} aria-label="Mapa interactivo de servicios de Huayopata"/>{(!mapReady||!tilesReady)&&!mapError&&<div className="vd-map-loading" role="status">Preparando el mapa del valle…</div>}{mapError&&<div className="vd-map-recovery" role="status"><p>{mapError}</p><button onClick={()=>{setMapError("");setMapAttempt(v=>v+1)}}>Reintentar mapa ↻</button></div>}
<div role="group" className="hv-layers" aria-label="Fondo del mapa">{backgrounds.map(({label,icon:Icon},index)=><button type="button" key={label} aria-pressed={index===baseIndex} onClick={()=>{setLayerNotice('');setBaseIndex(index)}}><Icon size={16} aria-hidden="true"/>{label}</button>)}</div>
 {overview&&<div className="hv-route-key"><strong>Desde Cusco hacia Quillabamba</strong><p>{corridor.find(p=>p.name===zone)?.description||'1 Amaybamba → 2 Huyro (capital) → 3 Huayopata → Chuyamayo'}</p><small>Contorno aproximado · <a href="https://github.com/juaneladio/peru-geojson" target="_blank" rel="noreferrer">Cartografía</a></small></div>}
 <div ref={detailRef} className="vd-detail" tabIndex={-1} aria-label={current?"Ficha de "+current.name:"Detalle del lugar"} aria-live="polite">{current?<><div className="vd-detail-head"><span className={"vd-list-icon vd-color-"+current.category}><Icon place={current}/></span><div><small>{current.kind}</small><h3>{current.name}</h3></div><button aria-label="Cerrar ficha" onClick={()=>{setSelected(null);selectionTrigger.current?.focus({preventScroll:window.innerWidth>760})}}><X size={18}/></button></div>{current.image&&<img className="vd-detail-photo" src={current.image} alt={"Imagen del capítulo "+current.name} loading="lazy"/>}<p>{current.description}</p>{current.topic&&<a className="vd-topic-link" href={sitePath("/descubre/"+current.topic)}>Explorar esta historia <ArrowUpRight size={17}/></a>}<div className="vd-place-facts"><div><span>UBICACIÓN</span><strong>{current.area}</strong><small>{current.lat!=null?`${current.lat.toFixed(5)}, ${current.lng?.toFixed(5)}`:current.contactOnly?"Contacto telefónico; sin marcador en el mapa":"Punto exacto por confirmar. Consulta con el establecimiento."}</small></div><div><span>{current.category==="emergencias"?"AL PEDIR AYUDA":"ANTES DE VISITAR"}</span><strong>{visitTip(current)}</strong><small>{current.category==="emergencias"?"Sigue las indicaciones del operador.":"Horario y disponibilidad no confirmados."}</small></div></div><div className="vd-detail-actions">{current.lat!=null&&mobileView!=="mapa"&&<button className="vd-show-on-map" onClick={()=>{setMobileView("mapa");requestAnimationFrame(()=>document.querySelector(".hv-wayfinding")?.scrollIntoView({block:"start",behavior:"instant"}))}}><MapPin size={16} aria-hidden="true"/> Ver en el mapa</button>}{!current.contactOnly&&<a className="vd-primary" href={current.lat!=null?routeLink(current):searchLink(current)} target="_blank" rel="noreferrer"><Navigation size={16}/>{current.lat!=null?"Cómo llegar":"Buscar ubicación"}</a>}{current.phone&&<a href={"tel:"+current.phone}><Phone size={16}/> Llamar {current.phoneDisplay||current.phone}</a>}{current.whatsapp&&<a href={current.whatsapp} target="_blank" rel="noreferrer">WhatsApp ↗</a>}<button aria-pressed={saved.includes(current.id)} onClick={()=>toggle(current)}><Heart size={16}/>{saved.includes(current.id)?"Guardado":"Guardar"}</button></div><div className="vd-source"><span>Fuente: </span><a href={current.source} target="_blank" rel="noreferrer">{current.sourceLabel} <ExternalLink size={12}/></a><span> · {current.note}</span>{current.coordinateSource&&<a href={current.coordinateSource} target="_blank" rel="noreferrer"> Referencia cartográfica ↗</a>}{current.phoneSource&&<a href={current.phoneSource} target="_blank" rel="noreferrer"> Fuente del teléfono ↗</a>}</div></>:<div className="vd-map-invite"><MapPin/><div><h3>Selecciona un lugar</h3><p>Consulta cómo llegar y sus contactos disponibles.</p></div></div>}</div></div></div>
 <div className="vd-shortcuts">{!trip&&!topicContext&&<details ref={routePicker} className="vd-trip-picker" open={!matchMedia("(max-width:760px)").matches}><summary>Rutas por días <span aria-hidden="true">⌄</span></summary><div className="trip-choices" role="group" aria-label="Rutas por días">{journeys.map((j,i)=>
 <button key={j.name} onClick={()=>guideTo(i,0)}><span><small>{i+1} {i?'días':'día'}</small>{j.name}</span><NextStage size={18}/></button>)}</div></details>}</div>
 {contentStatus==="backup"&&<p role="status" className="vd-notice">Mostrando la copia guardada de los servicios; no se pudo consultar la base de datos.</p>}<div className="vd-map-foot"><p>Selección de referencias públicas, con mayor cobertura en Huyro y el corredor de Amaybamba. No es un censo completo ni indica disponibilidad en tiempo real. Confirma atención antes de ir.</p><a href={sitePath("/servicios-huayopata.json")} download>Datos y fuentes ↓</a><a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noreferrer">Corregir un punto ↗</a></div><p className="vd-notice" role="status">{notice}</p>
 </div>
 <section className="vd-emergency" id="emergencias" aria-labelledby="emergency-title"><div className="vd-emergency-heading"><ShieldCheck size={30}/><div><span className="vd-eyebrow">AYUDA A MANO</span><h3 id="emergency-title">Servicios de emergencia</h3><p>Contactos oficiales para llamar desde Perú. Indica qué ocurrió, dónde estás y cuántas personas necesitan ayuda.</p></div></div><div className="vd-emergency-contacts">{servicePlaces.filter(p=>p.category==="emergencias"&&p.phone).map(p=><article key={p.id}><div className="vd-emergency-label"><Icon place={p}/><small>{p.area}</small></div><h4>{p.name}</h4><a className="vd-emergency-call" href={"tel:"+p.phone} aria-label={"Llamar a "+p.name+": "+(p.phoneDisplay||p.phone)}><Phone size={18}/>{p.phoneDisplay||p.phone}</a><p>{p.description}</p><a className="vd-emergency-source" href={p.phoneSource||p.source} target="_blank" rel="noreferrer">Fuente oficial <ExternalLink size={12}/></a></article>)}</div><div className="vd-emergency-foot"><span>Consulta de fuentes: 28/09/2026. La cobertura y disponibilidad de respuesta dependen de cada servicio.</span><button onClick={()=>choose("emergencias")}>Ver establecimientos y contactos en el directorio <ArrowDown size={16}/></button></div></section>
 </div>
 </section>
}
