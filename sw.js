/* Popeyes Work Tracker service worker: app shell works offline after the first visit.
   Bump VERSION whenever you deploy a new index.html so phones pick it up.
   Supabase API calls (*.supabase.co) are never cached: only the app files, fonts and the pinned auth library. */
const VERSION='wt-v2',SHELL=['./','index.html','supabase-config.js','supabase-sync.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/icon-maskable-512.png','icons/apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(VERSION).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==VERSION).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const q=e.request;if(q.method!=='GET')return;
 const u=new URL(q.url);
 if(q.mode==='navigate'){            /* page: network first (fresh updates), cached copy when offline */
  e.respondWith(fetch(q).then(r=>{const c=r.clone();caches.open(VERSION).then(k=>k.put('index.html',c));return r}).catch(()=>caches.match('index.html')));return}
 if(u.origin===location.origin||u.hostname==='fonts.googleapis.com'||u.hostname==='fonts.gstatic.com'||u.hostname==='cdn.jsdelivr.net'){   /* assets + fonts + pinned supabase-js: cached copy first, refresh in background */
  e.respondWith(caches.match(q).then(h=>{const n=fetch(q).then(r=>{if(r&&(r.ok||r.type==='opaque')){const c=r.clone();caches.open(VERSION).then(k=>k.put(q,c))}return r}).catch(()=>h);return h||n}))}
});
