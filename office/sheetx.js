// Sheet extras that need no screen: conditional formatting, pivot tables and macros.
import { parseAddr } from "./formula.js";

export const inRange = (c, r, a, b) => c >= a.c && c <= b.c && r >= a.r && r <= b.r;
const HEX = /^#[0-9a-f]{6}$/i;

// rules: [{range:"A1:B9", op, a, b, color}]; value(addr) gives the cell's value.
export function ruleStyle(rules, value) {
  const prepared = rules.map((rule) => {
    const [from, to] = rule.range.split(":").map(parseAddr);
    const values = [];
    if (["scale", "bars", "above", "duplicate"].includes(rule.op))
      for (let r = from.r; r <= to.r; r++) for (let c = from.c; c <= to.c; c++) { const v = value(colOf(c) + (r + 1)); if (v != null && v !== "") values.push(v); }
    const nums = values.filter((v) => typeof v === "number");
    const seen = {};
    for (const v of values) seen[v] = (seen[v] || 0) + 1;
    return { ...rule, from, to, min: Math.min(...nums), max: Math.max(...nums), mean: nums.reduce((x, y) => x + y, 0) / nums.length, seen };
  });
  return (address, c, r) => {
    let out = null;
    for (const x of prepared) {
      if (!inRange(c, r, x.from, x.to)) continue;
      const v = value(address);
      if (v == null || v === "") continue;
      const color = HEX.test(x.color) ? x.color : "#ffd966", share = typeof v === "number" ? (v - x.min) / (x.max - x.min || 1) : null;
      if (x.op === "scale" && share != null) out = { background: mix("#f8a5a0", "#8fd694", share) };
      else if (x.op === "bars" && share != null) out = { background: `linear-gradient(90deg, #9fc5f8 ${Math.round(share * 100)}%, transparent ${Math.round(share * 100)}%)` };
      else if ((x.op === ">" && v > +x.a) || (x.op === "<" && v < +x.a) || (x.op === "=" && String(v).toLowerCase() === String(x.a).toLowerCase()) ||
        (x.op === "between" && v >= +x.a && v <= +x.b) || (x.op === "contains" && String(v).toLowerCase().includes(String(x.a).toLowerCase())) ||
        (x.op === "above" && v > x.mean) || (x.op === "duplicate" && x.seen[v] > 1)) out = { background: color };
    }
    return out;
  };
}
const colOf = (c) => { let s = ""; for (c++; c > 0; c = Math.floor((c - 1) / 26)) s = String.fromCharCode(65 + ((c - 1) % 26)) + s; return s; };
const mix = (a, b, t) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, "0")).join("");

export function pivot(rows, rowCol, colCol, valCol, agg, label) {
  const groups = new Map(), columns = new Set();
  for (const line of rows) {
    const r = String(line[rowCol] ?? ""), c = colCol == null ? agg : String(line[colCol] ?? "");
    columns.add(c);
    const g = groups.get(r) || groups.set(r, new Map()).get(r);
    (g.get(c) || g.set(c, []).get(c)).push(line[valCol]);
  }
  const calc = (list = []) => {
    if (agg === "count") return list.filter((v) => v != null && v !== "").length;
    const n = list.filter((v) => typeof v === "number");
    if (!n.length) return "";
    const sum = n.reduce((a, b) => a + b, 0);
    return +({ sum, average: sum / n.length, min: Math.min(...n), max: Math.max(...n) }[agg]).toPrecision(12);
  };
  const cols = [...columns].sort(), keys = [...groups.keys()].sort();
  const total = (pick) => calc(keys.flatMap((k) => pick(groups.get(k))));
  return [
    [label, ...cols, ...(colCol == null ? [] : ["Total"])],
    ...keys.map((k) => [k, ...cols.map((c) => calc(groups.get(k).get(c))), ...(colCol == null ? [] : [calc([...groups.get(k).values()].flat())])]),
    ["Total", ...cols.map((c) => total((g) => g.get(c) || [])), ...(colCol == null ? [] : [total((g) => [...g.values()].flat())])],
  ];
}

// "SELECT A1:B2; BOLD; FILL #ff0" — a fixed set of commands, never code.
export function runMacro(script, commands) {
  const errors = [];
  for (const line of String(script || "").split(/[;\n]/).map((l) => l.trim()).filter(Boolean)) {
    const space = line.indexOf(" "), name = (space < 0 ? line : line.slice(0, space)).toUpperCase();
    if (!Object.hasOwn(commands, name)) { errors.push("Unknown command: " + name); continue; }
    try { commands[name](space < 0 ? "" : line.slice(space + 1).trim()); } catch (e) { errors.push(`${name}: ${e.message}`); }
  }
  return errors;
}
