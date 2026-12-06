/* BM Construcción · actualización web y modo sin conexión */
const CACHE = "bm-construccion-v3.0.1";
const SCOPE = self.registration.scope;
const CORE = ["./","./index.html","./styles.css","./app.js","./calculations.js","./manifest.json","./icon.svg","./icon-192.png","./icon-512.png","./privacidad.html","./terminos.html","./fuentes.html"]
  .map(path => new URL(path, SCOPE).href);
const SUPPORTED = new Set(CORE);
self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache =>
    cache.addAll(CORE.map(url => new Request(url, {cache: "reload"})))
  ).then(() => self.skipWaiting()));
});
self.addEventListener("activate", event => {
  event.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(key => key.startsWith("bm-construccion-") && key !== CACHE).map(key => caches.delete(key)))
  ).then(() => self.clients.claim()));
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  url.search = "";
  url.hash = ""; // Los accesos a calculadoras usan hashes como #hierro.
  if (!SUPPORTED.has(url.href)) return;
  event.respondWith((async () => {
    try {
      const response = await fetch(event.request, {cache: "no-cache"});
      if (response.ok) {
        const copy = response.clone();
        try { await (await caches.open(CACHE)).put(url.href, copy); } catch (_) {}
      }
      return response;
    } catch (_) {
      const cache = await caches.open(CACHE);
      const saved = await cache.match(url.href);
      return saved || Response.error();
    }
  })());
});
