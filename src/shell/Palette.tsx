import {useEffect,useRef,useState} from 'react'
import {Search,X,CornerDownLeft,Compass} from 'lucide-react'
import {go,save} from '../store'
import {links} from './navigation'
import {lessons} from '../learning/curriculum'
const entries=[...links.map(([id,label,icon])=>({id,label,icon,type:'Workspace',action:()=>go(id)})),...lessons.map(l=>({id:l.id,label:l.title,icon:Compass,type:'Academy lesson',action:()=>{save('activeLesson',l.id);go('academy')}}))]
export default function Palette({close}:{close:()=>void}){
 const [query,setQuery]=useState(''),[index,setIndex]=useState(0)
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const d=dialog.current;d?.showModal();return ()=>d?.close()},[])
 const results=entries.filter(e=>(e.label+' '+e.type).toLowerCase().includes(query.toLowerCase())).slice(0,12)
 function choose(i:number){const item=results[i];if(item){item.action();close()}}
 return <dialog className="palette" ref={dialog} onCancel={close} onClick={e=>{if(e.target===dialog.current)close()}} aria-label="Search workspace"><div className="palette-head"><Search size={18}/><input autoFocus aria-label="Search pages and lessons" placeholder="Search pages and lessons…" value={query} onChange={e=>{setQuery(e.target.value);setIndex(0)}} onKeyDown={e=>{if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();setIndex(i=>Math.max(0,Math.min(results.length-1,i+(e.key==='ArrowDown'?1:-1))))}if(e.key==='Enter')choose(index)}}/><button aria-label="Close search" onClick={close}><X size={17}/></button></div><div className="palette-list">{results.map((e,i)=><button key={e.id} onClick={()=>choose(i)} className={i===index?'selected':''}><e.icon size={16}/><b>{e.label}</b><small>{e.type}</small></button>)}{!results.length&&<p>No matching pages or lessons.</p>}</div><footer><CornerDownLeft size={13}/> Enter to open <span>Esc to close</span></footer></dialog>
}
