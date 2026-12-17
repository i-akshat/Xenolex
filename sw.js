// Bump this whenever a deployed shell asset changes so installed clients
// discard the previous offline copy instead of keeping stale UI.
const CACHE='xenolex-v17';
const FILES=['./','index.html','style.css','app.js','manifest.json','icon.svg','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png','lib/three.min.js','lib/gsap.min.js','lib/ScrollTrigger.min.js','lib/lenis.min.js','lib/text-chunks.js','lib/translation-client.js'];

self.addEventListener('install',event=>event.waitUntil(
  caches.open(CACHE).then(cache=>cache.addAll(FILES)).then(()=>self.skipWaiting())
));

self.addEventListener('activate',event=>event.waitUntil(
  caches.keys()
    .then(keys=>Promise.all(keys.filter(key=>key.startsWith('xenolex-')&&key!==CACHE).map(key=>caches.delete(key))))
    .then(()=>self.clients.claim())
));

self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET'||event.request.url.includes('/api/'))return;
  event.respondWith(caches.match(event.request).then(response=>response||fetch(event.request)));
});
