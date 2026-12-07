import {useSyncExternalStore} from 'react'
export type State={completed:Record<string,number>,data:Record<string,any>}
const blank=():State=>({completed:{},data:{}})
const prefix='cybernexus.v1:'
let scope='guest'
function read():State {
  try {
    const raw=JSON.parse(localStorage.getItem(prefix+scope)||'null')
    if(raw && typeof raw.data==='object' && raw.data && typeof raw.completed==='object' && raw.completed) return {data:raw.data,completed:clean(raw.completed)}
  } catch { /* Storage may be disabled in private browsing. */ }
  return blank()
}
function clean(values:Record<string,unknown>) {
  return Object.fromEntries(Object.entries(values).filter(([k,v])=>k.length<=200 && typeof v==='number' && Number.isFinite(v) && v>=0 && v<=100000)) as Record<string,number>
}
let state=read()
const listeners=new Set<()=>void>()
function notify(){listeners.forEach(fn=>fn())}
function write(next:State){
  state=next
  try{localStorage.setItem(prefix+scope,JSON.stringify(next))}catch{window.dispatchEvent(new Event('storage-unavailable'))}
  notify()
}
export const recommendedMode=window.matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.hardwareConcurrency<=2?'LITE':navigator.hardwareConcurrency>=8?'ULTRA':'BALANCED'
export function useStore(){return useSyncExternalStore(fn=>{listeners.add(fn);return ()=>{listeners.delete(fn)}},()=>state)}
export function switchWorkspace(id:string){if(id!==scope){scope=id;state=read();notify()}}
export function save(key:string,value:unknown){write({...state,data:{...state.data,[key]:value}})}
export function award(id:string,xp:number){if(Object.hasOwn(state.completed,id)||!Number.isFinite(xp)||xp<0)return;write({completed:{...state.completed,[id]:xp},data:{...state.data,activityDates:{...state.data.activityDates,[id]:new Date().toISOString()}}})}
export function mergeProgress(completed:Record<string,number>,dates:Record<string,string>={}){
  const next={...state.completed,...clean(completed)}
  const activityDates={...state.data.activityDates}
  let changed=false
  for(const [id,date] of Object.entries(dates)){
    if(Object.hasOwn(next,id)&&!Object.hasOwn(activityDates,id)&&typeof date==='string'&&Number.isFinite(Date.parse(date))){
      activityDates[id]=new Date(date).toISOString()
      changed=true
    }
  }
  if(changed||Object.keys(next).some(k=>state.completed[k]!==next[k]))write({...state,completed:next,data:{...state.data,activityDates}})
}
export function go(route:string){location.hash='/'+route.replace(/^#?\/?/,'')}
window.addEventListener('storage',e=>{if(e.key===prefix+scope){state=read();notify()}})
