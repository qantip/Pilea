// Offline support: the whole app is served from one cache, so files of two versions never mix.
// Change the cache version with every release, otherwise nobody gets it.
importScripts('questions.js');
const PREFIX = 'pilea-';
const CACHE = PREFIX + 'v4';
const FONTS = ['sans-latin-300', 'sans-latin-400', 'sans-latin-600', 'sans-latin-ext-300', 'sans-latin-ext-400', 'sans-latin-ext-600', 'mono-latin-400', 'mono-latin-ext-400'];
const SHELL = ['./', 'index.html', 'styles.css', 'questions.js', 'srs.js', 'exam.js', 'backup.js', 'app.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
  ...FONTS.map(f => `fonts/ibm-plex-${f}-normal.woff2`),
  ...new Set(QUESTIONS.items.filter(q => q.img).map(q => `images/${q.img}.webp`))];

self.addEventListener('install', e => {
  self.skipWaiting(); // the next page load is already the new version
  // cache: 'reload' skips the browser's own cache, which may still hold the previous release
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(url => new Request(url, { cache: 'reload' })))));
});
// Other apps on the same address keep their caches.
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fetch(e.request)));
});
