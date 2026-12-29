// Keeps the whole game on the phone, one version at a time. Built into dist/sw.js by scripts/build-sw.mjs.
// Every file comes from the version that is running, so old and new files never mix. A new version loads beside it
// and waits until the player presses the update button, or until the app is closed.
const PREFIX = 'keyfall-'; // other sites share this address (github.io), so only our own caches are touched
const CACHE = PREFIX + '__HASH__';
const FILES = __FILES__; // name -> sha256, so a file left over from another version is never saved as part of this one

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(Object.entries(FILES).map(([f, integrity]) => new Request(f, { cache: 'reload', integrity })))));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIX) && k !== CACHE).map((k) => caches.delete(k)))));
});

self.addEventListener('message', (e) => { if (e.data === 'use-now') self.skipWaiting(); });

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || !url.href.startsWith(self.registration.scope)) return;
  const path = './' + url.href.slice(self.registration.scope.length).split(/[?#]/)[0];
  const file = path === './' ? './index.html' : path;
  if (!Object.hasOwn(FILES, file)) return; // for example, the model that turns recordings into notes: from the network
  e.respondWith(caches.open(CACHE).then((c) => c.match(file, { ignoreVary: true })).then((r) => r || fetch(e.request)));
});
