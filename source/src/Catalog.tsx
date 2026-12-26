import {useRef,useState} from 'react';
import {ArrowUpRight,MapPin,Search,ChevronLeft,ChevronRight,Leaf,Mountain,Landmark,CalendarDays,Store,Users,X} from 'lucide-react';
import media from './catalog-photos.json';
import data from './catalog.json';
import {sitePath} from './lib/site';
import {attractions} from './attractions';
import './catalog.css';
import {gsap,useScopedMotion} from './lib/motion';

const groups:Record<string,string>={todos:'Todo',produccion:'Té, café y cacao',naturaleza:'Naturaleza',patrimonio:'Patrimonio',eventos:'Fiestas y ferias',servicios:'Alojamientos y fincas',comunidades:'Comunidades',archivo:'Archivo histórico'};
const icons:Record<string,typeof Leaf>={produccion:Leaf,naturaleza:Mountain,patrimonio:Landmark,eventos:CalendarDays,servicios:Store,comunidades:Users};
const notes:Record<string,string>={
'12465':'A 3 216 metros de altitud, el mirador abre una vista del valle y el río Lucumayo desde la carretera Cusco–Quillabamba. Antes de detenerte, identifica una zona permitida fuera de la calzada.',
'12942':'A unos 800 metros del sector de Amaybamba, los muros de Capillayoq dibujan un recinto rectangular junto a la antigua red de caminos del valle del Lucumayo.',
'6916':'En el bosque de nubes de Pasto Grande, las construcciones circulares se distinguen desde lo alto. El inventario sitúa el conjunto a unos 29 km al suroeste de Huyro. Consulta el estado del camino antes de salir.',
'6911':'El inventario sitúa el sector de Inkatambo a 18 km de Huyro. Desde allí describe una caminata de unos 15 minutos por un camino de herradura con escalinatas antiguas. Confirma el acceso localmente.',
'39':'En Huyro, las hojas cosechadas por familias del valle se transforman en té a granel y en filtrantes. Consulta las opciones de degustación y compra directa.',
'40':'En La Chakra de Julia, el cacao crece junto al café y los frutales. Pregunta a la familia por la cosecha y por las actividades disponibles durante tu visita. Coordina con anticipación.',
'41':'En las fincas del valle, la recolección y el procesamiento definen el perfil de cada café. Pregunta por cosechas, presentaciones y ventas de origen.',
'42':'En Calquiña, Casa Blanca Vintage reúne gramófonos en un alojamiento rural. La municipalidad estima unos 15 minutos a pie desde Huyro. Confirma la atención antes de salir.',
'43':'Alojamiento en Inkatambo orientado a la observación de aves y la fotografía de naturaleza. Consulta horarios y disponibilidad con el establecimiento.',
'44':'Proyecto rural en Huyro, también conocido como El Establo. Consulta directamente qué actividades están disponibles antes de desplazarte.',
'45':'Panticalle figura en estudios sobre el valle de Huyro. Las visitas y las actividades culturales deben acordarse con la comunidad.',
'46':'En Huayopata Rodeo se han documentado cultivos de cacao y café. Si te interesa conocer las chacras, consulta con la comunidad qué familias reciben visitas y en qué temporada.',
'3700':'El bosque de queuñas y los ambientes de neblina atraen a quienes observan aves. El área de conservación privada es distinta del paso de carretera. Coordina el ingreso con sus responsables.',
'12460':'En el sector de San Pablo, la caída de agua de unos 60 metros está rodeada de helechos y bromelias. Aquí se ha celebrado el Unu Raymi.',
'6915':'A unos 11 km de Huyro, el conjunto inca conserva un patio central, recintos rectangulares y un ushnu. El ingreso requiere permiso previo de Cultura.',
'13024':'Productores y compradores se encuentran en Huyro para conocer tés, cafés y chocolates del distrito. Consulta el programa antes de organizar el viaje.',
'13004':'La fiesta patronal de Huyro reúne procesiones y danzas en torno al 16 de julio.',
'12953':'La escenificación en Huamanmarca reúne historia, danzas y cocina local. Tradicionalmente se celebra en junio.',
'13023':'La fiesta del agua ha reunido a Pasto Grande, San Pablo y Huyro con motivo del Día Mundial del Agua, en marzo.'};
const paths:Record<string,string>={'39':'te','40':'cacao','41':'cafe','3700':'abra-malaga','6915':'wamanmarka','13024':'expoferia-huayopata','13004':'virgen-del-carmen','12953':'huamanmarca-raymi','13023':'unu-raymi'};
const photos:Record<string,(typeof media)['39']>=media;
function imageFor(row:{id:string;key:string;archive:boolean}){
 const id=row.id==='historico-1-6'?'oso':row.id==='historico-1-2'?'nevado':row.archive?'':row.key;
 return photos[id];
}
const photoSrc=(file:string)=>sitePath('assets/'+file+'.webp');
const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const rows=data.registros.map(r=>({...r,key:r.id.split('-').at(-1)!,archive:r.id.startsWith('historico'),group:r.categoria==='cultura_y_servicios'?'servicios':r.categoria}));
// Lead with the most relevant documented attractions, then local products and services.
const featured=['3700','6915','12465','12460','39','41'];
const rank=(key:string)=>featured.includes(key)?featured.indexOf(key):featured.length;
rows.sort((a,b)=>Number(a.archive)-Number(b.archive)||rank(a.key)-rank(b.key));
export default function Catalog({initial}:{initial?:string}){
 const [previous]=useState(()=>{
   if(initial!=='volver' && !history.state?.hvCatalog)return null;
   if(initial!=='volver')return history.state.hvCatalog as {group:string;q:string;page:number};
   try{return JSON.parse(sessionStorage.getItem('hv-catalogo')||'null') as {group:string;q:string;page:number}|null}catch{return null}
 });
 const [group,change]=useState(previous?.group||(initial&&Object.hasOwn(groups,initial)?initial:'todos'));
 const [q,search]=useState(previous?.q||''),[page,go]=useState(previous?.page||0);
 const [selected,pick]=useState(rows[0]);
 const dialog=useRef<HTMLDialogElement>(null);
 const section=useRef<HTMLElement>(null);
 const [opened,setOpened]=useState(false);
 useScopedMotion(section,[group,page],(root,compact)=>{
  const items=root.querySelectorAll('.atlas-grid .atlas-item');
  if(!items.length)return;
  // Six or fewer cards per page; typing in the search field is immediate.
  const tl=gsap.timeline({defaults:{ease:'power2.out',overwrite:'auto'}});
  tl.fromTo(items,{opacity:.46},{opacity:1,duration:.28,stagger:compact ? .025 : .045,clearProps:'opacity'},0)
    .fromTo(root.querySelectorAll('.atlas-grid .atlas-item strong'),{y:compact?4:9},{
     y:0,duration:.35,stagger:compact ? .025 : .045,clearProps:'transform'
    },0);
 });
 useScopedMotion(dialog,[opened,selected.id],(element,compact)=>{
  if(!opened||!element.open)return;
  gsap.fromTo(element,{opacity:.5,y:compact?5:12,scale:compact?1:.985},{
   opacity:1,y:0,scale:1,duration:.31,ease:'power2.out',clearProps:'opacity,transform'
  });
 });
 const results=rows.filter(r=>(group==='archivo'?r.archive:!r.archive&&(group==='todos'||group===r.group))&&norm([r.nombre,r.group==='produccion'?'producción':groups[r.group],r.codigo_mincetur,imageFor(r)?.place,r.group==='servicios'?'mercado local':'',r.archive?'':notes[r.key]].join(' ')).includes(norm(q)));
 const pages=Math.ceil(results.length/6);
 function turn(next:number){
  go(next);
  const grid=section.current?.querySelector('.atlas-tools');
  if(grid&&grid.getBoundingClientRect().top<90)window.scrollTo({top:window.scrollY+grid.getBoundingClientRect().top-100,behavior:'instant'});
 }
 function switchGroup(value:string){change(value);go(0);search('')}
 const detail=imageFor(selected);
 const r=selected,k=r.key,path=paths[k],product=r.group==='produccion',provider=['43','44'].includes(k);
 return <section ref={section} className="atlas">
 <div className="atlas-head"><div><span className="atlas-kicker">Explora Huayopata</span><h1>Qué ver y hacer</h1><p className="tour-section-lead">Filtra por categoría o busca por nombre.</p></div><div className="atlas-search"><Search size={19} aria-hidden="true"/><input type="search" name="buscar" autoComplete="off" placeholder="Busca un lugar o producto…" aria-label="Buscar en esta sección" value={q} onChange={e=>{search(e.target.value);go(0)}}/>{q&&<button type="button" className="atlas-clear" aria-label="Limpiar búsqueda" onClick={()=>{search("");go(0)}}><X size={18} aria-hidden="true"/></button>}</div></div>
 <label className="atlas-mobile-filter"><span>Categoría</span><select aria-label="Categoría del catálogo" value={group} onChange={e=>switchGroup(e.target.value)}>{Object.entries(groups).map(([id,name])=><option key={id} value={id}>{name}</option>)}</select></label>
 <nav aria-label="Categorías del catálogo">{Object.entries(groups).map(([id,name])=><button key={id} aria-pressed={group===id} onClick={()=>switchGroup(id)}>{name}</button>)}</nav>
 <div className="atlas-tools"><span aria-live="polite">{results.length} {results.length===1?'ficha':'fichas'}{group==='archivo'?' · Referencias de 2015–2019 sin acceso confirmado':''}</span></div>
 <div className="atlas-grid" data-archive={group==='archivo'}>{results.slice(page*6,page*6+6).map(x=>{const Icon=icons[x.group]||Leaf;const img=imageFor(x);return <button className={'atlas-item '+x.group} aria-haspopup="dialog" key={x.id} onClick={()=>{try{const hvCatalog={group,q,page};history.replaceState({...history.state,hvCatalog},'');sessionStorage.setItem('hv-catalogo',JSON.stringify(hvCatalog))}catch{}pick(x);dialog.current?.showModal();setOpened(true)}}>
 <span className="atlas-card-media">{img?<img src={photoSrc(img.file)} alt="" width="960" height="600" loading="lazy" decoding="async"/>:<Icon size={44} strokeWidth={1.4} aria-hidden="true"/>}{img?.context&&<span className="atlas-context">{img.context}</span>}<span className="atlas-arrow" aria-hidden="true"><ArrowUpRight size={20}/></span></span><span className="atlas-card-copy">{group==='todos'&&<small>{x.group==='produccion'?'Producción local':groups[x.group]}</small>}<strong>{x.nombre.split(' (validar')[0]}</strong>{img&&<span className="atlas-place"><MapPin size={14} aria-hidden="true"/>{img.place}</span>}</span></button>})}</div>
 {!results.length&&<p>Sin coincidencias en esta sección. <button onClick={()=>switchGroup(group)}>Ver todas las fichas</button></p>}
 {pages>1&&<div className="atlas-pages"><button disabled={!page} aria-label="Página anterior" onClick={()=>turn(page-1)}><ChevronLeft/></button>{page+1} de {pages}<button disabled={page+1>=pages} aria-label="Página siguiente" onClick={()=>turn(page+1)}><ChevronRight/></button></div>}
 <dialog ref={dialog} onClose={()=>{setOpened(false);if(dialog.current)dialog.current.scrollTop=0}} aria-labelledby="atlas-title" onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
 <article><button className="atlas-close" aria-label="Cerrar ficha" onClick={()=>dialog.current?.close()}><X/></button>
 {detail&&<figure><img src={photoSrc(detail.file)} alt={detail.alt} width="960" height="600"/><figcaption>
 {detail.context&&<span>{detail.alt} · </span>}
 {detail.href&&k!=='40'?<a href={detail.href} target="_blank" rel="noreferrer">{detail.credit}</a>:detail.credit}
 {detail.cc&&<> · <a href="https://creativecommons.org/licenses/by-sa/4.0/" rel="noreferrer" target="_blank">CC BY-SA 4.0</a> · Adaptación WebP</>}
 </figcaption></figure>}
 <div className="atlas-copy">
 <small>{r.archive?'Archivo histórico · 2015–2019':groups[r.group]}</small><h2 id="atlas-title">{r.nombre}</h2>
 {detail&&<div className="atlas-location"><MapPin size={17}/>{detail.place}</div>}
 <p>{r.archive?'El plan local recoge esta referencia en su cuadro '+r.cuadro+'. Su ubicación, estado actual y condiciones de acceso siguen pendientes de verificación. No hay una ruta habilitada confirmada.':notes[k]||attractions.find(x=>x.id==='attraction-'+k)?.description}</p>
 {!r.archive&&r.codigo_mincetur&&<p className="atlas-note">{r.pendiente}</p>}
 <div className="atlas-links">
 {!r.archive&&['45','46'].includes(k)&&<a href="https://omeka.uci.ac.cr/biblioteca/files/original/a2d49079319afc91851b4258a752e5ae.pdf" target="_blank" rel="noreferrer">Estudio del valle · UCI</a>}
 {product&&<a href={sitePath('?tema='+path+'#mapa')}>Consultar contactos de {path==='te'?'té':path==='cafe'?'café':path}</a>}
 {!r.archive&&k==='40'&&<a href={photos['40'].href} target="_blank" rel="noreferrer">Conocer La Chakra de Julia</a>}
 {path&&path!=='cacao'&&<a href={sitePath((r.group==='eventos'?'calendario/':'descubre/')+path+'/?desde=catalogo')}>{r.group==='eventos'?'Ver fechas de la celebración':r.group==='produccion'?'Conocer el producto':'Conocer el lugar'}</a>}
 {provider&&<a href={r.fuente} target="_blank" rel="noreferrer">Consultar al establecimiento</a>}

 {!provider&&r.fuente!==detail?.href&&<a href={r.fuente} target="_blank" rel="noreferrer">{r.archive?'Ver documento histórico':'Consultar fuente'}</a>}
 </div></div></article></dialog></section>
}
