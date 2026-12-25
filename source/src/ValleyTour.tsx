import {useEffect,useRef,useState} from 'react';
import {ArrowUpRight} from 'lucide-react';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {gsap,useScopedMotion} from './lib/motion';
import {sitePath} from './lib/site';
import RouteExplorer from './RouteExplorer';
import './valley-tour.css';

gsap.registerPlugin(ScrollTrigger);

const stops=[
 {image:'valley',place:'Abra Málaga',title:'Del abra al valle',alt:'La carretera serpentea por el valle bajo las nubes',text:'Mira cómo cambia el paisaje al bajar del Abra Málaga. Entre las nubes, las laderas se vuelven cada vez más verdes camino a Huyro.',slug:'abra-malaga',link:'Explorar Abra Málaga'},
 {image:'tea',place:'Huyro',title:'El origen de una taza',alt:'Cosecha de hojas de té en Huyro',text:'Entre las hojas de té asoman los brotes más tiernos. En Huyro, el viaje de una taza empieza con las manos que los cosechan.',slug:'te',link:'Conocer el té de Huyro'},
 {image:'coffee',place:'Cafetales',title:'El café en familia',alt:'Productores del valle muestran los frutos del café',text:'Antes del aroma del café tostado está el rojo del fruto maduro. Si quieres conocer una finca, coordina tu visita con la familia productora.',slug:'cafe',link:'Descubrir el café'},
 {image:'wamanmarka',place:'Amaybamba',title:'Wamanmarka',alt:'Muros de piedra de Wamanmarka entre montañas',text:'En los patios y recintos de piedra de Wamanmarka puedes seguir las huellas del pasado inca del valle. Para visitar el sitio necesitas permiso previo.',slug:'wamanmarka',link:'Explorar el sitio'}
];
const photo=(name:string)=>sitePath('assets/content/'+name+'.webp');

export default function ValleyTour(){
 const tour=useRef<HTMLElement>(null);
 const [active,setActive]=useState(0);
 useEffect(()=>{
  const root=tour.current;
  if(!root)return;
  const chapters=Array.from(root.querySelectorAll('article'));
  const update=()=>{
   const center=window.innerHeight/2;
   const i=chapters.findIndex(el=>el.getBoundingClientRect().bottom>center);
   setActive(i<0?chapters.length-1:i);
  };
  const tracker=ScrollTrigger.create({trigger:root,start:'top bottom',end:'bottom top',onUpdate:update,onRefresh:update});

  update();
  window.addEventListener('resize',update);
  return()=>{tracker.kill();window.removeEventListener('resize',update)};
 },[]);
 useScopedMotion(tour,[],root=>{
  root.querySelectorAll('article').forEach(article=>{
   gsap.fromTo(article.querySelectorAll('[data-copy] > *'),{y:24,opacity:.35},{
    y:0,opacity:1,stagger:.075,duration:.68,ease:'power3.out',clearProps:'transform,opacity',
    scrollTrigger:{trigger:article.querySelector('[data-copy]')!,start:'top 95%',once:true}
   });
  });
  const gallery=root.querySelector('.hv-tour-photo');
  if(gallery)gsap.fromTo(gallery.children,{scale:1.1},{scale:1,ease:'none',
   scrollTrigger:{trigger:root,start:'top bottom',end:'bottom top',scrub:true}});
 });
 return <>
 <section ref={tour} className="hv-tour" id="recorrido" tabIndex={-1} aria-label="Del Abra Málaga a Wamanmarka">
 <div className="hv-tour-photo" aria-hidden="true">{stops.map((s,i)=><img key={s.slug} src={photo(s.image)} alt="" className={i===active?'selected':''}/>)}</div>
 <div>{stops.map((s,i)=><article key={s.slug}>
  <img loading="lazy" src={photo(s.image)} alt={s.alt}/>
  <div data-copy="">
   <small>0{i+1} / 04　·　{s.place}</small>
   <h2>{s.title}</h2><p>{s.text}</p>
   <a href={sitePath('/descubre/'+s.slug+'/')}>{s.link} <ArrowUpRight size={19}/></a>
  </div>
 </article>)}</div>
 </section>
 <div className="hv-tour-routes"><RouteExplorer/></div>
 <footer className="hv-tour-end"><strong>Huayopata Viva</strong><a href="#catalogo">Catálogo</a><a href={sitePath('/calendario/')}>Calendario</a><a href="#planifica">Planifica tu viaje</a><a href="#inicio" onClick={()=>window.scrollTo(0,0)}>Volver arriba ↑</a></footer>
 </>
}
