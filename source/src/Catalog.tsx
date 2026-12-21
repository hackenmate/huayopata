import {useRef,useState} from 'react';
import {Search,ChevronLeft,ChevronRight,Leaf,Mountain,Landmark,CalendarDays,Store,Users,X} from 'lucide-react';
import data from './catalog.json';
import {sitePath} from './lib/site';
import {attractions} from './attractions';
import './catalog.css';
import {gsap,useScopedMotion} from './lib/motion';

const groups:Record<string,string>={todos:'Todo',produccion:'Té, café y cacao',naturaleza:'Naturaleza',patrimonio:'Patrimonio',eventos:'Fiestas y ferias',servicios:'Mercado local',comunidades:'Comunidades',archivo:'Archivo histórico'};
const icons:Record<string,typeof Leaf>={produccion:Leaf,naturaleza:Mountain,patrimonio:Landmark,eventos:CalendarDays,servicios:Store,comunidades:Users};
const notes:Record<string,string>={
'39':'En Huyro, las hojas cosechadas por familias del valle se transforman en té a granel y en filtrantes. Consulta las opciones de degustación y compra directa.',
'40':'En 2026 se autorizó cofinanciar un proyecto de apoyo a los productores de cacao de Huayopata. Consulta las experiencias con familias que trabajan el fruto y el chocolate.',
'41':'En las fincas del valle, la recolección y el procesamiento definen el perfil de cada café. Pregunta por cosechas, presentaciones y ventas de origen.',
'42':'En Calquiña, la municipalidad documentó un alojamiento con un museo de gramófonos. Confirma si el museo recibe visitas y si hay alojamiento disponible.',
'43':'Alojamiento en Inkatambo orientado a la observación de aves y la fotografía de naturaleza. Consulta horarios y disponibilidad con el establecimiento.',
'44':'Proyecto rural en Huyro, también conocido como El Establo. Consulta directamente qué actividades están disponibles antes de desplazarte.',
'45':'Panticalle figura en estudios sobre el valle de Huyro. Las visitas y las actividades culturales deben acordarse con la comunidad.',
'46':'Rodeo aparece en una investigación sobre turismo rural comunitario citada en la ficha de Inca Cárcel. Aún falta confirmar qué familias reciben visitantes.',
'3700':'El bosque de queuñas y los ambientes de neblina atraen a quienes observan aves. El área de conservación privada es distinta del paso de carretera. Coordina el ingreso con sus responsables.',
'12460':'En el sector de San Pablo, la caída de agua de unos 60 metros está rodeada de helechos y bromelias. Aquí se ha celebrado el Unu Raymi.',
'6915':'A unos 11 km de Huyro, el conjunto inca conserva un patio central, recintos rectangulares y un ushnu. El ingreso requiere permiso previo de Cultura.',
'13024':'Productores y compradores se encuentran en Huyro para conocer tés, cafés y chocolates del distrito. Consulta el programa antes de organizar el viaje.',
'13004':'La fiesta patronal de Huyro reúne procesiones y danzas en torno al 16 de julio.',
'12953':'La escenificación en Huamanmarca reúne historia, danzas y cocina local. Tradicionalmente se celebra en junio.',
'13023':'La fiesta del agua ha reunido a Pasto Grande, San Pablo y Huyro con motivo del Día Mundial del Agua, en marzo.'};
const paths:Record<string,string>={'39':'te','40':'cacao','41':'cafe','3700':'abra-malaga','6915':'wamanmarka','13024':'expoferia-huayopata','13004':'virgen-del-carmen','12953':'huamanmarca-raymi','13023':'unu-raymi'};
const images:Record<string,string>={'39':'content/tea','41':'content/coffee','6915':'content/wamanmarka','3700':'content/valley'};
const norm=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const rows=data.registros.map(r=>({...r,key:r.id.split('-').at(-1)!,archive:r.id.startsWith('historico'),group:r.categoria==='cultura_y_servicios'?'servicios':r.categoria})).sort((a,b)=>Number(b.group==='produccion')-Number(a.group==='produccion'));
export default function Catalog({initial}:{initial?:string}){
 const [group,change]=useState(initial&&Object.hasOwn(groups,initial)?initial:'todos');
 const [q,search]=useState(''),[page,go]=useState(0);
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
 const results=rows.filter(r=>(group==='archivo'?r.archive:!r.archive&&(group==='todos'||group===r.group))&&norm([r.nombre,r.group==='produccion'?'producción':groups[r.group],r.codigo_mincetur,r.archive?'':notes[r.key]].join(' ')).includes(norm(q)));
 const pages=Math.ceil(results.length/6);
 function switchGroup(value:string){change(value);go(0);search('')}
 const r=selected,k=r.key,path=paths[k],product=r.group==='produccion',provider=['43','44'].includes(k);
 return <section ref={section} className="atlas">
 <div className="atlas-head"><h1>Catálogo del valle</h1><label><Search size={19}/><input type="search" placeholder="Buscar en esta sección" aria-label="Buscar en esta sección" value={q} onChange={e=>{search(e.target.value);go(0)}}/></label></div>
 <nav aria-label="Categorías del catálogo">{Object.entries(groups).map(([id,name])=><button key={id} aria-pressed={group===id} onClick={()=>switchGroup(id)}>{name}</button>)}</nav>
 <div className="atlas-tools"><span aria-live="polite">{results.length} {results.length===1?'ficha':'fichas'}{group==='archivo'?' · Referencias de 2015–2019 sin acceso confirmado':''}</span><a href="#mapa">Mapa y servicios</a></div>
 <div className="atlas-grid">{results.slice(page*6,page*6+6).map(x=>{const Icon=icons[x.group]||Leaf;const img=!x.archive&&images[x.key];return <button className={'atlas-item '+x.group} key={x.id} onClick={()=>{pick(x);dialog.current?.showModal();setOpened(true)}}>
 {img?<img src={sitePath('assets/'+img+'.webp')} alt=""/>:<Icon size={100} strokeWidth={1}/>}
 <small>{x.archive?'Archivo histórico':x.group==='produccion'?'Producción local':groups[x.group]}</small><strong>{x.nombre.split(' (validar')[0]}</strong></button>})}</div>
 {!results.length&&<p>Sin coincidencias en esta sección. <button onClick={()=>switchGroup(group)}>Limpiar búsqueda</button></p>}
 {pages>1&&<div className="atlas-pages"><button disabled={!page} aria-label="Página anterior" onClick={()=>go(page-1)}><ChevronLeft/></button>{page+1} de {pages}<button disabled={page+1>=pages} aria-label="Página siguiente" onClick={()=>go(page+1)}><ChevronRight/></button></div>}
 <dialog ref={dialog} onClose={()=>setOpened(false)} aria-labelledby="atlas-title" onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close()}}>
 <article><button className="atlas-close" aria-label="Cerrar ficha" onClick={()=>dialog.current?.close()}><X/></button>
 <small>{r.archive?'Archivo histórico · 2015–2019':r.codigo_mincetur?'MINCETUR · '+r.codigo_mincetur:groups[r.group]}</small><h2 id="atlas-title">{r.nombre}</h2>
 <p>{r.archive?'El plan local recoge esta referencia en su cuadro '+r.cuadro+'. Su ubicación, estado actual y condiciones de acceso siguen pendientes de verificación. No hay una ruta habilitada confirmada.':notes[k]||attractions.find(x=>x.id==='attraction-'+k)?.description}</p>
 {!r.archive&&r.codigo_mincetur&&<p className="atlas-note">{r.pendiente}</p>}
 <div className="atlas-links">
 {product&&<a href={sitePath('?tema='+path+'#mapa')}>Consultar contactos de {path==='te'?'té':path==='cafe'?'café':path}</a>}
 {path&&path!=='cacao'&&<a href={sitePath((r.group==='eventos'?'calendario/':'descubre/')+path+'/')}>{r.group==='eventos'?'Ver calendario':'Explorar historia'}</a>}
 {provider&&<a href={r.fuente} target="_blank" rel="noreferrer">Consultar al establecimiento</a>}
 {!r.archive&&!provider&&!path&&<a href="#mapa">Servicios del valle</a>}
 {!provider&&<a href={r.fuente} target="_blank" rel="noreferrer">{r.archive?'Ver documento histórico':'Consultar fuente'}</a>}
 </div></article></dialog></section>
}
