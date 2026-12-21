import {useEffect} from 'react';
import {TopicExperience,TopicFilm,useEditorialReveal} from './Editorial';
import SiteHeader from './SiteHeader';
import {useContent} from './lib/content';
import { sitePath } from "@/lib/site";
const chapterIds: Record<string, string> = { "abra-malaga": "abra", te: "tea", cafe: "coffee", wamanmarka: "wamanmarka", comunidades: "community" };
const topicImage=(key:string)=>key==="comunidades"?sitePath("assets/chapters/huyro-plaza-1280.webp"):sitePath("assets/content/"+({"abra-malaga":"valley",te:"tea",cafe:"coffee",wamanmarka:"wamanmarka",comunidades:"culture"}[key]||"valley")+".webp");
const order = ["abra-malaga", "te", "cafe", "wamanmarka", "comunidades"];
export default function TopicPage({tema}:{tema:string}) {
  useEditorialReveal(tema);
  const {topics}=useContent();
  const topic = Object.hasOwn(topics,tema)?topics[tema]:undefined;
  useEffect(()=>{if(topic){document.title=topic.title+' | Huayopata Viva';document.querySelector('meta[name="description"]')?.setAttribute('content',topic.intro)}},[topic]);
  const readingLabel=tema==="te"?"Conocer el cultivo del té":tema==="cafe"?"Conocer el proceso del café":tema==="wamanmarka"?"Leer sobre Wamanmarka":tema==="comunidades"?"Conocer las actividades locales":"Conocer el área de conservación";
  if (!topic) return <main className="hv-story-page hv-story-missing"><a href={sitePath("/")}>← Volver a Huayopata Viva</a><h1>Esta historia aún no está disponible.</h1></main>;
  return <main className={"hv-story-page hv-topic-"+tema}>
    <SiteHeader section="stories"/>
    <section className="hv-story-hero" style={{ backgroundImage: `url('${topicImage(tema)}')` }} aria-labelledby="story-title">
      <div><span>{topic.number} · {topic.eyebrow}</span><h1 id="story-title">{topic.title}</h1><p>{topic.intro}</p><a href="#historia">{readingLabel} ↓</a></div>
    </section>
    {tema==='comunidades'&&<p className="hv-topic-photo-credit">Plaza de Huyro · fotografía histórica de 2010 · fyal · <a href="https://commons.wikimedia.org/wiki/File:Huyro.jpg" target="_blank" rel="noreferrer">Fuente y licencia CC0 ↗</a>. La imagen muestra el lugar, no una celebración actual.</p>}
    <nav className="hv-story-toc" aria-label="Contenido de esta historia"><a className="hv-return-button" href={sitePath(`/#${chapterIds[tema]}`)} aria-label="Regresar al capítulo en la portada"><span aria-hidden="true">←</span> Regresar</a><a href="#historia">Datos del lugar</a><a href="#experiencias">Actividades</a><a href="#visita">Antes de ir</a></nav>
    <section className="hv-story-intro" data-reveal id="historia"><span>HUAYOPATA · CUSCO</span><p>{topic.passage}</p></section>
    <TopicExperience tema={tema}/>{tema!=='te'&&tema!=='cafe'&&<TopicFilm tema={tema}/>}
    <section className="hv-story-visit" data-reveal id="visita" aria-labelledby="visit-title"><div><span>ANTES DE IR</span><h2 id="visit-title">Prepara la visita.</h2><p>Confirma acceso, atención y condiciones del recorrido.</p><a href={sitePath(tema==="te"||tema==="cafe"?`/?tema=${tema}#mapa`:"/#mapa")}>{tema==="te"?"Consultar lugares relacionados con el té":tema==="cafe"?"Consultar lugares relacionados con el café":"Ver mapa y servicios"} ↗</a></div><ul>{topic.visit.map(item => <li key={item}>{item}</li>)}</ul></section>
    <section className="hv-story-next" aria-labelledby="next-title"><div className="hv-story-section-title"><span>CONTINÚA</span><h2 id="next-title">Otros temas de Huayopata.</h2></div><div>{order.filter(key => key !== tema).map(key => <a key={key} href={sitePath(`/descubre/${key}`)}><img src={topicImage(key)} alt="" loading="lazy"/><span>{topics[key].number}</span><strong>{topics[key].title}</strong><span aria-hidden="true">↗</span></a>)}</div></section>
    <footer className="hv-story-footer"><a href={sitePath("/")}>HUAYOPATA VIVA ↑</a><div><span>FUENTES DE INFORMACIÓN</span>{topic.sources.map(source => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a>)}</div><small>Información orientativa. Confirma accesos y actividades localmente.</small></footer>
  </main>;
}
