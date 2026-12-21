import {Component,type ReactNode} from 'react';
import {sitePath} from './lib/site';

/** A failed route chunk must not leave a blank page. */
export default class RouteBoundary extends Component<{children:ReactNode},{failed:boolean}>{
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true}}
 render(){
  if(!this.state.failed)return this.props.children;
  return <main className="hv-route-loading"><div role="alert">
   <h1>No se pudo cargar esta página.</h1>
   <p>Comprueba tu conexión e inténtalo de nuevo.</p>
   <button onClick={()=>location.reload()}>Reintentar</button>
   <a href={sitePath('/')}>Volver al inicio</a>
  </div></main>;
 }
}
