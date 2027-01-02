// What the premium PDF tools do to a file. Bytes in, bytes out, on this device. No page needed.
import { PDFDocument, StandardFonts, BlendMode, PDFName, PDFDict, PDFArray, PDFRef, PDFStream, PDFString, PDFHexString, PDFBool, rgb, degrees, pushGraphicsState, popGraphicsState, rectangle, clip, endPath } from "./vendor/pdf-lib.mjs";
import { pageList, safeText } from "./pdftools.js";

export const MM = 72 / 25.4, SIZES = { a4: [595.28, 841.89], letter: [612, 792], a3: [841.89, 1190.55], a5: [419.53, 595.28], legal: [612, 1008] };
const N = (s) => PDFName.of(s);
const open = async (bytes) => { try { return await PDFDocument.load(bytes, { updateMetadata: false }); } catch (e) { throw new Error(/encrypt/i.test(e.message) ? "That PDF is password protected. Remove the password in the program that set it, then try again." : "That file could not be read as a PDF."); } };
const turn = (p) => ((p.getRotation().angle % 360) + 360) % 360;
// the page as the reader sees it, turned pages included
const seen = (p) => { const b = p.getCropBox(), r = turn(p); return { b, r, w: r % 180 ? b.height : b.width, h: r % 180 ? b.width : b.height }; };
const place = ({ b, r }, x, y) => (r === 90 ? { x: b.x + b.width - y, y: b.y + x } : r === 180 ? { x: b.x + b.width - x, y: b.y + b.height - y } : r === 270 ? { x: b.x + y, y: b.y + b.height - x } : { x: b.x + x, y: b.y + y });
const color = (c) => rgb(...[1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16) / 255));
const flat = (d) => { if (d.catalog.lookup(N("AcroForm")) && d.getForm().getFields().length) d.getForm().flatten(); return d; };
// draws one page of another file, upright, inside a space on the sheet
function put(sheet, q, p, x, y, w, h) {
  const s = seen(p), k = Math.min(w / s.w, h / s.h), W = s.w * k, H = s.h * k, X = x + (w - W) / 2, Y = y + (h - H) / 2;
  sheet.drawPage(q, { width: s.b.width * k, height: s.b.height * k, ...(s.r === 90 ? { x: X, y: Y + H, rotate: degrees(-90) } : s.r === 180 ? { x: X + W, y: Y + H, rotate: degrees(180) } : s.r === 270 ? { x: X + W, y: Y, rotate: degrees(90) } : { x: X, y: Y }) });
  return { x: X, y: Y, w: W, h: H };
}
const has = (p) => !!p.node.Contents();
// all at once, so fonts and pictures the pages share are only stored once
async function embed(out, pages) { const full = pages.filter(has), made = full.length ? await out.embedPages(full, full.map((p) => { const { b } = seen(p); return { left: b.x, bottom: b.y, right: b.x + b.width, top: b.y + b.height }; })) : []; return new Map(full.map((p, i) => [p, made[i]])); }

// marks: [{ text, at: "tl|tc|tr|bl|bc|br" }], where text may hold {page} {pages} {date} {file} {bates}
export async function stamp(bytes, marks, { spec = "", size = 9, colour = "#333333", margin = 12, from = 1, bates = null, file = "", date = "", bold = false } = {}) {
  const d = await open(bytes), font = await d.embedFont(bold ? StandardFonts.HelveticaBold : StandardFonts.Helvetica), pages = d.getPages(), which = [...new Set(pageList(spec, pages.length))].sort((a, b) => a - b);
  let lost = 0;
  which.forEach((i, k) => {
    const s = seen(pages[i]), m = margin * MM;
    for (const { text, at } of marks) {
      if (!text) continue;
      const clean = safeText(font, text.replace(/\{page\}/g, from + k).replace(/\{pages\}/g, from + which.length - 1).replace(/\{date\}/g, date).replace(/\{file\}/g, file).replace(/\{bates\}/g, bates ? bates.before + String(bates.start + k).padStart(bates.digits, "0") + bates.after : ""));
      lost += clean.lost;
      const w = font.widthOfTextAtSize(clean.text, size), vx = at[1] === "l" ? m : at[1] === "r" ? s.w - m - w : (s.w - w) / 2, vy = at[0] === "t" ? s.h - m - size * 0.75 : m;
      pages[i].drawText(clean.text, { ...place(s, vx, vy), size, font, color: color(colour), rotate: degrees(s.r) });
    }
  });
  return { bytes: await d.save(), pages: which.length, lost, last: bates ? bates.before + String(bates.start + which.length - 1).padStart(bates.digits, "0") + bates.after : "" };
}
export async function letterhead(bytes, paper, { first = true, over = false } = {}) {
  const d = await open(bytes), l = flat(await open(paper)), papers = l.getPages(), pages = d.getPages();
  for (const [i, p] of pages.entries()) {
    if (first && papers.length === 1 && i) break;
    const src = papers[Math.min(i, papers.length - 1)];
    if (!has(src)) continue;
    const s = seen(p), q = seen(src), e = await d.embedPage(src, { left: q.b.x, bottom: q.b.y, right: q.b.x + q.b.width, top: q.b.y + q.b.height }), k = Math.min(s.w / q.w, s.h / q.h), W = q.w * k, H = q.h * k;
    // turned letterheads are rare; the page itself may still be turned
    const at = place(s, (s.w - W) / 2, s.h - H), before = p.node.Contents();
    p.drawPage(e, { ...at, width: q.b.width * k, height: q.b.height * k, rotate: degrees(s.r), ...(over ? { blendMode: BlendMode.Multiply } : {}) });
    if (!over && before) { const c = p.node.Contents(), last = c.get(c.size() - 1); c.remove(c.size() - 1); c.insert(0, last); }
  }
  return d.save();
}
// margins in millimetres as the reader sees the page
export async function crop(bytes, { top = 0, right = 0, bottom = 0, left = 0 }, spec = "") {
  const d = await open(bytes), pages = d.getPages();
  for (const i of new Set(pageList(spec, pages.length))) {
    const p = pages[i], { b, r } = seen(p), v = [top, right, bottom, left].map((n) => n * MM), [t, R, o, l] = [0, 1, 2, 3].map((k) => v[(k + r / 90) % 4]), w = b.width - l - R, h = b.height - t - o;
    if (w < 20 || h < 20) throw new Error(`That would leave nothing of page ${i + 1}. Use smaller numbers.`);
    p.setCropBox(b.x + l, b.y + o, w, h);
  }
  return d.save();
}
export async function nUp(bytes, n = 2, { paper = "a4", gap = 5, lines = true } = {}) {
  const src = flat(await open(bytes)), out = await PDFDocument.create(), pages = src.getPages(), tall = (() => { const s = seen(pages[0]); return s.h >= s.w; })(), g = gap * MM, [pw, ph] = SIZES[paper];
  const [c, r, wide] = { 2: tall ? [2, 1, true] : [1, 2, false], 4: [2, 2, !tall], 6: tall ? [3, 2, true] : [2, 3, false], 9: [3, 3, !tall], 16: [4, 4, !tall] }[n], W = wide ? ph : pw, H = wide ? pw : ph, w = (W - g * (c + 1)) / c, h = (H - g * (r + 1)) / r;
  const art = await embed(out, pages);
  for (let i = 0; i < pages.length; i += n) { const sheet = out.addPage([W, H]); for (let k = 0; k < n && i + k < pages.length; k++) { if (!has(pages[i + k])) continue; const a = put(sheet, art.get(pages[i + k]), pages[i + k], g + (k % c) * (w + g), H - (Math.floor(k / c) + 1) * (h + g), w, h); if (lines) sheet.drawRectangle({ x: a.x, y: a.y, width: a.w, height: a.h, borderWidth: 0.5, borderColor: rgb(0.7, 0.7, 0.7) }); } }
  return out.save();
}
// which page goes where when the pile is printed on both sides and folded; -1 is blank
export function foldOrder(count) { const n = Math.ceil(count / 4) * 4, at = (i) => (i < count ? i : -1), out = []; for (let i = 0; i < n / 4; i++) out.push([at(n - 1 - 2 * i), at(2 * i)], [at(2 * i + 1), at(n - 2 - 2 * i)]); return out; }
export async function booklet(bytes, { paper = "a4", gutter = 6 } = {}) {
  const src = flat(await open(bytes)), out = await PDFDocument.create(), pages = src.getPages(), [H, W] = SIZES[paper], g = gutter * MM, art = await embed(out, pages);
  for (const side of foldOrder(pages.length)) { const sheet = out.addPage([W, H]); for (const [k, i] of side.entries()) if (i >= 0 && has(pages[i])) put(sheet, art.get(pages[i]), pages[i], k ? W / 2 + g : g / 2, g / 2, W / 2 - g * 1.5, H - g); }
  return out.save();
}
export async function interleave(front, back = null, flip = true) {
  const a = await open(front), b = back ? await open(back) : a, all = a.getPageIndices(), half = Math.ceil(all.length / 2), F = back ? all : all.slice(0, half), B = back ? b.getPageIndices() : all.slice(half), out = await PDFDocument.create();
  if (flip) B.reverse();
  const f = await out.copyPages(a, F), k = await out.copyPages(b, B);
  for (let i = 0; i < Math.max(f.length, k.length); i++) { if (f[i]) out.addPage(f[i]); if (k[i]) out.addPage(k[i]); }
  return { bytes: await out.save(), front: F.length, back: B.length };
}
export async function sameSize(bytes, paper = "a4") {
  const d = await open(bytes);
  let changed = 0;
  for (const p of d.getPages()) {
    const s = seen(p), to = s.w > s.h ? [...SIZES[paper]].reverse() : SIZES[paper], [W, H] = s.r % 180 ? [to[1], to[0]] : to, k = Math.min(W / s.b.width, H / s.b.height);
    if (Math.abs(W - s.b.width) < 1 && Math.abs(H - s.b.height) < 1) continue;
    changed++;
    // what was cropped away stays hidden
    if (has(p)) p.node.wrapContentStreams(d.context.register(d.context.contentStream([pushGraphicsState(), rectangle(s.b.x, s.b.y, s.b.width, s.b.height), clip(), endPath()])), d.context.register(d.context.contentStream([popGraphicsState()])));
    p.scaleContent(k, k); p.scaleAnnotations(k, k);
    const box = [s.b.x * k - (W - s.b.width * k) / 2, s.b.y * k - (H - s.b.height * k) / 2, W, H];
    for (const f of ["setMediaBox", "setCropBox", "setBleedBox", "setTrimBox", "setArtBox"]) p[f](...box);
  }
  return { bytes: await d.save(), changed };
}
export async function highlights(bytes, boxes, colour = "#ffe14d") { // boxes: [{ page (from 0), pts: [[x, y] ×4] }] in the page's own units
  const d = await open(bytes), pages = d.getPages();
  for (const { page, pts } of boxes) { const x = pts.map((p) => p[0]), y = pts.map((p) => p[1]), X = Math.min(...x), Y = Math.min(...y); pages[page].drawRectangle({ x: X, y: Y, width: Math.max(...x) - X, height: Math.max(...y) - Y, color: color(colour), blendMode: BlendMode.Multiply }); }
  return d.save();
}

/* what is hidden in the file */
const COMMENT = new Set(["Text", "FreeText", "Line", "Square", "Circle", "Polygon", "PolyLine", "Highlight", "Underline", "Squiggly", "StrikeOut", "Stamp", "Caret", "Ink", "Popup", "Redact"]);
const sub = (a) => a?.lookup?.(N("Subtype"))?.decodeText?.() || "";
const annots = (p) => { const a = p.node.lookup(N("Annots")); return a instanceof PDFArray ? a : null; };
// drops everything nothing points to any more, so what was removed is not left behind in the file
function sweep(d) {
  const c = d.context, keep = new Set(), todo = [c.trailerInfo.Root, c.trailerInfo.Info, c.trailerInfo.ID].filter(Boolean);
  while (todo.length) { const o = todo.pop(); if (o instanceof PDFRef) { if (!keep.has(o.toString())) { keep.add(o.toString()); const v = c.lookup(o); if (v) todo.push(v); } } else if (o instanceof PDFArray) todo.push(...o.asArray()); else if (o instanceof PDFDict) todo.push(...o.values()); else if (o instanceof PDFStream) todo.push(...o.dict.values()); }
  for (const [ref] of c.enumerateIndirectObjects()) if (!keep.has(ref.toString())) c.delete(ref);
}
async function hidden(bytes, off = []) {
  const d = await open(bytes), cat = d.catalog, n = { scripts: 0, files: 0, comments: 0, links: 0, info: 0, bookmarks: 0 }, del = (dict, key, kind) => { if (!dict?.get?.(N(key))) return; n[kind]++; if (off.includes(kind)) dict.delete(N(key)); };
  const act = (o) => o?.lookup?.(N("A")), script = (a) => /^(JavaScript|Launch|SubmitForm|ImportData)$/.test(a?.lookup?.(N("S"))?.decodeText?.() || "");
  const names = cat.lookup(N("Names"));
  del(names, "JavaScript", "scripts"); del(cat, "AA", "scripts"); del(names, "EmbeddedFiles", "files"); del(cat, "AF", "files");
  const first = cat.lookup(N("OpenAction")); if (first instanceof PDFDict && script(first)) del(cat, "OpenAction", "scripts");
  del(cat, "Metadata", "info"); del(cat, "PieceInfo", "info"); del(cat, "Outlines", "bookmarks");
  const inf = d.context.lookup(d.context.trailerInfo.Info); if (inf instanceof PDFDict && inf.keys().length) { n.info += inf.keys().length; if (off.includes("info")) delete d.context.trailerInfo.Info; }
  const form = cat.lookup(N("AcroForm")); del(form, "XFA", "scripts");
  for (const p of d.getPages()) {
    del(p.node, "AA", "scripts"); del(p.node, "PieceInfo", "info"); del(p.node, "Metadata", "info");
    const list = annots(p); if (!list) continue;
    for (let i = list.size() - 1; i >= 0; i--) { const a = list.lookup(i), t = sub(a), kind = t === "Link" ? "links" : t === "FileAttachment" ? "files" : COMMENT.has(t) ? "comments" : ""; if (kind) { n[kind]++; if (off.includes(kind)) { list.remove(i); continue; } } if (a instanceof PDFDict) { del(a, "AA", "scripts"); if (script(act(a))) del(a, "A", "scripts"); } }
  }
  return { d, n };
}
export const findHidden = async (bytes) => (await hidden(bytes)).n;
export async function sanitise(bytes, off) { const { d } = await hidden(bytes, off); sweep(d); return d.save(); }

/* can it be read aloud? */
const str = (o) => (o instanceof PDFString || o instanceof PDFHexString ? o.decodeText() : "");
export async function access(bytes, fix = null) {
  const d = await open(bytes), c = d.catalog, tree = c.lookup(N("StructTreeRoot")), out = { title: (d.getTitle() || "").trim(), lang: str(c.lookup(N("Lang"))), shows: c.lookup(N("ViewerPreferences"))?.lookup?.(N("DisplayDocTitle")) === PDFBool.True, tagged: !!tree && c.lookup(N("MarkInfo"))?.lookup?.(N("Marked")) === PDFBool.True, bookmarks: !!c.lookup(N("Outlines"))?.lookup?.(N("First")), figures: 0, noAlt: 0, headings: 0, fields: 0, noName: 0, tabs: 0, pages: d.getPageCount() };
  const seenRefs = new Set(), todo = tree ? [tree.get(N("K"))] : [];
  while (todo.length) { let o = todo.pop(); if (o instanceof PDFRef) { if (seenRefs.has(o.toString())) continue; seenRefs.add(o.toString()); o = d.context.lookup(o); } if (o instanceof PDFArray) todo.push(...o.asArray()); else if (o instanceof PDFDict) { const s = o.lookup(N("S"))?.decodeText?.(); if (s === "Figure") { out.figures++; if (!str(o.lookup(N("Alt")))) out.noAlt++; } if (/^H\d?$/.test(s || "")) out.headings++; if (o.get(N("K"))) todo.push(o.get(N("K"))); } }
  if (c.lookup(N("AcroForm"))) for (const f of d.getForm().getFields()) { out.fields++; if (!str(f.acroField.dict.lookup(N("TU")))) { out.noName++; if (fix) f.acroField.dict.set(N("TU"), PDFHexString.fromText(f.getName().split(".").pop().replace(/[_-]+/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2"))); } }
  for (const p of d.getPages()) if (annots(p)?.size() && p.node.lookup(N("Tabs")) !== N("S")) { out.tabs++; if (fix && out.tagged) p.node.set(N("Tabs"), N("S")); }
  if (fix) { if (fix.title) d.setTitle(fix.title, { showInWindowTitleBar: true }); if (fix.lang) d.setLanguage(fix.lang); out.bytes = await d.save(); }
  return out;
}
