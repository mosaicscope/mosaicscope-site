// Scout: loads api/news, keeps it fresh, shows it, reads it out and does what you say.
import { TOPICS, ago, buildStories, canonical, emptyPrefs, freshStories, learn, MAX_AGE } from "./engine.js";
import { Listener, Speaker, parseCommand, sentences } from "./voice.js";

const $ = (id) => document.getElementById(id);
const REFRESH = 2 * 60e3, PAGE = 30, KEEP = 700;
const AWAKE = 9000;                    // after a command you can follow up without the wake word for this long

/* ---------- what's remembered on this device ---------- */
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage full or off: carry on without it */ } };
const prefs = { ...emptyPrefs(), saved: [], opened: [], rate: 1, voice: "", auto: false, mic: false, ...read("scout-prefs", {}) };
const savePrefs = () => { prefs.opened = prefs.opened.slice(-400); prefs.hidden = prefs.hidden.slice(-400); write("scout-prefs", prefs); };

let feed = read("scout-feed", { updated: 0, sources: [], items: [] });
let stories = [], view = "top", query = "", limit = PAGE, failed = false, loading = false;
let fresh = new Map(), waiting = 0;    // new since this page opened; how many of them aren't on screen yet
const nameOf = (id) => feed.sources.find((s) => s.id === id)?.name || id;
const isSaved = (s) => prefs.saved.some((x) => x.id === s.id);

/* ---------- live data ---------- */
async function refresh(byHand = false) {
  if (loading) return;
  loading = true;
  try {
    const r = await fetch("api/news", { signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const next = await r.json(), first = !feed.items.length, now = Date.now();
    const seen = new Set(feed.items.map((i) => canonical(i.url)));
    // keep earlier stories that have scrolled off an outlet's feed, and ones from an outlet that's briefly down
    const all = new Map([...feed.items, ...next.items].map((i) => [i.source + " " + canonical(i.url), i]));
    feed = { ...next, items: [...all.values()].filter((i) => now - i.time < MAX_AGE).sort((a, b) => b.time - a.time).slice(0, KEEP) };
    write("scout-feed", feed);
    failed = false;
    rebuild();
    const arrived = first ? [] : freshStories(stories, seen);
    for (const s of arrived) fresh.set(s.id, s);
    if (arrived.length && !byHand && busyReading()) waiting += arrived.length; else { waiting = 0; render(); }
    if (byHand) await tell(arrived.length ? `${arrived.length} new ${arrived.length === 1 ? "story" : "stories"}.` : "You're up to date.", lastByVoice);
    if (arrived.length && prefs.auto) announce(arrived);
  } catch {
    failed = true;
    if (byHand) tell("I couldn't reach the news feeds. I'll keep trying.", lastByVoice);
    if (!feed.items.length) render();
  }
  loading = false;
  status();
}
// don't shuffle the page under someone who is partway down it
const busyReading = () => scrollY > 300 || document.body.classList.contains("is-open") || $("stories").contains(document.activeElement) || $("settings").open;
const rebuild = () => { stories = buildStories(feed.items, feed.sources, prefs); };

function status() {
  const up = feed.sources.filter((s) => s.ok).length;
  $("live-dot").classList.toggle("is-down", failed);
  for (const b of $("views").children) b.lastChild.textContent = countOf(b.dataset.view) || "";
  $("live").textContent = failed ? (feed.updated ? `Offline, stories from ${ago(feed.updated)}` : "Can't reach the news feeds")
    : feed.updated ? `${up} of ${feed.sources.length} outlets live, updated ${ago(feed.updated)}` : "Loading";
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

function el(tag, props = {}, ...kids) {
  const e = Object.assign(document.createElement(tag), props);
  e.append(...kids.filter((k) => k !== null && k !== undefined && k !== ""));
  return e;
}
const link = (url, text, onclick) => el("a", { href: /^https?:/.test(url) ? url : "#", target: "_blank", rel: "noopener noreferrer", textContent: text, ...(onclick && { onclick }) });
function action(text, run, pressed) {
  const b = el("button", { type: "button", textContent: text, onclick: run });
  if (pressed !== undefined) b.setAttribute("aria-pressed", String(pressed));
  return b;
}

function card(s, i) {
  const li = el("li", { className: "row" },
    el("span", { className: "row__no", textContent: i + 1 }),
    el("div", { className: "row__main" },
      el("p", { className: "row__meta" }, el("b", { textContent: nameOf(s.source) }), el("span", { textContent: ago(s.time) }),
        s.outlets.length > 1 ? el("span", { className: "badge", textContent: `${s.outlets.length} outlets` }) : null,
        fresh.has(s.id) ? el("span", { className: "badge badge--new", textContent: "New" }) : null),
      el("h3", {}, el("button", { type: "button", textContent: s.title, onclick: () => select(s) })),
      s.text ? el("p", { className: "row__text", textContent: s.text }) : null));
  li.dataset.id = s.id;
  if (prefs.opened.includes(s.id)) li.classList.add("is-read");
  if (s.image) li.append(picture(s, i > 5));
  return li;
}
const picture = (s, lazy) => el("img", { src: s.image, alt: "", loading: lazy ? "lazy" : "eager", referrerPolicy: "no-referrer", onerror() { this.remove(); } });

/* ---------- the reader: one story, and who else has it ---------- */
let current = null;
function select(s, open = true) {
  current = s || null;
  if (open && s) document.body.classList.add("is-open");      // on a phone the reader slides up
  drawReader(); mark();
}
function drawReader() {
  const s = current, box = $("reader");
  if (!s) return box.replaceChildren();
  const others = s.links.filter((l) => l.url !== s.url);
  const topics = s.topics.map((t) => TOPICS.find((x) => x.id === t)?.name).filter(Boolean).join(", ");
  const parts = sentences(s.text).map((t) => el("span", { className: "line", textContent: t }));
  const go = link(s.url, `Read it at ${nameOf(s.source)}`, () => opened(s)); go.className = "go";
  box.replaceChildren(...[
    s.image ? picture(s) : null,
    el("p", { className: "row__meta" }, el("b", { textContent: nameOf(s.source) }), el("span", { textContent: ago(s.time) }), topics ? el("span", { textContent: topics }) : null),
    el("h2", { className: "line", textContent: s.title }),
    parts.length ? el("p", { className: "reader__text" }, ...parts.flatMap((p) => [p, " "])) : null,
    go,
    el("div", { className: "acts" }, action("Listen", () => play([s], 0)), action(isSaved(s) ? "Saved" : "Save", () => toggleSave(s), isSaved(s)),
      action("More like this", () => like(s)), action("Not interested", () => dislike(s))),
    others.length ? el("h3", { textContent: "How others are covering it" }) : null,
    others.length ? el("ul", { className: "others" }, ...others.map((l) => el("li", {}, el("b", { textContent: nameOf(l.source) }), link(l.url, l.title)))) : null,
    s.discuss ? el("p", {}, link(s.discuss, `Hacker News discussion: ${s.points} points, ${s.comments} comments`)) : null,
  ].filter(Boolean));
}
/** Highlight the sentence being spoken. */
function glow(part) { for (const l of $("reader").querySelectorAll(".line")) l.classList.toggle("is-now", !!part && (l.textContent === part || (l.tagName === "H2" && part.startsWith(l.textContent.slice(0, 30))))); }

function render() {
  const list = visible();
  $("stories").replaceChildren(...list.slice(0, limit).map(card));
  $("more").hidden = list.length <= limit;
  $("empty").hidden = list.length > 0;
  $("empty").textContent = !feed.items.length ? (failed ? "The news feeds can't be reached right now. This page keeps trying." : "Collecting the latest stories…")
    : query ? `Nothing about “${query}” in the last three days.` : view === "saved" ? "Nothing saved yet. Press Save on a story to keep it here." : "No stories here right now.";
  for (const b of $("views").children) b.setAttribute("aria-pressed", String(b.dataset.view === view));
  if (!current) select(list[0], false); else drawReader();
  mark(); status();
}
function show(next, q = "") {
  view = next; query = q; $("q").value = q; limit = PAGE; waiting = 0;
  render(); scrollTo({ top: 0 }); document.body.classList.remove("is-open");
}
const countOf = (id) => id === "top" || id === "new" ? 0 : id === "saved" ? prefs.saved.length : stories.filter((s) => s.topics.includes(id)).length;
const redraw = () => { rebuild(); render(); };

/* ---------- your taste ---------- */
function opened(s) { if (!prefs.opened.includes(s.id)) { prefs.opened.push(s.id); learn(prefs, s, 0.5); savePrefs(); } }
function toggleSave(s) {
  const had = isSaved(s);
  prefs.saved = had ? prefs.saved.filter((x) => x.id !== s.id) : [s, ...prefs.saved].slice(0, 200);
  learn(prefs, s, had ? -1 : 1); savePrefs(); render();
  return !had;
}
function like(s) { learn(prefs, s, 2); savePrefs(); redraw(); tell("Got it. More like that."); }
function dislike(s) { learn(prefs, s, -2); if (current?.id === s.id) current = null; prefs.hidden.push(...s.links.map((l) => canonical(l.url))); savePrefs(); redraw(); tell("Hidden. Fewer like that."); }

/* ---------- reading out loud ---------- */
const player = { list: [], at: -1, on: false, headlines: false };
let announcements = [], lastByVoice = false;
const speaker = new Speaker({ onPart(part) { glow(part); }, onBlocked() { player.on = false; caption("Your browser is blocking sound. Tap Read the news once to allow it."); controls(); } });
speaker.rate = prefs.rate; speaker.voice = prefs.voice;

const caption = (text) => { $("say").textContent = text; };
/** Show a reply, and say it too if you asked by voice. */
async function tell(text, aloud = false) { caption(text); if (aloud && !player.on) await speaker.say(text); }

function script(s) {
  if (player.headlines) return `${s.title}.`;
  const others = s.outlets.filter((o) => o !== s.source && o !== "hn").length;
  const title = /[.?!…]$/.test(s.title) ? s.title : `${s.title}.`;
  return `From ${nameOf(s.source)}${others ? ` and ${others} other${others === 1 ? "" : "s"}` : ""}. ${title} ${s.text}`;
}
async function play(list, from, { headlines = false } = {}) {
  if (!speaker.supported) return caption("This browser can't read out loud. Try Chrome, Edge or Safari.");
  if (!list.length) return tell("There's nothing here to read.", lastByVoice);
  Object.assign(player, { list, at: Math.max(0, Math.min(from, list.length - 1)), on: true, headlines });
  const run = (player.run = Symbol());
  controls();
  for (; player.at < player.list.length; player.at++) {
    const s = player.list[player.at];
    select(s, false); caption(`Reading ${player.at + 1} of ${player.list.length}`); mark(true);
    const done = await speaker.say(script(s));
    if (player.run !== run) return;             // something else took over
    if (!done) { player.on = false; mark(); return controls(); }
    if (!prefs.opened.includes(s.id)) { prefs.opened.push(s.id); savePrefs(); }
  }
  player.at = player.list.length - 1; player.on = false;
  mark(); controls();
  caption(list.length > 1 ? "That's everything on this list." : "Done.");
  speakAnnouncements();
}
function halt(message = "Stopped.") { player.run = null; player.on = false; speaker.stop(); mark(); controls(); if (message) caption(message); }
function skip(by) {
  if (!player.list.length) return play(visible(), 0);
  const to = player.at + by;
  if (to >= player.list.length) return halt("That's the last story.");
  play(player.list, to, { headlines: player.headlines });
}
const resume = () => player.list.length ? play(player.list, player.at, { headlines: player.headlines }) : play(visible(), 0);
function controls() { 
  const mid = player.list.length > 1 && player.at < player.list.length - 1;
  $("read").setAttribute("aria-label", player.on ? "Pause" : mid ? "Continue reading" : "Read the news");
  $("read").classList.toggle("is-on", player.on);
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

/** Speak up about new arrivals, but only ones worth interrupting for: several outlets, or straight into the top ten. */
function announce(arrived) {
  const top = new Set(stories.slice(0, 10).map((s) => s.id));
  announcements.push(...arrived.filter((s) => s.outlets.length > 1 || top.has(s.id)).slice(0, 3));
  speakAnnouncements();
}
function speakAnnouncements() {
  if (player.on || speaker.speaking || !announcements.length) return;
  const list = announcements.splice(0);
  speaker.say("New story.").then((ok) => ok && !player.on && play(list, 0));
}

/* ---------- listening ---------- */
let awakeUntil = 0, wakeLock = null;
const listener = new Listener({
  onSpeech(said) {
    const c = parseCommand(said, Date.now() < awakeUntil && !speaker.speaking);
    if (!c) return;
    awakeUntil = Date.now() + AWAKE;
    lastByVoice = true;
    try { obey(c, said); } finally { setTimeout(() => { lastByVoice = false; }, 8000); }
  },
  onState(state) {
    const on = listener.on;
    $("mic").setAttribute("aria-pressed", String(on));
    $("mic").setAttribute("aria-label", on ? "Turn the microphone off" : "Turn the microphone on");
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
  caption("Listening. Say “Scout, read the news”.");
  await listener.start(); keepScreenOn();
}

function obey(c, said) {
  const playing = player.list[player.at] || null;
  const pick = (n) => (n ? visible()[n - 1] : playing || current || visible()[0]);
  const say = (t) => { if (player.on) halt(null); return tell(t, true); };
  switch (c.cmd) {
    case "wake": return say("Yes?");
    case "sleep": halt(null); return setMic(false);
    case "stop": halt(); player.list = []; player.at = -1; return controls();
    case "pause": return halt("Paused. Say “Scout, continue”.");
    case "resume": return resume();
    case "next": return skip(1);
    case "previous": return skip(-1);
    case "repeat": return resume();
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
      return say(others.length ? `${others.slice(0, 3).map((l) => `${nameOf(l.source)} says: ${l.title}.`).join(" ")}` : `Only ${nameOf(s.source)} has this so far. ${s.text}`);
    }
    case "open": {
      const s = pick(c.n); if (!s) return say("Pick a story first.");
      opened(s);
      const w = window.open(s.url, "_blank");      // browsers often refuse this without a tap
      if (w) { w.opener = null; return halt("Opened."); }
      select(s); $("reader").querySelector(".go")?.focus();
      return say("Your browser needs a tap to open that. It's ready on the screen.");
    }
    case "save": { const s = pick(c.n); if (!s) return; if (!isSaved(s)) toggleSave(s); return caption("Saved."); }
    case "like": { const s = pick(0); return s ? like(s) : say("Pick a story first."); }
    case "dislike": { const s = pick(0); if (!s) return say("Pick a story first."); dislike(s); return player.on ? skip(1) : undefined; }
    case "faster": case "slower": {
      setRate(prefs.rate + (c.cmd === "faster" ? 0.2 : -0.2));
      return player.on ? resume() : say("How's this?");
    }
    case "refresh": return refresh(true);
    case "help": return say("You can say: read the news, read A I news, what's new, next, pause, tell me more, save this, or search for something.");
    default: return player.on ? undefined : tell(`I heard “${said}”, but I don't know that one. Try “help”.`);
  }
}
const label = (id) => ({ top: "Top stories", new: "Newest first", saved: "Saved" })[id] || TOPICS.find((t) => t.id === id)?.name || id;
function setRate(r) { prefs.rate = speaker.rate = Math.round(Math.max(0.7, Math.min(1.8, r)) * 10) / 10; $("set-rate").value = prefs.rate; $("rate-label").textContent = `${prefs.rate}×`; savePrefs(); }

/* ---------- settings ---------- */
function fillSettings() {
  $("set-topics").replaceChildren(...TOPICS.map((t) => {
    const now = prefs.topics[t.id] || 0;
    return el("div", { className: "taste" }, el("span", { textContent: t.name }), el("div", { className: "seg" }, ...[["Mute", -3], ["Normal", 0], ["Follow", 2]].map(([text, v]) => {
      const b = el("button", { type: "button", textContent: text, onclick() {
        prefs.topics[t.id] = v; savePrefs(); redraw();
        for (const x of b.parentNode.children) x.setAttribute("aria-pressed", String(x === b));
      } });
      b.setAttribute("aria-label", `${text} ${t.name}`); b.setAttribute("aria-pressed", String(now === v));
      return b;
    })));
  }));
  $("set-outlets").replaceChildren(...feed.sources.map((s) => el("label", { className: "check" },
    el("input", { type: "checkbox", checked: !prefs.off.includes(s.id), onchange(e) { prefs.off = e.target.checked ? prefs.off.filter((x) => x !== s.id) : [...prefs.off, s.id]; savePrefs(); redraw(); } }),
    el("span", {}, s.name, s.ok ? null : el("em", { textContent: "down" })))));
  $("set-muted").value = prefs.muted.join(", ");
  $("set-auto").checked = prefs.auto;
  $("set-voice").replaceChildren(new Option("Automatic", ""), ...speaker.voices().map((v) => new Option(`${v.name} (${v.lang})`, v.voiceURI)));
  $("set-voice").value = prefs.voice;
  if ($("set-voice").selectedIndex < 0) $("set-voice").value = "";
  setRate(prefs.rate);
}

/* ---------- wiring ---------- */
$("views").replaceChildren(...["top", "new", ...TOPICS.map((t) => t.id), "saved"].map((id) => {
  const b = el("button", { type: "button", onclick: () => show(id) }, el("span", { textContent: label(id) }), el("i"));
  b.dataset.view = id; return b;
}));
$("read").onclick = () => (player.on ? halt("Paused.") : resume());
$("prev").onclick = () => skip(-1);
$("next").onclick = () => skip(1);
$("mic").onclick = () => setMic(!listener.on);
$("close").onclick = () => document.body.classList.remove("is-open");
addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("settings").open) document.body.classList.remove("is-open"); });
$("more").onclick = () => { limit += PAGE; render(); };
$("fresh").onclick = () => show("new");
$("search").onsubmit = (e) => e.preventDefault();
$("q").oninput = (e) => { query = e.target.value.trim(); limit = PAGE; render(); };
$("settings-open").onclick = () => { fillSettings(); $("settings").showModal(); };
$("settings-close").onclick = () => $("settings").close();
$("set-muted").onchange = (e) => { prefs.muted = e.target.value.split(",").map((w) => w.trim()).filter(Boolean); savePrefs(); redraw(); };
$("set-auto").onchange = (e) => { prefs.auto = e.target.checked; savePrefs(); if (prefs.auto) tell("I'll read big new stories as they arrive.", true); };
$("set-voice").onchange = (e) => { prefs.voice = speaker.voice = e.target.value; savePrefs(); if (!player.on) speaker.say("This is how I sound."); };
$("set-rate").oninput = (e) => setRate(Number(e.target.value));
$("reset").onclick = () => { Object.assign(prefs, { learned: {}, hidden: [] }); savePrefs(); redraw(); tell("Forgotten. Starting fresh."); $("settings").close(); };
if (speaker.supported) speechSynthesis.addEventListener?.("voiceschanged", () => $("settings").open && fillSettings());
addEventListener("pagehide", () => speaker.stop());
addEventListener("online", () => refresh());
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  if (Date.now() - feed.updated > REFRESH) refresh();
  keepScreenOn();
});

rebuild(); render(); refresh();
setInterval(refresh, REFRESH);
setInterval(status, 30e3);
// if you left the mic on last time and the browser still allows it, carry on listening
if (prefs.mic && listener.supported) navigator.permissions?.query({ name: "microphone" }).then((p) => { if (p.state === "granted") setMic(true); }).catch(() => {});
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => {});
