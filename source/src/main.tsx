import {createRoot} from 'react-dom/client';
import {lazy,Suspense,useEffect} from 'react';
import {sitePath} from './lib/site';
import {parseRoute} from './lib/routes';
import RouteBoundary from './RouteBoundary';
import './design/tokens.css';
import './design/legacy';
import './design/components.css';
import './design/tourism.css';
import './design/guia.css';
import './design/calidez.css';
const Home=lazy(()=>import('./Home'));
const Topic=lazy(()=>import('./Topic'));
const Calendar=lazy(()=>import('./calendar/Calendar'));
const route=parseRoute(location.pathname,import.meta.env.BASE_URL);
function Page(){
 useEffect(()=>{
  const frame=requestAnimationFrame(()=>{
   if(location.hash){let id=location.hash.slice(1);try{id=decodeURIComponent(id)}catch{}document.getElementById(id)?.scrollIntoView()}
  });
  return()=>cancelAnimationFrame(frame);
 },[]);
 if(route.kind==='home')return <Home/>;
 if(route.kind==='topic')return <Topic tema={route.slug}/>;
 if(route.kind==='calendar')return <Calendar slug={route.slug}/>;
 return <main className="hv-story-page hv-story-missing"><h1>Página no encontrada</h1><a href={sitePath('/')}>Volver al distrito de Huayopata</a></main>;
}
createRoot(document.getElementById('root')!).render(<RouteBoundary><Suspense fallback={<main className="hv-route-loading" role="status">Cargando el distrito de Huayopata…</main>}><Page/></Suspense></RouteBoundary>);
