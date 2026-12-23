const nameCache='pipe-'+self.registration.scope+'-v4'
self.oninstall=e=>e.waitUntil(caches.open(nameCache).then(c=>c.addAll(['./','./index.html','./math.js','./app.js','./print.js','./manifest.webmanifest','./180.png','./192.png','./512.png'])).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(self.clients.claim())
self.onfetch=e=>{
 if(e.request.method==='GET'&&e.request.url.startsWith(self.registration.scope))e.respondWith(caches.open(nameCache).then(async c=>(await c.match(e.request,{ignoreSearch:true}))||fetch(e.request)))
}
