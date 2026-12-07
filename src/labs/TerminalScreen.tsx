import {useEffect,useRef} from 'react'
import {Terminal} from '@xterm/xterm'
import '@xterm/xterm/css/xterm.css'

const colors:Record<string,string>={phosphor:'#9ce6bd',ice:'#a6eaff',amber:'#ffdb98'}
export default function TerminalScreen({lines,theme}:{lines:string[];theme:string}){
 const host=useRef<HTMLDivElement>(null),instance=useRef<Terminal|null>(null)
 useEffect(()=>{
  if(!host.current)return
  const term=new Terminal({disableStdin:true,screenReaderMode:true,convertEol:true,scrollback:1500,fontSize:13,fontFamily:'ui-monospace, monospace',cursorInactiveStyle:'none',theme:{background:'#070d11',foreground:colors.phosphor}})
  instance.current=term
  term.open(host.current)
  const observer=new ResizeObserver(([box])=>term.resize(Math.max(20,Math.floor(box.contentRect.width/8)),Math.max(5,Math.floor(box.contentRect.height/16))))
  observer.observe(host.current)
  return ()=>{observer.disconnect();instance.current=null;term.dispose()}
 },[])
 useEffect(()=>{
  const term=instance.current;if(!term)return
  term.options.theme={background:'#070d11',foreground:colors[theme]||colors.phosphor}
  // Treat every user-entered character as text, including pasted terminal control codes.
  const safe=(s:string)=>s.replace(/[\x00-\x08\x0b-\x1f\x7f-\x9f]/g,'')
  term.reset()
  term.write(lines.map(line=>line.startsWith('analyst:')?'\x1b[1m'+safe(line)+'\x1b[0m':safe(line)).join('\r\n'))
 },[lines,theme])
 return <div className="term-output" aria-label="Terminal output" ref={host}/>
}
