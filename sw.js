/* Service worker do app Entrelinhas: só funcionamento offline (sem notificações desde a v1.22, D49) */

const CACHE = 'homolog-entrelinhas-v30';
// v1.25: a leitura volta ao Tesseract (D52 revertida); o cache antigo dos modelos de leitura (cerca de 15 MB) é apagado como os outros.
const manter = k => k === CACHE;
const ARQUIVOS = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('homolog-') && !manter(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Só os arquivos do próprio app passam pelo cache; chamadas ao Apps Script e a outros endereços vão direto para a rede.
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== self.location.origin) return;
  e.respondWith(
    fetch(e.request).then(r => { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
