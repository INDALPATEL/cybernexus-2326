import {Orbit,LayoutDashboard,GraduationCap,Workflow,FlaskConical,SquareTerminal,Network,Crosshair,Radio,ScanEye,Waypoints,Bot,BriefcaseBusiness,Fingerprint,Settings2,FileText,UserRound,ShieldCheck,Layers3} from 'lucide-react'
export const groups=[
 {label:'Workspace',items:[['home','Overview',Orbit],['dashboard','Command Center',LayoutDashboard]]},
 {label:'Training',items:[['academy','Cyber Academy',GraduationCap],['skills','Skill Tree',Workflow],['labs','Virtual Lab',FlaskConical],['terminal','Cyber Terminal',SquareTerminal],['network','Network Simulator',Network],['missions','Mission Arena',Crosshair]]},
 {label:'Intelligence',items:[['intel','Threat Intelligence',Radio],['detective','Cyber Detective',ScanEye],['knowledge','Knowledge Graph',Waypoints],['mentor','Nexus Mentor',Bot]]},
 {label:'Career',items:[['career','Career Hub',BriefcaseBusiness],['portfolio','Portfolio',Fingerprint]]}
] as const
export const extra=[['settings','Settings',Settings2],['reports','Report Studio',FileText],['account','Account',UserRound],['admin','Admin Console',ShieldCheck],['visuals','Visualizations',Layers3]] as const
export const links=[...groups.flatMap(g=>[...g.items] as (readonly [string,string,typeof Orbit])[]),...extra]
