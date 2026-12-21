import {useEffect,useRef,useState,type VideoHTMLAttributes} from 'react';

/** Explicit play/pause on the video surface, without a native control bar. */
export default function ClickVideo({label,...props}:VideoHTMLAttributes<HTMLVideoElement>&{label:string}){
 const ref=useRef<HTMLVideoElement>(null);
 const [playing,setPlaying]=useState(false);
 useEffect(()=>{
  const el=ref.current;if(!el)return;
  const hide=()=>{if(document.hidden)el.pause()};
  const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)el.pause()}):null;
  observer?.observe(el);document.addEventListener('visibilitychange',hide);
  return()=>{observer?.disconnect();document.removeEventListener('visibilitychange',hide);el.pause()};
 },[props.src]);
 const toggle=()=>{const el=ref.current;if(!el)return;if(el.paused){if(el.error)el.load();void el.play().catch(()=>setPlaying(false))}else el.pause()};
 return <video {...props} ref={ref} controls={false} data-click-video role="button" tabIndex={0} playsInline aria-label={(playing?'Pausar ':'Reproducir ')+label} aria-pressed={playing} onClick={toggle} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}}} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onEnded={()=>setPlaying(false)}/>;
}
