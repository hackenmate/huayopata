import {sitePath} from './lib/site';

export type Stage={day:number;title:string;caption:string;detail:string;photo:string;pin:string;zoom:number;story?:string;reference:string};
const abra={title:'Abra Málaga',caption:'Paso de montaña',photo:'catalog/3700',pin:'attraction-abra-malaga',zoom:13,reference:'Paso de carretera, no entrada al área privada',story:'abra-malaga'};
const town={pin:'way-227925321',zoom:15,reference:'Centro de Huyro, sin ubicación de finca'};
const ruins={title:'Wamanmarka',caption:'Valle de Amaybamba',photo:'content/wamanmarka',pin:'attraction-wamanmarka',zoom:15,reference:'Sitio arqueológico, no puerta de ingreso',story:'wamanmarka'};
export const journeys:{name:string;tag:string;description:string;note:string;stops:Stage[]}[]=[
 {name:'Del Abra Málaga a Huyro',tag:'Paisaje y sabores',description:'Del paso de montaña a las plantaciones de Huyro.',note:'Consulta el estado de la carretera y coordina la visita a la finca antes de salir.',stops:[
  {...abra,day:1,detail:'Observa cómo las cumbres dan paso al bosque de neblina. El área de conservación requiere permiso.'},
  {day:1,title:'Mirador San Luis',caption:'Descenso hacia el valle',photo:'catalog/12465',pin:'',zoom:11,reference:'Vista general del valle, sin marcador exacto',detail:'Busca el río Lucumayo entre las laderas. Detente solo en zonas autorizadas. Confirma el acceso al mirador.'},
  {...town,day:1,title:'Té de Huyro',caption:'Huyro · té o café',photo:'content/tea',story:'te',detail:'Coordina con una familia productora para terminar la jornada con una taza de té o café de origen.'}]},
 {name:'Café y legado inca',tag:'Agroturismo y patrimonio',description:'Dos días entre cafetales, recintos incas y cocina local.',note:'Para visitar Wamanmarka confirma el permiso con Cultura y el acceso vigente.',stops:[
  {...abra,day:1,detail:'Desciende desde el paisaje altoandino hacia el valle de Huyro.'},
  {...town,day:1,title:'Café del valle',caption:'Fincas de Huyro',photo:'content/coffee',story:'cafe',detail:'Acuerda una visita para conocer el grano desde la cosecha hasta el secado.'},
  {...ruins,day:2,detail:'Recorre los patios y recintos de piedra con autorización previa.'},
  {day:2,title:'Sabores de Huyro',caption:'Huyro · vista del poblado',photo:'catalog/42',pin:'way-594374998',zoom:16,reference:'Mercado de Abastos de Huyro',detail:'Consulta el directorio para elegir dónde comer. Confirma el horario de atención del mercado.'}]},
 {name:'Bosques, pueblos y patrimonio',tag:'Naturaleza y cultura',description:'Tres jornadas para descubrir el bosque, las comunidades y el patrimonio.',note:'Elige una alternativa para el último día. Confirma el permiso para Wamanmarka o coordina el acceso a la cascada con un responsable local.',stops:[
  {...abra,day:1,title:'Altura y bosque',detail:'Sigue el cambio de paisaje desde Abra Málaga hasta el valle.'},
  {...town,day:2,title:'Té, café y comunidad',caption:'Huyro',photo:'content/tea',story:'comunidades',detail:'Reserva tiempo para conversar con productores y descansar en Huyro.'},
  {...ruins,day:3,caption:'Opción A · Amaybamba',detail:'Con permiso previo, dedica la jornada al pasado inca de Wamanmarka.'},
  {day:3,title:'Cascada de Pasto Grande',caption:'Opción B · San Pablo',photo:'catalog/12460',pin:'',zoom:11,reference:'Vista general del valle, sin inicio de sendero verificado',detail:'Como alternativa a Wamanmarka, consulta el caudal y el estado del sendero antes de programar la caminata.'}]}
];
export const stagePhoto=(s:Stage)=>sitePath('assets/'+s.photo+'.webp');
export function readTrip(hash:string){
 const match=/^#(?:rutas|planifica|mapa)\/ruta\/([1-3])\/([1-4])$/.exec(hash);
 if(!match)return null;
 const route=Number(match[1])-1,step=Number(match[2])-1;
 return journeys[route].stops[step]?{route,step}:null;
}
export const tripHash=(panel:'mapa'|'rutas'|'planifica',route:number,step:number)=>'#'+panel+'/ruta/'+(route+1)+'/'+(step+1);
