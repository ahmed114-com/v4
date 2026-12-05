/* ============================================================
   Service Worker — محصّن: لا يعترض أي رابط خارجي إطلاقاً
   ============================================================ */
const CACHE_NAME = "aetheris-cache-v3";

self.addEventListener("install", (event) => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

self.addEventListener("fetch", (event) => {
  // منع التطبيق المثبت من اعتراض أي رابط خارجي (يُفتح في متصفح Chrome)
  if (new URL(event.request.url).origin !== self.location.origin) return;
  if (event.request.method !== "GET") return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      const network = fetch(event.request)
        .then((response) => {
          try {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          } catch (e) {
            /* تجاهل */
          }
          return response;
        })
        .catch(() => cached);
      return cached || network;
    })
  );
});
