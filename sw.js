const PREFIX='estrutura-pro-'+self.registration.scope+'-';
const CACHE=PREFIX+'4.25.0';
const root=new URL('./',self.location.href);
const index=new URL('index.html',root).href;
const assets=['index.html','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png'].map(x=>new URL(x,root).href);
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(assets)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const req=event.request;if(req.method!=='GET')return;
 const u=new URL(req.url);if(u.origin!==root.origin)return;
 if(req.mode==='navigate'&&(u.pathname===root.pathname||u.pathname===new URL(index).pathname)){
  event.respondWith(fetch(req).then(async r=>{if(r.ok){const c=await caches.open(CACHE);await c.put(index,r.clone());}return r;}).catch(()=>caches.open(CACHE).then(c=>c.match(index)).then(r=>r||new Response('Abra o aplicativo conectado à internet uma vez.',{status:503}))));return;
 }
 if(assets.includes(u.href))event.respondWith(caches.open(CACHE).then(c=>c.match(req)).then(r=>r||fetch(req)));
});
