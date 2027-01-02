// The premium charts, as SVG text: the same picture goes in a preview, a slide, a document or a download.
import { esc } from "./ooxml.js";
import { fmt } from "./data.js";
import { PALETTE } from "./charts.js";
import { showDate } from "./premium-math.js";

const W = 800, H = 450, INK = "#333333", SOFT = "#767676", GRID = "#e6e6e6", GOOD = "#2f9e5a", BAD = "#d9483b", FLAT = "#a8b0b8";
const say = (v) => fmt(+(+v).toPrecision(4));
const pc = (v) => (v > 0 ? "+" : "") + +(v * 100).toPrecision(3) + "%";
const cut = (s, n = 18) => { s = String(s ?? ""); return s.length > n ? s.slice(0, n - 1) + "…" : s; };
function pen(title, h = H) {
  const parts = [], tag = (name, a, body) => parts.push(`<${name} ${Object.entries(a).filter(([, v]) => v != null).map(([k, v]) => `${k}="${typeof v === "number" ? +v.toFixed(2) : esc(v)}"`).join(" ")}${body == null ? "/>" : `>${body}</${name}>`}`);
  const p = {
    rect: (x, y, w, hh, fill, a = {}) => tag("rect", { x, y, width: Math.max(0, w), height: Math.max(0, hh), fill, ...a }),
    line: (x1, y1, x2, y2, stroke = GRID, a = {}) => tag("line", { x1, y1, x2, y2, stroke, ...a }),
    dot: (cx, cy, r, fill, a = {}) => tag("circle", { cx, cy, r, fill, ...a }),
    path: (d, a) => tag("path", { d, fill: "none", ...a }),
    text: (x, y, s, a = {}) => tag("text", { x, y, "font-size": 14, fill: INK, "text-anchor": "middle", ...a }, esc(String(s))),
    done: () => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(title || "Chart")}" font-family="Arial, sans-serif">${parts.join("")}</svg>`,
  };
  p.rect(0, 0, W, h, "#ffffff");
  if (title) p.text(24, 32, cut(title, 70), { "font-size": 20, "font-weight": "bold", "text-anchor": "start" });
  return p;
}
const START = { "text-anchor": "start" }, END = { "text-anchor": "end" }, DIM = { fill: SOFT, "font-size": 13 };
const top = (t) => (t ? 56 : 24);
function scale(lo, hi, a, b) { if (lo === hi) { lo -= 1; hi += 1; } return (v) => a + ((v - lo) / (hi - lo)) * (b - a); }
// round numbers for an axis
export function ticks(lo, hi, n = 5) { const raw = (hi - lo || 1) / n, k = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map((m) => m * k).find((s) => s >= raw); const out = []; for (let v = Math.ceil(lo / step - 1e-9) * step; v <= hi + step * 1e-6; v += step) out.push(+v.toPrecision(12)); return out; }
const legend = (p, names, y, colours = PALETTE) => { let x = 24; names.forEach((n, i) => { p.rect(x, y - 11, 13, 13, colours[i % colours.length]); p.text(x + 19, y, cut(n, 20), { ...START, "font-size": 13 }); x += 36 + cut(n, 20).length * 7.4; }); };
const fitRows = (n, t, min = 26) => Math.max(H, t + n * min + 50);
const light = (hex) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)); return r * 0.3 + g * 0.59 + b * 0.11 > 150; };
const on = (hex) => (light(hex) ? INK : "#ffffff");

// rows: [{label, values: [..]}], names: one for each value
export const CHARTS = {
  mekko({ title, rows, names }) {
    const p = pen(title), t = top(title) + 16, b = H - 70, all = rows.reduce((s, r) => s + r.values.reduce((a, v) => a + Math.max(0, v), 0), 0) || 1;
    let x = 30;
    for (const r of rows) {
      const own = r.values.reduce((a, v) => a + Math.max(0, v), 0), w = (own / all) * (W - 60);
      let y = b;
      r.values.forEach((v, i) => { const h = own ? (Math.max(0, v) / own) * (b - t) : 0; y -= h; p.rect(x + 1, y + 1, w - 2, h - 2, PALETTE[i % PALETTE.length]); if (h > 20 && w > 44) p.text(x + w / 2, y + h / 2 + 5, Math.round((v / own) * 100) + "%", { fill: on(PALETTE[i % PALETTE.length]) }); });
      if (w > 26) { p.text(x + w / 2, b + 20, cut(r.label, Math.max(3, Math.floor(w / 8))), { "font-size": 13 }); p.text(x + w / 2, t - 6, cut(say(own), Math.floor(w / 7)), DIM); }
      x += w;
    }
    legend(p, names, H - 18);
    return p.done();
  },
  "bar-mekko"({ title, rows, names }) {
    const p = pen(title), t = top(title) + 20, b = H - 76, wide = rows.reduce((s, r) => s + Math.max(0, r.values[1]), 0) || 1, y = scale(Math.min(0, ...rows.map((r) => r.values[0])), Math.max(0, ...rows.map((r) => r.values[0])), b, t);
    let x = 30;
    rows.forEach((r, i) => { const w = (Math.max(0, r.values[1]) / wide) * (W - 60), v = r.values[0]; p.rect(x + 1, Math.min(y(v), y(0)), w - 2, Math.abs(y(v) - y(0)), PALETTE[i % PALETTE.length]); if (w > 26) { p.text(x + w / 2, Math.min(y(v), y(0)) - 6, say(v)); p.text(x + w / 2, b + 20, cut(r.label, Math.max(3, Math.floor(w / 8))), { "font-size": 13 }); } x += w; });
    p.line(30, y(0), W - 30, y(0), INK);
    p.text(W / 2, H - 18, `Height: ${cut(names[0], 24)}. Width: ${cut(names[1], 24)}.`, DIM);
    return p.done();
  },
  cagr: (d) => columns(d, "cagr"),
  difference: (d) => columns(d, "diff"),
  variance({ title, rows, names, lowGood }) {
    const p = pen(title), t = top(title) + 24, b = H - 64, step = (W - 60) / rows.length, hi = Math.max(0, ...rows.flatMap((r) => r.values.slice(0, 2))), lo = Math.min(0, ...rows.flatMap((r) => r.values.slice(0, 2))), y = scale(lo, hi, b, t + 84), g = Math.max(...rows.map((r) => Math.abs(r.values[0] - r.values[1]))) || 1;
    p.line(30, t + 40, W - 30, t + 40, SOFT);
    rows.forEach((r, i) => { const [a, plan] = r.values, x = 30 + step * i, d = a - plan, h = (Math.abs(d) / g) * 30, c = !d ? FLAT : (d > 0) !== !!lowGood ? GOOD : BAD;
      p.rect(x + step * 0.28, Math.min(y(plan), y(0)), step * 0.54, Math.abs(y(plan) - y(0)), "none", { stroke: INK, "stroke-width": 1.5 });
      p.rect(x + step * 0.16, Math.min(y(a), y(0)), step * 0.54, Math.abs(y(a) - y(0)), "#4a5560");
      p.rect(x + step * 0.3, d > 0 ? t + 40 - h : t + 40, step * 0.4, h, c);
      if (step > 34) { p.text(x + step / 2, d > 0 ? t + 34 - h : t + 54 + h, (d > 0 ? "+" : "") + say(d), { "font-size": 12, fill: d ? c : SOFT }); p.text(x + step / 2, b + 20, cut(r.label, Math.floor(step / 8)), { "font-size": 13 }); } });
    p.line(30, y(0), W - 30, y(0), INK);
    p.text(W / 2, H - 16, `Solid: ${cut(names[0], 20)}. Outline: ${cut(names[1], 20)}. Top: the gap between them.`, DIM);
    return p.done();
  },
  lollipop({ title, rows }) {
    const t = top(title), h = fitRows(rows.length, t), p = pen(title, h), step = (h - t - 24) / rows.length, v = rows.map((r) => r.values[0]), x = scale(Math.min(0, ...v), Math.max(0, ...v), 190, W - 80);
    rows.forEach((r, i) => { const y = t + step * (i + 0.5); p.text(178, y + 5, cut(r.label, 22), END); p.line(x(0), y, x(r.values[0]), y, PALETTE[0], { "stroke-width": 3 }); p.dot(x(r.values[0]), y, 8, PALETTE[0]); p.text(x(r.values[0]) + (r.values[0] < 0 ? -14 : 14), y + 5, say(r.values[0]), r.values[0] < 0 ? END : START); });
    p.line(x(0), t, x(0), h - 24, SOFT);
    return p.done();
  },
  hills({ title, rows, names }) {
    const p = pen(title), t = top(title) + 10, b = H - 64, all = rows.flatMap((r) => r.values.slice(0, 2)), y = scale(Math.min(...all), Math.max(...all), b, t), x = scale(0, Math.max(1, rows.length - 1), 70, W - 30);
    for (const v of ticks(Math.min(...all), Math.max(...all))) { p.line(70, y(v), W - 30, y(v)); p.text(62, y(v) + 5, say(v), { ...END, ...DIM }); }
    for (let i = 1; i < rows.length; i++) { const [a0, b0] = rows[i - 1].values, [a1, b1] = rows[i].values, d0 = a0 - b0, d1 = a1 - b1, part = (i0, u0, v0, i1, u1, v1, good) => p.path(`M${x(i0)} ${y(u0)}L${x(i1)} ${y(u1)}L${x(i1)} ${y(v1)}L${x(i0)} ${y(v0)}Z`, { fill: good ? GOOD : BAD, "fill-opacity": 0.35 });
      if (d0 * d1 < 0) { const k = d0 / (d0 - d1), m = a0 + k * (a1 - a0); part(i - 1, a0, b0, i - 1 + k, m, m, d0 > 0); part(i - 1 + k, m, m, i, a1, b1, d1 > 0); } else part(i - 1, a0, b0, i, a1, b1, d0 + d1 >= 0); }
    [1, 0].forEach((k) => p.path("M" + rows.map((r, i) => `${x(i).toFixed(1)} ${y(r.values[k]).toFixed(1)}`).join("L"), { stroke: k ? FLAT : INK, "stroke-width": 3, "stroke-dasharray": k ? "7 5" : null }));
    label(p, rows, x, b);
    p.text(W / 2, H - 14, `Solid: ${cut(names[0], 20)}. Dashed: ${cut(names[1], 20)}. Green where the first is higher.`, DIM);
    return p.done();
  },
  multiples({ title, rows, names }) {
    const n = names.length, cols = Math.ceil(Math.sqrt(n * 1.4)), lines = Math.ceil(n / cols), t = top(title), h = Math.max(H, t + lines * 130 + 20), p = pen(title, h), w = (W - 48) / cols, hh = (h - t - 20) / lines, all = rows.flatMap((r) => r.values), lo = Math.min(0, ...all), hi = Math.max(0, ...all);
    names.forEach((name, k) => { const x0 = 24 + (k % cols) * w, y0 = t + Math.floor(k / cols) * hh, y = scale(lo, hi, y0 + hh - 16, y0 + 30), x = scale(0, Math.max(1, rows.length - 1), x0 + 8, x0 + w - 44), last = rows.at(-1).values[k];
      p.text(x0 + 8, y0 + 18, cut(name, Math.floor(w / 9)), { ...START, "font-weight": "bold" }); p.line(x0 + 8, y(0), x0 + w - 44, y(0), GRID);
      p.path("M" + rows.map((r, i) => `${x(i).toFixed(1)} ${y(r.values[k]).toFixed(1)}`).join("L"), { stroke: PALETTE[0], "stroke-width": 2.5 }); p.dot(x(rows.length - 1), y(last), 4, PALETTE[0]); p.text(x(rows.length - 1) + 8, y(last) + 4, say(last), { ...START, "font-size": 12 }); });
    return p.done();
  },
  // links: [{from, to, value}]
  sankey({ title, links }) {
    const nodes = new Map(), node = (n) => nodes.get(n) || nodes.set(n, { n, in: 0, out: 0, level: 0, at: 0, taken: 0 }).get(n);
    links = links.filter((l) => l.value > 0 && l.from !== l.to);
    for (const l of links) { node(l.from).out += l.value; node(l.to).in += l.value; }
    for (let pass = 0; ; pass++) { let moved = false; for (const l of links) if (node(l.to).level <= node(l.from).level) { node(l.to).level = node(l.from).level + 1; moved = true; } if (!moved) break; if (pass > nodes.size) throw new Error("The flow goes round in a circle. Check the From and To columns."); }
    const list = [...nodes.values()], depth = Math.max(...list.map((n) => n.level)), levels = Array.from({ length: depth + 1 }, (_, i) => list.filter((n) => n.level === i)), size = (n) => Math.max(n.in, n.out), h = Math.max(H, Math.max(...levels.map((l) => l.length)) * 34 + 90), t = top(title), p = pen(title, h);
    const k = Math.min(...levels.map((l) => (h - t - 24 - (l.length - 1) * 14) / l.reduce((a, n) => a + size(n), 0))), x = (l) => 24 + (l * (W - 48 - 16)) / Math.max(1, depth);
    levels.forEach((l) => { let y = t; for (const n of l) { n.y = y; y += size(n) * k + 14; n.colour = PALETTE[list.indexOf(n) % PALETTE.length]; } });
    for (const l of [...links].sort((a, b) => node(a.from).y - node(b.from).y || node(a.to).y - node(b.to).y)) { const a = node(l.from), b = node(l.to), w = l.value * k, y0 = a.y + a.at + w / 2, y1 = b.y + b.taken + w / 2, x0 = x(a.level) + 16, x1 = x(b.level), m = (x0 + x1) / 2; a.at += w; b.taken += w; p.path(`M${x0} ${y0}C${m} ${y0} ${m} ${y1} ${x1} ${y1}`, { stroke: a.colour, "stroke-width": Math.max(1, w), "stroke-opacity": 0.35 }); }
    for (const n of list) { const last = n.level === depth && depth; p.rect(x(n.level), n.y, 16, size(n) * k, n.colour); p.text(x(n.level) + (last ? -6 : 22), n.y + (size(n) * k) / 2 + 5, `${cut(n.n, 20)} · ${say(size(n))}`, { ...(last ? END : START), "font-size": 13 }); }
    return p.done();
  },
  // tasks: [{name, start, end, done, critical, was}] with date serials; end is the last day
  gantt({ title, tasks, today }) {
    const t = top(title) + 26, h = Math.max(260, t + tasks.length * 30 + 30), p = pen(title, h), lo = Math.min(...tasks.flatMap((k) => [k.start, k.was?.[0] ?? k.start])), hi = Math.max(...tasks.flatMap((k) => [k.end, k.was?.[1] ?? k.end])) + 1, x = scale(lo, hi, 200, W - 24), step = [1, 2, 7, 14, 28, 61, 91, 182, 365, 730].find((s) => (hi - lo) / s <= 9) || 1825;
    for (let d = lo; d <= hi; d += step) { p.line(x(d), t - 6, x(d), h - 20); if (x(d) < W - 50) p.text(x(d) + 3, t - 12, showDate(d).slice(step > 300 ? 0 : 5, step > 300 ? 4 : 10), { ...START, ...DIM }); }
    tasks.forEach((k, i) => { const y = t + i * 30, c = k.critical ? BAD : PALETTE[0]; p.text(190, y + 18, cut(k.name, 24), END); if (k.was) p.rect(x(k.was[0]), y + 21, x(k.was[1] + 1) - x(k.was[0]), 5, FLAT);
      if (k.end < k.start || k.milestone) p.path(`M${x(k.start)} ${y + 3}l9 9l-9 9l-9 -9Z`, { fill: c }); else { p.rect(x(k.start), y + 4, x(k.end + 1) - x(k.start), 16, c, { rx: 3, "fill-opacity": k.done != null ? 0.45 : 1 }); if (k.done) p.rect(x(k.start), y + 4, (x(k.end + 1) - x(k.start)) * Math.min(1, k.done), 16, c, { rx: 3 }); } });
    if (today > lo && today < hi) p.line(x(today), t - 6, x(today), h - 20, BAD, { "stroke-dasharray": "4 4", "stroke-width": 2 });
    return p.done();
  },
  bullet({ title, rows, names }) {
    const t = top(title), h = Math.max(200, t + rows.length * 64 + 36), p = pen(title, h);
    rows.forEach((r, i) => { const [v, goal] = r.values, max = Math.max(v, goal) * 1.15 || 1, x = scale(0, max, 200, W - 90), y = t + i * 64; p.text(188, y + 28, cut(r.label, 24), END); [[1, "#eceff2"], [0.9, "#d5dae0"], [0.7, "#bcc4cc"]].forEach(([k, c]) => p.rect(x(0), y + 6, Math.min(x(max), x(k === 1 ? max : goal * k)) - x(0), 34, c)); p.rect(x(0), y + 16, x(Math.max(0, v)) - x(0), 14, v >= goal ? GOOD : PALETTE[0]); p.rect(x(goal) - 2, y + 2, 4, 42, INK); p.text(W - 82, y + 28, goal ? Math.round((v / goal) * 100) + "%" : "", START); });
    p.text(W / 2, h - 12, `Bar: ${cut(names[0], 20)}. Line: ${cut(names[1], 20)}. Shading changes at 70% and 90% of it.`, DIM);
    return p.done();
  },
  slope({ title, rows, names }) {
    const p = pen(title, Math.max(H, rows.length * 18 + 110)), h = Math.max(H, rows.length * 18 + 110), t = top(title) + 24, all = rows.flatMap((r) => r.values.slice(0, 2)), y = scale(Math.min(...all), Math.max(...all), h - 30, t + 8), at = (k) => { const s = rows.map((r, i) => ({ i, y: y(r.values[k]) })).sort((a, b) => a.y - b.y); for (let i = 1; i < s.length; i++) s[i].y = Math.max(s[i].y, s[i - 1].y + 16); return Object.fromEntries(s.map((q) => [q.i, q.y])); }, L = at(0), R = at(1);
    p.text(270, t - 8, cut(names[0], 24), { "font-weight": "bold" }); p.text(530, t - 8, cut(names[1], 24), { "font-weight": "bold" });
    rows.forEach((r, i) => { const [a, b] = r.values, c = b > a ? GOOD : b < a ? BAD : SOFT; p.line(270, y(a), 530, y(b), c, { "stroke-width": 2.5 }); p.dot(270, y(a), 5, c); p.dot(530, y(b), 5, c); p.text(256, L[i] + 5, `${cut(r.label, 20)} ${say(a)}`, { ...END, "font-size": 13 }); p.text(544, R[i] + 5, `${say(b)}${a ? " (" + pc((b - a) / Math.abs(a)) + ")" : ""}`, { ...START, "font-size": 13 }); });
    return p.done();
  },
  butterfly({ title, rows, names }) {
    const t = top(title) + 24, h = fitRows(rows.length, t), p = pen(title, h), step = (h - t - 20) / rows.length, max = Math.max(...rows.flatMap((r) => r.values.slice(0, 2).map(Math.abs))) || 1, k = 250 / max;
    p.text(310, t - 8, cut(names[0], 24), { ...END, "font-weight": "bold" }); p.text(490, t - 8, cut(names[1], 24), { ...START, "font-weight": "bold" });
    rows.forEach((r, i) => { const y = t + step * i, [a, b] = r.values.map(Math.abs), m = y + step / 2 + 5; p.rect(315 - a * k, y + 3, a * k, step - 6, PALETTE[0]); p.rect(485, y + 3, b * k, step - 6, PALETTE[1]); p.text(400, m, cut(r.label, 19), { "font-size": 13 }); p.text(309 - a * k, m, say(a), { ...END, "font-size": 12 }); p.text(491 + b * k, m, say(b), { ...START, "font-size": 12 }); });
    return p.done();
  },
  dumbbell({ title, rows, names }) {
    const t = top(title) + 14, h = fitRows(rows.length, t + 20, 28), p = pen(title, h), step = (h - t - 50) / rows.length, all = rows.flatMap((r) => r.values.slice(0, 2)), x = scale(Math.min(...all), Math.max(...all), 240, W - 80);
    rows.forEach((r, i) => { const y = t + step * (i + 0.5), [a, b] = r.values; p.text(178, y + 5, cut(r.label, 22), END); p.line(x(a), y, x(b), y, FLAT, { "stroke-width": 5 }); p.dot(x(a), y, 8, PALETTE[0]); p.dot(x(b), y, 8, PALETTE[1]); p.text(x(Math.min(a, b)) - 13, y + 5, say(Math.min(a, b)), { ...END, "font-size": 12 }); p.text(x(Math.max(a, b)) + 13, y + 5, say(Math.max(a, b)), { ...START, "font-size": 12 }); });
    legend(p, names.slice(0, 2), h - 14);
    return p.done();
  },
  /* pictures for the other tools */
  points({ title, points, xName, yName, lines = [], groups }) {
    const p = pen(title), t = top(title), xs = points.map((q) => q[0]), ys = [...points.map((q) => q[1]), ...lines.map((l) => l.y)], pad = (a, b) => (b - a || 1) * 0.06, [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)], x = scale(x0 - pad(x0, x1), x1 + pad(x0, x1), 70, W - 30), y = scale(y0 - pad(y0, y1), y1 + pad(y0, y1), H - 56, t);
    for (const v of ticks(y0, y1)) { p.line(70, y(v), W - 30, y(v)); p.text(62, y(v) + 5, say(v), { ...END, ...DIM }); }
    for (const v of ticks(x0, x1)) p.text(x(v), H - 36, say(v), DIM);
    for (const l of lines) { p.line(70, y(l.y), W - 30, y(l.y), BAD, { "stroke-dasharray": "6 5", "stroke-width": 1.5 }); p.text(W - 34, y(l.y) - 5, l.name, { ...END, "font-size": 12, fill: BAD }); }
    const used = [];
    points.forEach((q, i) => { p.dot(x(q[0]), y(q[1]), 5, PALETTE[(groups?.[i] ?? 0) % PALETTE.length], { "fill-opacity": 0.8 }); if (!q[2] || points.length > 30) return; const name = cut(q[2], 14), n = name.length * 6.2, px = x(q[0]), py = y(q[1]) + 4, left = px + 8 + n > W - 4, a = left ? px - 8 - n : px + 8; if (used.some(([b, c, e]) => a < c && a + n > b && Math.abs(py - e) < 11)) return; used.push([a, a + n, py]); p.text(left ? px - 8 : px + 8, py, name, { ...(left ? END : START), "font-size": 11 }); });
    p.text((W + 40) / 2, H - 14, xName, DIM); p.text(0, 0, yName, { ...DIM, transform: `translate(18 ${H / 2}) rotate(-90)` });
    return p.done();
  },
  // series: [{name, points: [[x,y]..], step, dash}]
  curves({ title, series, xName, percent, marks = [], diagonal }) {
    const p = pen(title), t = top(title), all = series.flatMap((s) => s.points).filter((q) => q.every(Number.isFinite)), ys = all.map((q) => q[1]), x0 = Math.min(...all.map((q) => q[0])), x1 = Math.max(...all.map((q) => q[0])), lo = percent ? 0 : Math.min(...ys), hi = percent ? 1 : Math.max(...ys), x = scale(x0, x1, 70, W - 30), y = scale(lo, hi, H - 76, t);
    for (const v of ticks(lo, hi)) { p.line(70, y(v), W - 30, y(v)); p.text(62, y(v) + 5, percent ? Math.round(v * 100) + "%" : say(v), { ...END, ...DIM }); }
    for (const v of ticks(x0, x1)) p.text(x(v), H - 56, diagonal ? Math.round(v * 100) + "%" : say(v), DIM);
    if (diagonal) p.line(x(0), y(0), x(1), y(1), FLAT, { "stroke-dasharray": "5 5" });
    for (const m of marks) { p.line(x(m.x), t, x(m.x), H - 76, SOFT, { "stroke-dasharray": "4 4" }); const left = x(m.x) + 10 + m.name.length * 6.5 > W; p.text(x(m.x) + (left ? -5 : 5), t + 12 + (m.row || 0) * 16, m.name, { ...(left ? END : START), "font-size": 12 }); }
    series.forEach((s, i) => p.path("M" + s.points.map((q, k) => `${s.step && k ? `${x(q[0]).toFixed(1)} ${y(s.points[k - 1][1]).toFixed(1)}L` : ""}${x(q[0]).toFixed(1)} ${y(q[1]).toFixed(1)}`).join("L"), { stroke: PALETTE[i % PALETTE.length], "stroke-width": 3, "stroke-dasharray": s.dash ? "6 5" : null }));
    p.text((W + 40) / 2, H - 38, xName, DIM);
    legend(p, series.map((s) => s.name), H - 12);
    return p.done();
  },
  control({ title, v, centre, low, high, signals, labels }) {
    const p = pen(title), t = top(title) + 6, at = (k, i) => (Array.isArray(k) ? k[i] : k), all = v.flatMap((q, i) => [q, at(low, i), at(high, i)]), y = scale(Math.min(...all), Math.max(...all), H - 46, t), x = scale(0, Math.max(1, v.length - 1), 84, W - 96), bad = new Set(signals.map((s) => s.i));
    p.line(84, y(centre), W - 96, y(centre), GOOD, { "stroke-width": 2 }); p.text(W - 90, y(centre) + 5, say(centre), { ...START, "font-size": 12 });
    for (const k of [low, high]) { p.path("M" + v.map((_, i) => `${x(i).toFixed(1)} ${y(at(k, i)).toFixed(1)}`).join("L"), { stroke: BAD, "stroke-dasharray": "7 5", "stroke-width": 2 }); p.text(W - 90, y(at(k, v.length - 1)) + 5, say(at(k, v.length - 1)), { ...START, "font-size": 12 }); }
    for (const q of ticks(Math.min(...all), Math.max(...all))) p.text(74, y(q) + 5, say(q), { ...END, ...DIM });
    p.path("M" + v.map((q, i) => `${x(i).toFixed(1)} ${y(q).toFixed(1)}`).join("L"), { stroke: PALETTE[0], "stroke-width": 2 });
    v.forEach((q, i) => p.dot(x(i), y(q), bad.has(i) ? 7 : 4, bad.has(i) ? BAD : PALETTE[0]));
    label(p, v.map((_, i) => ({ label: labels?.[i] ?? i + 1 })), x, H - 46);
    return p.done();
  },
  histogram({ title, values, marks = [] }) {
    const p = pen(title), t = top(title) + 36, all = [...values, ...marks.map((m) => m.x)], lo = Math.min(...all), hi = Math.max(...all), n = Math.min(30, Math.max(5, Math.ceil(Math.sqrt(values.length)))), w = (hi - lo) / n || 1, bins = Array(n).fill(0);
    for (const v of values) bins[Math.min(n - 1, Math.floor((v - lo) / w))]++;
    const x = scale(lo, lo + w * n, 40, W - 40), y = scale(0, Math.max(...bins), H - 46, t);
    bins.forEach((b, i) => p.rect(x(lo + w * i) + 1, y(b), x(lo + w) - x(lo) - 2, y(0) - y(b), PALETTE[0]));
    for (const v of ticks(lo, lo + w * n, 8)) p.text(x(v), H - 24, say(v), DIM);
    const ends = [-Infinity, -Infinity];
    for (const m of [...marks].sort((a, b) => a.x - b.x)) { const half = m.name.length * 3.4, c = Math.min(W - 8 - half, Math.max(8 + half, x(m.x))), row = c - half > ends[0] + 6 ? 0 : 1; ends[row] = c + half; p.line(x(m.x), t - 8, x(m.x), H - 46, BAD, { "stroke-width": 2, "stroke-dasharray": "6 4" }); p.text(c, t - 12 - row * 16, m.name, { "font-size": 12, fill: BAD }); }
    return p.done();
  },
  // rows: [{label, low, high}] around a middle
  tornado({ title, rows, middle }) {
    const t = top(title) + 10, h = fitRows(rows.length, t, 34), p = pen(title, h), step = Math.min(54, (h - t - 30) / rows.length), all = [middle, ...rows.flatMap((r) => [r.low, r.high])], x = scale(Math.min(...all), Math.max(...all), 300, W - 90);
    rows.forEach((r, i) => { const y = t + i * step; p.text(226, y + step / 2 + 5, cut(r.label, 28), END); [[r.low, PALETTE[1]], [r.high, PALETTE[0]]].forEach(([v, c]) => { p.rect(Math.min(x(middle), x(v)), y + 4, Math.abs(x(v) - x(middle)), step - 8, c, { "fill-opacity": 0.9 }); p.text(x(v) + (v < middle ? -6 : 6), y + step / 2 + 5, say(v), { ...(v < middle ? END : START), "font-size": 12 }); }); });
    p.line(x(middle), t, x(middle), t + step * rows.length, INK); p.text(x(middle), t + step * rows.length + 18, say(middle), { "font-size": 12 });
    return p.done();
  },
  tree({ title, joins, labels }) {
    const n = labels.length, t = top(title), h = Math.max(260, t + n * 20 + 30), p = pen(title, h), by = new Map(joins.map((j) => [j.id, j])), x = scale(0, joins.at(-1).height, 620, 40);
    let at = 0;
    const walk = (id) => { const j = by.get(id); if (!j) { const y = t + 10 + at++ * ((h - t - 30) / n); p.text(630, y + 4, cut(labels[id], 22), { ...START, "font-size": 12 }); return { x: 620, y }; } const a = walk(j.a), b = walk(j.b), q = x(j.height); p.path(`M${a.x} ${a.y}H${q}V${b.y}H${b.x}`, { stroke: PALETTE[0], "stroke-width": 1.8 }); return { x: q, y: (a.y + b.y) / 2 }; };
    walk(joins.at(-1).id);
    return p.done();
  },
};
function label(p, rows, x, b) { const every = Math.ceil(rows.length / 12); rows.forEach((r, i) => i % every === 0 && p.text(x(i), b + 20, cut(r.label, 9), { "font-size": 13 })); }
function columns({ title, rows, years }, kind) {
  const p = pen(title), t = top(title) + 66, b = H - 50, v = rows.map((r) => r.values[0]), y = scale(Math.min(0, ...v), Math.max(0, ...v), b, t), step = (W - 130) / rows.length, mid = (i) => 30 + step * (i + 0.5), a = v[0], z = v.at(-1);
  rows.forEach((r, i) => { p.rect(mid(i) - step * 0.34, Math.min(y(v[i]), y(0)), step * 0.68, Math.abs(y(v[i]) - y(0)), PALETTE[0]); if (step > 30) { p.text(mid(i), Math.min(y(v[i]), y(0)) - 7, say(v[i]), { "font-size": 13 }); p.text(mid(i), b + 22, cut(r.label, Math.floor(step / 8)), { "font-size": 13 }); } });
  p.line(30, y(0), W - 100, y(0), INK);
  const badge = (x, yy, s) => { const w = s.length * 8.4 + 22; p.rect(x - w / 2, yy - 15, w, 30, "#ffffff", { rx: 15, stroke: INK, "stroke-width": 1.5 }); p.text(x, yy + 5, s, { "font-weight": "bold" }); };
  if (kind === "cagr") {
    const n = years || rows.length - 1, g = a > 0 && z > 0 ? (z / a) ** (1 / n) - 1 : null, yy = t - 42;
    p.path(`M${mid(0)} ${y(a) - 26}V${yy}H${mid(rows.length - 1)}V${y(z) - 26}`, { stroke: INK, "stroke-width": 1.5 }); p.path(`M${mid(rows.length - 1) - 5} ${y(z) - 33}l5 8l5 -8`, { stroke: INK, "stroke-width": 1.5 });
    badge((mid(0) + mid(rows.length - 1)) / 2, yy, g == null ? "needs two positive ends" : `${pc(g)} a year`);
  } else {
    const x = W - 62;
    p.line(mid(0) + step * 0.34, y(a), x, y(a), SOFT, { "stroke-dasharray": "5 4" }); p.line(mid(rows.length - 1) + step * 0.34, y(z), x, y(z), SOFT, { "stroke-dasharray": "5 4" });
    p.line(x, y(a), x, y(z), INK, { "stroke-width": 2 }); const d = y(z) < y(a) ? 1 : -1; p.path(`M${x - 5} ${y(z) + 8 * d}L${x} ${y(z)}L${x + 5} ${y(z) + 8 * d}`, { stroke: INK, "stroke-width": 2 });
    badge(x - 6, (y(a) + y(z)) / 2, a ? pc((z - a) / Math.abs(a)) : (z > a ? "+" : "") + say(z - a));
  }
  return p.done();
}
// a picture other files can hold
export async function svgToPng(svg, k = 2) {
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.width * k; c.height = img.height * k;
  c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
  return { url: c.toDataURL("image/png"), w: img.width, h: img.height };
}
