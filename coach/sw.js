/* l'appli a déménagé : ce gardien se retire */
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('coach-')).map(n=>caches.delete(n)))).then(()=>self.registration.unregister())));
