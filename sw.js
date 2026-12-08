// Guarda la app para que abra rápido y sin señal; los datos siempre van a Apps Script.
const CACHE = "finanzas-v101";
const SHELL = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE && x !== "finanzas-logos").map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  // Logos oficiales de bancos e inversiones: se guardan para verlos aunque no haya señal
  if (e.request.method === "GET" && ((u.hostname === "www.google.com" && u.pathname === "/s2/favicons") || u.hostname === "icons.duckduckgo.com")) {
    e.respondWith(caches.open("finanzas-logos").then(c => c.match(e.request).then(h => h || fetch(e.request).then(r => { c.put(e.request, r.clone()); return r; }))));
    return;
  }
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request,{cache:"no-store"}).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
