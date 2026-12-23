const VERSION='wt-v23',SHELL=['./','index.html','styles.css','fonts.css','init.js','custom.js','assets.js','notes.js','app.js','fixes.js','fixes.css','spot-art.webp','supabase-config.js','supabase-sync.js','manifest.webmanifest','icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const q=e.request;if(q.method!=='GET')return;
 const u=new URL(q.url);
 if(q.mode==='navigate'){
  e.respondWith(fetch(q).then(r=>{const c=r.clone();caches.open(VERSION).then(k=>k.put('index.html',c));return r}).catch(()=>caches.match('index.html')));return}
 if(u.origin===location.origin||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'||u.hostname==='cdn.jsdelivr.net'){
  e.respondWith(caches.match(q).then(h=>{const n=fetch(q).then(r=>{if(r&&(r.ok||r.type==='opaque')){const c=r.clone();caches.open(VERSION).then(k=>k.put(q,c))}return r}).catch(()=>h);return h||n}))}
});
