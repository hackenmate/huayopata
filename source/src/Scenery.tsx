import {useEffect,useRef,useState} from 'react';
import {gsap,useScopedMotion} from './lib/motion';

type Props={sources:string[];saved:boolean;setSaved:(value:boolean)=>void;poster:string;position?:string;inView?:boolean};
/** Load the nearby film and play it only while visible. Try the alternative encoding on failure,
 * while keeping the locally bundled photo visible beneath the player. */
export default function Scenery({sources,saved,setSaved,poster,position,inView=true}:Props){
 const ref=useRef<HTMLVideoElement>(null);
 const press=useRef<{x:number;y:number}|null>(null);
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
     if(saved||!inView||document.hidden){v.pause();return}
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
 },[saved,requested,setSaved,url,ready,inView]);
 return <>
   {url&&requested&&<video key={url} ref={ref} className={'valley-motion'+(ready?' visible':'')} src={url} muted loop playsInline preload={saved?'none':'auto'} poster={poster} style={{objectPosition:position}} aria-hidden="true" tabIndex={-1} disablePictureInPicture onPlaying={()=>setReady(true)} onError={()=>advance()}/>}
   {sources.length>0&&<>
    <button type="button" className="film-surface" data-film-state={error?'error':saved?'paused':ready?'playing':'loading'} aria-label={error?'Reintentar video de fondo':saved?'Reproducir fondo':'Pausar fondo'} aria-pressed={!saved&&!error} onPointerDown={e=>{press.current={x:e.clientX,y:e.clientY}}} onClick={e=>{
     const start=press.current;press.current=null;
     if(e.detail&&start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)>20)return;
     if(error){setAttempt(0);setReady(false);setSaved(false)}
     else setSaved(!saved);
     setRequested(true);
    }}/>
    <span className="film-credit" aria-hidden="true">{error?'Imagen ilustrativa':'Video ilustrativo'}</span>
   </>}
 </>
}
