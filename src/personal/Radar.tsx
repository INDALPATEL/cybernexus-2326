import { useState } from 'react';
import { levels, lessons } from '../learning/curriculum';

function point(axis:number, fraction:number) {
  const angle = Math.PI * (axis / 4 - .5);
  return [80 + 60 * fraction * Math.cos(angle), 80 + 60 * fraction * Math.sin(angle)].join(',');
}
export default function Radar({completed}:{completed:Record<string,number>}) {
  const [axis,setAxis] = useState(0);
  const data = levels.map((title,i)=>{
    const domain = lessons.filter(l=>l.level===i);
    const count = domain.filter(l=>Object.hasOwn(completed,'lesson:'+l.id)).length;
    return {title,count,total:domain.length,fraction:count/domain.length};
  });
  const active = data[axis];
  return <div className="pradar"><svg viewBox="0 0 160 160" aria-hidden="true">
    {[.33,.67,1].map(f=><polygon key={f} fill="none" stroke="#34505d" points={data.map((_,i)=>point(i,f)).join(' ')}/>)}
    {data.map((_,i)=><path key={i} stroke={i===axis?'#64edf0':'#273f4e'} d={'M 80,80 L '+point(i,1)}/>)}
    <polygon fill="#41d6e4" fillOpacity=".3" stroke="#41d6e4" strokeWidth="2" points={data.map((d,i)=>point(i,d.fraction)).join(' ')}/>
    {data.map((_,i)=>{const [x,y]=point(i,1.2).split(',');return <text key={i} x={x} y={y} fill="#acc8d5" fontSize="8" textAnchor="middle" dominantBaseline="middle">{(i+1).toString().padStart(2,'0')}</text>})}
    <circle cx="80" cy="80" r="2" fill="#46deea"/>
  </svg><div><label>Academy level<select value={axis} onChange={e=>setAxis(Number(e.target.value))}>{data.map((d,i)=><option value={i} key={d.title}>{i+1} · {d.title}</option>)}</select></label><p aria-live="polite">{active.count} of {active.total} lessons completed in this level.</p></div></div>;
}
