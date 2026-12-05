/* Ancestral Peaks, the installable app: pages come fresh from the network when there is one and from the
   phone when there isn't; images, previews and the free sessions are kept on the phone after the first play. */
const VERSION = 'peaks-app-2026-12-04a';
const MEDIA = 'peaks-media-2026-12-04';   // pictures and free sessions: kept across site updates, so a returning visitor does not download them again (12/4: new name, so phones fetch the new real pictures once)
const SHELL = ['/', '/listen/', '/reading/', '/manifest.webmanifest', '/app/icon-192.png', '/app/icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== MEDIA).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url); if (url.origin !== location.origin) return;
  if (req.headers.has('range')) return;                     // let the browser stream audio and video itself
  const isPage = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (isPage) {
    e.respondWith(fetch(req).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('/'))));
    return;
  }
  if (/\.(?:css|js)$/i.test(url.pathname)) {                 // styles and scripts: always the newest from the network, the phone's copy only offline
    e.respondWith(fetch(req).then(r => { if (r.ok && r.status === 200) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return r; })
      .catch(() => caches.match(req, { ignoreSearch: true })));
    return;
  }
  if (/\.(?:jpg|jpeg|png|webp|svg|woff2)$/i.test(url.pathname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok && r.status === 200) { const kept = keepWhole(req, r.clone()); try { e.waitUntil(kept); } catch (err) {} }
      return r;
    })));
    return;
  }
  if (/\.mp3$/i.test(url.pathname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok && r.status === 200) { const copy = r.clone(); caches.open(MEDIA).then(c => c.put(req, copy)); }
      return r;
    })));
  }
});
/* 11/25: a picture is kept on the phone only when all of it arrived. On a weak signal a download can be cut short, and a
   picture kept that way would show as a thin strip over a black screen on every later visit. Raising VERSION above also
   clears every copy kept before today. */
function keepWhole(req, copy) {
  const want = copy.headers.get('content-encoding') ? 0 : Number(copy.headers.get('content-length')) || 0;
  return copy.blob().then(b => {
    if (!b.size || (want && b.size !== want)) return;
    return caches.open(MEDIA).then(c => c.put(req, new Response(b, { status: 200, headers: copy.headers })));
  }).catch(() => {});
}
