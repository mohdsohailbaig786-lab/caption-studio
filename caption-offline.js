'use strict';
const cacheName='caption-studio-offline-v1';
const base=new URL(self.registration.scope);
const shell=new URL('index.html',base).href;
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(cacheName);await c.addAll([shell,new URL('fonts/fonts.css',base),new URL('fonts/manifest.json',base)].map(String));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();for(const key of await caches.keys())if(key.startsWith('caption-studio-offline-')&&key!==cacheName)await caches.delete(key)})()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==base.origin||!u.pathname.startsWith(base.pathname))return;const rel=u.pathname.slice(base.pathname.length);const nav=r.mode==='navigate'&&(rel===''||rel==='index.html');if(!nav&&!/^(fonts|vendor)\//.test(rel))return;e.respondWith((async()=>{const c=await caches.open(cacheName);if(!nav){const cached=await c.match(r);if(cached)return cached}try{const res=await fetch(r);if(res.ok&&res.status===200)await c.put(nav?shell:r,res.clone()).catch(()=>{});return res}catch(err){const previous=await c.match(nav?shell:r);if(previous)return previous;throw err}})())});
