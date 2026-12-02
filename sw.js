const CACHE='jerd-v7';
const CORE=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png','vendor/pdf.worker.min.js','vendor/tesseract.min.js','vendor/worker.min.js'];
const BIG=['vendor/tesseract-core-simd-lstm.wasm.js','vendor/tesseract-core-lstm.wasm.js','vendor/eng.traineddata.gz'];
async function warm(){
  const c=await caches.open(CACHE);
  for(const u of BIG){ try{ if(!(await c.match(u))){ const r=await fetch(u,{cache:'reload'}); if(r.ok) await c.put(u,r); } }catch(e){} }
}
self.addEventListener('install',e=>{
  e.waitUntil(caches.open(CACHE).then(c=>Promise.all(CORE.map(u=>fetch(u,{cache:'reload'}).then(r=>{ if(!r.ok) throw new Error(u); return c.put(u,r); })))).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
  warm();
});
self.addEventListener('message',e=>{ if(e.data==='warm') e.waitUntil(warm()); });
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  if(e.request.method!=='GET') return;
  if(url.origin===location.origin){
    e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).then(resp=>{
      if(resp.ok){ const copy=resp.clone(); caches.open(CACHE).then(c=>c.put(e.request,copy)); }
      return resp;
    }).catch(()=>e.request.mode==='navigate'?caches.match('index.html'):Response.error())));
    return;
  }
  if(/jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|tessdata\.projecttesseract\.tech/.test(url.host)){
    e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request).then(resp=>{
      if(resp.ok){ const copy=resp.clone(); caches.open(CACHE).then(c=>c.put(e.request,copy)); }
      return resp;
    })));
  }
});
