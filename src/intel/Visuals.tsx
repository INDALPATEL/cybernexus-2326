import {useEffect,useState} from 'react'
import {flows} from './flows'

const hex=(buffer:ArrayBuffer)=>Array.from(new Uint8Array(buffer),b=>b.toString(16).padStart(2,'0')).join('')
function CryptoDemo({kind}:{kind:string}){
  const [input,setInput]=useState('Training message'),[result,setResult]=useState(''),[busy,setBusy]=useState(false)
  useEffect(()=>{setResult('')},[kind,input])
  async function run(){
    setBusy(true);setResult('')
    try{
      const bytes=new TextEncoder().encode(input)
      if(kind==='Hash generation'){
        setResult('SHA-256 digest\n'+hex(await crypto.subtle.digest('SHA-256',bytes)))
      }else if(kind==='Authenticated encryption'){
        const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt'])
        const params={name:'AES-GCM',iv:crypto.getRandomValues(new Uint8Array(12))}
        const encrypted=await crypto.subtle.encrypt(params,key,bytes)
        const decoded=new TextDecoder().decode(await crypto.subtle.decrypt(params,key,encrypted))
        setResult('Ciphertext and tag (hex)\n'+hex(encrypted)+'\nRecovered plaintext\n'+decoded)
      }else{
        const key=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},false,['sign','verify'])
        const alg={name:'ECDSA',hash:'SHA-256'}
        const sig=await crypto.subtle.sign(alg,key.privateKey,bytes)
        const valid=await crypto.subtle.verify(alg,key.publicKey,sig,bytes)
        const changed=await crypto.subtle.verify(alg,key.publicKey,sig,new TextEncoder().encode(input+'!'))
        setResult('Original message · '+(valid?'verified':'invalid')+'\nModified message · '+(changed?'verified':'invalid')+'\nSignature (hex)\n'+hex(sig))
      }
    }catch{setResult('Web Crypto requires a secure browser context. Open the app over HTTPS or localhost.')}
    finally{setBusy(false)}
  }
  return <div className="intel-demo"><h3>Browser experiment</h3><label>Example message<input value={input} maxLength={300} onChange={e=>setInput(e.target.value)} /></label><button className="btn" disabled={busy} onClick={run}>{busy?'Computing…':kind==='Hash generation'?'Compute SHA-256':kind==='Digital signatures'?'Sign and verify':'Encrypt and decrypt'}</button>{result&&<pre role="status">{result}</pre>}</div>
}

export default function Visuals(){
  const [id,setId]=useState(0),[step,setStep]=useState(0),[play,setPlay]=useState(false),[speed,setSpeed]=useState(1)
  const flow=flows[id]
  function select(index:number){setId(index);setStep(0);setPlay(false)}
  useEffect(()=>{
    if(!play)return
    const timer=window.setTimeout(()=>{if(step<flow.steps.length-1)setStep(step+1);else setPlay(false)},2200/speed)
    return ()=>clearTimeout(timer)
  },[play,step,flow,speed])
  return <section className="intel-module"><p className="eyebrow">Learning systems / Visualizations</p><h1>Protocol theater</h1><p className="intel-muted">Trace the decisions, messages and trust boundaries behind a security system.</p>
    <div className="panel intel-panel"><div className="intel-tools"><label>Concept<select aria-label="Concept" value={id} onChange={e=>select(Number(e.target.value))}>{['Networking','Cryptography','Defense'].map(g=><optgroup key={g} label={g}>{flows.map((f,i)=>f.group===g&&<option key={f.name} value={i}>{f.name}</option>)}</optgroup>)}</select></label><label>Playback speed<select aria-label="Playback speed" value={speed} onChange={e=>setSpeed(Number(e.target.value))}><option value={0.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option></select></label></div>
    <div className="intel-flow-stage"><p className="eyebrow">{flow.group} / Step {step+1} of {flow.steps.length}</p><h2>{flow.name}</h2><ol className="intel-steps">{flow.steps.map(([name,desc],i)=><li key={name}><button title={desc} aria-current={step===i?'step':undefined} onClick={()=>{setStep(i);setPlay(false)}}><span>{String(i+1).padStart(2,'0')}</span>{name}</button></li>)}</ol><div className="intel-explain" aria-live="polite"><h3>{flow.steps[step][0]}</h3><p>{flow.steps[step][1]}</p></div></div>
    <div className="intel-tools"><button className="btn primary" onClick={()=>{if(!play&&step===flow.steps.length-1)setStep(0);setPlay(!play)}}>{play?'Pause':'Play sequence'}</button><button className="btn" disabled={step===0} onClick={()=>{setStep(step-1);setPlay(false)}}>Previous</button><button className="btn" disabled={step===flow.steps.length-1} onClick={()=>{setStep(step+1);setPlay(false)}}>Next step</button><button className="btn" onClick={()=>{setStep(0);setPlay(false)}}>Reset</button></div>
    {['Hash generation','Authenticated encryption','Digital signatures'].includes(flow.name)&&<CryptoDemo key={flow.name} kind={flow.name}/>}</div></section>
}
