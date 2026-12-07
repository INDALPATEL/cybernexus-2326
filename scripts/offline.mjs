// Generate a versioned manifest after Vite emits fingerprinted assets.
import {readdir,writeFile,readFile} from 'node:fs/promises'
import {createHash} from 'node:crypto'
const assets=(await readdir('dist/assets')).map(name=>'/assets/'+name)
const core=['/','/index.html','/icon.svg','/manifest.webmanifest',...assets,...(await readdir('dist/art')).map(name=>'/art/'+name),...(await readdir('dist/intel')).map(name=>'/intel/'+name)]
const hash=createHash('sha256').update(JSON.stringify(core)).update(await readFile('dist/index.html')).digest('hex').slice(0,12)
await writeFile('dist/sw.js',`const name='cybernexus-shell-${hash}';
const files=${JSON.stringify(core)};
self.addEventListener('install',event=>event.waitUntil(caches.open(name).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('cybernexus-shell-')&&k!==name).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 if(req.mode==='navigate' && (url.pathname==='/'||url.pathname==='/index.html'))event.respondWith(fetch(req).catch(()=>caches.match('/index.html')));
 else if(files.includes(url.pathname))event.respondWith(caches.match(req).then(cached=>cached||fetch(req)));
});`)
