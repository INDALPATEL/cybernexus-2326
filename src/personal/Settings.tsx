import { recommendedMode, save, useStore } from '../store';
import { Lead, Section } from './ui';
export default function Settings() {
  const {data} = useStore();
  const mode = data.mode || recommendedMode;
  const reduced = data.reducedMotion ?? matchMedia('(prefers-reduced-motion: reduce)').matches;
  return <><Lead kicker="SYSTEM PREFERENCES" title="Settings" intro="Adjust the interface for your device and learning preferences."/>
    <Section title="Graphics quality" code="RENDER ENGINE"><p>Recommended for this device · <strong>{recommendedMode}</strong></p><div className="pmodes">{[['ULTRA','Full procedural geometry and cinematic motion.'],['BALANCED','Moderate visual effects for everyday devices.'],['LITE','Lightweight core illustration and minimal effects.']].map(([key,description])=><button className="btn" key={key} aria-pressed={mode===key} onClick={()=>save('mode',key)}><b>{key}</b><span>{description}</span></button>)}</div></Section>
    <Section title="Accessibility and audio"><div className="pswitches">{[['reducedMotion','Reduce motion','Limit ambient movement and transitions.',reduced],['largeText','Larger text','Increase reading text size.',data.largeText || false],['sound','Interface audio','Enable short feedback tones on supported interactions.',data.sound || false]].map(([k,label,desc,active])=><label key={String(k)}><span><b>{label}</b><small>{desc}</small></span><input type="checkbox" role="switch" checked={Boolean(active)} onChange={e=>save(String(k),e.target.checked)}/></label>)}</div></Section>
    <Section title="Storage and privacy"><p>Guest profile, progress, study plans, portfolio edits, and report drafts are stored in this browser. Use the portfolio and report export controls to make a shareable copy of your work. Clearing site data removes your local record.</p></Section></>;
}
