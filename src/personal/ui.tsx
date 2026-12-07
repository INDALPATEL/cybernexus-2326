import type { ReactNode } from 'react';
export function Section({ title, code, children }: { title: string; code?: string; children: ReactNode }) {
  return <section className="psection panel">{code && <small className="eyebrow">{code}</small>}<h2>{title}</h2>{children}</section>;
}
export function Lead({ kicker, title, intro }: { kicker: string; title: string; intro: string }) {
  return <header className="plead"><small className="eyebrow">{kicker}</small><h1>{title}</h1><p>{intro}</p></header>;
}
export function exportFile(name: string, value: string, type: string) {
  const url = URL.createObjectURL(new Blob([value], { type }));
  const a = document.createElement('a'); a.href = url; a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
export function Portrait({ hue = '#39e1e8', level = 0 }: { hue?: string; level?: number }) {
  return <svg viewBox="0 0 120 120" className="pportrait" role="img" aria-label={'Procedural learner avatar, rank ' + (level + 1)} style={{color:hue}}>
    <circle cx="60" cy="60" r="55" stroke="currentColor" strokeDasharray="2 4" fill="none"/>
    <path d="m60 10 42 24v51l-42 24-42-24V34Z" stroke="currentColor" fill="currentColor" fillOpacity=".04"/>
    <g fill="currentColor" fillOpacity=".13" stroke="currentColor" strokeWidth="1.5"><path d="m60 24 21 12 3 21-9 22-15 10-15-10-9-22 3-21Z"/><path d="m39 39 21 9 21-9-6 18-15 6-15-6Z"/><path d="m44 65 16 6 16-6-7 12H51Z"/><path d="m31 94 14-12 15 9 15-9 14 12"/></g>
    <path d="m46 49 11 4m6 0 11-4" stroke="currentColor" strokeWidth="4"/>
    {level > 0 && <circle r="48" cx="60" cy="60" stroke="currentColor" fill="none" strokeDasharray="36 14" strokeWidth={1 + level / 2}/>}
  </svg>;
}
