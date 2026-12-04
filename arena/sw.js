/* Pinstorm: always fetch the newest version first; use the saved copy only when offline */
var C='pinstorm-v1';
self.addEventListener('install',function(e){self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(self.clients.claim());});
self.addEventListener('fetch',function(e){if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request,{cache:'no-store'}).then(function(r){var c=r.clone();caches.open(C).then(function(k){k.put(e.request,c);});return r;})
  .catch(function(){return caches.match(e.request);}));});
