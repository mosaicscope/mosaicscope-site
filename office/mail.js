// Mosaic Mail: your messages from .eml and .mbox files, and drafts you send with your own mail app.
import { el, btn, group, download, chooseFiles } from "./ui.js";
import { readMail, toEml, toMbox, mailto, reply } from "./mime.js";
import { PILES, asleep, dueNow, pile, withCc } from "./mailrules.js";

const FOLDERS = [["inbox", "Inbox"], ["drafts", "Drafts"], ["sent", "Sent"], ["trash", "Trash"]];

export function mountMail({ doc, view, ribbon, changed, compose = () => {} }) {
  const data = doc.data;
  data.messages ||= [];
  let folder = "inbox", heap = "", open = null, body = null, query = "", last = null;
  const list = el("div", { className: "mail-list" }), pane = el("div", { className: "mail-pane" });
  const search = el("input", { type: "search", placeholder: "Search mail", "aria-label": "Search mail", oninput: () => { query = search.value.toLowerCase(); drawList(); } });
  const wrap = el("div", { className: "mail" }, el("div", { className: "mail-side" }, search, list), pane);
  const file = (m) => download((m.subject || "message").replace(/[\\/:*?"<>|]/g, " ").trim() + ".eml", new Blob([toEml(m, m.folder === "drafts")], { type: "message/rfc822" }));

  function drawList() {
    const split = data.split && folder === "inbox", late = data.messages.filter((m) => dueNow(m)), heaps = split ? PILES.map((p) => [p, data.messages.filter((m) => m.folder === "inbox" && !asleep(m) && pile(m) === p)]).filter((p) => p[1].length) : [];
    if (heap && !heaps.some((p) => p[0] === heap)) heap = "";
    const shown = data.messages.filter((m) => m.folder === folder && (query || !asleep(m)) && (!heap || !split || pile(m) === heap) && `${m.from} ${m.to} ${m.subject} ${m.body}`.toLowerCase().includes(query)).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
    list.replaceChildren(el("div", { className: "chips" }, FOLDERS.map(([f, name]) => el("button", { className: f === folder ? "on" : "", onclick: () => { folder = f; open = null; draw(); } }, `${name} ${data.messages.filter((m) => m.folder === f).length || ""}`))),
      ...(split ? [el("div", { className: "chips piles" }, ["", ...heaps.map((p) => p[0])].map((p) => el("button", { className: p === heap ? "on" : "", onclick: () => { heap = p; drawList(); } }, p ? `${p} ${heaps.find((h) => h[0] === p)[1].length}` : "All")))] : []),
      ...late.map((m) => el("button", { className: "mail-row due", onclick: () => { folder = "drafts"; show(m); } }, el("b", {}, "Time to send"), el("span", {}, m.subject || "(no subject)"), el("span", { className: "dim" }, "To " + (m.to || "nobody yet")))),
      ...shown.slice(0, 300).map((m) => el("button", { className: `mail-row${m === open ? " cur" : ""}${m.read ? "" : " unread"}`, onclick: () => show(m) }, el("b", {}, (folder === "inbox" ? m.from : m.to) || "(nobody)"), el("span", {}, m.subject || "(no subject)"), el("span", { className: "dim" }, m.date ? new Date(m.date).toLocaleDateString() : ""))),
      shown.length ? "" : el("p", { className: "dim" }, folder === "inbox" ? "Nothing here. Import .eml or .mbox files saved from your mail service." : "Nothing here."));
  }
  function show(m) {
    open = m; body = null; last = null;
    if (m && !m.read) { m.read = true; changed(); }
    wrap.classList.toggle("reading", !!m);
    compose(null);
    if (!m) pane.replaceChildren(el("p", { className: "dim" }, "Choose a message, or write one."));
    else if (m.folder === "trash") pane.replaceChildren(el("div", { className: "chips" }, el("button", { className: "back", onclick: () => show(null) }, "‹ Back"), el("button", { className: "primary", onclick: () => { m.folder = m.was || "inbox"; changed(); show(null); } }, "Put back"), el("button", { onclick: () => remove(m) }, "Delete for good")), el("h2", {}, m.subject || "(no subject)"), el("div", { className: "mail-body" }, m.body));
    else if (m.folder === "drafts") edit(m);
    else pane.replaceChildren(el("div", { className: "chips" }, el("button", { className: "back", onclick: () => show(null) }, "‹ Back"), el("button", { className: "primary", onclick: () => add(reply(m)) }, "Reply"), el("button", { onclick: () => add({ to: "", cc: "", subject: "Fwd: " + m.subject, body: reply(m).body }) }, "Forward"), el("button", { onclick: () => file(m) }, "Download"), el("button", { onclick: () => remove(m) }, "Delete")),
      el("h2", {}, m.subject || "(no subject)"), el("p", { className: "dim" }, [`From: ${m.from}`, `To: ${m.to}`, m.cc && `Cc: ${m.cc}`, m.date && new Date(m.date).toLocaleString()].filter(Boolean).join(" · ")),
      m.files?.length ? el("p", { className: "dim" }, "Attached in the original: " + m.files.join(", ")) : null,
      el("div", { className: "mail-body" }, m.body));
    drawList();
  }
  function edit(m) {
    const input = (key, label, type = "text") => { const i = el("input", { type, value: m[key] || "", placeholder: label, "aria-label": label, oninput: () => { m[key] = i.value; changed(); }, onchange: drawList }); return i; };
    body = el("div", { className: "mail-body write", role: "textbox", "aria-label": "Message", "aria-multiline": "true", spellcheck: true, oninput: () => { m.body = body.innerText; changed(); } });
    body.setAttribute("contenteditable", "plaintext-only");
    body.textContent = m.body;
    // menus and the side panel take focus; remember where the cursor was
    body.addEventListener("blur", () => { const s = getSelection(); if (s.rangeCount && body.contains(s.anchorNode)) last = s.getRangeAt(0).cloneRange(); });
    pane.replaceChildren(el("div", { className: "chips" }, el("button", { className: "back", onclick: () => show(null) }, "‹ Back"),
      el("button", { className: "primary", onclick: () => { if (withCc(m, data.ccRules).length) changed(); delete m.due; const url = mailto(m); if (url.length > 1900) return file(m); location.href = url; m.folder = "sent"; m.date = new Date().toISOString(); folder = "sent"; changed(); show(m); } }, "Send with my mail app"),
      el("button", { onclick: () => { if (withCc(m, data.ccRules).length) { changed(); show(m); } file(m); } }, "Download .eml"), el("button", { onclick: () => remove(m) }, "Delete")),
      input("to", "To", "email"), input("cc", "Cc"), input("subject", "Subject"), body,
      el("p", { className: "dim" }, "Long messages download as a draft file, because mail links cannot carry them."));
    pane.querySelector('[type="email"]').multiple = true;
    if (m.due) pane.querySelector(".chips").after(el("p", { className: "dim" }, `You asked to send this ${new Date(m.due).toLocaleString(undefined, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}.`));
    compose(body);
  }
  function add(fields) {
    const m = { id: crypto.randomUUID(), folder: "drafts", from: "", to: "", cc: "", subject: "", body: "", date: new Date().toISOString(), read: true, ...fields };
    data.messages.push(m); folder = "drafts"; changed(); show(m); body.focus();
  }
  // delete goes to Trash first, so nothing is lost by a slip
  function remove(m) { if (m.folder === "trash") data.messages.splice(data.messages.indexOf(m), 1); else { m.was = m.folder; m.folder = "trash"; } changed(); show(null); }
  const draw = () => show(open && data.messages.includes(open) && open.folder === folder ? open : null);
  const merge = (messages) => { data.messages.push(...messages.map((m) => ({ id: crypto.randomUUID(), folder: "inbox", read: false, ...m }))); changed(); folder = "inbox"; draw(); };
  ribbon.append(group(btn("+ Write", "New message", () => add({})), btn("Import mail", "Open .eml or .mbox files", async () => { for (const f of await chooseFiles(".eml,.mbox")) merge(await readMail(f)); }),
    btn("Export .mbox", "Download all mail", () => download((doc.title || "mail") + ".mbox", new Blob([toMbox(data.messages)], { type: "application/mbox" })))));
  view.append(wrap);
  draw();
  // messages put off until later, and drafts to send at a set time
  const wake = () => {
    let any = false;
    const tell = (title, text) => "Notification" in window && Notification.permission === "granted" && new Notification(title, { body: text });
    for (const m of data.messages) {
      if (m.until && !asleep(m)) { delete m.until; if (m.folder === "inbox") { m.read = false; tell("Back in your inbox", m.subject); } any = true; }
      if (dueNow(m) && !m.told) { m.told = true; tell("Time to send", m.subject); any = true; }
    }
    if (any) { changed(); drawList(); }
  };
  wake();
  const clock = setInterval(wake, 20000);

  const range = () => { const s = getSelection(); if (s.rangeCount && body?.contains(s.anchorNode)) return s.getRangeAt(0); return last; };
  const put = (text) => { if (!body) return add({ body: text }); const r = range(); body.focus(); const s = getSelection(); if (r) { s.removeAllRanges(); s.addRange(r); } document.execCommand("insertText", false, text); };
  const api = {
    type: "mail", tools: [],
    premium: () => {
      const was = JSON.stringify(data);
      return {
        data, open: open && data.messages.includes(open) ? open : null, folder, title: () => doc.title, insert: put, add,
        show: (m) => { if (m) folder = m.folder; show(m || null); }, save: () => { changed(); draw(); }, redraw: () => { changed(); show(open && data.messages.includes(open) ? open : null); },
        before: () => () => { const id = open?.id; for (const k of Object.keys(data)) delete data[k]; Object.assign(data, JSON.parse(was)); open = data.messages.find((m) => m.id === id) || null; changed(); draw(); },
      };
    },
    get page() { return body; },
    text: () => (body ? body.innerText : open ? `${open.subject}\n${open.from}\n${open.body}` : data.messages.filter((m) => m.folder === folder).map((m) => `${m.from}: ${m.subject}`).join("\n")),
    selection: () => (body ? String(range() || "") : String(getSelection())),
    insert: put, replace: put,
    insertHTML: (html) => put(new DOMParser().parseFromString(html, "text/html").body.textContent),
    transform: (fn) => body && put(fn(String(range() || ""))),
  };
  return { api, destroy: () => { clearInterval(clock); compose(null); }, refresh: draw };
}
