// "Open anything": turns any file into a document, spreadsheet, presentation or calendar events.
import { readMail } from "./mime.js";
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
// far more than the grid shows: nothing is dropped from the file itself
const MAX_ROWS = 100000, MAX_COLS = 500;
export function sheetFromRows(rows) {
  const cells = {};
  rows.slice(0, MAX_ROWS).forEach((row, r) => row.slice(0, MAX_COLS).forEach((v, c) => { v = String(v ?? ""); if (v !== "") cells[addr(c, r)] = { v: v.startsWith("=") ? "'" + v : v }; }));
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
  const events = [], DAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"], day = (d) => d.toISOString().slice(0, 10), later = (date, n) => { const d = new Date(date + "T12:00Z"); d.setUTCDate(d.getUTCDate() + n); return day(d); };
  // a time ending in Z is world time; show it in the time zone of this device
  const when = (v) => {
    const t = /^(\d{4})(\d\d)(\d\d)(?:T(\d\d)(\d\d)(?:\d\d)?(Z)?)?/.exec(v);
    if (!t) return null;
    if (!t[6]) return { date: `${t[1]}-${t[2]}-${t[3]}`, time: t[4] ? `${t[4]}:${t[5]}` : "" };
    const d = new Date(Date.UTC(+t[1], t[2] - 1, +t[3], +t[4], +t[5])), two = (n) => String(n).padStart(2, "0");
    return { date: `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`, time: `${two(d.getHours())}:${two(d.getMinutes())}` };
  };
  let e = null, rule = null, inside = 0;
  const done = () => {
    const end = e.end; delete e.end;
    if (e.time && end?.time) { const m = Math.round((Date.parse(`${end.date}T${end.time}Z`) - Date.parse(`${e.date}T${e.time}Z`)) / 6e4); if (m > 0) e.mins = m; }
    const made = { title: "Event", ...e };
    if (!rule?.FREQ || !/^(DAILY|WEEKLY|MONTHLY|YEARLY)$/.test(rule.FREQ)) return events.push(made);
    const every = +rule.INTERVAL || 1, until = when(rule.UNTIL || "")?.date, by = rule.FREQ === "WEEKLY" && rule.BYDAY ? rule.BYDAY.split(",").map((d) => DAYS.indexOf(d.slice(-2))).filter((d) => d >= 0) : [], first = new Date(e.date + "T12:00Z").getUTCDay(), starts = by.length ? by.map((d) => (d - first + 7) % 7) : [0];
    for (const n of starts) {
      const q = { ...made, date: later(e.date, n), repeat: rule.FREQ.toLowerCase() };
      if (every > 1) q.every = every;
      if (until) q.until = until;
      else if (+rule.COUNT && /DAILY|WEEKLY/.test(rule.FREQ)) q.until = later(q.date, (Math.ceil((+rule.COUNT - [...starts].sort((a, b) => a - b).indexOf(n)) / starts.length) - 1) * every * (rule.FREQ === "WEEKLY" ? 7 : 1));
      if (!q.until || q.until >= q.date) events.push(q);
    }
  };
  for (const line of text.replace(/\r?\n[ \t]/g, "").split(/\r?\n/)) {
    if (line === "BEGIN:VEVENT") { e = {}; rule = null; inside = 0; }
    else if (line === "END:VEVENT") { if (e?.date) done(); e = null; }
    else if (e) {
      // alarms inside an event have their own notes and lengths
      if (line.startsWith("BEGIN:")) { inside++; continue; }
      if (line.startsWith("END:")) { inside--; continue; }
      if (inside) continue;
      const i = line.indexOf(":"), key = line.slice(0, i).split(";")[0], value = line.slice(i + 1).replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1");
      if (key === "DTSTART" && when(value)) Object.assign(e, when(value));
      if (key === "DTEND") e.end = when(value);
      if (key === "DURATION") { const d = /^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?/.exec(value); if (d) { const m = (+d[1] || 0) * 10080 + (+d[2] || 0) * 1440 + (+d[3] || 0) * 60 + (+d[4] || 0); if (m) e.mins = m; } }
      if (key === "RRULE") rule = Object.fromEntries(value.split(";").map((p) => p.split("=")));
      if (key === "EXDATE") (e.skip ||= []).push(...value.split(",").map((v) => when(v)?.date).filter(Boolean));
      if (key === "SUMMARY") e.title = value;
      if (key === "DESCRIPTION") e.notes = value;
      if (key === "TRANSP" && value === "TRANSPARENT") e.free = true;
    }
  }
  return events;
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
        if (rows.length > 100000) break;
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
  for (let p = 1; p <= Math.min(pdf.numPages, 2000); p++) {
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
  if (ext === "eml" || ext === "mbox") return { mail: await readMail(file) };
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
  if (ext === "srt" || ext === "vtt") return write(paragraphs(text.split("\n").filter((l) => !/^(\d+|WEBVTT|.*-->.*)\s*$/.test(l.trim())).join("\n")));
  if (ext === "vcf") return { type: "sheet", name, data: sheetFromRows([["Name", "Email", "Phone", "Organisation"], ...text.split(/END:VCARD/i).filter((c) => /FN/.test(c)).map((c) => ["FN", "EMAIL", "TEL", "ORG"].map((k) => new RegExp(`^${k}[^:\\n]*:(.*)$`, "mi").exec(c)?.[1]?.trim() || ""))]) };
  if (/\.(js|ts|py|java|c|cpp|cs|go|rs|rb|php|sh|sql|css|xml|yml|yaml|toml|ini|log|tex)$/i.test(file.name)) return write(`<pre>${esc(text)}</pre>`);
  return write(paragraphs(text));
}
export const looksNumeric = (v) => typeof literal(v) === "number";
