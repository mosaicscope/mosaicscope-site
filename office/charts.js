// Charts as SVG text, so the same picture can sit in a document, a slide or a download.
import { esc } from "./ooxml.js";
import { fmt } from "./data.js";

export const PALETTE = ["#2f6fdb", "#e8732a", "#2f9e5a", "#8a5cc2", "#d9483b", "#18a0a8", "#c2568f", "#7a8b2f"];
export function chartSVG({ type = "bar", labels, series, title = "" }, W = 800, H = 450) {
  const parts = [];
  const tag = (name, attrs, body) => parts.push(`<${name} ${Object.entries(attrs).map(([k, v]) => `${k}="${v}"`).join(" ")}${body == null ? "/>" : `>${body}</${name}>`}`);
  const text = (x, y, s, extra = {}) => tag("text", { x, y, "font-size": 15, fill: "#333", "text-anchor": "middle", ...extra }, esc(String(s).slice(0, 22)));
  tag("rect", { width: W, height: H, fill: "#fff" });
  if (title) text(W / 2, 28, title, { "font-size": 20, "font-weight": "bold" });
  const top = title ? 48 : 20;
  if (type === "pie") {
    const values = series[0].values.map((v) => Math.max(0, v)), total = values.reduce((a, b) => a + b, 0) || 1, r = (H - top - 20) / 2, cx = r + 40, cy = top + r;
    let angle = -Math.PI / 2;
    values.forEach((v, i) => {
      const next = angle + (v / total) * Math.PI * 2, p = (t) => `${(cx + r * Math.cos(t)).toFixed(1)} ${(cy + r * Math.sin(t)).toFixed(1)}`, fill = PALETTE[i % PALETTE.length];
      if (v / total > 0.999) tag("circle", { cx, cy, r, fill });
      else if (v) tag("path", { d: `M${cx} ${cy} L${p(angle)} A${r} ${r} 0 ${next - angle > Math.PI ? 1 : 0} 1 ${p(next)}Z`, fill });
      tag("rect", { x: cx + r + 40, y: top + 10 + i * 28, width: 16, height: 16, fill });
      text(cx + r + 64, top + 23 + i * 28, `${labels[i]} · ${Math.round((v / total) * 100)}%`, { "text-anchor": "start" });
      angle = next;
    });
  } else {
    const flat = series.flatMap((s) => s.values), max = Math.max(0, ...flat), min = Math.min(0, ...flat), span = max - min || 1;
    const x0 = 80, bottom = H - (series.length > 1 ? 66 : 40), y = (v) => top + ((max - v) / span) * (bottom - top), step = (W - x0 - 20) / Math.max(1, labels.length);
    for (let i = 0; i <= 4; i++) { const v = min + (span * i) / 4; tag("line", { x1: x0, x2: W - 20, y1: y(v), y2: y(v), stroke: "#e6e6e6" }); text(x0 - 8, y(v) + 5, fmt(+v.toPrecision(3)), { "text-anchor": "end", "font-size": 13 }); }
    series.forEach((s, si) => {
      const fill = PALETTE[si % PALETTE.length];
      if (type === "line") { tag("polyline", { points: s.values.map((v, i) => `${x0 + step * (i + 0.5)},${y(v)}`).join(" "), fill: "none", stroke: fill, "stroke-width": 4 }); s.values.forEach((v, i) => tag("circle", { cx: x0 + step * (i + 0.5), cy: y(v), r: 5, fill })); }
      else { const w = (step * 0.75) / series.length; s.values.forEach((v, i) => tag("rect", { x: x0 + step * i + step * 0.125 + w * si, y: Math.min(y(v), y(0)), width: w, height: Math.abs(y(v) - y(0)), fill })); }
      if (series.length > 1) { tag("rect", { x: x0 + si * 160, y: H - 22, width: 14, height: 14, fill }); text(x0 + si * 160 + 20, H - 10, s.name, { "text-anchor": "start" }); }
    });
    const every = Math.ceil(labels.length / 12);
    labels.forEach((l, i) => i % every === 0 && text(x0 + step * (i + 0.5), bottom + 24, l, { "font-size": 13 }));
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Arial, sans-serif">${parts.join("")}</svg>`;
}
// Word and PowerPoint need a bitmap. In a test without a browser the SVG is kept.
export async function chartImage(spec) {
  const svg = chartSVG(spec), url = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  if (typeof document === "undefined") return url;
  const img = new Image();
  img.src = url;
  await img.decode();
  const c = document.createElement("canvas");
  c.width = 800; c.height = 450;
  c.getContext("2d").drawImage(img, 0, 0);
  return c.toDataURL("image/png");
}
