// Scope is /Urban-Main/lab/ only. Never cache the main app, API requests,
// visitor-specific data, QR parameters, or responses from other origins.
const prefix = "urban-main-drill-shell-";
const version = prefix + "1";
const files = ["./", "demo.js", "../app/urban.css", "../app/campus.css"].map(
  (path) => new URL(path, self.location.href).href,
);
const indexPage = new URL("index.html", self.location.href).href;
self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(version);
      await cache.addAll(
        files.map((url) => new Request(url, { cache: "reload" })),
      );
      await self.skipWaiting();
    })(),
  );
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith(prefix) && k !== version)
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  url.hash = "";
  const key = url.href === indexPage ? files[0] : url.href;
  if (!files.includes(key)) return;
  event.respondWith(
    (async () => {
      let response;
      try {
        response = await fetch(request, { cache: "no-cache" });
      } catch {}
      if (response?.ok && !response.redirected) {
        try {
          const cache = await caches.open(version);
          await cache.put(key, response.clone());
        } catch {}
        return response;
      }
      return (
        (await caches.match(key, { cacheName: version })) ||
        response ||
        Response.error()
      );
    })(),
  );
});
