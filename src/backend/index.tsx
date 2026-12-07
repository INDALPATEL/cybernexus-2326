import { useEffect, useState, type FormEvent } from 'react'
import { db, errorText, finishRecovery, hasPartialConfig, useAccount } from './client'
import { go } from '../store'
import Admin from './Admin'
import { Library } from './Library'
import { syncStatus } from './Sync'
import './backend.css'
export {default as Sync} from './Sync'

type Mode='Sign in'|'Register'|'Reset password'
function Guest({admin}:{admin:boolean}){
 return <section className="panel"><span className="eyebrow">Local guest workspace</span><h2>{admin?'Owner access':'Guest profile'}</h2>
 <p>{hasPartialConfig?'The Supabase URL or publishable key is incomplete. ':''}{admin?'Owner tools require a configured Supabase project and a server-assigned admin role.':'Your learning progress is saved in this browser. You can start lessons, run simulations and draft reports here.'}</p><button className="btn primary" onClick={()=>go('dashboard')}>Open command center</button></section>
}
export default function Backend({route}:{route:string}){
 const {user,ready,recovering}=useAccount()
 const [mode,setMode]=useState<Mode>('Sign in'),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[name,setName]=useState(''),[confirm,setConfirm]=useState(''),[deleting,setDeleting]=useState(false)
 const [message,setMessage]=useState(''),[busy,setBusy]=useState(false),[status,setStatus]=useState(syncStatus)
 useEffect(()=>{
  const update=()=>setStatus(syncStatus)
  window.addEventListener('nexus-sync-status',update)
  return ()=>window.removeEventListener('nexus-sync-status',update)
 },[])
 useEffect(()=>{
  let current=true; setName('');setDeleting(false);setConfirm('');setPassword('')
  if(user)db?.from('profiles').select('display_name').eq('id',user.id).maybeSingle().then(({data,error})=>{if(current){if(error)setMessage('Profile unavailable. Verify your database setup.');else setName(data?.display_name||'Learner')}})
  return ()=>{current=false}
 },[user?.id])
 const run=async(fn:()=>Promise<string>)=>{
  setBusy(true);setMessage('')
  try{setMessage(await fn())}catch(error){setMessage(errorText(error))}finally{setBusy(false)}
 }
 function submit(e:FormEvent){e.preventDefault();void run(async()=>{
   const client=db!
   const redirectTo=window.location.origin+window.location.pathname
   if(recovering){
    const {error}=await client.auth.updateUser({password});if(error)throw error
    finishRecovery();setPassword('');return 'Password updated.'
   }
   if(mode==='Reset password'){
    const {error}=await client.auth.resetPasswordForEmail(email,{redirectTo});if(error)throw error
    return 'Check your inbox for the reset link. Open it in this browser.'
   }
   const result=mode==='Register'?await client.auth.signUp({email,password,options:{emailRedirectTo:redirectTo}}):await client.auth.signInWithPassword({email,password})
   if(result.error)throw result.error
   setPassword('')
   return mode==='Register' && !result.data.session?'Check your email to confirm registration.':'Signed in.'
 })}
 const isAdmin=route==='admin'
 return <div className="backend-page"><header><span className="eyebrow">Identity services</span><h1>{isAdmin?'Owner control':'Account center'}</h1></header>
 {!db?<Guest admin={isAdmin}/>:!ready?<p role="status">Checking your session…</p>:isAdmin?<Admin/>:
 <>{(!user || recovering)?<section className="panel"><span className="eyebrow">Secure access</span><h2>{recovering?'Choose a new password':mode}</h2>
 <form onSubmit={submit}>
 {!recovering&&<label>Email<input type="email" required autoComplete="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/></label>}
 {(recovering || mode!=='Reset password')&&<label>Password<input required type="password" minLength={recovering || mode==='Register'?10:1} maxLength={128} autoComplete={recovering || mode==='Register'?'new-password':'current-password'} value={password} onChange={e=>setPassword(e.target.value)}/></label>}
 <button className="btn primary" disabled={busy}>{recovering?'Update password':mode==='Reset password'?'Send reset link':mode}</button></form>
 {!recovering&&<div className="toolbar">{(['Sign in','Register','Reset password'] as Mode[]).filter(m=>m!==mode).map(m=><button className="btn" key={m} onClick={()=>{setMode(m);setMessage('');setPassword('')}}>{m}</button>)}</div>}</section>:
 <section className="panel"><span className="eyebrow">Learner profile</span><h2>{user.email}</h2>
 <form onSubmit={e=>{e.preventDefault();void run(async()=>{const {error}=await db!.from('profiles').update({display_name:name.trim()}).eq('id',user.id);if(error)throw error;return 'Display name saved.'})}}>
 <label>Display name<input required maxLength={80} value={name} onChange={e=>setName(e.target.value)}/></label><button className="btn" disabled={busy || !name.trim()}>Save profile</button></form>
 <p>{status}</p><p>Completed activities sync across signed-in devices. Reports, preferences and planner entries stay in this browser.</p><div className="toolbar">
 <button className="btn" onClick={()=>window.dispatchEvent(new Event('nexus-sync-retry'))}>Sync now</button>
 <button className="btn" disabled={busy} onClick={()=>void run(async()=>{const {error}=await db!.auth.signOut({scope:'local'});if(error)throw error;return 'Signed out.'})}>Sign out</button>
 <button className="btn" onClick={()=>setDeleting(true)}>Delete account</button></div>
 {deleting&&<form onSubmit={e=>{e.preventDefault();if(confirm!=='DELETE')return;void run(async()=>{
  const {error}=await db!.rpc('delete_my_account');if(error)throw error;
  localStorage.removeItem('cybernexus.v1:'+user.id);await db!.auth.signOut({scope:'local'});return 'Account deleted.'
 })}}><label>Delete your account and cloud learning records permanently. Type DELETE to confirm.<input value={confirm} onChange={e=>setConfirm(e.target.value)}/></label><div className="toolbar"><button className="btn" disabled={busy||confirm!=='DELETE'}>Permanently delete</button><button type="button" className="btn" onClick={()=>setDeleting(false)}>Cancel</button></div></form>}</section>}
 <p role="status">{message}</p><Library/></>}
 </div>
}
