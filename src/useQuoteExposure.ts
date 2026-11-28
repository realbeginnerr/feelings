import {useEffect,type RefObject} from 'react';
export function useQuoteExposure(container:RefObject<HTMLElement|null>,key:unknown,onView:(id:string)=>void){
 useEffect(()=>{const root=container.current;if(!root||typeof IntersectionObserver==='undefined')return;const visible=new Set<string>(),timers=new Map<string,ReturnType<typeof setTimeout>>();
  const clear=(id:string)=>{const timer=timers.get(id);if(timer)clearTimeout(timer);timers.delete(id)};
  const begin=(id:string)=>{if(timers.has(id)||document.visibilityState==='hidden')return;timers.set(id,setTimeout(()=>{timers.delete(id);if(visible.has(id)&&document.visibilityState!=='hidden')onView(id)},1000))};
  const observer=new IntersectionObserver(entries=>{for(const entry of entries){const id=(entry.target as HTMLElement).dataset.quoteId;if(!id)continue;const ratio=entry.intersectionRect.height/Math.max(1,Math.min(entry.boundingClientRect.height,window.innerHeight));if(entry.isIntersecting&&ratio>=.5){visible.add(id);begin(id)}else{visible.delete(id);clear(id)}}},{threshold:[0,.01,.1,.2,.3,.4,.5,.6,.7,.8,.9,1]});
  const visibility=()=>{if(document.visibilityState==='hidden')timers.forEach((_,id)=>clear(id));else visible.forEach(begin)};document.addEventListener('visibilitychange',visibility);root.querySelectorAll('[data-quote-id]').forEach(el=>observer.observe(el));
  return()=>{observer.disconnect();timers.forEach(clearTimeout);document.removeEventListener('visibilitychange',visibility)};
 },[key]);
}
