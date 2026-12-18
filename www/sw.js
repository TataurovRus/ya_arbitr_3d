/* Ya-Arbitr 3D Offline Service Worker (v2.0.0 — Broadcast Stadium & Mixamo) */
const CACHE_NAME = "ya-arbitr-3d-cache-v2.0.0";
const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./episodes-3d.js",
  "./three-bundle.js",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./models/player.fbx",
  "./models/run.fbx",
  "./models/idle.fbx",
  "./models/kick.fbx",
  "./models/slide.fbx",
  "./models/fall.fbx",
  "./models/dive.fbx"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => Promise.allSettled(PRECACHE_URLS.map(u => cache.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith("/")) {
    event.respondWith(
      fetch(req).then(res => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy));
        }
        return res;
      }).catch(() => caches.match(req).then(r => r || caches.match("./index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(cached => cached || fetch(req).then(res => {
      if (res && res.ok) {
        const copy = res.clone();
        caches.open(CACHE_NAME).then(c => c.put(req, copy));
      }
      return res;
    }))
  );
});
