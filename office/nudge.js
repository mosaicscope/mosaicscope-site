// Rescues: looks at what you just did and speaks up only when something has gone wrong.
// inspect() is pure. Each finding has an id, what happened, and a fix: either text to replace or a change to the data.
import { evaluator } from "./formula.js";

const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const monthName = MONTHS.join("|");

function dates(text) {
  const out = [];
  const re = new RegExp(`(?:\\b(${DAYS.join("|")}),? +(?:the +)?)?\\b(\\d{1,2})(?:st|nd|rd|th)? +(?:of +)?(${monthName})(?:,? +(\\d{4}))?\\b|\\b(${monthName}) +(\\d{1,2})(?:st|nd|rd|th)?(?![\\d:])(?:,? +(\\d{4}))?`, "gi");
  for (const m of text.matchAll(re)) {
    const day = +(m[2] || m[6]), month = MONTHS.indexOf((m[3] || m[5]).toLowerCase()), year = +(m[4] || m[7]) || null;
    if (day < 1 || day > 31) continue;
    const longest = new Date(year || 2024, month + 1, 0).getDate();
    if (day > longest) out.push({ id: "date:" + m[0], title: "That date does not exist", detail: `${cap(MONTHS[month])}${year ? " " + year : ""} has ${longest} days, but you wrote “${m[0]}”.` });
    else if (m[1] && year) {
      const real = DAYS[new Date(year, month, day).getDay()];
      if (real !== m[1].toLowerCase()) out.push({ id: "weekday:" + m[0], title: "Day and date disagree", detail: `${day} ${cap(MONTHS[month])} ${year} is a ${cap(real)}, not a ${cap(m[1].toLowerCase())}.`, replace: { from: m[0], to: m[0].replace(m[1], cap(real)) } });
    }
  }
  return out;
}

function writing(text) {
  const out = dates(text);
  const paras = text.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const unfinished = paras.slice(0, -1); // the last paragraph is probably still being typed
  for (const p of unfinished) {
    const open = (p.match(/\(/g) || []).length, close = (p.match(/\)/g) || []).length;
    if (open > close) out.push({ id: "bracket:" + p, title: "A bracket was never closed", detail: `“${p.slice(0, 90)}”` });
    const quotes = (p.match(/["“”]/g) || []).length;
    if (quotes % 2) out.push({ id: "quote:" + p, title: "A quotation mark is missing its partner", detail: `“${p.slice(0, 90)}”` });
  }
  const seen = new Set();
  for (const p of paras) { if (p.length > 80 && seen.has(p)) out.push({ id: "twice:" + p, title: "That paragraph appears twice", detail: `“${p.slice(0, 90)}…”` }); seen.add(p); }
  const caps = /\b[a-z][A-Z]{3,}\b/.exec(text);
  if (caps) out.push({ id: "caps:" + caps[0], title: "Caps Lock was on?", detail: `“${caps[0]}” looks inverted.`, replace: { from: caps[0], to: caps[0][0].toUpperCase() + caps[0].slice(1).toLowerCase() } });
  const blank = /\[(?:your |insert |add |say more|name|date|company|client)[^\]\n]{0,80}\]|\blorem ipsum\b|\b(?:TODO|TBC|TBD|XXX)\b/i.exec(text);
  if (blank) out.push({ id: "blank:" + blank[0], title: "Something still needs filling in", detail: `“${blank[0]}” is still in the document.`, find: blank[0] });
  return out;
}

const EXPLAIN = {
  "#DIV/0!": "You are dividing by zero or by an empty cell.", "#NAME?": "A function or name is misspelt.", "#REF!": "The formula points to a cell that no longer exists.",
  "#VALUE!": "The formula is using text where it needs a number.", "#CIRC!": "The formula depends on itself.", "#CIRC?": "The formula depends on itself.", "#N/A": "The value being looked up was not found.", "#NUM!": "The number is impossible or too large.", "#ERROR!": "The formula is not written correctly.",
};
const position = (a) => { const m = /^([A-Z]+)(\d+)$/.exec(a); return m && { col: m[1], row: +m[2] }; };
function sheets(data) {
  const out = [], index = data.active || 0, sheet = data.sheets[index];
  if (!sheet) return out;
  const value = evaluator(data);
  for (const [a, cell] of Object.entries(sheet.cells)) {
    const raw = String(cell.v ?? ""), at = position(a);
    if (!at) continue;
    if (raw.startsWith("=")) {
      const v = value(index, a), code = v?.code ?? (typeof v === "string" && v.startsWith("#") ? v : null);
      if (code) out.push({ id: `error:${sheet.name}:${a}:${raw}`, title: `${a} shows ${code}`, detail: EXPLAIN[code] || "Check the formula.", label: "Show blank instead", apply: () => { cell.v = `=IFERROR(${raw.slice(1)},"")`; } });
      continue;
    }
    // "1 200", "12O" (letter O), "$ 45" that are text rather than numbers
    const cleaned = raw.trim().replace(/(?<=\d)[oO](?=\d|$)/g, "0").replace(/(?<=\d) (?=\d{3}\b)/g, "").replace(/^([$€£]) +/, "$1");
    if (cleaned !== raw && /^-?[$€£]?\d[\d,]*(\.\d+)?%?$/.test(cleaned)) out.push({ id: `text:${sheet.name}:${a}:${raw}`, title: `${a} is being read as text`, detail: `“${raw}” looks like it should be ${cleaned}. Totals will skip it.`, label: "Make it a number", apply: () => { cell.v = cleaned; } });
    // a total typed by hand that does not add up
    const label = String(sheet.cells["A" + at.row]?.v ?? "");
    if (at.col !== "A" && /^(grand )?total\b/i.test(label) && /^-?\d+(\.\d+)?$/.test(raw)) {
      let sum = 0, first = 0, count = 0;
      for (let r = at.row - 1; r >= 1; r--) { const v = value(index, at.col + r); if (typeof v !== "number") break; sum += v; first = r; count++; }
      if (count > 1 && Math.abs(sum - +raw) > 1e-9) out.push({ id: `total:${sheet.name}:${a}:${raw}:${sum}`, title: "That total does not add up", detail: `${a} says ${raw}, but the numbers above make ${+sum.toPrecision(12)}.`, label: "Use a formula", apply: () => { cell.v = `=SUM(${at.col}${first}:${at.col}${at.row - 1})`; } });
    }
  }
  return out;
}

const luminance = (hex) => { const m = /^#?([0-9a-f]{6})$/i.exec(hex || ""); if (!m) return null; const [r, g, b] = [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
function slides(data) {
  const out = [];
  data.slides.forEach((slide, i) => {
    const n = i + 1;
    const texts = slide.els.filter((e) => e.type === "text" || typeof e.text === "string");
    const words = texts.reduce((a, e) => a + (e.text?.match(/\S+/g)?.length || 0), 0);
    if (words > 70) out.push({ id: `dense:${n}:${words > 100}`, title: `Slide ${n} has ${words} words`, detail: "The room will read it instead of listening. Move the detail to the speaker notes.", label: "Move to notes", apply: () => {
      const body = [...texts].sort((a, b) => b.text.length - a.text.length)[0];
      slide.notes = [slide.notes, body.text].filter(Boolean).join("\n\n");
      body.text = body.text.split("\n").filter((l) => l.trim()).slice(0, 4).map((l) => (l.split(/\s+/).length > 9 ? l.split(/\s+/).slice(0, 8).join(" ") + "…" : l)).join("\n");
    } });
    const tiny = texts.filter((e) => e.text && e.size && e.size < 14);
    if (tiny.length) out.push({ id: `tiny:${n}`, title: `Slide ${n} has very small text`, detail: "Below 14 points cannot be read from the back.", label: "Make it 18", apply: () => tiny.forEach((e) => (e.size = 18)) });
    const bg = luminance(slide.bg);
    if (bg != null) {
      // only text sitting directly on the background, not on a shape
      const plain = slide.els.every((e) => e.type === "text" || e.type === undefined);
      const faint = plain ? texts.filter((e) => { const l = luminance(e.color); return e.text && l != null && (Math.max(l, bg) + 0.05) / (Math.min(l, bg) + 0.05) < 2.5; }) : [];
      if (faint.length) out.push({ id: `faint:${n}`, title: `Slide ${n} has text you can barely see`, detail: "The text colour is too close to the background.", label: "Fix the colour", apply: () => faint.forEach((e) => (e.color = bg > 0.4 ? "#111111" : "#ffffff")) });
    }
  });
  return out;
}

function calendar(data) {
  const out = [], seen = new Map();
  for (const e of data.events) {
    if (!e.time) continue;
    const key = e.date + " " + e.time;
    if (seen.has(key)) out.push({ id: "clash:" + key, title: "Two things at once", detail: `“${seen.get(key)}” and “${e.title}” both start at ${e.time} on ${e.date}.` });
    seen.set(key, e.title);
  }
  return out;
}

export function inspect(type, data, text = "") {
  return type === "write" ? writing(text) : type === "sheet" ? sheets(data) : type === "slides" ? slides(data) : type === "cal" ? calendar(data) : [];
}
