// PDF editing, all on this device (pdf-lib). Every function takes and returns bytes.
import { PDFDocument, StandardFonts, rgb, degrees } from "./vendor/pdf-lib.mjs";

const open = async (bytes) => {
  try { return await PDFDocument.load(bytes, { updateMetadata: false }); }
  catch (e) { throw new Error(/encrypt/i.test(e.message) ? "That PDF is password protected. Remove the password in the program that set it, then try again." : "That file could not be read as a PDF."); }
};
// "1-3, 7, 9-" -> zero-based page numbers, in the order written
export function pageList(spec, count) {
  const out = [];
  for (const part of String(spec || "").split(",").map((x) => x.trim()).filter(Boolean)) {
    const m = /^(\d+)?\s*(-)?\s*(\d+)?$/.exec(part);
    if (!m || (!m[1] && !m[3])) throw new Error(`“${part}” is not a page or a range. Use something like 1-3, 7.`);
    const from = m[1] ? +m[1] : 1, to = m[2] ? (m[3] ? +m[3] : count) : from;
    if (from < 1 || to < 1 || from > count || to > count) throw new Error(`This PDF has ${count} page${count === 1 ? "" : "s"}.`);
    for (let p = from; from <= to ? p <= to : p >= to; p += from <= to ? 1 : -1) out.push(p - 1);
  }
  if (!out.length) return Array.from({ length: count }, (_, i) => i);
  return out;
}
export const info = async (bytes) => { const d = await open(bytes); return { pages: d.getPageCount(), title: d.getTitle() || "", author: d.getAuthor() || "", sizes: d.getPages().map((p) => p.getSize()) }; };

async function copy(source, indexes, into = null) {
  const out = into || (await PDFDocument.create());
  for (const page of await out.copyPages(source, indexes)) out.addPage(page);
  return out;
}
export async function merge(list) {
  const out = await PDFDocument.create();
  for (const bytes of list) { const d = await open(bytes); await copy(d, d.getPageIndices(), out); }
  return out.save();
}
// keep these pages, in this order: split, extract and reorder are all this
export async function pick(bytes, spec) { const d = await open(bytes); return (await copy(d, pageList(spec, d.getPageCount()))).save(); }
export async function remove(bytes, spec) {
  const d = await open(bytes);
  if (!String(spec || "").trim()) throw new Error("Say which pages to delete.");
  const gone = new Set(pageList(spec, d.getPageCount()));
  const keep = d.getPageIndices().filter((i) => !gone.has(i));
  if (!keep.length) throw new Error("That would delete every page.");
  return (await copy(d, keep)).save();
}
export async function split(bytes, every = 1) {
  const d = await open(bytes), all = d.getPageIndices(), out = [];
  for (let i = 0; i < all.length; i += Math.max(1, every)) out.push(await (await copy(d, all.slice(i, i + Math.max(1, every)))).save());
  return out;
}
export async function rotate(bytes, spec, turn = 90) {
  const d = await open(bytes), pages = d.getPages();
  for (const i of new Set(pageList(spec, pages.length))) pages[i].setRotation(degrees((pages[i].getRotation().angle + turn + 360) % 360));
  return d.save();
}
export async function blankPage(bytes, after) {
  const d = await open(bytes), at = Math.max(0, Math.min(d.getPageCount(), +after || 0));
  const near = d.getPage(Math.max(0, at - 1)).getSize();
  d.insertPage(at, [near.width, near.height]);
  return d.save();
}

// the built-in PDF fonts only cover Western characters; anything else becomes "?" and is counted
export function safeText(font, text) {
  let lost = 0;
  const known = new Set(font.getCharacterSet());
  return { text: [...String(text)].map((c) => (c === "\n" || known.has(c.codePointAt(0)) ? c : (lost++, "?"))).join(""), lost };
}
// Text, at a place given as fractions of the page from its top left.
export async function addText(bytes, { page = 1, x = 0.1, y = 0.1, text, size = 14, color = [0, 0, 0] }) {
  const d = await open(bytes), p = d.getPage(pageList(String(page), d.getPageCount())[0]), font = await d.embedFont(StandardFonts.Helvetica);
  const box = p.getCropBox();
  p.drawText(safeText(font, text).text, { x: box.x + x * box.width, y: box.y + box.height - y * box.height - size, size, font, color: rgb(...color), lineHeight: size * 1.25 });
  return d.save();
}
export async function highlight(bytes, { page = 1, x, y, w, h, color = [1, 0.9, 0.2], opacity = 0.4 }) {
  const d = await open(bytes), p = d.getPage(pageList(String(page), d.getPageCount())[0]), box = p.getCropBox();
  p.drawRectangle({ x: box.x + x * box.width, y: box.y + box.height - (y + h) * box.height, width: w * box.width, height: h * box.height, color: rgb(...color), opacity });
  return d.save();
}
const image = async (d, bytes) => (bytes[0] === 0x89 ? d.embedPng(bytes) : d.embedJpg(bytes));
// a signature, stamp or picture: w is the fraction of the page width it takes
export async function addImage(bytes, picture, { page = 1, x = 0.6, y = 0.8, w = 0.25 } = {}) {
  const d = await open(bytes), p = d.getPage(pageList(String(page), d.getPageCount())[0]), img = await image(d, picture), box = p.getCropBox();
  const width = w * box.width, height = (img.height / img.width) * width;
  p.drawImage(img, { x: box.x + x * box.width, y: box.y + box.height - y * box.height - height, width, height });
  return d.save();
}
export async function imagesToPdf(pictures) {
  const d = await PDFDocument.create();
  for (const bytes of pictures) {
    const img = await image(d, bytes), k = Math.min(1, 842 / Math.max(img.width, img.height));
    d.addPage([img.width * k, img.height * k]).drawImage(img, { x: 0, y: 0, width: img.width * k, height: img.height * k });
  }
  return d.save();
}
export async function watermark(bytes, text, { opacity = 0.18 } = {}) {
  const d = await open(bytes), font = await d.embedFont(StandardFonts.HelveticaBold), clean = safeText(font, text).text;
  for (const p of d.getPages()) {
    const { width, height } = p.getSize(), angle = Math.atan2(height, width), size = Math.min(120, (Math.hypot(width, height) * 0.7) / Math.max(1, font.widthOfTextAtSize(clean, 1)));
    const long = font.widthOfTextAtSize(clean, size);
    p.drawText(clean, { x: width / 2 - (long / 2) * Math.cos(angle), y: height / 2 - (long / 2) * Math.sin(angle), size, font, color: rgb(0.5, 0.5, 0.5), opacity, rotate: degrees((angle * 180) / Math.PI) });
  }
  return d.save();
}
export async function pageNumbers(bytes, { from = 1, format = "{n} / {total}" } = {}) {
  const d = await open(bytes), font = await d.embedFont(StandardFonts.Helvetica), pages = d.getPages();
  pages.forEach((p, i) => {
    const text = safeText(font, format.replace("{n}", from + i).replace("{total}", from + pages.length - 1)).text;
    p.drawText(text, { x: (p.getWidth() - font.widthOfTextAtSize(text, 10)) / 2, y: 22, size: 10, font });
  });
  return d.save();
}
export async function fields(bytes) {
  const d = await open(bytes);
  return d.getForm().getFields().map((f) => ({ name: f.getName(), kind: typeof f.setText === "function" ? "text" : typeof f.check === "function" ? "tick" : typeof f.select === "function" ? "choice" : "other",
    options: typeof f.getOptions === "function" ? f.getOptions() : [], value: typeof f.getText === "function" ? f.getText() || "" : typeof f.isChecked === "function" ? f.isChecked() : "" }));
}
export async function fill(bytes, values, { flatten = false } = {}) {
  const d = await open(bytes), form = d.getForm(), font = await d.embedFont(StandardFonts.Helvetica);
  for (const f of form.getFields()) {
    const name = f.getName();
    if (!Object.hasOwn(values, name)) continue;
    const v = values[name];
    if (typeof f.setText === "function") f.setText(safeText(font, v).text);
    else if (typeof f.check === "function") v && v !== "false" ? f.check() : f.uncheck();
    else if (typeof f.select === "function" && v) f.select(String(v));
  }
  form.updateFieldAppearances(font);
  if (flatten) form.flatten();
  return d.save();
}
// title, author and the rest, cleared or set
export async function setInfo(bytes, { title = "", author = "" } = {}) {
  const d = await PDFDocument.create(), source = await open(bytes);
  await copy(source, source.getPageIndices(), d); // a fresh file carries none of the old notes about itself
  d.setTitle(title); d.setAuthor(author); d.setProducer(""); d.setCreator("");
  return d.save();
}
// Replace whole pages with pictures of themselves. Used by redaction: what was under a black box is
// painted over in the picture, so the words are no longer anywhere in the file.
export async function replacePages(bytes, pictures) {
  const source = await open(bytes), out = await PDFDocument.create();
  for (let i = 0; i < source.getPageCount(); i++) {
    if (!pictures[i]) { await copy(source, [i], out); continue; }
    const img = await image(out, pictures[i].bytes);
    out.addPage([pictures[i].width, pictures[i].height]).drawImage(img, { x: 0, y: 0, width: pictures[i].width, height: pictures[i].height });
  }
  return out.save();
}

// plain text to a real PDF file, wrapped and paged
export async function textToPdf(blocks, { title = "" } = {}) {
  const d = await PDFDocument.create(), body = await d.embedFont(StandardFonts.Helvetica), bold = await d.embedFont(StandardFonts.HelveticaBold);
  if (title) d.setTitle(title);
  const W = 595, H = 842, M = 56;
  let page = d.addPage([W, H]), y = H - M, lost = 0;
  for (const block of blocks) {
    const font = block.heading ? bold : body, size = block.heading ? Math.max(12, 22 - block.heading * 3) : 11;
    const clean = safeText(font, block.text.replace(/\t/g, "    "));
    lost += clean.lost;
    for (const para of clean.text.split("\n")) {
      let line = "";
      const flush = () => {
        if (y - size < M) { page = d.addPage([W, H]); y = H - M; }
        if (line) page.drawText(line, { x: M, y: y - size, size, font });
        y -= size * 1.45; line = "";
      };
      for (let word of para.split(" ")) {
        while (font.widthOfTextAtSize(word, size) > W - 2 * M) { // a word wider than the page is cut
          let n = word.length - 1;
          while (n > 1 && font.widthOfTextAtSize(word.slice(0, n), size) > W - 2 * M) n--;
          if (line) flush();
          line = word.slice(0, n); flush(); word = word.slice(n);
        }
        if (line && font.widthOfTextAtSize(line + " " + word, size) > W - 2 * M) flush();
        line = line ? line + " " + word : word;
      }
      flush();
    }
    y -= 6;
  }
  return { bytes: await d.save(), lost };
}
