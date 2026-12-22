const CACHE_NAME = 'dose-certa-v19';
const APP_SHELL = ['./', './index.html','./config.js','./account.js','./account.css','./ui.css','./tracking.css','./tracking.js','./journey.css','./journey.js','./update.js','./update.css','./feed.js','./feed.css','./ocr/tesseract.min.js','./ocr/worker.min.js','./ocr/tesseract-core-lstm.wasm.js','./ocr/por.traineddata.gz','./king.css','./icons/king.webp','./icons/king-poses.webp','./icons/capa.png', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/logo-dose-certa.svg', './profissionais.json'];
self.addEventListener('install', event => event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', event => event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key=>key.startsWith('dose-certa-') && key!==CACHE_NAME).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch', event => {
  const req=event.request;
  if(req.method!=='GET'||new URL(req.url).origin!==self.location.origin)return;
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE_NAME);
    try {
      const response=await fetch(req);
      if(response.ok) await cache.put(req,response.clone());
      return response;
    } catch(e) {
      const cached=await cache.match(req);
      if(cached)return cached;
      if(req.mode==='navigate')return (await cache.match('./index.html'))||Response.error();
      return Response.error();
    }
  })());
});
self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{
    const inScope=list.find(c=>c.url.startsWith(self.registration.scope));
    return inScope?inScope.focus():clients.openWindow('./index.html');
  }));
});
