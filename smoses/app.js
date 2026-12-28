// Smoses: loads the news, keeps it fresh, scans pages without their ads, reads it out and does what you say.
import { check, terms, suggestions } from "./watch.js";
import { TOPICS, words, ago, briefing, buildStories, canonical, cluster, emptyPrefs, freshStories, frontPage, current as stillOn, learn, topicsOf } from "./engine.js";
import { AI_VOICES, AiVoices, PACK_UNIT, STUDIO_UNIT, castFor, isAi, unitOf } from "./ai-voice.js";
import { Account } from "./account.js";
import { askWiki } from "./wiki.js";
import { justFacts } from "./digest.js";
import { about, cores, rival, setShare, testCpu, testGpu } from "./bench.js";
import { Brain } from "./brain.js";
import { companion } from "./companion.js";
import { askGoogle } from "./google.js";
import { Log } from "./log.js";
import { toneOf } from "./mood.js";
import { Rest } from "./rest.js";
import { FACES } from "./scene.js";
import { Hardware } from "./hardware.js";
import { isQuiet, sayTime, slot, worthSaying } from "./schedule.js";
import { setup } from "./setup.js";
import { Camera, readPicture } from "./camera.js";
import { Listener, Speaker, parseCommand, sentences, setNicknames, learnGuess } from "./voice.js";
import { Tap, record, foldIn, identify } from "./speaker.js";
import { connect as connectOrqify, status as orqifyStatus, room as orqifyRoom, findTitle as orqifyFind } from "./orqify.js";

AbortSignal.timeout ??= (ms) => { const c = new AbortController(); setTimeout(() => c.abort(), ms); return c.signal; };       // older devices

const $ = (id) => document.getElementById(id);
const hw = new Hardware(); hw.onChange = () => { if ($("settings").open && !$("p-computer").hidden) drawComputer(); };
const diary = new Log(), log = (text, kind) => diary.add(text, kind);
const REFRESH = 2 * 60e3, PAGE = 30, KEEP = 1200, MAX_SITES = 20;
const AWAKE = 9000;                    // after a command you can follow up without the name for this long

/* ---------- what's remembered on this device ---------- */
const recall = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const store = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or off: carry on without it */ } };
const prefs = { ...emptyPrefs(), sites: [], names: [], saved: [], opened: [], rate: 1.1, pitch: 1, heard: {}, voices: [], volume: 1, voice: "", cohost: "", ai: [], noAi: false, freeOnly: false, mic: false, setUp: false, how: "big", every: 0, clock: 0, quietFrom: "22:00", quietTo: "07:00", expressive: true, cast: false, face: "diver", quality: "auto", restAfter: 10, kiosk: false, h24: false, place: null, font: "standard", size: 1, light: true, keys: true, brain: "", google: "", power: 1, full: false, scan: true, pics: true, blocked: 0, ...recall("smoses-prefs", {}) };
// Orqify's pairing token stays on this device only -- it isn't in the synced account prefs, since
// it's a key to a PC on this network and syncing it elsewhere would hand that PC's control to every
// device on the account, not just this one.
const orqify = recall("smoses-orqify", { url: "", token: "", name: "" });
const saveOrqify = () => store("smoses-orqify", orqify);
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
  const voice = lastByVoice; log("Checking your websites for news", "busy");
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
    for (const s of sources) { const was = down.has(s.id); if (!switchedOn(s.id)) continue; if (!s.ok && !was) { down.add(s.id); log(`${s.name} isn't answering. I'll keep trying it.`, "bad"); } else if (s.ok && was) { down.delete(s.id); log(`${s.name} is back.`); } }
    failed = false;
    rebuild();
    const arrived = first ? [] : freshStories(stories, seen);
    for (const s of arrived) fresh.set(s.id, s);
    if (arrived.length && !byHand && busyReading()) waiting += arrived.length; else { waiting = 0; render(); }
    if (byHand) await tell(arrived.length ? `${arrived.length} new ${arrived.length === 1 ? "story" : "stories"}.` : "You're up to date.", voice);
    log(`Checked ${sources.filter((s) => switchedOn(s.id) && s.ok).length} websites. ${arrived.length ? `${arrived.length} new ${arrived.length === 1 ? "story" : "stories"}` : "Nothing new"}.`);
    if (arrived.length) announce(arrived);
    lookOut();
  } catch {
    failed = true; log("Couldn't reach the news. I'll try again in two minutes.", "bad");
    if (byHand) tell("I couldn't reach the news. I'll keep trying.", voice);
    if (!feed.items.length) render();
  }
  loading = false;
  status();
  if ($("settings").open) drawSites();
}
const down = new Set();
// don't shuffle the page under someone who is partway down it
const busyReading = () => scrollY > 300 || document.body.classList.contains("is-open") || $("stories").contains(document.activeElement) || $("settings").open;
const rebuild = () => { stories = buildStories(feed.items, feed.sources, prefs); };
const redraw = () => { rebuild(); render(); };

function status() {
  const on = feed.sources.filter((s) => switchedOn(s.id)), up = on.filter((s) => s.ok).length;
  $("live-dot").classList.toggle("is-down", failed);
  for (const b of $("views").children) { const id = b.dataset.view; b.lastChild.textContent = countOf(id) || ""; b.hidden = !["top", "following", "found", "new", "alert", "world", "ai", "saved", view].includes(id) && !(prefs.topics[id] > 0); }
  $("offer").hidden = !ai.supported || prefs.noAi || !!prefs.ai.length;
  $("live").textContent = failed ? (feed.updated ? `Offline, stories from ${ago(feed.updated)}` : "Can't reach the news")
    : feed.updated ? `${up} of ${on.length} websites live, updated ${ago(feed.updated)}` : "Loading";
  $("fresh").hidden = !waiting;
  $("fresh").textContent = `Show ${waiting} new ${waiting === 1 ? "story" : "stories"}`;
}

/* ---------- the watch list ---------- */
let watching = false;
async function lookOut() {
  if (watching) return;
  watching = true;
  const news = await check(prefs, stories, api).catch(() => []);
  watching = false;
  savePrefs(); mark(); if (view === "found") render();
  if (!news.length) return;
  log(`Found ${news.length} new on your watch list`);
  if (prefs.watchTell === false || isQuiet(new Date(), prefs.quietFrom, prefs.quietTo)) return;
  if (globalThis.Notification?.permission === "granted") try { new Notification(`Smoses: ${news[0].term}`, { body: news[0].title, tag: "smoses-watch" }); } catch { /* some phones only allow this from the home screen app */ }
  announcements.push(...news.slice(0, 3)); speakAnnouncements();
}

/* ---------- the list ---------- */
// One whole sentence saying what happened. Cut-off teasers are dropped: the headline already says it better than half a sentence.
function gist(s) {
  const t = (s.text || "").replace(/\s+/g, " ").trim(), first = t.match(/^.{25,}?(?<!\b(?:[A-Z]|Mr|Mrs|Ms|Dr|St|vs|No|Gen|Sen))[.!?]["”’]?(?=\s+["“A-Z0-9]|$)/)?.[0] || "";
  if (/(…|\.\.\.)["”’]?$/.test(first) || first.replace(/\W/g, "").toLowerCase() === s.title.replace(/\W/g, "").toLowerCase()) return "";
  if (first.length <= 90) return first;
  const part = first.match(/^.{35,89}?(?=, (?:but|and|while|which|who|as|after|where)\b|;| but | while | after )/)?.[0];      // a long one is cut at a natural break
  return part ? `${part}.` : "";
}

// The websites you chose yourself, newest first. "New" means since the last time you looked.
const mineOnly = () => stories.filter((s) => s.links.some((l) => prefs.sites.some((x) => x.id === l.source))).sort((a, b) => b.time - a.time);
let since = 0, showOld = false;
const unseen = () => mineOnly().filter((s) => s.time > (view === "following" ? since : prefs.followSeen || 0));

function visible() {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  let list = view === "saved" ? prefs.saved : stories;
  if (view === "new") list = [...stories].sort((a, b) => b.time - a.time);
  else if (view === "top") list = frontPage(stories);
  else if (view === "found") list = prefs.found || [];
  else if (view === "following") list = showOld ? mineOnly() : unseen();
  else if (view !== "saved") list = stories.filter((s) => s.topics.includes(view));
  if (words.length) list = list.filter((s) => { const t = `${s.title} ${s.text} ${s.outlets.map(nameOf).join(" ")}`.toLowerCase(); return words.every((w) => t.includes(w)); });
  return list;
}
const countOf = (id) => (id === "top" || id === "new" ? 0 : id === "following" ? unseen().length : id === "found" ? (prefs.found || []).length : id === "saved" ? prefs.saved.length : stories.filter((s) => s.topics.includes(id)).length);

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
      s.urgent ? el("span", { className: "badge", textContent: "Emergency" }) : null, fresh.has(s.id) ? el("span", { className: "badge", textContent: "New" }) : null),
    el("h3", {}, el("button", { type: "button", textContent: s.title, onclick: () => { opened(s); select(s); } })),
    gist(s) ? el("p", { className: "row__text", textContent: gist(s) }) : null));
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
  $("follow").hidden = view !== "following";
  $("older").textContent = showOld ? "Only what's new" : "Show everything from my websites";
  $("more").hidden = list.length <= limit;
  $("empty").hidden = list.length > 0;
  $("empty").textContent = feed.sources.length && !feed.sources.some((s) => switchedOn(s.id)) ? "Every website is switched off. Turn some on under Websites."
    : !feed.items.length ? (failed ? "The news can't be reached right now. This page keeps trying." : "Collecting the latest stories…")
    : view === "found" && !query ? "Name things to watch for under Settings, then Topics."
    : view === "following" && !query ? (prefs.sites.length ? "Nothing new since you last looked." : "Add a website above and only its newest stories show here.")
    : query ? `Nothing about “${query}” right now.` : view === "saved" ? "Nothing saved yet. Press Save on a story to keep it here." : "No stories here right now.";
  for (const b of $("views").children) b.setAttribute("aria-pressed", String(b.dataset.view === view));
  if (!current) select(list[0], false); else drawReader();
  mark(); status();
}
function show(next, q = "") {
  if (next === "following" && view !== "following") { since = prefs.followSeen || 0; showOld = false; prefs.followSeen = Date.now(); savePrefs(); }
  view = next; query = q; $("q").value = q; limit = PAGE; waiting = 0;
  document.body.classList.remove("is-open");
  render(); scrollTo({ top: 0 });
}

/* ---------- the page scanner ---------- */
const fetched = new Map();             // address to the page, shared by the reader and Just the facts
function getPage(url) {
  if (!fetched.has(url)) {
    const p = api(`api/page?url=${encodeURIComponent(url)}`).then((page) => { prefs.blocked += page.blocked.ads + page.blocked.trackers; savePrefs(); const n = page.blocked.ads + page.blocked.trackers; log(`Read a page on ${new URL(url).hostname.replace(/^www\./, "")}${n ? ` and blocked ${n} ads and trackers` : ""}`); return page; });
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
      if (other?.body.length && !other.partial) { Object.assign(job, { from: l, locked: true }); page = other; error = ""; log(`${nameOf(s.source)} keeps this one locked. Found it free at ${nameOf(l.source)}.`); break; }
    }
    if (!job.from && (!page || page.partial) && !s.id.startsWith("scan ")) { Object.assign(job, { digging: true }); infoFor(s, job); }
    Object.assign(job, page ? { busy: false, page } : { busy: false, error });
  })().then(() => { if (current?.id === s.id) drawReader(true); });
  pages.set(s.id, job);
  if (pages.size > 60) pages.delete(pages.keys().next().value);
  return job.wait;
}
/** Locked everywhere you follow: leave the article alone, and gather the same information from places that give it away. */
async function infoFor(s, job) {
  log(`${nameOf(s.source)} keeps this one locked. Gathering the information from free places.`, "busy");
  const want = [...words(s.title)].slice(0, 7).join(" "), found = [];
  const [r, wiki, google] = await Promise.all([api(`api/research?q=${encodeURIComponent(want || s.title)}`).catch(() => null), askWiki(s.title), prefs.google ? askGoogle(prefs.google, `What are the key facts behind this news story, from sources that are free to read? "${s.title}". ${s.text}`).catch(() => null) : null]);
  const reads = await Promise.all((r?.news || []).slice(0, 5).map((n) => getPage(n.url).then((page) => ({ source: `page:${n.site}`, body: page.partial ? [] : page.body }), () => null)));
  if (s.text) found.push({ source: s.source, body: [{ kind: "text", text: s.text }] });
  found.push(...reads.filter((p) => p?.body.length), ...(wiki || []).slice(0, 2).map((w) => ({ source: "page:Wikipedia", body: [{ kind: "text", text: w.text }] })));
  const d = justFacts(s.title, found);
  if (d.facts.length) job.digest = { ...d, read: found.map((p) => p.source) };
  job.info = google?.text || ""; job.infoFrom = google?.sources || []; job.digging = false;
  log(d.facts.length || job.info ? "Got the information without the locked page." : "Nobody else has published this one yet.", d.facts.length || job.info ? "ok" : "bad");
  if (current?.id === s.id) drawReader(true);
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
  if (s.tool) { box.replaceChildren(...helper.draw(s)); if (keepPlace) box.scrollTop = top; return; }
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
      job.from ? `${nameOf(s.source)} keeps this story locked, so here is ${nameOf(job.from.source)}'s free version.` : page.partial ? `${nameOf(s.source)} keeps the article for subscribers. ${job.digging ? "Gathering the information from free places." : job.digest || job.info ? "Here's the information from free places instead." : "No free website has this information yet."}` : "");
  }
  const copy = page?.body.length ? page.body.map((b) => el(b.kind === "heading" ? "h3" : "p", { className: b.kind === "item" ? "item" : "" }, ...spans(b.text))) : s.text ? [el("p", {}, ...spans(s.text))] : [];
  box.replaceChildren(...[
    image && prefs.pics ? picture(image) : null,
    el("p", { className: "meta" }, el("b", { textContent: nameOf(s.source) }), el("span", { textContent: when(s) }), topics ? el("span", { textContent: topics }) : null),
    el("h2", { className: "line", textContent: s.title }),
    el("div", { className: "acts" }, key("Listen", () => play([s], 0, { full: true })), s.whole || page?.note ? null : key("Just the facts", () => showFacts(s, false)), 
      key(isSaved(s) ? "Saved" : "Save", () => toggleSave(s), isSaved(s)), Object.assign(key("•••", (e) => e.target.parentElement.classList.toggle("is-open")), { className: "key more-acts", ariaLabel: "More actions" }), key("More like this", () => like(s)), key("Not interested", () => dislike(s)), s.id.startsWith("text ") ? null : key("Ask about it", () => helper.guide(s)), page || job?.busy || s.whole ? null : key("Scan full page", () => { scan(s); drawReader(); })),
    bar, job?.info ? el("section", { className: "facts" }, el("h3", { textContent: "The information" }), ...job.info.split(/\n+/).map((t) => el("p", {}, ...spans(t))), el("p", { className: "who", textContent: "Written by Google Gemini from a live search. It can be wrong, so check the sources." }), el("ul", { className: "others" }, ...job.infoFrom.map((x) => el("li", {}, link(x.url, x.title))))) : null,
    job?.digest?.facts.length ? factsBox(job.digest) : null,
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
const ai = new AiVoices(onVoice), brain = new Brain(onBrain);
const speaker = new Speaker({ ai, onPart: glow, onBlocked() { player.on = false; caption("Your browser is blocking sound. Tap play once to allow it."); controls(); } });
Object.assign(speaker, { rate: prefs.rate, pitch: prefs.pitch, volume: prefs.volume, voice: prefs.voice, expressive: prefs.expressive });
setNicknames(prefs.names);

const caption = (text) => { $("say").textContent = text; };
/** Show a reply, and say it too if you asked by voice. */
async function tell(text, aloud = false) { caption(text); if (aloud && !player.on) await speaker.say(text); }

function script(s) {
  const title = /[.?!…]$/.test(s.title) ? s.title : `${s.title}.`;
  if (s.tool) return pages.get(s.id)?.speak || [title];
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
  if (!player.full) return [gist(s) || title];          // summaries: one sentence a story, nothing else
  if (player.full && page?.partial && (job.info || job.digest)) return [`${nameOf(s.source)} keeps this article for subscribers, so here's the information.`, title, ...(job.info ? [job.info] : job.digest.facts.map((f) => f.text))];
  const body = page?.body.length ? page.body.map((b) => b.text) : page?.headlines.length ? ["Here's what's on the page.", ...page.headlines.map((h) => (/[.?!…]$/.test(h.title) ? h.title : `${h.title}.`))] : [s.text];
  return [`From ${nameOf(job?.from?.source || s.source)}${others ? ` and ${others} other${others === 1 ? "" : "s"}` : ""}.`, title, ...body].filter(Boolean);
}
async function play(list, from, { headlines = false, facts = false, full = prefs.full } = {}) {
  if (speaker.supported && list.length) log(`Reading ${list.length === 1 ? `“${list[0].title.slice(0, 60)}”` : `${list.length} stories`} to you`);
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
    const role = prefs.cast && prefs.ai.includes(PACK_UNIT) ? castFor(s.topics) : "";
    const done = await speaker.say(script(s), role || (prefs.cohost && player.at % 2 ? prefs.cohost : prefs.voice), s.tool || s.research ? "calm" : toneOf(s));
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

/** Voice/button control of Orqify, the sister app on the home PC. Fails politely when it isn't connected yet. */
async function doOrqify(action, arg) {
  if (!orqify.url) return say("Orqify isn't connected. Open Settings, Account, and connect it first.");
  try {
    if (action === "status") {
      const s = await orqifyStatus(orqify);
      return say(s.playing ? `${s.room.playing ? "Playing" : "Paused on"} ${s.playing.title} on Orqify.` : "Nothing's on Orqify right now.");
    }
    if (action === "play" && arg) {
      const s = await orqifyStatus(orqify);
      const item = orqifyFind(s.library, arg);
      if (!item) return say(`I can't find "${arg}" on Orqify.`);
      await orqifyRoom(orqify, "load", item.id);
      await orqifyRoom(orqify, "play", item.id);
      return say(`Playing ${item.title} on Orqify.`);
    }
    if (action === "play") { await orqifyRoom(orqify, "play"); return say("Playing on Orqify."); }
    if (action === "pause") { await orqifyRoom(orqify, "pause"); return say("Paused Orqify."); }
    if (action === "next") {
      const s = await orqifyStatus(orqify);
      const at = s.library.findIndex((i) => i.id === s.room.itemId);
      const item = s.library[at + 1];
      if (!item) return say("That's the last thing in the Orqify library.");
      await orqifyRoom(orqify, "load", item.id); await orqifyRoom(orqify, "play", item.id);
      return say(`Playing ${item.title} on Orqify.`);
    }
  } catch (e) { return say(`Orqify: ${e.message}`); }
}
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

/** New arrivals: say them now, or hold them for the next slot or until quiet hours end. Emergencies never wait. */
let held = [], lastClock = null, lastSlot = null, timeDue = false;
function announce(arrived) {
  const list = worthSaying(arrived, prefs.how, new Set(stories.slice(0, 10).map((s) => s.id))), now = list.filter((s) => s.urgent), later = list.filter((s) => !s.urgent), quiet = isQuiet(new Date(), prefs.quietFrom, prefs.quietTo);
  announcements.push(...now.slice(0, 3));
  if (!later.length) { /* nothing more */ } else if (prefs.every || quiet) { held = [...later, ...held].slice(0, 40); log(`Holding ${held.length} ${held.length === 1 ? "story" : "stories"} to tell you ${quiet ? "after quiet hours" : "at the next update"}`); } else announcements.push(...later.slice(0, 3));
  speakAnnouncements();
}
function applyQuality() { rest.scene.quality = prefs.quality === "auto" || !prefs.quality ? hw.suggest() : prefs.quality; }
function tick() {
  applyQuality(); rest.scene.onFrame = (ms) => hw.frame(ms);
  const now = new Date(), quiet = isQuiet(now, prefs.quietFrom, prefs.quietTo), c = `${prefs.clock} ${slot(now, prefs.clock)}`, n = `${prefs.every} ${slot(now, prefs.every)}`;
  if (lastClock !== null && c !== lastClock && c.split(" ")[0] === lastClock.split(" ")[0] && prefs.clock && !quiet) timeDue = true;
  if (held.length && !quiet && (n !== lastSlot || !prefs.every)) { announcements.push(...held.splice(0).sort((a, b) => b.score - a.score).slice(0, 5)); }
  lastClock = c; lastSlot = n; speakAnnouncements(); keepScreenOn();
  if (prefs.restAfter && !rest.on && Date.now() - touched > prefs.restAfter * 60e3 && !player.on && !speaker.speaking && !document.hidden && !$("camera").open && !$("setup").open) rest.open();
}
async function speakAnnouncements() {
  if (player.on || speaker.speaking || $("setup").open || !(announcements.length || timeDue)) return;
  if (timeDue) { timeDue = false; log("Said the time"); if (!(await speaker.say(sayTime(new Date()))) || player.on) return; }
  const list = announcements.splice(0); if (!list.length) return;
  log(`Told you about ${list.length} new ${list.length === 1 ? "story" : "stories"}`);
  const ok = await speaker.say(list[0].urgent ? "Emergency alert." : list.length === 1 ? "New story." : `${list.length} new stories.`, undefined, list[0].urgent ? "urgent" : "calm");
  if (ok && !player.on) play(list, 0, { full: false });
}

/* ---------- listening ---------- */
let awakeUntil = 0, wakeLock = null, pendingGuess = null, pendingUntil = 0;
const listener = new Listener({
  onSpeech(said) {
    // a guess is waiting on you: "yes" carries on with it, without needing to say "Smoses" again
    if (pendingGuess && Date.now() < pendingUntil) {
      const yn = said.trim().toLowerCase().replace(/[.,!?]+$/, "");
      const g = pendingGuess; pendingGuess = null;
      if (/^(yes|yeah|yep|yup|sure|please|go ahead|do it|correct|that'?s right|please do)\b/.test(yn)) { learnGuess(lastSpeaker ? (prefs.heard[`@${lastSpeaker.name}`] ||= {}) : prefs.heard, g.heardText, g.cmd); savePrefs(); lastByVoice = true; try { obey(g, said); } finally { setTimeout(() => { lastByVoice = false; }, 8000); } return; }
      if (/^(no|nah|nope|cancel|never ?mind|stop)\b/.test(yn)) { tell("OK."); return; }
      // anything else just carries on as a new command below
    }
    lastSpeaker = tap ? identify(tap.sample(), prefs.voices) : null;
    const heard = lastSpeaker ? (prefs.heard[`@${lastSpeaker.name}`] ||= {}) : prefs.heard;
    const c = parseCommand(said, Date.now() < awakeUntil && !speaker.speaking, heard);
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
    if (!on && !rest.on && !prefs.kiosk) { wakeLock?.release().catch(() => {}); wakeLock = null; }
  },
});
async function keepScreenOn() {        // a phone that locks its screen stops listening
  if (!(listener.on || rest.on || prefs.kiosk) || wakeLock || document.visibilityState !== "visible") return;
  try { wakeLock = await navigator.wakeLock?.request("screen"); wakeLock?.addEventListener("release", () => { wakeLock = null; }); } catch { /* battery saver says no */ }
}
async function setMic(on) {
  if (on && !listener.supported) return caption("This browser can't listen. Use Chrome or Edge for voice commands.");
  prefs.mic = on; savePrefs();
  if (!on) { listener.stop(); tap?.stop(); tap = null; return caption("Mic off."); }
  caption("Listening. Say “Smoses, read the news”.");
  await listener.start(); keepScreenOn();
  if (prefs.voices.length && !tap) try { tap = new Tap(await navigator.mediaDevices.getUserMedia({ audio: true })); if (!tap.ok) tap = null; } catch { tap = null; }    // only bothers listening for who it is once someone's enrolled
}
let tap = null, lastSpeaker = null;

function obey(c, said) {
  const playing = player.on || player.at >= 0 ? player.list[player.at] : null;
  const pick = (n) => (n ? visible()[n - 1] : (player.on ? playing : current) || visible()[0]);
  const say = (t) => { if (player.on) halt(null); return tell(t, true); };
  if (rest.on && !["wake", "rest", "time", "weather", "stop", "volume"].includes(c.cmd)) rest.close();
  switch (c.cmd) {
    case "wake": if (rest.on) { rest.wake(); return; } return say("Yes?");
    case "rest": halt(null); return rest.open();
    case "log": openSettings("activity"); return say(diary.latest(3).join(". ") || "Nothing yet.");
    case "weather": { const w = rest.sky; return say(w ? `It's ${w.now} degrees. ${w.word}. High of ${w.high}, low of ${w.low}.` : "Turn on weather in Screen settings and I'll tell you."); }
    case "computer": openSettings("computer"); return runSpeed().then((t) => say(t));
    case "studio": location.href = `office.html#${c.arg}`; return;
    case "fullscreen": return fullScreen();
    case "check": { const s = pick(0); return s ? helper.ask(`Fact check: ${s.title}`, { aloud: true, about: s }) : say("Pick a story first."); }
    case "ask": return helper.ask(c.arg, { aloud: true, about: /\b(this|that|it|they|he|she|them)\b/i.test(c.arg) ? (current?.tool ? current : pick(0)) : null });
    case "sleep": halt(null); return setMic(false);
    case "stop": halt(); player.list = []; player.at = -1; return controls();
    case "pause": return halt("Paused. Say “Smoses, continue”.");
    case "resume": case "repeat": return resume();
    case "next": return skip(1);
    case "previous": return skip(-1);
    case "orqify": return doOrqify(c.action, c.arg);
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
    default:
      if (player.on) return;
      if (c.guess) { pendingGuess = { ...c.guess, heardText: c.arg }; pendingUntil = Date.now() + 12000; return tell(`Did you mean: ${c.guess.describe}? Say yes to carry on.`); }
      return tell(`I heard “${said}”, but I don't know that one. Try “help”.`);
  }
}
const label = (id) => ({ top: "Top stories", new: "Newest", saved: "Saved", following: "My sites", found: "Watching" })[id] || TOPICS.find((t) => t.id === id)?.name || id;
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
function drawWatch() {
  $("set-watch").value = prefs.watchFor || ""; $("set-watch-web").checked = prefs.watchWeb !== false; $("set-watch-tell").checked = prefs.watchTell !== false;
  const ideas = suggestions(prefs, stories);
  $("suggest").replaceChildren(...(ideas.length ? ["You keep opening these: ", ...ideas.map((w) => key(`+ ${w}`, () => setWatch([...terms(prefs), w].join(", "))))] : []));
}
function setWatch(text) {
  prefs.watchFor = text; savePrefs(); drawWatch();
  if (prefs.watchTell !== false && globalThis.Notification?.permission === "default") Notification.requestPermission();
  lookOut();
}
function drawPeople() {
  $("voices-list").replaceChildren(...prefs.voices.map((v) => el("li", {}, el("span", { textContent: v.name }), key("Remove", () => { prefs.voices = prefs.voices.filter((x) => x !== v); delete prefs.heard[`@${v.name}`]; savePrefs(); drawPeople(); }))));
}
function drawOrqify() {
  $("orqify-note").textContent = orqify.url ? `Connected to ${orqify.url.replace(/^https:\/\//, "")}.` : "Not connected.";
  $("orqify-disconnect").hidden = !orqify.url;
  $("orqify-connect").hidden = !!orqify.url;
}
function openSettings(tab) {
  drawPeople(); drawOrqify();
  $("set-topics").replaceChildren(...TOPICS.map((t) => el("div", { className: "taste" }, el("span", { textContent: t.name }),
    choices(t.name, [["Mute", -3], ["Normal", 0], ["Follow", 2]], prefs.topics[t.id] || 0, (v) => { prefs.topics[t.id] = v; savePrefs(); redraw(); }))));
  drawWatch();
  $("set-muted").value = prefs.muted.join(", "); $("set-names").value = prefs.names.join(", ");
  $("set-scan").checked = prefs.scan; $("set-junk").checked = !prefs.junk; $("set-free").checked = prefs.freeOnly; $("set-pics").checked = prefs.pics;
  $("bookmarklet").href = `javascript:(()=>{const a=[...document.querySelectorAll('article,main')].sort((a,b)=>b.innerText.length-a.innerText.length)[0]||document.body;window.open(${JSON.stringify(new URL("./#read=", location.href.split(/[?#]/)[0]).href)}+encodeURIComponent(JSON.stringify({t:document.title,u:location.href,x:a.innerText.slice(0,80000)})),'smoses')})()`;
  $("blocked-total").textContent = prefs.blocked.toLocaleString();
  setRate(prefs.rate); setPitch(prefs.pitch); drawSites(); drawVoices(); drawSpeak(); drawScreen(); drawComputer(); drawHelper(); drawLog(); note("");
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
const hello = (v) => `${greeting(new Date().getHours()).replace("night", "evening")}. I'm ${v?.name || "your newsreader"}, and here is the latest from Smoses News.`;
const voiceOf = (id) => AI_VOICES.find((v) => v.id === id);
let choosingCo = false, voiceKind = "all", gpu = null;       // gpu is null until we know whether this browser can use a graphics chip
const portrait = (v, big) => { const p = el("span", { className: `face${big ? " face--big" : ""}` }); p.style.backgroundPosition = `${((v.face % 8) / 7) * 100}% ${(Math.floor(v.face / 8) / 6) * 100}%`; return p; };
function voiceCard(v) {
  const s = ai.of(v.id), have = prefs.ai.includes(unitOf(v.id)), busy = s.is === "loading" && !have;
  const b = el("button", { type: "button", className: `voicecard${have ? "" : " is-away"}`, onclick: () => chooseVoice(v) }, portrait(v), el("b", { textContent: v.name }), el("span", { textContent: v.id === prefs.cohost ? "Second voice" : busy ? (s.part ? `${Math.round(s.part * 100)}%` : "Starting") : s.is === "failed" && !have ? "Try again" : v.from }));
  b.dataset.voice = v.id; b.setAttribute("aria-pressed", String(v.id === prefs.voice || v.id === prefs.cohost)); b.setAttribute("aria-label", `${v.name}, ${v.about.toLowerCase()}${have ? "" : `, download ${v.mb} megabytes`}`);
  return b;
}
async function chooseVoice(v) {
  speaker.unlock(); if (player.on) halt(null);
  if (!prefs.ai.includes(unitOf(v.id)) || ai.of(v.id).is === "failed") return getVoice(v.id, choosingCo);
  useVoice(v.id, choosingCo); speaker.say(hello(v), v.id, "bright");
}
function useVoice(id, second) { if (second) prefs.cohost = prefs.voice === id ? "" : id; else { prefs.voice = speaker.voice = id; if (prefs.cohost === id) prefs.cohost = ""; } choosingCo = false; savePrefs(); drawVoices(); status(); }
async function getVoice(id, second = false, silent = false) {
  if (!silent) speaker.unlock(); const v = voiceOf(id); log(`Downloading ${v.pack ? "the world voices" : v.studio ? "the studio voices" : `${v.name}'s voice`}`, "busy");
  if (!(await ai.load(id))) { log("That voice didn't finish downloading. Tap it to try again.", "bad"); return; }
  if (!prefs.ai.includes(unitOf(id))) prefs.ai.push(unitOf(id));
  log(`${v.pack ? "World voices" : v.studio ? "Studio voices" : `${v.name}'s voice`} ready to use`);
  if (silent) { savePrefs(); return status(); }
  useVoice(id, second); if (!player.on && ($("settings").open || $("setup").open)) speaker.say(hello(v), id, "bright");
}
/** Called as a voice downloads. */
function onVoice(unit, s) {
  const card = document.querySelector(`dialog[open] .voicecard[data-voice^="${unit}"]`); if (!card) return;
  if (s.is === "loading" && s.part) for (const c of document.querySelectorAll(`dialog[open] .voicecard[data-voice^="${unit}"]`)) c.lastChild.textContent = `${Math.round(s.part * 100)}%`; else drawVoices();
}
function faces(short = false) {
  const fits = (v) => voiceKind === "all" || v.who === voiceKind, group = (title, text, list) => (list.length ? [el("h3", { textContent: title }), el("p", { textContent: text }), el("div", { className: "faces" }, ...list.map(voiceCard))] : []);
  const list = AI_VOICES.filter(fits), now = voiceOf(prefs.voice), box = el("div", { className: "voicebox" });
  if (!ai.supported) { box.append(el("p", { textContent: "This browser can't run AI voices, so your device's own voice will read." })); return box; }
  box.append(el("div", { className: "nowvoice" }, now ? portrait(now, true) : null, el("div", {}, el("b", { textContent: now ? now.name : "Your device's own voice" }), el("span", { className: "who", textContent: now ? `${now.about}, ${now.licence}` : "Pick a face below for a natural AI voice" }), prefs.cohost ? el("span", { className: "who", textContent: `Second voice: ${voiceOf(prefs.cohost)?.name || "a device voice"}` }) : null),
    short ? null : key("Hear it", () => { if (player.on) halt(null); speaker.say(hello(now), prefs.voice, "bright"); }), short ? null : key(choosingCo ? "Now tap a face" : prefs.cohost ? "Remove second voice" : "Add a second voice", () => { if (prefs.cohost) { prefs.cohost = ""; savePrefs(); } else choosingCo = !choosingCo; drawVoices(); }, choosingCo)));
  box.append(choices("Show", [["All", "all"], ["Women", "woman"], ["Men", "man"]], voiceKind, (v) => { voiceKind = v; drawVoices(); }));
  box.append(...group("Clearest", "The cleanest recordings. 114 MB each.", list.filter((v) => v.mb === 114)), ...group("Quick to get", "Good on older devices. 63 MB each.", list.filter((v) => v.mb === 63)),
    ...group("Voices of the world", "One 77 MB download gets you all of them.", list.filter((v) => v.pack)), ...(gpu || prefs.ai.includes(STUDIO_UNIT) ? group("Studio", "The richest, for computers with a graphics chip. One 325 MB download gets all of them.", list.filter((v) => v.studio)) : []));
  return box;
}
function drawVoices() {
  if (gpu === null) { gpu = false; navigator.gpu?.requestAdapter().then((a) => { gpu = !!a; if (gpu) { drawVoices(); drawHelper(); } }).catch(() => {}); }
  if ($("setup").open) return welcome.redraw();
  const focus = document.activeElement?.dataset?.voice; $("ai-voices").replaceChildren(faces());
  if (focus) $("ai-voices").querySelector(`[data-voice="${focus}"]`)?.focus({ preventScroll: true });
  $("forget-ai").hidden = !prefs.ai.length;
  const list = speaker.voices(), region = (l) => { try { return new Intl.DisplayNames(["en"], { type: "region" }).of(l.split(/[-_]/)[1]); } catch { return l; } };
  const row = (id, name, from) => el("li", { className: "voice" }, el("div", { className: "voice__name" }, el("b", { textContent: name }), el("span", { textContent: from })), key("Hear it", () => { if (player.on) halt(null); speaker.say(hello(), id); }), key("Use", () => useVoice(id, false), prefs.voice === id));
  $("voices").replaceChildren(...(list.length ? list.map((v) => row(v.voiceURI, v.name.replace(/^(Microsoft|Google) /, "").replace(/ Online \(Natural\).*| - English.*/, ""), region(v.lang) || v.lang)) : [row("", "Standard voice", speaker.device ? "The one your device came with" : "This browser has no voice of its own")]));
}

/* ---------- speaking up, screen, computer, activity ---------- */
const pickRow = (name, options, k, after) => el("div", { className: "taste" }, el("span", { textContent: name }), choices(name, options, prefs[k], (v) => { prefs[k] = v; savePrefs(); after?.(); }));
const flick = (name, k, after) => { const i = el("input", { type: "checkbox", checked: !!prefs[k], onchange() { prefs[k] = i.checked; savePrefs(); after?.(); } }); return el("label", { className: "switch" }, i, el("span", { textContent: name })); };
const clockField = (name, k) => { const i = el("input", { type: "time", value: prefs[k], onchange() { prefs[k] = i.value; savePrefs(); } }); i.setAttribute("aria-label", name); return i; };
function drawSpeak() {
  $("speak-up").replaceChildren(pickRow("Tell me about", [["Nothing", "none"], ["Emergencies", "alerts"], ["Big stories", "big"], ["Everything", "all"]], "how"), pickRow("How often", [["Right away", 0], ["15 min", 15], ["30 min", 30], ["Hourly", 60]], "every"),
    pickRow("Say the time", [["Never", 0], ["15 min", 15], ["30 min", 30], ["Hourly", 60]], "clock"), el("div", { className: "taste" }, el("span", { textContent: "Quiet hours" }), el("div", { className: "times" }, clockField("Quiet from", "quietFrom"), "to", clockField("Quiet until", "quietTo"))),
    flick("Change the voice to suit the story: slower for sad news, brighter for good news", "expressive", () => { speaker.expressive = prefs.expressive; }), flick("Give each kind of story its own voice (needs the voices of the world)", "cast"));
}
function applyLook() { const r = document.documentElement; r.dataset.font = prefs.font; r.style.fontSize = prefs.size === 1 ? "" : `${prefs.size * 100}%`; r.classList.toggle("has-light", prefs.light); }
const clockPicker = () => { const box = el("div", { className: "faces faces--clock" }); const paint = () => box.replaceChildren(...[...FACES, ["glow", "Soft glow"], ["black", "Plain black"]].map(([id, name], i) => { const face = el("span", { className: `face face--clock${id === "glow" || id === "black" ? ` is-${id}` : ""}` }); if (i < FACES.length) face.style.backgroundPosition = `${(i / (FACES.length - 1)) * 100}% 0`; const b = el("button", { type: "button", className: "voicecard", onclick() { prefs.face = id; savePrefs(); paint(); [...box.children][i].focus({ preventScroll: true }); } }, face, el("b", { textContent: name })); b.setAttribute("aria-pressed", String(prefs.face === id)); return b; })); paint(); return box; };
function drawScreen() {
  const spot = el("p", { className: "note" }), w = el("input", { type: "checkbox", checked: !!prefs.place, async onchange() { if (!w.checked) prefs.place = null; else try { await rest.place(); spot.textContent = ""; } catch { w.checked = false; spot.textContent = "Your browser didn't share where you are. Allow location for this site and try again."; } savePrefs(); rest.weather(); } });
  $("screen-look").replaceChildren(el("h3", { textContent: "Sleep screen" }), clockPicker(), pickRow("Clock quality", [["Automatic", "auto"], ["Low", "low"], ["Balanced", "balanced"], ["High", "high"]], "quality", () => applyQuality()), pickRow("Comes on after", [["Never", 0], ["2 min", 2], ["10 min", 10], ["30 min", 30]], "restAfter"),
    el("p", { textContent: "The parts really move: gears turn, the tourbillon goes round once a minute, and the roulette ball drops into a new number every minute. A slower device refreshes the picture once a minute instead." }), flick("24-hour clock", "h24"), el("label", { className: "switch" }, w, el("span", { textContent: "Show the weather" })), spot, flick("Always on: this device just runs Smoses, resting on the clock", "kiosk", keepScreenOn), key("Show the clock now", () => rest.open()),
    el("h3", { textContent: "Reading" }), pickRow("Text size", [["Normal", 1], ["Large", 1.15], ["Largest", 1.3]], "size", applyLook), pickRow("Lettering", [["Standard", "standard"], ["Easy to read", "easy"]], "font", applyLook),
    flick("Metal catches the light from my pointer or finger", "light", applyLook), flick("Keyboard shortcuts", "keys"), el("p", { textContent: "Space play or pause, J and K next and previous story, / ask, B brief me, S save, M mic, C camera, Z clock, F full screen." }));
}
let speed = null, specs = null;
async function runSpeed() {
  if (speed?.busy) return ""; speed = { busy: true }; drawComputer(); log("Testing how fast this computer is", "busy");
  const cpu = await testCpu(), g = await testGpu().catch(() => null); speed = { cpu, gpu: g }; drawComputer(); log("Finished the speed test");
  return `Your processor does about ${Math.max(1, Math.round(cpu.all))} billion sums a second.${g ? ` Your graphics chip does about ${Math.round(g).toLocaleString("en")} billion.` : ""} ${rival(Math.max(cpu.all, g || 0))}`;
}
function drawComputer() {
  const line = (a, b) => el("div", { className: "spec" }, el("span", { textContent: a }), el("b", { textContent: b })), big = (n) => `${n >= 10 ? Math.round(n).toLocaleString("en") : n.toFixed(1)} billion sums a second`;
  const d = hw.describe();
  const c = speed?.cpu, test = key(speed?.busy ? "Testing" : c ? "Test again" : "Test the speed", runSpeed); test.disabled = !!speed?.busy; test.classList.add("key--live");
  $("computer").replaceChildren(...[el("p", { className: "note", textContent: `Smoses is drawing the clock at ${d.tier} quality${prefs.quality === "auto" ? ", chosen automatically" : ", chosen by you"}.` }), el("div", { className: "specs" }, ...d.rows.map(([a, b]) => line(a, b))), el("p", { className: "who", textContent: d.limits }), test, c ? el("div", { className: "specs" }, line("One core", big(c.one)), line(`All ${cores()} working together`, big(c.all)), line("Graphics chip", speed.gpu ? big(speed.gpu) : "This browser won't let me use it")) : null, c ? el("p", { textContent: rival(Math.max(c.all, speed.gpu || 0)) }) : null,
    pickRow("Smoses may use", [["Half the processor", 0.5], ["All of it", 1]], "power", () => setShare(prefs.power)), el("p", { textContent: "Ask for a sum and this computer works it out. For a big one, try “How many primes below 100 million”. A browser can't show temperatures or control other programs." })].filter(Boolean));
}
function drawHelper() {
  const s = brain, row = (id, name, text, mb) => { const mine = prefs.brain === id, busy = mine && s.is === "loading"; const b = key(busy ? (s.part ? `${Math.round(s.part * 100)}%` : "Starting") : mine ? "Turn off" : `Get, ${mb}`, async () => { if (mine) { prefs.brain = ""; brain.off(); savePrefs(); return drawHelper(); } brain.off(); prefs.brain = id; savePrefs(); log("Downloading the AI helper", "busy"); drawHelper(); if (await brain.load(id)) log("The AI helper is ready"); else { log("The AI helper couldn't start", "bad"); prefs.brain = ""; savePrefs(); } drawHelper(); }, mine && s.is === "ready"); b.disabled = busy; return el("div", { className: "voice" }, el("div", { className: "voice__name" }, el("b", { textContent: name }), el("span", { textContent: text })), b); };
  $("helper-local").replaceChildren(row("quick", "Quick", "Works on most computers. Best for simple questions.", "512 MB"), ...(gpu ? [row("strong", "Strong", "Better answers. Needs a graphics chip.", "1.2 GB")] : []), s.why ? el("p", { className: "note is-bad", textContent: s.why }) : "");
  $("google-on").hidden = !prefs.google; $("google-form").hidden = !!prefs.google;
}
function onBrain() { if ($("settings").open) drawHelper(); }
function drawLog() {
  if (!$("settings").open && $("diary").childElementCount) return;
  $("diary").replaceChildren(...(diary.list.length ? diary.list.map((e) => el("li", { className: `is-${e.kind}` }, el("time", { textContent: new Date(e.time).toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" }) }), el("span", { textContent: e.text + (e.times > 1 ? ` (${e.times} times)` : "") }))) : [el("li", {}, "Nothing yet.")]));
}
diary.onChange = () => { if ($("settings").open) drawLog(); };
function fullScreen() { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => caption("Your browser wants a tap or key press for full screen. Press F.")); }
function shortcuts(e) {
  if (e.key === "Escape" && !document.querySelector("dialog[open]")) return document.body.classList.remove("is-open");
  if (!prefs.keys || e.ctrlKey || e.metaKey || e.altKey || e.repeat || document.querySelector("dialog[open]") || e.target.closest("input, textarea, select, [contenteditable]")) return;
  const step = (by) => { const list = visible(), s = list[Math.max(0, Math.min(list.length - 1, list.findIndex((x) => x.id === current?.id) + by))]; if (s) { if (list.indexOf(s) >= limit) { limit += PAGE; render(); } select(s, innerWidth > 860); $("stories").querySelector(".is-current")?.scrollIntoView({ block: "nearest" }); } };
  const run = { " ": () => { if (e.target.closest("button, a")) return true; $("read").click(); }, j: () => step(1), k: () => step(-1), "/": () => $("q").focus(), b: () => $("brief").click(), s: () => current && !current.tool && !current.research && toggleSave(current), m: () => $("mic").click(), c: openCamera, z: () => rest.open(), f: fullScreen }[e.key.toLowerCase()];
  if (run && run() !== true) e.preventDefault();
}

/* ---------- your account ---------- */
account = new Account({
  get: () => prefs,
  apply(changes) { if (!isAi(changes.voice)) changes = { ...changes, voice: prefs.voice, cohost: prefs.cohost }; Object.assign(prefs, changes); speaker.voice = prefs.voice; applyLook();
    for (const id of new Set([prefs.voice, prefs.cohost])) if (isAi(id) && voiceOf(id) && !prefs.ai.includes(unitOf(id))) getVoice(id, false, true); Object.assign(speaker, { rate: prefs.rate, pitch: prefs.pitch }); setNicknames(prefs.names); savePrefs(); redraw(); refresh(); },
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

/* ---------- the helper, the sleep screen and the first-time setup ---------- */
const blank = (x) => ({ url: "", text: "", source: "page:Smoses", image: "", time: 0, outlets: [], topics: [], score: 0, points: 0, comments: 0, discuss: "", links: [], whole: true, tool: true, ...x });
const helper = companion({ el, key, link, spans, pages, prefs, brain, nameOf, log, scan, getPage, api, lookUp, caption, stories: () => stories, page: blank, open: (s) => { if (player.on) halt(null); select(s); }, redraw: (s) => current === s && drawReader(true), play: (s) => play([s], 0, { full: false }) });
let touched = Date.now(), urgentShown = 0;
for (const e of ["pointerdown", "pointermove", "keydown", "wheel", "touchstart"]) addEventListener(e, () => { touched = Date.now(); }, { passive: true });
const rest = new Rest({ prefs,
  info: () => { const on = feed.sources.filter((s) => switchedOn(s.id)); return { fresh: fresh.size, urgent: [...fresh.values()].filter((s) => s.urgent && s.time > urgentShown)[0]?.title || "", mic: listener.on, up: on.filter((s) => s.ok).length, of: on.length, note: navigator.userActivation?.hasBeenActive === false && (prefs.how !== "none" || prefs.clock) ? "Tap once so I'm allowed to speak" : player.on ? $("say").textContent : "" }; },
  onOpen() { log("Went to sleep, still watching the news"); keepScreenOn(); }, onClose() { touched = Date.now(); status(); },
  onWake() { awakeUntil = Date.now() + 25000; if (listener.on) speaker.say("What would you like?").then(() => { awakeUntil = Date.now() + 20000; }); }, onAsk: (q) => helper.ask(q) });
const awakeKey = (id, run) => { $(id).onclick = () => { rest.close(); run(); }; };
awakeKey("rest-brief", () => play(briefing(stories), 0, { full: false })); awakeKey("rest-news", () => show("top")); awakeKey("rest-alerts", () => show("alert")); awakeKey("rest-write", () => { location.href = "office.html"; }); awakeKey("rest-cam", openCamera); awakeKey("rest-new", () => show("new")); awakeKey("rest-alert", () => { urgentShown = Date.now(); show("alert"); });
$("rest-mic").onclick = () => setMic(!listener.on).then(() => rest.draw());
function signInForm(after) {
  const user = el("input", { type: "text", autocomplete: "username", autocapitalize: "off", spellcheck: false, maxLength: 30 }), pass = el("input", { type: "password", autocomplete: "current-password", maxLength: 200 }), said = el("p", { className: "note" }), make = el("button", { type: "submit", className: "key", textContent: "Create account" });
  said.setAttribute("role", "status");
  return el("form", { className: "acct", async onsubmit(e) { e.preventDefault(); const isNew = e.submitter === make; if (!user.value.trim() || !pass.value) { said.textContent = "Type a username and a password."; return; } said.textContent = isNew ? "Creating your account" : "Signing in"; try { await account.enter(user.value, pass.value, isNew); after(); } catch (x) { said.textContent = x.name === "OperationError" ? "That username and password don't match." : x.message; said.classList.add("is-bad"); } } },
    el("label", { className: "stack" }, el("span", { textContent: "Username" }), user), el("label", { className: "stack" }, el("span", { textContent: "Password" }), pass), el("div", { className: "bulk" }, el("button", { type: "submit", className: "key key--live", textContent: "Sign in" }), make), said);
}
const welcome = setup({ box: $("setup"), el, key, choices, prefs, save: savePrefs, faces, clocks: clockPicker, signIn: signInForm, rest, setMic, done() { redraw(); applyLook(); caption("You're in. Press play, or ask me anything."); log("All set up"); if (prefs.kiosk) rest.open(); } });
$("setup").addEventListener("cancel", (e) => e.preventDefault());

/* ---------- wiring ---------- */
setShare(prefs.power); applyLook();
addEventListener("pointermove", (e) => { if (!prefs.light || lit) return; lit = requestAnimationFrame(() => { lit = 0; $("glint").style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`; }); }, { passive: true });
let lit = 0;
$("clock").onclick = () => rest.open(); $("live").onclick = () => openSettings("activity"); $("again").onclick = () => { $("settings").close(); welcome.open(); };
$("google-form").onsubmit = async (e) => { e.preventDefault(); const k = $("google-key").value.trim(); if (!k) return; $("google-note").textContent = "Checking the key with Google"; try { await askGoogle(k, "Reply with the word ready.", { search: false }); prefs.google = k; savePrefs(); $("google-key").value = ""; $("google-note").textContent = "Connected. Questions now go to Google."; log("Connected Google's helper"); } catch (x) { $("google-note").textContent = x.message; } drawHelper(); };
$("google-off").onclick = () => { prefs.google = ""; savePrefs(); $("google-note").textContent = "Disconnected, and the key is gone from this device."; drawHelper(); };
{ // on a phone, swipe right to go back to the list; pick a word in a story to look it up
  let from = null; $("reader").addEventListener("touchstart", (e) => { from = e.touches.length === 1 ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  $("reader").addEventListener("touchend", (e) => { if (!from || !getSelection().isCollapsed) return; const t = e.changedTouches[0]; if (t.clientX - from[0] > 90 && Math.abs(t.clientY - from[1]) < 45) document.body.classList.remove("is-open"); }, { passive: true });
  document.addEventListener("selectionchange", () => { const s = getSelection(), w = s.toString().trim(), ok = /^[\p{L}'’-]{2,30}$/u.test(w) && $("reader").contains(s.anchorNode); $("define").hidden = !ok; if (ok) { const r = s.getRangeAt(0).getBoundingClientRect(); $("define").dataset.word = w; Object.assign($("define").style, { left: `${Math.max(8, Math.min(innerWidth - 130, r.left))}px`, top: `${r.bottom + 10}px` }); } });
  $("define").onpointerdown = (e) => { e.preventDefault(); helper.ask(`Define ${$("define").dataset.word}`); getSelection().removeAllRanges(); };
}
$("older").onclick = () => { showOld = !showOld; render(); };
$("follow-form").onsubmit = async (e) => { e.preventDefault(); const at = $("follow-url").value.trim(); if (!at) return; $("follow-note").textContent = "Adding"; await addSite(at); $("follow-note").textContent = $("add-note").textContent; $("follow-url").value = ""; showOld = true; await refresh(); render(); };
$("views").replaceChildren(...["top", "following", "found", "new", ...TOPICS.map((t) => t.id), "saved"].map((id) => {
  const b = el("button", { type: "button", onclick: () => show(id) }, el("span", { textContent: label(id) }), el("i"));
  b.dataset.view = id; return b;
}));
$("more-tools").onclick = (e) => { const on = e.target.closest(".tools").classList.toggle("is-open"); e.target.setAttribute("aria-expanded", String(on)); e.target.textContent = on ? "Less" : "More"; };
$("read").onclick = () => (player.on ? halt("Paused.") : resume());
$("prev").onclick = () => skip(-1);
$("next").onclick = () => skip(1);
$("mic").onclick = $("mic-big").onclick = () => setMic(!listener.on);
for (const b of $("depth").children) b.onclick = () => { prefs.full = b.dataset.full === "true"; player.full = prefs.full; savePrefs(); if (player.on) resume(); else controls(); };
$("close").onclick = () => document.body.classList.remove("is-open");
addEventListener("keydown", shortcuts);
$("more").onclick = () => { limit += PAGE; render(); };
$("fresh").onclick = () => show("new");
$("scan").onsubmit = (e) => { e.preventDefault(); scanAddress($("scan-url").value); };
$("search").onsubmit = (e) => { e.preventDefault(); const q = $("q").value, by = e.submitter?.id; if (query) { query = ""; render(); } if (by === "find-book") lookUp(q, { books: true }); else if (by === "find-out") lookUp(q); else helper.ask(q); };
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
$("offer-yes").onclick = () => { openSettings("voices"); getVoice("ai:piper:en_GB/cori/medium"); };
$("offer-no").onclick = () => { prefs.noAi = true; savePrefs(); status(); };
$("forget-ai").onclick = async () => { halt(null); await ai.forget(); prefs.ai = []; if (isAi(prefs.voice)) prefs.voice = speaker.voice = ""; if (isAi(prefs.cohost)) prefs.cohost = ""; savePrefs(); drawVoices(); };
for (const e of ["pointerdown", "keydown"]) addEventListener(e, () => (isAi(prefs.voice) || isAi(prefs.cohost) || $("settings").open) && speaker.unlock(), { passive: true });
$("q").oninput = (e) => { query = e.target.value.trim(); limit = PAGE; if (query && !visible().length) query = ""; render(); };      // narrows the list as you type, unless nothing matches
for (const b of document.querySelectorAll("[data-open]")) b.onclick = () => {
  openSettings(b.dataset.open);
  if (b.hasAttribute("data-orqify")) $("orqify-url").scrollIntoView({ block: "center" });
};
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
$("set-scan").onchange = (e) => { prefs.scan = e.target.checked; savePrefs(); };
$("set-junk").onchange = (e) => { prefs.junk = !e.target.checked; savePrefs(); redraw(); };
$("set-free").onchange = (e) => { prefs.freeOnly = e.target.checked; savePrefs(); redraw(); };
$("set-pics").onchange = (e) => { prefs.pics = e.target.checked; savePrefs(); render(); };
$("set-rate").oninput = (e) => setRate(Number(e.target.value));
$("set-pitch").oninput = (e) => setPitch(Number(e.target.value));
$("set-watch").onchange = (e) => setWatch(e.target.value);
$("set-watch-web").onchange = (e) => { prefs.watchWeb = e.target.checked; savePrefs(); };
$("set-watch-tell").onchange = (e) => { prefs.watchTell = e.target.checked; savePrefs(); setWatch(prefs.watchFor || ""); };
$("voice-add").onsubmit = async (e) => {
  e.preventDefault();
  const name = $("voice-name").value.trim(); if (!name) return;
  $("voice-note").textContent = "Say \u201cSmoses\u201d a couple of times now\u2026";
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    let profile = prefs.voices.find((v) => v.name === name)?.voice || null;
    for (let i = 0; i < 2; i++) { const print = await record(stream); if (print) profile = foldIn(profile, print); }
    for (const t of stream.getTracks()) t.stop();
    if (!profile) { $("voice-note").textContent = "Couldn't hear a clear voice. Try somewhere quieter."; return; }
    prefs.voices = [...prefs.voices.filter((v) => v.name !== name), { name, voice: profile }];
    savePrefs(); drawPeople(); $("voice-name").value = ""; $("voice-note").textContent = `Got it. Smoses will have a guess when ${name} talks.`;
  } catch { $("voice-note").textContent = "Couldn't use the microphone."; }
};
$("orqify-add").onsubmit = async (e) => {
  e.preventDefault();
  const url = $("orqify-url").value.trim(), pinv = $("orqify-pin").value.trim();
  if (!url || !pinv) return;
  $("orqify-note").textContent = "Connecting\u2026";
  try {
    const paired = await connectOrqify(orqify, url, pinv);
    Object.assign(orqify, paired); saveOrqify();
    $("orqify-url").value = ""; $("orqify-pin").value = ""; drawOrqify();
    $("orqify-note").textContent = "Connected. Try \u201cSmoses, what's playing on Orqify\u201d.";
  } catch (e) { $("orqify-note").textContent = e.message; }
};
$("orqify-disconnect").onclick = () => { Object.assign(orqify, { url: "", token: "", name: "" }); saveOrqify(); drawOrqify(); };
$("reset").onclick = () => { Object.assign(prefs, { learned: {}, words: {}, hidden: [] }); savePrefs(); redraw(); tell("Forgotten. Starting fresh."); $("settings").close(); };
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
  else if (!prefs.setUp && !sent) welcome.open(); else if (prefs.kiosk) rest.open();
}
setInterval(refresh, REFRESH);
setInterval(status, 30e3); setInterval(tick, 5e3); tick();
// if you left the mic on last time and the browser still allows it, carry on listening
if (prefs.mic && listener.supported) navigator.permissions?.query({ name: "microphone" }).then((p) => { if (p.state === "granted") setMic(true); }).catch(() => {});
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
