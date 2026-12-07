import {useState} from 'react'
import { ArrowRight, Save } from 'lucide-react'
import {useStore,save,go} from '../store'
import {roles,certificates} from './careers'
import {lessons} from './curriculum'
import {openLesson} from './Atlas'
export default function Career(){
 const {data,completed}=useStore()
 const [role,setRole]=useState(0),[compare,setCompare]=useState(''),[saved,setSaved]=useState(false)
 const choice=roles[role],other=compare===''?undefined:roles[+compare]
 const [answer,setAnswer]=useState<string>(String(data.interviews?.[0]||''))
 const [show,setShow]=useState(false)
 function select(value:number){setRole(value);if(+compare===value)setCompare('');setAnswer(String(data.interviews?.[value]||''));setShow(false);setSaved(false)}
 return <section className="lx"><div className="lx-heading"><span className="eyebrow">PROFESSIONAL DEVELOPMENT</span><h1>Career hub</h1><p>Explore role requirements and turn your training into evidence for an application.</p></div>
 <div className="panel lx-toolbar"><label>Explore a role <select value={role} onChange={e=>select(+e.target.value)}>{roles.map((r,i)=><option value={i} key={r.name}>{r.name}</option>)}</select></label><label>Compare with <select value={compare} onChange={e=>setCompare(e.target.value)}><option value="">Choose a role</option>{roles.map((r,i)=>role!==i&&<option value={i} key={r.name}>{r.name}</option>)}</select></label></div>
 <div className="lx-careers">{[choice,other].filter((r):r is typeof choice=>!!r).map(r=><article className="panel lx-detail" key={r.name}><span className="eyebrow">CAREER ROADMAP</span><h2>{r.name}</h2><p>{r.focus}</p><h3>Core skills</h3>{r.path.map(i=><button className="lx-skillrow" key={i} onClick={()=>openLesson(lessons[i])}><span>{completed['lesson:'+lessons[i].id]?'✓':'◇'} {lessons[i].title}</span><ArrowRight size={14}/></button>)}<h3>Portfolio project brief</h3><p>{r.project}</p><button className="btn" onClick={()=>go('portfolio')}>Open portfolio</button></article>)}</div>
 <article className="panel lx-detail"><span className="eyebrow">INTERVIEW PRACTICE</span><h2>Scenario interview</h2><label className="lx-block">{choice.question}<textarea rows={4} maxLength={4000} value={answer} placeholder="Write your response" onChange={e=>{setAnswer(e.target.value);setSaved(false)}}/></label>
 <div className="lx-actions"><button className="btn primary" disabled={!answer.trim()} onClick={()=>{save('interviews',{...data.interviews,[role]:answer.trim()});setSaved(true)}}><Save size={15}/>Save response</button><button className="btn" aria-expanded={show} onClick={()=>setShow(!show)}>Review criteria</button></div>{saved&&<p role="status">Response saved in this workspace.</p>}{show&&<p>{choice.rubric}</p>}</article>
 <article className="panel lx-detail"><h2>Application preparation</h2><ul><li>Describe one completed project with its scope, your contribution, verification method and limitations.</li><li>Publish a sanitized README and evidence that you are authorized to share. Remove identifiers, credentials and private logs.</li><li>For an internship, match two duties from the posting to specific work samples and prepare one question about team review practices.</li><li>Write technical findings with a brief business impact, evidence, owner, remediation and retest outcome.</li></ul><h3>Certification references</h3><p>Verify current prerequisites, pricing and exam terms with each provider.</p><div className="lx-actions">{certificates.map(([name,url])=><a className="lx-link" href={url} key={name} target="_blank" rel="noreferrer">{name} ↗</a>)}</div></article></section>
}
