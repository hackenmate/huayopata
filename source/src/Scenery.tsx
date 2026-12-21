import {useEffect,useRef,useState} from 'react';
import {Pause,Play,RefreshCw} from 'lucide-react';
import {gsap,useScopedMotion} from './lib/motion';

type Props={sources:string[];blocked:boolean;saved:boolean;setSaved:(value:boolean)=>void;poster:string;position?:string};
/** Only the active film is loaded. Try the alternative encoding on failure,
 * while keeping the locally bundled photo visible beneath the player. */
export default function Scenery({sources,blocked,saved,setSaved,poster,position}:Props){
 const ref=useRef<HTMLVideoElement>(null);
 const [attempt,setAttempt]=useState(0);
 const [ready,setReady]=useState(false);
 const [requested,setRequested]=useState(!saved);
 const url=sources[attempt];
 const error=requested&&!url;
 const advance=()=>{setReady(false);setAttempt(n=>n===attempt?n+1:n)};
 useScopedMotion(ref,[ready,url],(video,compact)=>{
  if(!ready)return;
  gsap.fromTo(video,{opacity:0},{opacity:1,duration:compact ? .55 : 1.1,ease:'power2.inOut',clearProps:'opacity'});
 });
 useEffect(()=>{
   const v=ref.current;
   if(!v||!requested||!url)return;
   let active=true;
   let timeout:ReturnType<typeof setTimeout>|undefined;
   const sync=()=>{
     clearTimeout(timeout);
     if(blocked||saved||document.hidden){v.pause();return}
     if(!ready)timeout=setTimeout(()=>{if(active)advance()},14000);
     v.muted=true;
     v.play().catch(e=>{
      if(!active)return;
      if(e.name==='NotAllowedError')setSaved(true);
      else if(e.name==='NotSupportedError')advance();
     });
   };
   sync();
   document.addEventListener('visibilitychange',sync);
   return()=>{active=false;clearTimeout(timeout);document.removeEventListener('visibilitychange',sync);v.pause()};
 },[blocked,saved,requested,setSaved,url,ready]);
 return <>
   {url&&requested&&<video key={url} ref={ref} className={'valley-motion'+(ready?' visible':'')} src={url} muted loop playsInline preload={saved?'none':'auto'} poster={poster} style={{objectPosition:position}} aria-hidden="true" tabIndex={-1} disablePictureInPicture onPlaying={()=>setReady(true)} onError={()=>advance()}/>}
   {sources.length>0&&<div className="film-controls">
    <span className="film-state" aria-live="polite">{error?'Imagen de fondo':saved?'Fondo en pausa':ready?'Video ilustrativo':'Cargando video'}</span>
    <button type="button" className="motion-control" aria-label={error?'Reintentar video de fondo':saved?'Reproducir fondo':'Pausar fondo'} title={error?'Reintentar video de fondo':saved?'Reproducir fondo':'Pausar fondo'} onClick={()=>{if(error){setAttempt(0);setReady(false);setSaved(false)}else setSaved(!saved);setRequested(true)}}>{error?<RefreshCw size={16}/>:saved?<Play size={16} fill="currentColor"/>:<Pause size={16} fill="currentColor"/>}</button>
   </div>}
 </>
}

/** The full-size viewer also tries the alternative encoding if necessary. */
export function FilmPlayer({sources,poster,fallback}:{sources:string[];poster:string;fallback:string}){
 const [attempt,setAttempt]=useState(0);
 const url=sources[attempt];
 if(!url)return <p>El video no está disponible en este momento. <a href={fallback}>Conocer la historia</a></p>;
 return <video key={url} autoPlay controls playsInline preload="metadata" poster={poster} src={url} onError={()=>setAttempt(n=>n===attempt?n+1:n)}/>;
}
