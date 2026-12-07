import { useEffect, useRef, useState } from 'react'
import './core.css'

export default function Core({mode}:{mode:string}) {
  const surface=useRef<HTMLDivElement>(null)
  const [live,setLive]=useState(false)
  useEffect(()=>{
    let dispose:(()=>void)|undefined
    let closed=false
    setLive(false)
    const host=surface.current
    if(!host||mode.toUpperCase()==='LITE')return
    const lost=(event:Event)=>{event.preventDefault();setLive(false)}
    host.addEventListener('webglcontextlost',lost,true)
    void import('./renderCore').then(({mountCore})=>{
      if(closed)return
      dispose=mountCore(host,mode.toUpperCase()==='ULTRA',()=>{if(!closed)setLive(true)})
    }).catch(()=>{if(!closed)setLive(false)})
    return ()=>{
      closed=true;dispose?.()
      host.removeEventListener('webglcontextlost',lost,true)
    }
  },[mode])
  return <div className="nexus-core" data-mode={mode} onPointerMove={e=>{
      if(live||mode==='LITE'||e.pointerType==='touch')return
      const r=e.currentTarget.getBoundingClientRect()
      e.currentTarget.style.setProperty('--core-tilt',((e.clientX-r.left)/r.width*20-10)+'deg')
    }} onPointerLeave={e=>e.currentTarget.style.removeProperty('--core-tilt')} role="group" aria-label="Interactive Cyber Intelligence Core">
    <div className="nexus-core-aura" aria-hidden="true" />
    <img aria-hidden="true" className={'nexus-core-illustration'+(live?' is-live':'')} alt="" src="/art/core.svg" />
    <div className="nexus-core-render" ref={surface} />
    <div className="nexus-core-hud" aria-hidden="true">
      <div className="nexus-core-scale">{Array.from({length:15},(_,i)=><i key={i}/>)}</div>
      <div className="nexus-core-reticle" />
    </div>
    <a className="nexus-core-point core-point-a" href="#/network" title="Open network simulator" aria-label="Open network simulator"><i/><span>NET.01</span></a>
    <a className="nexus-core-point core-point-b" href="#/skills" title="Open skill tree" aria-label="Open skill tree"><i/><span>SYS.02</span></a>
  </div>
}
