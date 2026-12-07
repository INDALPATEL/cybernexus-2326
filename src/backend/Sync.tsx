import { useEffect, useState } from 'react'
import { useStore, mergeProgress } from '../store'
import { db, useAccount } from './client'

/** Each request is bound to the user and RLS. Never merge a late response after identity changes. */
export default function Sync(){
  const {user}=useAccount(), {completed,data}=useStore()
  const [hydrated,setHydrated]=useState('')
  const [attempt,setAttempt]=useState(0)
  const id=user?.id
  useEffect(()=>{
    const retry=()=>setAttempt(n=>n+1)
    window.addEventListener('online',retry)
    window.addEventListener('nexus-sync-retry',retry)
    return ()=>{window.removeEventListener('online',retry);window.removeEventListener('nexus-sync-retry',retry)}
  },[])
  useEffect(()=>{
    setHydrated('')
    const client=db
    if(!client || !id) return
    let active=true
    async function load(){
      const entries:Record<string,number>={}
      const dates:Record<string,string>={}
      for(let offset=0;active;offset+=500){
        const {data,error}=await client!.from('learning_activity').select('activity_key,xp,created_at').eq('user_id',id).order('activity_key').range(offset,offset+499)
        if(!active)return
        if(error) throw error
        for(const r of data ?? []) {entries[r.activity_key]=r.xp;dates[r.activity_key]=r.created_at}
        if((data?.length || 0)<500)break
      }
      if(active){mergeProgress(entries,dates);setHydrated(id!);signal('Connected')}
    }
    load().catch(()=>{if(active)signal('Sync unavailable. Local progress is saved.')})
    return ()=>{active=false}
  },[id,attempt])
  useEffect(()=>{
    if(!db || !id || hydrated!==id)return
    const rows=Object.entries(completed).map(([activity_key,xp])=>({user_id:id,activity_key,xp,created_at:data.activityDates?.[activity_key]||new Date().toISOString()}))
    if(!rows.length)return
    let active=true
    const timer=setTimeout(async ()=>{
      try{
        for(let offset=0;active && offset<rows.length;offset+=100){
          const {error}=await db!.from('learning_activity').upsert(rows.slice(offset,offset+100),{onConflict:'user_id,activity_key',ignoreDuplicates:true})
          if(error)throw error
        }
        if(active)signal('Completions synchronized')
      }catch{if(active)signal('Sync unavailable. Local progress is saved.')}
    },300)
    return ()=>{active=false;clearTimeout(timer)}
  },[id,completed,hydrated,data.activityDates])
  return null
}
export let syncStatus='Waiting for initial synchronization'
function signal(status:string){syncStatus=status;window.dispatchEvent(new Event('nexus-sync-status'))}
