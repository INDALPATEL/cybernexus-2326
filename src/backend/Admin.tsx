import { useEffect, useState, type FormEvent } from 'react'
import { go } from '../store'
import { db, errorText, useAccount } from './client'

const kinds=['Announcement','Resource','Lesson','Quiz','Mission','Laboratory','Portfolio'] as const
type Entry={id:string,title:string,body:string,kind:string,published:boolean}
type Audit={id:number,action:string,entry_id:string,created_at:string}
const empty=():Entry=>({id:'',title:'',body:'',kind:'Announcement',published:false})
export default function Admin(){
 const {user}=useAccount()
 const [allowed,setAllowed]=useState(''),[loading,setLoading]=useState(true),[entries,setEntries]=useState<Entry[]>([]),[audit,setAudit]=useState<Audit[]>([])
 const [draft,setDraft]=useState<Entry>(empty),[deleting,setDeleting]=useState(''),[revision,setRevision]=useState(0),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
 useEffect(()=>{
  let active=true
  setLoading(true);setAllowed('');setEntries([]);setAudit([]);setDeleting('');setDraft(empty())
  async function load(){
   if(!user || !db)return
   const role=await db.from('user_roles').select('role').eq('user_id',user.id).single()
   if(role.error)throw role.error
   if(role.data.role!=='admin' || !active)return
   setAllowed(user.id)
   const [content,logs]=await Promise.all([
    db.from('content_entries').select('id,title,body,kind,published').order('updated_at',{ascending:false}).limit(100),
    db.from('audit_logs').select('id,action,entry_id,created_at').order('created_at',{ascending:false}).limit(12)
   ])
   if(content.error || logs.error)throw content.error || logs.error
   if(active){setEntries(content.data||[]);setAudit(logs.data||[])}
  }
  load().catch(e=>{if(active)setMessage(errorText(e))}).finally(()=>{if(active)setLoading(false)})
  return ()=>{active=false}
 },[user?.id,revision])
 const saveDraft=async(e:FormEvent)=>{
  e.preventDefault();if(!db||!draft.title.trim()||!draft.body.trim())return
  setBusy(true)
  try{
   const values={kind:draft.kind,title:draft.title.trim(),body:draft.body.trim(),published:draft.published}
   const response=draft.id?await db.from('content_entries').update(values).eq('id',draft.id).select('id').single():await db.from('content_entries').insert(values).select('id').single()
   if(response.error)throw response.error
   setMessage(draft.published?'Published to the account resource library.':'Draft saved.');setRevision(n=>n+1)
  }catch(e){setMessage(errorText(e))}finally{setBusy(false)}
 }
 const remove=async()=>{
  if(!db || !deleting)return
  setBusy(true)
  try{const {error}=await db.from('content_entries').delete().eq('id',deleting).select('id').single();if(error)throw error
   setMessage('Publication removed.');setRevision(n=>n+1)
  }catch(e){setMessage(errorText(e))}finally{setBusy(false)}
 }
 if(!user)return <section className="panel"><h2>Owner sign-in required</h2><button className="btn primary" onClick={()=>go('account')}>Open account</button></section>
 if(loading)return <p role="status">Checking owner permissions…</p>
 if(allowed!==user.id)return <section className="panel"><h2>Restricted access</h2><p>This account needs an administrator role assigned in the database.</p><p role="status">{message}</p></section>
 return <><section className="panel"><span className="eyebrow">Publisher</span><h2>{draft.id?'Edit publication':'Create publication'}</h2>
 <form onSubmit={saveDraft}><label>Content type<select value={draft.kind} onChange={e=>setDraft({...draft,kind:e.target.value})}>{kinds.map(k=><option key={k}>{k}</option>)}</select></label>
 <label>Title<input required maxLength={140} value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})}/></label>
 <label>Body<textarea required maxLength={12000} rows={6} value={draft.body} onChange={e=>setDraft({...draft,body:e.target.value})}/></label>
 <label><input type="checkbox" checked={draft.published} onChange={e=>setDraft({...draft,published:e.target.checked})}/> Publish to learner library</label>
 <div className="toolbar"><button className="btn primary" disabled={busy}>{draft.published?'Save and publish':'Save draft'}</button>{draft.id&&<button type="button" className="btn" onClick={()=>setDraft(empty())}>New entry</button>}</div></form></section>
 <p role="status">{message}</p>
 <section className="panel"><h2>Recent publications</h2>{entries.length===0&&<p>No publications yet.</p>}
 {entries.map(entry=><div className="publication" key={entry.id}><div><b>{entry.title}</b><p>{entry.kind} · {entry.published?'Published':'Draft'}</p></div><div className="toolbar">
 <button className="btn" onClick={()=>{setDraft({...entry});setDeleting('')}}>Edit</button><button className="btn" onClick={()=>setDeleting(entry.id)}>Delete</button></div>
 {deleting===entry.id&&<p>Delete this publication permanently? <button className="btn" disabled={busy} onClick={remove}>Confirm deletion</button> <button className="btn" onClick={()=>setDeleting('')}>Cancel</button></p>}</div>)}</section>
 <section className="panel"><h2>Audit trail</h2>{audit.length?<ul>{audit.map(row=><li key={row.id}>{row.action.toLowerCase()} · {new Date(row.created_at).toLocaleString()} · {row.entry_id}</li>)}</ul>:<p>No changes recorded.</p>}</section></>
}
