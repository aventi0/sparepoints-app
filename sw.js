const C="sparepoints-6",FILES=["./","index.html","app.css","data.js","logic.js","app.js","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith("sparepoints-")&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* Network first, so fixes arrive. The saved copy works offline. */
self.addEventListener("fetch",e=>{if(e.request.method!=="GET"||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const x=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,x)))}return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match("index.html"))))});
