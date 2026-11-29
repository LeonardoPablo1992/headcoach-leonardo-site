/* App de atletas: siempre intenta la versión más nueva; si no hay señal, abre la última guardada.
   Nunca guarda datos de Supabase (sesiones, planes, registros). */
const CACHE = 'atletas-app-v2';
const SHELL = ['/atletas/', '/atletas/supabase.js', '/atletas/manifest.webmanifest',
  '/atletas/app/icon-192.png', '/atletas/app/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET') return;
  if (url.origin !== location.origin) return;                 // supabase.co, fuentes, videos: directo
  if (url.pathname.startsWith('/sb/')) return;                // respaldo de Supabase: nunca en caché
  if (!url.pathname.startsWith('/atletas/')) return;
  e.respondWith(
    fetch(req).then(res => {
      if (res.ok && (req.mode === 'navigate' || SHELL.includes(url.pathname))) {
        const copy = res.clone(); caches.open(CACHE).then(c => c.put(req.mode === 'navigate' ? '/atletas/' : req, copy));
      }
      return res;
    }).catch(() => caches.match(req.mode === 'navigate' ? '/atletas/' : req, { ignoreSearch: true }))
  );
});
