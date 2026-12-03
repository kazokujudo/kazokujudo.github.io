// Kazoku Judô — service worker v12
// Arquivos do app: busca na rede primeiro (atualizações aparecem logo) e usa o cache sem internet.
// Biblioteca da nuvem (CDN): cache primeiro. Dados do Supabase: nunca passam pelo cache.
const CACHE='kazoku-v18';
const ASSETS=['./','./index.html','./manifest.webmanifest','./config.js','./assets/icon-192.png','./assets/icon-512.png','./assets/arte-judo.webp','./assets/arte-torii.webp'];
const CDN='https://cdn.jsdelivr.net/';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>Promise.all(ASSETS.map(a=>c.add(a).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const req=e.request;
  if(req.method!=='GET') return;
  const url=new URL(req.url);
  if(url.href.startsWith(CDN)){
    e.respondWith(caches.match(req).then(c=>c||fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(ca=>ca.put(req,cp))}return r})));
    return;
  }
  if(url.origin!==self.location.origin) return; // Supabase e outros: direto na rede
  e.respondWith(fetch(req).then(r=>{if(r.ok){const cp=r.clone();caches.open(CACHE).then(ca=>ca.put(req,cp))}return r}).catch(()=>caches.match(req,{ignoreSearch:true}).then(c=>c||caches.match('./index.html'))));
});
