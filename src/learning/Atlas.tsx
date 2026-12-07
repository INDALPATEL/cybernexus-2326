import { useRef, useState } from 'react'
import { ArrowRight, Bookmark, Check, LockKeyhole, Minus, Plus, Search } from 'lucide-react'
import { useStore, save, go } from '../store'
import { lessons, levels, type Lesson } from './curriculum'
import { roles } from './careers'

export function openLesson(lesson:Lesson) { save('activeLesson',lesson.id);go('academy') }
export function bookmark(id:string, old:string[]) { save('conceptBookmarks',old.includes(id)?old.filter(x=>x!==id):[...old,id]) }

export default function Atlas({knowledge}:{knowledge:boolean}) {
 const {completed,data}=useStore()
 const [role,setRole]=useState(0),[query,setQuery]=useState(''),[selected,setSelected]=useState(0),[scale,zoom]=useState(1),[savedOnly,setSavedOnly]=useState(false)
 const viewport=useRef<HTMLDivElement>(null),drag=useRef<{x:number,y:number,left:number,top:number}|null>(null)
 const track=roles[role].path
 const bookmarks:string[]=Array.isArray(data.conceptBookmarks)?data.conceptBookmarks:[]
 const visible=lessons.filter((l,i)=> (knowledge||track.includes(i)) && (!savedOnly||bookmarks.includes(l.id)) && (l.title+' '+l.terms).toLowerCase().includes(query.toLowerCase()))
 const lesson=visible.find(l=>lessons.indexOf(l)===selected)||visible[0]
 const prior=(l:Lesson)=>{const position=track.indexOf(lessons.indexOf(l));return position>0?lessons[track[position-1]]:undefined}
 const locked=(l:Lesson)=>{const prev=prior(l);return !knowledge&&!!prev&&!completed['lesson:'+prev.id]&&!completed['lesson:'+l.id]}
 const recommend=track.map(i=>lessons[i]).find(l=>!completed['lesson:'+l.id])
 return <section className="lx"><div className="lx-heading"><span className="eyebrow">{knowledge?'REFERENCE LIBRARY':'TRAINING PATHS'}</span><h1>{knowledge?'Knowledge graph':'Neural skill tree'}</h1><p>{knowledge?'Explore connected concepts and save references for revision.':'Advance through a role-specific sequence of cybersecurity skills.'}</p></div>
 <div className="panel lx-toolbar">{knowledge?<><label className="lx-search"><Search size={16}/><input placeholder="Search concepts or terms" aria-label="Search concepts" value={query} onChange={e=>setQuery(e.target.value)}/></label><button className="btn" aria-pressed={savedOnly} onClick={()=>setSavedOnly(!savedOnly)}><Bookmark size={15}/>{savedOnly?'Saved concepts':'All concepts'}</button></>:<label>Career path <select value={role} onChange={e=>setRole(+e.target.value)}>{roles.map((r,i)=><option key={r.name} value={i}>{r.name}</option>)}</select></label>}
 <div className="lx-zoom"><button className="btn" aria-label="Zoom out" disabled={scale<=.75} onClick={()=>zoom(n=>Math.max(.75,n-.25))}><Minus size={15}/></button><output>{Math.round(scale*100)}%</output><button className="btn" aria-label="Zoom in" disabled={scale>=1.5} onClick={()=>zoom(n=>Math.min(1.5,n+.25))}><Plus size={15}/></button></div></div>
 {!knowledge&&recommend&&<p className="lx-recommend">Recommended next skill <strong>{recommend.title}</strong></p>}
 {lesson?<><div className="panel lx-map" ref={viewport} tabIndex={0} aria-label="Scrollable skill graph" onPointerDown={e=>{if(!(e.target as HTMLElement).closest('button')&&viewport.current){drag.current={x:e.clientX,y:e.clientY,left:viewport.current.scrollLeft,top:viewport.current.scrollTop};e.currentTarget.setPointerCapture(e.pointerId)}}} onPointerMove={e=>{if(drag.current&&viewport.current){viewport.current.scrollLeft=drag.current.left-(e.clientX-drag.current.x);viewport.current.scrollTop=drag.current.top-(e.clientY-drag.current.y)}}} onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}}>
 <div className="lx-map-world" style={{fontSize:scale+'rem'}}>{(knowledge?levels.map((_,i)=>visible.filter(l=>l.level===i)):track.map(i=>[lessons[i]])).filter(c=>c.length>0).map((column,i)=><div key={column[0].id} className="lx-column"><small>{knowledge?levels[column[0].level]:'SKILL '+String(i+1).padStart(2,'0')}</small>{column.map(l=><button key={l.id} className={'lx-node '+(l===lesson?'selected':'')} aria-pressed={l===lesson} onClick={()=>setSelected(lessons.indexOf(l))}>{completed['lesson:'+l.id]?<Check size={16}/>:locked(l)?<LockKeyhole size={16}/>:<span className="lx-dot"/>}{l.title}</button>)}</div>)}</div></div>
 <article className="panel lx-detail"><span className="eyebrow">{levels[lesson.level]} · LEVEL {lesson.level+1}</span><h2>{lesson.title}</h2><p>{lesson.text}</p><p className="lx-muted">{lesson.terms}</p>{!knowledge&&prior(lesson)&&<p>Path prerequisite · {prior(lesson)?.title}</p>}
 {knowledge&&<div className="lx-inline"><span>Related concepts</span>{lessons.filter(l=>l.level===lesson.level&&l!==lesson).map(l=><button className="lx-link" key={l.id} onClick={()=>{setQuery('');setSavedOnly(false);setSelected(lessons.indexOf(l))}}>{l.title}</button>)}</div>}
 <div className="lx-actions"><button className="btn primary" disabled={locked(lesson)} onClick={()=>openLesson(lesson)}>{locked(lesson)?'Complete prerequisite':'Open lesson'}<ArrowRight size={15}/></button><button className="btn" onClick={()=>bookmark(lesson.id,bookmarks)}>{bookmarks.includes(lesson.id)?'Remove bookmark':'Bookmark concept'}</button><button className="btn" onClick={()=>go('labs')}>Explore labs</button></div></article></>:<p className="panel lx-detail">No concepts match your filters.</p>}</section>
}
