import {useEffect,useRef,useState} from 'react';
import {ArrowUpRight,ArrowRight,Camera,MountainSnow,Bean,Leaf,Landmark,Music2} from 'lucide-react';
import {sitePath} from './lib/site';
import DistrictContext from './DistrictContext';
import TerritorialArchive from './TerritorialArchive';
const photo=sitePath('assets/chapters/wamanmarka.webp');
const stories=[
 {slug:'abra-malaga',label:'Bosques de Abra Málaga',note:'Busca entre la neblina las aves que habitan los bosques de queuñas.',image:'catalog/3700',credit:'Inventario MINCETUR'},
 {slug:'cafe',label:'Café de origen',note:'Sigue el viaje del café desde la cosecha en las laderas hasta la taza.',image:'content/coffee',credit:'Archivo Huayopata Viva'},
 {slug:'te',label:'Té de Huyro',note:'Descubre cómo una misma hoja da origen al té verde y al té negro.',image:'content/tea',credit:'Archivo Huayopata Viva'},
 {slug:'wamanmarka',label:'Wamanmarka',note:'Recorre con la mirada los muros de piedra que los incas levantaron en Amaybamba.',image:'content/wamanmarka',credit:'Archivo Huayopata Viva'},
 {slug:'comunidades',label:'Pueblos y tradiciones',note:'Conoce la vida del valle entre la plaza de Huyro y las fiestas de sus comunidades.',image:'chapters/huyro-plaza-1280',credit:'fyal · Wikimedia Commons'}
];
const motifs=[MountainSnow,Bean,Leaf,Landmark,Music2];
function ValleySketch(){
 return <div className="valley-sketch" aria-hidden="true">
 <svg viewBox="0 0 340 72" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
 <circle cx="205" cy="30" r="19" fill="#efb244" stroke="none"/>
 <path fill="#467969" stroke="none" d="M6 60Q48 24 95 41T175 43Q240 15 329 60Z"/>
 <path className="ridge" pathLength="1" d="M2 59L43 44 57 46 96 10 113 30 127 23 167 54 197 41 218 45 254 26 274 42 284 39 335 60M73 31L86 28 94 34 102 24 113 30M37 60Q94 31 162 60M173 60Q222 39 302 60M150 61Q182 62 160 66T183 71"/>
 <path d="M146 16q6-3 10 3 1-7 9-8m-1 16q5-2 8 2 1-5 6-6"/>
 </svg></div>
}
const galleryStyle=`
#root .hv-local-gallery .valley-sketch{width:min(86%,320px);color:#fff4cc;margin:0 0 16px}
#root .hv-discovery .valley-sketch+span{color:#ffd78e;font-size:11px;letter-spacing:.13em}
@media(max-width:540px){
 #root .hv-discovery .hv-story-index nav a.hv-story-card:nth-child(n){display:flex;flex-direction:column;align-items:stretch;gap:10px;position:relative}
 #root .hv-discovery .hv-story-index nav .hv-story-card-photo{width:100%;height:clamp(162px,52vw,240px)}
 #root .hv-discovery .hv-story-index nav .hv-story-card .hv-topic-label{padding:0 20px 4px 0}
 #root .hv-discovery .hv-story-index nav .hv-story-card>svg{position:absolute;top:calc(clamp(162px,52vw,240px) + 16px);right:0;color:var(--ink)}
}
.valley-sketch svg{display:block;width:100%;height:auto}
#root .hv-discovery .hv-story-card{--ink:#285c74}
#root .hv-discovery .hv-story-card:nth-child(2){--ink:#924433}
#root .hv-discovery .hv-story-card:nth-child(3){--ink:#40672e}
#root .hv-discovery .hv-story-card:nth-child(4){--ink:#935319}
#root .hv-discovery .hv-story-card:nth-child(5){--ink:#902952}
#root .hv-story-card .hv-story-card-photo{position:relative;overflow:hidden;border-bottom:3px solid var(--ink)}
#root .hv-story-card .hv-topic-label strong{color:var(--ink)}
#root .hv-story-card .story-motif{display:inline-block;vertical-align:middle;margin:0 9px 4px 0;width:.83em;height:.83em;color:inherit}
#root .hv-story-card:focus-visible{outline:3px solid var(--ink);outline-offset:5px}
@keyframes draw-valley{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@media(prefers-reduced-motion:no-preference){
 .valley-sketch .ridge{stroke-dasharray:1;animation:draw-valley 1.6s ease-out both}
 #root .hv-story-card .hv-story-card-photo img{transition:scale .7s ease-out}
 #root .hv-story-card .story-motif{transition:rotate .35s ease}
 #root .hv-story-card:is(:focus-visible,:active) .story-motif{rotate:-12deg}
 @media(hover:hover){
 #root .hv-story-card:hover .hv-story-card-photo img{scale:1.04}
 #root .hv-story-card:hover .story-motif{rotate:-12deg}
 }
 @supports(animation-timeline:view()){
 #root .hv-story-card .story-motif{animation:unfold-motif linear both;animation-timeline:view();animation-range:entry 0% entry 100%}
 @keyframes unfold-motif{from{rotate:-25deg;scale:.8}to{rotate:0deg;scale:1}}
 }
}
`;
export default function LocalGallery(){
 const [enlarge,setEnlarge]=useState(false),[photoError,setPhotoError]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null);
 const mobilePhoto=photo.replace('wamanmarka.webp','wamanmarka-mobile.webp');
 useEffect(()=>{
  if(!enlarge)return;
  const node=dialog.current;if(!node)return;
  const previous=document.body.style.overflow;
  node.showModal();document.body.style.overflow='hidden';
  return()=>{node.close();document.body.style.overflow=previous;trigger.current?.focus({preventScroll:true})};
 },[enlarge]);
 return <section className="hv-local-gallery" id="galeria" aria-labelledby="gallery-title"><style>{galleryStyle}</style><div className="hv-gallery-grid hv-territory-spread"><div className="hv-gallery-heading hv-territory-copy" data-reveal><ValleySketch/><span>HUAYOPATA · LA CONVENCIÓN</span><h1 id="gallery-title">De las cumbres al valle del Lucumayo</h1><p>En el camino de Cusco a Quillabamba, Huayopata enlaza los bosques de montaña del Abra Málaga con los cultivos de Huyro. Entre sus laderas quedan las huellas incas de Amaybamba y tradiciones que siguen reuniendo a sus pueblos.</p><details className="hv-refs"><summary>Fuentes del distrito</summary><div className="hv-destination-facts"><p><strong>Abra Málaga</strong><a href="https://consultasenlinea.mincetur.gob.pe/fichaInventario/index.aspx?cod_Ficha=3700" target="_blank" rel="noreferrer">Bosques de neblina y queuñas ↗</a></p><p><strong>Huyro</strong><a href="https://www.gob.pe/institucion/agroideas/noticias/491908-con-plan-de-negocio-del-midagri-pasaron-de-abastecedores-a-productores-de-te-y-exportaran-a-estados-unidos" target="_blank" rel="noreferrer">Tradición productora de té ↗</a></p><p><strong>Wamanmarka</strong><a href="https://consultasenlinea.mincetur.gob.pe/fichaInventario/index.aspx?cod_Ficha=6915" target="_blank" rel="noreferrer">Patrimonio inca a 11 km de Huyro ↗</a></p></div></details><a className="hv-destination-cta" href="#historias">Explorar las cinco historias <ArrowRight size={19} aria-hidden="true"/></a><DistrictContext/></div><figure className="hv-gallery-feature" data-reveal data-photo-error={photoError}><button ref={trigger} onClick={()=>setEnlarge(true)} aria-label="Ampliar fotografía documental de Wamanmarka">{photoError?<span className="hv-gallery-unavailable"><Camera aria-hidden="true" size={32}/><strong>Wamanmarka</strong><span>Fotografía documental temporalmente no disponible. Su fuente y autor permanecen al pie.</span></span>:<picture><source media="(max-width:600px)" srcSet={mobilePhoto}/><img src={photo} alt="Sitio arqueológico Wamanmarka en Huayopata, fotografía de 2007" loading="eager" fetchPriority="high" decoding="async" width="1600" height="1200" onError={()=>setPhotoError(true)}/></picture>}<span className="hv-gallery-expand"><Camera size={17}/> Ampliar fotografía</span></button><figcaption><strong>Wamanmarka, Huayopata</strong><small><a href="https://commons.wikimedia.org/wiki/File:Huamanmarka_Archaeological_site.jpg" target="_blank" rel="noreferrer">AgainErick / Wikimedia Commons</a>, 2007 · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a>. Imagen documental del sitio, adaptada para la web.</small></figcaption></figure></div><div className="hv-gallery-side hv-story-index hv-destination-stories" data-reveal><div><h2 tabIndex={-1} id="historias">Cinco maneras de conocer Huayopata</h2></div><nav aria-label="Descubrir Huayopata">{stories.map(({slug,label,note,image,credit},i)=>{const Icon=motifs[i];return <a className="hv-discovery-card hv-story-card" key={slug} href={sitePath('/descubre/'+slug+'/?desde=historias')}><div className="hv-story-card-photo"><img src={sitePath('assets/'+image+'.webp')} alt="" loading="lazy" decoding="async" width="480" height="300"/><small>{credit}</small></div><span className="hv-topic-label"><strong><Icon aria-hidden="true" strokeWidth={1.6} className="story-motif"/>{label}</strong><small>{note}</small></span><ArrowUpRight size={20} aria-hidden="true"/></a>})}</nav></div><TerritorialArchive/>{enlarge&&<dialog ref={dialog} className="hv-gallery-lightbox" aria-label="Fotografía de Wamanmarka" onKeyDown={e=>{if(e.key!=="Tab")return;const controls=Array.from(e.currentTarget.querySelectorAll<HTMLElement>('button:not(:disabled),a[href]'));const first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}}} onCancel={()=>setEnlarge(false)} onClick={e=>{if(e.target===e.currentTarget)setEnlarge(false)}}><button autoFocus onClick={()=>setEnlarge(false)} aria-label="Cerrar fotografía">Cerrar ×</button><figure>{photoError?<div className="hv-gallery-unavailable"><Camera aria-hidden="true" size={32}/><p>No se pudo cargar la fotografía documental.</p><button onClick={()=>setPhotoError(false)}>Reintentar fotografía</button></div>:<img src={photo} alt="Wamanmarka, Huayopata, en 2007" decoding="async" onError={()=>setPhotoError(true)}/>}<figcaption>Wamanmarka · AgainErick, 2007 · <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">CC BY-SA 3.0</a> · <a href="https://commons.wikimedia.org/wiki/File:Huamanmarka_Archaeological_site.jpg" target="_blank" rel="noreferrer">Fuente documental ↗</a></figcaption></figure></dialog>}</section>
}
