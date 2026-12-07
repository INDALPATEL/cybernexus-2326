import { useEffect, useState } from 'react'
import { db } from './client'

export function Library(){
  const [entries,setEntries]=useState<{id:string,title:string,body:string,kind:string}[]>([])
  const [message,setMessage]=useState('Loading published resources…')
  useEffect(()=>{
    let active=true
    db?.from('content_entries').select('id,title,body,kind').eq('published',true).order('updated_at',{ascending:false}).limit(100).then(({data,error})=>{
      if(!active)return
      setEntries(data||[])
      setMessage(error?'The resource library is unavailable.':'No resources have been published yet.')
    })
    return ()=>{active=false}
  },[])
  return <section className="panel"><span className="eyebrow">Learning library</span><h2>Owner publications</h2>
    {entries.length?entries.map(e=><details key={e.id}><summary>{e.title} · {e.kind}</summary><p style={{whiteSpace:'pre-wrap'}}>{e.body}</p></details>):<p>{message}</p>}</section>
}
