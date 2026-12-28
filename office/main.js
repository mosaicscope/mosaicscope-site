// Mosaic Office shell: the file list, opening files, saving and cloud sync.
import { el, ask, chooseFile, download } from "./ui.js";
import { store } from "./store.js";
import { newCode, cleanCode, keys, api, sync } from "./cloud.js";
import { sanitize } from "./sanitize.js";
import { esc, fromDocx, fromXlsx, fromPptx } from "./ooxml.js";
import { mountWrite } from "./write.js";
import { mountSheets, parseCsv } from "./sheets.js";
import { mountSlides, newSlide } from "./slides.js";
import { addr } from "./formula.js";

const APPS = {
  write: { name: "Write", what: "Documents", color: "#6fb1ff", mount: mountWrite, empty: () => ({ html: "<p><br></p>" }) },
  sheet: { name: "Sheets", what: "Spreadsheets", color: "#5fd08a", mount: mountSheets, empty: () => ({ sheets: [{ name: "Sheet1", cells: {} }], active: 0 }) },
  slides: { name: "Slides", what: "Presentations", color: "#ff8a5c", mount: mountSlides, empty: () => ({ slides: [newSlide("title")] }) },
};
const $ = (id) => document.getElementById(id);
const view = $("view"), ribbon = $("ribbon"), title = $("title"), status = $("status");
const newId = () => crypto.randomUUID();
let current = null, leave = null, saveTimer = 0, syncTimer = 0, syncing = null, lastSync = 0, edited = false;

const say = (s) => (status.textContent = s);
const fail = (e) => ask(e.message || String(e), [], "OK");

/* ---------- saving ---------- */
function changed() {
  if (!current) return;
  current.updated = Date.now();
  current.dirty = true;
  edited = true;
  say("Saving…");
  clearTimeout(saveTimer);
  saveTimer = setTimeout(flush, 500);
}
async function flush() {
  clearTimeout(saveTimer);
  if (!current || !edited) return;
  edited = false;
  const stored = await store.get(current.id);
  if (stored) current.rev = stored.rev; // sync may have moved it
  try {
    await store.put(current);
    say("Saved on this device");
    scheduleSync(20000);
  } catch (e) { edited = true; say("Could not save: " + e.message); }
}

/* ---------- cloud ---------- */
const savedCode = () => localStorage.getItem("mosaic-office-code") || "";
let keyCache = null;
function scheduleSync(ms) {
  if (!savedCode()) return;
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => doSync().catch(() => {}), ms);
}
async function doSync() {
  const code = savedCode();
  if (!code) return null;
  return (syncing ||= (async () => {
    try {
      await flush();
      say("Syncing…");
      if (keyCache?.code !== code) keyCache = { code, ...(await keys(code)) };
      const r = await sync({ store, call: api(keyCache.token), key: keyCache.key, newId });
      lastSync = Date.now();
      say(r.errors[0] || (r.conflicts ? "Synced. A conflicting edit was kept as a copy." : "Synced to cloud"));
      // reload the open file if the cloud replaced it
      if (current && r.changed.includes(current.id) && !edited) await route();
      else if (!current && (r.down || r.changed.length || r.conflicts)) await home();
      return r;
    } catch (e) { say("Cloud: " + e.message); throw e; }
    finally { syncing = null; }
  })());
}
function cloudDialog() {
  const d = $("dialog"), code = savedCode();
  const close = () => d.close();
  const connect = async (c) => {
    localStorage.setItem("mosaic-office-code", c);
    close();
    try { await doSync(); } catch (e) { localStorage.removeItem("mosaic-office-code"); return fail(e); }
    cloudDialog();
  };
  if (code) {
    d.replaceChildren(el("h2", {}, "Cloud sync is on"),
      el("p", {}, "Type this sync code on another device to see the same files. Anyone who has it can read and change them, and it cannot be recovered if you lose it."),
      el("p", { className: "code" }, code),
      el("p", { className: "dim" }, "Files are encrypted on this device before they are uploaded."),
      el("div", { className: "row" },
        el("button", { onclick: () => { localStorage.removeItem("mosaic-office-code"); close(); say("Cloud sync off"); } }, "Turn off"),
        el("button", { onclick: () => { close(); doSync().catch(fail); } }, "Sync now"),
        el("button", { className: "primary", onclick: close }, "Done")));
  } else {
    const input = el("input", { placeholder: "xxxx-xxxx-xxxx-xxxx-xxxx-xxxx", "aria-label": "Sync code", autocomplete: "off" });
    d.replaceChildren(el("h2", {}, "Cloud sync"),
      el("p", {}, "Keep your files on all your devices. No account: a secret sync code is your key."),
      el("button", { className: "primary", onclick: () => connect(newCode()) }, "Create a new sync code"),
      el("label", {}, "Or enter a code from another device", input),
      el("div", { className: "row" }, el("button", { onclick: close }, "Cancel"),
        el("button", { onclick: () => (cleanCode(input.value).length >= 24 ? connect(input.value.trim()) : input.focus()) }, "Connect")));
  }
  d.oncancel = null;
  d.showModal();
}

/* ---------- files ---------- */
async function create(type, name, data) {
  const doc = { id: newId(), type, title: name, data: data || APPS[type].empty(), updated: Date.now(), rev: null, dirty: true };
  await store.put(doc);
  location.hash = doc.id;
}
async function importFile(f) {
  if (!f) return;
  const ext = f.name.split(".").pop().toLowerCase(), name = f.name.replace(/\.[^.]+$/, "");
  try {
    if (f.size > 25e6) throw new Error("That file is too large to open (25 MB limit).");
    if (ext === "docx") await create("write", name, { html: sanitize(await fromDocx(f)) });
    else if (ext === "xlsx") await create("sheet", name, await fromXlsx(f));
    else if (ext === "pptx") await create("slides", name, await fromPptx(f));
    else if (ext === "html" || ext === "htm") await create("write", name, { html: sanitize(await f.text()) });
    else if (ext === "txt" || ext === "md") await create("write", name, { html: (await f.text()).split(/\r?\n/).map((l) => `<p>${esc(l) || "<br>"}</p>`).join("") });
    else if (ext === "csv" || ext === "tsv") {
      const cells = {};
      parseCsv((await f.text()).replace(/^﻿/, ""), ext === "tsv" ? "\t" : ",").slice(0, 2000).forEach((row, r) => row.slice(0, 52).forEach((v, c) => { if (v !== "") cells[addr(c, r)] = { v: v.startsWith("=") ? "'" + v : v }; }));
      await create("sheet", name, { sheets: [{ name: "Sheet1", cells }], active: 0 });
    } else if (ext === "json") {
      const list = JSON.parse(await f.text());
      for (const d of list) if (APPS[d.type] && d.data) await store.put({ id: newId(), type: d.type, title: String(d.title), data: d.data, updated: Date.now(), rev: null, dirty: true });
      await home();
    } else throw new Error("Choose a .docx, .xlsx, .pptx, .csv, .txt or .html file.");
  } catch (e) { fail(e); }
}
async function backup() {
  const docs = (await store.all()).filter((d) => !d.deleted).map(({ type, title, data }) => ({ type, title, data }));
  download("mosaic-office-backup.json", new Blob([JSON.stringify(docs)], { type: "application/json" }));
}

async function home() {
  const docs = (await store.all()).filter((d) => !d.deleted).sort((a, b) => b.updated - a.updated);
  const list = el("tbody");
  const fill = (q) => list.replaceChildren(...docs.filter((d) => d.title.toLowerCase().includes(q.toLowerCase())).map((d) => el("tr", {},
    el("td", {}, el("button", { className: "name", onclick: () => (location.hash = d.id) }, d.title)),
    el("td", {}, APPS[d.type].name),
    el("td", { className: "date dim" }, new Date(d.updated).toLocaleString()),
    el("td", { className: "act" },
      el("button", { onclick: () => create(d.type, d.title + " copy", structuredClone(d.data)).catch(fail) }, "Copy"), " ",
      el("button", { onclick: async () => {
        if (!(await ask(`Delete “${d.title}”?`, [], "Delete"))) return;
        if (d.rev) await store.put({ ...d, deleted: true, dirty: true, data: null });
        else await store.remove(d.id);
        scheduleSync(1000);
        home();
      } }, "Delete")))));
  fill("");
  view.replaceChildren(el("div", { className: "home" },
    el("div", { className: "new" }, Object.entries(APPS).map(([type, a]) => {
      const b = el("button", { onclick: () => create(type, "Untitled " + { write: "document", sheet: "spreadsheet", slides: "presentation" }[type]).catch(fail) }, el("b", {}, "+ " + a.name), a.what);
      b.style.setProperty("--c", a.color);
      return b;
    }),
      el("button", { onclick: () => chooseFile(".docx,.xlsx,.pptx,.csv,.tsv,.txt,.md,.html,.htm,.json").then(importFile) }, el("b", {}, "Open a file"), "Word, Excel, PowerPoint, CSV"),
      el("button", { onclick: backup }, el("b", {}, "Back up all"), "Download every file")),
    docs.length ? el("div", {}, el("input", { type: "search", placeholder: "Search files", "aria-label": "Search files", oninput: (e) => fill(e.target.value) }),
      el("table", { className: "files" }, list)) : el("p", { className: "dim" }, "No files yet. Make one, or open a file from your computer.")));
}

// one navigation at a time, so an editor is never mounted twice
let routing = Promise.resolve();
const route = () => (routing = routing.then(open, open));
async function open() {
  await flush();
  leave?.();
  leave = null;
  current = null;
  view.replaceChildren();
  ribbon.replaceChildren();
  const id = location.hash.slice(1);
  const doc = id ? await store.get(id) : null;
  const app = doc && !doc.deleted && APPS[doc.type];
  document.body.dataset.app = app ? doc.type : "";
  ribbon.hidden = title.hidden = !app;
  document.title = app ? `${doc.title} · Mosaic ${app.name}` : "Mosaic Office · Write, Sheets and Slides";
  if (!app) return home();
  current = doc;
  edited = false;
  title.value = doc.title;
  leave = app.mount({ doc, view, ribbon, changed });
}

title.addEventListener("input", () => { if (current) { current.title = title.value.trim() || "Untitled"; changed(); } });
$("home").addEventListener("click", () => { history.pushState(null, "", location.pathname); route(); });
$("cloud").addEventListener("click", cloudDialog);
addEventListener("hashchange", route);
addEventListener("pagehide", flush);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") flush();
  else if (Date.now() - lastSync > 60000) scheduleSync(500);
});
addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); flush().then(() => scheduleSync(100)); } });
setInterval(() => document.visibilityState === "visible" && scheduleSync(0), 300000);
route().then(() => scheduleSync(500));
