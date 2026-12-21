const CACHE='socialpilot-shell-v16';
const CORE=['./index.html','./manifest.webmanifest'];
const OPTIONAL=['./icon-192.png','./icon-512.png'];
const FILES=[...CORE,...OPTIONAL];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(CACHE);
 await c.addAll(CORE);
 await Promise.allSettled(OPTIONAL.map(p=>c.add(p)));
})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('socialpilot-shell-')&&k!==CACHE).map(k=>caches.delete(k))))));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||new URL(e.request.url).origin!==self.location.origin)return;
 if(e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>caches.open(CACHE).then(c=>c.match('./index.html'))));
 else if(FILES.some(f=>new URL(f,self.location.href).href===e.request.url))e.respondWith((async()=>{
 const c=await caches.open(CACHE);const hit=await c.match(e.request);if(hit)return hit;
 const response=await fetch(e.request);if(response.ok)try{await c.put(e.request,response.clone())}catch{}return response;
 })());
});