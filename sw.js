// Offline support: serve cached files first, refresh the cache in the background. Change the cache name with every release.
importScripts('questions.js');
const PREFIX = 'pilea-';
const CACHE = PREFIX + 'v3';
const FONTS = ['sans-latin-300', 'sans-latin-400', 'sans-latin-600', 'sans-latin-ext-300', 'sans-latin-ext-400', 'sans-latin-ext-600', 'mono-latin-400', 'mono-latin-ext-400'];
const SHELL = ['./', 'index.html', 'styles.css', 'questions.js', 'srs.js', 'exam.js', 'backup.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  ...FONTS.map(f => `fonts/ibm-plex-${f}-normal.woff2`),
  ...new Set(QUESTIONS.items.filter(q => q.img).map(q => `images/${q.img}.webp`))];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))));
// Other apps on the same address keep their caches.
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const cache = caches.open(CACHE);
  const net = fetch(e.request).then(async r => { if (r.ok) await (await cache).put(e.request, r.clone()); return r; });
  e.waitUntil(net.catch(() => {}));
  e.respondWith(cache.then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || net));
});
