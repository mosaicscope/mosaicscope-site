// Any file Mosaic Office can read, written out in another format.
import { toDocx, toXlsx, toPptx, esc } from "./ooxml.js";
import { zip } from "./zip.js";
import { sanitize } from "./sanitize.js";
import { finished } from "./write-extras.js";
import { evaluator } from "./formula.js";

export const TARGETS = {
  write: [["docx", "Word (.docx)"], ["pdf", "PDF"], ["odt", "OpenDocument (.odt)"], ["rtf", "Rich text (.rtf)"], ["epub", "E-book (.epub)"], ["html", "Web page"], ["md", "Markdown"], ["txt", "Plain text"]],
  sheet: [["xlsx", "Excel (.xlsx)"], ["csv", "CSV (first sheet)"], ["json", "JSON"], ["html", "Web page"], ["md", "Markdown"], ["pdf", "PDF"], ["docx", "Word (.docx)"]],
  slides: [["pptx", "PowerPoint (.pptx)"], ["pdf", "PDF (text)"], ["docx", "Word (.docx)"], ["html", "Web page"], ["md", "Markdown"], ["txt", "Plain text"]],
};

function grid(book, sheet, i) {
  const value = evaluator(book);
  const rows = [];
  for (const [a, cell] of Object.entries(sheet.cells)) {
    const m = /^([A-Z]+)(\d+)$/.exec(a);
    if (!m) continue;
    const c = [...m[1]].reduce((n, x) => n * 26 + x.charCodeAt(0) - 64, 0) - 1, r = +m[2] - 1;
    const v = String(cell.v ?? "").startsWith("=") ? value(i, a) : String(cell.v ?? "").replace(/^'(?==)/, "");
    (rows[r] ||= [])[c] = String(v ?? "");
  }
  return Array.from(rows, (r) => Array.from(r || [], (v) => v ?? ""));
}
// everything becomes simple HTML first
export function asHtml(type, data) {
  if (type === "write") { const box = document.createElement("div"); box.innerHTML = sanitize(data.html); return finished(box); }
  if (type === "sheet") return data.sheets.map((s, i) => { const rows = grid(data, s, i), wide = Math.max(0, ...rows.map((r) => r.length)); return `<h2>${esc(s.name)}</h2><table><tbody>${rows.map((r) => `<tr>${Array.from({ length: wide }, (_, c) => `<td>${esc(r[c] || "")}</td>`).join("")}</tr>`).join("")}</tbody></table>`; }).join("");
  return data.slides.map((s, i) => { const texts = s.els.filter((e) => e.text).map((e) => e.text); return `<h2>${esc(texts[0]?.split("\n")[0] || "Slide " + (i + 1))}</h2>` + texts.join("\n").split("\n").slice(1).map((l) => `<p>${esc(l)}</p>`).join("") + (s.notes ? `<p><i>${esc(s.notes)}</i></p>` : ""); }).join("");
}
// headings, paragraphs, list items and table rows, in order
export function blocksOf(root) {
  const out = [];
  const walk = (node) => {
    for (const n of node.childNodes) {
      if (n.nodeType === 3) { if (n.data.trim()) out.push({ text: n.data.trim() }); continue; }
      if (n.nodeType !== 1) continue;
      const tag = n.tagName.toLowerCase();
      if (/^h[1-6]$/.test(tag)) out.push({ heading: +tag[1], text: n.textContent.trim() });
      else if (tag === "tr") out.push({ row: [...n.children].map((c) => c.textContent.trim()), text: [...n.children].map((c) => c.textContent.trim()).join("   |   ") });
      else if (tag === "li") out.push({ item: true, text: n.textContent.trim() });
      else if (tag === "p" || tag === "pre" || tag === "blockquote") out.push({ text: tag === "pre" ? n.textContent : n.innerText?.trim() ?? n.textContent.trim() });
      else walk(n);
    }
  };
  walk(root);
  return out.filter((b) => b.text);
}
export const toText = (blocks) => blocks.map((b) => (b.item ? "• " : "") + b.text).join("\n");
export const toMarkdown = (blocks) => blocks.map((b, i) => {
  if (b.heading) return "#".repeat(b.heading) + " " + b.text + "\n";
  if (b.item) return "- " + b.text;
  if (b.row) return "| " + b.row.map((c) => c.replace(/\|/g, "\\|")).join(" | ") + " |" + (blocks[i - 1]?.row ? "" : "\n|" + " --- |".repeat(b.row.length));
  return b.text + "\n";
}).join("\n");
export const toRtf = (blocks) => {
  const e = (s) => s.replace(/[\\{}]/g, "\\$&").replace(/\n/g, "\\line ").replace(/[^\x00-\x7f]/g, (c) => `\\u${(c.charCodeAt(0) << 16) >> 16}?`);
  return "{\\rtf1\\ansi\\deff0{\\fonttbl{\\f0 Calibri;}}\n" + blocks.map((b) => (b.heading ? `{\\b\\fs${36 - b.heading * 2} ${e(b.text)}}\\par\n` : `\\fs22 ${b.item ? "\\bullet  " : ""}${e(b.text)}\\par\n`)).join("") + "}";
};
const xhtml = (blocks) => blocks.map((b) => (b.heading ? `<h${b.heading}>${esc(b.text)}</h${b.heading}>` : `<p>${b.item ? "• " : ""}${esc(b.text)}</p>`)).join("\n");
export const toEpub = (blocks, title) => zip({
  mimetype: "application/epub+zip",
  "META-INF/container.xml": '<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="book.opf" media-type="application/oebps-package+xml"/></rootfiles></container>',
  "book.opf": `<?xml version="1.0"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:identifier id="id">urn:uuid:${crypto.randomUUID()}</dc:identifier><dc:title>${esc(title)}</dc:title><dc:language>en</dc:language><meta property="dcterms:modified">${new Date().toISOString().slice(0, 19)}Z</meta></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="c" href="text.xhtml" media-type="application/xhtml+xml"/></manifest><spine><itemref idref="c"/></spine></package>`,
  "nav.xhtml": `<?xml version="1.0"?><html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><head><title>Contents</title></head><body><nav epub:type="toc"><ol><li><a href="text.xhtml">${esc(title)}</a></li></ol></nav></body></html>`,
  "text.xhtml": `<?xml version="1.0"?><html xmlns="http://www.w3.org/1999/xhtml"><head><title>${esc(title)}</title></head><body>${xhtml(blocks)}</body></html>`,
});
export const toOdt = (blocks) => zip({
  mimetype: "application/vnd.oasis.opendocument.text",
  "content.xml": `<?xml version="1.0" encoding="UTF-8"?><office:document-content xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" office:version="1.2"><office:body><office:text>${blocks.map((b) => (b.heading ? `<text:h text:outline-level="${b.heading}">${esc(b.text)}</text:h>` : `<text:p>${b.item ? "• " : ""}${esc(b.text)}</text:p>`)).join("")}</office:text></office:body></office:document-content>`,
  "META-INF/manifest.xml": '<?xml version="1.0" encoding="UTF-8"?><manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.2"><manifest:file-entry manifest:full-path="/" manifest:media-type="application/vnd.oasis.opendocument.text"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/></manifest:manifest>',
});

// -> { blob, ext, note }
export async function convert(doc, to) {
  const { type, data, name } = doc;
  const done = (content, ext, mime = "text/plain", note = "") => ({ blob: content instanceof Blob ? content : new Blob([content], { type: mime }), ext, note });
  if (to === "xlsx") return done(await toXlsx(data, evaluator(data)), to);
  if (to === "pptx") return done(await toPptx(data), to);
  if (to === "csv") return done(grid(data, data.sheets[0], 0).map((r) => r.map((v) => (/[",\n]|^[=+\-@]/.test(v) && !/^-?\d/.test(v) ? `"${(/^[=+\-@]/.test(v) ? "'" + v : v).replace(/"/g, '""')}"` : /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v)).join(",")).join("\r\n"), to, "text/csv");
  if (to === "json") return done(JSON.stringify(Object.fromEntries(data.sheets.map((s, i) => { const [head = [], ...rows] = grid(data, s, i); return [s.name, rows.map((r) => Object.fromEntries(head.map((h, c) => [h || "column" + (c + 1), r[c] ?? ""])))]; })), null, 2), to, "application/json");
  const box = document.createElement("div");
  box.innerHTML = asHtml(type, data);
  if (to === "docx") return done(await toDocx(box, type === "write" ? data : {}), to);
  if (to === "html") return done(`<!doctype html><meta charset="utf-8"><title>${esc(name)}</title><style>body{font:16px/1.6 sans-serif;max-width:760px;margin:40px auto;padding:0 16px}table{border-collapse:collapse}td{border:1px solid #999;padding:4px 8px}img{max-width:100%}</style>${box.innerHTML}`, to, "text/html");
  const blocks = blocksOf(box);
  if (to === "txt") return done(toText(blocks), to);
  if (to === "md") return done(toMarkdown(blocks), to, "text/markdown");
  if (to === "rtf") return done(toRtf(blocks), to, "application/rtf");
  if (to === "epub") return done(toEpub(blocks, name), to);
  if (to === "odt") return done(toOdt(blocks), to);
  if (to === "pdf") {
    const { textToPdf } = await import("./pdftools.js");
    const { bytes, lost } = await textToPdf(blocks, { title: name });
    return done(bytes, to, "application/pdf", lost ? `${lost} characters are not in the PDF's built-in font and show as “?”. For those, open the file and use Print → Save as PDF.` : "Text and tables only. To keep the layout and pictures, open the file and use Print → Save as PDF.");
  }
  throw new Error("I cannot make that format.");
}
