const CACHE_NAME = 'dose-certa-v21';
const APP_SHELL = ["./", "./account.css?v=21", "./account.js?v=21", "./config.js?v=21", "./dose-v21-192.png", "./dose-v21-512.png", "./dose-v21-adaptativo.png", "./feed.css", "./feed.js?v=21", "./index.html", "./journey.css", "./journey.js?v=21", "./king.css?v=21", "./manifest.webmanifest", "./poppins-latin-400-normal.woff2", "./poppins-latin-500-normal.woff2", "./poppins-latin-600-normal.woff2", "./poppins-latin-700-normal.woff2", "./poppins-latin-800-normal.woff2", "./por.traineddata.gz", "./profissionais.json", "./tesseract-core-lstm.wasm.js", "./tesseract.min.js", "./tracking.css", "./tracking.js?v=21", "./ui.css", "./update.css", "./update.js?v=21", "./v21-king-poses.webp", "./v21-king.webp", "./v21-logo-dose-certa.svg", "./worker.min.js", "./capa-v21.png"];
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