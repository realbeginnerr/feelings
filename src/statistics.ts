export const statisticsEnabled=import.meta.env.VITE_ENABLE_STATS==='true'&&Boolean(import.meta.env.VITE_USE_EMULATORS==='true'||import.meta.env.VITE_FIREBASE_APP_CHECK_SITE_KEY);
type Event={kind:'emotion';requestId:string;tagIds:string[]}|{kind:'view';quoteId:string};
type Send=(event:Event)=>Promise<unknown>;
export function makeTracker(send:Send){
 const pending=new Map<string,Event>(),acknowledged=new Set<string>(),inFlight=new Set<string>(),timers=new Set<ReturnType<typeof setTimeout>>(),attempts=new Map<string,number>();let disposed=false;
 async function flush(){if(disposed)return;await Promise.all([...pending].map(async([key,event])=>{if(inFlight.has(key))return;inFlight.add(key);try{await send(event);acknowledged.add(key);pending.delete(key);attempts.delete(key);}catch{const count=(attempts.get(key)||0)+1;attempts.set(key,count);if(count<3&&!disposed){const timer=setTimeout(()=>{timers.delete(timer);void flush()},1000*3**(count-1));timers.add(timer)}}finally{inFlight.delete(key)}}));}
 function enqueue(key:string,event:Event){if(disposed||acknowledged.has(key)||pending.has(key))return;pending.set(key,event);void flush();}
 return {selection(ids:string[],requestId=crypto.randomUUID()){if(ids.length)enqueue('selection:'+requestId,{kind:'emotion',requestId,tagIds:[...new Set(ids)]})},view(id:string){enqueue('view:'+id,{kind:'view',quoteId:id})},retry:flush,dispose(){disposed=true;timers.forEach(clearTimeout);pending.clear()}};
}
export function createReadingTracker(){
 let readyAt=0;const token=statisticsEnabled?import('./firebase').then(async({callStatistics})=>{const result=await callStatistics<{token:string}>('openReadingSession',{});readyAt=Date.now();return result.token}).catch(()=>null):Promise.resolve(null);
 const tracker=makeTracker(async event=>{if(!statisticsEnabled)return;const value=await token;if(!value)throw new Error('Statistics unavailable');if(event.kind==='view'&&Date.now()-readyAt<1000)await new Promise(resolve=>setTimeout(resolve,1000-(Date.now()-readyAt)));const {callStatistics}=await import('./firebase');await callStatistics('recordReadingEvent',{...event,token:value})});
 const retry=()=>void tracker.retry();window.addEventListener('online',retry);return {...tracker,dispose(){window.removeEventListener('online',retry);tracker.dispose()}};
}
