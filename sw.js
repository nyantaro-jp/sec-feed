const SHELL="secfeed-shell-v1";
const SHELL_FILES=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png"];

self.addEventListener("install",e=>{
  e.waitUntil(caches.open(SHELL).then(c=>c.addAll(SHELL_FILES)).catch(()=>{}));
  self.skipWaiting();
});

self.addEventListener("activate",e=>{
  e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==SHELL).map(k=>caches.delete(k)))));
  self.clients.claim();
});

self.addEventListener("fetch",e=>{
  const url=new URL(e.request.url);
  // news.json: 常に最新を取りに行き、失敗したらキャッシュ（オフライン時に前回分を表示）
  if(url.pathname.endsWith("news.json")){
    e.respondWith(
      fetch(e.request).then(r=>{
        const copy=r.clone();
        caches.open(SHELL).then(c=>c.put(e.request,copy));
        return r;
      }).catch(()=>caches.match(e.request))
    );
    return;
  }
  // それ以外（アプリの見た目）: キャッシュ優先
  e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)));
});
