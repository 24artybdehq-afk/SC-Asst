// Minimal offline app-shell cache for Staff Capt Asst.
// Cache-first for same-origin files (the app shell), network passthrough
// for everything else (e.g. Google Fonts). Bump CACHE_NAME to force an
// update after you edit index.html.
const CACHE_NAME = "staff-capt-asst-v1";
const SHELL_FILES = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(SHELL_FILES))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  var url = new URL(event.request.url);
  if (url.origin !== self.location.origin) {
    // Let cross-origin requests (Google Fonts, etc.) go straight to network.
    return;
  }
  event.respondWith(
    caches.match(event.request).then((cached) => {
      var networkFetch = fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            var copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
