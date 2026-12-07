export interface Entry {kind:'dir'|'file';text:string;mode:string}
export interface TerminalState {cwd:string; files:Record<string, Entry>; history:string[]}
export const commands = ['help','ls','cd','pwd','mkdir','touch','cat','echo','clear','whoami','grep','find','chmod','history','tree','ip','ping','stat']
const dir = ():Entry=>({kind:'dir',text:'',mode:'755'})
const file=(text:string,mode='644'):Entry=>({kind:'file',text,mode})
export function freshTerminal():TerminalState {
 return {cwd:'/home/analyst',history:[],files:{'/':dir(),'/home':dir(),'/home/analyst':dir(),'/home/analyst/brief.txt':file('Vault audit: review the training log, then restrict case.txt to owner read and write.'),'/home/analyst/case.txt':file('Training evidence. Owner: analyst.'),'/var':dir(),'/var/log':dir(),'/var/log/training.log':file('09:41 LOGIN user=analyst status=OK\n09:43 LOGIN user=guest status=DENIED\n09:47 READ user=analyst status=OK'),'/etc':dir(),'/etc/hosts':file('192.0.2.10 workstation.lab\n192.0.2.53 dns.lab\n192.0.2.80 archive.lab')}}
}
export function resolvePath(cwd:string,input:string) {
 const parts:string[]=[]
 for(const part of (input.startsWith('/')?input:cwd+'/'+input).split('/')) {
  if(part==='..')parts.pop();else if(part && part!=='.')parts.push(part)
 }
 return '/'+parts.join('/')
}
const parent=(path:string)=>path.slice(0,path.lastIndexOf('/'))||'/'
const words=(line:string)=>(line.match(/"[^"]*"|'[^']*'|[^\s]+/g)??[]).map(w=>w.replace(/^(['"])(.*)\1$/,'$2'))
const readable=(entry:Entry,bit:number)=>(Number(entry.mode[0])&bit)!==0
export function runTerminal(previous:TerminalState,raw:string):{state:TerminalState;output:string;clear?:boolean}{
 const line=raw.trim().slice(0,350)
 const state={...previous,files:{...previous.files},history:[...previous.history,line].slice(-70)}
 const [cmd,...args]=words(line)
 const locate=(arg?:string)=>resolvePath(state.cwd,arg||'.')
 const get=(p:string)=>Object.hasOwn(state.files,p)?state.files[p]:undefined
 const path=locate(args[0]), entry=get(path)
 const reply=(output:string)=>({state,output})
 const list=(p:string)=>Object.keys(state.files).filter(x=>x!==p&&parent(x)===p).sort()
 switch(cmd){
 case 'help':return reply('Local training shell · literal arguments only\n'+commands.join('  ')+'\nUse cat brief.txt to start the exercise. Use echo "text" > file to write.')
 case 'whoami':return reply('analyst')
 case 'pwd':return reply(state.cwd)
 case 'history':return reply(state.history.map((s,i)=>(i+1)+'  '+s).join('\n'))
 case 'clear':return {state,output:'',clear:true}
 case 'cd':{const target=args[0]?path:'/home/analyst';if(get(target)?.kind!=='dir')return reply('Directory unavailable');state.cwd=target;return reply('')}
 case 'ls':{const target=locate(args.find(a=>!a.startsWith('-'))),e=get(target);if(!e)return reply('Path unavailable');return reply((e.kind==='dir'?list(target):[target]).map(p=>(args.includes('-l')?state.files[p].mode+'  ':'')+p.split('/').pop()+(state.files[p].kind==='dir'?'/':'')).join('\n'))}
 case 'tree':case 'find':{if(!entry)return reply('Path unavailable');const descendants=Object.keys(state.files).filter(x=>x===path||x.startsWith(path==='/'?'/':path+'/')).sort();const wanted=args[1]==='-name'?args[2]:undefined;return reply(descendants.filter(x=>!wanted||x.split('/').pop()===wanted).join('\n'))}
 case 'mkdir':case 'touch':{if(!args[0]||get(parent(path))?.kind!=='dir')return reply('Supply a path inside an existing directory');if(entry)return reply(cmd==='touch'?'':'Path exists');if(Object.keys(state.files).length>=160)return reply('Training filesystem is full');state.files[path]=cmd==='mkdir'?dir():file('');return reply('')}
 case 'cat':case 'stat':{if(!entry)return reply('Path unavailable');if(cmd==='stat')return reply(entry.kind+'  mode='+entry.mode+'  owner=analyst  '+path);if(entry.kind!=='file'||!readable(entry,4))return reply('File is unreadable');return reply(entry.text)}
 case 'chmod':{const dest=locate(args[1]),e=get(dest);if(!args[1]||!/^[0-7]{3}$/.test(args[0]||'')||!e||e.kind!=='file')return reply('Usage: chmod 600 file');state.files[dest]={...e,mode:args[0]};return reply('')}
 case 'grep':{const e=get(locate(args[1]));if(!args[1]||e?.kind!=='file'||!readable(e,4))return reply('Usage: grep literal readable-file');return reply(e.text.split('\n').filter(s=>s.includes(args[0])).join('\n'))}
 case 'echo':{const redirect=args.indexOf('>');if(redirect<0)return reply(args.join(' '));const dest=locate(args[redirect+1]),e=get(dest);if(!args[redirect+1]||get(parent(dest))?.kind!=='dir'||e?.kind==='dir'||(e&&!readable(e,2)))return reply('Destination unavailable');if(!e&&Object.keys(state.files).length>=160)return reply('Training filesystem is full');state.files[dest]=file(args.slice(0,redirect).join(' '),e?.mode);return reply('')}
 case 'ip':return reply('lab0  192.0.2.10/24 · documentation network')
 case 'ping':return reply(['192.0.2.10','192.0.2.53','192.0.2.80','workstation.lab','dns.lab','archive.lab'].includes(args[0])?'Simulated echo reply · 1 fictional hop':'Unknown training host. Use cat /etc/hosts.')
 default:return reply('Unknown simulated command. Type help.')
 }
}
