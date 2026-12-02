const CACHE='jerd-v6';
const PRECACHE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','vendor/pdf.worker.min.js','vendor/tesseract.min.js','vendor/worker.min.js'];
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>c.addAll(PRECACHE)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET') return;
  if(url.origin===location.origin){
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(resp=>{
      const copy=resp.clone(); caches.open(CACHE).then(c=>c.put(e.request,copy)); return resp;
    })));
    return;
  }
  // CDN (pdf worker, tesseract): cache-first
  if(/jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|tessdata\.projecttesseract\.tech/.test(url.host)){
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(resp=>{
      if(resp.ok){ const copy=resp.clone(); caches.open(CACHE).then(c=>c.put(e.request,copy)); }
      return resp;
    })));
  }
});
