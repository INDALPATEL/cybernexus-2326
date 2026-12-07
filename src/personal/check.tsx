import {createRoot} from 'react-dom/client';
import {useState,useEffect} from 'react';
import '../styles.css';
import Personal from './index';
function Harness(){const [route,set]=useState(location.hash.slice(2)||'dashboard');useEffect(()=>{const update=()=>set(location.hash.slice(2));window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update)},[]);return <main><Personal route={route}/></main>}
createRoot(document.querySelector('#root')!).render(<Harness/>);
