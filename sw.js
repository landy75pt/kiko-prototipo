// Kiko: funciona sem rede depois da primeira visita. Mudar VERSAO a cada publicação.
const VERSAO = 'kiko-3.7.0';
const BASE = ['./','index.html','app.css?v=23','app.js?v=23','i18n.js?v=23','historias.js?v=23','manifest.webmanifest','icons/icon-192.png','icons/icon-180.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(VERSAO).then(c => c.addAll(BASE))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const url = new URL(r.url);
  const imagem = /\/img\/|fonts\.g/.test(url.href);
  if (imagem) { // imagens e letras: da cache primeiro
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const c = res.clone(); caches.open(VERSAO).then(k => k.put(r, c)); return res; })));
  } else if (url.origin === location.origin) { // páginas e código: rede primeiro, cache se não houver rede
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(VERSAO).then(k => k.put(r, c)); return res; }).catch(() => caches.match(r)));
  }
});
