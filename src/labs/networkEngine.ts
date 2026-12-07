export type Kind='workstation'|'switch'|'firewall'|'router'|'dns'|'server'|'cloud'
export interface Device {kind:Kind;name:string;ip:string;x:number;y:number;z:number}
export const initialDevices:Device[]=[
 {kind:'workstation',name:'Analyst',ip:'192.0.2.10',x:-215,y:60,z:0},
 {kind:'switch',name:'Switch',ip:'192.0.2.2',x:-110,y:0,z:20},
 {kind:'dns',name:'Resolver',ip:'192.0.2.53',x:-100,y:-97,z:0},
 {kind:'firewall',name:'Firewall',ip:'192.0.2.3',x:5,y:24,z:15},
 {kind:'server',name:'Archive',ip:'192.0.2.80',x:155,y:82,z:0},
 {kind:'router',name:'Gateway',ip:'192.0.2.1',x:114,y:-58,z:12},
 {kind:'cloud',name:'Test cloud',ip:'198.51.100.9',x:225,y:-105,z:0}
]
export const links=[[0,1],[1,2],[1,3],[3,4],[3,5],[5,6]]
export const ipv4=(s:string)=>/^(0|[1-9]\d{0,2})(\.(0|[1-9]\d{0,2})){3}$/.test(s)&&s.split('.').every(o=>Number(o)<256)
export interface Hop {label:string;detail:string;from:number;to:number;blocked?:boolean}
export function trace(devices:Device[],record:string,allow:boolean,isolated:boolean,disabled:number[]):Hop[]{
 const hops:Hop[]=[]
 function hop(label:string,detail:string,from:number,to:number,blocked=false){hops.push({label,detail,from,to,blocked})}
 function wire(a:number,b:number){return !disabled.some(i=>links[i]&&links[i].includes(a)&&links[i].includes(b))}
 if(devices.some(d=>!ipv4(d.ip))||new Set(devices.map(d=>d.ip)).size!==devices.length||!devices[0].ip.startsWith('192.0.2.')||['0','255'].includes(devices[0].ip.split('.')[3])){hop('Address error','Use unique host addresses in the training subnet.',0,0,true);return hops}
 if(isolated||!wire(0,1)){hop('Client isolated','The workstation cannot reach the training switch.',0,1,true);return hops}
 hop('Client → switch','The workstation requests the address of archive.lab.',0,1)
 if(!wire(1,2)){hop('Resolver unreachable','Restore the switch-to-resolver link.',1,2,true);return hops}
 hop('DNS query','The resolver receives an A-record request.',1,2)
 if(record!==devices[4].ip){hop('Stale DNS record','The configured archive record differs from the server inventory.',2,1,true);return hops}
 hop('DNS response','archive.lab resolves to '+record+'.',2,0)
 if(!wire(1,3)||!allow||!wire(3,4)){hop('Service unreachable',!allow?'The firewall denies this TCP 443 flow.':'A link on the archive path is disabled.',1,3,true);return hops}
 hop('TCP SYN','Client requests a TCP connection through the firewall.',0,4)
 hop('TCP SYN-ACK','Server acknowledges the initial sequence and proposes its own.',4,0)
 hop('TCP ACK','Client acknowledges. The connection is established.',0,4)
 hop('TLS established','The model assumes successful certificate validation and key establishment.',4,0)
 hop('HTTP GET','The client requests the archive over the protected connection.',0,4)
 hop('HTTP 200','The synthetic archive returns a successful response.',4,0)
 return hops
}
