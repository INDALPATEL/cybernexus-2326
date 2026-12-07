import {createRoot} from 'react-dom/client'
import Intel from './index'
createRoot(document.getElementById('root')!).render(<Intel route={location.hash.slice(1)||'intel'}/>)
