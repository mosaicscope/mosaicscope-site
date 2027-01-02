import { command } from "./acacia.js";
// Mosaic Office shell: files, templates, opening anything, saving, cloud, sharing and live editing.
import { hero, showcase } from "./landing.js";
import { offline } from "./offline.js";
import { el, ask, chooseFile, download, dataURL, chooseFiles } from "./ui.js";
import { store } from "./store.js";
import { newCode, cleanCode, keys, api, sync, seal, unseal } from "./cloud.js";
import { sanitize } from "./sanitize.js";
import { esc } from "./ooxml.js";
import { mountWrite } from "./write.js";
import { withoutWordings } from "./write-extras.js";
import { mountSheets } from "./sheets.js";
import { mountSlides, newSlide, slideNode, THEMES } from "./slides.js";
import { mountCalendar } from "./calendar.js";
import { mountMail } from "./mail.js";
import { toMbox } from "./mime.js";
import { readAny, paragraphs, parseCsv, sheetFromRows, markdown } from "./formats.js";
import { DECKS, DOCS, SHEETS } from "./templates.js";
import { allTools, palette, show } from "./tools.js";
import { openPremium, toolsFor } from "./premium.js";
import { assistant, prefs, setPref } from "./assist.js";
import { askAI, controls } from "./ai.js";
import { join, roomLink, importKey } from "./collab.js";
import { inspect } from "./nudge.js";
import { qrImage, pack, unpack, local, LIMIT } from "./handoff.js";
import { scrub, scrubNode, hidden } from "./scrub.js";
import { memoryStore, idbBackend } from "./memory.js";
import { docText } from "./mind.js";
import { autocorrect, settings as typing, setTyping } from "./typing.js";
import { readLine, readOnline, smartOn } from "./smart.js";
import { deepCheck } from "./languagetool.js";
import { buildReferences } from "./autoref.js";
import { evaluator } from "./formula.js";
import * as Writing from "./writing.js";
import { toDocx, toXlsx, toPptx } from "./ooxml.js";

const APPS = {
  write: { name: "Write", what: "Documents", color: "#6fb1ff", mount: mountWrite, empty: () => ({ html: "<p><br></p>" }) },
  sheet: { name: "Sheets", what: "Spreadsheets", color: "#5fd08a", mount: mountSheets, empty: () => ({ sheets: [{ name: "Sheet1", cells: {} }], active: 0 }) },
  slides: { name: "Slides", what: "Presentations", color: "#ff8a5c", mount: mountSlides, empty: () => ({ slides: [newSlide("title")] }) },
  cal: { name: "Calendar", what: "Events and reminders", color: "#c58cff", mount: mountCalendar, empty: () => ({ events: [] }) },
  mail: { name: "Mail", what: "Read, write and reply", color: "#4fd6d2", mount: mountMail, empty: () => ({ messages: [] }) },
};
const $ = (id) => document.getElementById(id);
const view = $("view"), ribbon = $("ribbon"), title = $("title"), status = $("status"), panel = $("panel");
const newId = () => crypto.randomUUID();
let current = null, editor = null, saveTimer = 0, syncTimer = 0, syncing = null, lastSync = 0, edited = false, leaveRoom = null, goal = null;

const say = (s) => (status.textContent = s);
const fail = (e) => show("That did not work", e.message || String(e));
/* ---------- rescues: a card that only appears when something has gone wrong ---------- */
let lookTimer = 0;
const waved = new Set(), card = el("div", { className: "nudge", role: "status", hidden: true });
document.body.append(card);
const nudgesOn = () => localStorage.getItem("mosaic-office-nudges") !== "0";
function offer(n) {
  const done = () => { waved.add(n.id); card.hidden = true; };
  card.replaceChildren(el("b", {}, n.title), el("p", {}, n.detail), el("div", { className: "row" },
    el("button", { onclick: done }, "Leave it"),
    n.fix && el("button", { className: "primary", onmousedown: (e) => e.preventDefault(), onclick: () => { done(); n.fix(); } }, n.label || "Fix it")));
  card.hidden = false;
}
// swap one piece of text in the document, keeping its formatting
function replaceInPage(from, to) {
  const walker = document.createTreeWalker(editor.api.page, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const at = n.data.indexOf(from);
    if (at >= 0) { const r = document.createRange(); r.setStart(n, at); r.setEnd(n, at + from.length); const s = getSelection(); editor.api.page.focus(); s.removeAllRanges(); s.addRange(r); return to === null ? undefined : document.execCommand("insertText", false, to); }
  }
}
function look() {
  if (!current || !editor || !nudgesOn() || $("dialog").open) return;
  const doc = current, page = doc.type === "write" ? editor.api.page : null;
  const found = inspect(doc.type, doc.data, page?.innerText || "").map((n) => ({
    ...n,
    fix: n.replace ? () => replaceInPage(n.replace.from, n.replace.to) : n.find ? () => replaceInPage(n.find, null) : n.apply ? () => { n.apply(); editor.refresh(); changed(); } : null,
    label: n.find ? "Show me" : n.label,
  }));
  if (page && hidden(page.textContent)) found.unshift({ id: "hidden:" + doc.id, title: "Hidden characters found", detail: "Invisible marks came in with some text. They can break search and travel with your file.", label: "Destroy them", fix: () => { scrubNode(page, { punctuation: false, markdown: false }); changed(); } });
  const next = found.find((n) => !waved.has(n.id));
  if (next) offer(next); else card.hidden = true;
}
// a big accidental delete or a messy paste
function watch(page) {
  let size = page.textContent.length;
  page.addEventListener("input", (e) => {
    const now = page.textContent.length;
    if (nudgesOn() && size - now > 200 && e.inputType !== "historyUndo") offer({ id: "lost:" + Date.now(), title: `${size - now} characters just went`, detail: "If that was a slip, bring them back.", label: "Undo", fix: () => { page.focus(); document.execCommand("undo"); } });
    size = now;
  });
  page.addEventListener("paste", () => setTimeout(() => {
    const dirty = scrub(page.innerText, { punctuation: false, markdown: true });
    if (nudgesOn() && dirty.removed) offer({ id: "paste:" + Date.now(), title: "That paste brought extras", detail: `${dirty.counts.hidden} hidden marks, ${dirty.counts.chatter} chat-window lines, ${dirty.counts.markdown} stray symbols.`, label: "Clean it", fix: () => { scrubNode(page, { punctuation: false }); changed(); } });
  }, 0));
}
const humanise = () => editor && import("./humanview.js").then((m) => m.openHuman(editor.api, { say, before: () => snapshot(current, true) })).catch(fail);
function scrubDoc() {
  if (!current) return;
  editor.sync?.();
  snapshot(current, true);
  let removed = 0;
  const clean = (s) => { const r = scrub(s); removed += r.removed; return r.text; };
  const d = current.data;
  if (current.type === "write") { removed += scrubNode(editor.api.page); }
  else {
    if (current.type === "sheet") for (const s of d.sheets) for (const c of Object.values(s.cells)) { if (typeof c.v === "string" && !c.v.startsWith("=")) c.v = clean(c.v); }
    if (current.type === "slides") for (const s of d.slides) { for (const e of s.els) if (e.text) e.text = clean(e.text); if (s.notes) s.notes = clean(s.notes); }
    if (current.type === "mail") for (const m of d.messages.filter((x) => x.folder === "drafts")) { m.subject = clean(m.subject); m.body = clean(m.body); }
    if (current.type === "cal") for (const e of d.events) { e.title = clean(e.title); if (e.notes) e.notes = clean(e.notes); }
    editor.refresh();
  }
  current.title = title.value = clean(current.title);
  changed();
  show("Scrubbed", [el("p", {}, removed ? `Removed or replaced ${removed} things: hidden characters, chat leftovers, stray symbols and typographic tells.` : "Nothing to remove."),
    el("p", { className: "dim" }, "The old text is still in Version history until you destroy it. No tool can promise what an AI detector will say."),
    removed ? el("button", { onclick: () => { current.versions = []; current.cuttings = []; changed(); $("dialog").close(); say("Old versions destroyed"); } }, "Destroy old versions too") : null]);
}

/* ---------- move to another device ---------- */
async function connectCloud(c) {
  localStorage.setItem("mosaic-office-code", c);
  try { await doSync(); return true; } catch (e) { localStorage.removeItem("mosaic-office-code"); throw e; }
}
async function sendLink(url, note) {
  show("Scan to open on your other device", [await qrImage(url), el("p", {}, note),
    local() && el("p", { className: "warn" }, "This page is running on your computer only, so another device cannot open the address. Use the published site."),
    el("div", { className: "chips" }, el("button", { className: "primary", onclick: () => navigator.clipboard.writeText(url) }, "Copy link"),
      navigator.share && el("button", { onclick: () => navigator.share({ title: current?.title, url }).catch(() => {}) }, "Send (AirDrop, Nearby, messages…)"))]);
}
async function handoff() {
  if (!current) return;
  await flush();
  const doc = current, here = location.origin + location.pathname;
  const sendCopy = async () => {
    const packed = await pack(doc);
    if (packed.length <= LIMIT) return sendLink(here + "#d=" + packed, "Point the camera at the code. The file is inside the code itself, so no account is needed. It opens as a separate copy.");
    show("Too big for a code on its own", "Use “Keep both in step”, or “Share a copy by link”.");
  };
  const together = async () => {
    try {
      if (!savedCode()) await connectCloud(newCode());
      else await doSync();
      sendLink(`${here}#join=${savedCode()}.${doc.id}`, "Scan, confirm, and carry on. Changes move both ways. This code opens ALL your files, so show it only to your own devices.");
    } catch (e) { show("The cloud is not set up here", [el("p", {}, e.message), el("button", { onclick: () => sendCopy().catch(fail) }, "Send a copy instead")]); }
  };
  show("Continue on a phone, iPad or another computer", [
    el("p", {}, el("button", { className: "primary", onclick: () => together().catch(fail) }, "Keep both in step")),
    el("p", { className: "dim" }, "Uses your encrypted cloud. Edit on either one."),
    el("p", {}, el("button", { onclick: () => sendCopy().catch(fail) }, "Send just this file")),
    el("p", { className: "dim" }, "A copy inside the code. Works on any device with a camera and a browser.")]);
}
// arriving from a scanned code
async function arrive(spec) {
  const [code, id] = spec.split(".");
  history.replaceState(null, "", location.pathname); // keep the code out of the history
  if (cleanCode(code).length < 24) return home();
  if (cleanCode(savedCode()) !== cleanCode(code)) {
    const ok = await ask("Join this cloud on this device?", [], "Join");
    if (!ok) return home();
    if ((await store.all()).some((d) => !d.deleted) && !(await ask("Your files here will be added to that cloud. Only continue if the code came from your own device.", [], "Continue"))) return home();
    localStorage.removeItem("mosaic-office-account");
    await connectCloud(code);
  } else await doSync();
  const doc = await store.get(id);
  if (!doc) { await home(); return show("Not there yet", "The file has not reached the cloud. Wait a minute and scan again."); }
  history.replaceState(null, "", "#" + id);
  await routeTo(doc);
}

/* ---------- long-term memory: files are read into it while you are idle ---------- */
const memory = memoryStore(idbBackend(), { capBytes: () => (+controls.cacheMB || 200) * 1e6 });
const pending = new Map();
const idle = (fn) => (window.requestIdleCallback ? requestIdleCallback(fn, { timeout: 5000 }) : setTimeout(fn, 500));
function learnDoc(doc, wait = 4000) {
  clearTimeout(pending.get(doc.id));
  pending.set(doc.id, setTimeout(() => idle(() => {
    pending.delete(doc.id);
    if (!controls.memory) return;
    memory.add("doc:" + doc.id, "document", doc.title, docText(doc)).catch(() => {});
  }), wait));
}
// read anything new or changed (including files synced from another device) and drop deleted ones
async function catchUp() {
  if (!controls.memory) return;
  const known = await memory.sources(), docs = (await store.all()).filter((d) => !d.deleted && d.data);
  for (const source of known.keys()) if (source.startsWith("doc:") && !docs.some((d) => "doc:" + d.id === source)) await memory.forget(source);
  docs.filter((d) => !(known.get("doc:" + d.id) >= d.updated)).forEach((d, i) => learnDoc(d, 1500 + i * 300));
}
/* ---------- files made or fetched by Acacia ---------- */
async function createQuietly(type, name, data) {
  if (type === "write") data.html = sanitize(data.html);
  const doc = { id: newId(), type, title: name, data, updated: Date.now(), rev: null, dirty: true };
  await store.put(doc);
  learnDoc(doc);
  if (!current && !location.hash) home();
  scheduleSync(5000);
  return doc.id;
}
async function downloadFile(id) {
  if (current?.id === id) await flush();
  const doc = await store.get(id);
  if (!doc || doc.deleted) return show("Gone", "That file has been deleted.");
  let blob, ext;
  if (doc.type === "write") { const box = el("div", { className: "page" }); box.innerHTML = sanitize(doc.data.html); blob = await toDocx(box, doc.data); ext = "docx"; }
  else if (doc.type === "slides") { blob = await toPptx(doc.data); ext = "pptx"; }
  else if (doc.type === "mail") { blob = new Blob([toMbox(doc.data.messages)], { type: "application/mbox" }); ext = "mbox"; }
  else { blob = await toXlsx(doc.data, evaluator(doc.data)); ext = "xlsx"; }
  download(doc.title.replace(/[\\/:*?"<>|]/g, " ").trim() + "." + ext, blob);
}
// open a file or page from a web address without leaving
async function fetchLink(address) {
  let url;
  try { url = new URL(address.trim()); } catch { throw new Error("That is not a web address."); }
  if (url.protocol !== "https:") throw new Error("Only https links can be opened.");
  say("Fetching…");
  let res = await fetch(url, { signal: AbortSignal.timeout(8000) }).catch(() => null);
  let type = res?.headers.get("Content-Type") || "";
  if (!res?.ok) {
    // the site does not allow browsers to read it directly, so ask our own server to fetch it
    const k = savedCode() ? await cloudKeys() : null;
    res = await fetch("/api/office-fetch", { method: "POST", headers: { "Content-Type": "application/json", ...(k ? { Authorization: "Bearer " + k.token } : {}) }, body: JSON.stringify({ url: url.href }) });
    if (!res.ok) { say(""); throw new Error((await res.json().catch(() => ({}))).error || "That link could not be opened."); }
    type = res.headers.get("X-Source-Type") || "";
  }
  let name = decodeURIComponent(url.pathname.split("/").filter(Boolean).pop() || url.hostname).replace(/[\\/:]/g, " ");
  const ext = /html/.test(type) ? "html" : /pdf/.test(type) ? "pdf" : /csv/.test(type) ? "csv" : "";
  if (ext && !name.toLowerCase().endsWith("." + ext)) name += "." + ext;
  say("");
  return new File([await res.blob()], name, { type: type.split(";")[0] });
}
async function openLink(address) {
  await importFiles([await fetchLink(address)]);
}
function linkPrompt() {
  ask("Open from a web link", [{ name: "url", label: "Address of a document, PDF, spreadsheet or page" }], "Open").then((v) => v?.url && openLink(v.url)).catch(fail);
}
// ready before the first keypress, loaded only when nothing else is going on
setTimeout(() => (window.requestIdleCallback || ((f) => f()))(() => Writing.fetchWords().catch(() => {}), { timeout: 3000 }), 1500);
const corrector = autocorrect(() => ({ words: Writing.memory.words, freq: Writing.memory.freq }), (line, quick) => {
  // each fallback in turn: your AI model, then the online checker; the built-in reading stands if neither helps
  const model = smartOn(controls.brain, typing.smart), online = typing.online === true && navigator.onLine;
  if (!model && !online) return null;
  return (async () => {
    const read = model ? await readLine(line, askAI).catch(() => null) : null;
    return read ?? (online ? readOnline(line, quick, deepCheck) : null);
  })();
});
async function autoReference() {
  const api = editor.api;
  if (api.type !== "write") return show("Auto reference", "Open a document first.");
  say("Finding references…");
  const { refs, claims } = await buildReferences(api.page.innerText, { onStep: say });
  say("");
  const atEnd = (html) => { api.page.focus(); getSelection().selectAllChildren(api.page); getSelection().collapseToEnd(); api.insertHTML(html); };
  show("Auto reference", [
    refs.length ? [el("h3", {}, `${refs.length} links and DOIs found`), refs.map((r) => el("p", {}, r.entry)), el("button", { className: "primary", onclick: () => { atEnd(`<h2>References</h2>${refs.map((r, i) => `<p>[${i + 1}] ${esc(r.entry)}</p>`).join("")}`); $("dialog").close(); } }, "Add reference list to the end")] : el("p", {}, "No links or DOIs in this document."),
    claims.length ? [el("h3", {}, "Claims with no source. Read a source before citing it."), claims.map((c) => el("article", {}, el("p", {}, `“${c.claim.slice(0, 180)}”`), c.options.length ? c.options.map((o) => el("p", {}, el("a", { href: o.url, target: "_blank", rel: "noopener noreferrer" }, o.title), " ", el("button", { onclick: (e) => { atEnd(`<p>${esc(o.entry)}</p>`); e.target.textContent = "Added"; e.target.disabled = true; } }, "Add to end"))) : el("p", { className: "dim" }, "Nothing suitable found.")))] : null]);
}
const companion = assistant({ humanise: () => humanise(), nextWord: (w) => corrector.next(w), panel, getApi: () => editor?.api, getDoc: () => current, memory, tools: () => tools,
  files: async () => (await flush(), await store.all()).filter((d) => !d.deleted && d.data), create: createQuietly, openLink, downloadFile,
  openFile: (id) => (location.hash = id) });
companion.badge($("assist"));

/* ---------- saving and versions ---------- */
// A closing page cannot wait for the database, so anything not yet saved is also written
// here at once and put back next time.
const RESCUE = "mosaic-office-unsaved";
let edits = 0, savedUpTo = 0;
function leaving() {
  if (current && edits !== savedUpTo) {
    editor?.sync?.();
    const { versions, ...doc } = current;
    try { localStorage.setItem(RESCUE, JSON.stringify(doc)); } catch { /* too large for this; the ordinary save still runs */ }
  }
  flush();
}
async function recover() {
  const raw = localStorage.getItem(RESCUE);
  if (!raw) return;
  const doc = JSON.parse(raw), stored = await store.get(doc.id);
  if (stored && !stored.deleted && stored.updated < doc.updated) await store.put({ ...stored, title: doc.title, data: doc.data, updated: doc.updated, dirty: true });
  localStorage.removeItem(RESCUE);
}
function changed() {
  if (!current) return;
  current.updated = Date.now();
  current.dirty = true;
  edited = true;
  edits++;
  say("Saving…");
  clearTimeout(lookTimer);
  lookTimer = setTimeout(look, 1500);
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 500);
  if (goal) { const n = (editor?.api.text().match(/\S+/g) || []).length; say(n >= goal ? `Word goal reached: ${n}` : `${n} of ${goal} words`); }
}
// versions stay on this device; a new one at most every five minutes, the newest twenty
function snapshot(doc, force) {
  const list = (doc.versions ||= []), data = JSON.stringify(doc.data);
  if (!force && (Date.now() - (list.at(-1)?.at || 0) < 300000 || list.at(-1)?.data === data)) return;
  list.push({ at: Date.now(), data });
  if (list.length > 20) list.shift();
}
async function flush() {
  clearTimeout(saveTimer);
  const doc = current;
  if (!doc || !edited) return;
  editor?.sync?.();
  edited = false;
  const upTo = edits;
  snapshot(doc);
  const stored = await store.get(doc.id);
  if (stored) doc.rev = stored.rev; // sync may have moved it
  try {
    await store.put(doc);
    savedUpTo = Math.max(savedUpTo, upTo);
    if (savedUpTo === edits) localStorage.removeItem(RESCUE);
    learnDoc(doc);
    if (!goal) say("Saved on this device");
    scheduleSync(20000);
  } catch (e) { edited = true; say("Could not save: " + e.message); }
}
function versions() {
  const list = [...(current.versions || [])].reverse();
  show("Version history", list.length ? list.map((v) => el("p", {}, new Date(v.at).toLocaleString(), " ",
    el("button", { onclick: async () => { snapshot(current, true); current.data = JSON.parse(v.data); $("dialog").close(); changed(); await flush(); route(); } }, "Restore"), " ",
    el("button", { onclick: () => { $("dialog").close(); create(current.type, current.title + " (older)", JSON.parse(v.data)); } }, "Open a copy"))) : "No versions yet. One is kept every few minutes while you work.");
}

/* ---------- cloud ---------- */
const savedCode = () => localStorage.getItem("mosaic-office-code") || "";
let keyCache = null;
const cloudKeys = async () => (keyCache?.code === savedCode() ? keyCache : (keyCache = { code: savedCode(), ...(await keys(savedCode())) }));
function scheduleSync(ms) {
  if (!savedCode()) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => doSync().catch(() => {}), ms);
}
async function doSync() {
  if (!savedCode()) return null;
  return (syncing ||= (async () => {
    try {
      await flush();
      say("Syncing…");
      const k = await cloudKeys();
      const r = await sync({ store, call: api(k.token), key: k.key, newId });
      lastSync = Date.now();
      say(r.errors[0] || (r.conflicts ? "Synced. A conflicting edit was kept as a copy." : "Synced to cloud"));
      if (current && r.changed.includes(current.id) && !edited) await route();
      else if (!current && !location.hash && (r.down || r.changed.length || r.conflicts)) await home();
      return r;
    } catch (e) { say("Cloud: " + e.message); throw e; }
    finally { syncing = null; }
  })());
}
// An account is a name and password turned into a sync code on this device. Nothing is stored server-side.
async function accountCode(name, password) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = new Uint8Array(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode("mosaic-account:" + name.trim().toLowerCase()), iterations: 600000 }, base, 192));
  const abc = "abcdefghjkmnpqrstuvwxyz23456789";
  return [...bits].map((n, i) => (i && i % 4 === 0 ? "-" : "") + abc[n % abc.length]).join("");
}
function cloudDialog() {
  const d = $("dialog"), code = savedCode();
  const close = () => d.close();
  const connect = async (c, account) => {
    localStorage.setItem("mosaic-office-code", c);
    if (account) localStorage.setItem("mosaic-office-account", account); else localStorage.removeItem("mosaic-office-account");
    close();
    try { await doSync(); } catch (e) { localStorage.removeItem("mosaic-office-code"); return fail(e); }
    cloudDialog();
  };
  if (code) {
    const account = localStorage.getItem("mosaic-office-account");
    d.replaceChildren(el("h2", {}, account ? `Signed in as ${account}` : "Cloud sync is on"),
      el("p", {}, account ? "Sign in with the same name and password on another device." : "Type this code on another device to see the same files. Anyone who has it can read and change them."),
      !account && el("p", { className: "code" }, code),
      el("p", { className: "dim" }, "Files are encrypted on this device before upload. A lost password or code cannot be recovered."),
      el("div", { className: "row" }, el("button", { onclick: () => { localStorage.removeItem("mosaic-office-code"); close(); say("Signed out"); } }, "Sign out"), el("button", { onclick: () => { close(); doSync().catch(fail); } }, "Sync now"), el("button", { className: "primary", onclick: close }, "Done")));
  } else {
    const name = el("input", { "aria-label": "Account name", placeholder: "Name or email", autocomplete: "username" });
    const pass = el("input", { type: "password", "aria-label": "Password", placeholder: "Password, 12 characters or more", autocomplete: "current-password" });
    const input = el("input", { placeholder: "xxxx-xxxx-xxxx-xxxx-xxxx-xxxx", "aria-label": "Sync code", autocomplete: "off" });
    d.replaceChildren(el("h2", {}, "Your account"),
      el("form", { onsubmit: async (e) => { e.preventDefault(); if (name.value.trim().length < 3 || pass.value.length < 12) return pass.focus(); connect(await accountCode(name.value, pass.value), name.value.trim()); } },
        el("label", {}, "Name", name), el("label", {}, "Password", pass), el("button", { className: "primary" }, "Sign in or create account"),
        el("p", { className: "dim" }, "There is no password reset. A long phrase is safest.")),
      el("details", {}, el("summary", {}, "Use a sync code instead"), el("button", { onclick: () => connect(newCode()) }, "Create a new sync code"), el("label", {}, "Or enter one", input), el("button", { onclick: () => (cleanCode(input.value).length >= 24 ? connect(input.value.trim()) : input.focus()) }, "Connect")),
      el("div", { className: "row" }, el("button", { onclick: close }, "Cancel")));
  }
  d.oncancel = null;
  d.showModal();
}

/* ---------- sharing and live editing ---------- */
// a shared copy holds the words you chose, not the spare wordings behind them
const sharedCopy = () => { const d = plain(); if (d.type !== "write") return d; const box = el("div"); box.innerHTML = sanitize(d.data.html); return { ...d, data: { ...d.data, html: withoutWordings(box).innerHTML } }; };
const plain = () => (editor?.sync?.(), { type: current.type, title: current.title, data: current.data });
async function share() {
  if (!savedCode()) return show("Sharing needs the cloud", "Sign in with the ☁ Cloud button first.");
  const link = roomLink(), k = await cloudKeys();
  const res = await fetch("/api/office-share", { method: "POST", headers: { Authorization: "Bearer " + k.token, "Content-Type": "application/json" }, body: JSON.stringify({ blob: await seal(await importKey(link.key), sharedCopy()) }) });
  const out = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(out.error || "Sharing is not available here.");
  linkDialog("Share a copy", `${location.origin}${location.pathname}#s=${out.id}.${link.key}`, "Anyone with this link can read a copy of the file as it is now, for 90 days.");
}
const linkDialog = (heading, url, note) => show(heading, [el("p", { className: "code" }, url), el("p", { className: "dim" }, note), el("button", { onclick: () => navigator.clipboard.writeText(url) }, "Copy link")]);

const assignIds = (page) => {
  const seen = new Set();
  for (const n of [...page.childNodes]) if (n.nodeType === 3 && n.data.trim()) { const p = el("p"); n.replaceWith(p); p.append(n); }
  for (const b of page.children) { if (!b.dataset.b || seen.has(b.dataset.b)) b.dataset.b = newId().slice(0, 12); seen.add(b.dataset.b); }
  return [...page.children].map((b) => ({ id: b.dataset.b, html: b.outerHTML }));
};
// Put a collaborator's paragraphs in place without moving your cursor.
function patchPage(page, blocks) {
  const s = getSelection(), node = s.anchorNode, offset = s.anchorOffset;
  const inside = node && (node.nodeType === 1 ? node : node.parentElement)?.closest("[data-b]");
  const mine = new Map([...page.children].map((b) => [b.dataset.b, b]));
  const next = blocks.map(({ id, html }) => {
    const old = mine.get(id);
    if (old?.outerHTML === html) return old;
    const box = document.createElement("div");
    box.innerHTML = sanitize(/^<(li|tr|td)/i.test(html) ? "" : html);
    const n = box.firstElementChild || el("p", {}, el("br"));
    n.dataset.b = id;
    return n;
  });
  next.forEach((n, i) => { if (page.children[i] !== n) page.insertBefore(n, page.children[i] || null); });
  while (page.children.length > next.length) page.lastElementChild.remove();
  if (inside && node.isConnected) s.collapse(node, Math.min(offset, node.length ?? node.childNodes.length));
}
async function goLive(link, host) {
  leaveRoom?.();
  leaveRoom = await join({
    ...link, host, status: say,
    session: {
      get: () => {
        if (current.type === "write") return (editor.sync(), { ...plain(), data: { ...current.data, blocks: assignIds(editor.api.page) } });
        return plain();
      },
      set: (doc, whole, patch) => {
        if (!current || doc.type !== current.type) return;
        if (whole) { current.title = title.value = String(doc.title).slice(0, 200); Object.assign(current.data, doc.data); }
        if (current.type === "write") {
          if (patch) { patchPage(editor.api.page, doc.data.blocks); current.data.html = editor.api.page.innerHTML; }
          else { delete doc.data.blocks; editor.refresh(); }
        } else { Object.assign(current.data, doc.data); editor.refresh(); }
        changed();
      },
    },
  });
}
async function live() {
  const link = roomLink();
  await goLive(link, true);
  linkDialog("Edit together, live", `${location.origin}${location.pathname}#live=${link.room}.${link.key}.${current.type}`, "Send this link. Keep this file open while others join. Two people changing the same paragraph, cell or slide at once: the last change wins.");
}

/* ---------- files ---------- */
async function create(type, name, data) {
  const doc = { id: newId(), type, title: name, data: data || APPS[type].empty(), updated: Date.now(), rev: null, dirty: true };
  await store.put(doc);
  location.hash = doc.id;
  return doc;
}
async function importFiles(files) {
  const list = [...files];
  if (!list.length) return;
  const notes = [];
  let last = null;
  say("Opening…");
  for (const f of list) {
    try {
      const r = await readAny(f);
      if (r.backup) for (const d of r.backup) { if (APPS[d.type] && d.data) await store.put({ id: newId(), type: d.type, title: String(d.title), data: d.data, updated: Date.now(), rev: null, dirty: true }); }
      else if (r.mail) {
        const messages = r.mail.map((m) => ({ id: newId(), folder: "inbox", read: false, ...m }));
        if (current?.type === "mail") { current.data.messages.push(...messages); changed(); await flush(); editor.refresh(); last = current; }
        else {
          const box = (await store.all()).find((d) => d.type === "mail" && !d.deleted && d.data) || { id: newId(), type: "mail", title: "My mail", data: { messages: [] }, rev: null };
          box.data.messages.push(...messages);
          last = { ...box, updated: Date.now(), dirty: true };
          await store.put(last);
        }
      }
      else if (r.events) {
        last = { id: newId(), type: "cal", title: f.name.replace(/\.ics$/i, ""), data: { events: r.events.map((e) => ({ id: newId(), ...e })) }, updated: Date.now(), rev: null, dirty: true };
        await store.put(last);
      }
      else {
        if (r.type === "write") r.data.html = sanitize(r.data.html);
        const doc = { id: newId(), type: r.type, title: r.name, data: r.data, updated: Date.now(), rev: null, dirty: true };
        await store.put(doc);
        last = doc;
      }
      if (r.note) notes.push(`${f.name}: ${r.note}`);
      if (r.type === "sheet") {
        const tall = r.data.sheets.reduce((n, s) => Math.max(n, ...Object.keys(s.cells).map((a) => +a.replace(/^[A-Z]+/, ""))), 0);
        if (tall > 100000 - 1) notes.push(`${f.name}: only the first 100,000 rows were read. Keep the original file.`);
        else if (tall > 2000) notes.push(`${f.name}: ${tall.toLocaleString()} rows. The grid shows the first 2,000; every row is kept for totals, reports and downloads.`);
      }
    } catch (e) { notes.push(`${f.name}: ${e.message}`); }
  }
  say("");
  if (last && list.length === 1) location.hash = last.id; else await home();
  if (last?.type === "write" && docText(last).split(/\s+/).length > 800) setTimeout(() => offer({ id: "big:" + last.id, title: "That is a long file", detail: `${docText(last).split(/\s+/).length.toLocaleString()} words. Want the main points, actions and dates?`, label: "Yes, read it", fix: () => editor && companion.ai(editor.api, "explain") }), 1200);
  if (notes.length) show("About those files", notes.join("\n\n"));
}
async function backup() {
  const docs = (await store.all()).filter((d) => !d.deleted).map(({ type, title, data }) => ({ type, title, data }));
  download("mosaic-office-backup.json", new Blob([JSON.stringify(docs)], { type: "application/json" }));
}

async function home() {
  const docs = (await store.all()).filter((d) => !d.deleted).sort((a, b) => (b.star ? 1 : 0) - (a.star ? 1 : 0) || b.updated - a.updated);
  const list = el("tbody");
  const fill = (q) => list.replaceChildren(...docs.filter((d) => (d.title + " " + JSON.stringify(d.data)).toLowerCase().includes(q.toLowerCase())).map((d) => el("tr", {},
    el("td", {}, el("button", { className: "star", "aria-label": d.star ? "Unpin" : "Pin", onclick: async () => { d.star = !d.star; await store.put(d); home(); } }, d.star ? "★" : "☆"), el("button", { className: "name", onclick: () => (location.hash = d.id) }, d.title)),
    el("td", {}, APPS[d.type].name),
    el("td", { className: "date dim" }, new Date(d.updated).toLocaleString()),
    el("td", { className: "act" },
      el("button", { onclick: () => create(d.type, d.title + " copy", structuredClone(d.data)).catch(fail) }, "Copy"), " ",
      el("button", { onclick: async () => {
        if (!(await ask(`Delete “${d.title}”?`, [], "Delete"))) return;
        if (d.rev) await store.put({ ...d, deleted: true, dirty: true, data: null, versions: [], cuttings: [] });
        else await store.remove(d.id);
        clearTimeout(pending.get(d.id));
        await memory.forget("doc:" + d.id).catch(() => {});
        scheduleSync(1000);
        home();
      } }, "Delete")))));
  fill("");
  const card = (label, sub, onclick, color) => { const b = el("button", { onclick }, el("b", {}, label), sub); if (color) b.style.setProperty("--c", color); return b; };
  const start = (type) => create(type, "Untitled " + { write: "document", sheet: "spreadsheet", slides: "presentation" }[type]).catch(fail);
  const makeSlides = async (request) => {
    const r = await command(request, { create: createQuietly, files: [], tools: [], memory, onStep() {}, text: "", doc: null }, {});
    const deck = r.made?.find((m) => m.id);
    if (deck) location.hash = deck.id; else say(r.text);
  };
  view.replaceChildren(el("div", { className: "home" },
    hero(start),
    el("div", { className: "new" }, Object.entries(APPS).map(([type, a]) => card("+ " + a.name, a.what, () => create(type, "Untitled " + { write: "document", sheet: "spreadsheet", slides: "presentation", cal: "calendar", mail: "mailbox" }[type]).catch(fail), a.color)),
      card("Templates", `${DECKS.length} decks and more`, () => (location.hash = "templates"), "#f6b62c"),
      card("Open anything", "Or drop files here", () => chooseFiles("").then(importFiles).catch(fail)),
      card("Research", "Ask many books and the web at once", () => (location.hash = "research"), "#7aa2f7"),
      card("PDF tools", "Edit, merge, sign and redact", () => (location.hash = "pdf"), "#e06c75"),
      card("Convert", "Any file to any format, or download a link", () => (location.hash = "convert"), "#98c379"),
      card("From a link", "Open a file or page on the web", linkPrompt),
      card("Back up all", "Download every file", backup)),
    docs.length ? el("div", {}, el("input", { type: "search", placeholder: "Search names and contents", "aria-label": "Search files", oninput: (e) => fill(e.target.value) }),
      el("table", { className: "files" }, list)) : el("p", { className: "dim" }, "No files yet. Make one, pick a template, or drop a file anywhere on this page."),
    showcase(makeSlides, DECKS.length + DOCS.length + SHEETS.length)));
}

function gallery() {
  let kind = "slides", query = "", count = 40;
  const grid = el("div", { className: "gallery" }), more = el("button", { onclick: () => { count += 40; draw(); } }, "Show more"), total = el("span", { className: "dim" });
  const sets = { slides: DECKS, write: DOCS, sheet: SHEETS };
  const use = (t) => create(kind, t.name.split(" · ")[0], t.build()).catch(fail);
  const draw = () => {
    const found = sets[kind].filter((t) => t.name.toLowerCase().includes(query.toLowerCase()));
    total.textContent = `${found.length} templates`;
    grid.replaceChildren(...found.slice(0, count).map((t) => el("button", { className: "tpl", onclick: () => use(t) },
      kind === "slides" ? el("span", { className: "mini" }, slideNode(t.build().slides[0])) : el("span", { className: "paper " + kind }), el("span", {}, t.name))));
    more.hidden = found.length <= count;
    for (const b of tabs) b.setAttribute("aria-pressed", String(b.dataset.kind === kind));
  };
  const tabs = [["slides", "Presentations"], ["write", "Documents"], ["sheet", "Spreadsheets"]].map(([k, label]) => { const b = el("button", { onclick: () => { kind = k; count = 40; draw(); } }, label); b.dataset.kind = k; return b; });
  view.replaceChildren(el("div", { className: "home" }, el("div", { className: "gallery-bar" }, tabs, el("input", { type: "search", "aria-label": "Search templates", placeholder: "Search: pitch, lesson, midnight…", oninput: (e) => { query = e.target.value; count = 40; draw(); } }), total), grid, more));
  draw();
}

/* ---------- navigation: one at a time, so an editor is never mounted twice ---------- */
let routing = Promise.resolve();
const route = () => (routing = routing.then(open, open).catch(fail));
function close() {
  leaveRoom?.(); leaveRoom = null;
  companion.detach();
  editor?.destroy();
  editor = null; current = null; goal = null;
  view.replaceChildren(); ribbon.replaceChildren();
  document.body.dataset.app = "";
  ribbon.hidden = title.hidden = $("toolsBtn").hidden = $("phone").hidden = $("dock").hidden = card.hidden = $("premiumBtn").hidden = true;
  corrector.detach();
  clearTimeout(lookTimer);
  $("beside").hidden = true;
  document.body.classList.remove("focus");
}
async function open() {
  await flush();
  close();
  const id = location.hash.slice(1);
  document.title = "Mosaic Office";
  // on a phone the chat covers the whole screen, so it steps aside when you go somewhere
  if (matchMedia("(max-width: 800px)").matches) companion.toggle(false);
  if (id === "templates") return gallery();
  if (["research", "pdf", "convert"].includes(id)) return (await import("./studio.js")).mountStudio(id, { view, create: (type, title, data) => create(type, title, data), fetchLink, say });
  if (id.startsWith("s=")) return openShared(id.slice(2));
  if (id.startsWith("join=")) return arrive(id.slice(5));
  if (id.startsWith("d=")) {
    history.replaceState(null, "", location.pathname);
    const d = await unpack(id.slice(2));
    if (!APPS[d.type]) return home();
    return create(d.type, String(d.title).slice(0, 200), d.data);
  }
  if (id.startsWith("live=")) {
    const [room, key, type] = id.slice(5).split(".");
    if (!APPS[type]) return home();
    // not create(): that changes the address, which would leave the room again
    const doc = { id: newId(), type, title: "Shared live file", data: APPS[type].empty(), updated: Date.now(), rev: null, dirty: true };
    await store.put(doc);
    history.replaceState(null, "", "#" + doc.id);
    await routeTo(doc);
    return goLive({ room, key }, false);
  }
  const doc = id ? await store.get(id) : null;
  if (!doc || doc.deleted || !APPS[doc.type]) return home();
  await routeTo(doc);
}
async function routeTo(doc) {
  if (editor) close();
  view.replaceChildren(); // the file list may be showing
  const app = APPS[doc.type];
  current = doc;
  edited = false;
  document.body.dataset.app = doc.type;
  ribbon.hidden = title.hidden = $("toolsBtn").hidden = $("phone").hidden = $("dock").hidden = false;
  document.title = `${doc.title} · Mosaic ${app.name}`;
  title.value = doc.title;
  editor = app.mount({ doc, view, ribbon, changed, compose: (page) => { companion.detach(); corrector.detach(); if (page) { companion.attach(page); corrector.attach(page); } } });
  $("premiumBtn").hidden = $("dockPremium").hidden = !editor.api.premium;
  if (doc.type === "write") { companion.attach(editor.api.page); watch(editor.api.page); corrector.attach(editor.api.page); }
  if (doc.type === "write" || doc.type === "mail") ribbon.append(correctSwitch());
  setTimeout(look, 800);
  // history.replaceState does not fire hashchange
}
async function openShared(spec) {
  const [id, key] = spec.split(".");
  const res = await fetch("/api/office-share?id=" + encodeURIComponent(id));
  const out = await res.json().catch(() => ({}));
  if (!res.ok) { await home(); throw new Error(out.error || "That link could not be opened."); }
  const d = await unseal(await importKey(key), out.blob);
  if (!APPS[d.type]) return home();
  await create(d.type, String(d.title).slice(0, 200) + " (shared copy)", d.data);
}

// auto-correct is one tap away wherever you type
function correctSwitch() {
  const b = el("button", { type: "button", onmousedown: (e) => e.preventDefault(), onclick: () => { setTyping({ level: typing.level === "off" ? "normal" : "off" }); if (editor?.api.page) corrector.attach(editor.api.page); paint(); } });
  const paint = () => { b.textContent = "Auto-correct: " + (typing.level === "off" ? "off" : "on"); b.setAttribute("aria-pressed", typing.level !== "off"); };
  paint();
  return el("div", { className: "group" }, b);
}

/* ---------- what the tools need ---------- */
function autotype(apiNow, text, delay) {
  let i = 0;
  const stop = (e) => e.key === "Escape" && (i = text.length);
  addEventListener("keydown", stop);
  apiNow.page?.focus();
  say("Typing… press Escape to stop");
  if (apiNow.type !== "write") return (removeEventListener("keydown", stop), apiNow.insert(text), say(""));
  const step = () => {
    if (i >= text.length || editor?.api !== apiNow) return (removeEventListener("keydown", stop), say(""));
    if (text[i] === "\n") document.execCommand("insertParagraph"); else document.execCommand("insertText", false, text[i]);
    i++;
    setTimeout(step, delay * (0.5 + Math.random()));
  };
  step();
}
let listening = null;
function dictate(apiNow) {
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (listening) { listening.stop(); listening = null; return say("Dictation off"); }
  if (!Speech) return show("Dictation", "This browser has no speech recognition. Try Chrome or Edge.");
  listening = new Speech();
  listening.continuous = true;
  listening.lang = navigator.language;
  listening.onresult = (e) => { if (editor?.api === apiNow) apiNow.insert(e.results[e.results.length - 1][0].transcript.trim() + " "); };
  listening.onend = () => { listening = null; say("Dictation off"); };
  listening.start();
  say("Listening… choose Dictate again to stop");
}
async function beside() {
  const box = $("beside");
  if (!box.hidden) return (box.hidden = true);
  const docs = (await store.all()).filter((d) => !d.deleted && d.id !== current?.id);
  const v = await ask("Open beside", [{ name: "id", label: "Read this file while you work", options: [...docs.map((d) => [d.id, d.title]), ["file", "A file from this computer…"]] }], "Open");
  if (!v) return;
  let doc = docs.find((d) => d.id === v.id);
  if (!doc) { const f = await chooseFile(""); if (!f) return; const r = await readAny(f); if (!r.type) return; doc = { type: r.type, title: r.name, data: r.data }; }
  const body = el("div", { className: "beside-body" });
  if (doc.type === "write") { const p = el("div", { className: "page" }); p.innerHTML = sanitize(doc.data.html); body.append(p); }
  else if (doc.type === "slides") body.append(...doc.data.slides.map((s) => el("span", { className: "mini wide" }, slideNode(s))));
  else if (doc.type === "sheet") body.append(el("pre", {}, doc.data.sheets.map((s) => s.name + "\n" + Object.entries(s.cells).map(([a, c]) => `${a}: ${c.v}`).join("\n")).join("\n\n")));
  box.replaceChildren(el("header", {}, el("b", {}, doc.title), el("button", { "aria-label": "Close", onclick: () => (box.hidden = true) }, "✕")), body);
  box.hidden = false;
}
async function ocr(apiNow) {
  const f = await chooseFile("image/png,image/jpeg,image/webp,application/pdf");
  if (!f) return;
  say("Reading…");
  apiNow.insert((await askAI("read", "Read this.", { image: await dataURL(f) })).text);
  say("");
}
async function aiDeck(topic) {
  say(`${controls.name} is building slides…`);
  const r = await askAI("slides", topic);
  const list = JSON.parse(r.text.replace(/^```(json)?|```$/gm, "").trim());
  const slides = [newSlide("title"), ...list.slice(0, 20).map((s) => { const x = newSlide("content"); x.els[0].text = String(s.title); x.els[1].text = (s.points || []).map((p) => "• " + p).join("\n"); x.els[1].size = 22; x.notes = String(s.notes || ""); return x; })];
  slides[0].els[0].text = topic;
  slides[0].els[1].text = r.sources.length ? "Sources: " + r.sources.map((s) => s.title).join(", ") : "";
  say("");
  await create("slides", topic, { slides });
}
async function aiSheet(what) {
  const r = await askAI("table", what);
  await create("sheet", what.slice(0, 60), sheetFromRows(parseCsv(r.text.replace(/^```(csv)?|```$/gm, "").trim())));
}
const tools = allTools({
  autotype, dictate, beside: () => beside().catch(fail), ocr, aiDeck, aiSheet, share: () => share().catch(fail), live: () => live().catch(fail), versions,
  snapshot: () => { snapshot(current, true); edited = true; flush(); say("Version saved"); },
  doc: () => current, recheck: () => companion.recheck(), panel: () => companion.toggle(), ai: (_, task, instruction) => companion.ai(editor.api, task, instruction),
  timer: (mins) => { say(`${mins} minute writing timer started`); setTimeout(() => show("Time", `${mins} minutes are up. Stand up and stretch.`), mins * 60000); },
  goal: (_, n) => { goal = n; say(`Goal: ${n} words`); },
  toggle: (key, label) => { setPref(key, !prefs[key]); companion.recheck(); say(`${label} ${prefs[key] ? "on" : "off"}`); },
});
for (const [group, name, fn] of [
  ["Devices", "Continue on phone or iPad (QR code)", () => handoff().catch(fail)],
  ["Clean", "Humanise and AI check", () => humanise()],
  ["Clean", "Scrub: destroy hidden marks and AI leftovers", scrubDoc],
  ["Clean", "Turn rescue pop-ups on or off", () => { const on = !nudgesOn(); localStorage.setItem("mosaic-office-nudges", on ? "1" : "0"); card.hidden = true; say(on ? "Rescues on" : "Rescues off"); }],
  ["Write", "Auto-correct: turn on or off", () => { setTyping({ level: typing.level === "off" ? "normal" : "off" }); corrector.attach(editor.api.page); say(typing.level === "off" ? "Auto-correct off" : "Auto-correct on"); }],
  ["Write", "Auto reference this document", () => autoReference().catch(fail)],
  ["Devices", "Open from a web link", () => linkPrompt()],
  ["Read", "Explain this document", () => companion.ai(editor.api, "explain")],
  ["Read", "Search everything I have written", async () => { const v = await ask("Search my memory", [{ name: "q", label: "What are you looking for?" }], "Search"); if (!v?.q) return; const found = await memory.recall(v.q, { limit: 8 }); show("From my memory", found.length ? found.map((f) => el("article", {}, f.source.startsWith("doc:") ? el("a", { href: "#" + f.source.slice(4), onclick: () => $("dialog").close() }, f.title) : el("b", {}, f.title), el("p", {}, f.text.slice(0, 280)))) : "Nothing found."); }],
]) tools.unshift({ app: "all", group, name, run: fn });
const openTools = () => editor && palette(editor.api.premium ? [...tools, ...toolsFor(editor.api.type, editor.api.premium)] : tools, editor.api);
const premium = () => editor?.api.premium && openPremium(editor.api.type, editor.api.premium);
$("phone").addEventListener("click", () => handoff().catch(fail));
$("dockPhone").addEventListener("click", () => handoff().catch(fail));
$("dockTools").addEventListener("click", openTools);
$("dockAI").addEventListener("click", () => companion.toggle());
$("dockUndo").addEventListener("click", () => { editor?.api.page?.focus(); document.execCommand("undo"); });
// on a phone the on-screen keyboard covers the bottom of the window
visualViewport?.addEventListener("resize", () => document.body.style.setProperty("--keys", Math.max(0, innerHeight - visualViewport.height) + "px"));

title.addEventListener("input", () => { if (current) { current.title = title.value.trim() || "Untitled"; changed(); } });
$("home").addEventListener("click", () => { history.pushState(null, "", location.pathname); route(); });
$("cloud").addEventListener("click", cloudDialog);
$("toolsBtn").addEventListener("click", openTools);
$("premiumBtn").addEventListener("click", premium);
$("dockPremium").addEventListener("click", premium);
$("assist").addEventListener("click", () => companion.toggle());
addEventListener("hashchange", route);
addEventListener("pagehide", leaving);
addEventListener("dragover", (e) => e.dataTransfer?.types.includes("Files") && e.preventDefault());
addEventListener("drop", (e) => { if (!e.dataTransfer?.files.length) return; e.preventDefault(); importFiles(e.dataTransfer.files); });
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") leaving();
  else if (Date.now() - lastSync > 60000) scheduleSync(500);
});
addEventListener("keydown", (e) => {
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === "s") { e.preventDefault(); flush().then(() => scheduleSync(100)); }
  if (mod && e.key === "/") { e.preventDefault(); openTools(); }
});
// with a file open, look for the other device's changes every minute
setInterval(() => document.visibilityState === "visible" && (current || Date.now() - lastSync > 300000) && !edited && scheduleSync(0), 60000);
addEventListener("focus", () => Date.now() - lastSync > 10000 && scheduleSync(300));
// follows the device unless you have chosen
if ((localStorage.getItem("mosaic-office-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark") document.body.classList.add("dark");
recover().catch(() => {}).then(route).then(() => { scheduleSync(500); idle(() => catchUp().catch(() => {})); });
offline();
