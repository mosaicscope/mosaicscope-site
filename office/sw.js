// Keeps a copy of the app on the device: it opens at once, and without a connection.
// VERSION and FILES are written by evolve/office-shell.mjs.
const VERSION = "58d04b3a4555";
const FILES = ["./","office.css","app.webmanifest","lang/words.txt","lang/common.txt","lang/pairs.txt","lang/misspellings.txt","acacia.js","ai.js","assist.js","autoref.js","brain.js","calendar.js","charts.js","cloud.js","coach.js","collab.js","compose.js","convert.js","correct.js","correct.worker.js","data.js","factcheck.js","formats.js","formula.js","grocery.js","handoff.js","landing.js","languagetool.js","library.js","llm.worker.js","mail.js","mailrules.js","main.js","memory.js","mime.js","mind.js","model.js","nudge.js","offline.js","ooxml.js","pdftools.js","phrases.js","plain.js","premium-cal-time.js","premium-cal.js","premium-charts.js","premium-kit.js","premium-list.js","premium-mail.js","premium-math.js","premium-pdf-pages.js","premium-pdf.js","premium-risk.js","premium-sheet-more.js","premium-sheet.js","premium-slides.js","premium-table.js","premium-text.js","premium-write.js","premium.js","read.js","research.js","review.js","rules.js","sanitize.js","scrub.js","sheet-extras.js","sheets.js","sheetx.js","skills.js","slide-extras.js","slides.js","smart.js","store.js","studio.js","templates.js","tools.js","typing.js","ui.js","understand.js","write-extras.js","write.js","writing.js","zip.js"];
const NAME = "office-" + VERSION;

addEventListener("install", (e) => e.waitUntil(caches.open(NAME).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" }))))));
addEventListener("activate", (e) => e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith("office-") && k !== NAME).map((k) => caches.delete(k)))).then(() => clients.claim())));
addEventListener("message", (e) => e.data === "update" && skipWaiting());
addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // only the app's own files; your searches, sync and models go straight to the network
  if (e.request.method !== "GET" || url.origin !== location.origin || !url.pathname.startsWith(new URL("./", location.href).pathname)) return;
  e.respondWith(caches.open(NAME).then(async (cache) => {
    const kept = await cache.match(e.request, { ignoreSearch: e.request.mode === "navigate" });
    if (kept) return kept;
    const fresh = await fetch(e.request);
    if (fresh.ok) cache.put(e.request, fresh.clone());
    return fresh;
  }));
});
