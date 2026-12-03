// Minimal service worker: lets the app be installed. It never caches account data.
self.addEventListener('install',()=>self.skipWaiting())
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()))
self.addEventListener('fetch',e=>{
  if(e.request.mode==='navigate')e.respondWith(fetch(e.request).catch(()=>new Response('You are offline. Reconnect to use GATETrack.',{headers:{'Content-Type':'text/plain'}})))
})
