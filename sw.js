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

/* avvisi a gioco chiuso: l'arbitro manda un segnale vuoto, il testo si chiede a lui */
const ARBITRO = "https://hollowbell-arbitro.toskurim.workers.dev";
self.addEventListener("push", e => { e.waitUntil((async () => {
  let testo = "Tocca a te!", tag = "hb";
  try { const s = await self.registration.pushManager.getSubscription();
    if (s) { const h = [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s.endpoint)))].map(x => x.toString(16).padStart(2, "0")).join("");
      const r = await fetch(ARBITRO + "/attesa?e=" + h, { cache: "no-store" }); if (r.ok) { const d = await r.json(); if (d.testo) testo = d.testo; if (d.tag) tag = d.tag; } } } catch (_) {}
  const l = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
  if (l.some(c => c.visibilityState === "visible")) return;   // il gioco e' aperto e in vista: ci pensa lui
  await self.registration.showNotification("Hollowbell", { body: testo, tag, icon: "icona-192.png", badge: "icona-192.png", renotify: true });
})()); });
