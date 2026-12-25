/* Children of the Storm service worker v3 (25-12): never hand out an old copy of the game.
   - 25-12: the first visit is never reloaded (there is no older version to replace; on slow phones the game started twice), and pictures in img/ carry a fingerprint in their name, so a saved one is used without asking the server.
   - Opening the game always asks the server for the newest file (a quick 'did it change?' check, so it opens faster).
   - Exactly one saved copy is kept, used only when there is no internet.
   - When this worker takes over, any page still running a version that does not answer is reloaded to the newest one. */
var C='cots-v2',HOME=new URL('./',self.location).href;
function isGame(u){return u.origin===self.location.origin&&(u.pathname===new URL(HOME).pathname||u.pathname===new URL('index.html',HOME).pathname);}
var FIRST=false;
self.addEventListener('install',function(){FIRST=!self.registration.active;self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(
  caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k==='pinstorm-v1'||(k.indexOf('cots-')===0&&k!==C);}).map(function(k){return caches.delete(k);}));})
  .then(function(){return self.clients.claim();}).then(function(){if(!FIRST)return kick();}));});
function ask(c){return new Promise(function(ok){var ch=new MessageChannel(),t=setTimeout(function(){ok(false);},12000);/* a slow phone that is still starting needs time to answer */
  ch.port1.onmessage=function(){clearTimeout(t);ok(true);};try{c.postMessage('cots-alive?',[ch.port2]);}catch(e){clearTimeout(t);ok(false);}});}
function kick(){return self.clients.matchAll({type:'window'}).then(function(l){return Promise.all(l.map(function(c){var u=new URL(c.url);if(!isGame(u))return;
  return ask(c).then(function(ok){if(ok)return;u.searchParams.set('v',Date.now());/* not awaited: the reload itself waits until this worker has finished activating */c.navigate(u.href).catch(function(){});});}));});}
self.addEventListener('fetch',function(e){var r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;var u=new URL(r.url);
  if(u.origin!==self.location.origin||u.pathname.indexOf(new URL(HOME).pathname)!==0||u.searchParams.has('upd'))return;
  if(isGame(u)){var v=u.searchParams.get('v');
    e.respondWith((v?fetch(HOME+'?v='+encodeURIComponent(v),{cache:'no-store'}):fetch(HOME,{cache:'no-cache'})).then(function(x){
      if(!x.ok)return caches.match(HOME).then(function(o){return o||x;});
      var k=x.clone();e.waitUntil(caches.open(C).then(function(c){return c.put(HOME,k);}).catch(function(){}));return x;})
      .catch(function(){return caches.match(HOME).then(function(o){return o||Response.error();});}));return;}
  if(/\/img\/[a-z0-9-]+-[0-9a-f]{8}\.[a-z]+$/.test(u.pathname)){e.respondWith(caches.match(u.href).then(function(o){return o||fetch(r.url,{credentials:'same-origin'}).then(function(x){if(x.ok){var k=x.clone();e.waitUntil(caches.open(C).then(function(c){return c.put(u.href,k);}).catch(function(){}));}return x;});}));return;}
  e.respondWith(fetch(r.url,{cache:'no-cache',credentials:'same-origin'}).then(function(x){if(x.ok){var k=x.clone(),key=u.origin+u.pathname;e.waitUntil(caches.open(C).then(function(c){return c.put(key,k);}).catch(function(){}));}return x;})
    .catch(function(){return caches.match(u.origin+u.pathname).then(function(o){return o||Response.error();});}));});
