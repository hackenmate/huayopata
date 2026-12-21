import type {RefObject} from 'react';
import gsap from 'gsap';
import {useGSAP} from '@gsap/react';

gsap.registerPlugin(useGSAP);

export {gsap};

/**
 * Own all tweens in the component's React lifecycle. Reverting on dependency
 * changes also handles rapid navigation, unmounts and live motion preferences.
 * CSS remains usable with no animation, including when a tab starts hidden.
 */
export function useScopedMotion<T extends HTMLElement>(
 scope:RefObject<T|null>,
 dependencies:unknown[],
 setup:(root:T,compact:boolean)=>void
){
 useGSAP(()=>{
  const root=scope.current;
  if(!root)return;
  const mm=gsap.matchMedia();
  mm.add('(prefers-reduced-motion: no-preference)',()=>{
   if(!document.hidden)setup(root,window.matchMedia('(max-width:750px)').matches);
  },root);
  return()=>mm.revert();
 },{scope,dependencies,revertOnUpdate:true});
}
