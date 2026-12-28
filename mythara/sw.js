/* Kartenladen Mythara: liefert das Spiel aus dem Speicher des Geräts, auch ohne Netz */
const C='mythara',B=new URL('./',self.location).pathname;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
 if(u.origin===self.location.origin&&u.pathname.startsWith(B)){let p=u.pathname.slice(B.length);if(p==='dateien.json'||p==='sw.js'||u.searchParams.has('h'))return;if(!p||q.mode==='navigate')p='index.html';
  e.respondWith((async()=>{const r=await(await caches.open(C)).match(B+p);if(r)return r;return fetch(q)})());return}
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith((async()=>{const c=await caches.open('mythara-schrift'),r=await c.match(q.url);if(r)return r;const n=await fetch(q);if(n.ok||n.type==='opaque')c.put(q.url,n.clone());return n})())});

/* ---------- Der Bote: Nachrichten aufs Handy ----------
   Gehört ans Ende von sw.js (benutzt dessen B). bote.json: Anmeldung dieses Geräts, ziel.json: wohin die angetippte Nachricht führt. Beide liegen in einem eigenen Speicher, den lader.js nicht aufräumt */
const BTC='mythara-bote',BTA=B+'bote.json',BTZ=B+'ziel.json';
/* Jede Nachricht zeigt etwas an, auch eine kaputte: Stille Nachrichten bestraft das iPhone mit dem Ende der Anmeldung */
self.addEventListener('push',e=>{let d={};try{d=e.data?.json()||{}}catch{}
 e.waitUntil(self.registration.showNotification(String(d.t||'Kartenladen Mythara').slice(0,60),{body:String(d.x||'In deinem Laden gibt es etwas Neues.').slice(0,160),icon:B+'i/icon192.png',badge:B+'i/icon192.png',tag:String(d.m||'bote').slice(0,64),lang:'de',data:{u:String(d.u||'')}}))});
/* Angetippt: das Ziel hinlegen, dann die App nach vorn holen oder öffnen. bote.js holt es dort ab */
self.addEventListener('notificationclick',e=>{e.notification.close();const u=e.notification.data?.u||'';
 e.waitUntil((async()=>{try{await(await caches.open(BTC)).put(BTZ,new Response(JSON.stringify({u,at:Date.now()})))}catch{}
  const w=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).find(c=>new URL(c.url).pathname.startsWith(B));
  if(w)try{await w.focus();w.postMessage({bote:1});return}catch{}
  await self.clients.openWindow(B)})())});
/* Das Gerät bekommt eine neue Adresse: beim Boten umziehen, die alte Kennung weist uns aus */
self.addEventListener('pushsubscriptionchange',e=>e.waitUntil((async()=>{const c=await caches.open(BTC),r=await c.match(BTA);if(!r)return;const b=await r.json();if(!b.id||!b.u)return;
 const s=e.newSubscription||await self.registration.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:Uint8Array.from(atob(b.k.replace(/-/g,'+').replace(/_/g,'/')),x=>x.charCodeAt(0))}),a=await fetch(b.u+'/an',{method:'POST',body:JSON.stringify({sub:s,wahl:b.w,id:b.id})});
 if(a.ok)await c.put(BTA,new Response(JSON.stringify({...b,id:(await a.json()).id,e:s.endpoint})))})()));
