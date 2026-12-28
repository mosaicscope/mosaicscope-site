// Lets Smoses install like an app and open offline. Network first, so updates show straight away.
const CACHE = "smoses-v13";
const SHELL = ["./", "account.js", "ai-voice.js", "ai-worker.js", "app.js", "ask.js", "bench-worker.js", "bench.js", "brain-worker.js", "brain.js", "calc.js", "camera.js", "companion.js", "dict.js", "digest.js", "engine.js", "google.js", "lib/feeds.js", "update.js", "touch.css", "watch.js", "speaker.js", "orqify.js", "log.js", "mood.js", "rest.js", "scene.js", "schedule.js", "setup.js", "voice.js", "wiki.js", "app.css", "textures/aluminium.webp", "textures/gunmetal.webp", "textures/spun.webp", "pictures/voices.png", "pictures/clocks.webp", "icon.svg", "icon-192.png", "manifest.webmanifest"];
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
