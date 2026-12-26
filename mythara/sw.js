/* Kartenladen Mythara: liefert das Spiel aus dem Speicher des Geräts, auch ohne Netz */
const C='mythara',B=new URL('./',self.location).pathname;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
 if(u.origin===self.location.origin&&u.pathname.startsWith(B)){let p=u.pathname.slice(B.length);if(p==='dateien.json'||p==='sw.js'||u.searchParams.has('h'))return;if(!p||q.mode==='navigate')p='index.html';
  e.respondWith((async()=>{const r=await(await caches.open(C)).match(B+p);if(r)return r;return fetch(q)})());return}
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith((async()=>{const c=await caches.open('mythara-schrift'),r=await c.match(q.url);if(r)return r;const n=await fetch(q);if(n.ok||n.type==='opaque')c.put(q.url,n.clone());return n})())});
