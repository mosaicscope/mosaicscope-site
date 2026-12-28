// Smoses: loads the news, keeps it fresh, scans pages without their ads, reads it out and does what you say.
import { TOPICS, ago, buildStories, canonical, emptyPrefs, freshStories, learn, topicsOf, MAX_AGE } from "./engine.js";
import { Listener, Speaker, parseCommand, sentences, setNicknames } from "./voice.js";

const $ = (id) => document.getElementById(id);
const REFRESH = 2 * 60e3, PAGE = 30, KEEP = 900, MAX_SITES = 20;
const AWAKE = 9000;                    // after a command you can follow up without the name for this long

/* ---------- what's remembered on this device ---------- */
const recall = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const store = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or off: carry on without it */ } };
const prefs = { ...emptyPrefs(), sites: [], names: [], saved: [], opened: [], rate: 1, pitch: 1, voice: "", cohost: "", auto: false, mic: false, full: false, scan: true, pics: true, blocked: 0, ...recall("smoses-prefs", {}) };
const savePrefs = () => { prefs.opened = prefs.opened.slice(-400); prefs.hidden = prefs.hidden.slice(-400); store("smoses-prefs", prefs); };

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
    const [main, ...own] = await Promise.allSettled([api("api/news"), ...mine.map((s) => loadSite(s, now))]);
    if (main.status === "rejected" && !own.some((o) => o.status === "fulfilled")) throw main.reason;
    const base = main.value || { sources: feed.sources.filter((s) => !s.own).map((s) => ({ ...s, ok: false })), items: [] };
    const extra = prefs.sites.map((s) => { const i = mine.indexOf(s), o = own[i]; return { id: s.id, name: s.name, weight: 1.1, own: true, ok: i < 0 || o.status === "fulfilled", count: o?.value?.length || 0, why: o?.reason?.message || "" }; });
    const seen = new Set(feed.items.map((i) => canonical(i.url)));
    const sources = [...base.sources, ...extra], ids = new Set(sources.map((s) => s.id));
    // keep earlier stories that have scrolled off a website's feed, and ones from a website that's briefly down
    const all = new Map([...feed.items, ...base.items, ...own.flatMap((o) => o.value || [])].map((i) => [i.source + " " + canonical(i.url), i]));
    feed = { updated: now, sources, items: [...all.values()].filter((i) => ids.has(i.source) && now - i.time < MAX_AGE).sort((a, b) => b.time - a.time).slice(0, KEEP) };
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
  else if (view !== "top" && view !== "saved") list = stories.filter((s) => s.topics.includes(view));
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
      fresh.has(s.id) ? el("span", { className: "badge", textContent: "New" }) : null),
    el("h3", {}, el("button", { type: "button", textContent: s.title, onclick: () => select(s) })),
    s.text ? el("p", { className: "row__text", textContent: s.text }) : null));
  li.dataset.id = s.id;
  if (i === 0 && view === "top" && !query) li.classList.add("is-lead");
  if (prefs.opened.includes(s.id)) li.classList.add("is-read");
  if (s.image && prefs.pics) li.append(picture(s.image, i > 5));
  return li;
}
function render() {
  const list = visible();
  $("stories").replaceChildren(...list.slice(0, limit).map(card));
  $("more").hidden = list.length <= limit;
  $("empty").hidden = list.length > 0;
  $("empty").textContent = feed.sources.length && !feed.sources.some((s) => switchedOn(s.id)) ? "Every website is switched off. Turn some on under Websites."
    : !feed.items.length ? (failed ? "The news can't be reached right now. This page keeps trying." : "Collecting the latest stories…")
    : query ? `Nothing about “${query}” in the last three days.` : view === "saved" ? "Nothing saved yet. Press Save on a story to keep it here." : "No stories here right now.";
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
const pages = new Map();               // story id to { busy } | { page } | { error }
function scan(s) {
  const had = pages.get(s.id);
  if (had && !had.error) return had.wait;
  const job = { busy: true };
  job.wait = api(`api/page?url=${encodeURIComponent(s.url)}`).then((page) => {
    Object.assign(job, { busy: false, page });
    prefs.blocked += page.blocked.ads + page.blocked.trackers; savePrefs();
  }, (e) => Object.assign(job, { busy: false, error: e.known ? e.message : "The page scanner couldn't be reached." })).then(() => { if (current?.id === s.id) drawReader(true); });
  pages.set(s.id, job);
  if (pages.size > 60) pages.delete(pages.keys().next().value);
  return job.wait;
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
  const job = pages.get(s.id), page = job?.page, others = s.links.filter((l) => l.url !== s.url);
  const image = s.image || page?.image, topics = s.topics.map((t) => TOPICS.find((x) => x.id === t)?.name).filter(Boolean).join(", ");
  let bar = null;
  if (job?.busy) bar = el("p", { className: "scanbar is-busy", textContent: "Scanning the page and removing ads" });
  else if (job?.error) bar = el("p", { className: "scanbar", textContent: `${job.error} Here's the summary instead.` });
  else if (page) {
    const n = page.blocked.ads + page.blocked.trackers;
    bar = el("p", { className: "scanbar" }, n ? el("b", { textContent: `${n} ads and trackers blocked. ` }) : "No ads found. ", page.partial ? "This website keeps part of its stories for subscribers, so there may be more on the original page." : "");
  }
  const copy = page?.body.length ? page.body.map((b) => el(b.kind === "heading" ? "h3" : "p", { className: b.kind === "item" ? "item" : "" }, ...spans(b.text))) : s.text ? [el("p", {}, ...spans(s.text))] : [];
  box.replaceChildren(...[
    image && prefs.pics ? picture(image) : null,
    el("p", { className: "meta" }, el("b", { textContent: nameOf(s.source) }), el("span", { textContent: when(s) }), topics ? el("span", { textContent: topics }) : null),
    el("h2", { className: "line", textContent: s.title }),
    el("div", { className: "acts" }, key("Listen", () => play([s], 0, { full: true })), page || job?.busy ? null : key("Scan full page", () => { scan(s); drawReader(); }),
      key(isSaved(s) ? "Saved" : "Save", () => toggleSave(s), isSaved(s)), key("More like this", () => like(s)), key("Not interested", () => dislike(s))),
    bar,
    copy.length ? el("div", { className: "copy" }, ...copy) : null,
    page?.headlines.length ? el("h4", { textContent: "On this page" }) : null,
    page?.headlines.length ? el("ul", { className: "others" }, ...page.headlines.map((h) => el("li", {}, el("a", { href: h.url, textContent: h.title, className: "line", onclick(e) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); scanAddress(h.url); } })))) : null,
    link(s.url, `Open the original at ${nameOf(s.source)}`, () => opened(s)),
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
const player = { list: [], at: -1, on: false, headlines: false, full: false, run: null };
let announcements = [], lastByVoice = false;
const speaker = new Speaker({ onPart: glow, onBlocked() { player.on = false; caption("Your browser is blocking sound. Tap play once to allow it."); controls(); } });
Object.assign(speaker, { rate: prefs.rate, pitch: prefs.pitch, voice: prefs.voice });
setNicknames(prefs.names);

const caption = (text) => { $("say").textContent = text; };
/** Show a reply, and say it too if you asked by voice. */
async function tell(text, aloud = false) { caption(text); if (aloud && !player.on) await speaker.say(text); }

function script(s) {
  const title = /[.?!…]$/.test(s.title) ? s.title : `${s.title}.`;
  if (player.headlines) return [title];
  const others = s.outlets.filter((o) => o !== s.source && o !== "hn").length;
  const page = player.full ? pages.get(s.id)?.page : null;
  const body = page?.body.length ? page.body.map((b) => b.text) : page?.headlines.length ? ["Here's what's on the page.", ...page.headlines.map((h) => (/[.?!…]$/.test(h.title) ? h.title : `${h.title}.`))] : [s.text];
  return [`From ${nameOf(s.source)}${others ? ` and ${others} other${others === 1 ? "" : "s"}` : ""}.`, title, ...body].filter(Boolean);
}
async function play(list, from, { headlines = false, full = prefs.full } = {}) {
  if (!speaker.supported) return caption("This browser can't read out loud. Try Chrome, Edge or Safari.");
  if (!list.length) return tell("There's nothing here to read.", lastByVoice);
  speaker.stop();
  Object.assign(player, { list, at: Math.max(0, Math.min(from, list.length - 1)), on: true, headlines, full: full && !headlines });
  const run = (player.run = Symbol());
  controls();
  for (; player.at < list.length; player.at++) {
    const s = list[player.at], next = list[player.at + 1];
    select(s, false); mark(true);
    if (player.full) {
      if (!pages.get(s.id)?.page) { caption("Scanning the page"); const w = scan(s); drawReader(); await w; if (player.run !== run) return; }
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
const again = (at) => play(player.list, at, { headlines: player.headlines, full: player.full });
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
  announcements.push(...arrived.filter((s) => s.outlets.length > 1 || top.has(s.id)).slice(0, 3));
  speakAnnouncements();
}
function speakAnnouncements() {
  if (player.on || speaker.speaking || !announcements.length) return;
  const list = announcements.splice(0);
  speaker.say("New story.").then((ok) => ok && !player.on && play(list, 0, { full: false }));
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
    case "help": return say("You can say: read the news, read the full story, read A I news, what's new, next, pause, tell me more, save this, or search for something.");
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
  $("set-auto").checked = prefs.auto; $("set-scan").checked = prefs.scan; $("set-junk").checked = !prefs.junk; $("set-pics").checked = prefs.pics;
  $("blocked-total").textContent = prefs.blocked.toLocaleString();
  setRate(prefs.rate); setPitch(prefs.pitch); drawSites(); drawVoices(); note("");
  pickTab(tab);
  if (!$("settings").open) $("settings").showModal();
}
function pickTab(name) {
  for (const b of $("tabs").children) { const on = b.id === `tab-${name}`; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; $(b.getAttribute("aria-controls")).hidden = !on; }
}
function drawSites() {
  const own = prefs.sites.filter((s) => !feed.sources.some((f) => f.id === s.id)).map((s) => ({ ...s, own: true, ok: true, count: 0 }));
  const focus = document.activeElement?.dataset?.site;
  $("sites").replaceChildren(...[...own, ...feed.sources.filter((s) => s.own), ...feed.sources.filter((s) => !s.own)].map((s) => {
    const on = switchedOn(s.id);
    const box = el("input", { type: "checkbox", checked: on, onchange(e) { setSites([s.id], e.target.checked); } });
    box.setAttribute("aria-label", s.name); box.dataset.site = s.id;
    const li = el("li", { className: `site${on ? "" : " is-off"}` }, box,
      el("div", { className: "site__name" }, el("b", { textContent: s.name }), el("span", { className: on && !s.ok ? "is-bad" : "", textContent: !on ? "Off" : !s.ok ? s.why || "Not answering right now" : `${s.own ? `${canonical(prefs.sites.find((x) => x.id === s.id)?.url || "")} · ` : ""}${s.count ? `${s.count} stories` : "waiting for the next scan"}` })),
      choices(s.name, [["Last", 0.5], ["Normal", 1], ["First", 1.8]], prefs.rank[s.id] || 1, (v) => { prefs.rank[s.id] = v; savePrefs(); redraw(); }));
    if (s.own) { const b = key("Remove", () => { prefs.sites = prefs.sites.filter((x) => x.id !== s.id); feed.sources = feed.sources.filter((x) => x.id !== s.id); feed.items = feed.items.filter((i) => i.source !== s.id); savePrefs(); store("smoses-feed", feed); redraw(); drawSites(); }); b.setAttribute("aria-label", `Remove ${s.name}`); li.append(b); }
    return li;
  }));
  if (focus) $("sites").querySelector(`[data-site="${CSS.escape(focus)}"]`)?.focus();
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
function drawVoices() {
  const list = speaker.voices(), region = (l) => { try { return new Intl.DisplayNames(["en"], { type: "region" }).of(l.split(/[-_]/)[1]); } catch { return l; } };
  if (!list.length) return $("voices").replaceChildren(el("li", { className: "voice" }, el("div", { className: "voice__name" }, el("b", { textContent: "Your device's standard voice" }), el("span", { textContent: speaker.supported ? "This browser hasn't offered any others. Edge and Chrome on a computer have the most." : "This browser can't read out loud." }))));
  const main = list.some((v) => v.voiceURI === prefs.voice) ? prefs.voice : "";
  $("voices").replaceChildren(...list.map((v) => {
    const uri = v.voiceURI, isMain = main ? uri === main : false, isCo = uri === prefs.cohost;
    const play1 = key("Hear it", () => { if (player.on) halt(null); speaker.say("Good evening. Here is the latest from Smoses News.", uri); });
    const a = key("Main", () => { prefs.voice = speaker.voice = isMain ? "" : uri; if (prefs.cohost === uri) prefs.cohost = ""; savePrefs(); drawVoices(); }, isMain);
    const b = key("Co-host", () => { prefs.cohost = isCo ? "" : uri; if (prefs.voice === uri) prefs.voice = speaker.voice = ""; savePrefs(); drawVoices(); }, isCo);
    for (const k of [play1, a, b]) k.setAttribute("aria-label", `${k.textContent}: ${v.name}`);
    return el("li", { className: "voice" }, el("div", { className: "voice__name" }, el("b", { textContent: v.name.replace(/^(Microsoft|Google) /, "").replace(/ Online \(Natural\).*| - English.*/, "") }), el("span", { textContent: region(v.lang) || v.lang })), play1, a, b);
  }));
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
$("search").onsubmit = (e) => e.preventDefault();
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
  keepScreenOn();
});

rebuild(); render(); controls(); refresh();
setInterval(refresh, REFRESH);
setInterval(status, 30e3);
// if you left the mic on last time and the browser still allows it, carry on listening
if (prefs.mic && listener.supported) navigator.permissions?.query({ name: "microphone" }).then((p) => { if (p.state === "granted") setMic(true); }).catch(() => {});
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
