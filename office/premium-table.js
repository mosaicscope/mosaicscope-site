// Finds the table you mean, works out what its columns hold, and turns it into charts that follow the data.
import { addr, parseAddr, colName, literal, FErr } from "./formula.js";
import { readDate } from "./premium-math.js";
import * as M from "./premium-math.js";
import { CHARTS } from "./premium-charts.js";

const full = (c) => c && c.v !== "" && c.v != null;
export const text = (v) => (v == null ? "" : v instanceof FErr ? v.code : typeof v === "boolean" ? (v ? "TRUE" : "FALSE") : typeof v === "number" ? String(+v.toPrecision(12)) : String(v));
// what to type so the cell holds exactly this
export const raw = (v) => { if (v == null) return ""; if (typeof v !== "string") return text(v); return v.startsWith("=") || v.startsWith("'") || (v !== "" && typeof literal(v) !== "string") ? "'" + v : v; };

// the block of filled cells around a cell, or the first block on the sheet
export function block(cells, at) {
  const filled = new Set(Object.keys(cells).filter((a) => full(cells[a])));
  if (!filled.size) return null;
  const has = (c, r) => c >= 0 && r >= 0 && filled.has(addr(c, r)), near = at && [-1, 0, 1].some((i) => [-1, 0, 1].some((j) => has(at.c + i, at.r + j)));
  if (!near) { const all = [...filled].map(parseAddr).filter(Boolean); at = all.reduce((b, p) => (p.r < b.r || (p.r === b.r && p.c < b.c) ? p : b)); }
  let g = { c1: at.c, c2: at.c, r1: at.r, r2: at.r };
  const rowHas = (r, a, b) => { for (let c = a; c <= b; c++) if (has(c, r)) return true; return false; }, colHas = (c, a, b) => { for (let r = a; r <= b; r++) if (has(c, r)) return true; return false; };
  for (let moved = true; moved; ) {
    moved = false;
    if (rowHas(g.r1 - 1, g.c1 - 1, g.c2 + 1)) { g.r1--; moved = true; }
    if (rowHas(g.r2 + 1, g.c1 - 1, g.c2 + 1)) { g.r2++; moved = true; }
    if (colHas(g.c1 - 1, g.r1 - 1, g.r2 + 1)) { g.c1--; moved = true; }
    if (colHas(g.c2 + 1, g.r1 - 1, g.r2 + 1)) { g.c2++; moved = true; }
  }
  while (g.r1 < g.r2 && !rowHas(g.r1, g.c1, g.c2)) g.r1++;
  while (g.r2 > g.r1 && !rowHas(g.r2, g.c1, g.c2)) g.r2--;
  while (g.c1 < g.c2 && !colHas(g.c1, g.r1, g.r2)) g.c1++;
  while (g.c2 > g.c1 && !colHas(g.c2, g.r1, g.r2)) g.c2--;
  return g;
}
export function tableOf({ cells, value }, g, head) {
  const all = [];
  for (let r = g.r1; r <= g.r2; r++) all.push(Array.from({ length: g.c2 - g.c1 + 1 }, (_, i) => { const a = addr(g.c1 + i, r); return cells[a] ? value(a) ?? null : null; }));
  const words = all[0].every((v) => typeof v === "string" && v.trim()), other = all.slice(1).some((r) => r.some((v) => typeof v === "number")), sure = !words || other || all.length < 2;
  const hasHead = all.length > 1 && (head ?? words), rows = hasHead ? all.slice(1) : all, top = g.r1 + (hasHead ? 1 : 0);
  const cols = all[0].map((h, i) => {
    const values = rows.map((r) => r[i]), some = values.filter((v) => v != null && v !== ""), n = some.length || 1, nums = some.filter((v) => typeof v === "number").length, styled = rows.some((_, r) => cells[addr(g.c1 + i, top + r)]?.s?.fmt === "date");
    const date = styled || (nums < n * 0.5 && some.filter((v) => typeof v === "string" && readDate(v) != null).length > n * 0.6);
    return { i, c: g.c1 + i, name: hasHead && h != null ? text(h) : "Column " + colName(g.c1 + i), values, num: !date && some.length > 0 && nums >= n * 0.6, date, kinds: new Set(some.map(text)).size };
  });
  return {
    g, head: hasHead, sure, rows, top, cols, where: `${addr(g.c1, g.r1)}:${addr(g.c2, g.r2)}`,
    at: (r, i) => addr(g.c1 + i, top + r),
    copy: (r, i) => { const a = addr(g.c1 + i, top + r), c = cells[a]; return c ? { v: String(c.v).startsWith("=") ? raw(value(a)) : c.v, s: c.s } : null; },
    headings: () => cols.map((c) => c.name),
  };
}
// the best column for a job: by heading first, then by what it holds
export function guess(T, words, kind, not = []) {
  const ok = (c) => !not.includes(String(c.i)) && (!kind || (kind === "num" ? c.num : kind === "date" ? c.date : kind === "text" ? !c.num && !c.date : true));
  const c = T.cols.find((x) => ok(x) && words?.test(x.name)) || T.cols.find(ok) || T.cols.find((x) => !not.includes(String(x.i))) || T.cols[0];
  return String(c.i);
}
const n0 = (v) => (typeof v === "number" ? v : 0), day = (v) => readDate(v);

// each chart reads rows from the table again every time it is drawn, so it follows the data
export function specOf(kind, T, o) {
  const title = o.title || "", label = (r) => text(r[+o.label]), vals = (o.values || []).map(Number), names = vals.map((i) => T.cols[i]?.name ?? "");
  const rows = T.rows.filter((r) => vals.some((i) => typeof r[i] === "number")).map((r) => ({ label: o.label === "" ? "" : label(r), values: vals.map((i) => n0(r[i])) }));
  if (kind === "sankey") return { title, links: T.rows.map((r) => ({ from: text(r[+o.from]), to: text(r[+o.to]), value: n0(r[+o.value]) })).filter((l) => l.from && l.to) };
  if (kind === "gantt") {
    const tasks = T.rows.map((r) => { const start = day(r[+o.start]), end = o.length === "days" ? start + Math.max(0, n0(r[+o.end]) - 1) : day(r[+o.end]), done = o.done ? r[+o.done] : null; return { name: text(r[+o.name]), start, end, done: typeof done === "number" ? (done > 1 ? done / 100 : done) : null, milestone: o.length === "days" && !r[+o.end] }; }).filter((t) => t.name && t.start != null && t.end != null);
    return { title, tasks, today: Math.floor(Date.now() / 864e5) + 25569 };
  }
  if (kind.startsWith("control")) {
    const nums = (i) => T.rows.map((r) => r[+i]).filter((v) => typeof v === "number");
    if (kind === "control-i") return { title, ...M.individuals(nums(o.value)) };
    if (kind === "control-c") return { title, ...M.cChart(nums(o.value)) };
    const full = T.rows.filter((r) => vals.every((i) => typeof r[i] === "number"));
    if (kind === "control-p") return { title, ...M.pChart(full.map((r) => r[vals[0]]), full.map((r) => r[vals[1]])) };
    return { title, ...M.xbar(full.map((r) => vals.map((i) => r[i])))[kind === "control-r" ? "range" : "mean"] };
  }
  return { title, rows, names, years: o.years, lowGood: o.lowGood };
}
const DRAWN = (kind) => (kind.startsWith("control") ? "control" : kind);
export function drawPremium(ch, { cells, value }) {
  try {
    if (ch.spec) return CHARTS[ch.kind](ch.spec);
    const a = parseAddr(ch.from), b = parseAddr(ch.to), T = tableOf({ cells, value }, { c1: a.c, r1: a.r, c2: b.c, r2: b.r }, ch.head);
    return CHARTS[DRAWN(ch.kind)](specOf(ch.kind, T, ch.opts));
  } catch { return ""; }
}
export const drawKind = (kind, spec) => CHARTS[DRAWN(kind)](spec);
