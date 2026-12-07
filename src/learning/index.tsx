import Academy from './Academy'
import Atlas from './Atlas'
import Career from './Career'
import Mentor from './Mentor'
import './learning.css'
export default function Learning({route}:{route:string}){
 switch(route){case 'academy':return <Academy/>;case 'skills':case 'knowledge':return <Atlas key={route} knowledge={route==='knowledge'}/>;case 'mentor':return <Mentor/>;case 'career':return <Career/>;default:return null}
}
