// Mosaic Write: the document editor.
import { el, btn, pick, color, group, ask, chooseFile, dataURL, download } from "./ui.js";
import { sanitize } from "./sanitize.js";
import { toDocx } from "./ooxml.js";

export function mountWrite({ doc, view, ribbon, changed }) {
  const page = el("div", { className: "page", contentEditable: "true", spellcheck: true, role: "textbox", "aria-multiline": "true", "aria-label": "Document" });
  page.innerHTML = sanitize(doc.data.html || "<p><br></p>");
  const count = el("span"), zoomOut = el("span");
  let zoom = 1;
  const stats = () => {
    const text = page.innerText.trim();
    const words = text ? text.split(/\s+/).length : 0;
    count.textContent = `${words} words · ${text.length} characters · about ${Math.max(1, Math.round(words / 220))} min read`;
  };
  const save = () => { doc.data.html = page.innerHTML; stats(); changed(); };
  const cmd = (name, value = null) => { page.focus(); document.execCommand(name, false, value); save(); };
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
    if (kind === "docx") return download(name + ".docx", await toDocx(page));
    if (kind === "txt") return download(name + ".txt", new Blob([page.innerText], { type: "text/plain" }));
    const head = el("title", {}, name).outerHTML;
    download(name + ".html", new Blob([`<!doctype html><meta charset="utf-8">${head}<body>${page.innerHTML}`], { type: "text/html" }));
  }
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
      btn("Contents", "Table of contents", contents)),
    group(btn("Find", "Find and replace", findReplace), btn("−", "Zoom out", () => setZoom(zoom - 0.1)), zoomOut, btn("+", "Zoom in", () => setZoom(zoom + 0.1)),
      pick("Download", [["", "Download…"], ["docx", "Word (.docx)"], ["pdf", "PDF / Print"], ["html", "Web page"], ["txt", "Plain text"]], (v) => v && exportAs(v))),
  );
  view.append(el("div", { className: "scroll" }, page), el("div", { className: "foot" }, count));
  stats();
  setZoom(1);
  return () => {};
}
