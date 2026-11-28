/* Hollowbell: serve sempre la versione più recente dalla rete; la copia in memoria è solo una riserva se manca la connessione. */
const MEM = "hollowbell-1";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(MEM).then(c => c.addAll(["./", "icona-192.png", "icona-512.png", "manifest.webmanifest"]).catch(() => {}))); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== MEM).map(n => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !u.pathname.startsWith(new URL("./", location).pathname)) return;
  e.respondWith(fetch(e.request, { cache: "no-store" }).then(r => { if (r.ok && !u.search) { const copia = r.clone(); caches.open(MEM).then(c => c.put(e.request, copia)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("./"))));
});

self.addEventListener("notificationclick", e => { e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(l => { for (const c of l) if ("focus" in c) return c.focus(); return self.clients.openWindow("./"); })); });
