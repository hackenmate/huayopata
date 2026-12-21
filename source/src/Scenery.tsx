import {useEffect,useRef,useState} from 'react';
import {Pause,Play} from 'lucide-react';
import {gsap,useScopedMotion} from './lib/motion';

export default function Scenery({url,blocked,saved,setSaved}:{url:string;blocked:boolean;saved:boolean;setSaved:(value:boolean)=>void}){
 const ref=useRef<HTMLVideoElement>(null);
 const [ready,setReady]=useState(false);
 const [error,setError]=useState(false);
 const [requested,setRequested]=useState(!saved);
 // The backdrop appears only after a frame actually plays. A failed video
 // leaves the current poster visible, with no animation or hidden controls.
 useScopedMotion(ref,[ready,error,url],(video,compact)=>{
  if(!ready||error)return;
  gsap.fromTo(video,{opacity:0},{
   opacity:1,duration:compact ? .48 : .85,ease:'power2.out',clearProps:'opacity'
  });
 });
 useEffect(()=>{
   const v=ref.current;
   if(!v||!requested)return;
   let active=true;
   const sync=()=>{
     if(blocked||saved||document.hidden){v.pause();return}
     v.muted=true;
     v.play().catch(e=>{if(active&&e.name==='NotAllowedError')setSaved(true)});
   };
   sync();
   document.addEventListener('visibilitychange',sync);
   return()=>{active=false;document.removeEventListener('visibilitychange',sync);v.pause()};
 },[blocked,saved,requested,setSaved]);
 if(error||!url)return null;
 return <>
   <video ref={ref} className={'valley-motion'+(ready?' visible':'')} src={requested?url:undefined} muted loop playsInline aria-hidden="true" tabIndex={-1} disablePictureInPicture onPlaying={()=>setReady(true)} onError={()=>setError(true)}/>
   {(ready||saved)&&<button type="button" className="motion-control" aria-label={saved?'Reproducir fondo':'Pausar fondo'} title={saved?'Reproducir fondo':'Pausar fondo'} onClick={()=>{setRequested(true);setSaved(!saved)}}>{saved?<Play size={17} fill="currentColor"/>:<Pause size={17} fill="currentColor"/>}</button>}
 </>
}
