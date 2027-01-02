// Shared by every premium Sheets tool: reads the table, builds results, and puts them somewhere safe.
import { el } from "./ui.js";
import { addr, parseAddr } from "./formula.js";
import { Hint, need, grid, line, big, picture } from "./premium.js";
import { block, tableOf, text, raw, drawKind } from "./premium-table.js";

export { Hint, need, grid, line, big, picture, text, raw, addr, parseAddr, el };
export const many = (g) => g.r1 !== g.r2 || g.c1 !== g.c2;
// what you selected, or else the table you are standing in
export const area = (x) => { const g = x.range(); if (many(g)) return g; return need(block(x.cells, x.at), "This sheet is empty. Put some data in first, then come back."); };
export const readTable = (x, head) => tableOf(x, area(x), head);
// wraps a tool that works on a table; asks about the heading row only when it is not obvious
export const onTable = (fn) => (x) => {
  const T = readTable(x), spec = fn(T, x);
  if (T.sure) return spec;
  return { ...spec, fields: [...(spec.fields || []), { name: "head", label: "The first row is a heading", type: "check", value: T.head }], make: (v) => (v.head === T.head ? spec.make(v) : fn(readTable(x, v.head), x).make(v)) };
};
export const col = (T, name, label, value, kind) => ({ name, label, value, options: T.cols.filter((c) => !kind || (kind === "num" ? c.num : kind === "date" ? c.date : true)).map((c) => [String(c.i), c.name]) });
export const cols = (T, name, label, value, filter = () => true) => ({ name, label, type: "many", value, options: T.cols.filter(filter).map((c) => [String(c.i), c.name]) });
export const sheetsField = (x, name, label, skip) => ({ name, label, options: x.book.sheets.map((s, i) => [String(i), s.name]).filter(([i]) => +i !== skip) });
export const otherTable = (x, i) => tableOf({ cells: x.book.sheets[i].cells, value: (a) => x.valueAt(+i, a) }, need(block(x.book.sheets[i].cells), `“${x.book.sheets[i].name}” is empty.`));
export const pct = (v) => ({ v: String(+(+v).toPrecision(8)), s: { fmt: "percent" } });
export const date = (v) => ({ v: String(Math.round(v)), s: { fmt: "date" } });
export const fill = (v, bg) => ({ v: typeof v === "object" ? v.v : raw(v), s: { ...(v?.s || {}), bg, color: "#1f2328" } });
const plain = (v) => (v && typeof v === "object" && "v" in v ? (v.s?.fmt === "percent" ? +(v.v * 100).toPrecision(3) + "%" : v.s?.fmt === "date" ? new Date(Date.UTC(1899, 11, 30) + v.v * 864e5).toISOString().slice(0, 10) : String(v.v).replace(/^'/, "")) : v);
export const look = (rows, opt) => grid(rows.map((r) => r.map(plain)), opt);

// the usual ending: show it, then put it on a new sheet
export function toSheet(x, name, rows, { say, note, chart, opt } = {}) {
  need(rows.length > 1, "Nothing came out. Try other columns.");
  const wide = rows[0].reduce((t, _, i) => t + Math.min(260, Math.max(90, 20 + 7.5 * Math.max(...rows.slice(0, 200).map((r) => String(plain(r[i]) ?? "").length)))), 0);
  return {
    view: [say && big(say), note && line(note), chart && picture(drawKind(chart.kind, chart.spec)), look(rows, opt)],
    ok: "Put it on a new sheet",
    apply: () => { const n = x.newSheet(name, rows, chart ? { charts: [{ type: "premium", kind: chart.kind, spec: chart.spec, name, x: wide + 90, y: 40 }] } : {}); x.show(); return `Done. It is on the sheet “${n}”.`; },
  };
}
// changing cells where they are: list = [{ a, v, s }]
export function toCells(x, list, { say, ok, what = "cell" } = {}) {
  const real = list.filter((e) => { const c = x.cells[e.a]; return e.v !== (c?.v ?? "") || (e.s !== undefined && JSON.stringify(e.s || {}) !== JSON.stringify(c?.s || {})); });
  need(real.length, "Nothing here needs changing.");
  const n = `${real.length.toLocaleString()} ${what}${real.length === 1 ? "" : "s"}`, words = real.some((e) => e.v !== (x.cells[e.a]?.v ?? ""));
  return {
    view: [big(say || `${n} will change.`), words ? grid([["Cell", "Now", "After"], ...real.map((e) => [e.a, (x.cells[e.a]?.v ?? "").replace(/^'/, ""), e.v.replace(/^'/, "")])], { max: 8 }) : null],
    ok: ok || `Change ${n}`, done: `Done. ${n} changed.`,
    apply: () => { for (const e of real) x.set(e.a, e.v, e.s); x.commit(); x.build(); },
  };
}
export const eachCell = (g, fn) => { for (let r = g.r1; r <= g.r2; r++) for (let c = g.c1; c <= g.c2; c++) fn(addr(c, r), c, r); };
// turns one function over typed cells into a whole tool; formulas are left alone unless asked for
export const overCells = (x, fn, { formulas, ...opt } = {}) => { const g = area(x), list = []; eachCell(g, (a, c, r) => { const cell = x.cells[a]; if (!cell || cell.v === "" || (!formulas && cell.v.startsWith("="))) return; const v = fn(cell.v, a, c, r); if (v != null) list.push({ a, v }); }); return toCells(x, list, opt); };
export const where = (g) => `${addr(g.c1, g.r1)}${many(g) ? ":" + addr(g.c2, g.r2) : ""}`;
export const plural = (n, one, more = one + "s") => `${n.toLocaleString()} ${n === 1 ? one : more}`;
export const short = (v) => { const n = +v; return !Number.isFinite(n) ? "–" : Math.abs(n) >= 1000 ? Math.round(n).toLocaleString("en-US") : String(+n.toPrecision(3)); };
export const luck = (p) => (p < 0.001 ? "less than 1 time in 1,000" : p < 0.5 ? `about 1 time in ${Math.round(1 / p).toLocaleString()}` : "more often than not");
