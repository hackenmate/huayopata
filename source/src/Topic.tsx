import {useEffect} from 'react';
import {TopicExperience,TopicFilm,useEditorialReveal} from './Editorial';
import SiteHeader from './SiteHeader';
import {useContent} from './lib/content';
import { sitePath } from "@/lib/site";
const chapterIds: Record<string, string> = { "abra-malaga": "abra", te: "tea", cafe: "coffee", wamanmarka: "wamanmarka", comunidades: "community" };
const topicImage=(key:string)=>key==="comunidades"?sitePath("assets/chapters/huyro-plaza-1280.webp"):sitePath("assets/content/"+({"abra-malaga":"valley",te:"tea",cafe:"coffee",wamanmarka:"wamanmarka",comunidades:"culture"}[key]||"valley")+".webp");
const order = ["abra-malaga", "cafe", "te", "wamanmarka", "comunidades"];
const editorial:Record<string,{title:string;kicker:string;lead:string;action:string;reading:string}>={
 'abra-malaga':{title:'Abra Málaga, entre cumbres y nubes',kicker:'NATURALEZA · THASTAYOC',lead:'Entre pajonales y queuñas, busca las aves del bosque de neblina.',action:'Conoce el bosque y sus aves',reading:'El territorio'},
 cafe:{title:'Café de origen, de la chacra a tu taza',kicker:'CAFÉ · HUAYOPATA',lead:'¿Cómo se transforma una cereza madura en un grano listo para tostar?',action:'Descubre cómo se elabora',reading:'El café del valle'},
 te:{title:'El té de Huyro, una tradición entre laderas',kicker:'TÉ · HUYRO',lead:'El té verde y el negro nacen de la misma hoja. La diferencia está en cómo se procesa.',action:'De la hoja a la infusión',reading:'La tradición del té'},
 wamanmarka:{title:'Wamanmarka, memoria inca de Amaybamba',kicker:'PATRIMONIO · VALLE DE AMAYBAMBA',lead:'A 11 kilómetros de Huyro, recorre la historia inca entre patios, andenes y recintos de piedra.',action:'Descubre el conjunto',reading:'El legado inca'},
 comunidades:{title:'Los pueblos que dan vida a Huayopata',kicker:'CULTURA · LA CONVENCIÓN',lead:'El Unu Raymi, las fiestas patronales y la Expoferia reúnen a las familias del valle.',action:'Conoce sus tradiciones',reading:'Vida en el valle'}
};
export default function TopicPage({tema}:{tema:string}) {
  useEditorialReveal(tema);
  const {topics}=useContent();
  const topic = Object.hasOwn(topics,tema)?topics[tema]:undefined;
  const story=editorial[tema];
  const origin=new URLSearchParams(location.search).get('desde');
  const [back,backText]=origin==='catalogo'?['catalogo/volver','Volver al catálogo']:origin==='historias'?['historias','Volver a historias']:origin==='naturaleza'?['naturaleza','Volver a Naturaleza']:[chapterIds[tema],'Volver al video'];
  const next=order[order.indexOf(tema)+1];
  useEffect(()=>{if(topic&&story){document.title=story.title+' | Distrito de Huayopata';document.querySelector('meta[name="description"]')?.setAttribute('content',story.lead)}},[topic,story]);
  if (!topic||!story) return <main className="hv-story-page hv-story-missing"><a href={sitePath("/")}>← Volver al distrito de Huayopata</a><h1>Esta historia aún no está disponible.</h1></main>;
  return <main id="contenido-principal" tabIndex={-1} className={"hv-story-page hv-topic-"+tema}>
    <SiteHeader section="stories"/>
    <section className="hv-story-hero" style={{ backgroundImage: `url('${topicImage(tema)}')` }} aria-labelledby="story-title">
      <div><span>{story.kicker}</span><h1 id="story-title">{story.title}</h1><p>{story.lead}</p><a href={tema==='cafe'||tema==='te'?'#experiencias':'#historia'}>{story.action} ↓</a></div>
    </section>
    {tema==='comunidades'&&<p className="hv-topic-photo-credit">Plaza de Huyro · fotografía histórica de 2010 · fyal · <a href="https://commons.wikimedia.org/wiki/File:Huyro.jpg" target="_blank" rel="noreferrer">Fuente y licencia CC0 ↗</a>. La imagen muestra el lugar, no una celebración actual.</p>}
    <nav className="hv-story-toc" aria-label="Contenido de esta historia"><a className="hv-return-button" href={sitePath("/#"+back)}><span aria-hidden="true">←</span> {backText}</a><details onClick={e=>{if((e.target as HTMLElement).closest("a"))e.currentTarget.open=false}}><summary>En esta historia</summary><div><a href="#historia">{story.reading}</a><a href="#experiencias">{tema==='te'||tema==='cafe'?'El proceso':'Qué descubrir'}</a><a href="#visita">Antes de ir</a></div></details></nav>
    <section className="hv-story-intro" data-reveal id="historia"><p>{topic.passage}</p></section>
    <TopicExperience tema={tema}/>{tema!=='te'&&tema!=='cafe'&&<TopicFilm tema={tema}/>}
    <section className="hv-story-visit" data-reveal id="visita" aria-labelledby="visit-title"><div><h2 id="visit-title">Antes de ir</h2>{(tema==="te"||tema==="cafe")&&<a href={sitePath("/?tema="+tema+"#mapa")}>{tema==="te"?"Ver lugares de té en el mapa":"Ver lugares de café en el mapa"} ↗</a>}</div><ul>{topic.visit.map(item => <li key={item}>{item}</li>)}</ul></section>
    <section className="hv-story-next hv-story-next-compact" aria-labelledby="next-title">
      <h2 id="next-title">{next?'Siguiente historia':'Tu recorrido por el valle'}</h2>
      <nav aria-label="Continuar el recorrido"><a href={sitePath(next?'descubre/'+next+'/':'#planifica')}><strong>{next?editorial[next].title:'Elegir un itinerario de uno, dos o tres días'}</strong><span aria-hidden="true">→</span></a></nav>
    </section>
    <footer className="hv-story-footer">{origin!=='historias'&&<a href={sitePath("/#historias")}>Todas las historias</a>}<div><span>FUENTES DE INFORMACIÓN</span>{(tema==='te'?[...topic.sources,{title:'Agroideas: cooperativa agraria Huyro y elaboración del té',url:'https://www.gob.pe/institucion/agroideas/noticias/491908-con-plan-de-negocio-del-midagri-pasaron-de-abastecedores-a-productores-de-te-y-exportaran-a-estados-unidos'}]:tema==='comunidades'?[...topic.sources,{title:'MINCETUR: Unu Raymi',url:'https://consultasenlinea.mincetur.gob.pe/fichaInventario/index.aspx?cod_Ficha=13023'},{title:'MINCETUR: Expoferia de Huayopata',url:'https://consultasenlinea.mincetur.gob.pe/fichaInventario/index.aspx?cod_Ficha=13024'}]:tema==='cafe'?[...topic.sources,{title:'MINCETUR: cultivos de café en el sector Pasto Grande',url:'https://consultasenlinea.mincetur.gob.pe/fichaInventario/index.aspx?cod_Ficha=12460'}]:topic.sources).map(source => <a key={source.url} href={source.url} target="_blank" rel="noreferrer">{source.title} ↗</a>)}</div><small>Información orientativa. Confirma accesos y actividades localmente.</small></footer>
  </main>;
}
