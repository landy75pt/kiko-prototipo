// Kiko: funciona sem rede depois da primeira visita. Mudar VERSAO a cada publicação.
const VERSAO = 'kiko-v48';
const BASE = ['./','index.html','app.css?v=48','app.js?v=48','i18n.js?v=48','historias.js?v=48','criar.js?v=48','manifest.webmanifest','icons/icon-192.png','icons/icon-180.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(VERSAO).then(c => c.addAll(BASE))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const url = new URL(r.url);
  if (/\/audio\/.*\.mp3/.test(url.pathname) && !/caixinha\.mp3/.test(url.pathname)) return; // vozes gravadas: direto da rede (pedidos por partes)
  const imagem = /\/img\/|fonts\.g/.test(url.href);
  if (imagem) { // imagens e letras: da cache primeiro
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { const c = res.clone(); caches.open(VERSAO).then(k => k.put(r, c)); return res; })));
  } else if (url.origin === location.origin) { // páginas e código: rede primeiro, cache se não houver rede
    e.respondWith(fetch(r).then(res => { const c = res.clone(); caches.open(VERSAO).then(k => k.put(r, c)); return res; }).catch(() => caches.match(r)));
  }
});
