import { rate, timeLeft, merge, confidence } from "./lib/deals.js";

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids.filter(Boolean)); return n; };
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage is full or off */ } };
const dollars = (v) => `$${v.toLocaleString("en-NZ", { maximumFractionDigits: 2 })}`;
const safe = (u) => (/^https:\/\//.test(u || "") ? u : "");

let server = { items: {}, health: {} }, mine = load("smoses-deals-mine", { items: {} }), shown = 40, alerts = load("smoses-deals-alerts", false);

const open = new Set();
let targets = load("smoses-deals-targets", {});
const svg = (tag, attrs, text) => { const n = document.createElementNS("http://www.w3.org/2000/svg", tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text) n.textContent = text; return n; };
const shortDay = (t) => new Date(t).toLocaleDateString("en-NZ", { day: "numeric", month: "short" });

// The price over time as one smooth curve. It flattens at every point, so it never dips below or rises above a real price.
function curve(d) {
  const points = (d.hist || []).filter((h) => h[1]).map(([day, price]) => [Date.parse(day), price]);
  if (!points.length) return null;
  points.push([Math.max(d.seen || Date.now(), points[points.length - 1][0] + 864e5), d.price]);
  const prices = points.map((p) => p[1]).concat(d.was || []), low = Math.min(...prices), high = Math.max(...prices);
  const t0 = points[0][0], t1 = points[points.length - 1][0], x = (t) => 56 + ((t - t0) / (t1 - t0 || 1)) * 530, y = (p) => 16 + (1 - (p - low) / (high - low || 1)) * 108;
  let path = `M${x(points[0][0])} ${y(points[0][1])}`;
  for (let i = 1; i < points.length; i++) { const a = x(points[i - 1][0]), b = x(points[i][0]), mid = (a + b) / 2; path += `C${mid} ${y(points[i - 1][1])} ${mid} ${y(points[i][1])} ${b} ${y(points[i][1])}`; }
  const chart = svg("svg", { viewBox: "0 0 600 148", class: "chart", role: "img", "aria-label": `Price from ${shortDay(t0)} to now: lowest ${dollars(Math.min(...points.map((p) => p[1])))}, now ${dollars(d.price)}` });
  chart.append(svg("path", { d: `${path}L${x(t1)} 128L${x(t0)} 128Z`, class: "chart__fill" }), svg("path", { d: path, class: "chart__line" }));
  if (d.was) chart.append(svg("line", { x1: 56, x2: 586, y1: y(d.was), y2: y(d.was), class: "chart__was" }), svg("text", { x: 586, y: y(d.was) - 4, "text-anchor": "end" }, `"was" ${dollars(d.was)}`));
  for (const [t, p] of points) chart.append(svg("circle", { cx: x(t), cy: y(p), r: 3.5, class: "chart__dot" }));
  chart.append(svg("text", { x: 4, y: y(high) + 4 }, dollars(high)), low !== high ? svg("text", { x: 4, y: y(low) + 4 }, dollars(low)) : "", svg("text", { x: 56, y: 144 }, shortDay(t0)), svg("text", { x: 586, y: 144, "text-anchor": "end" }, "now"));
  return chart;
}

function priceBox(d, r, index) {
  const box = el("details", { className: "deal__more", open: open.has(d.id) }, el("summary", { textContent: `Why Smoses says “${r.word}” — see the chart` }));
  const fill = () => {
    if (box.childElementCount > 1) return;
    const shops = new Map();
    for (const m of models(d.title)) for (const o of index.get(m) || []) if (o.price && (!shops.has(o.shop) || o.price < shops.get(o.shop).price)) shops.set(o.shop, o);
    const input = el("input", { type: "number", min: "1", step: "1", value: targets[d.id] || "", id: `t-${d.id}` });
    input.onchange = () => { if (globalThis.Notification?.permission === "default") Notification.requestPermission(); if (Number(input.value) > 0) targets[d.id] = Number(input.value); else delete targets[d.id]; save("smoses-deals-targets", targets); };
    box.append(el("div", {}, el("p", { className: "deal__why deal__trust", textContent: r.trust.text }), curve(d),
      (d.hist || []).length < 2 ? el("p", { className: "deal__why", textContent: `Smoses has watched this since ${shortDay(d.first)}. The curve grows each time the price changes.` }) : null,
      shops.size > 1 ? el("ul", { className: "deal__shops" }, ...[...shops.values()].sort((a, b) => a.price - b.price).map((o) => el("li", {}, el("a", { href: safe(o.url), target: "_blank", rel: "noopener", textContent: o.shop }), el("b", { textContent: dollars(o.price) })))) : null,
      el("label", { className: "pick", htmlFor: `t-${d.id}` }, "Tell me if it drops to $", input)));
  };
  box.addEventListener("toggle", () => { if (box.open) { open.add(d.id); fill(); } else open.delete(d.id); });
  if (box.open) fill();
  return box;
}

// The model-like words in a title (letters and digits together) are what make two listings the same product.
// What counts as tech and electronics, and what is never worth showing. Without this the feed is full of app-store and shop filler.
const TECH = /\b(laptops?|notebooks?|desktops?|computers?|pc|monitors?|tvs?|televisions?|projectors?|head(phones|sets?)|earbuds?|earphones?|speakers?|soundbars?|subwoofers?|(smart)?phones?|iphone|galaxy|pixel|tablets?|ipad|cameras?|drones?|gpu|graphics card|rtx|radeon|gtx|cpu|processors?|ryzen|motherboards?|ssd|nvme|hard drive|ddr[45]|routers?|mesh|wi-?fi|keyboards?|mouse|mice|webcams?|microphones?|consoles?|playstation|ps5|xbox|nintendo|switch 2|steam deck|printers?|smart ?watch(es)?|power ?banks?|chargers?|usb|hdmi|dock|oled|qled|4k)\b/i;
const JUNK = /\b(app store|google play|in-app|ebooks?|courses?|subscription|lifetime|vinyl|funko|plush|toys?|t-shirt|hoodie|gift ?card|poster|mug)\b/i;
const relevant = (d) => d.via === "your page" || (TECH.test(`${d.title} ${d.kind || ""}`) && !JUNK.test(d.title));
// commas mean "any of these"; spaces mean "all of these words"
const wanted = (text) => text.toLowerCase().split(",").map((g) => g.trim().split(/\s+/).filter(Boolean)).filter((g) => g.length);

const models = (t) => (t.toLowerCase().match(/[a-z0-9-]{4,}/g) || []).filter((w) => /\d/.test(w) && /[a-z]/.test(w) && !/^\d+(gb|tb|hz|mm|cm|inch|w|v|k|p|pack)$/.test(w));
const everything = () => Object.values({ ...server.items, ...mine.items }).filter((d) => !(d.ends && d.ends < Date.now()));

function elsewhere(d, index) {
  for (const m of models(d.title)) {
    const other = (index.get(m) || []).filter((o) => o.shop !== d.shop && o.price).sort((a, b) => a.price - b.price)[0];
    if (other) return `Also at ${other.shop} for ${dollars(other.price)}`;
  }
  return "";
}

function card({ d, r }, index) {
  const clock = timeLeft(d), also = elsewhere(d, index), score = el("div", { className: `score${r.score >= 75 ? " is-great" : ""}` }, el("b", { textContent: String(r.score) }), el("span", { textContent: r.word }));
  return el("li", { className: "deal" },
    el("img", { src: safe(d.img) || "icon.svg", alt: "", loading: "lazy", referrerPolicy: "no-referrer" }),
    el("div", {},
      el("p", { className: "meta" }, el("b", { textContent: d.shop }), d.via && el("span", { textContent: `via ${d.via}` }), r.check && el("span", { className: `check check--${r.check.kind}`, textContent: r.check.label }),clock && el("span", { className: "deal__clock", textContent: clock })),
      el("h2", {}, el("a", { href: safe(d.url), target: "_blank", rel: "noopener", textContent: d.title })),
      el("p", { className: "deal__price" }, d.price ? el("b", { textContent: dollars(d.price) }) : null, d.was ? el("s", { textContent: dollars(d.was) }) : null, d.off ? el("span", { className: "badge", textContent: `${Math.round(d.off * 100)}% off` }) : null),
      el("p", { className: "deal__why", textContent: [...r.why, also].filter(Boolean).join(". ") }),
      priceBox(d, r, index)),
    score);
}

function draw() {
  const all = everything(), index = new Map();
  for (const d of all) for (const m of models(d.title)) index.set(m, [...(index.get(m) || []), d]);
  const q = wanted($("q").value), shop = $("shop").value, off = Number($("off").value), sort = $("sort").value;
  const rows = all.filter((d) => (!shop || d.shop === shop) && d.off >= off && (!$("tech").checked || relevant(d)) && (!q.length || q.some((g) => g.every((w) => `${d.title} ${d.kind || ""}`.toLowerCase().includes(w))))).map((d) => ({ d, r: rate(d) })).filter((x) => !$("honest").checked || !["fake", "inflated"].includes(x.r.check?.kind));
  const by = { score: (a, b) => b.r.score - a.r.score || b.d.off - a.d.off, off: (a, b) => b.d.off - a.d.off, new: (a, b) => (b.d.posted || b.d.first) - (a.d.posted || a.d.first), ends: (a, b) => (a.d.ends || Infinity) - (b.d.ends || Infinity) };
  rows.sort(by[sort]);
  $("list").replaceChildren(...rows.slice(0, shown).map((x) => card(x, index)));
  $("more").hidden = rows.length <= shown;
  $("empty").hidden = rows.length > 0;
  $("empty").textContent = all.length ? "Nothing matches. Try a lower discount or fewer words." : "No deals yet. The first check runs within ten minutes.";
  const shops = [...new Set(all.map((d) => d.shop))].sort();
  if ($("shop").options.length !== shops.length + 1) $("shop").replaceChildren(new Option("All shops", ""), ...shops.map((s) => new Option(s, s, false, s === shop)));
  const bad = Object.values(server.health || {}).filter((h) => !h.ok);
  $("health").hidden = !bad.length;
  $("health").textContent = bad.map((h) => `${h.name} couldn't be checked last time (${h.error}).`).join(" ");
  $("status").textContent = server.checked ? `${all.length} deals. Checked ${Math.max(0, Math.round((Date.now() - server.checked) / 60000))} min ago` : `${all.length} deals`;
}

function announce() {
  for (const d of everything()) {
    if (!targets[d.id] || !d.price || d.price > targets[d.id]) continue;
    const line = `${d.title} is now ${dollars(d.price)} at ${d.shop}. ${timeLeft(d)}`;
    if (globalThis.Notification?.permission === "granted") new Notification("Smoses price alert", { body: line, icon: "icon-192.png" });
    globalThis.speechSynthesis?.speak(new SpeechSynthesisUtterance(line));
    delete targets[d.id];
    save("smoses-deals-targets", targets);
  }
  const told = load("smoses-deals-told", null), want = wanted(load("smoses-deals-want", "")), great = everything().filter((d) => relevant(d) && (!want.length || want.some((g) => g.every((w) => d.title.toLowerCase().includes(w)))) && rate(d).score >= 75);
  if (alerts && told) {
    const fresh = great.filter((d) => !told.includes(d.id));
    if (fresh.length) {
      const first = fresh[0], line = `${fresh.length} great ${fresh.length > 1 ? "deals" : "deal"}. ${first.title}. ${first.price ? dollars(first.price) : ""} ${timeLeft(first)}`;
      if (globalThis.Notification?.permission === "granted") new Notification("Smoses Deals", { body: line, icon: "icon-192.png" });
      globalThis.speechSynthesis?.speak(new SpeechSynthesisUtterance(line));
    }
  }
  save("smoses-deals-told", great.map((d) => d.id).slice(0, 500));
}

async function refresh() {
  try {
    const r = await fetch("api/deals", { cache: "no-store" });
    if (!r.ok) throw new Error(String(r.status));
    server = await r.json();
    $("live-dot").classList.remove("is-down");
  } catch {
    $("live-dot").classList.add("is-down");
  }
  draw();
  announce();
}

// Prices sent from a shop page by the bookmark. They are compared with the others on that page and kept on this device.
function takePage() {
  if (!location.hash.startsWith("#page=")) return;
  let got;
  try { got = JSON.parse(decodeURIComponent(location.hash.slice(6))); } catch { return; }
  history.replaceState(null, "", location.pathname);
  const prices = got.items.map((i) => Number(i.p)).filter((p) => p > 0).sort((a, b) => a - b), median = prices[Math.floor(prices.length / 2)] || 0;
  const seen = got.items.slice(0, 120).filter((i) => safe(i.u) && Number(i.p) > 0 && i.t).map((i) => {
    const price = Number(i.p), was = Number(i.w) > price ? Number(i.w) : 0;
    return { id: `page:${i.u}`, shop: String(got.shop).replace(/^www\./, "").slice(0, 40), via: "your page", title: String(i.t).slice(0, 200), url: i.u, img: i.i || "", price, was, off: was ? 1 - price / was : median > price && prices.length >= 5 ? 1 - price / median : 0 };
  });
  mine = merge(mine, seen);
  save("smoses-deals-mine", mine);
  $("off").value = "0";
}

// Runs on the shop's own page when you press the bookmark: it reads only what is on screen there.
function grab(to) {
  const out = [], done = new Set();
  for (const a of document.querySelectorAll("a[href]")) {
    let box = a;
    // never climb into a block that holds other products' links, or one link borrows another's price
    const alone = (n) => [...n.querySelectorAll("a[href]")].every((x) => x.href === a.href);
    while (box.parentElement && !/\$\s?\d/.test(box.innerText) && box.innerText.length < 300 && alone(box.parentElement)) box = box.parentElement;
    const text = box.innerText || "", prices = [...text.matchAll(/\$\s?(\d[\d,]*(?:\.\d\d)?)/g)].map((m) => Number(m[1].replace(/,/g, "")));
    if (!prices.length || text.length > 500 || done.has(a.href)) continue;
    if (/\b(sponsored|promoted|advertisement)\b/i.test(text) || /googleadservices|doubleclick|\/aclk\?/.test(a.href)) continue;
    const img = box.querySelector("img"), title = (a.title || img?.alt || a.innerText.split("\n").find((l) => l.trim().length > 8 && !l.includes("$")) || "").trim();
    if (!title) continue;
    done.add(a.href);
    out.push({ t: title.slice(0, 140), u: a.href, p: prices[0], w: /was|rrp|save/i.test(text) ? Math.max(...prices) : 0, i: img?.currentSrc || "" });
    if (out.length >= 80) break;
  }
  if (!out.length) return alert("Smoses found no prices on this page.");
  location.href = to + "#page=" + encodeURIComponent(JSON.stringify({ shop: location.hostname, items: out }));
}

$("bookmarklet").href = `javascript:(${encodeURIComponent(grab.toString())})(${encodeURIComponent(JSON.stringify(new URL("deals.html", location.href).href))})`;
$("bookmarklet").onclick = (e) => { e.preventDefault(); alert("Drag this button to your bookmarks bar, then press it while you're on a shop's page."); };
$("q").value = load("smoses-deals-want", "");
$("q").addEventListener("change", () => save("smoses-deals-want", $("q").value));
for (const id of ["q", "shop", "off", "sort", "honest", "tech"]) $(id).addEventListener("input", () => { shown = 40; draw(); });
$("filter").onsubmit = (e) => e.preventDefault();
$("more").onclick = () => { shown += 40; draw(); };
$("alerts").setAttribute("aria-pressed", String(alerts));
$("alerts").onclick = async () => {
  alerts = !alerts;
  save("smoses-deals-alerts", alerts);
  $("alerts").setAttribute("aria-pressed", String(alerts));
  if (alerts && globalThis.Notification?.permission === "default") await Notification.requestPermission();
};
takePage();
refresh();
setInterval(refresh, 10 * 60 * 1000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) refresh(); });
