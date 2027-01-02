// Mosaic Write: the document editor.
import { el, btn, pick, color, group, ask, chooseFile, dataURL, download } from "./ui.js";
import { sanitize } from "./sanitize.js";
import { toDocx } from "./ooxml.js";
import { review } from "./review.js";
import { writeExtras, finished } from "./write-extras.js";

export function mountWrite({ doc, view, ribbon, changed }) {
  const page = el("div", { className: "page", contentEditable: "true", spellcheck: true, role: "textbox", "aria-multiline": "true", "aria-label": "Document" });
  page.innerHTML = sanitize(doc.data.html || "<p><br></p>");
  const count = el("span"), zoomOut = el("span");
  let zoom = 1;
  const stats = () => {
    const text = page.innerText.trim();
    const words = text ? text.split(/\s+/).length : 0;
    const tall = 1056, pages = Math.max(1, Math.ceil((page.scrollHeight - 4) / tall));
    const s = getSelection(), box = s.rangeCount && page.contains(s.anchorNode) ? s.getRangeAt(0).getBoundingClientRect() : null;
    const here = box?.height ? Math.min(pages, Math.floor((box.top - page.getBoundingClientRect().top) / tall) + 1) : 1;
    count.textContent = `Page ${here} of ${pages} · ${words} words · ${text.length} characters · about ${Math.max(1, Math.round(words / 220))} min read`;
  };
  // reading the whole page costs time in long documents, so it waits for a pause in typing;
  // sync() does it at once before anything saves, sends or shares the file
  let waiting = 0;
  const sync = () => { if (!waiting) return; clearTimeout(waiting); waiting = 0; extras.settle(); doc.data.html = page.innerHTML; stats(); day(); };
  // words written each day, for the writing history; it stays on this device
  const day = () => { const d = new Date(), key = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), now = (page.innerText.match(/\S+/g) || []).length, days = (doc.days ||= {}); days[key] ||= { from: counted }; days[key].to = counted = now; };
  let counted = (page.innerText.match(/\S+/g) || []).length;
  const save = () => { clearTimeout(waiting); waiting = setTimeout(sync, 300); changed(); };
  // menus and panels take focus; remember where the cursor was in the document
  let last = null;
  const track = () => { const s = getSelection(); if (s.rangeCount && page.contains(s.anchorNode)) last = s.getRangeAt(0).cloneRange(); };
  document.addEventListener("selectionchange", track);
  const restore = () => { const s = getSelection(); if (s.rangeCount && page.contains(s.anchorNode)) return; page.focus(); if (last && page.contains(last.startContainer)) { s.removeAllRanges(); s.addRange(last); } };
  const cmd = (name, value = null) => { restore(); document.execCommand(name, false, value); save(); };
  const insert = (html) => cmd("insertHTML", html);
  // the browser nests new lists inside the paragraph, which is not valid HTML
  const list = (name) => {
    cmd(name);
    const s = getSelection(), node = s.anchorNode, offset = s.anchorOffset;
    for (const l of page.querySelectorAll("p > ul, p > ol")) { const p = l.parentNode; p.replaceWith(...p.childNodes); }
    if (node?.isConnected) s.collapse(node, offset);
    save();
  };
  const current = (selector) => { const n = getSelection().anchorNode; const e = n && (n.nodeType === 1 ? n : n.parentElement); return e && page.contains(e) ? e.closest(selector) : null; };

  document.execCommand("styleWithCSS", false, "true");
  document.execCommand("defaultParagraphSeparator", false, "p");

  page.addEventListener("input", save);
  page.addEventListener("paste", async (e) => {
    e.preventDefault();
    const img = [...e.clipboardData.files].find((f) => f.type.startsWith("image/"));
    const html = e.clipboardData.getData("text/html");
    if (img) insert(`<img src="${await dataURL(img)}">`);
    else if (html) insert(sanitize(html));
    else cmd("insertText", e.clipboardData.getData("text/plain"));
  });
  page.addEventListener("drop", (e) => e.preventDefault());
  page.addEventListener("click", (e) => { const a = e.target.closest("a"); if (a && (e.ctrlKey || e.metaKey)) window.open(a.href, "_blank", "noopener"); });
  page.addEventListener("keydown", (e) => {
    if (e.key === "Tab") { e.preventDefault(); cmd(e.shiftKey ? "outdent" : current("li") ? "indent" : "insertText", current("li") ? null : "\t"); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") { e.preventDefault(); findReplace(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); link(); }
  });

  // Remember the selection while a dialog is open.
  const keep = () => { const s = getSelection(); const r = s.rangeCount && page.contains(s.anchorNode) ? s.getRangeAt(0).cloneRange() : null; return () => { page.focus(); if (r) { s.removeAllRanges(); s.addRange(r); } }; };
  async function link() {
    const back = keep(), text = getSelection().toString();
    const v = await ask("Insert link", [{ name: "url", label: "Web address", value: "https://" }, { name: "text", label: "Text", value: text }]);
    if (!v || !/^(https?:|mailto:)/i.test(v.url)) return;
    back();
    const a = el("a", { href: v.url }, v.text || v.url);
    insert(a.outerHTML);
  }
  async function image() {
    const back = keep(), f = await chooseFile("image/*");
    if (!f) return;
    const src = await dataURL(f);
    back();
    insert(`<img src="${src}" alt="">`);
  }
  async function table() {
    const back = keep();
    const v = await ask("Insert table", [{ name: "rows", label: "Rows", value: 3, type: "number" }, { name: "cols", label: "Columns", value: 3, type: "number" }]);
    if (!v) return;
    back();
    const rows = Math.min(100, Math.max(1, +v.rows || 1)), cols = Math.min(20, Math.max(1, +v.cols || 1));
    // placed by hand: insertHTML mangles tables next to lists
    const t = el("table", {}, el("tbody", {}, Array.from({ length: rows }, () => el("tr", {}, Array.from({ length: cols }, () => el("td", {}, el("br")))))));
    const after = el("p", {}, el("br"));
    let block = getSelection().anchorNode;
    while (block && block !== page && block.parentNode !== page) block = block.parentNode;
    if (block && block !== page) block.after(t, after); else page.append(t, after);
    getSelection().collapse(t.rows[0].cells[0], 0);
    save();
  }
  function tableEdit(what) {
    const cell = current("td,th");
    if (!cell) return;
    const row = cell.parentElement, t = cell.closest("table"), i = cell.cellIndex;
    if (what === "row") { const r = t.insertRow(row.rowIndex + 1); for (const _ of row.cells) r.insertCell().innerHTML = "<br>"; }
    if (what === "col") for (const r of t.rows) r.insertCell(Math.min(i + 1, r.cells.length)).innerHTML = "<br>";
    if (what === "delrow") row.remove();
    if (what === "delcol") for (const r of t.rows) r.cells[i]?.remove();
    if (what === "del" || !t.rows.length || !t.rows[0].cells.length) t.remove();
    save();
  }
  function contents() {
    page.querySelector("nav")?.remove();
    const heads = [...page.querySelectorAll("h1,h2,h3")];
    if (!heads.length) return;
    const nav = el("nav", { contentEditable: "false" }, el("p", {}, el("b", {}, "Contents")),
      heads.map((h, i) => { h.id ||= "h-" + i + "-" + Date.now().toString(36); const p = el("p", {}, el("a", { href: "#" + h.id }, h.textContent)); p.style.marginLeft = (+h.tagName[1] - 1) * 24 + "px"; return p; }));
    page.prepend(nav);
    save();
  }
  async function findReplace() {
    const v = await ask("Find and replace", [{ name: "find", label: "Find" }, { name: "with", label: "Replace with" }, { name: "mode", label: "Action", options: [["next", "Find next"], ["all", "Replace all"]] }], "Go");
    if (!v?.find) return;
    const needle = v.find.toLowerCase();
    if (v.mode === "next") { page.focus(); window.find(v.find, false, false, true); return; }
    const walker = document.createTreeWalker(page, NodeFilter.SHOW_TEXT);
    let n = 0;
    for (let t = walker.nextNode(); t; t = walker.nextNode()) {
      let s = t.data, i = s.toLowerCase().indexOf(needle), out = "", from = 0;
      while (i >= 0) { out += s.slice(from, i) + v.with; from = i + needle.length; n++; i = s.toLowerCase().indexOf(needle, from); }
      if (from) t.data = out + s.slice(from);
    }
    save();
    count.textContent = `Replaced ${n}`;
  }
  async function exportAs(kind) {
    const name = doc.title || "Document";
    if (kind === "pdf") return print();
    if (kind === "docx") return download(name + ".docx", await toDocx(page, doc.data));
    if (kind === "txt") return download(name + ".txt", new Blob([page.innerText], { type: "text/plain" }));
    const head = el("title", {}, name).outerHTML;
    download(name + ".html", new Blob([`<!doctype html><meta charset="utf-8">${head}<body>${finished(page)}`], { type: "text/html" }));
  }
  const rv = review({ doc, page, save });
  const extras = writeExtras({ doc, page, save, restore, cmd, selection: () => selection() });
  const textNodes = () => { const w = document.createTreeWalker(page, NodeFilter.SHOW_TEXT), out = []; for (let n = w.nextNode(); n; n = w.nextNode()) out.push(n); return out; };
  const selection = () => (last && page.contains(last.startContainer) ? last.toString() : "");
  // headers, footers and page numbers are drawn by the print stylesheet
  const printStyle = el("style");
  const quote = (t) => JSON.stringify(String(t || "").replace(/[\n\r<]/g, " "));
  const beforePrint = () => (printStyle.textContent = `@page { margin: 20mm; @top-center { content: ${quote(doc.data.header)}; } @bottom-center { content: ${quote(doc.data.footer)}${doc.data.numbers ? ' " " counter(page)' : ""}; } }`);
  document.head.append(printStyle);
  addEventListener("beforeprint", beforePrint);
  const api = {
    type: "write", page, restore,
    premium: () => {
      sync();
      const html = page.innerHTML;
      return {
        page, doc, save, sync, selection, at: last && page.contains(last.startContainer) ? last.cloneRange() : null, title: () => doc.title,
        before: () => () => { page.innerHTML = html; extras.settle(); save(); },
      };
    },
    text: () => page.innerText,
    selection,
    replace: (t) => cmd("insertText", t),
    insert: (t) => cmd("insertText", t),
    insertHTML: (h) => insert(sanitize(h)),
    transform: (fn) => {
      const picked = selection();
      if (picked) return cmd("insertText", fn(picked));
      // line tools need the whole block list; word tools keep formatting node by node
      const lines = [...page.children].map((c) => c.textContent).join("\n"), out = fn(lines);
      if (out.split("\n").length !== lines.split("\n").length || /^(Sort|Reverse)/.test(fn.name)) return rebuild(out);
      const nodes = textNodes(), next = nodes.map((n) => fn(n.data));
      if (next.join("") === nodes.map((n) => n.data).join("") && out !== lines) return rebuild(out);
      nodes.forEach((n, i) => (n.data = next[i]));
      save();
    },
    tools: [
      ...extras.tools,
      ["Review", "Add a comment", rv.comment], ["Review", "Show comments", rv.comments], ["Review", "Track changes", rv.track], ["Review", "Review changes", rv.reviewChanges],
      ["Page", "Header, footer and page numbers", rv.headerFooter], ["Page", "Table of contents", contents], ["Page", "Page break", () => insert('<hr class="break"><p><br></p>')], ["Page", "Narrow margins", () => (page.style.padding = "40px")], ["Page", "Wide margins", () => (page.style.padding = "")],
      ["Page", "Title page", () => { const p = el("div", {}, el("h1", { style: "text-align:center" }, doc.title), el("p", { style: "text-align:center" }, new Date().toLocaleDateString()), el("hr", { className: "break" })); page.prepend(...p.children); save(); }],
      ["Page", "Line spacing: single", () => { page.style.lineHeight = "1.2"; }], ["Page", "Line spacing: double", () => { page.style.lineHeight = "2"; }],
    ],
  };
  const rebuild = (text) => { page.replaceChildren(...text.split("\n").map((l) => el("p", {}, l || el("br")))); save(); };
  const setZoom = (z) => { zoom = Math.min(2, Math.max(0.5, z)); page.style.zoom = zoom; zoomOut.textContent = Math.round(zoom * 100) + "%"; };

  const block = pick("Style", [["p", "Normal"], ["h1", "Heading 1"], ["h2", "Heading 2"], ["h3", "Heading 3"], ["blockquote", "Quote"], ["pre", "Code"]], (v) => cmd("formatBlock", v));
  const font = pick("Font", [["", "Font"], ...["Calibri", "Arial", "Georgia", "Times New Roman", "Verdana", "Courier New", "Trebuchet MS"].map((f) => [f, f])], (f) => f && cmd("fontName", f));
  const size = pick("Size", [["", "Size"], ...[8, 9, 10, 11, 12, 14, 16, 18, 24, 32, 48, 72].map((s) => [s, s + " pt"])], (s) => {
    if (!s) return;
    page.focus();
    document.execCommand("styleWithCSS", false, "false");
    document.execCommand("fontSize", false, "7");
    for (const f of page.querySelectorAll('font[size="7"]')) { f.removeAttribute("size"); f.style.fontSize = s + "pt"; }
    document.execCommand("styleWithCSS", false, "true");
    save();
  });
  ribbon.append(
    group(btn("↶", "Undo", () => cmd("undo")), btn("↷", "Redo", () => cmd("redo"))),
    group(block, font, size),
    group(btn(el("b", {}, "B"), "Bold", () => cmd("bold")), btn(el("i", {}, "I"), "Italic", () => cmd("italic")), btn(el("u", {}, "U"), "Underline", () => cmd("underline")), btn(el("s", {}, "S"), "Strikethrough", () => cmd("strikeThrough")),
      btn("x²", "Superscript", () => cmd("superscript")), btn("x₂", "Subscript", () => cmd("subscript")), color("Text colour", "#000000", (c) => cmd("foreColor", c)), color("Highlight", "#ffff00", (c) => cmd("hiliteColor", c)), btn("⌫", "Clear formatting", () => cmd("removeFormat"))),
    group(btn("⯇", "Align left", () => cmd("justifyLeft")), btn("≡", "Centre", () => cmd("justifyCenter")), btn("⯈", "Align right", () => cmd("justifyRight")), btn("☰", "Justify", () => cmd("justifyFull")),
      btn("• List", "Bulleted list", () => list("insertUnorderedList")), btn("1. List", "Numbered list", () => list("insertOrderedList")), btn("⇤", "Decrease indent", () => cmd("outdent")), btn("⇥", "Increase indent", () => cmd("indent"))),
    group(btn("Link", "Insert link", link), btn("Picture", "Insert picture", image), btn("Table", "Insert table", table),
      pick("Edit table", [["", "Table…"], ["row", "Add row"], ["col", "Add column"], ["delrow", "Delete row"], ["delcol", "Delete column"], ["del", "Delete table"]], (v) => v && tableEdit(v)),
      btn("Break", "Page break", () => insert('<hr class="break"><p><br></p>')), btn("Line", "Horizontal line", () => insert("<hr><p><br></p>")), btn("Date", "Insert date", () => cmd("insertText", new Date().toLocaleDateString())),
      btn("Contents", "Table of contents", contents),
      pick("Extras", [["", "Extras…"], ...extras.menu.map(([k, name]) => [k, name])], (v) => extras.menu.find(([k]) => k === v)?.[2]())),
    group(btn("Find", "Find and replace", findReplace), btn("−", "Zoom out", () => setZoom(zoom - 0.1)), zoomOut, btn("+", "Zoom in", () => setZoom(zoom + 0.1)),
      pick("Download", [["", "Download…"], ["docx", "Word (.docx)"], ["pdf", "PDF / Print"], ["html", "Web page"], ["txt", "Plain text"]], (v) => v && exportAs(v))),
  );
  view.append(el("div", { className: "scroll" }, page), el("div", { className: "foot" }, count));
  stats();
  setZoom(1);
  return { api, sync, destroy: () => { sync(); extras.destroy(); removeEventListener("beforeprint", beforePrint); document.removeEventListener("selectionchange", track); printStyle.remove(); },
    refresh: () => { page.innerHTML = sanitize(doc.data.html); extras.settle(); stats(); } };
}
