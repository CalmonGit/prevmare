// Service worker do PrevMaré: guarda a página no aparelho para funcionar sem internet.
// Gerado por montar_pwa.py; a versão muda a cada geração e dispara a atualização.
const CACHE = 'prevmare-20261229-005436';
const ARQ = ['index.html', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQ.map(a => new Request(a, { cache: 'reload' })))));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('prevmare-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('message', e => { if (e.data === 'pular') self.skipWaiting(); });
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // links externos vão direto à rede
  const pedido = e.request.mode === 'navigate' ? 'index.html' : e.request;
  // cache primeiro: a página tem 7 MB e não deve baixar de novo a cada abertura.
  // Se o cache sumiu (outro app do mesmo endereço calmongit.github.io pode apagá-lo),
  // a próxima abertura com internet guarda tudo de novo.
  e.respondWith(caches.open(CACHE).then(c => c.match(pedido, { ignoreSearch: true }).then(r => r || fetch(e.request).then(resp => {
    if (resp.ok) c.put(e.request.mode === 'navigate' ? 'index.html' : e.request, resp.clone());
    return resp;
  }))));
});
