// Builds reports, slide decks and spreadsheets from data or writing. Nothing is invented: every
// statement comes from your figures or your words (a connected model may add a commentary, marked as such).
import { esc } from "./ooxml.js";
import { analyseTable, toNumber, fmt } from "./data.js";
import { chartImage } from "./charts.js";
import { sheetFromRows, looksNumeric } from "./formats.js";
import { sentences, digest } from "./read.js";
import { summarise } from "./brain.js";
import { keywords } from "./writing.js";
import { groceryList } from "./grocery.js";

const tableHtml = (head, body) => `<table><tbody><tr>${head.map((h) => `<td><b>${esc(h)}</b></td>`).join("")}</tr>${body.slice(0, 200).map((r) => `<tr>${r.map((c) => `<td>${esc(c) || "<br>"}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const list = (items) => `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>`;
// A line shows every point. Bars show the 30 largest, and say so.
export function chartParts(a, series) {
  if (a.chart === "line" || a.labels.length <= 30) return { labels: a.labels, series, note: "" };
  const top = series[0].values.map((v, i) => [v, i]).sort((x, y) => y[0] - x[0]).slice(0, 30).map((x) => x[1]);
  return { labels: top.map((i) => a.labels[i]), series: series.map((s) => ({ ...s, values: top.map((i) => s.values[i]) })), note: ` (30 largest of ${a.labels.length})` };
}
const charts = async (a) => Promise.all((a.chart === "pie" ? [a.series] : a.series.length > 1 && a.series.length <= 4 && sameScale(a) ? [a.series] : a.series.slice(0, 4).map((s) => [s])).map(async (series) => {
  const part = chartParts(a, series);
  return { title: series.map((s) => s.name).join(" and ") + " by " + a.labelName.toLowerCase() + part.note, src: await chartImage({ type: a.chart, labels: part.labels, series: part.series }) };
}));
const sameScale = (a) => { const m = a.stats.map((s) => Math.abs(s.max.v) || 1); return Math.max(...m) / Math.min(...m) < 8; };

export async function dataReport(rows, title, commentary = "") {
  const a = analyseTable(rows), pictures = await charts(a);
  const headline = a.observations.slice(0, 3);
  return { title, data: { html: `<h1>${esc(title)}</h1><h2>Summary</h2>${list(headline)}${pictures.map((p, i) => `<h2>${esc(p.title)}</h2><p><img src="${p.src}" alt="${esc(p.title)}"></p><p><i>Figure ${i + 1}. ${esc(p.title)}.</i></p>`).join("")}<h2>Observations</h2>${list(a.observations)}${commentary ? `<h2>Commentary (written by the model, check it)</h2>${commentary.split(/\n+/).map((p) => `<p>${esc(p)}</p>`).join("")}` : ""}<h2>The figures</h2>${tableHtml(a.head, a.body)}<p><i>${a.body.length > 200 ? `The first 200 of ${a.body.length} rows are shown.` : `${a.body.length} rows.`} Every observation above is calculated from the whole of your data.</i></p>` }, observations: a.observations };
}

const INK = "#111827", BLUE = "#2f6fdb";
const text = (t, x, y, w, h, size, extra = {}) => ({ type: "text", text: t, x, y, w, h, size, color: INK, align: "left", ...extra });
const bar = () => ({ type: "rect", x: 0, y: 0, w: 960, h: 12, fill: BLUE });
const slide = (title, els, notes = "") => ({ bg: "#ffffff", els: [bar(), text(title, 60, 40, 840, 70, 30, { bold: true }), ...els], notes, transition: "" });
const bullets = (items, x = 60, y = 140, w = 840, size = 22) => text(items.map((i) => "• " + i).join("\n"), x, y, w, 540 - y - 30, size);
const cover = (title, sub) => ({ bg: "#ffffff", els: [{ type: "rect", x: 0, y: 0, w: 300, h: 540, fill: BLUE }, text(title, 340, 170, 580, 140, 40, { bold: true }), text(sub, 340, 320, 580, 70, 20)], notes: "", transition: "" });
const clip = (s, n = 110) => (s.length > n ? s.slice(0, s.lastIndexOf(" ", n)) + "…" : s);

export async function dataDeck(rows, title) {
  const a = analyseTable(rows), pictures = await charts(a);
  const slides = [cover(title, `${a.sourceRows} rows · ${a.series.map((s) => s.name).join(", ")}`)];
  if (a.stats.length) slides.push(slide("The headline numbers", a.stats.slice(0, 3).flatMap((s, i) => [text((s.unit && s.unit !== "%" ? s.unit : "") + fmt(a.timeLike ? s.last.v : s.adds ? s.sum : s.mean) + (s.unit === "%" ? "%" : ""), 60 + i * 290, 190, 260, 90, 52, { bold: true, color: BLUE }), text(a.timeLike ? `${s.name}, ${s.last.label}` : `${s.adds ? "total" : "average"} ${s.name}`, 60 + i * 290, 290, 260, 60, 20)])));
  for (const p of pictures) slides.push(slide(p.title, [{ type: "image", src: p.src, x: 80, y: 120, w: 800, h: 400 }], a.observations.join("\n")));
  for (let i = 0; i < a.observations.length && i < 8; i += 4) slides.push(slide(i ? "What stands out (continued)" : "What stands out", [bullets(a.observations.slice(i, i + 4))]));
  slides.push(slide("Figures", [bullets(a.body.slice(0, 10).map((r) => r.join("   ·   ")), 60, 130, 840, 18)], "The full table is in the report."));
  return { title, data: { slides }, observations: a.observations };
}

// From writing rather than figures: one slide or section per part of the text.
export function textDeck(content, title) {
  const parts = content.split(/\n+/).map((p) => p.trim()).filter(Boolean);
  const groups = [];
  let now = null;
  for (const p of parts) {
    const heading = p.length < 70 && !/[.!?,;:]$/.test(p);
    if (heading) { now = { title: p, sentences: [] }; groups.push(now); continue; }
    if (!now || now.sentences.length >= 4) { now = { title: "", sentences: [] }; groups.push(now); }
    now.sentences.push(...sentences(p));
  }
  const slides = [cover(title, clip(summarise(content, 1)[0] || "", 90))];
  for (const g of groups.filter((x) => x.sentences.length).slice(0, 14)) {
    const points = g.sentences.length > 4 ? summarise(g.sentences.join(" "), 4) : g.sentences;
    slides.push(slide(g.title || keywords(g.sentences.join(" "), 2).map((w) => w[0].toUpperCase() + w.slice(1)).join(" and ") || "Key points", [bullets(points.map((s) => clip(s)))], g.sentences.join(" ")));
  }
  if (slides.length > 3) slides.push(slide("In short", [bullets(summarise(content, 3).map((s) => clip(s)))]));
  return { title, data: { slides } };
}
export function textReport(content, title) {
  const d = digest(content), section = (name, items) => (items.length ? `<h2>${name}</h2>${list(items)}` : "");
  return { title, data: { html: `<h1>${esc(title)}</h1>${section("Summary", summarise(content, 4))}${section("Actions", d.actions)}${section("Dates", d.dates)}${section("Figures mentioned", d.figures)}${section("Open questions", d.questions)}<h2>Source text</h2>${content.split(/\n+/).filter(Boolean).map((p) => `<p>${esc(p)}</p>`).join("")}` } };
}
export function dataSheet(rows, title) {
  const a = analyseTable(rows), n = a.body.length;
  const clean = [a.head, ...a.body.map((r) => r.map((c) => (toNumber(c) !== null && !looksNumeric(c) ? String(toNumber(c)) : c)))];
  const total = a.head.map((_, i) => { const col = String.fromCharCode(65 + i); return i === 0 ? "Total" : a.series.some((s) => s.name === a.head[i]) ? `=SUM(${col}2:${col}${n + 1})` : ""; });
  const data = sheetFromRows(clean);
  // our own totals are formulas; anything that arrived in the data stays plain text
  if (a.head.length <= 26 && a.series.length) total.forEach((v, i) => v && (data.sheets[0].cells[String.fromCharCode(65 + i) + (n + 2)] = { v }));
  return { title, data, observations: a.observations };
}

export function groceryDoc(recipes) {
  const g = groceryList(recipes);
  const line = (i) => `☐ ${i.amount ? i.amount + " " : ""}${i.name}`;
  return { title: "Grocery list", ...g,
    data: { html: `<h1>Grocery list</h1><p><i>${g.count} items from ${esc(g.used.join(", "))}.</i></p>${g.aisles.map((a) => `<h2>${a.aisle}</h2>${a.items.map((i) => `<p>${esc(line(i))}</p>`).join("")}`).join("")}` },
    text: g.aisles.map((a) => a.aisle + "\n" + a.items.map(line).join("\n")).join("\n\n") };
}
