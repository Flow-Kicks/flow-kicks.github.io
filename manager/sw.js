/* Service worker del Flow Kicks Manager: abre rápido y funciona aunque la señal sea mala.
   Los datos (Supabase) nunca se guardan acá: siempre se piden en vivo.
   La página se pide siempre primero a internet (así cada versión nueva se ve al abrir la app);
   los archivos llevan la versión en el nombre (?v=…), por eso nunca se mezcla una versión vieja con una nueva. */
const V = "20261222202104";
const CACHE = "fk-manager-" + V;
const SHELL = ["./", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./assets/manager.js?v=" + V, "./assets/manager.css?v=" + V];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;           /* base de datos, fotos y CDNs: directo */
  if (e.request.mode === "navigate") {
    e.respondWith(fetch(e.request, { cache: "no-store" }).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((x) => x.put("./", c)); } return r; })
      .catch(() => caches.match("./").then((r) => r || Response.error())));
    return;
  }
  if (/\/assets\//.test(u.pathname) || /\/icons\//.test(u.pathname)) e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); } return r; })));
});
self.addEventListener("notificationclick", (e) => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: "window" }).then((l) => (l[0] ? l[0].focus() : self.clients.openWindow("./")))); });
