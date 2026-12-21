/** Public, read-only API configuration. Never add a service-role key here. */
export const supabaseUrl=(import.meta.env.VITE_SUPABASE_URL||'https://rhghpitzpdstrraxuogz.supabase.co').replace(/\/+$/,'');
const publishableKey=import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY||'sb_publishable_p71p3H-YyF4kmDRG7grkbA_4MRx19BJ';
export type PublicTable='places'|'chapters'|'calendar_events'|'event_activities'|'event_media'|'event_organizers'|'educational_institutions';

export async function readPublishedRows(table:PublicTable,select:string,order='id'):Promise<unknown[]>{
 const query=new URLSearchParams({select,published:'eq.true',order});
 const response=await fetch(`${supabaseUrl}/rest/v1/${table}?${query}`,{
  headers:{apikey:publishableKey},signal:AbortSignal.timeout(7000)
 });
 if(!response.ok)throw Error(`Unable to read ${table}: ${response.status}`);
 const rows:unknown=await response.json();
 if(!Array.isArray(rows))throw Error(`Invalid response for ${table}`);
 return rows;
}
