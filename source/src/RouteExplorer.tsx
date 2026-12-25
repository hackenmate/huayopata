import {useEffect,useState} from 'react';
import {ArrowUpRight,ChevronLeft,ChevronRight,MapPinned,Pause,Play} from 'lucide-react';
import {sitePath} from './lib/site';
import {journeys,readTrip,stagePhoto,tripHash} from './journeys';
import './journeys.css';

export default function RouteExplorer({active=true,hash=location.hash}:{active?:boolean;hash?:string}){
 const initial=readTrip(hash);
 const [route,setRoute]=useState(initial?.route??0);
 const [step,setStep]=useState(initial?.step??0);
 const [playing,play]=useState(false);
 const trip=journeys[route],stop=trip.stops[step],size=trip.stops.length;
 function select(i:number){play(false);setStep((i+size)%size)}
 useEffect(()=>{const next=readTrip(hash);if(next){setRoute(next.route);setStep(next.step);play(false)}},[hash]);
 useEffect(()=>{if(!active)play(false)},[active]);
 useEffect(()=>{
  if(!playing||!active)return;
  const timer=window.setTimeout(()=>{if(step===size-1)play(false);else setStep(step+1)},7500);
  const pause=()=>{if(document.hidden)play(false)};
  document.addEventListener('visibilitychange',pause);
  return()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',pause)};
 },[playing,step,size,active]);
 return <section className="trail" id="itinerarios" aria-labelledby="journeys-title">
  <div className="trail-top"><div><h2 id="journeys-title">Elige tu itinerario</h2><p className="tour-section-lead">Recorridos de uno, dos o tres días según el tiempo que tengas.</p></div>
   <div className="trail-tabs" role="group" aria-label="Días disponibles">{journeys.map((item,i)=><button key={item.name} aria-pressed={route===i} onClick={()=>{select(0);setRoute(i)}}>{i+1} {i?'días':'día'}</button>)}</div>
  </div>
  <div className="trail-grid">
   <div className="trail-scene">
    <img key={route+'-'+step} src={stagePhoto(stop)} alt={stop.caption} width="1280" height="800"/>
    <div className="trail-count">Parada {step+1} de {size}</div>
    <button className="trail-play" aria-label={playing?'Pausar recorrido':'Reproducir recorrido'} onClick={()=>{if(!playing&&step===size-1)setStep(0);play(!playing)}}>{playing?<Pause/>:<Play/>}</button>
    <div className="trail-caption" aria-live={playing?'off':'polite'}><span className="trail-cap">Día {stop.day} · {stop.caption}</span>
     <strong>{stop.title}</strong><p>{stop.detail}</p>
     <div className="trail-actions"><a href={tripHash('mapa',route,step)}><MapPinned size={17}/> Ver en el mapa</a>
     <button aria-label="Parada anterior" onClick={()=>select(step-1)}><ChevronLeft/></button>
     <button aria-label="Parada siguiente" onClick={()=>select(step+1)}><ChevronRight/></button></div>
    </div>
    
   </div>
   <div className="trail-plan"><h3>{trip.name}</h3><p>{trip.description}</p>
    <ol>{trip.stops.map((s,i)=><li key={s.title} className={i===step?'chosen':''}>
     <button aria-pressed={i===step} onClick={()=>select(i)}><span className="trail-step-number" aria-hidden="true">{i+1}</span><span><small>Día {s.day}{s.caption.startsWith('Opción')?' · '+s.caption.split(' · ')[0]:''}</small>{s.title}</span></button>
     {s.story&&<a aria-label={'Explorar historia de '+s.title} href={sitePath('/descubre/'+s.story+'/')}><ArrowUpRight size={19}/></a>}
    </li>)}</ol>
    <p className="trail-advice">{trip.note}</p>
    <a href="#mapa" className="trail-more">Consultar mapa y servicios ↗</a>
   </div>
  </div>
  <p className="trail-bottom">Itinerarios orientativos. Confirma traslados, accesos y disponibilidad antes de viajar. Los puntos del mapa no indican un trayecto GPS.</p>
 </section>
}
