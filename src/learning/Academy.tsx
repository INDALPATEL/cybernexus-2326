import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, GraduationCap, Pause, Play, RotateCcw } from 'lucide-react'
import { useStore, award, save } from '../store'
import { lessons, levels, translations, curriculumVersion, type Lesson } from './curriculum'

const dnsSteps=[['Client','The browser asks its operating system to resolve a hostname.'],['Resolver','A recursive resolver checks for an unexpired answer.'],['Authority','On a cache miss, the resolver follows referrals to the authoritative server.'],['Answer','The resolver returns the record and caches it according to its TTL.']]
const osSteps=[['Application','The indexer requests a file using a system call.'],['Kernel','The operating system checks the effective identity and file permissions.'],['Resource','Read access succeeds only when permitted by the enforced policy.']]
const accessSteps=[['Identity','A session identifies the requesting user.'],['Policy','The server checks the action against the resource and its owner.'],['Decision','The request proceeds only when the policy grants access.']]
function LessonFlow({lesson}:{lesson:Lesson}){
 const steps=lesson.id==='l04'?dnsSteps:lesson.id==='l02'?osSteps:['l11','l13','l22'].includes(lesson.id)?accessSteps:[['Scenario',lesson.scenario],['Objective',lesson.objective],['Control',lesson.why]]
 const [step,setStep]=useState(0),[playing,setPlaying]=useState(false),[speed,setSpeed]=useState(1)
 useEffect(()=>{if(!playing)return;const timer=setTimeout(()=>{if(step+1===steps.length)setPlaying(false);else setStep(step+1)},2400/speed);return()=>clearTimeout(timer)},[playing,step,speed,steps.length])
 return <div className="lx-flow"><div className="lx-label">Guided walkthrough</div><div className="lx-steps">{steps.map(([name],i)=><button key={name} aria-pressed={i===step} onClick={()=>{setStep(i);setPlaying(false)}}>{name}</button>)}</div><p aria-live="polite">{steps[step][1]}</p><div className="lx-actions"><button className="btn" onClick={()=>{if(!playing&&step===steps.length-1)setStep(0);setPlaying(!playing)}}>{playing?<Pause size={14}/>:<Play size={14}/>} {playing?'Pause':'Play'}</button><button className="btn" disabled={step===steps.length-1} onClick={()=>{setPlaying(false);setStep(step+1)}}>Step</button><button className="btn" aria-label="Reset walkthrough" onClick={()=>{setPlaying(false);setStep(0)}}><RotateCcw size={14}/></button><select aria-label="Playback speed" value={speed} onChange={e=>setSpeed(+e.target.value)}><option value={1}>1×</option><option value={2}>2×</option><option value={.5}>0.5×</option></select></div></div>
}
function LessonView({lesson}:{lesson:Lesson}){
 const {completed,data}=useStore()
 const [choice,setChoice]=useState<number|null>(null),[feedback,setFeedback]=useState(''),[hindi,setHindi]=useState(false)
 const done=!!completed['lesson:'+lesson.id],idx=lessons.indexOf(lesson)
 function submit(){if(choice===null)return;const correct=choice===lesson.answer
 save('lessonAttempts',{...data.lessonAttempts,[lesson.id]:{count:(data.lessonAttempts?.[lesson.id]?.count||0)+1,correct}})
 if(correct)award('lesson:'+lesson.id,50);setFeedback(correct?'Correct. '+lesson.why:'Review the scenario and try again. '+lesson.objective)}
 return <article className="panel lx-detail lx-reader"><button className="lx-link" onClick={()=>save('activeLesson','')}><ArrowLeft size={15}/>All lessons</button>
 <div className="lx-inline lx-spaced"><span className="eyebrow">{levels[lesson.level]} · LESSON {idx+1}</span>{done&&<span className="lx-complete"><Check size={14}/>Completed</span>}</div>
 <h2>{lesson.title}</h2><p className="lx-lead">{lesson.objective}</p><p className="lx-muted">Suggested preparation · {idx?lessons[idx-1].title:'No prerequisites'}</p><h3>Briefing</h3><p>{lesson.text}</p>
 {translations[lesson.id]&&<><button className="lx-link" onClick={()=>setHindi(!hindi)} aria-expanded={hindi}>{hindi?'Hide Hindi explanation':'हिन्दी में समझें'}</button>{hindi&&<p lang="hi">{translations[lesson.id]}</p>}</>}
 <LessonFlow key={lesson.id} lesson={lesson}/><h3>Field exercise</h3><p>{lesson.scenario}</p><fieldset className="lx-quiz"><legend>{lesson.question}</legend>{lesson.options.map((o,i)=><label key={o}><input type="radio" name={lesson.id} checked={choice===i} onChange={()=>{setChoice(i);setFeedback('')}}/> {o}</label>)}</fieldset><div className="lx-actions"><button className="btn primary" onClick={submit} disabled={choice===null}>Check answer <ArrowRight size={15}/></button>{done&&idx<lessons.length-1&&<button className="btn" onClick={()=>save('activeLesson',lessons[idx+1].id)}>Next lesson</button>}</div><p role="status" className="lx-feedback">{feedback}</p><h3>Field notes</h3><p>{lesson.why}</p><p className="lx-muted">{lesson.terms}</p><a className="lx-link" href={lesson.source[1]} target="_blank" rel="noreferrer">{lesson.source[0]} ↗</a></article>
}
function Review(){
 const {completed,data}=useStore();const [revealed,setReveal]=useState(false)
 const studied=lessons.filter(l=>completed['lesson:'+l.id]),schedule=data.reviewSchedule||{},due=studied.filter(l=>!schedule[l.id]||schedule[l.id].due<=Date.now())
 const card=due[0]
 function rate(easy:boolean){if(!card)return;const days=easy?Math.min(32,(schedule[card.id]?.days||1)*2):1;save('reviewSchedule',{...schedule,[card.id]:{days,due:Date.now()+days*86400000}});setReveal(false)}
 return <div className="panel lx-detail"><span className="eyebrow">SPACED REVISION</span><h2>{card?card.title:'Review queue clear'}</h2>{card?<><p>{due.length} due · {card.question}</p>{revealed?<><p>{card.options[card.answer]}. {card.why}</p><div className="lx-actions"><button className="btn" onClick={()=>rate(false)}>Review tomorrow</button><button className="btn primary" onClick={()=>rate(true)}>Recalled confidently</button></div></>:<button className="btn" onClick={()=>setReveal(true)}>Reveal answer</button>}</>:<p>{studied.length?'Your reviewed concepts will return when due.':'Complete a lesson to add its knowledge check to your review queue.'}</p>}</div>
}
export default function Academy(){
 const {data,completed}=useStore();const [level,setLevel]=useState(0),[review,setReview]=useState(false)
 const active=lessons.find(l=>l.id===data.activeLesson),count=lessons.filter(l=>completed['lesson:'+l.id]).length
 return <section className="lx"><div className="lx-heading"><span className="eyebrow">LEARNING DIVISION</span><h1>Cyber Academy</h1><p>Build your defense skills across eight training levels.</p></div>
 <div className="lx-toolbar panel"><div className="lx-inline"><GraduationCap size={20}/><strong>{count} / {lessons.length} lessons completed</strong></div><div className="lx-actions"><button className="btn" aria-pressed={!review} onClick={()=>setReview(false)}>Curriculum</button><button className="btn" aria-pressed={review} onClick={()=>setReview(true)}>Revision deck</button></div></div>
 {review?<Review/>:active?<LessonView key={active.id} lesson={active}/>:<div className="lx-browser"><aside className="panel lx-levels" aria-label="Curriculum levels">{levels.map((title,i)=><button className={level===i?'active':''} key={title} onClick={()=>setLevel(i)}><span>{String(i+1).padStart(2,'0')}</span>{title}<ChevronRight size={15}/></button>)}</aside><div className="panel lx-detail"><span className="eyebrow">LEVEL {String(level+1).padStart(2,'0')} · 3 LESSONS</span><h2>{levels[level]}</h2>{lessons.filter(l=>l.level===level).map(l=><button className="lx-course" key={l.id} onClick={()=>save('activeLesson',l.id)}><i>{completed['lesson:'+l.id]?<Check/>:<BookOpen/>}</i><span><strong>{l.title}</strong><small>{l.objective}</small></span><ChevronRight size={17}/></button>)}<small className="lx-version">Curriculum v{curriculumVersion}</small></div></div>}</section>
}
