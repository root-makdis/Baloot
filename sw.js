// Offline cache for Baloot. Bump VERSION after changing index.html so phones get the update.
const VERSION='baloot-v43';
const FILES=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  // only this site's own files; Firebase and other servers go straight to the network
  if(new URL(e.request.url).origin!==self.location.origin)return;
  e.respondWith(
    fetch(e.request.url,{cache:'no-cache',credentials:'same-origin'}).then(r=>{const copy=r.clone();caches.open(VERSION).then(c=>c.put(e.request,copy)).catch(()=>{});return r;})
      .catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html')))
  );
});
