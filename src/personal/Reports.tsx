import { useState } from 'react';
import { save, useStore } from '../store';
import { newReport, reportFields, toMarkdown, type Report } from './model';
import { exportFile, Lead, Section } from './ui';
export default function Reports() {
  const {data} = useStore();
  const report: Report = {...newReport('Security assessment'),...data.reportDraft};
  const [preview,setPreview] = useState(false);
  const [template,setTemplate] = useState('Security assessment');
  const change = (key:keyof Report,value:string) => save('reportDraft',{...report,[key]:value});
  return <><Lead kicker="DOCUMENT WORKSPACE" title="Report generator" intro="Document evidence, impact, and remediation in a security training report. Changes are saved on this device."/>
    <div className="pactions"><button className="btn" aria-pressed={!preview} onClick={()=>setPreview(false)}>Editor</button><button className="btn" aria-pressed={preview} onClick={()=>setPreview(true)}>Preview</button><button className="btn" onClick={()=>exportFile('training-report.md',toMarkdown(report),'text/markdown')}>Export Markdown</button><button className="btn" onClick={()=>exportFile('training-report.json',JSON.stringify({type:'Simulated laboratory training report',version:1,report},null,2),'application/json')}>Export JSON</button><button className="btn" onClick={()=>window.print()}>Print / Save PDF</button></div>
    {!preview && <Section title="Assessment draft"><div className="pactions"><label>Report template<select value={template} onChange={e=>setTemplate(e.target.value)}><option>Security assessment</option><option>Incident investigation</option></select></label><button className="btn" onClick={()=>{if(window.confirm('Replace your current report with this template?'))save('reportDraft',newReport(template));}}>New from template</button></div>
    <div className="pfields">{reportFields.map(([key,title])=><label key={key}>{title}{key==='severity'?<select value={report[key]} onChange={e=>change(key,e.target.value)}>{['Unassessed','Informational','Low','Medium','High','Critical'].map(s=><option key={s}>{s}</option>)}</select>:key==='cvss'?<input type="number" inputMode="decimal" min="0" max="10" step="0.1" value={report[key]} onChange={e=>{if(e.target.value===''||e.target.validity.valid)change(key,e.target.value);}}/>:key==='title'?<input maxLength={180} value={report[key]} onChange={e=>change(key,e.target.value)}/>:<textarea rows={3} maxLength={12000} value={report[key]} onChange={e=>change(key,e.target.value)}/>}</label>)}</div></Section>}
    <article className={'pprint pdocument '+(!preview?'ponprint':'')}><small>TRAINING REPORT · SIMULATED LABORATORY</small><h2>{report.title || 'Untitled assessment'}</h2>{reportFields.slice(1).map(([key,label])=><section key={key}><h3>{label}</h3><p>{report[key] || 'Unspecified'}</p></section>)}</article></>;
}
