// Crew link offline shell (설계서 §6-3 ①).
// - Built files under /assets/ (hashed names, never change) and fonts: saved copy first.
// - Everything else (pages, sample files, PDF fonts): network first, saved copy only when offline — so the owner's
//   screens never get an old file after a release.
// - `?probe=` requests always go to the network: the app uses them to tell whether it is online.
const CACHE = 'bigc-interior-v2';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) =>
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('bigc-interior-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())),
);
self.addEventListener('message', (e) => {
  const urls = e.data && e.data.cache;
  if (Array.isArray(urls)) e.waitUntil(caches.open(CACHE).then((c) => Promise.all(urls.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})))));
});
const keep = (req, res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); } return res; };
self.addEventListener('fetch', (e) => {
  const r = e.request;
  const u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.searchParams.has('probe')) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then((res) => keep(u.pathname, res)).catch(() => caches.match(u.pathname).then((m) => m || caches.match(self.registration.scope))));
    return;
  }
  if (/\/assets\/|\.woff2?$/.test(u.pathname)) {
    e.respondWith(caches.match(r).then((m) => m || fetch(r).then((res) => keep(r, res))));
    return;
  }
  e.respondWith(fetch(r).then((res) => keep(r, res)).catch(() => caches.match(r).then((m) => m || Response.error())));
});
