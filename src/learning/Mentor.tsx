import {useState} from 'react'
import {ArrowUpRight, MessageSquare} from 'lucide-react'
import {lessons, type Lesson} from './curriculum'
import {useStore} from '../store'
import {openLesson} from './Atlas'
const commands:Record<string,string>={help:'Lists commands available in the simulated terminal.',ls:'Lists directory entries. Read access controls directory listing.',pwd:'Displays the current working directory.',cd:'Changes the working directory within the virtual file system.',cat:'Displays the contents of a virtual text file.',chmod:'Changes file mode bits. Read, write and execute permissions are assigned separately for owner, group and others.',grep:'Selects lines that match a pattern.',mkdir:'Creates a directory.',touch:'Creates an empty file or updates its timestamps.',echo:'Prints its text argument.',clear:'Clears the terminal display.',whoami:'Shows the current simulated identity.',find:'Locates entries under a directory.',history:'Lists commands entered in this session.',tree:'Shows the directory hierarchy.',ip:'Shows the fictional network configuration.',ping:'Checks a fictional endpoint in the network simulation.'}
type Reply={text:string,lesson?:Lesson}
function retrieve(query:string,completed:Record<string,number>,attempts:Record<string,{correct:boolean}>):Reply{
 const q=query.toLowerCase(),words=q.match(/[a-z0-9]+/g)||[]
 const command=words.find(w=>Object.hasOwn(commands,w))
 if(command)return {text:command+' — '+commands[command],lesson:lessons[6]}
 const next=lessons.find(l=>attempts[l.id]&&!attempts[l.id].correct&&!completed['lesson:'+l.id])||lessons.find(l=>!completed['lesson:'+l.id])||lessons[0]
 if(/plan|recommend|next lesson/.test(q))return {text:'Start with '+next.title+'. Read the briefing, walk through the case, and answer the knowledge check. Review it again using the revision deck.',lesson:next}
 if(/interview/.test(q))return {text:'Mock interview: '+next.question+' Explain your decision aloud, name the evidence you would need, and describe one limitation. Use the career hub for a saved response and role-specific rubric.',lesson:next}
 if(/practice|quiz|question/.test(q))return {text:next.question+' Options: '+next.options.join(' / ')+'. Open the lesson to check your answer.',lesson:next}
 const ignored=new Set(['what','how','the','does','with','can','and','for','explain','about','that','this','are','give','mean','why','you','help','from','review'])
 const keywords=words.filter(w=>w.length>1&&!ignored.has(w));const scores=lessons.map(l=>({l,score:keywords.reduce((n,w)=>n+((l.title+' '+l.terms).toLowerCase().includes(w)?4:0)+(l.text.toLowerCase().includes(w)?1:0),0)})).sort((a,b)=>b.score-a.score)
 const match=scores[0]
 if(match.score)return {text:/hint|remediat|report/.test(q)?match.l.why:match.l.text,lesson:match.l}
 return {text:'I could not match that question to the local curriculum. Try a specific concept such as DNS, password storage, authorization or incident investigation.'}
}
export default function Mentor(){
 const {completed,data}=useStore(),[query,setQuery]=useState(''),[history,setHistory]=useState<{q:string,r:Reply}[]>([])
 function ask(value:string){if(!value.trim())return;setHistory(old=>[...old.slice(-19),{q:value.trim(),r:retrieve(value,completed,data.lessonAttempts||{})}]);setQuery('')}
 return <section className="lx"><div className="lx-heading"><span className="eyebrow">CURRICULUM ASSISTANT</span><h1>Nexus AI</h1><p>A local, rule-based study mentor. Questions stay in this tab.</p></div>
 <article className="panel lx-detail"><MessageSquare size={24}/><h2>Training console</h2><p>Ask about a lesson, a virtual terminal command or your next study session.</p><div className="lx-actions">{['Recommend my next lesson','Explain DNS','Give me a practice question','Explain chmod'].map(s=><button key={s} className="btn" onClick={()=>ask(s)}>{s}</button>)}</div>
 <div className="lx-log" role="log" aria-label="Mentor conversation">{history.map(({q,r},i)=><div className="lx-turn" key={i}><span className="lx-label">YOU</span><p>{q}</p><span className="lx-label">NEXUS</span><p>{r.text}</p>{r.lesson&&<button className="lx-link" onClick={()=>openLesson(r.lesson!)}>{r.lesson.title}<ArrowUpRight size={14}/></button>}</div>)}</div><form className="lx-inputbar" onSubmit={e=>{e.preventDefault();ask(query)}}><input aria-label="Question for Nexus" maxLength={500} placeholder="Ask a curriculum question…" value={query} onChange={e=>setQuery(e.target.value)}/><button className="btn primary" disabled={!query.trim()}>Ask Nexus</button></form></article></section>
}
