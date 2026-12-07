import {lazy,Suspense,useState} from 'react'
import {ArrowRight,ArrowUpRight,BookOpen,Box,ChevronRight,Crosshair,FlaskConical,GraduationCap,Hexagon,Layers3,Orbit,ShieldCheck,SquareTerminal,Zap} from 'lucide-react'
import {go,recommendedMode,useStore} from '../store'
import {learnerRank} from '../personal/model'
const Core=lazy(()=>import('../scene/Core'))
const sectors=[
 {name:'Cyber Academy',tag:'LEARNING PATH',image:'network',color:'teal',icon:GraduationCap,route:'academy',detail:'Build your foundations across eight progressive cybersecurity levels.',meta:'8 LEVELS'},
 {name:'Virtual Lab',tag:'SIMULATION',image:'chip',color:'violet',icon:FlaskConical,route:'labs',detail:'Put theory into practice inside isolated, interactive environments.',meta:'HANDS-ON'},
 {name:'Mission Arena',tag:'CHALLENGES',image:'vault',color:'gold',icon:Crosshair,route:'missions',detail:'Solve defensive challenges, earn XP, and advance your cyber rank.',meta:'XP REWARDS'}
]
export default function Home(){
 const {completed,data}=useStore()
 const xp=Object.values(completed).reduce((a,b)=>a+b,0)
 const keys=Object.keys(completed)
 const mode=data.reducedMotion?'LITE':data.mode||recommendedMode
 const [filter,setFilter]=useState('All sectors')
 return <div className="home-view">
  <div className="deck-title"><div><div className="eyebrow overline"><span className="small-rule"/> OPERATIONS WORKSPACE</div><h1>Command Deck<span className="heading-dot">.</span></h1></div><span className="online"><i/>System online</span></div>
  <section className="hero">
   <div className="hero-grid"/><Suspense fallback={<div className="core-mount"/>}><div className="core-mount"><Core mode={mode}/></div></Suspense>
   <div className="hero-info"><div className="hero-kicker"><span/> CYBER INTELLIGENCE PLATFORM</div><h2>CYBERNEXUS <b>2326</b></h2><p className="hero-line">Learn. Simulate. Defend. Evolve.</p><p className="hero-desc">Enter the next generation of cyber intelligence<br className="wide-break"/> and digital defense.</p>
   <div className="hero-actions"><button className="primary btn" onClick={()=>go('academy')}><SquareTerminal size={16}/>Begin training<ArrowRight size={15}/></button><button className="btn" onClick={()=>go('labs')}>Explore labs<ArrowUpRight size={14}/></button></div></div>
   <div className="hero-readout"><i/>NEURAL CORE <span>//</span> ONLINE</div>
  </section>
  <div className="stat-strip">
   {([{icon:ShieldCheck,label:'Operator rank',value:learnerRank(xp).name,color:'teal'}, {icon:Zap,label:'Total experience',value:xp+' XP',color:'gold'},{icon:BookOpen,label:'Lessons complete',value:String(keys.filter(k=>k.startsWith('lesson:')).length).padStart(2,'0'),color:'purple'},{icon:Crosshair,label:'Missions cleared',value:String(keys.filter(k=>k.startsWith('mission:')).length).padStart(2,'0'),color:'blue'}]).map(({icon:Icon,label,value,color})=><button key={label} className={'stat '+color} onClick={()=>go('dashboard')}><span className="stat-icon"><Icon size={20}/></span><span><small>{label}</small><strong>{value}</strong></span></button>)}
  </div>
  <section className="sectors"><div className="section-bar"><div><div className="eyebrow overline"><span className="small-rule"/> TRAINING NETWORK</div><h2>Training sectors</h2></div><label className="filter"><Layers3 size={13}/><select aria-label="Filter training sectors" value={filter} onChange={e=>setFilter(e.target.value)}>{['All sectors',...sectors.map(s=>s.name)].map(x=><option key={x}>{x}</option>)}</select></label></div>
  <div className="sector-grid">{sectors.filter(s=>filter==='All sectors'||s.name===filter).map(s=><a className={'sector '+s.color} href={'#/'+s.route} key={s.name}><div className="sector-art" style={{backgroundImage:'url(/art/'+s.image+'.svg)'}}><span><i/>{s.tag}</span><s.icon className="art-icon" size={18}/></div><div className="sector-body"><h3>{s.name}<ArrowUpRight size={18}/></h3><p>{s.detail}</p><div className="sector-meta"><span className="meta-marks"/> {s.meta}</div></div></a>)}</div></section>
  <div className="section-bar"><div><div className="eyebrow overline"><span className="small-rule"/> OPERATIONS</div><h2>Explore the workspace</h2></div></div>
  <div className="quick-grid">{([{name:'Command Center',desc:'Review your progress and study plan',icon:Orbit,route:'dashboard'},{name:'Threat Intelligence',desc:'Browse official vulnerability advisories',icon:Hexagon,route:'intel'},{name:'Professional Portfolio',desc:'Explore Indal’s project workspace',icon:Box,route:'portfolio'}]).map(s=><a href={'#/'+s.route} key={s.route}><s.icon/><span><b>{s.name}</b><small>{s.desc}</small></span><ChevronRight size={15}/></a>)}</div>
 </div>
}
