import Dashboard from './Dashboard';
import Portfolio from './Portfolio';
import Reports from './Reports';
import Settings from './Settings';
import './personal.css';
export default function Personal({route}:{route:string}) {
  return <div className="personal">{route==='portfolio'?<Portfolio/>:route==='reports'?<Reports/>:route==='settings'?<Settings/>:<Dashboard/>}</div>;
}
