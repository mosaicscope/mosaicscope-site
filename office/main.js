// Mosaic Office shell: files, templates, opening anything, saving, cloud, sharing and live editing.
import { el, ask, chooseFile, download, dataURL } from "./ui.js";
import { store } from "./store.js";
import { newCode, cleanCode, keys, api, sync, seal, unseal } from "./cloud.js";
import { sanitize } from "./sanitize.js";
import { esc } from "./ooxml.js";
import { mountWrite } from "./write.js";
import { mountSheets } from "./sheets.js";
import { mountSlides, newSlide, slideNode, THEMES } from "./slides.js";
import { mountCalendar } from "./calendar.js";
import { readAny, paragraphs, parseCsv, sheetFromRows, markdown } from "./formats.js";
import { DECKS, DOCS, SHEETS } from "./templates.js";
import { allTools, palette, show } from "./tools.js";
import { assistant, prefs, setPref } from "./assist.js";
import { askAI, controls } from "./ai.js";
import { join, roomLink, importKey } from "./collab.js";

const APPS = {
  write: { name: "Write", what: "Documents", color: "#6fb1ff", mount: mountWrite, empty: () => ({ html: "<p><br></p>" }) },
  sheet: { name: "Sheets", what: "Spreadsheets", color: "#5fd08a", mount: mountSheets, empty: () => ({ sheets: [{ name: "Sheet1", cells: {} }], active: 0 }) },
  slides: { name: "Slides", what: "Presentations", color: "#ff8a5c", mount: mountSlides, empty: () => ({ slides: [newSlide("title")] }) },
  cal: { name: "Calendar", what: "Events and reminders", color: "#c58cff", mount: mountCalendar, empty: () => ({ events: [] }) },
};
const $ = (id) => document.getElementById(id);
const view = $("view"), ribbon = $("ribbon"), title = $("title"), status = $("status"), panel = $("panel");
const newId = () => crypto.randomUUID();
let current = null, editor = null, saveTimer = 0, syncTimer = 0, syncing = null, lastSync = 0, edited = false, leaveRoom = null, goal = null;

const say = (s) => (status.textContent = s);
const fail = (e) => show("That did not work", e.message || String(e));
const companion = assistant({ panel, getApi: () => editor?.api, getDoc: () => current });
companion.badge($("assist"));

/* ---------- saving and versions ---------- */
function changed() {
  if (!current) return;
  current.updated = Date.now();
  current.dirty = true;
  edited = true;
  say("Saving…");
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
  edited = false;
  snapshot(doc);
  const stored = await store.get(doc.id);
  if (stored) doc.rev = stored.rev; // sync may have moved it
  try {
    await store.put(doc);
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
const plain = () => ({ type: current.type, title: current.title, data: current.data });
async function share() {
  if (!savedCode()) return show("Sharing needs the cloud", "Sign in with the ☁ Cloud button first.");
  const link = roomLink(), k = await cloudKeys();
  const res = await fetch("/api/office-share", { method: "POST", headers: { Authorization: "Bearer " + k.token, "Content-Type": "application/json" }, body: JSON.stringify({ blob: await seal(await importKey(link.key), plain()) }) });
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
        if (current.type === "write") return { ...plain(), data: { ...current.data, blocks: assignIds(editor.api.page) } };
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
    } catch (e) { notes.push(`${f.name}: ${e.message}`); }
  }
  say("");
  if (last && list.length === 1) location.hash = last.id; else await home();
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
        if (d.rev) await store.put({ ...d, deleted: true, dirty: true, data: null, versions: [] });
        else await store.remove(d.id);
        scheduleSync(1000);
        home();
      } }, "Delete")))));
  fill("");
  const card = (label, sub, onclick, color) => { const b = el("button", { onclick }, el("b", {}, label), sub); if (color) b.style.setProperty("--c", color); return b; };
  view.replaceChildren(el("div", { className: "home" },
    el("div", { className: "new" }, Object.entries(APPS).map(([type, a]) => card("+ " + a.name, a.what, () => create(type, "Untitled " + { write: "document", sheet: "spreadsheet", slides: "presentation", cal: "calendar" }[type]).catch(fail), a.color)),
      card("Templates", `${DECKS.length} decks and more`, () => (location.hash = "templates"), "#f6b62c"),
      card("Open anything", "Or drop files here", () => chooseFile("").then((f) => f && importFiles([f]))),
      card("Back up all", "Download every file", backup)),
    docs.length ? el("div", {}, el("input", { type: "search", placeholder: "Search names and contents", "aria-label": "Search files", oninput: (e) => fill(e.target.value) }),
      el("table", { className: "files" }, list)) : el("p", { className: "dim" }, "No files yet. Make one, pick a template, or drop a file anywhere on this page.")));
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
  ribbon.hidden = title.hidden = $("toolsBtn").hidden = $("assist").hidden = true;
  panel.hidden = true;
  $("beside").hidden = true;
  document.body.classList.remove("focus");
}
async function open() {
  await flush();
  close();
  const id = location.hash.slice(1);
  document.title = "Mosaic Office";
  if (id === "templates") return gallery();
  if (id.startsWith("s=")) return openShared(id.slice(2));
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
  const app = APPS[doc.type];
  current = doc;
  edited = false;
  document.body.dataset.app = doc.type;
  ribbon.hidden = title.hidden = $("toolsBtn").hidden = false;
  $("assist").hidden = doc.type === "cal";
  document.title = `${doc.title} · Mosaic ${app.name}`;
  title.value = doc.title;
  editor = app.mount({ doc, view, ribbon, changed });
  if (doc.type === "write") companion.attach(editor.api.page);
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
const openTools = () => editor && palette(tools, editor.api);

title.addEventListener("input", () => { if (current) { current.title = title.value.trim() || "Untitled"; changed(); } });
$("home").addEventListener("click", () => { history.pushState(null, "", location.pathname); route(); });
$("cloud").addEventListener("click", cloudDialog);
$("toolsBtn").addEventListener("click", openTools);
$("assist").addEventListener("click", () => companion.toggle());
addEventListener("hashchange", route);
addEventListener("pagehide", flush);
addEventListener("dragover", (e) => e.dataTransfer?.types.includes("Files") && e.preventDefault());
addEventListener("drop", (e) => { if (!e.dataTransfer?.files.length) return; e.preventDefault(); importFiles(e.dataTransfer.files); });
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") flush();
  else if (Date.now() - lastSync > 60000) scheduleSync(500);
});
addEventListener("keydown", (e) => {
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === "s") { e.preventDefault(); flush().then(() => scheduleSync(100)); }
  if (mod && e.key === "/") { e.preventDefault(); openTools(); }
});
setInterval(() => document.visibilityState === "visible" && scheduleSync(0), 300000);
if (localStorage.getItem("mosaic-office-light")) document.body.classList.add("light");
route().then(() => scheduleSync(500));
