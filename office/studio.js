// The three workbenches: research across books, PDF tools, and convert / download.
import { el, chooseFiles, download } from "./ui.js";
import { readAny } from "./formats.js";
import { unzip, zip } from "./zip.js";
import { docText } from "./mind.js";
import { sanitize } from "./sanitize.js";
import { openPremium } from "./premium.js";
import { SOURCES } from "./research.js";
import { askAI, controls } from "./ai.js";
import { createLibrary, quote, questionsFor, research, researchHtml } from "./library.js";
// the PDF library is large, so it is fetched when the first PDF is opened
let P;
import { TARGETS, convert } from "./convert.js";

const stripped = (name) => name.replace(/\.[^.]+$/, "");
const button = (label, onclick, cls = "") => el("button", { className: cls, onclick }, label);

async function pdfjs() {
  const lib = await import("./vendor/pdf.min.mjs");
  lib.GlobalWorkerOptions.workerSrc = new URL("./vendor/pdf.worker.min.mjs", import.meta.url).href;
  return lib;
}
const openPdf = async (bytes) => (await pdfjs()).getDocument({ data: bytes.slice(), isEvalSupported: false }).promise;

/* ---------- books ---------- */
const library = createLibrary();
let shelf = null;
const database = () => (shelf ||= new Promise((ok, no) => {
  const r = indexedDB.open("mosaic-library", 1);
  r.onupgradeneeded = () => r.result.createObjectStore("books", { keyPath: "id" });
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
}));
const books = async (mode, fn) => { const d = await database(); return new Promise((ok, no) => { const tx = d.transaction("books", mode), q = fn(tx.objectStore("books")); tx.oncomplete = () => ok(q?.result); tx.onerror = tx.onabort = () => no(tx.error); }); };
let loaded = null;
const load = () => (loaded ||= books("readonly", (s) => s.getAll()).then((all) => all.forEach((b) => library.add(b))).catch(() => {}));

const slices = (text) => { const out = []; let now = ""; for (const p of text.split(/\n+/)) { if (now && now.length + p.length > 3000) { out.push(now); now = ""; } now += p + "\n"; } if (now.trim()) out.push(now); return out; };
const textOf = (html) => { const d = new DOMParser().parseFromString(sanitize(html.replace(/<\/(p|div|h\d|li|tr)>/gi, "$&\n")), "text/html"); return d.body.textContent; };

// every page of a book, however long
export async function readBook(file, onStep = () => {}) {
  if (file.size > 300e6) throw new Error(`${file.name} is over 300 MB.`);
  const title = stripped(file.name);
  if (/\.pdf$/i.test(file.name)) {
    const pdf = await openPdf(new Uint8Array(await file.arrayBuffer())), pages = [];
    for (let p = 1; p <= pdf.numPages; p++) {
      const page = await pdf.getPage(p);
      pages.push((await page.getTextContent()).items.map((i) => i.str + (i.hasEOL ? "\n" : "")).join(""));
      page.cleanup();
      if (p % 25 === 0) onStep(`Reading ${title}: page ${p} of ${pdf.numPages}`);
    }
    await pdf.loadingTask.destroy();
    if (!pages.join("").trim()) throw new Error(`${file.name} has no text in it (it is probably scanned pictures).`);
    return { title, unit: "p.", pages };
  }
  if (/\.epub$/i.test(file.name)) {
    const files = await unzip(file), pages = [];
    const names = Object.keys(files).filter((f) => /\.x?html?$/i.test(f)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    for (const n of names) for (const s of slices(textOf(new TextDecoder().decode(files[n])))) pages.push(s);
    return { title, unit: "section", pages };
  }
  const r = await readAny(file);
  if (!r.data) throw new Error(`${file.name} is not something I can read as a book.`);
  return { title, unit: "part", pages: slices(r.type === "write" ? textOf(r.data.html) : docText({ type: r.type, data: r.data })) };
}

/* ---------- research ---------- */
function researchView({ view, create, say }) {
  const list = el("ul", { className: "shelf" }), out = el("div", { className: "answers", "aria-live": "polite" });
  const status = el("p", { className: "dim" });
  const step = (t) => (status.textContent = t);
  const draw = () => list.replaceChildren(...library.list().map((b) => el("li", {}, el("b", {}, b.title), el("span", { className: "dim" }, ` ${b.pages} ${b.unit === "p." ? "page" : b.unit}${b.pages === 1 ? "" : "s"} · ${b.words.toLocaleString()} words `),
    button("Remove", async () => { library.remove(b.id); await books("readwrite", (s) => s.delete(b.id)).catch(() => {}); draw(); }))));
  const add = async (files) => {
    for (const file of files) {
      try {
        step(`Reading ${file.name}…`);
        const book = { id: crypto.randomUUID(), ...(await readBook(file, step)) };
        library.add(book);
        await books("readwrite", (s) => s.put(book)).catch(() => step("This device is full, so that book is only kept until you close the page."));
        draw();
      } catch (e) { out.prepend(el("p", { className: "tip" }, e.message)); }
    }
    step("Getting the books ready…");
    await library.index();
    step("");
  };
  const question = el("input", { type: "search", "aria-label": "Ask your books or name a topic", placeholder: "Ask your books, or name a topic to research" });
  const ask = async () => {
    if (!question.value.trim()) return;
    await load(); step("Searching your books…");
    const hits = await library.search(question.value, { limit: 10 });
    step("");
    out.replaceChildren(...(hits.length ? hits.map((h) => el("blockquote", {}, quote(question.value, h.text), el("cite", {}, h.where)))
      : [el("p", { className: "dim" }, library.list().length ? "None of your books covers that." : "Add a book first, or use Research it to search the web.")]));
  };
  const google = controls.brain === "gemini" && controls.key;
  const web = el("input", { type: "checkbox", checked: true });
  const go = async () => {
    const topic = question.value.trim();
    if (!topic) return;
    await load();
    const r = await research(topic, { library, search: web.checked ? SOURCES : null, onStep: step,
      ask: web.checked && google ? (q) => askAI("answer", q, { search: true, signal: AbortSignal.timeout(20000) }) : null });
    const failed = r.sections.find((s) => s.failed)?.failed;
    step(failed ? `Google search did not work (${failed}), so those questions used the encyclopedia and research papers.` : "Done. The report is saved in your files.");
    const html = researchHtml(r);
    await create("write", `Research: ${r.topic}`.slice(0, 80), { html, sources: [] });
  };
  view.replaceChildren(el("div", { className: "home studio" },
    el("p", {}, button("← All files", () => (location.hash = ""))),
    el("h1", {}, "Research"),
    el("form", { onsubmit: (e) => { e.preventDefault(); ask(); } }, question, el("button", { className: "primary" }, "Ask my books"), el("button", { type: "button", onclick: () => go().catch((e) => step(e.message)) }, "Research it and write a report")),
    el("label", { className: "check" }, web, google ? "Also search Google through Gemini (your questions are sent to it)" : "Also search Wikipedia and research papers (your questions are sent to them)"),
    google ? null : el("p", { className: "dim" }, "Google search needs a Gemini key: set it in the assistant's controls. Without it, ",
      button("open the questions in Google", () => { const q = questionsFor(question.value); if (q.length) out.replaceChildren(...q.map((x) => el("p", {}, el("a", { href: "https://www.google.com/search?q=" + encodeURIComponent(x), target: "_blank", rel: "noopener" }, x)))); })),
    status,
    el("h2", {}, "Your books"), el("p", {}, button("Add books", () => chooseFiles(".pdf,.epub,.docx,.txt,.md,.html,.odt,.rtf").then(add))), list, out));
  view.firstChild.addEventListener("dragover", (e) => e.preventDefault());
  view.firstChild.addEventListener("drop", (e) => { e.preventDefault(); e.stopPropagation(); add([...e.dataTransfer.files]); });
  load().then(draw);
}

/* ---------- PDF tools ---------- */
function pdfView({ view, create, say }) {
  let bytes = null, name = "document", history = [], doc = null, picked = new Set(), signature = null, run = 0;
  const pages = el("div", { className: "pdf-pages" }), big = el("div", { className: "pdf-big", hidden: true });
  const status = el("p", { className: "dim", "aria-live": "polite" });
  const step = (t) => (status.textContent = t);
  const fail = (e) => step(e.message || String(e));
  const spec = () => [...picked].sort((a, b) => a - b).map((i) => i + 1).join(",");

  async function show(next, keep = true) {
    if (bytes && keep) { history.push(bytes); if (history.length > 20) history.shift(); }
    bytes = next; picked = new Set(); big.hidden = true;
    const mine = ++run;
    await doc?.loadingTask.destroy();
    doc = await openPdf(bytes);
    bar.hidden = false;
    pages.replaceChildren(...Array.from({ length: doc.numPages }, (_, i) => {
      const tick = el("input", { type: "checkbox", "aria-label": "Select page " + (i + 1), onchange: (e) => (e.target.checked ? picked.add(i) : picked.delete(i)) });
      return el("figure", {}, el("canvas", { width: 120, height: 160, onclick: () => open(i).catch(fail) }), el("figcaption", {}, tick, " " + (i + 1)));
    }));
    step(`${name}.pdf, ${doc.numPages} page${doc.numPages === 1 ? "" : "s"}.`);
    // draw the small pages as they come into view
    const seen = new IntersectionObserver((list) => list.forEach(async (e) => {
      if (!e.isIntersecting || mine !== run) return;
      seen.unobserve(e.target);
      const i = [...pages.children].indexOf(e.target);
      await paint(i + 1, e.target.firstChild, 130).catch(() => {});
    }));
    for (const f of pages.children) seen.observe(f);
  }
  async function paint(n, canvas, width) {
    const page = await doc.getPage(n), view = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
    canvas.width = view.width; canvas.height = view.height;
    await page.render({ canvasContext: canvas.getContext("2d"), viewport: view }).promise;
    return { page, view };
  }
  const png = (canvas, type = "image/png", q) => new Promise((ok) => canvas.toBlob(async (b) => ok(new Uint8Array(await b.arrayBuffer())), type, q));

  // one page, large: drag a box on it, then choose what goes there
  async function open(i) {
    const canvas = el("canvas", {}), layer = el("div", { className: "pdf-layer" });
    const { page } = await paint(i + 1, canvas, Math.min(800, view.clientWidth - 60));
    let box = null, marks = [];
    const at = (e) => { const r = canvas.getBoundingClientRect(); return [Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))]; };
    layer.addEventListener("pointerdown", (e) => {
      const [x0, y0] = at(e), d = el("div", { className: "pdf-mark" });
      layer.append(d); layer.setPointerCapture(e.pointerId);
      const move = (m) => { const [x1, y1] = at(m); box = { x: Math.min(x0, x1), y: Math.min(y0, y1), w: Math.abs(x1 - x0), h: Math.abs(y1 - y0) }; Object.assign(d.style, { left: box.x * 100 + "%", top: box.y * 100 + "%", width: box.w * 100 + "%", height: box.h * 100 + "%" }); };
      box = { x: x0, y: y0, w: 0, h: 0 }; move(e);
      layer.addEventListener("pointermove", move);
      layer.addEventListener("pointerup", () => { layer.removeEventListener("pointermove", move); marks.push(box); }, { once: true });
    });
    const need = () => { if (!box) throw new Error("Drag a box on the page first."); return box; };
    const upright = () => { if (page.rotate % 360) throw new Error("Turn this page upright first, then add to it."); };
    const turned = (b) => { const a = ((page.rotate % 360) + 360) % 360; return a === 90 ? { x: b.y, y: 1 - b.x - b.w, w: b.h, h: b.w } : a === 180 ? { x: 1 - b.x - b.w, y: 1 - b.y - b.h, w: b.w, h: b.h } : a === 270 ? { x: 1 - b.y - b.h, y: b.x, w: b.h, h: b.w } : b; };
    const act = (fn) => () => Promise.resolve().then(fn).catch(fail);
    const words = el("input", { type: "text", "aria-label": "Text to add", placeholder: "Text to add" });
    const pad = el("canvas", { width: 360, height: 110, className: "pdf-sign", "aria-label": "Draw your signature here" });
    const ink = pad.getContext("2d");
    ink.lineWidth = 2.2; ink.lineCap = "round";
    pad.addEventListener("pointerdown", (e) => {
      const r = () => pad.getBoundingClientRect();
      ink.beginPath(); ink.moveTo(e.clientX - r().left, e.clientY - r().top); pad.setPointerCapture(e.pointerId);
      const move = (m) => { ink.lineTo(m.clientX - r().left, m.clientY - r().top); ink.stroke(); signature = true; };
      pad.addEventListener("pointermove", move);
      pad.addEventListener("pointerup", () => pad.removeEventListener("pointermove", move), { once: true });
    });
    signature = false;
    big.replaceChildren(
      el("p", { className: "pdf-bar" }, button("Close page", () => (big.hidden = true)), words,
        button("Add text", act(async () => { upright(); const b = need(); if (!words.value) throw new Error("Type the text first."); await show(await P.addText(bytes, { page: i + 1, x: b.x, y: b.y, text: words.value, size: 14 })); })),
        button("Highlight", act(async () => show(await P.highlight(bytes, { page: i + 1, ...turned(need()) })))),
        button("Sign here", act(async () => { upright(); const b = need(); if (!signature) throw new Error("Draw your signature in the box below first."); await show(await P.addImage(bytes, await png(pad), { page: i + 1, x: b.x, y: b.y, w: Math.max(0.15, b.w) })); })),
        button("Add picture", act(async () => { upright(); const b = need(); const [file] = await chooseFiles("image/png,image/jpeg"); if (file) await show(await P.addImage(bytes, new Uint8Array(await file.arrayBuffer()), { page: i + 1, x: b.x, y: b.y, w: Math.max(0.1, b.w) })); })),
        button("Redact boxes", act(async () => {
          need(); step("Removing what is under the boxes…");
          const full = el("canvas", {}), { view: v } = await paint(i + 1, full, page.getViewport({ scale: 1 }).width * 2), ctx = full.getContext("2d");
          ctx.fillStyle = "#000";
          for (const b of marks) ctx.fillRect(b.x * v.width, b.y * v.height, b.w * v.width, b.h * v.height);
          await show(await P.replacePages(bytes, { [i]: { bytes: await png(full), width: v.width / 2, height: v.height / 2 } }));
          step("Redacted. That page is now a picture, so the hidden words are gone from the file. Download it to keep the change; your original is untouched.");
        }), "primary")),
      el("div", { className: "pdf-sheet" }, canvas, layer), el("p", { className: "dim" }, "Signature:"), pad);
    big.hidden = false;
    big.scrollIntoView({ block: "start" });
  }

  const needPicked = () => { if (!picked.size) throw new Error("Tick the pages first."); return spec(); };
  const run_ = (fn) => () => Promise.resolve().then(fn).catch(fail);
  const save = (data, label = name) => download(label + ".pdf", new Blob([data], { type: "application/pdf" }));
  async function load(files) {
    const pictures = files.filter((f) => /^image\/(png|jpeg)$/.test(f.type)), pdfs = files.filter((f) => /\.pdf$/i.test(f.name));
    if (!pictures.length && !pdfs.length) throw new Error("Choose PDF files, or PNG and JPEG pictures.");
    const read = async (f) => new Uint8Array(await f.arrayBuffer());
    P ||= await import("./pdftools.js");
    const parts = [...(bytes ? [bytes] : []), ...(await Promise.all(pdfs.map(read)))];
    if (pictures.length) parts.push(await P.imagesToPdf(await Promise.all(pictures.map(read))));
    if (!bytes) name = stripped(files[0].name);
    await show(parts.length === 1 ? parts[0] : await P.merge(parts));
  }
  async function pictures(quality) {
    const out = [];
    for (let i = 1; i <= doc.numPages; i++) {
      step(`Page ${i} of ${doc.numPages}…`);
      const canvas = el("canvas", {}), { view: v } = await paint(i, canvas, (await doc.getPage(i)).getViewport({ scale: 1 }).width * (quality ? 1.4 : 2));
      out.push({ bytes: await png(canvas, quality ? "image/jpeg" : "image/png", quality), width: v.width / (quality ? 1.4 : 2), height: v.height / (quality ? 1.4 : 2) });
    }
    return out;
  }
  async function form() {
    const list = await P.fields(bytes);
    if (!list.length) throw new Error("This PDF has no form fields. To write on it, click a page, drag a box and use Add text.");
    const inputs = list.map((f) => f.kind === "tick" ? el("input", { type: "checkbox", checked: f.value }) : f.kind === "choice" ? el("select", {}, el("option", { value: "" }, ""), f.options.map((o) => el("option", { value: o }, o))) : el("input", { type: "text", value: f.value }));
    big.replaceChildren(el("p", {}, button("Close", () => (big.hidden = true))), ...list.map((f, i) => el("label", { className: "pdf-field" }, f.name, inputs[i])),
      button("Fill in", run_(async () => show(await P.fill(bytes, Object.fromEntries(list.map((f, i) => [f.name, f.kind === "tick" ? inputs[i].checked : inputs[i].value]))))), "primary"));
    big.hidden = false;
  }

  const mark = el("input", { type: "text", value: "CONFIDENTIAL", "aria-label": "Watermark text" });
  const bar = el("div", { className: "pdf-bar", hidden: true },
    button("Download", run_(() => save(bytes)), "primary"),
    button("★ Premium", () => openPremium("pdf", () => ({ bytes, name, pdf: doc, openPdf, png, picked: spec(), show: (b) => show(b), before: () => { const was = bytes; return () => show(was).catch(fail); } }))),
    button("Undo", run_(async () => { if (history.length) await show(history.pop(), false); })),
    button("Add files", run_(async () => load(await chooseFiles(".pdf,image/png,image/jpeg")))),
    button("Turn", run_(async () => show(await P.rotate(bytes, picked.size ? spec() : "", 90)))),
    button("Delete pages", run_(async () => show(await P.remove(bytes, needPicked())))),
    button("Save ticked pages", run_(async () => save(await P.pick(bytes, needPicked()), name + " (pages)"))),
    button("Move to front", run_(async () => show(await P.pick(bytes, [needPicked(), ...Array.from({ length: doc.numPages }, (_, i) => i).filter((i) => !picked.has(i)).map((i) => i + 1)].join(","))))),
    button("Move to end", run_(async () => show(await P.pick(bytes, [...Array.from({ length: doc.numPages }, (_, i) => i).filter((i) => !picked.has(i)).map((i) => i + 1), needPicked()].join(","))))),
    button("Blank page", run_(async () => show(await P.blankPage(bytes, picked.size ? Math.max(...picked) + 1 : doc.numPages)))),
    button("Split into pages", run_(async () => { const parts = await P.split(bytes, 1); download(name + " pages.zip", zip(Object.fromEntries(parts.map((p, i) => [`${name} ${i + 1}.pdf`, p])))); })),
    button("Page numbers", run_(async () => show(await P.pageNumbers(bytes)))),
    mark, button("Watermark", run_(async () => show(await P.watermark(bytes, mark.value || "DRAFT")))),
    button("Fill form", run_(form)),
    button("Clear hidden details", run_(async () => { await show(await P.setInfo(bytes)); step("Title, author and program names are cleared."); })),
    button("Shrink", run_(async () => { const before = bytes.length, made = await P.replacePages(bytes, await pictures(0.6)); if (made.length >= before) return step("It is already about as small as I can make it."); await show(made); step(`${(before / 1e6).toFixed(2)} MB → ${(made.length / 1e6).toFixed(2)} MB. Pages are now pictures, so text can no longer be selected. Undo if you need it.`); })),
    button("Pages as pictures", run_(async () => { const all = await pictures(); download(name + " pictures.zip", zip(Object.fromEntries(all.map((p, i) => [`${name} ${i + 1}.png`, p.bytes])))); step("Saved."); })),
    button("Edit as a document", run_(async () => { const r = await readAny(new File([bytes], name + ".pdf", { type: "application/pdf" })); await create("write", name, r.data); })));

  view.replaceChildren(el("div", { className: "home studio" },
    el("p", {}, button("← All files", () => (location.hash = ""))),
    el("h1", {}, "PDF tools"),
    el("p", {}, button("Open PDF or pictures", run_(async () => { bytes = null; history = []; const files = await chooseFiles(".pdf,image/png,image/jpeg"); if (files.length) await load(files); }), "primary"), el("span", { className: "dim" }, "  Everything happens on this device. Click a page to write on it, sign it or redact it.")),
    bar, status, big, pages));
  view.firstChild.addEventListener("dragover", (e) => e.preventDefault());
  view.firstChild.addEventListener("drop", (e) => { e.preventDefault(); e.stopPropagation(); load([...e.dataTransfer.files]).catch(fail); });
}

/* ---------- convert and download ---------- */
function convertView({ view, fetchLink, say }) {
  const list = el("div", { className: "converts" }), status = el("p", { className: "dim", "aria-live": "polite" });
  const step = (t) => (status.textContent = t);
  async function add(files) {
    for (const file of files) {
      const row = el("div", { className: "convert" }, el("b", {}, file.name), el("span", { className: "dim" }, ` ${file.size > 1e6 ? (file.size / 1e6).toFixed(1) + " MB" : Math.ceil(file.size / 1e3) + " KB"} `), button("Save the original", () => download(file.name, file)));
      list.prepend(row);
      try {
        const r = await readAny(file);
        if (!TARGETS[r.type]) { row.append(el("span", { className: "dim" }, " Mail and calendar files open from All files.")); continue; }
        const doc = { type: r.type, data: r.data, name: stripped(file.name) };
        const to = el("select", { "aria-label": "Convert " + file.name + " to" }, TARGETS[r.type].map(([v, t]) => el("option", { value: v }, t)));
        row.append(to, button("Convert", async () => {
          try { const made = await convert(doc, to.value); download(`${doc.name}.${made.ext}`, made.blob); step(made.note || "Saved."); }
          catch (e) { step(e.message); }
        }, "primary"), r.note ? el("p", { className: "tip" }, r.note) : "");
      } catch (e) { row.append(el("p", { className: "tip" }, e.message)); }
    }
  }
  const url = el("input", { type: "url", "aria-label": "Web address to download", placeholder: "https:// address of a file or page" });
  view.replaceChildren(el("div", { className: "home studio" },
    el("p", {}, button("← All files", () => (location.hash = ""))),
    el("h1", {}, "Convert and download"),
    el("p", {}, button("Choose files", () => chooseFiles("").then(add), "primary"), el("span", { className: "dim" }, "  Or drop them here. Files are converted on this device.")),
    el("form", { onsubmit: async (e) => { e.preventDefault(); step("Fetching…"); try { await add([await fetchLink(url.value)]); step("Downloaded."); url.value = ""; } catch (x) { say?.(""); step(x.message); } } }, url, el("button", {}, "Download")),
    status, list));
  view.firstChild.addEventListener("dragover", (e) => e.preventDefault());
  view.firstChild.addEventListener("drop", (e) => { e.preventDefault(); e.stopPropagation(); add([...e.dataTransfer.files]); });
}

export function mountStudio(which, context) {
  document.body.dataset.app = which;
  document.title = { research: "Research", pdf: "PDF tools", convert: "Convert" }[which] + " · Mosaic Office";
  ({ research: researchView, pdf: pdfView, convert: convertView })[which](context);
}
