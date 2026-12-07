import { useState } from 'react';
import { save, useStore } from '../store';
import { blankProfile, safeLink, type Profile, type Project } from './model';
import { Lead, Portrait, Section } from './ui';
const fields: [keyof Profile,string][] = [['name','Display name'],['about','Professional introduction'],['skills','Technical skills'],['education','Academic background'],['journey','Learning journey'],['research','Security research and write-ups'],['certifications','Verified certifications'],['contact','Public contact details'],['github','GitHub profile URL']];
const blankProject: Project = { id:'', name:'', description:'', category:'Project', link:'' };
export default function Portfolio() {
  const { data } = useStore();
  const profile: Profile = { ...blankProfile, ...data.portfolioProfile };
  const projects: Project[] = data.portfolioProjects || [];
  const [editing,setEditing] = useState(false);
  const [draft,setDraft] = useState(profile);
  const [recruiter,setRecruiter] = useState(false);
  const [filter,setFilter] = useState('All');
  const [selection,setSelection] = useState('');
  const [project,setProject] = useState<Project>(blankProject);
  const [message,setMessage] = useState('');
  const selected = projects.find(p=>p.id===selection);
  const categories = ['Project','Lab write-up','Case study','Assessment report'];
  const profileForm = (e:React.FormEvent) => {
    e.preventDefault();
    if(!draft.name.trim() || (draft.github && !safeLink(draft.github))) { setMessage('Enter a display name and a valid HTTPS profile URL.'); return; }
    save('portfolioProfile',{...draft,name:draft.name.trim()}); setMessage('Profile saved on this device.');
  };
  const submitProject = (e:React.FormEvent) => {
    e.preventDefault();
    if(!project.name.trim() || !project.description.trim() || (project.link && !safeLink(project.link))) {setMessage('Enter a project name, description, and a valid HTTPS link if supplied.');return;}
    const next = {...project,id:project.id || crypto.randomUUID(),name:project.name.trim()};
    save('portfolioProjects',[...projects.filter(item=>item.id!==next.id),next]);setProject(blankProject);setMessage('Project saved on this device.');
  };
  return <><Lead kicker="PROFESSIONAL RECORD" title="Operator portfolio" intro="Present your projects, learning journey, and verified credentials."/>
    <div className="pactions"><button className="btn" aria-pressed={!recruiter} onClick={()=>setRecruiter(false)}>Cyber mode</button><button className="btn" aria-pressed={recruiter} onClick={()=>setRecruiter(true)}>Recruiter mode</button><button className="btn" onClick={()=>{setDraft(profile);setMessage('');setEditing(!editing)}}>{editing?'Close editor':'Edit local portfolio'}</button><button className="btn" onClick={()=>window.print()}>Print / Save PDF</button></div>
    {editing && <Section title="Local portfolio editor"><p>Edits are private to this browser. Save a PDF to share your portfolio.</p><form onSubmit={profileForm}><div className="pfields">{fields.map(([key,label])=><label key={key}>{label}{key==='name' || key==='github' || key==='contact'?<input maxLength={200} required={key==='name'} type={key==='github'?'url':'text'} value={draft[key]} onChange={e=>setDraft({...draft,[key]:e.target.value})}/>:<textarea maxLength={3500} rows={3} value={draft[key]} onChange={e=>setDraft({...draft,[key]:e.target.value})}/>}</label>)}</div><button className="btn primary">Save profile</button></form>
    <form onSubmit={submitProject}><h3>{project.id?'Edit project':'Add project'}</h3><div className="pfields"><label>Project name<input required maxLength={120} value={project.name} onChange={e=>setProject({...project,name:e.target.value})}/></label><label>Category<select value={project.category} onChange={e=>setProject({...project,category:e.target.value})}>{categories.map(s=><option key={s}>{s}</option>)}</select></label><label>Project details<textarea required maxLength={4000} rows={3} value={project.description} onChange={e=>setProject({...project,description:e.target.value})}/></label><label>Documentation or repository URL<input type="url" maxLength={500} value={project.link} onChange={e=>setProject({...project,link:e.target.value})}/></label></div><button className="btn primary">Save project</button></form>
    {projects.length>0 && <ul className="plist">{projects.map(p=><li key={p.id}><b>{p.name}</b><button className="btn" onClick={()=>setProject(p)}>Edit</button><button className="btn" onClick={()=>{if(window.confirm('Remove this project from your local portfolio?')){save('portfolioProjects',projects.filter(x=>x.id!==p.id));if(project.id===p.id)setProject(blankProject);}}}>Remove</button></li>)}</ul>}<p role="status">{message}</p></Section>}
    <article className={'pprint pfolio '+(recruiter?'plain':'')}><div className="pfoliohead">{!recruiter && <Portrait/>}<div><small>CYBERSECURITY PORTFOLIO</small><h2>{profile.name}</h2>{profile.about && <p>{profile.about}</p>}</div></div>
    {fields.filter(([key])=>!['name','about','github'].includes(key) && profile[key]).map(([key,title])=><section key={key}><h3>{title}</h3><p>{profile[key]}</p></section>)}
    {safeLink(profile.github) && <a href={safeLink(profile.github)} target="_blank" rel="noreferrer">GitHub profile ↗</a>}
    <section><h3>Projects and case studies</h3>{projects.length ? <><div className="pactions pscreen">{['All',...new Set(projects.map(p=>p.category))].map(s=><button className="btn" aria-pressed={s===filter} key={s} onClick={()=>{setFilter(s);setSelection('');}}>{s}</button>)}</div>
    <div className="pscreen">{selected?<div><button className="btn" onClick={()=>setSelection('')}>← Project index</button><h4>{selected.name}</h4><p>{selected.description}</p>{safeLink(selected.link) && <a href={safeLink(selected.link)} target="_blank" rel="noreferrer">Open documentation ↗</a>}</div>:<ul className="plist">{projects.filter(p=>filter==='All'||p.category===filter).map(p=><li key={p.id}><span>{p.name}<small>{p.category}</small></span><button className="btn" onClick={()=>setSelection(p.id)}>View details →</button></li>)}</ul>}</div><div className="ponprint">{projects.map(p=><section key={p.id}><h4>{p.name}</h4><p>{p.description}</p><small>{safeLink(p.link)}</small></section>)}</div></>:<p>No projects have been added to this portfolio.</p>}</section></article></>;
}
