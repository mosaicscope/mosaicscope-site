// Smoses: loads the news, keeps it fresh, scans pages without their ads, reads it out and does what you say.
import { TOPICS, ago, briefing, buildStories, canonical, cluster, emptyPrefs, freshStories, frontPage, current as stillOn, learn, topicsOf } from "./engine.js";
import { AI_VOICES, AiVoices, isAi, unitOf } from "./ai-voice.js";
import { Account } from "./account.js";
import { askWiki } from "./wiki.js";
import { justFacts } from "./digest.js";
import { Camera, readPicture } from "./camera.js";
import { Listener, Speaker, parseCommand, sentences, setNicknames } from "./voice.js";

const $ = (id) => document.getElementById(id);
const REFRESH = 2 * 60e3, PAGE = 30, KEEP = 1200, MAX_SITES = 20;
const AWAKE = 9000;                    // after a command you can follow up without the name for this long

/* ---------- what's remembered on this device ---------- */
const recall = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const store = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or off: carry on without it */ } };
const prefs = { ...emptyPrefs(), sites: [], names: [], saved: [], opened: [], rate: 1, pitch: 1, volume: 1, voice: "", cohost: "", ai: [], noAi: false, freeOnly: true, auto: false, mic: false, full: false, scan: true, pics: true, blocked: 0, ...recall("smoses-prefs", {}) };
const savePrefs = () => { prefs.opened = prefs.opened.slice(-400); prefs.hidden = prefs.hidden.slice(-400); store("smoses-prefs", prefs); account?.touch(); };
let account = null;

let feed = recall("smoses-feed", { updated: 0, sources: [], items: [] });
let stories = [], view = "top", query = "", limit = PAGE, failed = false, loading = false;
let fresh = new Map(), waiting = 0;    // new since this page opened; how many of them aren't on screen yet
const isSaved = (s) => prefs.saved.some((x) => x.id === s.id);
const nameOf = (id) => feed.sources.find((s) => s.id === id)?.name || prefs.sites.find((s) => s.id === id)?.name || id.replace(/^(site|page):/, "");
const switchedOn = (id) => !prefs.off.includes(id);

async function api(path, timeout = 25000) {
  const r = await fetch(path, { signal: AbortSignal.timeout(timeout) });
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(body.error || "Something went wrong. Try again."), { known: !!body.error });
  return body;
}

/* ---------- live data ---------- */
/** One of your own websites. Pages without a feed don't give dates, so those stories carry the time Smoses first saw them. */
async function loadSite(site, now) {
  const got = await api(`api/site?url=${encodeURIComponent(site.url)}`), known = new Map(feed.items.filter((i) => i.source === site.id).map((i) => [canonical(i.url), i.time]));
  return got.items.map((i) => ({ ...i, source: site.id, time: i.time || known.get(canonical(i.url)) || now, ...(!i.time && { seen: true }) }));
}
async function refresh(byHand = false) {
  if (loading) return;
  loading = true;
  const voice = lastByVoice;
  try {
    const now = Date.now(), first = !feed.items.length, mine = prefs.sites.filter((s) => switchedOn(s.id));
    const desks = ["tech", "world", "watch", "alert"], got = await Promise.allSettled([...desks.map((d) => api(`api/news?desk=${d}`)), ...mine.map((s) => loadSite(s, now))]), own = got.slice(4);
    if (!got.some((g) => g.status === "fulfilled")) throw got[0].reason;
    // a desk that couldn't be reached keeps its websites on the list, marked as down
    const base = { sources: desks.flatMap((d, i) => got[i].value?.sources || feed.sources.filter((s) => !s.own && (s.desk || "tech") === d).map((s) => ({ ...s, ok: false }))), items: got.slice(0, 4).flatMap((g) => g.value?.items || []) };
    const extra = prefs.sites.map((s) => { const i = mine.indexOf(s), o = own[i]; return { id: s.id, name: s.name, weight: 1.1, own: true, ok: i < 0 || o.status === "fulfilled", count: o?.value?.length || 0, why: o?.reason?.message || "" }; });
    const seen = new Set(feed.items.map((i) => canonical(i.url)));
    const sources = [...base.sources, ...extra], by = new Map(sources.map((s) => [s.id, s]));
    // keep earlier stories that have scrolled off a website's feed, and ones from a website that's briefly down
    // alerts are different: when an agency withdraws one it has to go
    const live = new Set(base.sources.filter((s) => s.desk === "alert" && s.ok).map((s) => s.id));
    const all = new Map([...feed.items.filter((i) => !live.has(i.source)), ...base.items, ...own.flatMap((o) => o.value || [])].map((i) => [i.source + " " + canonical(i.url), i]));
    feed = { updated: now, sources, items: [...all.values()].filter((i) => by.has(i.source) && stillOn(i, by.get(i.source), now)).sort((a, b) => /watch|alert/.test(by.get(b.source).desk) - /watch|alert/.test(by.get(a.source).desk) || b.time - a.time).slice(0, KEEP) };
    store("smoses-feed", feed);
    failed = false;
    rebuild();
    const arrived = first ? [] : freshStories(stories, seen);
    for (const s of arrived) fresh.set(s.id, s);
    if (arrived.length && !byHand && busyReading()) waiting += arrived.length; else { waiting = 0; render(); }
    if (byHand) await tell(arrived.length ? `${arrived.length} new ${arrived.length === 1 ? "story" : "stories"}.` : "You're up to date.", voice);
    if (arrived.length && prefs.auto) announce(arrived);
  } catch {
    failed = true;
    if (byHand) tell("I couldn't reach the news. I'll keep trying.", voice);
    if (!feed.items.length) render();
  }
  loading = false;
  status();
  if ($("settings").open) drawSites();
}
// don't shuffle the page under someone who is partway down it
const busyReading = () => scrollY > 300 || document.body.classList.contains("is-open") || $("stories").contains(document.activeElement) || $("settings").open;
const rebuild = () => { stories = buildStories(feed.items, feed.sources, prefs); };
const redraw = () => { rebuild(); render(); };

function status() {
  const on = feed.sources.filter((s) => switchedOn(s.id)), up = on.filter((s) => s.ok).length;
  $("live-dot").classList.toggle("is-down", failed);
  for (const b of $("views").children) b.lastChild.textContent = countOf(b.dataset.view) || "";
  $("offer").hidden = !ai.supported || prefs.noAi || !!prefs.ai.length;
  $("live").textContent = failed ? (feed.updated ? `Offline, stories from ${ago(feed.updated)}` : "Can't reach the news")
    : feed.updated ? `${up} of ${on.length} websites live, updated ${ago(feed.updated)}` : "Loading";
  $("fresh").hidden = !waiting;
  $("fresh").textContent = `Show ${waiting} new ${waiting === 1 ? "story" : "stories"}`;
}

/* ---------- the list ---------- */
function visible() {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  let list = view === "saved" ? prefs.saved : stories;
  if (view === "new") list = [...stories].sort((a, b) => b.time - a.time);
  else if (view === "top") list = frontPage(stories);
  else if (view !== "saved") list = stories.filter((s) => s.topics.includes(view));
  if (words.length) list = list.filter((s) => { const t = `${s.title} ${s.text} ${s.outlets.map(nameOf).join(" ")}`.toLowerCase(); return words.every((w) => t.includes(w)); });
  return list;
}
const countOf = (id) => (id === "top" || id === "new" ? 0 : id === "saved" ? prefs.saved.length : stories.filter((s) => s.topics.includes(id)).length);

function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids.filter((k) => k !== null && k !== undefined && k !== ""));
  return e;
}
const link = (url, text, onclick) => el("a", { href: /^https?:/.test(url) ? url : "#", target: "_blank", rel: "noopener noreferrer", textContent: text, ...(onclick && { onclick }) });
function key(text, run, pressed) {
  const b = el("button", { type: "button", className: "key", textContent: text, onclick: run });
  if (pressed !== undefined) b.setAttribute("aria-pressed", String(pressed));
  return b;
}
const when = (s) => (s.time ? (s.seen ? `Seen ${ago(s.time)}` : ago(s.time)) : "");
const picture = (src, lazy) => el("img", { src, alt: "", loading: lazy ? "lazy" : "eager", referrerPolicy: "no-referrer", onerror() { this.remove(); } });

function card(s, i) {
  const li = el("li", { className: "row" }, el("div", {},
    el("p", { className: "meta" }, el("b", { textContent: nameOf(s.source) }), el("span", { textContent: when(s) }),
      s.outlets.length > 1 ? el("span", { className: "badge", textContent: `${s.outlets.length} websites` }) : null,
      s.urgent ? el("span", { className: "badge", textContent: "Emergency" }) : null, fresh.has(s.id) ? el("span", { className: "badge", textContent: "New" }) : null),
    el("h3", {}, el("button", { type: "button", textContent: s.title, onclick: () => select(s) })),
    s.text ? el("p", { className: "row__text", textContent: s.text }) : null));
  li.dataset.id = s.id;
  if (s.urgent) li.classList.add("is-urgent");
  if (i === 0 && view === "top" && !query) li.classList.add("is-lead");
  if (prefs.opened.includes(s.id)) li.classList.add("is-read");
  if (s.image && prefs.pics) li.append(picture(s.image, i > 5));
  return li;
}
function render() {
  const list = visible();
  $("stories").replaceChildren(...list.slice(0, limit).map(card));
  $("safety").hidden = view !== "alert";
  $("more").hidden = list.length <= limit;
  $("empty").hidden = list.length > 0;
  $("empty").textContent = feed.sources.length && !feed.sources.some((s) => switchedOn(s.id)) ? "Every website is switched off. Turn some on under Websites."
    : !feed.items.length ? (failed ? "The news can't be reached right now. This page keeps trying." : "Collecting the latest stories…")
    : query ? `Nothing about “${query}” right now.` : view === "saved" ? "Nothing saved yet. Press Save on a story to keep it here." : "No stories here right now.";
  for (const b of $("views").children) b.setAttribute("aria-pressed", String(b.dataset.view === view));
  if (!current) select(list[0], false); else drawReader();
  mark(); status();
}
function show(next, q = "") {
  view = next; query = q; $("q").value = q; limit = PAGE; waiting = 0;
  document.body.classList.remove("is-open");
  render(); scrollTo({ top: 0 });
}

/* ---------- the page scanner ---------- */
const fetched = new Map();             // address to the page, shared by the reader and Just the facts
function getPage(url) {
  if (!fetched.has(url)) {
    const p = api(`api/page?url=${encodeURIComponent(url)}`).then((page) => { prefs.blocked += page.blocked.ads + page.blocked.trackers; savePrefs(); return page; });
    p.catch(() => fetched.delete(url));                  // a failure can be tried again
    fetched.set(url, p);
    if (fetched.size > 80) fetched.delete(fetched.keys().next().value);
  }
  return fetched.get(url);
}
const pages = new Map();               // story id to { busy } | { page } | { error }
function scan(s) {
  if (s.whole) return Promise.resolve();       // an official alert: the text is all there is
  const had = pages.get(s.id);
  if (had && !had.error) return had.wait;
  const job = { busy: true };
  job.wait = (async () => {
    let page = null, error = "";
    try { page = await getPage(s.url); } catch (e) { error = e.known ? e.message : "The page scanner couldn't be reached."; }
    // locked, or closed to apps: see whether another website has the same story free to read in full
    if (!page || page.partial) for (const l of rivals(s, page)) {
      const other = await getPage(l.url).catch(() => null);
      if (other?.body.length && !other.partial) { Object.assign(job, { from: l, locked: true }); page = other; error = ""; break; }
    }
    Object.assign(job, page ? { busy: false, page } : { busy: false, error });
  })().then(() => { if (current?.id === s.id) drawReader(true); });
  pages.set(s.id, job);
  if (pages.size > 60) pages.delete(pages.keys().next().value);
  return job.wait;
}
/** Other websites' versions of this story: the ones already merged with it, or the closest match in today's news. */
function rivals(s, page) {
  const known = stories.find((x) => x.id === s.id || x.links.some((l) => canonical(l.url) === canonical(s.url)));
  let list = known?.links || s.links;
  if (!known) {
    const slug = decodeURIComponent(new URL(s.url).pathname).split("/").sort((a, b) => b.length - a.length)[0].replace(/\.\w+$/, "").replace(/[-_]+/g, " ");
    const me = { source: s.source, title: page?.title || slug, text: page?.summary || "", url: s.url, time: s.time || Date.now() };
    list = cluster([...feed.items.filter((i) => switchedOn(i.source)), me]).find((g) => g.includes(me)) || [];
  }
  return list.filter((l) => l.source !== s.source && l.source !== "hn" && canonical(l.url) !== canonical(s.url)).slice(0, 4);
}
async function scanAddress(text) {
  if (!text.trim()) return $("scan-url").focus();
  let u; try { u = new URL(/^[a-z]+:\/\//i.test(text.trim()) ? text.trim() : `https://${text.trim()}`); } catch { return caption("That doesn't look like a web address."); }
  const host = u.hostname.replace(/^www\./, "");
  const s = { id: `scan ${u.href}`, title: host, url: u.href, text: "", source: `page:${host}`, image: "", time: 0, outlets: [`page:${host}`], topics: [], score: 0, points: 0, comments: 0, discuss: "", links: [{ source: `page:${host}`, title: host, url: u.href }] };
  caption(`Scanning ${host}`);
  pages.delete(s.id);
  select(s, true, true);
  await scan(s);
  const { page, error } = pages.get(s.id);
  if (error) return caption(error);
  Object.assign(s, { title: page.title, text: page.summary, image: page.image, time: page.time });
  s.topics = topicsOf(s); s.links[0].title = page.title;
  if (current === s) drawReader();
  caption(page.body.length || page.headlines.length ? "Page scanned. Press Listen to hear it." : "There wasn't much to read on that page.");
}

/** Reads every free version of a story and keeps what they agree on. */
async function gatherFacts(s) {
  const job = pages.get(s.id) || {}; if (job.digest) return job.digest;
  caption("Comparing what each website says");
  await scan(s);
  const now = pages.get(s.id) || {}, own = now.page && !now.from ? [{ source: s.source, page: now.page }] : now.from ? [{ source: now.from.source, page: now.page }] : [];
  const more = await Promise.all(rivals(s, now.page).filter((l) => l.source !== now.from?.source).map((l) => getPage(l.url).then((page) => ({ source: l.source, page }), () => null)));
  const free = [...own, ...more.filter(Boolean)].filter((p) => p.page.body.length), seen = new Set();
  const list = free.filter((p) => { const n = nameOf(p.source).replace(/ (News|World)$/, ""); if (seen.has(n)) return false; seen.add(n); return true; });
  const digest = { ...justFacts(s.title, list.map((p) => ({ source: p.source, body: p.page.body }))), read: list.map((p) => p.source) };
  if (pages.has(s.id)) pages.get(s.id).digest = digest;
  return digest;
}
async function showFacts(s, aloud) {
  if (player.on) halt(null);
  select(s, true);
  const d = s.whole ? null : await gatherFacts(s);
  if (current?.id !== s.id) return;
  if (!d?.facts.length) { caption("There isn't enough free text to compare, so here's the story itself."); return aloud ? play([s], 0, { full: true }) : undefined; }
  drawReader(); $("reader").scrollTop = 0;
  caption(d.read.length > 1 ? `Compared ${d.read.length} websites.` : `Only ${nameOf(d.read[0])} has this free, so nothing to check it against.`);
  if (aloud) play([s], 0, { facts: true });
}
const names = (ids) => [...new Set(ids.map(nameOf))].join(", ");
function factsBox(d) {
  const row = (f) => el("li", {}, ...spans(f.text), el("span", { className: "who", textContent: f.sources.length > 1 ? `Reported by ${names(f.sources)}` : `Only in ${names(f.sources)}` }));
  return el("section", { className: "facts" }, el("h3", { textContent: "Just the facts" }), el("p", { className: "who", textContent: d.read.length > 1 ? `Compared: ${names(d.read)}` : `From ${names(d.read)} alone` }), el("ul", {}, ...d.facts.map(row)),
    d.why.length ? el("h3", { textContent: "Why" }) : null, d.why.length ? el("ul", {}, ...d.why.map(row)) : null);
}

/* ---------- the research companion ---------- */
async function lookUp(q, { books = false, aloud = false } = {}) {
  q = q.trim(); if (!q) return $("q").focus();
  if (player.on) halt(null);
  caption(books ? `Looking for books: ${q}` : `Researching ${q}`);
  const id = `research ${books} ${q.toLowerCase()}`, s = { id, title: q, url: "", text: "", source: "page:research", image: "", time: 0, outlets: ["page:research"], topics: [], score: 0, points: 0, comments: 0, discuss: "", links: [], whole: true, research: true };
  const job = { busy: true }; pages.set(id, job); select(s);
  let r; try {
    const [got, wiki] = await Promise.all([api(`api/research?q=${encodeURIComponent(q)}${books ? "&books=1" : ""}`), books ? [] : askWiki(q)]);
    r = { ...got, wiki: wiki || [], silent: [...got.silent, ...(wiki ? [] : ["Wikipedia"])] };
  } catch (e) { Object.assign(job, { busy: false, error: e.known ? e.message : "Research couldn't be reached." }); drawReader(); return caption(job.error); }
  // what your own websites are saying about it, first
  const terms = q.toLowerCase().split(/\W+/).filter((w) => w.length > 2), mine = books ? [] : stories.filter((x) => { const t = `${x.title} ${x.text}`.toLowerCase(); return terms.length && terms.every((w) => t.includes(w)); }).slice(0, 5);
  Object.assign(job, { busy: false, found: r, mine });
  if (current === s) drawReader();
  if (!books) {
    // then read the free pages and keep the facts they share
    const reads = (await Promise.all([...mine.slice(0, 3).map((x) => ({ source: x.source, url: x.url, whole: x.whole })), ...r.news.slice(0, 4).map((x) => ({ source: `page:${x.site}`, url: x.url }))].filter((x) => !x.whole).map((x) => getPage(x.url).then((page) => ({ source: x.source, body: page.body }), () => null)))).filter((p) => p?.body.length);
    const pagesIn = [...reads, ...r.wiki.slice(0, 1).map((w) => ({ source: "page:Wikipedia", body: [{ kind: "text", text: w.text }] }))];
    if (pagesIn.length) job.digest = { ...justFacts(q, pagesIn), read: pagesIn.map((p) => p.source) };
    if (current === s) drawReader(true);
  }
  const n = r.wiki.length + r.studies.length + r.books.length + r.news.length + r.talk.length + mine.length;
  caption(n ? `Found ${n} things on ${q}.` : `I found nothing on ${q}.`);
  if (aloud) n ? play([s], 0, {}) : tell(`I found nothing on ${q}.`, true);
}
function drawResearch(s, job) {
  const r = job.found, group = (name, list, row) => (list?.length ? [el("h4", { textContent: name }), el("ul", { className: "others" }, ...list.map((x) => el("li", {}, ...row(x))))] : []);
  const who = (...bits) => el("span", { className: "who", textContent: bits.filter(Boolean).join(", ") });
  $("reader").replaceChildren(...[
    el("h2", { className: "line", textContent: s.title }),
    el("div", { className: "acts" }, r ? key("Listen", () => play([s], 0, {})) : null),
    job.busy ? el("p", { className: "scanbar is-busy", textContent: "Searching news, encyclopedias, studies and books" }) : job.error ? el("p", { className: "scanbar", textContent: job.error }) : r.silent.length ? el("p", { className: "scanbar", textContent: `Didn't answer this time: ${r.silent.join(", ")}.` }) : null,
    ...(r ? [
      r.wiki[0] ? el("div", { className: "copy" }, el("p", {}, ...spans(r.wiki[0].text)), el("p", {}, link(r.wiki[0].url, `${r.wiki[0].title} on Wikipedia`))) : null,
      job.digest?.facts.length ? factsBox(job.digest) : null,
      ...group("On your websites", job.mine, (x) => [el("button", { type: "button", className: "linky", textContent: x.title, onclick: () => select(x) }), who(nameOf(x.source), when(x))]),
      ...group("News around the world", r.news, (x) => [el("a", { href: x.url, textContent: x.title, onclick(e) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); scanAddress(x.url); } }), who(x.site, x.time && ago(x.time))]),
      ...group("Studies", r.studies, (x) => [link(x.url, x.title), who(x.who, x.year || "", x.cited ? `cited ${x.cited.toLocaleString()} times` : "", x.free ? "free to read" : "summary only"), x.text ? el("p", { className: "small", textContent: x.text }) : null]),
      ...group("Books", r.books, (x) => [link(x.url, x.title), who(x.who, x.year || "", { free: "free to read", borrow: "free to borrow with an account" }[x.access] || "library listing")]),
      ...group("Discussion", r.talk, (x) => [link(x.url, x.title), who(`${x.points} points`, x.time && ago(x.time))]),
      ...group("Related", r.wiki.slice(1), (x) => [link(x.url, x.title)]),
    ] : []),
  ].filter(Boolean));
}

/** Words that came from the camera, a photo, or a page you had open: straight into the reader, nothing to fetch. */
function readText(paras, { title, from, url = "", note }) {
  const id = `text ${Date.now()}`, source = `page:${from}`;
  const s = { id, title, url, text: "", source, image: "", time: 0, outlets: [source], topics: topicsOf({ title, text: paras.join(" ").slice(0, 2000) }), score: 0, points: 0, comments: 0, discuss: "", links: [{ source, title, url }] };
  pages.set(id, { page: { title, body: paras.map((text) => ({ kind: "text", text })), headlines: [], blocked: { ads: 0, trackers: 0 }, partial: false, note } });
  select(s); return s;
}
/** The "Read with Smoses" bookmark sends the page as you see it, logged in and all. It arrives after the # so it never leaves your browser. */
function takeSent() {
  if (!location.hash.startsWith("#read=")) return;
  let got; try { got = JSON.parse(decodeURIComponent(location.hash.slice(6))); } catch { got = null; }
  history.replaceState(null, "", location.pathname);
  const url = /^https?:\/\//.test(got?.u) ? got.u : "", title = String(got?.t || "This page").slice(0, 200);
  const lines = String(got?.x || "").slice(0, 80000).split(/\n+/).map((l) => l.trim()).filter((l) => l.length > 60 || (l.length > 25 && /[.?!”"]$/.test(l)));
  if (!lines.length) return url ? scanAddress(url) : caption("There wasn't much to read on that page.");
  document.querySelectorAll("dialog[open]").forEach((d) => d.close());
  readText(lines, { title, url, from: url ? new URL(url).hostname.replace(/^www\./, "") : "your browser", note: "Read from the page you had open. It stayed in your browser." });
  caption("Page ready. Press Listen to hear it.");
}

/* ---------- the camera ---------- */
const camera = new Camera($("cam-video"));
async function openCamera() {
  if (player.on) halt(null);
  if (!$("camera").open) { if ($("settings").open) $("settings").close(); $("camera").showModal(); }
  $("cam-note").textContent = "Point it at some print, fill the frame, and hold still.";
  $("cam-snap").disabled = true;
  if (!camera.supported) { $("cam-note").textContent = "This browser can't use a camera. Choose a photo instead."; return; }
  try { await camera.start(); $("cam-snap").disabled = !camera.on; }
  catch (e) { $("cam-note").textContent = e.name === "NotAllowedError" ? "The camera is blocked. Allow it for this site in your browser's settings, or choose a photo." : "No camera found. Choose a photo instead."; }
}
async function readShot(picture) {
  if (!picture || $("camera").dataset.busy) return;
  $("camera").dataset.busy = "1"; $("cam-snap").disabled = true;
  try {
    const paras = await readPicture(picture, (t) => { $("cam-note").textContent = t; });
    if (!$("camera").open) return;
    if (!paras.length) { $("cam-note").textContent = "I couldn't make out any words. Move closer, add light, and keep it straight."; return; }
    $("camera").close();
    const first = paras[0].length < 120 && paras.length > 1 ? paras.shift() : `${paras[0].split(" ").slice(0, 9).join(" ")}…`;
    play([readText(paras, { title: first, from: "your camera", note: "Read on this device. The picture wasn't saved or sent." })], 0, { full: true });
  } catch { $("cam-note").textContent = "The text reader couldn't be downloaded. Check your connection and try again."; }
  finally { delete $("camera").dataset.busy; $("cam-snap").disabled = !camera.on; }
}

/* ---------- the reader ---------- */
let current = null;
function select(s, open = true, force = false) {
  const changed = current?.id !== s?.id;
  current = s || null;
  if (open && s) { document.body.classList.add("is-open"); if (prefs.scan || force) scan(s); }     // on a phone the reader slides up
  drawReader(); mark();
  if (changed) $("reader").scrollTop = 0;
}
const spans = (text) => sentences(text).flatMap((t) => [el("span", { className: "line", textContent: t }), " "]);
function drawReader(keepPlace = false) {
  const s = current, box = $("reader"), top = box.scrollTop;
  if (!s) return box.replaceChildren();
  if (s.research) { drawResearch(s, pages.get(s.id)); if (keepPlace) box.scrollTop = top; return; }
  const job = pages.get(s.id), page = job?.page, others = s.links.filter((l) => l.url !== s.url);
  if (job?.from) others.sort((a, b) => (b.url === job.from.url) - (a.url === job.from.url));
  const image = s.image || page?.image, topics = s.topics.map((t) => TOPICS.find((x) => x.id === t)?.name).filter(Boolean).join(", ");
  let bar = null;
  if (job?.busy) bar = el("p", { className: "scanbar is-busy", textContent: "Scanning the page and removing ads" });
  else if (job?.error) bar = el("p", { className: "scanbar", textContent: `${job.error} ${s.text ? "Here's the summary instead." : ""}` });
  else if (page) {
    const n = page.blocked.ads + page.blocked.trackers;
    bar = page.note ? el("p", { className: "scanbar", textContent: page.note }) : el("p", { className: "scanbar" }, n ? el("b", { textContent: `${n} ads and trackers blocked. ` }) : "No ads found. ",
      job.from ? `${nameOf(s.source)} keeps this story locked, so here is ${nameOf(job.from.source)}'s free version.` : page.partial ? "This website keeps the rest for subscribers, and none of your other websites has a free version yet." : "");
  }
  const copy = page?.body.length ? page.body.map((b) => el(b.kind === "heading" ? "h3" : "p", { className: b.kind === "item" ? "item" : "" }, ...spans(b.text))) : s.text ? [el("p", {}, ...spans(s.text))] : [];
  box.replaceChildren(...[
    image && prefs.pics ? picture(image) : null,
    el("p", { className: "meta" }, el("b", { textContent: nameOf(s.source) }), el("span", { textContent: when(s) }), topics ? el("span", { textContent: topics }) : null),
    el("h2", { className: "line", textContent: s.title }),
    el("div", { className: "acts" }, key("Listen", () => play([s], 0, { full: true })), s.whole || page?.note ? null : key("Just the facts", () => showFacts(s, false)), page || job?.busy || s.whole ? null : key("Scan full page", () => { scan(s); drawReader(); }),
      key(isSaved(s) ? "Saved" : "Save", () => toggleSave(s), isSaved(s)), key("More like this", () => like(s)), key("Not interested", () => dislike(s))),
    bar, job?.digest?.facts.length ? factsBox(job.digest) : null,
    copy.length ? el("div", { className: "copy" }, ...copy) : null,
    page?.headlines.length ? el("h4", { textContent: "On this page" }) : null,
    page?.headlines.length ? el("ul", { className: "others" }, ...page.headlines.map((h) => el("li", {}, el("a", { href: h.url, textContent: h.title, className: "line", onclick(e) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); scanAddress(h.url); } })))) : null,
    s.url ? link(s.page || s.url, `Open the original at ${nameOf(s.source)}`, () => opened(s)) : null,
    others.length ? el("h4", { textContent: "How others are covering it" }) : null,
    others.length ? el("ul", { className: "others" }, ...others.map((l) => el("li", {}, el("b", { textContent: nameOf(l.source) }), link(l.url, l.title)))) : null,
    s.discuss ? link(s.discuss, `Hacker News discussion: ${s.points} points, ${s.comments} comments`) : null,
  ].filter(Boolean));
  if (keepPlace) box.scrollTop = top;
}
/** Highlight the sentence being spoken, and keep it in sight inside the reader. */
function glow(part) {
  let done = !part;
  const box = $("reader");
  for (const l of box.querySelectorAll(".line")) {
    const on = !done && (l.textContent === part || `${l.textContent}.` === part || (l.tagName === "H2" && part.length > 20 && l.textContent.startsWith(part)));
    l.classList.toggle("is-now", on);
    if (!on) continue;
    done = true;
    const b = box.getBoundingClientRect(), r = l.getBoundingClientRect();
    if (r.top < b.top + 10 || r.bottom > b.bottom - 40) box.scrollTop += r.top - b.top - b.height * 0.3;
  }
}

/* ---------- your taste ---------- */
function opened(s) { if (!prefs.opened.includes(s.id)) { prefs.opened.push(s.id); learn(prefs, s, 0.5); savePrefs(); } }
function toggleSave(s) {
  const had = isSaved(s);
  prefs.saved = had ? prefs.saved.filter((x) => x.id !== s.id) : [s, ...prefs.saved].slice(0, 200);
  learn(prefs, s, had ? -1 : 1); savePrefs(); render();
}
function like(s) { learn(prefs, s, 2); savePrefs(); redraw(); tell("Got it. More like that."); }
function dislike(s) { learn(prefs, s, -2); if (current?.id === s.id) current = null; prefs.hidden.push(...s.links.map((l) => canonical(l.url))); savePrefs(); document.body.classList.remove("is-open"); redraw(); tell("Hidden. Fewer like that."); }

/* ---------- reading out loud ---------- */
const player = { list: [], at: -1, on: false, facts: false, headlines: false, full: false, run: null };
let announcements = [], lastByVoice = false;
const ai = new AiVoices(onVoice);
const speaker = new Speaker({ ai, onPart: glow, onBlocked() { player.on = false; caption("Your browser is blocking sound. Tap play once to allow it."); controls(); } });
Object.assign(speaker, { rate: prefs.rate, pitch: prefs.pitch, volume: prefs.volume, voice: prefs.voice });
setNicknames(prefs.names);

const caption = (text) => { $("say").textContent = text; };
/** Show a reply, and say it too if you asked by voice. */
async function tell(text, aloud = false) { caption(text); if (aloud && !player.on) await speaker.say(text); }

function script(s) {
  const title = /[.?!…]$/.test(s.title) ? s.title : `${s.title}.`;
  if (player.headlines) return [title];
  if (s.research) {
    const { found: r, digest: g, mine } = pages.get(s.id) || {}; if (!r) return [title];
    return [title, ...(r.wiki[0] ? sentences(r.wiki[0].text, 1e6).slice(0, 3) : []), ...(g?.facts.length ? ["Here are the key facts.", ...g.facts.slice(0, 5).map((f) => f.text)] : []), ...(mine?.length ? ["On your websites.", ...mine.slice(0, 3).map((x) => `${x.title}.`)] : []),
      ...(r.studies.length ? [`I found ${r.studies.length} studies. The first is: ${r.studies[0].title}.`] : []), ...(r.books.length ? ["Books.", ...r.books.slice(0, 3).map((b) => `${b.title}${b.who ? `, by ${b.who}` : ""}${b.access === "free" ? ", free to read" : ""}.`)] : [])];
  }
  const d = player.facts && pages.get(s.id)?.digest;
  if (d) return [title, d.read.length > 1 ? `Here's what ${d.read.length} websites report.` : `This is from ${nameOf(d.read[0])} alone.`, ...d.facts.map((f) => f.text), ...(d.why.length ? ["And why.", ...d.why.map((f) => f.text)] : [])];
  const others = s.outlets.filter((o) => o !== s.source && o !== "hn").length;
  const job = player.full ? pages.get(s.id) : null, page = job?.page;
  const body = page?.body.length ? page.body.map((b) => b.text) : page?.headlines.length ? ["Here's what's on the page.", ...page.headlines.map((h) => (/[.?!…]$/.test(h.title) ? h.title : `${h.title}.`))] : [s.text];
  return [`From ${nameOf(job?.from?.source || s.source)}${others ? ` and ${others} other${others === 1 ? "" : "s"}` : ""}.`, title, ...body].filter(Boolean);
}
async function play(list, from, { headlines = false, facts = false, full = prefs.full } = {}) {
  if (!speaker.supported) return caption("This browser can't read out loud. Try Chrome, Edge or Safari.");
  if (!list.length) return tell("There's nothing here to read.", lastByVoice);
  speaker.stop();
  Object.assign(player, { list, at: Math.max(0, Math.min(from, list.length - 1)), on: true, headlines, facts, full: full && !headlines && !facts });
  const run = (player.run = Symbol());
  controls();
  for (; player.at < list.length; player.at++) {
    const s = list[player.at], next = list[player.at + 1];
    select(s, false); mark(true);
    if (player.full) {
      if (!s.whole && !pages.get(s.id)?.page) { caption("Scanning the page"); const w = scan(s); drawReader(); await w; if (player.run !== run) return; }
      if (next) scan(next);                     // have the next one ready
    }
    caption(list.length > 1 ? `Reading ${player.at + 1} of ${list.length}` : "Reading");
    // with a co-host, the two voices take turns
    const done = await speaker.say(script(s), prefs.cohost && player.at % 2 ? prefs.cohost : prefs.voice);
    if (player.run !== run) return;             // something else took over
    if (!done) { player.on = false; mark(); return controls(); }
    if (!prefs.opened.includes(s.id)) { prefs.opened.push(s.id); savePrefs(); }
  }
  player.at = list.length - 1; player.on = false;
  mark(); controls();
  caption(list.length > 1 ? "That's everything on this list." : "Done.");
  speakAnnouncements();
}
function halt(message = "Stopped.") { player.run = null; player.on = false; speaker.stop(); mark(); controls(); if (message) caption(message); }
const again = (at) => play(player.list, at, { headlines: player.headlines, facts: player.facts, full: player.full });
function skip(by) {
  if (!player.list.length) return play(visible(), 0);
  const to = player.at + by;
  return to >= player.list.length ? halt("That's the last story.") : again(to);
}
const resume = () => (player.list.length ? again(player.at) : play(visible(), 0));
function controls() {
  const mid = player.list.length > 1 && player.at < player.list.length - 1;
  $("read").setAttribute("aria-label", player.on ? "Pause" : mid ? "Continue reading" : "Read the news");
  $("read").classList.toggle("is-on", player.on);
  for (const b of $("depth").children) b.setAttribute("aria-pressed", String(prefs.full === (b.dataset.full === "true")));
  if (!player.on) glow("");
}
function mark(scroll = false) {
  const id = player.on ? player.list[player.at]?.id : null;
  for (const li of $("stories").children) {
    const on = li.dataset.id === id;
    li.classList.toggle("is-speaking", on);
    li.classList.toggle("is-current", li.dataset.id === current?.id);
    if (on && scroll) li.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
}

/** Speak up about new arrivals, but only ones worth interrupting for: several websites, or straight into the top ten. */
function announce(arrived) {
  const top = new Set(stories.slice(0, 10).map((s) => s.id));
  announcements.push(...arrived.filter((s) => s.urgent || s.outlets.length > 1 || top.has(s.id)).sort((a, b) => b.urgent - a.urgent).slice(0, 3));
  speakAnnouncements();
}
function speakAnnouncements() {
  if (player.on || speaker.speaking || !announcements.length) return;
  const list = announcements.splice(0);
  speaker.say(list[0].urgent ? "Emergency alert." : "New story.").then((ok) => ok && !player.on && play(list, 0, { full: false }));
}

/* ---------- listening ---------- */
let awakeUntil = 0, wakeLock = null;
const listener = new Listener({
  onSpeech(said) {
    const c = parseCommand(said, Date.now() < awakeUntil && !speaker.speaking);
    if (!c) { if (!player.on && !speaker.speaking) caption(`Heard “${said.slice(0, 80)}”. Start with “Smoses”.`); return; }
    awakeUntil = Date.now() + AWAKE;
    lastByVoice = true;
    try { obey(c, said); } finally { setTimeout(() => { lastByVoice = false; }, 8000); }
  },
  onState(state) {
    const on = listener.on;
    $("mic").setAttribute("aria-pressed", String(on));
    $("mic").setAttribute("aria-label", on ? "Turn the microphone off" : "Turn the microphone on");
    $("mic-big").textContent = on ? "Turn the mic off" : "Turn the mic on";
    if (state === "retrying") caption("Lost the speech service. Reconnecting.");
    if (state === "blocked") caption("The microphone is blocked. Allow it for this site in your browser's settings, then press the mic again.");
    if (state === "nomic") caption("No microphone found.");
    if (!on) { wakeLock?.release().catch(() => {}); wakeLock = null; }
  },
});
async function keepScreenOn() {        // a phone that locks its screen stops listening
  if (!listener.on || wakeLock || document.visibilityState !== "visible") return;
  try { wakeLock = await navigator.wakeLock?.request("screen"); wakeLock?.addEventListener("release", () => { wakeLock = null; }); } catch { /* battery saver says no */ }
}
async function setMic(on) {
  if (on && !listener.supported) return caption("This browser can't listen. Use Chrome or Edge for voice commands.");
  prefs.mic = on; savePrefs();
  if (!on) { listener.stop(); return caption("Mic off."); }
  caption("Listening. Say “Smoses, read the news”.");
  await listener.start(); keepScreenOn();
}

function obey(c, said) {
  const playing = player.on || player.at >= 0 ? player.list[player.at] : null;
  const pick = (n) => (n ? visible()[n - 1] : (player.on ? playing : current) || visible()[0]);
  const say = (t) => { if (player.on) halt(null); return tell(t, true); };
  switch (c.cmd) {
    case "wake": return say("Yes?");
    case "sleep": halt(null); return setMic(false);
    case "stop": halt(); player.list = []; player.at = -1; return controls();
    case "pause": return halt("Paused. Say “Smoses, continue”.");
    case "resume": case "repeat": return resume();
    case "next": return skip(1);
    case "previous": return skip(-1);
    case "research": return lookUp(c.arg, { books: c.books, aloud: true });
    case "facts": { const s = pick(c.n); return s ? showFacts(s, true) : say("Pick a story first."); }
    case "brief": return play(briefing(stories), 0, { full: false });
    case "camera": return openCamera();
    case "snap": return $("camera").open ? readShot(camera.frame()) : openCamera();
    case "settings": if (player.on) halt(null); if ($("camera").open) $("camera").close(); return openSettings(c.arg);
    case "close": for (const d of document.querySelectorAll("dialog[open]")) d.close(); document.body.classList.remove("is-open"); return caption("Closed.");
    case "scroll": {
      const box = document.querySelector("dialog[open] .panel:not([hidden])") || (document.body.classList.contains("is-open") ? $("reader") : document.scrollingElement);
      return c.arg === "top" ? box.scrollTo({ top: 0 }) : c.arg === "bottom" ? box.scrollTo({ top: box.scrollHeight }) : box.scrollBy({ top: innerHeight * (c.arg === "up" ? -0.7 : 0.7) });
    }
    case "address": return scanAddress(c.arg).then(() => { if (pages.get(current?.id)?.page) play([current], 0, { full: true }); });
    case "addsite": openSettings("sites"); return addSite(c.arg).then(() => say($("add-note").textContent));
    case "site": {
      const hits = feed.sources.filter((s) => s.name.toLowerCase().replace(/^the /, "").includes(c.arg) || c.arg.includes(s.name.toLowerCase().replace(/^the /, "")));
      if (!hits.length) return say(`I don't have a website called ${c.arg}.`);
      setSites(hits.map((s) => s.id), c.on); return say(`${hits.map((s) => s.name).join(" and ")} ${c.on ? "on" : "off"}.`);
    }
    case "taste": prefs.topics[c.arg] = c.value; savePrefs(); redraw(); return say(`${label(c.arg)} ${c.value > 0 ? "followed" : c.value < 0 ? "muted" : "back to normal"}.`);
    case "depth": prefs.full = player.full = c.arg; savePrefs(); controls(); return player.on ? resume() : say(c.arg ? "I'll read full stories." : "I'll read summaries.");
    case "volume": prefs.volume = speaker.volume = Math.round(Math.max(0.2, Math.min(1, prefs.volume + c.arg)) * 10) / 10; savePrefs(); return player.on ? resume() : say(prefs.volume === 1 && c.arg > 0 ? "That's as loud as I go. Turn your device up." : "How's this?");
    case "time": return say(`It's ${new Date().toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" })}.`);
    case "voice": {
      const have = [...AI_VOICES.filter((v) => prefs.ai.includes(unitOf(v.id))).map((v) => [v.id, v.name]), ...speaker.voices().map((v) => [v.voiceURI, v.name])];
      const next = c.arg ? have.find(([, n]) => n.toLowerCase().includes(c.arg)) : have[(have.findIndex(([id]) => id === prefs.voice) + 1) % have.length];
      if (!next) { const v = AI_VOICES.find((x) => x.name.toLowerCase() === c.arg); return say(v ? `${v.name} isn't downloaded yet. Get it under Voices.` : `I don't have a voice called ${c.arg}.`); }
      prefs.voice = speaker.voice = next[0]; if (prefs.cohost === next[0]) prefs.cohost = ""; savePrefs(); if ($("settings").open) drawVoices();
      return player.on ? resume() : say("How do I sound?");
    }
    case "full": { const s = pick(c.n); return s ? play([s], 0, { full: true }) : say("Pick a story first."); }
    case "read": {
      const list = visible(), part = c.count ? list.slice(0, c.count) : c.headlines ? list.slice(0, 10) : list;
      if (c.from > part.length) return say(`There ${part.length === 1 ? "is only 1 story" : `are only ${part.length} stories`} here.`);
      return play(part, c.from - 1, { headlines: c.headlines });
    }
    case "filter": show(c.arg); return c.read ? play(visible(), 0) : say(`${label(c.arg)}. ${visible().length} stories.`);
    case "search": {
      show("top", c.arg);
      const n = visible().length;
      if (!n) return say(`I found nothing about ${c.arg}.`);
      return c.read ? play(visible(), 0) : say(`${n} ${n === 1 ? "story" : "stories"} about ${c.arg}.`);
    }
    case "more": {
      const s = pick(c.n); if (!s) return say("Pick a story first.");
      const others = s.links.filter((l) => l.source !== s.source);
      return others.length ? say(others.slice(0, 3).map((l) => `${nameOf(l.source)} says: ${l.title}.`).join(" ")) : play([s], 0, { full: true });
    }
    case "open": { const s = pick(c.n); if (!s) return say("Pick a story first."); select(s, true, true); return caption("Opened."); }
    case "save": { const s = pick(c.n); if (!s) return; if (!isSaved(s)) toggleSave(s); return caption("Saved."); }
    case "like": { const s = pick(0); return s ? like(s) : say("Pick a story first."); }
    case "dislike": { const s = pick(0); if (!s) return say("Pick a story first."); dislike(s); return player.on ? skip(1) : undefined; }
    case "faster": case "slower": setRate(prefs.rate + (c.cmd === "faster" ? 0.2 : -0.2)); return player.on ? resume() : say("How's this?");
    case "refresh": return refresh(true);
    case "help": return say("You can say: brief me, just the facts, read the news, read emergency alerts, read world news, read whistleblowers, read the full story, read A I news, what's new, next, pause, tell me more, save this, open the camera, scan a web address, change voice, or search for something.");
    default: return player.on ? undefined : tell(`I heard “${said}”, but I don't know that one. Try “help”.`);
  }
}
const label = (id) => ({ top: "Top stories", new: "Newest", saved: "Saved" })[id] || TOPICS.find((t) => t.id === id)?.name || id;
function setRate(r) { prefs.rate = speaker.rate = Math.round(Math.max(0.7, Math.min(1.8, r)) * 10) / 10; $("set-rate").value = prefs.rate; $("rate-label").textContent = `${prefs.rate}×`; savePrefs(); }
function setPitch(p) { prefs.pitch = speaker.pitch = Math.round(p * 10) / 10; $("set-pitch").value = prefs.pitch; $("pitch-label").textContent = prefs.pitch === 1 ? "normal" : prefs.pitch < 1 ? "lower" : "higher"; savePrefs(); }

/* ---------- settings ---------- */
function choices(name, options, now, pickOne) {
  const box = el("div", { className: "seg" });
  box.append(...options.map(([text, v]) => {
    const b = el("button", { type: "button", textContent: text, onclick() { pickOne(v); for (const x of box.children) x.setAttribute("aria-pressed", String(x === b)); } });
    b.setAttribute("aria-label", `${name}: ${text}`); b.setAttribute("aria-pressed", String(v === now));
    return b;
  }));
  return box;
}
function openSettings(tab) {
  $("set-topics").replaceChildren(...TOPICS.map((t) => el("div", { className: "taste" }, el("span", { textContent: t.name }),
    choices(t.name, [["Mute", -3], ["Normal", 0], ["Follow", 2]], prefs.topics[t.id] || 0, (v) => { prefs.topics[t.id] = v; savePrefs(); redraw(); }))));
  $("set-muted").value = prefs.muted.join(", "); $("set-names").value = prefs.names.join(", ");
  $("set-auto").checked = prefs.auto; $("set-scan").checked = prefs.scan; $("set-junk").checked = !prefs.junk; $("set-free").checked = prefs.freeOnly; $("set-pics").checked = prefs.pics;
  $("bookmarklet").href = `javascript:(()=>{const a=[...document.querySelectorAll('article,main')].sort((a,b)=>b.innerText.length-a.innerText.length)[0]||document.body;window.open(${JSON.stringify(new URL("./#read=", location.href.split(/[?#]/)[0]).href)}+encodeURIComponent(JSON.stringify({t:document.title,u:location.href,x:a.innerText.slice(0,80000)})),'smoses')})()`;
  $("blocked-total").textContent = prefs.blocked.toLocaleString();
  setRate(prefs.rate); setPitch(prefs.pitch); drawSites(); drawVoices(); note("");
  pickTab(tab);
  if (!$("settings").open) $("settings").showModal();
}
function pickTab(name) {
  for (const b of $("tabs").children) { const on = b.id === `tab-${name}`; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; $(b.getAttribute("aria-controls")).hidden = !on; }
}
const DESK = { own: "Yours", alert: "Official emergency alerts", tech: "Tech", world: "World news", watch: "Whistleblowers and investigations" };
function drawSites() {
  const own = prefs.sites.filter((s) => !feed.sources.some((f) => f.id === s.id)).map((s) => ({ ...s, own: true, ok: true, count: 0 }));
  const focus = document.activeElement?.dataset?.site, all = [...own, ...feed.sources];
  $("sites").replaceChildren(...Object.keys(DESK).flatMap((d) => {
    const list = all.filter((s) => (s.own ? "own" : s.desk || "tech") === d), any = list.some((s) => switchedOn(s.id));
    if (!list.length) return [];
    const flip = key(any ? "Turn off" : "Turn on", () => setSites(list.map((s) => s.id), !any));
    flip.setAttribute("aria-label", `${flip.textContent} all: ${DESK[d]}`);
    return [el("li", { className: "desk" }, el("h3", { textContent: DESK[d] }), flip), ...list.map(siteRow)];
  }));
  if (focus) $("sites").querySelector(`[data-site="${CSS.escape(focus)}"]`)?.focus();
}
function siteRow(s) {
  const on = switchedOn(s.id);
  const box = el("input", { type: "checkbox", checked: on, onchange(e) { setSites([s.id], e.target.checked); } });
  box.setAttribute("aria-label", s.name); box.dataset.site = s.id;
  const address = s.own ? `${canonical(prefs.sites.find((x) => x.id === s.id)?.url || "")} · ` : "";
  const li = el("li", { className: `site${on ? "" : " is-off"}` }, box,
    el("div", { className: "site__name" }, el("b", { textContent: s.name }), el("span", { className: on && !s.ok ? "is-bad" : "", textContent: !on ? "Off" : !s.ok ? s.why || "Not answering right now" : `${address}${s.count ? `${s.count} ${s.desk === "alert" ? (s.count === 1 ? "alert" : "alerts") : "stories"}${s.wall ? ", charges for most stories" : ""}` : s.desk === "alert" ? "No alerts right now" : "waiting for the next scan"}` })),
    choices(s.name, [["Last", 0.5], ["Normal", 1], ["First", 1.8]], prefs.rank[s.id] || 1, (v) => { prefs.rank[s.id] = v; savePrefs(); redraw(); }));
  if (s.own) { const b = key("Remove", () => { prefs.sites = prefs.sites.filter((x) => x.id !== s.id); feed.sources = feed.sources.filter((x) => x.id !== s.id); feed.items = feed.items.filter((i) => i.source !== s.id); savePrefs(); store("smoses-feed", feed); redraw(); drawSites(); }); b.setAttribute("aria-label", `Remove ${s.name}`); li.append(b); }
  return li;
}
function setSites(ids, on) {
  prefs.off = on ? prefs.off.filter((x) => !ids.includes(x)) : [...new Set([...prefs.off, ...ids])];
  savePrefs(); redraw(); drawSites();
}
function note(text, bad = false) { $("add-note").textContent = text; $("add-note").classList.toggle("is-bad", bad); }
async function addSite(text) {
  if (!text.trim()) return $("add-url").focus();
  if (prefs.sites.length >= MAX_SITES) return note(`You can add up to ${MAX_SITES} websites. Remove one first.`, true);
  note("Scanning the website");
  try {
    const got = await api(`api/site?url=${encodeURIComponent(text.trim())}`), id = `site:${canonical(got.url)}`;
    if (prefs.sites.some((s) => s.id === id)) return note(`${got.name} is already on your list.`, true);
    prefs.sites.push({ id, name: got.name, url: got.url }); savePrefs();
    $("add-url").value = "";
    note(`Added ${got.name}, with ${got.items.length} stories.`);
    drawSites();
    while (loading) await new Promise((r) => setTimeout(r, 200));
    refresh();
  } catch (e) { note(e.known ? e.message : "Couldn't reach the scanner. Try again.", true); }
}
const HELLO = "Good evening. Here is the latest from Smoses News.";
function voiceRow(id, name, about, known) {
  const isMain = id === prefs.voice && known, isCo = id === prefs.cohost;
  const set = (main, co) => { prefs.voice = speaker.voice = main; prefs.cohost = co; savePrefs(); drawVoices(); };
  const keys = [key("Hear it", () => { if (player.on) halt(null); speaker.say(HELLO, id); }),
    key("Main", () => set(isMain ? "" : id, isCo ? "" : prefs.cohost), isMain), key("Co-host", () => set(isMain ? "" : prefs.voice, isCo ? "" : id), isCo)];
  for (const k of keys) k.setAttribute("aria-label", `${k.textContent}: ${name}`);
  return el("li", { className: "voice" }, el("div", { className: "voice__name" }, el("b", { textContent: name }), el("span", { textContent: about })), ...keys);
}
function aiRow(v) {
  const s = ai.of(v.id), have = prefs.ai.includes(unitOf(v.id));
  if (have && s.is !== "failed") return voiceRow(v.id, v.name, `${v.about}, ${v.licence}`, true);
  const busy = s.is === "loading", b = key(busy ? (s.part ? `${Math.round(s.part * 100)}%` : "Starting") : s.is === "failed" ? "Try again" : `Get, ${v.mb} MB`, () => getVoice(v.id));
  b.disabled = busy; b.setAttribute("aria-label", `${b.textContent}: ${v.name}`);
  return el("li", { className: "voice" }, el("div", { className: "voice__name" }, el("b", { textContent: v.name }), el("span", { className: s.is === "failed" ? "is-bad" : "", textContent: s.is === "failed" ? s.why : `${v.about}, ${v.licence}` })), b);
}
async function getVoice(id) {
  speaker.unlock();
  if (!(await ai.load(id))) return;
  if (!prefs.ai.includes(unitOf(id))) prefs.ai.push(unitOf(id));
  if (!isAi(prefs.voice)) prefs.voice = speaker.voice = id;       // you asked for it, so it takes over from the device's voice
  savePrefs(); drawVoices(); status();
  if (!player.on && $("settings").open) speaker.say(HELLO, id);
}
/** Called as a voice downloads. */
function onVoice(unit, s) {
  if (!$("settings").open) return;
  const first = AI_VOICES.find((v) => unitOf(v.id) === unit), b = first && $("ai-voices").querySelector(`[aria-label$=": ${first.name}"]`);
  if (s.is === "loading" && s.part && b?.disabled) b.textContent = `${Math.round(s.part * 100)}%`; else drawVoices();
}
let gpu = null;                          // null until we know whether this browser can use a graphics chip
function drawVoices() {
  if (gpu === null) { gpu = false; navigator.gpu?.requestAdapter().then((a) => { gpu = !!a; if (gpu) drawVoices(); }).catch(() => {}); }
  const studioReady = prefs.ai.includes("ai:kokoro"), studio = AI_VOICES.filter((v) => v.studio);
  $("ai-voices").replaceChildren(...(ai.supported ? AI_VOICES.filter((v) => !v.studio).map(aiRow) : [el("li", { className: "voice" }, "This browser can't run AI voices.")]));
  if (ai.supported && (gpu || studioReady)) $("ai-voices").append(...(studioReady ? studio.map(aiRow) : [aiRow({ ...studio[0], name: "Studio set", about: `${studio.length} richer voices, for computers with a graphics chip` })]));
  $("forget-ai").hidden = !prefs.ai.length;
  const list = speaker.voices(), region = (l) => { try { return new Intl.DisplayNames(["en"], { type: "region" }).of(l.split(/[-_]/)[1]); } catch { return l; } };
  if (!list.length) return $("voices").replaceChildren(el("li", { className: "voice" }, el("div", { className: "voice__name" }, el("b", { textContent: "Your device's standard voice" }), el("span", { textContent: speaker.device ? "This browser hasn't offered any others." : "This browser has no voices of its own. Get an AI voice above." }))));
  $("voices").replaceChildren(...list.map((v) => voiceRow(v.voiceURI, v.name.replace(/^(Microsoft|Google) /, "").replace(/ Online \(Natural\).*| - English.*/, ""), region(v.lang) || v.lang, true)));
}

/* ---------- your account ---------- */
account = new Account({
  get: () => prefs,
  apply(changes) { Object.assign(prefs, changes); Object.assign(speaker, { rate: prefs.rate, pitch: prefs.pitch }); setNicknames(prefs.names); savePrefs(); redraw(); refresh(); },
  onChange: () => drawAccount(),
  memory: { read: () => recall("smoses-account", null), write: (v) => store("smoses-account", v), clear: () => { try { localStorage.removeItem("smoses-account"); } catch { /* storage is off */ } } },
});
function drawAccount() {
  const on = !!account.user;
  $("acct-in").hidden = on; $("acct-on").hidden = !on;
  $("acct-who").textContent = account.user;
  $("acct-note").textContent = account.trouble; $("acct-note").classList.toggle("is-bad", !!account.trouble && account.trouble !== "Account deleted.");
}
async function enter(isNew) {
  const user = $("acct-user").value, pass = $("acct-pass").value, note = (t, bad) => { $("acct-note").textContent = t; $("acct-note").classList.toggle("is-bad", bad); };
  if (!user.trim() || !pass) return note("Type a username and a password.", true);
  note(isNew ? "Creating your account" : "Signing in", false);
  try { await account.enter(user, pass, isNew); $("acct-pass").value = ""; if ($("settings").open) openSettings("account"); } catch (e) { note(e.name === "OperationError" ? "That username and password don't match." : e.message, true); }
}

/* ---------- wiring ---------- */
$("views").replaceChildren(...["top", "new", ...TOPICS.map((t) => t.id), "saved"].map((id) => {
  const b = el("button", { type: "button", onclick: () => show(id) }, el("span", { textContent: label(id) }), el("i"));
  b.dataset.view = id; return b;
}));
$("read").onclick = () => (player.on ? halt("Paused.") : resume());
$("prev").onclick = () => skip(-1);
$("next").onclick = () => skip(1);
$("mic").onclick = $("mic-big").onclick = () => setMic(!listener.on);
for (const b of $("depth").children) b.onclick = () => { prefs.full = b.dataset.full === "true"; player.full = prefs.full; savePrefs(); if (player.on) resume(); else controls(); };
$("close").onclick = () => document.body.classList.remove("is-open");
addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("settings").open) document.body.classList.remove("is-open"); });
$("more").onclick = () => { limit += PAGE; render(); };
$("fresh").onclick = () => show("new");
$("scan").onsubmit = (e) => { e.preventDefault(); scanAddress($("scan-url").value); };
$("search").onsubmit = (e) => { e.preventDefault(); lookUp($("q").value, { books: e.submitter?.id === "find-book" }); };
$("acct-in").onsubmit = (e) => { e.preventDefault(); enter(e.submitter?.id === "acct-new"); };
$("acct-out").onclick = () => account.leave();
$("acct-gone").onclick = async () => { if (confirm("Delete this account? Your choices stay on this device.")) try { await account.remove(); } catch (e) { $("acct-note").textContent = e.message; } };
$("cam").onclick = openCamera;
$("cam-close").onclick = () => $("camera").close();
$("camera").onclose = () => camera.stop();
$("cam-snap").onclick = () => readShot(camera.frame());
$("cam-flip").onclick = () => camera.flip().catch(() => { $("cam-note").textContent = "There's no other camera to switch to."; });
$("cam-file").onchange = (e) => { const f = e.target.files[0]; e.target.value = ""; readShot(f); };
$("brief").onclick = () => play(briefing(stories), 0, { full: false });
$("offer-yes").onclick = () => { openSettings("voices"); getVoice(AI_VOICES[0].id); };
$("offer-no").onclick = () => { prefs.noAi = true; savePrefs(); status(); };
$("forget-ai").onclick = async () => { halt(null); await ai.forget(); prefs.ai = []; if (isAi(prefs.voice)) prefs.voice = speaker.voice = ""; if (isAi(prefs.cohost)) prefs.cohost = ""; savePrefs(); drawVoices(); };
for (const e of ["pointerdown", "keydown"]) addEventListener(e, () => (isAi(prefs.voice) || isAi(prefs.cohost) || $("settings").open) && speaker.unlock(), { passive: true });
$("q").oninput = (e) => { query = e.target.value.trim(); limit = PAGE; render(); };
for (const b of document.querySelectorAll("[data-open]")) b.onclick = () => openSettings(b.dataset.open);
for (const b of $("tabs").children) b.onclick = () => pickTab(b.id.slice(4));
$("tabs").onkeydown = (e) => {
  const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!by) return;
  const all = [...$("tabs").children], to = all[(all.indexOf(document.activeElement) + by + all.length) % all.length];
  pickTab(to.id.slice(4)); to.focus();
};
$("settings-close").onclick = () => $("settings").close();
$("add").onsubmit = (e) => { e.preventDefault(); addSite($("add-url").value); };
$("all-on").onclick = () => setSites(feed.sources.map((s) => s.id), true);
$("all-off").onclick = () => setSites(feed.sources.map((s) => s.id), false);
const commas = (t) => t.split(",").map((w) => w.trim()).filter(Boolean);
$("set-muted").onchange = (e) => { prefs.muted = commas(e.target.value); savePrefs(); redraw(); };
$("set-names").onchange = (e) => { prefs.names = commas(e.target.value); setNicknames(prefs.names); savePrefs(); };
$("set-auto").onchange = (e) => { prefs.auto = e.target.checked; savePrefs(); if (prefs.auto) tell("I'll read big new stories as they arrive.", true); };
$("set-scan").onchange = (e) => { prefs.scan = e.target.checked; savePrefs(); };
$("set-junk").onchange = (e) => { prefs.junk = !e.target.checked; savePrefs(); redraw(); };
$("set-free").onchange = (e) => { prefs.freeOnly = e.target.checked; savePrefs(); redraw(); };
$("set-pics").onchange = (e) => { prefs.pics = e.target.checked; savePrefs(); render(); };
$("set-rate").oninput = (e) => setRate(Number(e.target.value));
$("set-pitch").oninput = (e) => setPitch(Number(e.target.value));
$("reset").onclick = () => { Object.assign(prefs, { learned: {}, hidden: [] }); savePrefs(); redraw(); tell("Forgotten. Starting fresh."); $("settings").close(); };
if (speaker.supported) speechSynthesis.addEventListener?.("voiceschanged", () => $("settings").open && drawVoices());
addEventListener("pagehide", () => speaker.stop());
addEventListener("online", () => refresh());
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  if (Date.now() - feed.updated > REFRESH) refresh();
  keepScreenOn(); account.pull();
});

rebuild(); render(); controls(); refresh(); drawAccount(); account.pull();
for (const id of new Set([prefs.voice, prefs.cohost])) if (isAi(id) && prefs.ai.includes(unitOf(id))) ai.load(id);     // already downloaded: have it warmed up
{ // a page shared to Smoses from another app, or sent by the "Read with Smoses" bookmark
  const q = new URLSearchParams(location.search), sent = q.get("scan") || q.get("url") || (q.get("text") || "").match(/https?:\/\/\S+/)?.[0];
  takeSent(); addEventListener("hashchange", takeSent);
  if (sent) { history.replaceState(null, "", location.pathname); scanAddress(sent); }
}
setInterval(refresh, REFRESH);
setInterval(status, 30e3);
// if you left the mic on last time and the browser still allows it, carry on listening
if (prefs.mic && listener.supported) navigator.permissions?.query({ name: "microphone" }).then((p) => { if (p.state === "granted") setMic(true); }).catch(() => {});
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
