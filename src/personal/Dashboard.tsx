import { useState } from 'react';
import { go, save, useStore } from '../store';
import { activityStreak, dayKey, daysEndingToday, learnerRank } from './model';
import { Lead, Portrait, Section } from './ui';
import { lessons } from '../learning/curriculum';
import { roles } from '../learning/careers';
import Radar from './Radar';

interface PlanItem { id: string; deadline: string; task: string; done: boolean }
const category = (id: string) => ({ lesson:'Lessons', lab:'Labs', mission:'Missions', case:'Investigations' }[id.split(':')[0]] || 'Other');
const label = (id: string) => (id.startsWith('lesson:') && lessons.find(l => l.id === id.slice(7))?.title) || id.split(':').slice(1).join(' ').replace(/[-_]/g, ' ') || id;

export default function Dashboard() {
  const { completed, data } = useStore();
  const [selectedDay, setSelectedDay] = useState(dayKey(new Date()));
  const [period, setPeriod] = useState('week');
  const [showTwin, setShowTwin] = useState(false);
  const [task, setTask] = useState('');
  const [deadline, setDeadline] = useState(dayKey(new Date()));
  const xp = Object.values(completed).reduce((a,b) => a + b, 0);
  const rank = learnerRank(xp);
  const dates: Record<string,string> = data.activityDates || {};
  const daily: Record<string,number> = {};
  Object.keys(completed).forEach(id => {
    const date = new Date(dates[id]);
    if (!Number.isNaN(date.getTime())) { const key = dayKey(date); daily[key] = (daily[key] || 0) + 1; }
  });
  const history = Object.keys(completed).sort((a,b) => (dates[b] || '').localeCompare(dates[a] || ''));
  const plans: PlanItem[] = data.studyPlans || [];
  const horizon = new Date(); horizon.setDate(horizon.getDate() + (period === 'week' ? 6 : period === 'month' ? 29 : 0));
  const activePlans = plans.filter(item => item.deadline <= dayKey(horizon)).sort((a,b) => a.deadline.localeCompare(b.deadline));
  const types = ['Lessons','Labs','Missions','Investigations'];
  const counts = types.map(type => history.filter(id => category(id) === type).length);
  const pct = rank.next ? Math.min(100, (xp - rank.floor) / (rank.next - rank.floor) * 100) : 100;
  const buttons = ['#39e1e8','#c697ff','#ffb459'];
  const chosenRole = roles.find(role => role.name === data.careerTarget) || roles[0];
  const path = chosenRole.path.map(index => lessons[index]);
  const pathDone = path.filter(l => Object.hasOwn(completed, 'lesson:' + l.id)).length;
  const suggested = path.find(l => !Object.hasOwn(completed, 'lesson:' + l.id));
  const bookmarks = lessons.filter(l => Array.isArray(data.conceptBookmarks) && data.conceptBookmarks.includes(l.id));
  const openLesson = (id:string) => { save('activeLesson',id);go('academy'); };
  const planSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!task.trim() || !deadline) return;
    save('studyPlans', [...plans, {id:crypto.randomUUID(),task:task.trim(),deadline,done:false}]);
    setTask(''); if (deadline > dayKey(horizon)) setPeriod('all');
  };
  return <><Lead kicker="PERSONAL TELEMETRY" title="Command center" intro="Your training record, study plan, and next objective on this device."/>
    <div className="pprofile panel"><Portrait level={rank.level} hue={data.avatarHue}/><div className="pidentity"><small className="eyebrow">LEARNER PROFILE</small><h2>{data.displayName || 'Operator'}</h2><p>{rank.name} <span> / </span> {data.specialization || 'General defense'}</p>
    <progress max={100} value={pct} aria-label="Progress toward next cyber rank"/><small>{xp} XP earned{rank.next && ' · Next rank at ' + rank.next + ' XP'}</small></div>
    <button className="btn" onClick={() => setShowTwin(!showTwin)} aria-expanded={showTwin}>Customize avatar</button></div>
    {showTwin && <Section title="Digital twin"><div className="pfields"><label>Call sign<input maxLength={48} value={data.displayName || ''} onChange={e=>save('displayName',e.target.value)}/></label><label>Specialization<select value={data.specialization || 'General defense'} onChange={e=>save('specialization',e.target.value)}>{['General defense','Incident response','Security engineering','Cloud security','Digital forensics'].map(s=><option key={s}>{s}</option>)}</select></label></div><div className="pactions" aria-label="Avatar color">{buttons.map((c,i)=><button key={c} className="btn" onClick={()=>save('avatarHue',c)} aria-pressed={(data.avatarHue || buttons[0]) === c}><i className="pdot" style={{background:c}}/>{['Ion blue','Violet','Amber'][i]}</button>)}</div></Section>}
    <div className="pmetrics">{[...types.map((type,i)=>[counts[i],type]),[activityStreak(daily),'Day streak']].map(([n,s])=><div key={s}><strong>{n}</strong><span>{s}</span></div>)}</div>
    <div className="pcolumns"><Section title="Training activity" code="ACTIVITY LOG"><p>Completed training in the last 28 days. Select a date to inspect it.</p><div className="pheat">{daysEndingToday(28).map(d=><button key={d} title={d+' · '+(daily[d]||0)+' completions'} aria-label={d+' · '+(daily[d]||0)+' completions'} aria-pressed={selectedDay===d} className={daily[d]?'engaged':''} onClick={()=>setSelectedDay(d)}>{Number(d.slice(-2))}</button>)}</div><p aria-live="polite">{selectedDay} · {daily[selectedDay] || 0} completed</p></Section>
    <Section title="Next objective" code="TRAINING PATH"><p>{history.length ? 'Continue your curriculum or put your knowledge to work in a defensive scenario.' : 'Start with the introductory academy lesson and complete its knowledge check to earn your first XP.'}</p><div className="pactions"><button className="btn primary" onClick={()=>go('academy')}>{history.length?'Resume academy':'Start training'} →</button><button className="btn" onClick={()=>go('labs')}>Open labs</button></div><h3>Today's objective</h3><p>{daily[dayKey(new Date())] ? 'Objective achieved · completed a training activity.' : 'Complete one lesson, lab, or mission.'}</p></Section></div>
    <div className="pcolumns"><Section title="Curriculum coverage" code="SKILL RADAR"><Radar completed={completed}/></Section>
    <Section title="Career preparation" code="ROLE PATH"><label>Target role<select value={chosenRole.name} onChange={e=>save('careerTarget',e.target.value)}>{roles.map(r=><option key={r.name}>{r.name}</option>)}</select></label><h3>{pathDone} of {path.length} pathway lessons completed</h3><progress value={pathDone} max={path.length} aria-label="Role path completion"/><p>{suggested ? 'Recommended next · ' + suggested.title : 'This role pathway is complete. Continue with a portfolio project.'}</p><button className="btn" onClick={()=>suggested?openLesson(suggested.id):go('career')}>{suggested?'Open recommended lesson':'Open career hub'} →</button></Section></div>
    <Section title="Study planner" code="SCHEDULE"><form onSubmit={planSubmit} className="pplanform"><label>Study objective<input maxLength={120} required value={task} onChange={e=>setTask(e.target.value)} placeholder="Review DNS resolution"/></label><label>Due date<input type="date" required value={deadline} onChange={e=>setDeadline(e.target.value)}/></label><button className="btn primary">Add objective</button></form><div className="pactions">{['today','week','month','all'].map(p=><button className="btn" key={p} aria-pressed={p===period} onClick={()=>setPeriod(p)}>{p}</button>)}</div><ul className="plist">{(period==='all'?plans:activePlans).map(item=><li key={item.id}><label className="pcheck"><input type="checkbox" checked={item.done} onChange={e=>save('studyPlans',plans.map(x=>x.id===item.id?{...x,done:e.target.checked}:x))}/>{item.task}</label><small>{item.deadline}</small><button className="btn" onClick={()=>{if(window.confirm('Remove this study objective?'))save('studyPlans',plans.filter(x=>x.id!==item.id));}}>Remove</button></li>)}</ul>{!(period==='all'?plans:activePlans).length && <p>No objectives scheduled for this view.</p>}</Section>
    <div className="pcolumns"><Section title="Completion history" code="ACHIEVEMENTS">{history.length?<ul className="plist">{history.slice(0,16).map(id=><li key={id}><span>{label(id)}</span><strong>+{completed[id]} XP</strong></li>)}</ul>:<p>Completed activities and their XP rewards appear here after your first successful knowledge check.</p>}</Section><Section title="Practice balance" code="SKILL DEVELOPMENT"><p>Completed activities by type</p>{types.map((type,i)=><div className="pbalance" key={type}><span>{type}</span><progress max={Math.max(1,...counts)} value={counts[i]} aria-label={type+' completions'}/><b>{counts[i]}</b></div>)}<button className="btn" onClick={()=>go('career')}>Explore career paths →</button></Section></div>
    <Section title="Saved resources" code="BOOKMARKS">{bookmarks.length?<ul className="plist">{bookmarks.map(l=><li key={l.id}><span>{l.title}</span><button className="btn" onClick={()=>openLesson(l.id)}>Open lesson</button></li>)}</ul>:<p>Bookmark a concept in the knowledge graph to keep its lesson here.</p>}<button className="btn" onClick={()=>go('knowledge')}>Explore knowledge graph →</button></Section>
  </>;
}
