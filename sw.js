const C='skuldkollen-v4',F=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];

// Förladda filer, men låt installationen lyckas även om någon fil saknas
self.addEventListener('install',e=>e.waitUntil(
  caches.open(C).then(c=>Promise.all(F.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting())
));

// Rensa gamla cacheversioner
self.addEventListener('activate',e=>e.waitUntil(
  caches.keys()
    .then(keys=>Promise.all(keys.filter(k=>k.startsWith('skuldkollen-')&&k!==C).map(k=>caches.delete(k))))
    .then(()=>self.clients.claim())
));

// Nätet först (alltid senaste versionen), cachen som reserv offline
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  e.respondWith(
    fetch(e.request,{cache:'no-store'}).then(res=>{
      if(res&&res.ok&&new URL(e.request.url).origin===location.origin){
        const copy=res.clone();
        caches.open(C).then(c=>c.put(e.request,copy));
      }
      return res;
    }).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html')))
  );
});
