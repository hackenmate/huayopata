import {useEffect,useRef,useState} from 'react';
import {sitePath} from './lib/site';
import {gsap,useScopedMotion} from './lib/motion';

// Existing documented district crest. Do not alter or crop its artwork.
export const municipalShield={path:'assets/identity/escudo-huayopata.webp',source:'https://www.gob.pe/munihuayopata'};
let introduced=false;
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;

/** A brief opening title over the actual first film, not a sixth scroll section.
 * The film can prepare behind it, and an input or direct link never waits. */
export default function IntroShieldCurtain(){
 const [visible,setVisible]=useState(()=>!introduced&&!location.hash&&!reduce());
 const [ready,setReady]=useState(false);
 const curtain=useRef<HTMLButtonElement>(null);
 const dismiss=()=>setVisible(false);
 useEffect(()=>{
  if(!visible)return;
  introduced=true;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const key=(event:KeyboardEvent)=>{if(event.key==='Escape'||event.key==='Tab'||event.key==='PageDown'||event.key==='ArrowDown')dismiss()};
  const changed=()=>{if(motion.matches)dismiss()};
  // Always release the entrance, even if the asset fails or the tab was backgrounded.
  const fallback=window.setTimeout(dismiss,4200);
  window.addEventListener('keydown',key);
  window.addEventListener('hashchange',dismiss);
  window.addEventListener('wheel',dismiss,{passive:true});
  window.addEventListener('touchmove',dismiss,{passive:true});
  motion.addEventListener('change',changed);
  return()=>{clearTimeout(fallback);window.removeEventListener('keydown',key);window.removeEventListener('hashchange',dismiss);window.removeEventListener('wheel',dismiss);window.removeEventListener('touchmove',dismiss);motion.removeEventListener('change',changed)};
 },[visible]);
 useScopedMotion(curtain,[ready,visible],(root)=>{
  if(!ready||!visible)return;
  const mark=root.querySelector('.hv-intro-mark');
  const title=root.querySelector('.hv-intro-title');
  gsap.timeline({defaults:{ease:'power2.out'},onComplete:dismiss})
   .fromTo(mark,{scale:.94,opacity:.65},{scale:1,opacity:1,duration:.55},0)
   .fromTo(title,{opacity:.28,y:9},{opacity:1,y:0,duration:.55},.13)
   .addLabel('reveal',1.25)
   .to(root,{opacity:0,duration:.9,ease:'power2.inOut'},'reveal');
 });
 if(!visible)return null;
 return <button ref={curtain} type="button" className="hv-shield-intro" aria-label="Omitir introducción del Distrito de Huayopata" onClick={dismiss}>
  <img className="hv-intro-mark" src={sitePath(municipalShield.path)} width="280" height="280" fetchPriority="high" alt="" onLoad={()=>setReady(true)} onError={dismiss}/>
  <span className="hv-intro-title">Distrito de Huayopata</span>
 </button>;
}
