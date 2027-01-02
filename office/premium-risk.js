// Running a workbook many times with different inputs. Nothing here changes the workbook.
import { evaluator, tokenize, parseAddr, addr, literal } from "./formula.js";
import { labelOf } from "./sheet-extras.js";
import { mean, quantile, seeded, pearson, ranks } from "./premium-math.js";

// every input the result depends on: numbers marked with ABOUT(), or else the plain typed numbers
export function model(book, s, a, { wobble = 0.2, typed = false } = {}) {
  const copy = { sheets: book.sheets.map(({ name, cells }) => ({ name, cells: { ...cells } })) }, seen = new Set(), plain = [], trees = new Map();
  const index = (name, here) => (name == null ? here : copy.sheets.findIndex((q) => q.name.toLowerCase() === name.toLowerCase()));
  const walk = (i, k) => {
    const id = i + "!" + k, v = copy.sheets[i]?.cells[k]?.v;
    if (seen.has(id) || v == null || v === "" || seen.size > 20000) return;
    seen.add(id);
    if (!v.startsWith("=")) { const n = literal(v); if (typeof n === "number" && n) plain.push({ key: id, s: i, a: k, now: n, lo: n * (1 - wobble), hi: n * (1 + wobble) }); return; }
    let t = [];
    try { t = tokenize(v.slice(1)).filter((q) => q.type !== "ws"); } catch { return; }
    const ref = (q) => { const m = /^(?:('(?:[^']|'')+'|[\w.]+)!)?\$?([A-Z]+)\$?(\d+)$/i.exec(q.text); return { i: index(m[1]?.replace(/^'|'$/g, "").replace(/''/g, "'"), i), ...parseAddr(m[2].toUpperCase() + m[3]) }; };
    for (let j = 0; j < t.length; j++) if (t[j].type === "ref") {
      const p = ref(t[j]);
      if (t[j + 1]?.text === ":" && t[j + 2]?.type === "ref") { const q = ref(t[j + 2]); for (let r = Math.min(p.r, q.r); r <= Math.max(p.r, q.r); r++) for (let c = Math.min(p.c, q.c); c <= Math.max(p.c, q.c); c++) walk(p.i, addr(c, r)); j += 2; } else walk(p.i, addr(p.c, p.r));
    }
  };
  walk(s, a);
  const guesses = new Map();
  // set is a Map of input key to value; anything not in it stays in the middle
  const run = (set = new Map()) => {
    const nth = new Map(), old = [];
    for (const p of plain) if (set.has(p.key)) { old.push(p); copy.sheets[p.s].cells[p.a] = { v: String(set.get(p.key)) }; }
    const v = evaluator(copy, { trees, draw(lo, hi, cell) { const n = nth.get(cell) || 0, key = `${cell}#${n}`; nth.set(cell, n + 1); if (lo > hi) [lo, hi] = [hi, lo]; if (!guesses.has(key)) guesses.set(key, { key, s: +cell.split("!")[0], a: cell.slice(cell.indexOf("!") + 1), lo, hi, now: (lo + hi) / 2, guess: true }); return set.get(key) ?? (lo + hi) / 2; } })(s, a);
    for (const p of old) copy.sheets[p.s].cells[p.a] = book.sheets[p.s].cells[p.a];
    return typeof v === "number" ? v : NaN;
  };
  const middle = run(), name = (p) => ({ ...p, label: (p.s === s ? "" : book.sheets[p.s].name + " ") + (labelOf(book.sheets[p.s].cells, p.a) || p.a) });
  const marked = guesses.size > 0;
  return { middle, run, marked, inputs: (marked && !typed ? [...guesses.values()] : plain.map((p) => (p.lo > p.hi ? { ...p, lo: p.hi, hi: p.lo } : p))).map(name), choices: plain.map(name) };
}
// one guess: eight times in ten between low and high
export const guess = (p, random) => { const sd = (p.hi - p.lo) / 2 / 1.2816; for (let i = 0; i < 50; i++) { const x = (p.lo + p.hi) / 2 + Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random()) * sd; if (p.lo < 0 || x >= 0) return x; } return 0; };
export function trials(m, { n = 2000, ms = 1200, random = seeded(5), fixed = new Map() } = {}) {
  const out = [], stop = Date.now() + ms;
  for (let i = 0; i < n && (i < 60 || Date.now() < stop); i++) { const set = new Map(fixed); for (const p of m.inputs) if (!fixed.has(p.key)) set.set(p.key, guess(p, random)); const v = m.run(set); if (Number.isFinite(v)) out.push({ v, set }); }
  return out;
}
export const tornado = (m) => m.inputs.map((p) => ({ ...p, low: m.run(new Map([[p.key, p.lo]])), high: m.run(new Map([[p.key, p.hi]])) })).filter((p) => Number.isFinite(p.low) && Number.isFinite(p.high)).map((p) => ({ ...p, swing: Math.abs(p.high - p.low) })).sort((x, y) => y.swing - x.swing);
export function stress(m, all = trials(m)) {
  const t = tornado(m), worst = new Map(t.map((p) => [p.key, p.low <= p.high ? p.lo : p.hi])), best = new Map(t.map((p) => [p.key, p.low <= p.high ? p.hi : p.lo])), v = all.map((q) => q.v);
  return { worst: m.run(worst), best: m.run(best), middle: m.middle, low: quantile(v, 0.1), high: quantile(v, 0.9), one: t.map((p) => ({ label: p.label, v: m.run(new Map([[p.key, worst.get(p.key)]])) })), chance: v.filter((q) => q <= m.run(worst)).length / v.length };
}
// what the top and bottom tenth of outcomes had in common
export function drivers(m, all = trials(m)) {
  const by = [...all].sort((x, y) => x.v - y.v), k = Math.max(5, Math.floor(by.length / 10)), low = by.slice(0, k), high = by.slice(-k), r = ranks(all.map((q) => q.v)).ranks;
  return { low: mean(low.map((q) => q.v)), high: mean(high.map((q) => q.v)), rows: m.inputs.map((p) => { const at = (l) => mean(l.map((q) => q.set.get(p.key))); return { label: p.label, now: p.now, good: at(high), bad: at(low), link: pearson(ranks(all.map((q) => q.set.get(p.key))).ranks, r) }; }).sort((x, y) => Math.abs(y.link) - Math.abs(x.link)) };
}
// the same luck is used for every setting, so settings are compared fairly
export function optimise(m, key, lo, hi, steps = 15, ms = 2500) {
  const others = { ...m, inputs: m.inputs.filter((p) => p.key !== key) }, out = [];
  for (let i = 0; i <= steps; i++) { const x = +(lo + ((hi - lo) * i) / steps).toPrecision(6), v = trials(others, { n: 400, ms: ms / steps, random: seeded(9), fixed: new Map([[key, x]]) }).map((q) => q.v); if (v.length) out.push({ x, mean: mean(v), low: quantile(v, 0.1), high: quantile(v, 0.9) }); }
  return out;
}
