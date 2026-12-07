import {lazy,Suspense,useEffect,useMemo,useRef,useState} from 'react'
import {CISA_CATALOG,CISA_FEED,NVD,RECENT,getCatalog,getCveDetails,readCatalog} from './feed'
import type {Catalog,CveDetails} from './feed'
import {links} from './links'
import Visuals from './Visuals'
import {useStore} from '../store'
import './intel.css'
const Globe=lazy(()=>import('./Globe'))
const DAY=86400000
let lastRefresh=0
function stamp(s:string){return new Date(s).toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'})+' UTC'}
function Metadata({id}:{id:string}){
  const [data,setData]=useState<CveDetails|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState('')
  async function load(){setBusy(true);setError('');try{setData(await getCveDetails(id))}catch(e){setError(e instanceof Error?e.message:'NVD metadata is unavailable.')}finally{setBusy(false)}}
  return <div className="intel-nvd"><a href={NVD+id} target="_blank" rel="noreferrer">Official NVD record ↗</a> {!data&&<button className="btn" disabled={busy} onClick={load}>{busy?'Checking NVD…':'Load CVSS and publication date'}</button>}{error&&<p role="status">{error}</p>}{data&&<><p>NVD publication · {data.published.slice(0,10)}<br/>{data.score===null?'CVSS not available':`CVSS ${data.version} · ${data.score} ${data.severity}`}</p>{data.remediation.map((url,i)=><a key={url} href={url} target="_blank" rel="noreferrer">Remediation reference {i+1} ↗ </a>)}</>}</div>
}

function CatalogView(){
  const [catalog,setCatalog]=useState<Catalog|null>(null),[source,setSource]=useState(''),[status,setStatus]=useState('Loading verified catalog…'),[busy,setBusy]=useState(false),[query,setQuery]=useState(''),[known,setKnown]=useState(false),[page,setPage]=useState(0),[open,setOpen]=useState('')
  const current=useRef(0)
  async function refresh(manual:boolean){
    if(Date.now()-lastRefresh<60000){if(manual)setStatus('Refresh is limited to once per minute.');return}
    lastRefresh=Date.now();const seq=++current.current;setBusy(true);setStatus('Checking the official CISA repository…')
    try{const updated=await getCatalog(CISA_FEED);if(seq!==current.current)return;setCatalog(updated);setSource('Official feed');setStatus('Catalog refreshed.')}
    catch{if(seq===current.current)setStatus('The official feed is unavailable. Showing the most recent local copy if available.')}
    finally{if(seq===current.current)setBusy(false)}
  }
  useEffect(()=>{
    let active=true
    async function init(){
      let cached=readCatalog()
      if(!cached)try{cached=await getCatalog('/intel/kev.json',true);if(active)setSource('Bundled snapshot')}catch{if(active)setStatus('Local snapshot unavailable.')}
      else if(active)setSource('Cached feed')
      if(!active)return
      setCatalog(cached);setStatus('')
      if(!cached || Date.now()-Date.parse(cached.retrievedAt)>RECENT)void refresh(false)
    }
    void init()
    return ()=>{active=false;current.current++}
  },[])
  const filtered=useMemo(()=>catalog?.vulnerabilities.filter(v=>(!known||v.knownRansomwareCampaignUse==='Known')&&[v.cveID,v.product,v.vendorProject,v.vulnerabilityName].join(' ').toLowerCase().includes(query.trim().toLowerCase()))||[],[catalog,query,known])
  const pages=Math.max(1,Math.ceil(filtered.length/8)),shownPage=Math.min(page,pages-1)
  const old=catalog && Date.now()-Date.parse(catalog.retrievedAt)>DAY
  return <section className="panel intel-panel"><div className="intel-title"><div><p className="eyebrow">Official vulnerability intelligence</p><h2>Known exploited vulnerabilities</h2></div><button className="btn" onClick={()=>void refresh(true)} disabled={busy}>{busy?'Refreshing…':'Refresh catalog'}</button></div><p className="intel-muted">CISA catalog entries identify vulnerabilities with evidence of exploitation. Dates in the list show when CISA added each entry.</p>
    {catalog&&<div className="intel-meta"><b>{old?'STALE COPY':source.toUpperCase()}</b><span>Catalog {catalog.catalogVersion}</span><span>Last retrieved {stamp(catalog.retrievedAt)}</span></div>}
    <p role="status">{status}</p><div className="intel-tools"><label className="intel-search">Find a vulnerability<input type="search" placeholder="Search CVE, vendor or product" value={query} onChange={e=>{setQuery(e.target.value);setPage(0)}} /></label><label className="intel-check"><input type="checkbox" checked={known} onChange={e=>{setKnown(e.target.checked);setPage(0)}}/>Known ransomware use</label></div>
    <div className="intel-records">{filtered.slice(shownPage*8,shownPage*8+8).map(v=><article key={v.cveID}><button className="intel-row" aria-expanded={open===v.cveID} onClick={()=>setOpen(open===v.cveID?'':v.cveID)}><span><b>{v.cveID}</b><strong>{v.vulnerabilityName}</strong></span><span><small>Added {v.dateAdded}</small><i>{open===v.cveID?'−':'+'}</i></span></button>{open===v.cveID&&<div className="intel-detail"><p>{v.shortDescription}</p><dl><dt>Affected product</dt><dd>{v.vendorProject} / {v.product}</dd><dt>CISA required action</dt><dd>{v.requiredAction}</dd></dl><Metadata id={v.cveID}/></div>}</article>)}</div>
    {!filtered.length&&catalog&&<p>No entries match these filters.</p>}<div className="intel-pager"><span>{filtered.length.toLocaleString()} records · Page {shownPage+1} of {pages}</span><button className="btn" disabled={shownPage<=0} onClick={()=>setPage(shownPage-1)}>Previous</button><button className="btn" disabled={shownPage>=pages-1} onClick={()=>setPage(shownPage+1)}>Next</button></div>
    <footer className="intel-sources"><a href={CISA_CATALOG} target="_blank" rel="noreferrer">CISA catalog ↗</a><a href="https://github.com/cisagov/kev-data" target="_blank" rel="noreferrer">Official data mirror ↗</a><a href="https://www.cisa.gov/news-events/cybersecurity-advisories" target="_blank" rel="noreferrer">CISA advisories ↗</a></footer></section>
}

function Threats(){
  const {data}=useStore()
  const [selected,setSelected]=useState(1),[filter,setFilter]=useState('All'),[rotate,setRotate]=useState(()=>!data.reducedMotion && !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const route=links[selected]
  return <section className="intel-module"><p className="eyebrow">Cyber intelligence / Observatory</p><h1>Threat intelligence</h1><p className="intel-muted">Explore fictional relay traffic and review verified vulnerability advisories.</p>
  <div className="panel intel-observatory"><div className="intel-map">{data.mode==='LITE'?<div className="intel-globe" role="img" aria-label="Map of the world; fictional routes listed alongside."/>:<Suspense fallback={null}><Globe selected={selected} filter={filter} rotate={rotate} onSelect={setSelected}/></Suspense>}<span className="intel-sim"><i/> SIMULATED THREAT ACTIVITY</span></div>
  <div className="intel-route"><p className="eyebrow">Training telemetry</p><h2>Global relay map</h2><p>Each arc follows a fictional training route. Select a relay to inspect its endpoints.</p><label>Protocol<select value={filter} onChange={e=>{setFilter(e.target.value);if(e.target.value!=='All'&&route.kind!==e.target.value)setSelected(links.findIndex(l=>l.kind===e.target.value))}}>{['All','DNS','HTTPS'].map(s=><option key={s}>{s}</option>)}</select></label>
  <div className="intel-relays">{links.map((l,i)=>(filter==='All'||filter===l.kind)&&<button key={l.name} aria-pressed={selected===i} onClick={()=>setSelected(i)}>{l.name}</button>)}</div><p className="intel-path"><b>{route.from} → {route.to}</b><span>{route.kind} · Fictional relay</span></p>{data.mode!=='LITE'&&<button className="btn" aria-pressed={rotate} onClick={()=>setRotate(!rotate)}>{rotate?'Pause globe':'Animate globe'}</button>}</div></div>
  <CatalogView/></section>
}
export default function Intel({route}:{route:string}){return route==='visuals'?<Visuals/>:<Threats/>}
