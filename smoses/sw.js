// Lets Smoses install like an app and open offline. Network first, so updates show straight away.
const CACHE = "smoses-v2";
const SHELL = ["./", "app.css", "app.js", "engine.js", "voice.js", "ai-voice.js", "ai-worker.js", "camera.js", "digest.js", "account.js", "wiki.js", "textures/aluminium.webp", "textures/gunmetal.webp", "textures/spun.webp", "icon.svg", "icon-192.png", "manifest.webmanifest"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith("smoses-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.includes("/api/")) return;
  e.respondWith(fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match(e.request).then((r) => r || caches.match("./"))));
});
