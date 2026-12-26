import {useEffect} from 'react';
import {TopicExperience,TopicFilm,useEditorialReveal} from './Editorial';
import SiteHeader from './SiteHeader';
import {useContent} from './lib/content';
import { sitePath } from "@/lib/site";
const chapterIds: Record<string, string> = { "abra-malaga": "abra", te: "tea", cafe: "coffee", wamanmarka: "wamanmarka", comunidades: "community" };
const topicImage=(key:string)=>key==="comunidades"?sitePath("assets/chapters/huyro-plaza-1280.webp"):sitePath("assets/content/"+({"abra-malaga":"valley",te:"tea",cafe:"coffee",wamanmarka:"wamanmarka",comunidades:"culture"}[key]||"valley")+".webp");
const order = ["abra-malaga", "cafe", "te", "wamanmarka", "comunidades"];
const editorial:Record<string,{title:string;kicker:string;lead:string;action:string;reading:string}>={
 'abra-malaga':{title:'Abra Málaga, entre cumbres y nubes',kicker:'NATURALEZA · THASTAYOC',lead:'Desde los pajonales de altura hasta el bosque de neblina, el área de conservación de Abra Málaga reúne paisajes y aves de montaña. Un cambio de mundo en el camino hacia Huayopata.',action:'Conoce el bosque y sus aves',reading:'El territorio'},
 cafe:{title:'Café de origen, de la chacra a tu taza',kicker:'CAFÉ · HUAYOPATA',lead:'En Huayopata, el café forma parte del paisaje agrícola. Conoce el cuidado de las cerezas, la cosecha y el proceso que transforma el fruto en la bebida que compartimos.',action:'Descubre cómo se elabora',reading:'El café del valle'},
 te:{title:'El té de Huyro, una tradición entre laderas',kicker:'TÉ · HUYRO',lead:'La tradición del té en Huyro se cultiva entre laderas verdes. Sus agricultores han incorporado la elaboración de té negro y verde, una oportunidad para conocer el trabajo detrás de cada taza.',action:'De la hoja a la infusión',reading:'La tradición del té'},
 wamanmarka:{title:'Wamanmarka, memoria inca de Amaybamba',kicker:'PATRIMONIO · VALLE DE AMAYBAMBA',lead:'A 11 kilómetros de Huyro, los muros y patios del conjunto de Wamanmarka cuentan parte de la historia inca del valle. Descubre cómo se organizaron sus recintos, andenes y espacios ceremoniales.',action:'Descubre el conjunto',reading:'El legado inca'},
 comunidades:{title:'Los pueblos que dan vida a Huayopata',kicker:'CULTURA · LA CONVENCIÓN',lead:'Huyro, San Pablo y otros pueblos del distrito reúnen tradiciones agrícolas y culturales. El Unu Raymi, las fiestas patronales y la Expoferia acercan a visitantes y familias productoras.',action:'Conoce sus tradiciones',reading:'Vida en el valle'}
};
export default function TopicPage({tema}:{tema:string}) {
  useEditorialReveal(tema);
  const {topics}=useContent();
  const topic = Object.hasOwn(topics,tema)?topics[tema]:undefined;
  const story=editorial[tema];
  useEffect(()=>{if(topic&&story){document.title=story.title+' | Distrito de Huayopata';document.querySelector('meta[name="description"]')?.setAttribute('content',story.lead)}},[topic,story]);
  if (!topic||!story) return <main className="hv-story-page hv-story-missing"><a href={sitePath("/")}>← Volver al distrito de Huayopata</a><h1>Esta historia aún no está disponible.</h1></main>;
  return <main id="contenido-principal" tabIndex={-1} className={"hv-story-page hv-topic-"+tema}>
    <SiteHeader section="stories"/>
    <section className="hv-story-hero" style={{ backgroundImage: `url('${topicImage(tema)}')` }} aria-labelledby="story-title">
      <div><span>{story.kicker}</span><h1 id="story-title">{story.title}</h1><p>{story.lead}</p><a href={tema==='cafe'||tema==='te'?'#experiencias':'#historia'}>{story.action} ↓</a></div>
    </section>
    {tema==='comunidades'&&<p className="hv-topic-photo-credit">Plaza de Huyro · fotografía histórica de 2010 · fyal · <a href="https://commons.wikimedia.org/wiki/File:Huyro.jpg" target="_blank" rel="noreferrer">Fuente y licencia CC0 ↗</a>. La imagen muestra el lugar, no una celebración actual.</p>}
    <nav className="hv-story-toc" aria-label="Contenido de esta historia"><a className="hv-return-button" href={sitePath(`/#${chapterIds[tema]}`)} aria-label="Regresar al capítulo en la portada"><span aria-hidden="true">←</span> Volver al video</a><details onClick={e=>{if((e.target as HTMLElement).closest("a"))e.currentTarget.open=false}}><summary>En esta guía</summary><div><a href="#historia">{story.reading}</a><a href="#experiencias">{tema==='te'||tema==='cafe'?'El proceso':'Qué descubrir'}</a><a href="#visita">Antes de ir</a></div></details></nav>
    <section className="hv-story-intro" data-reveal id="historia"><p>{topic.passage}</p></section>
    <TopicExperience tema={tema}/>{tema!=='te'&&tema!=='cafe'&&<TopicFilm tema={tema}/>}
    <section className="hv-story-visit" data-reveal id="visita" aria-labelledby="visit-title"><div><h2 id="visit-title">Antes de ir</h2><a href={sitePath(tema==="te"||tema==="cafe"?`/?tema=${tema}#mapa`:"/#mapa")}>{tema==="te"?"Consultar lugares relacionados con el té":tema==="cafe"?"Consultar lugares relacionados con el café":"Ver mapa y servicios"} ↗</a></div>{tema==="te"&&<a href={sitePath("/#catalogo/produccion")}>Productos del valle →</a>}<ul>{topic.visit.map(item => <li key={item}>{item}</li>)}</ul></section>
    <section className="hv-story-next hv-story-next-compact" aria-labelledby="next-title"><h2 id="next-title">Continúa tu viaje por Huayopata</h2><nav aria-label="Otros temas de Huayopata">{order.filter(key => key !== tema).map(key => <a key={key} href={sitePath(`/descubre/${key}`)}><strong>{editorial[key].title}</strong><span aria-hidden="true">↗</span></a>)}</nav></section>
    <footer className="hv-story-footer"><a href={sitePath("/")}>DISTRITO DE HUAYOPATA ↑</a><div><span>FUENTES DE INFORMACIÓN</span>{(tema==='te'?[...topic.sources,{title:'Agroideas: cooperativa agraria Huyro y elaboración del té',url:'https://www.gob.pe/institucion/agroideas/noticias/491908-con-plan-de-negocio-del-midagri-pasaron-de-abastecedores-a-productores-de-te-y-exportaran-a-estados-unidos'}]:tema==='comunidades'?[...topic.sources,{title:'MINCETUR: Unu Raymi',url:'https://consultasenlinea.mincetur.gob.pe/fichaInventario/index.aspx?cod_Ficha=13023'},{title:'MINCETUR: Expoferia de Huayopata',url:'https://consultasenlinea.mincetur.gob.pe/fichaInventario/index.aspx?cod_Ficha=13024'}]:tema==='cafe'?[...topic.sources,{title:'MINCETUR: cultivos de café en el sector Pasto Grande',url:'https://consultasenlinea.mincetur.gob.pe/fichaInventario/index.aspx?cod_Ficha=12460'}]:topic.sources).map(source => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a>)}</div><small>Información orientativa. Confirma accesos y actividades localmente.</small></footer>
  </main>;
}
