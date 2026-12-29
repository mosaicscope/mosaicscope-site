// "Open anything": turns any file into a document, spreadsheet, presentation or calendar events.
import { unzip } from "./zip.js";
import { esc, fromDocx, fromXlsx, fromPptx } from "./ooxml.js";
import { addr, literal } from "./formula.js";
import { dataURL } from "./ui.js";

export function parseCsv(text, sep = ",") {
  const rows = [[]];
  let cur = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else quoted = false; } else cur += ch; }
    else if (ch === '"' && !cur) quoted = true;
    else if (ch === sep) { rows.at(-1).push(cur); cur = ""; }
    else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; rows.at(-1).push(cur); cur = ""; rows.push([]); }
    else cur += ch;
  }
  if (cur || rows.at(-1).length) rows.at(-1).push(cur); else rows.pop();
  return rows;
}
export function sheetFromRows(rows) {
  const cells = {};
  rows.slice(0, 2000).forEach((row, r) => row.slice(0, 52).forEach((v, c) => { v = String(v ?? ""); if (v !== "") cells[addr(c, r)] = { v: v.startsWith("=") ? "'" + v : v }; }));
  return { sheets: [{ name: "Sheet1", cells }], active: 0 };
}
export const paragraphs = (t) => t.replace(/\r/g, "").split("\n").map((l) => `<p>${esc(l) || "<br>"}</p>`).join("");

export function markdown(md) {
  const inline = (s) => esc(s).replace(/`([^`]+)`/g, "<code>$1</code>").replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/(^|\W)[*_]([^*_]+)[*_](?=\W|$)/g, "$1<i>$2</i>").replace(/~~([^~]+)~~/g, "<s>$1</s>")
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>');
  let out = "", list = "", code = null;
  const close = () => { if (list) out += `</${list}>`; list = ""; };
  const lines = md.replace(/\r/g, "").split("\n");
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (l.startsWith("```")) { if (code === null) { close(); code = []; } else { out += `<pre>${esc(code.join("\n"))}</pre>`; code = null; } continue; }
    if (code) { code.push(l); continue; }
    let m;
    if ((m = /^(#{1,6})\s+(.*)/.exec(l))) { close(); out += `<h${m[1].length}>${inline(m[2])}</h${m[1].length}>`; }
    else if ((m = /^\s*([-*+]|\d+\.)\s+(.*)/.exec(l))) { const t = /\d/.test(m[1]) ? "ol" : "ul"; if (list !== t) { close(); out += `<${t}>`; list = t; } out += `<li>${inline(m[2])}</li>`; }
    else if (/^\s*\|.*\|\s*$/.test(l)) {
      close(); out += "<table><tbody>";
      for (; /^\s*\|.*\|\s*$/.test(lines[i] || ""); i++) if (!/^[\s|:-]+$/.test(lines[i])) out += "<tr>" + lines[i].trim().slice(1, -1).split("|").map((c) => `<td>${inline(c.trim())}</td>`).join("") + "</tr>";
      i--; out += "</tbody></table>";
    }
    else if (/^>/.test(l)) { close(); out += `<blockquote>${inline(l.replace(/^>\s?/, ""))}</blockquote>`; }
    else if (/^(---|\*\*\*)\s*$/.test(l)) { close(); out += "<hr>"; }
    else if (l.trim()) { close(); out += `<p>${inline(l)}</p>`; }
    else close();
  }
  close();
  return out + (code ? `<pre>${esc(code.join("\n"))}</pre>` : "");
}

export function rtfText(rtf) {
  let out = "", skip = 0, depth = 0;
  const re = /\\'([0-9a-f]{2})|\\u(-?\d+)\??|\\([a-z]+)(-?\d+)? ?|\\([^a-z])|([{}])|([^\\{}\r\n]+)/gi;
  for (let m; (m = re.exec(rtf)); ) {
    const [, hex, uni, word, , sym, brace, text] = m;
    if (brace === "{") depth++;
    else if (brace === "}") { if (skip && depth === skip) skip = 0; depth--; }
    else if (word && /^(fonttbl|colortbl|stylesheet|info|pict|object|header|footer|generator)$/.test(word)) skip ||= depth;
    else if (sym === "*") skip ||= depth;
    else if (skip) continue;
    else if (hex) out += String.fromCharCode(parseInt(hex, 16));
    else if (uni) out += String.fromCharCode((+uni + 65536) % 65536);
    else if (word === "par" || word === "line") out += "\n";
    else if (word === "tab") out += "\t";
    else if (sym && "\\{}".includes(sym)) out += sym;
    else if (text) out += text;
  }
  return out.trim();
}

// Last resort for unknown or old binary files: pull out the runs of readable text.
export function salvage(bytes) {
  const runs = (s) => (s.match(/[\p{L}\p{N}\p{P}\p{Zs}\t\r\n]{6,}/gu) || []).filter((r) => /[a-z]{3}.*\s|\s.*[a-z]{3}/i.test(r));
  const wide = runs(new TextDecoder("utf-16le").decode(bytes.subarray(0, bytes.length & ~1))), narrow = runs(new TextDecoder("latin1").decode(bytes));
  return (wide.join("").length > narrow.join("").length ? wide : narrow).join("\n").replace(/\r/g, "\n").slice(0, 400000);
}

export function parseIcs(text) {
  const events = [];
  let e = null;
  for (const line of text.replace(/\r?\n[ \t]/g, "").split(/\r?\n/)) {
    if (line === "BEGIN:VEVENT") e = {};
    else if (line === "END:VEVENT") { if (e?.date) events.push({ title: "Event", ...e }); e = null; }
    else if (e) {
      const i = line.indexOf(":"), key = line.slice(0, i).split(";")[0], value = line.slice(i + 1).replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1");
      const t = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d))?/.exec(value);
      if (key === "DTSTART" && t) { e.date = `${t[1]}-${t[2]}-${t[3]}`; e.time = t[4] ? `${t[4]}:${t[5]}` : ""; }
      if (key === "SUMMARY") e.title = value;
      if (key === "DESCRIPTION") e.notes = value;
    }
  }
  return events;
}
function mail(text) {
  const [head, ...body] = text.replace(/\r/g, "").split("\n\n");
  const header = (n) => new RegExp(`^${n}: (.*)$`, "mi").exec(head)?.[1] || "";
  let content = body.join("\n\n");
  const plain = /Content-Type: text\/plain[\s\S]*?\n\n([\s\S]*?)(?=\n--)/i.exec(content);
  if (plain) content = plain[1];
  content = content.replace(/=\n/g, "").replace(/=([0-9A-F]{2})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
  return `<h2>${esc(header("Subject"))}</h2><p><b>From:</b> ${esc(header("From"))}<br><b>To:</b> ${esc(header("To"))}<br><b>Date:</b> ${esc(header("Date"))}</p>` + paragraphs(content);
}

const xmlDoc = (bytes) => new DOMParser().parseFromString(new TextDecoder().decode(bytes), "application/xml");
const all = (n, name) => [...n.getElementsByTagNameNS("*", name)];
async function openDocument(files, ext) {
  const doc = xmlDoc(files["content.xml"]);
  if (ext === "ods") {
    const sheets = all(doc, "table").map((t, i) => {
      const rows = [];
      for (const row of all(t, "table-row")) {
        const line = [];
        for (const c of [...row.children]) for (let k = 0; k < Math.min(+c.getAttribute("table:number-columns-repeated") || 1, 52); k++) line.push(c.getAttribute("office:value") ?? c.textContent);
        rows.push(line);
        if (rows.length > 2000) break;
      }
      return { ...sheetFromRows(rows).sheets[0], name: (t.getAttribute("table:name") || "Sheet" + (i + 1)).slice(0, 31) };
    });
    return { type: "sheet", data: { sheets: sheets.length ? sheets : sheetFromRows([]).sheets, active: 0 } };
  }
  if (ext === "odp") {
    const slides = all(doc, "page").map((p) => ({ bg: "#ffffff", notes: "", els: all(p, "frame").map((f, i) => ({ type: "text", text: all(f, "p").map((x) => x.textContent).join("\n"), x: 60, y: 40 + i * 120, w: 840, h: 110, size: i ? 24 : 40, color: "#111111", align: "left" })).filter((e) => e.text.trim()) }));
    return { type: "slides", data: { slides: slides.length ? slides : [{ bg: "#ffffff", notes: "", els: [] }] } };
  }
  const walk = (n) => [...n.children].map((c) => {
    if (c.localName === "h") { const l = Math.min(6, +c.getAttribute("text:outline-level") || 1); return `<h${l}>${esc(c.textContent)}</h${l}>`; }
    if (c.localName === "p") return `<p>${esc(c.textContent) || "<br>"}</p>`;
    if (c.localName === "list") return `<ul>${[...c.children].map((i) => `<li>${walk(i)}</li>`).join("")}</ul>`;
    if (c.localName === "table") return `<table><tbody>${all(c, "table-row").map((r) => `<tr>${all(r, "table-cell").map((d) => `<td>${walk(d)}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
    return walk(c);
  }).join("");
  return { type: "write", data: { html: walk(all(doc, "text")[0]) } };
}

async function pdfText(file) {
  const pdfjs = await import("./vendor/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("./vendor/pdf.worker.min.mjs", import.meta.url).href;
  const pdf = await pdfjs.getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
  let html = "";
  for (let p = 1; p <= Math.min(pdf.numPages, 200); p++) {
    const items = (await (await pdf.getPage(p)).getTextContent()).items;
    let line = "", y = null, para = [];
    const lines = [];
    for (const it of items) {
      if (y !== null && Math.abs(it.transform[5] - y) > 2) { lines.push([line, y]); line = ""; }
      line += it.str; y = it.transform[5];
    }
    if (line) lines.push([line, y]);
    lines.forEach(([text, at], i) => {
      para.push(text);
      const gap = i + 1 < lines.length ? at - lines[i + 1][1] : 99;
      if (gap > 18 || /[.!?:]$/.test(text.trim())) { html += `<p>${esc(para.join(" ").trim())}</p>`; para = []; }
    });
    if (p < pdf.numPages) html += '<hr class="break">';
  }
  return html;
}

export async function readAny(file) {
  if (file.size > 40e6) throw new Error("That file is too large to open (40 MB limit).");
  const ext = (file.name.includes(".") ? file.name.split(".").pop() : "").toLowerCase();
  const name = file.name.replace(/\.[^.]+$/, "") || file.name;
  const write = (html, note) => ({ type: "write", name, data: { html }, note });
  if (ext === "docx" || ext === "dotx") return write(await fromDocx(file));
  if (ext === "xlsx" || ext === "xlsm") return { type: "sheet", name, data: await fromXlsx(file), note: ext === "xlsm" ? "Macros in this workbook were not loaded." : "" };
  if (ext === "pptx" || ext === "potx" || ext === "ppsx") return { type: "slides", name, data: await fromPptx(file) };
  if (["odt", "ods", "odp"].includes(ext)) return { ...(await openDocument(await unzip(file), ext)), name };
  if (ext === "pdf" || file.type === "application/pdf") {
    const html = await pdfText(file);
    return write(html, html.replace(/<[^>]+>/g, "").trim() ? "" : "This PDF holds pictures of text. Connect the AI and use “Read text from a picture”.");
  }
  if (file.type.startsWith("image/")) return write(`<p><img src="${await dataURL(file)}" alt="${esc(name)}"></p><p><br></p>`);
  if (ext === "epub") {
    const files = await unzip(file);
    return write(Object.keys(files).filter((f) => /\.x?html?$/i.test(f)).sort().map((f) => new TextDecoder().decode(files[f])).join('<hr class="break">'));
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) {
    const files = await unzip(file);
    return write(Object.keys(files).filter((f) => !f.endsWith("/")).map((f) => `<h3>${esc(f)}</h3>` + (/\.(txt|md|csv|json|xml|html?|js|css)$/i.test(f) ? `<pre>${esc(new TextDecoder().decode(files[f]).slice(0, 20000))}</pre>` : "")).join(""), "This is a zip: its contents are listed.");
  }
  const binary = bytes.subarray(0, 4000).some((b) => b === 0);
  if (binary) return write(paragraphs(salvage(bytes)), "An old or unknown format: only the readable text was recovered. Check it against the original.");
  const text = new TextDecoder().decode(bytes).replace(/^﻿/, "");
  if (ext === "csv" || ext === "tsv") return { type: "sheet", name, data: sheetFromRows(parseCsv(text, ext === "tsv" ? "\t" : text.split("\n")[0].includes(";") && !text.split("\n")[0].includes(",") ? ";" : ",")) };
  if (ext === "json") {
    let v;
    try { v = JSON.parse(text); } catch { return write(`<pre>${esc(text)}</pre>`); }
    if (Array.isArray(v) && v.length && v.every((d) => d?.type && d?.data)) return { backup: v };
    if (Array.isArray(v) && v.length && typeof v[0] === "object" && !Array.isArray(v[0])) {
      const keys = [...new Set(v.flatMap((o) => Object.keys(o || {})))];
      return { type: "sheet", name, data: sheetFromRows([keys, ...v.map((o) => keys.map((k) => (typeof o?.[k] === "object" ? JSON.stringify(o[k]) : o?.[k])))]) };
    }
    return write(`<pre>${esc(JSON.stringify(v, null, 2))}</pre>`);
  }
  if (ext === "md" || ext === "markdown") return write(markdown(text));
  if (ext === "html" || ext === "htm") return write(text);
  if (ext === "rtf" || text.startsWith("{\\rtf")) return write(paragraphs(rtfText(text)));
  if (ext === "ics") return { events: parseIcs(text) };
  if (ext === "eml") return write(mail(text));
  if (ext === "srt" || ext === "vtt") return write(paragraphs(text.split("\n").filter((l) => !/^(\d+|WEBVTT|.*-->.*)\s*$/.test(l.trim())).join("\n")));
  if (ext === "vcf") return { type: "sheet", name, data: sheetFromRows([["Name", "Email", "Phone", "Organisation"], ...text.split(/END:VCARD/i).filter((c) => /FN/.test(c)).map((c) => ["FN", "EMAIL", "TEL", "ORG"].map((k) => new RegExp(`^${k}[^:\\n]*:(.*)$`, "mi").exec(c)?.[1]?.trim() || ""))]) };
  if (/\.(js|ts|py|java|c|cpp|cs|go|rs|rb|php|sh|sql|css|xml|yml|yaml|toml|ini|log|tex)$/i.test(file.name)) return write(`<pre>${esc(text)}</pre>`);
  return write(paragraphs(text));
}
export const looksNumeric = (v) => typeof literal(v) === "number";
