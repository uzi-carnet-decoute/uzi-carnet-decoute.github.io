/* UZI · mode hors ligne : réseau d'abord pour la page et les données, cache sinon */
const V='uzi-v3',IMG='uzi-img-v1';
const CORE=['./','./index.html','./data/albums.json','./data/queue.json','./data/feats.json','./data/artists.json','./manifest.webmanifest','./logo-192.png','./logo-180.png'];
/* le code de la page (et les trois onglets chargés à la demande, qui portent la version d'app.js) : prêt même sans réseau dès la première visite */
async function code(c){try{const h=await (await c.match('./index.html')).text(),l=[...h.matchAll(/(?:src|href)="([\w-]+\.(?:js|css)\?v=\d+)"/g)].map(m=>m[1]),v=(/app\.js\?v=(\d+)/.exec(h)||[])[1];if(v)l.push(...['arch.js','mur.js','fil.js'].map(f=>f+'?v='+v));
  await Promise.all(l.map(async u=>{if(!await c.match(u))await c.add(u)}).map(p=>p.catch(()=>{})))}catch(e){}}
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(async c=>{await Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})));await code(c)}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V&&n!==IMG).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
const timeout=(p,ms)=>new Promise((ok,ko)=>{const t=setTimeout(()=>ko(new Error('lent')),ms);p.then(r=>{clearTimeout(t);ok(r)},e=>{clearTimeout(t);ko(e)})});
async function netFirst(req,key){
  const c=await caches.open(V);
  try{const r=await timeout(fetch(req.mode==='navigate'?new Request(req.url,{cache:'no-cache',credentials:'same-origin'}):req),4000);if(r&&r.ok)c.put(key||req,r.clone());return r}
  catch(e){const h=await c.match(key||req,{ignoreSearch:!key});if(h)return h;if(req.mode==='navigate'){const i=await c.match('./index.html')||await c.match('./');if(i)return i}throw e}
}
async function cacheFirst(req,name,max){
  const c=await caches.open(name),h=await c.match(req);if(h)return h;
  const r=await fetch(req);if(r&&(r.ok||r.type==='opaque')){c.put(req,r.clone());if(max)c.keys().then(k=>k.slice(0,Math.max(0,k.length-max)).forEach(x=>c.delete(x)));
    /* une nouvelle version d'un fichier : l'ancienne s'en va */
    else if(req.url.includes('?v='))c.keys().then(k=>k.forEach(x=>{if(x.url!==req.url&&x.url.split('?')[0]===req.url.split('?')[0])c.delete(x)}))}return r;
}
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url),same=u.origin===location.origin;
  if(same&&/\/tools\//.test(u.pathname))return;
  if(req.mode==='navigate'&&same){e.respondWith(netFirst(req,new Request('./index.html')));return}
  if(same&&u.pathname.includes('/data/')){e.respondWith(netFirst(req,new Request(u.pathname)));return}
  if(same&&/\.(js|css|png|jpg|jpeg|webp|svg|webmanifest)$/.test(u.pathname)){e.respondWith(cacheFirst(req,V));return}
  // pochettes en CORS : la même copie sert à l'affichage et à la lecture des couleurs
  if(/(mzstatic\.com|dzcdn\.net)$/.test(u.hostname)){const cr=new Request(req.url,{mode:'cors',credentials:'omit'});e.respondWith(cacheFirst(cr,IMG,900).catch(()=>fetch(req)).catch(()=>Response.error()));return}
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(cacheFirst(req,IMG,900).catch(()=>Response.error()));return}
});
