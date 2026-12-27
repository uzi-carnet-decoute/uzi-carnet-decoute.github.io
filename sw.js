/* Bakus · ouverture immédiate : on sert tout de suite la copie gardée sur l'appareil, et on regarde derrière s'il y a du nouveau */
const V='uzi-v8',IMG='uzi-img-v1',POL='uzi-pol-v1';
const CORE=['./data/albums.json','./data/queue.json','./data/feats.json','./data/artists.json','./data/clips.json','./data/clips-auto.json','./data/tranches-2.json','./manifest.webmanifest','./logo-192.png?v=5','./logo-180.png?v=5'];
/* les fichiers que demande une version de la page (et les trois onglets chargés à la demande, qui portent la version d'app.js) */
const fichiers=h=>{const l=[...h.matchAll(/(?:src|href)="([\w-]+\.(?:js|css)\?v=\d+)"/g)].map(m=>m[1]),v=(/app\.js\?v=(\d+)/.exec(h)||[])[1];if(v)l.push(...['arch.js','mur.js','fil.js'].map(f=>f+'?v='+v));return[...new Set(l)]};
const dire=m=>self.clients.matchAll({type:'window'}).then(l=>l.forEach(c=>c.postMessage(m)));
/* une nouvelle page ne remplace l'ancienne que lorsque tout son code est là : l'ouverture suivante est complète, même sans réseau */
let enCours=null;
const page=()=>enCours||(enCours=nouvelle().finally(()=>{enCours=null}));
async function nouvelle(){
  const c=await caches.open(V),r=await fetch(new Request('./index.html',{cache:'no-cache'}));if(!r.ok)return;
  const h=await r.clone().text(),a=await c.match('./index.html'),av=a?await a.text():'';if(h===av)return;
  const F=fichiers(h);await Promise.all(F.map(async u=>{if(!await c.match(u))await c.add(u)}));
  await c.put('./index.html',r);
  /* on garde encore les fichiers de la version ouverte en ce moment */
  const ok=new Set([...F,...fichiers(av)].map(u=>new URL(u,location.href).href));for(const q of await c.keys())if(/\.(js|css)\?v=/.test(q.url)&&!ok.has(q.url))await c.delete(q);
  if(av)await dire({maj:'code'})}
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(async c=>{await Promise.all(CORE.map(u=>c.add(new Request(u,{cache:'reload'})).catch(()=>{})));await page().catch(()=>{})}))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==V&&n!==IMG&&n!==POL).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))});
/* les données : la copie d'abord, la fraîche derrière */
async function frais(key){
  const c=await caches.open(V),r=await fetch(new Request(key.url,{cache:'no-cache'}));if(!r.ok)return r;
  const a=/\/(albums|queue)\.json$/.test(key.url)&&await c.match(key),t=a?[await a.text(),await r.clone().text()]:null;await c.put(key,r.clone());
  if(t&&t[0]!==t[1])await dire({maj:'data'});return r}
async function cacheFirst(req,name,max){
  const c=await caches.open(name),h=await c.match(req);if(h)return h;
  const r=await fetch(req);if(r&&(r.ok||r.type==='opaque')){c.put(req,r.clone());if(max)c.keys().then(k=>k.slice(0,Math.max(0,k.length-max)).forEach(x=>c.delete(x)));
    /* une image du guide refaite : l'ancienne s'en va (le code, lui, est rangé par nouvelle()) */
    else if(/\.\w+\?v=/.test(req.url)&&!/\.(js|css)\?/.test(req.url))c.keys().then(k=>k.forEach(x=>{if(x.url!==req.url&&x.url.split('?')[0]===req.url.split('?')[0])c.delete(x)}))}return r;
}
/* pas de réseau : la même pochette, gardée dans une autre taille, vaut mieux que rien */
async function autre(url){const c=await caches.open(IMG);for(const s of[1000,800,600,400,300,200,150,100]){const v=url.replace(/\/\d+x\d+/,`/${s}x${s}`),h=v!==url&&await c.match(v,{ignoreVary:true});if(h)return h}return null}
/* ---------- les rappels ---------- */
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(x){}
  e.waitUntil(self.registration.showNotification(String(d.t||'Bakus'),{body:String(d.b||''),icon:'./logo-192.png?v=5',tag:String(d.k||'bakus'),data:{va:String(d.k||'soir')}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const va=/^[a-z]{2,8}$/.test((e.notification.data||{}).va)?e.notification.data.va:'soir';
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(l=>{const c=l.find(x=>new URL(x.url).origin===location.origin);if(c)return c.focus().then(w=>(w||c).postMessage({va}));return self.clients.openWindow('./?va='+va)}))});
self.addEventListener('fetch',e=>{
  const req=e.request;if(req.method!=='GET')return;
  const u=new URL(req.url),same=u.origin===location.origin;
  if(same&&/\/(tools|coach)\//.test(u.pathname))return;
  if(req.mode==='navigate'&&same){
    if(!/\/(index\.html)?$/.test(u.pathname))return;
    const n=caches.open(V).then(c=>c.match('./index.html'));
    e.respondWith(n.then(h=>h||fetch(req)));e.waitUntil(n.then(()=>page()).catch(()=>{}));return}
  if(same&&u.pathname.includes('/data/')){const key=new Request(u.origin+u.pathname),n=caches.open(V).then(c=>c.match(key)),f=n.then(()=>frais(key));f.catch(()=>{});
    e.respondWith(n.then(h=>h||f));e.waitUntil(f.catch(()=>{}));return}
  if(same&&/\.(js|css|png|jpg|jpeg|webp|svg|webmanifest)$/.test(u.pathname)){e.respondWith(cacheFirst(req,V));return}
  // pochettes en CORS : la même copie sert à l'affichage et à la lecture des couleurs
  if(/(mzstatic\.com|dzcdn\.net)$/.test(u.hostname)){const cr=new Request(req.url,{mode:'cors',credentials:'omit'});e.respondWith(cacheFirst(cr,IMG,2000).then(r=>r.ok||r.type==='opaque'?r:autre(req.url).then(x=>x||r)).catch(()=>fetch(req)).catch(()=>autre(req.url).then(x=>x||Response.error())).catch(()=>Response.error()));return}
  if(/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){e.respondWith(cacheFirst(req,POL).catch(()=>Response.error()));return}
});
