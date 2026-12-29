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
  // "... from Jan 40, Feb 55 and Mar 70": three or more name-and-number pieces in a row
  let run = [], best = [];
  for (const piece of String(text || "").split(/[;\n]|,(?!\d{3})|\band\b/)) {
    const m = /((?:[A-Z][\w'&-]* )?[A-Za-z][\w'&-]*)\s*[:=]?\s+([$€£]?-?\d[\d,]*(?:\.\d+)?[%kKmM]?)\s*\.?\s*$/.exec(piece);
    run = m ? [...run, [m[1].trim(), m[2]]] : [];
    if (run.length > best.length) best = run;
  }
  return best.length >= 3 ? [["Item", "Value"], ...best] : null;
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
  const body = (headed ? rows.slice(1) : rows).filter((r) => !/^(grand )?total$/i.test(r[0] || ""));
  const columns = head.map((name, i) => {
    const values = body.map((r) => toNumber(r[i]));
    const numeric = values.filter((v) => v !== null);
    return { name, i, values, numeric: numeric.length >= Math.max(1, body.length * 0.6) };
  });
  const labelCol = columns.find((c) => !c.numeric) || (columns.length > 1 ? columns[0] : null);
  const series = columns.filter((c) => c.numeric && c !== labelCol);
  const labels = body.map((r, i) => (labelCol ? String(r[labelCol.i]) : String(i + 1)));
  const timeLike = labels.filter((l) => /^(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|q[1-4]|(19|20)\d\d|week|month|day|mon|tue|wed|thu|fri|sat|sun)/i.test(l)).length >= labels.length * 0.7;
  const observations = [];
  const stats = series.map((c) => {
    const pts = c.values.map((v, i) => ({ v, label: labels[i] })).filter((p) => p.v !== null);
    const sum = pts.reduce((a, p) => a + p.v, 0), mean = sum / pts.length;
    const sorted = [...pts].sort((a, b) => a.v - b.v), max = sorted.at(-1), min = sorted[0];
    const sd = Math.sqrt(pts.reduce((a, p) => a + (p.v - mean) ** 2, 0) / pts.length);
    return { name: c.name, sum, mean, max, min, sd, median: sorted[Math.floor((sorted.length - 1) / 2)].v, first: pts[0], last: pts.at(-1), pts };
  });
  for (const s of stats) {
    observations.push(`${s.name}: highest is ${s.max.label} at ${fmt(s.max.v)}, lowest is ${s.min.label} at ${fmt(s.min.v)}, average ${fmt(s.mean)}.`);
    if (timeLike && s.pts.length > 2 && s.first.v) {
      const change = ((s.last.v - s.first.v) / Math.abs(s.first.v)) * 100;
      const steps = s.pts.slice(1).map((p, i) => p.v - s.pts[i].v);
      const shape = steps.every((d) => d > 0) ? "rose every period" : steps.every((d) => d < 0) ? "fell every period" : change > 5 ? "rose overall, with dips" : change < -5 ? "fell overall, with recoveries" : "stayed broadly level";
      observations.push(`${s.name} ${shape}: ${fmt(s.first.v)} (${s.first.label}) to ${fmt(s.last.v)} (${s.last.label}), ${change >= 0 ? "up" : "down"} ${fmt(Math.abs(change))}%.`);
      const jump = steps.map((d, i) => ({ d, label: s.pts[i + 1].label })).sort((a, b) => Math.abs(b.d) - Math.abs(a.d))[0];
      observations.push(`The biggest single move in ${s.name} was at ${jump.label} (${jump.d >= 0 ? "+" : ""}${fmt(jump.d)}).`);
    } else if (s.sum > 0 && s.min.v >= 0 && s.pts.length > 1) observations.push(`${s.max.label} makes up ${fmt((s.max.v / s.sum) * 100)}% of all ${s.name}.`);
    for (const p of s.pts) if (s.sd && s.pts.length > 4 && Math.abs(p.v - s.mean) > 2 * s.sd) observations.push(`${p.label} is unusual for ${s.name}: ${fmt(p.v)} against an average of ${fmt(s.mean)}. Worth checking.`);
  }
  if (stats.length >= 2 && body.length >= 4) {
    const [a, b] = stats, pairs = body.map((_, i) => [series[0].values[i], series[1].values[i]]).filter(([x, y]) => x !== null && y !== null);
    const mx = pairs.reduce((t, p) => t + p[0], 0) / pairs.length, my = pairs.reduce((t, p) => t + p[1], 0) / pairs.length;
    const cov = pairs.reduce((t, [x, y]) => t + (x - mx) * (y - my), 0), vx = pairs.reduce((t, [x]) => t + (x - mx) ** 2, 0), vy = pairs.reduce((t, [, y]) => t + (y - my) ** 2, 0);
    const r = cov / Math.sqrt(vx * vy || 1);
    if (Math.abs(r) > 0.7) observations.push(`${a.name} and ${b.name} move ${r > 0 ? "together" : "in opposite directions"} (correlation ${r.toFixed(2)}). That does not show one causes the other.`);
  }
  const share = series.length === 1 && !timeLike && body.length <= 8 && stats[0]?.min.v >= 0;
  return { head, body, labels, series: series.map((c) => ({ name: c.name, values: c.values.map((v) => v ?? 0) })), stats, observations, timeLike, chart: timeLike ? "line" : share ? "pie" : "bar", labelName: labelCol?.name || "Item" };
}
export { fmt };
