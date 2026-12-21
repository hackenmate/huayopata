export type Route={kind:'home'}|{kind:'topic';slug:string}|{kind:'calendar';slug?:string}|{kind:'missing'};
export function parseRoute(pathname:string,base='/'):Route{
 const prefix=base.endsWith('/')?base:base+'/';
 if(!pathname.startsWith(prefix)&&pathname!==prefix.slice(0,-1))return {kind:'missing'};
 let path:string;
 try{path=decodeURIComponent(pathname.slice(prefix.length)).replace(/\/$/,'')}catch{return {kind:'missing'}}
 if(!path)return {kind:'home'};
 const topic=path.match(/^descubre\/([a-z0-9-]+)$/);
 if(topic)return {kind:'topic',slug:topic[1]};
 const calendar=path.match(/^calendario(?:\/([a-z0-9-]+))?$/);
 if(calendar)return {kind:'calendar',slug:calendar[1]};
 return {kind:'missing'};
}
