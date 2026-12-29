// Data: finds the table in whatever you give it, works out what is in it and says what stands out.
import { parseCsv } from "./formats.js";

export const toNumber = (v) => {
  if (typeof v === "number") return v;
  const m = /^\s*(-)?\s*[$€£]?\s*(-)?(\d{1,3}(?:,\d{3})+|\d+)?(\.\d+)?\s*([%kKmM])?\s*$/.exec(String(v ?? ""));
  if (!m || (!m[3] && !m[4])) return null;
  const n = +((m[3] || "0").replace(/,/g, "") + (m[4] || "")) * ({ k: 1e3, K: 1e3, m: 1e6, M: 1e6 }[m[5]] || 1);
  return m[1] || m[2] ? -n : n;
};
const fmt = (n) => (Math.abs(n) >= 1000 ? Math.round(n).toLocaleString("en-US") : String(+n.toFixed(2)));

// Pasted rows (tabs, commas, pipes or semicolons), or "Jan 40, Feb 55, Mar 70". Returns rows of strings or null.
export function findTable(text) {
  const lines = String(text || "").split("\n").map((l) => l.trim()).filter(Boolean);
  for (const sep of ["\t", "|", ",", ";"]) {
    const rows = lines.filter((l) => l.includes(sep)).map((l) => (sep === "," ? parseCsv(l)[0] : l.replace(/^\||\|$/g, "").split(sep)).map((c) => c.trim())).filter((r) => !r.every((c) => /^:?-+:?$/.test(c)));
    const width = rows[0]?.length;
    const same = rows.filter((r) => r.length === width);
    if (same.length >= 2 && width >= 2 && same.some((r) => r.some((c) => toNumber(c) !== null))) return same;
  }
  // "... from Jan 40, Feb 55 and Mar 70": three or more name-and-number pieces in a row,
  // or two when you say "from this:" or similar
  let run = [], best = [];
  const src = String(text || "");
  for (const piece of src.split(/[;\n]|,(?!\d{3})|\band\b/)) {
    const m = /((?:[A-Z][\w'&-]* )?[A-Za-z][\w'&-]*)\s*[:=]?\s+([$€£]?-?\d[\d,]*(?:\.\d+)?[%kKmM]?)\s*\.?\s*$/.exec(piece);
    run = m ? [...run, [m[1].trim(), m[2]]] : [];
    if (run.length > best.length) best = run;
  }
  const told = /\b(from|data|figures|numbers|these|this|chart|graph|plot)\b[^:\n]{0,20}:/i.test(src);
  if (best.length >= (told ? 2 : 3)) return [["Item", "Value"], ...best];
  // "Q1 10 Q2 20 Q3 15" with nothing between them
  const spaced = /(?:(?:[A-Za-z][A-Za-z'-]*\d*)\s+[$€£]?-?\d+(?:\.\d+)?%?\s*){3,}$/.exec(src.replace(/^\s*(?:please\s+)?(?:chart|graph|plot)\s+/i, ""));
  if (spaced) return [["Item", "Value"], ...[...spaced[0].matchAll(/([A-Za-z][A-Za-z'-]*\d*)\s+([$€£]?-?\d+(?:\.\d+)?%?)/g)].map((m) => [m[1], m[2]])];
  // bare numbers: "a graph of 3, 4, 5"
  const bare = /\b(?:of|from|for|:)\s*((?:-?\d+(?:\.\d+)?\s*,\s*){2,}-?\d+(?:\.\d+)?)\s*\.?$/.exec(src);
  return bare ? [["Item", "Value"], ...bare[1].split(",").map((v, i) => [String(i + 1), v.trim()])] : null;
}
// A spreadsheet's used range as rows of values.
export function sheetRows(sheet, value = (a) => sheet.cells[a]?.v) {
  let cols = 0, rows = 0;
  const at = Object.keys(sheet.cells).filter((a) => String(sheet.cells[a].v ?? "") !== "").map((a) => { const m = /^([A-Z]+)(\d+)$/.exec(a); const c = [...m[1]].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1, r = +m[2] - 1; cols = Math.max(cols, c + 1); rows = Math.max(rows, r + 1); return { a, c, r }; });
  const out = Array.from({ length: rows }, () => Array(cols).fill(""));
  for (const { a, c, r } of at) out[r][c] = String(value(a) ?? "");
  return out.filter((r) => r.some(Boolean));
}

export function analyseTable(rows) {
  const headed = rows[0].every((c, i) => toNumber(c) === null || /^(19|20)\d\d$/.test(c) && i > 0);
  const head = headed ? rows[0] : rows[0].map((_, i) => "Column " + (i + 1));
  let body = (headed ? rows.slice(1) : rows).filter((r) => !/^(grand )?total$/i.test(r[0] || ""));
  const sourceRows = body.length;
  let columns = head.map((name, i) => {
    const values = body.map((r) => toNumber(r[i]));
    const numeric = values.filter((v) => v !== null);
    return { name, i, values, numeric: numeric.length >= Math.max(1, body.length * 0.6) };
  });
  // a column that just counts 1, 2, 3 is a row number, whatever it is called
  const counter = (c) => c.values.length > 4 && c.values.every((v, i) => v !== null && Number.isInteger(v) && (!i || v === c.values[i - 1] + 1));
  const rowNumbers = columns.filter((c) => c.numeric && columns.length > 2 && counter(c));
  columns = columns.filter((c) => !rowNumbers.includes(c));
  let labelCol = columns.find((c) => !c.numeric) || (columns.length > 1 ? columns[0] : null);
  // identifiers are numbers but not quantities: adding or averaging them means nothing
  const series = columns.filter((c) => c.numeric && c !== labelCol && !/^(id|no\.?|#|phone|mobile|zip|post ?code|code|account( number)?|order (id|number)|invoice (id|number))$|\bid$/i.test(c.name.trim()));
  let labels = body.map((r, i) => (labelCol ? String(r[labelCol.i]) : String(i + 1)));
  // the same name on many rows (sales by region, say) is added up, or averaged where adding means nothing
  let grouped = "";
  const names = [...new Set(labels)];
  if (labelCol && series.length && names.length < labels.length * 0.6) {
    const at = new Map(names.map((n) => [n, []]));
    labels.forEach((l, i) => at.get(l).push(i));
    const sums = series.map((c) => !/%$|temp|price|\bage|rate|score|rating|percent|average|mean|height|weight|speed|per\b/i.test(c.name));
    series.forEach((c, k) => (c.values = names.map((n) => { const v = at.get(n).map((i) => c.values[i]).filter((x) => x !== null); return v.length ? v.reduce((a, b) => a + b, 0) / (sums[k] ? 1 : v.length) : null; })));
    body = names.map((n, j) => head.map((_, i) => { if (i === labelCol.i) return n; const k = series.findIndex((c) => c.i === i); return k < 0 ? body[at.get(n)[0]][i] : series[k].values[j] === null ? "" : String(+series[k].values[j].toFixed(2)); }));
    grouped = `${sourceRows.toLocaleString("en-US")} rows were grouped into ${names.length} by ${labelCol.name.toLowerCase()}: ${series.map((c, k) => `${c.name} ${sums[k] ? "added up" : "averaged"}`).join(", ")}.`;
    labels = names;
  }
  const timeLike = labels.filter((l) => /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|q[1-4]|(19|20)\d\d|week|month|day|mon|tue|wed|thu|fri|sat|sun)/i.test(l)).length >= labels.length * 0.7;
  const observations = grouped ? [grouped] : [];
  // percentages, prices, ages and the like do not add up to a meaningful whole
  const cells = (c) => body.map((r) => String(r[c.i] ?? "").trim()).filter(Boolean);
  const unit = (c) => (cells(c).every((v) => v.endsWith("%")) ? "%" : cells(c).every((v) => /^-?[$€£]/.test(v)) ? cells(c)[0].replace(/^-/, "")[0] : "");
  const adds = (c) => unit(c) !== "%" && !/temp|price|\bage|rate|score|rating|percent|average|mean|\bpct\b|height|weight|speed|year|per\b/i.test(c.name);
  const show = (v, u) => (u === "%" ? fmt(v) + "%" : u ? (v < 0 ? "-" : "") + u + fmt(Math.abs(v)) : fmt(v));
  const stats = series.map((c) => {
    const pts = c.values.map((v, i) => ({ v, label: labels[i] })).filter((p) => p.v !== null);
    const sum = pts.reduce((a, p) => a + p.v, 0), mean = sum / pts.length;
    const sorted = [...pts].sort((a, b) => a.v - b.v), max = sorted.at(-1), min = sorted[0];
    const sd = Math.sqrt(pts.reduce((a, p) => a + (p.v - mean) ** 2, 0) / pts.length);
    return { name: c.name, unit: unit(c), adds: adds(c), missing: c.values.map((v, i) => (v === null ? labels[i] : null)).filter(Boolean), sum, mean, max, min, sd, median: sorted[Math.floor((sorted.length - 1) / 2)].v, first: pts[0], last: pts.at(-1), pts };
  });
  for (const s of stats) {
    const n = (v) => show(v, s.unit);
    observations.push(s.max.v === s.min.v ? `${s.name} is the same everywhere: ${n(s.max.v)}.` : `${s.name}: highest is ${s.max.label} at ${n(s.max.v)}, lowest is ${s.min.label} at ${n(s.min.v)}, average ${n(s.mean)}.`);
    if (s.missing.length) observations.push(`${s.name} has no figure for ${s.missing.slice(0, 5).join(", ")}, so it is left out of these sums.`);
    if (timeLike && s.pts.length > 2 && s.max.v !== s.min.v) {
      const steps = s.pts.slice(1).map((p, i) => p.v - s.pts[i].v), diff = s.last.v - s.first.v;
      // a percentage change from zero or a loss would be meaningless
      const change = s.first.v > 0 && s.unit !== "%" ? (diff / s.first.v) * 100 : null;
      const rising = change === null ? diff > 0 : change > 5, falling = change === null ? diff < 0 : change < -5;
      const shape = steps.every((d) => d > 0) ? "rose every period" : steps.every((d) => d < 0) ? "fell every period" : rising ? "rose overall, with dips" : falling ? "fell overall, with recoveries" : "stayed broadly level";
      observations.push(`${s.name} ${shape}: ${n(s.first.v)} (${s.first.label}) to ${n(s.last.v)} (${s.last.label})${diff ? `, ${diff > 0 ? "up" : "down"} ${change === null ? (s.unit === "%" ? fmt(Math.abs(diff)) + " points" : n(Math.abs(diff))) : fmt(Math.abs(change)) + "%"}` : ""}.`);
      const jump = steps.map((d, i) => ({ d, label: s.pts[i + 1].label })).sort((a, b) => Math.abs(b.d) - Math.abs(a.d))[0];
      observations.push(`The biggest single move in ${s.name} was at ${jump.label} (${jump.d >= 0 ? "+" : "-"}${n(Math.abs(jump.d))}).`);
    } else if (!timeLike && s.adds && s.sum > 0 && s.min.v >= 0 && s.pts.length > 1 && s.max.v !== s.min.v) observations.push(`${s.max.label} makes up ${fmt((s.max.v / s.sum) * 100)}% of all ${s.name}.`);
    for (const p of s.pts) if (s.sd && s.pts.length > 4 && Math.abs(p.v - s.mean) > 2 * s.sd) observations.push(`${p.label} is unusual for ${s.name}: ${n(p.v)} against an average of ${n(s.mean)}. Worth checking.`);
  }
  if (stats.length >= 2 && body.length >= 4) {
    const [a, b] = stats, pairs = body.map((_, i) => [series[0].values[i], series[1].values[i]]).filter(([x, y]) => x !== null && y !== null);
    const mx = pairs.reduce((t, p) => t + p[0], 0) / pairs.length, my = pairs.reduce((t, p) => t + p[1], 0) / pairs.length;
    const cov = pairs.reduce((t, [x, y]) => t + (x - mx) * (y - my), 0), vx = pairs.reduce((t, [x]) => t + (x - mx) ** 2, 0), vy = pairs.reduce((t, [, y]) => t + (y - my) ** 2, 0);
    const r = cov / Math.sqrt(vx * vy || 1);
    if (Math.abs(r) > 0.7) observations.push(`${a.name} and ${b.name} move ${r > 0 ? "together" : "in opposite directions"} (correlation ${r.toFixed(2)}). That does not show one causes the other.`);
  }
  const share = series.length === 1 && !timeLike && body.length <= 8 && stats[0]?.adds && stats[0].min.v >= 0 && stats[0].sum > 0;
  return { sourceRows, head, body, labels, series: series.map((c) => ({ name: c.name, values: c.values.map((v) => v ?? 0) })), stats, observations, timeLike, chart: timeLike ? "line" : share ? "pie" : "bar", labelName: labelCol?.name || "Item" };
}
export { fmt };
