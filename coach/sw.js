/* Coach : marche sans réseau. La dernière version d'abord, la copie gardée si ça ne répond pas en 2,5 s */
const V='coach-1',F=['./app.html','./manifest.webmanifest','./icone-192.png','./icone-180.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('coach-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
  const net=fetch(q.mode==='navigate'?new Request(q.url,{cache:'no-cache'}):q).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(V).then(c=>c.put(u.pathname,k)))}return r});
  net.catch(()=>{});
  const garde=()=>caches.open(V).then(async c=>await c.match(u.pathname)||(q.mode==='navigate'?c.match('./app.html'):undefined));
  e.respondWith(Promise.race([net,new Promise((_,n)=>setTimeout(n,2500))]).catch(()=>garde().then(h=>h||net)));
});
