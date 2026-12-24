const CACHE = "sdc-christmas-v1-8-5-a";
const CORE = ["./", "./index.html", "./styles.css", "./app.js", "./manifest.webmanifest", "./assets/sdc-original-transparent.png", "./assets/sdc-christmas-hero.webp", "./assets/sdc-christmas-icon-192.png", "./assets/sdc-christmas-icon-512.png", "./assets/santa-scroll-3d.webp", ...Array.from({length:9},(_,i)=>`./assets/cinema/frame-${String(i+1).padStart(2,"0")}.webp`), ...Array.from({length:9},(_,i)=>`./assets/cinema/animation-02/frame-${String(i+1).padStart(2,"0")}.webp`), ...Array.from({length:9},(_,i)=>`./assets/cinema/animation-03/frame-${String(i+1).padStart(2,"0")}.webp`)];
self.addEventListener("install", event => { event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(CORE)).then(()=>self.skipWaiting())); });
self.addEventListener("activate", event => { event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())); });
self.addEventListener("message", event => { if(event.data === "SKIP_WAITING") self.skipWaiting(); });
self.addEventListener("fetch", event => {
 const req=event.request;if(req.method!=="GET"||new URL(req.url).origin!==self.location.origin)return;
 const url=new URL(req.url),isDoc=req.mode==="navigate"||/\\.(html|js|css|webmanifest)$/.test(url.pathname);
 if(isDoc){event.respondWith(fetch(req,{cache:"no-store"}).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(req,copy));}return response;}).catch(()=>caches.match(req).then(hit=>hit||caches.match("./index.html"))));return;}
 event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(response=>{if(response.ok){const copy=response.clone();caches.open(CACHE).then(cache=>cache.put(req,copy));}return response;})));
});
