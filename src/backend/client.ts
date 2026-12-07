import { useSyncExternalStore } from 'react'
import { createClient, type User } from '@supabase/supabase-js'
import { go, switchWorkspace } from '../store'

const url = import.meta.env.VITE_SUPABASE_URL?.trim()
const key = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim()
const validUrl = /^https:\/\/[a-z0-9-]+\.supabase\.co\/?$/.test(url || '')
export const db = validUrl && key ? createClient(url!,key,{auth:{flowType:'pkce'}}) : null
export const hasPartialConfig = !!(url || key) && !db
type SessionState = {user: User | null, ready:boolean, recovering:boolean}
let session:SessionState = {user:null,ready:!db,recovering:false}
const listeners = new Set<()=>void>()
function update(next:SessionState){
  session=next
  listeners.forEach(fn=>fn())
}
db?.auth.onAuthStateChange((event,value)=>{
  switchWorkspace(value?.user.id || 'guest')
  const recovering=!!value?.user && (event==='PASSWORD_RECOVERY' || session.recovering)
  update({user:value?.user || null,ready:true,recovering})
  if(event==='PASSWORD_RECOVERY') go('account')
})
export function finishRecovery(){update({...session,recovering:false})}
export function useAccount(){
  return useSyncExternalStore(fn=>{listeners.add(fn);return ()=>{listeners.delete(fn)}},()=>session)
}
export function errorText(error:unknown){return error instanceof Error ? error.message : 'Request failed. Check your connection and project configuration.'}
