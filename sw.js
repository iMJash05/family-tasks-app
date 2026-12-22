// Family Tasks service worker: makes the app open instantly and work as a home-screen app.
// Pages: network first (always fresh), cache as offline fallback. Built assets: cache first (hashed names).
// Supabase API calls (other origin) are never touched.
const CACHE = 'ft-v3';   // bump when icons or other fixed-name files change
const BASE = new URL(self.registration.scope).pathname;           // "/" or "/family-tasks-app/"
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll([BASE, BASE + 'manifest.webmanifest', BASE + 'icon-192.png']))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    // no-cache: always ask the server for the latest page (GitHub Pages lets browsers reuse it for 10 min)
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(BASE, c)); return r; })
      .catch(() => caches.match(BASE)));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(r => {
    if (r.ok && (u.pathname.includes('/assets/') || u.pathname.endsWith('.png'))) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); }
    return r;
  })));
});
