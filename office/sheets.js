// Mosaic Sheets: the spreadsheet.
import { el, btn, pick, color, group, ask, download, history } from "./ui.js";
import { evaluator, format, addr, parseAddr, colName, shiftFormula, moveFormula, literal, FUNCTION_NAMES, fromSerial } from "./formula.js";
import { toXlsx } from "./ooxml.js";
import { pivot, ruleStyle, inRange, runMacro } from "./sheetx.js";
import { show } from "./tools.js";
import { sheetExtras } from "./sheet-extras.js";

const MAX_R = 2000, MAX_C = 52;

export function mountSheets({ doc, view, ribbon, changed }) {
  let book = doc.data;
  book.sheets ||= [{ name: "Sheet1", cells: {} }];
  book.active = Math.min(book.active || 0, book.sheets.length - 1);
  let value = evaluator(book), cur = { c: 0, r: 0 }, anchor = { c: 0, r: 0 }, editing = null, clip = null, rows = 0, cols = 0, tds = [];
  const sheet = () => book.sheets[book.active];
  const cellAt = (a) => sheet().cells[a];

  const ref = el("input", { className: "ref", "aria-label": "Cell address", onchange: () => { const m = /^([A-Z]+\d+)(?::([A-Z]+\d+))?$/.exec(ref.value.toUpperCase().trim()); if (m) { const a = parseAddr(m[1]), b = parseAddr(m[2] || m[1]); ensure(b.r, b.c); anchor = a; cur = b; paint(); wrap.focus(); } } });
  const bar = el("input", { className: "formula", "aria-label": "Formula", list: "functions", placeholder: "Value or =formula", spellcheck: false });
  const table = el("table", { className: "grid" });
  const charts = el("div");
  const wrap = el("div", { className: "gridwrap", tabIndex: 0 }, table, charts);
  const tabs = el("div", { className: "tabs" }), sum = el("span");

  const range = () => ({ c1: Math.min(cur.c, anchor.c), c2: Math.max(cur.c, anchor.c), r1: Math.min(cur.r, anchor.r), r2: Math.max(cur.r, anchor.r) });
  const each = (fn) => { const g = range(); for (let r = g.r1; r <= g.r2; r++) for (let c = g.c1; c <= g.c2; c++) fn(addr(c, r), c, r); };
  const set = (a, v, s) => {
    const old = cellAt(a);
    const style = s === undefined ? old?.s : s;
    if (v === "" && !(style && Object.keys(style).length)) delete sheet().cells[a];
    else sheet().cells[a] = style && Object.keys(style).length ? { v, s: style } : { v };
  };
  const hist = history(() => book, (data) => { Object.assign(book, data); book.active = Math.min(book.active, book.sheets.length - 1); value = evaluator(book); build(); changed(); });
  const commit = () => { value = evaluator(book); hist.push(); paint(); changed(); };

  function build() {
    let maxR = 0, maxC = 0;
    for (const a of Object.keys(sheet().cells)) { const p = parseAddr(a); maxR = Math.max(maxR, p.r); maxC = Math.max(maxC, p.c); }
    rows = Math.max(100, maxR + 20); cols = Math.max(26, maxC + 3);
    const width = (c) => (sheet().widths?.[c] || 100) + "px";
    const colEls = [el("col", { style: "width:46px" }), ...Array.from({ length: cols }, (_, c) => { const x = el("col"); x.style.width = width(c); return x; })];
    const head = el("tr", {}, el("th"), Array.from({ length: cols }, (_, c) => {
      const grip = el("span", { className: "colsize", onmousedown: (e) => {
        e.preventDefault(); e.stopPropagation();
        const start = e.clientX, w = sheet().widths?.[c] || 100;
        const move = (m) => { (sheet().widths ||= {})[c] = Math.max(30, w + m.clientX - start); colEls[c + 1].style.width = width(c); sizeTable(); };
        addEventListener("mousemove", move);
        addEventListener("mouseup", () => { removeEventListener("mousemove", move); hist.push(); changed(); }, { once: true });
      } });
      return el("th", { onmousedown: () => { anchor = { c, r: 0 }; cur = { c, r: rows - 1 }; paint(); } }, colName(c), grip);
    }));
    tds = [];
    const body = el("tbody", {}, Array.from({ length: rows }, (_, r) => {
      tds.push(Array.from({ length: cols }, (_, c) => { const d = el("td"); d.dataset.c = c; d.dataset.r = r; return d; }));
      return el("tr", {}, el("th", { onmousedown: () => { anchor = { c: 0, r }; cur = { c: cols - 1, r }; paint(); } }, String(r + 1)), tds[r]);
    }));
    const sizeTable = () => (table.style.width = 46 + Array.from({ length: cols }, (_, c) => sheet().widths?.[c] || 100).reduce((a, b) => a + b, 0) + "px");
    table.replaceChildren(el("colgroup", {}, colEls), el("thead", {}, head), body);
    sizeTable();
    cur.r = Math.min(cur.r, rows - 1); cur.c = Math.min(cur.c, cols - 1); anchor = { ...cur };
    drawTabs();
    drawCharts();
    paint();
  }
  const ensure = (r, c) => { if (r >= rows || c >= cols) { if (!sheet().cells[addr(c, r)]) sheet().cells[addr(c, r)] = { v: "" }; build(); } };

  function paint() {
    const g = range(), merges = (sheet().merges || []).map((m) => m.split(":").map(parseAddr));
    const tint = ruleStyle(sheet().rules || [], (a) => (sheet().cells[a] ? value(book.active, a) : null));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const td = tds[r][c];
      if (editing?.td === td) continue;
      const a = addr(c, r), cell = sheet().cells[a], s = cell?.s || {};
      const v = cell ? value(book.active, a) : null;
      td.textContent = cell ? format(v, s.fmt) : "";
      td.className = (typeof v === "number" ? "num " : "") + (r >= g.r1 && r <= g.r2 && c >= g.c1 && c <= g.c2 ? "sel " : "") + (r === cur.r && c === cur.c ? "cur" : "");
      const st = td.style;
      st.fontWeight = s.b ? "bold" : ""; st.fontStyle = s.i ? "italic" : ""; st.textDecoration = s.u ? "underline" : "";
      st.color = s.color || ""; st.background = s.bg || ""; st.textAlign = s.align || "";
      const extra = tint(a, c, r);
      if (extra) Object.assign(st, extra);
      const m = merges.find(([x, y]) => inRange(c, r, x, y));
      td.colSpan = m && m[0].c === c && m[0].r === r ? m[1].c - c + 1 : 1;
      td.rowSpan = m && m[0].c === c && m[0].r === r ? m[1].r - r + 1 : 1;
      td.hidden = !!m && !(m[0].c === c && m[0].r === r);
    }
    ref.value = addr(cur.c, cur.r) + (g.c1 !== g.c2 || g.r1 !== g.r2 ? "" : "");
    if (document.activeElement !== bar) bar.value = cellAt(addr(cur.c, cur.r))?.v ?? "";
    const picked = [];
    each((a) => { const v = cellAt(a) && value(book.active, a); if (typeof v === "number") picked.push(v); });
    const total = picked.reduce((x, y) => x + y, 0);
    sum.textContent = picked.length > 1 ? `Sum ${format(total)} · Average ${format(total / picked.length)} · Count ${picked.length}` : "";
    for (const c of charts.children) c.draw();
  }

  function move(dc, dr, extend) {
    cur = { c: Math.max(0, Math.min(cols - 1, cur.c + dc)), r: Math.max(0, Math.min(MAX_R - 1, cur.r + dr)) };
    if (!extend) anchor = { ...cur };
    ensure(cur.r, cur.c);
    paint();
    tds[cur.r][cur.c].scrollIntoView({ block: "nearest", inline: "nearest" });
  }
  function edit(initial) {
    const td = tds[cur.r][cur.c], a = addr(cur.c, cur.r);
    const input = el("input", { value: initial ?? cellAt(a)?.v ?? "", "aria-label": "Edit " + a, list: "functions" });
    editing = { td, input, a };
    td.replaceChildren(input);
    input.focus();
    input.addEventListener("input", () => (bar.value = input.value));
    input.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Escape") { editing = null; paint(); wrap.focus(); }
      if (e.key === "Enter" || e.key === "Tab") { e.preventDefault(); finish(); move(e.key === "Tab" ? (e.shiftKey ? -1 : 1) : 0, e.key === "Enter" ? (e.shiftKey ? -1 : 1) : 0); wrap.focus(); }
    });
    input.addEventListener("blur", () => finish());
  }
  function finish() {
    if (!editing) return;
    const { a, input } = editing;
    editing = null;
    if (input.value !== (cellAt(a)?.v ?? "")) { set(a, input.value); commit(); } else paint();
  }

  table.addEventListener("mousedown", (e) => {
    const td = e.target.closest("td");
    if (!td || editing?.td === td) return;
    e.preventDefault();
    finish();
    cur = { c: +td.dataset.c, r: +td.dataset.r };
    if (!e.shiftKey) anchor = { ...cur };
    paint();
    wrap.focus({ preventScroll: true });
    const over = (m) => { const t = m.target.closest?.("td"); if (t) { cur = { c: +t.dataset.c, r: +t.dataset.r }; paint(); } };
    table.addEventListener("mouseover", over);
    addEventListener("mouseup", () => table.removeEventListener("mouseover", over), { once: true });
  });
  table.addEventListener("dblclick", (e) => { if (e.target.closest("td") && !editing) edit(); });

  wrap.addEventListener("keydown", (e) => {
    if (editing || e.target !== wrap) return;
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
    const arrows = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
    if (arrows[e.key]) { e.preventDefault(); move(...arrows[e.key], e.shiftKey); }
    else if (e.key === "Enter") { e.preventDefault(); move(0, 1); }
    else if (e.key === "Tab") { e.preventDefault(); move(e.shiftKey ? -1 : 1, 0); }
    else if (e.key === "F2") { e.preventDefault(); edit(); }
    else if (e.key === "Delete" || e.key === "Backspace") { e.preventDefault(); each((a) => cellAt(a) && set(a, "")); commit(); }
    else if (mod && k === "z") { e.preventDefault(); e.shiftKey ? hist.redo() : hist.undo(); }
    else if (mod && k === "y") { e.preventDefault(); hist.redo(); }
    else if (mod && ["b", "i", "u"].includes(k)) { e.preventDefault(); toggle(k); }
    else if (mod && k === "a") { e.preventDefault(); anchor = { c: 0, r: 0 }; cur = { c: cols - 1, r: rows - 1 }; paint(); }
    else if (mod && k === "d") { e.preventDefault(); fill("down"); }
    else if (mod && k === "r") { e.preventDefault(); fill("right"); }
    else if (e.key.length === 1 && !mod) { e.preventDefault(); edit(e.key); }
  });

  const copyText = () => {
    const g = range(), out = [];
    clip = { g, cells: [] };
    for (let r = g.r1; r <= g.r2; r++) {
      const line = [], keep = [];
      for (let c = g.c1; c <= g.c2; c++) { const cell = cellAt(addr(c, r)); line.push(cell ? format(value(book.active, addr(c, r)), cell.s?.fmt) : ""); keep.push(cell ? structuredClone(cell) : { v: "" }); }
      out.push(line.join("\t")); clip.cells.push(keep);
    }
    return (clip.text = out.join("\n"));
  };
  wrap.addEventListener("copy", (e) => { if (e.target !== wrap) return; e.preventDefault(); e.clipboardData.setData("text/plain", copyText()); });
  wrap.addEventListener("cut", (e) => { if (e.target !== wrap) return; e.preventDefault(); e.clipboardData.setData("text/plain", copyText()); each((a) => delete sheet().cells[a]); commit(); });
  wrap.addEventListener("paste", (e) => {
    if (e.target !== wrap) return;
    e.preventDefault();
    const text = e.clipboardData.getData("text/plain").replace(/\r/g, "").replace(/\n$/, "");
    const g = range();
    if (clip && text === clip.text) {
      const h = clip.cells.length, w = clip.cells[0].length;
      const H = Math.max(h, g.r2 - g.r1 + 1), W = Math.max(w, g.c2 - g.c1 + 1);
      for (let r = 0; r < H; r++) for (let c = 0; c < W; c++) {
        const src = clip.cells[r % h][c % w];
        set(addr(g.c1 + c, g.r1 + r), shiftFormula(src.v, g.c1 + c - (clip.g.c1 + (c % w)), g.r1 + r - (clip.g.r1 + (r % h))), src.s ? { ...src.s } : null);
      }
    } else text.split("\n").slice(0, MAX_R).forEach((line, r) => line.split("\t").slice(0, MAX_C).forEach((v, c) => set(addr(g.c1 + c, g.r1 + r), v)));
    value = evaluator(book); hist.push(); build(); changed();
  });

  bar.addEventListener("keydown", (e) => {
    if (e.key === "Enter") { e.preventDefault(); set(addr(cur.c, cur.r), bar.value); commit(); wrap.focus(); move(0, 1); }
    if (e.key === "Escape") { bar.value = cellAt(addr(cur.c, cur.r))?.v ?? ""; wrap.focus(); }
  });
  bar.addEventListener("change", () => { const a = addr(cur.c, cur.r); if (bar.value !== (cellAt(a)?.v ?? "")) { set(a, bar.value); commit(); } });

  const styleRange = (patch) => {
    each((a) => {
      const s = { ...cellAt(a)?.s, ...patch };
      for (const k of Object.keys(s)) if (!s[k]) delete s[k];
      set(a, cellAt(a)?.v ?? "", s);
    });
    commit();
  };
  const toggle = (k) => styleRange({ [k]: !cellAt(addr(cur.c, cur.r))?.s?.[k] });
  function fill(dir) {
    const g = range();
    each((a, c, r) => {
      const fc = dir === "right" ? g.c1 : c, fr = dir === "down" ? g.r1 : r;
      if (fc === c && fr === r) return;
      const src = cellAt(addr(fc, fr));
      set(a, shiftFormula(src?.v ?? "", c - fc, r - fr), src?.s ? { ...src.s } : null);
    });
    commit();
  }
  function autoSum(fn) {
    const g = range();
    let c = cur.c, r = cur.r, from, to;
    if (g.r2 > g.r1 || g.c2 > g.c1) { c = g.c1; r = g.r2 + 1; from = addr(g.c1, g.r1); to = addr(g.c2, g.r2); }
    else {
      let top = r - 1;
      while (top >= 0 && typeof (cellAt(addr(c, top)) && value(book.active, addr(c, top))) === "number") top--;
      let left = c - 1;
      while (left >= 0 && typeof (cellAt(addr(left, r)) && value(book.active, addr(left, r))) === "number") left--;
      if (top < r - 1) { from = addr(c, top + 1); to = addr(c, r - 1); }
      else if (left < c - 1) { from = addr(left + 1, r); to = addr(c - 1, r); }
      else return edit(`=${fn}(`);
    }
    set(addr(c, r), `=${fn}(${from}:${to})`);
    anchor = cur = { c, r };
    ensure(r, c);
    commit();
  }
  function reshape(axis, count) {
    const g = range(), at = axis === "r" ? g.r1 : g.c1, n = (axis === "r" ? g.r2 - g.r1 + 1 : g.c2 - g.c1 + 1) * count;
    const target = sheet().name;
    for (const sh of book.sheets) {
      const next = {};
      for (const [a, cell] of Object.entries(sh.cells)) {
        const p = parseAddr(a);
        if (sh === sheet()) {
          if (n < 0 && p[axis] >= at && p[axis] < at - n) continue;
          if (p[axis] >= at) p[axis] += n;
        }
        next[addr(p.c, p.r)] = { ...cell, v: moveFormula(cell.v, axis, at, n, sh.name, target) };
      }
      sh.cells = next;
    }
    for (const ch of sheet().charts || []) {
      const [from, to] = moveFormula(`=${ch.from}:${ch.to}`, axis, at, n, target, target).slice(1).split(":");
      if (parseAddr(from) && parseAddr(to)) Object.assign(ch, { from, to });
    }
    if (axis === "c" && sheet().widths) sheet().widths = Object.fromEntries(Object.entries(sheet().widths).flatMap(([c, w]) => (n < 0 && +c >= at && +c < at - n ? [] : [[+c >= at ? +c + n : +c, w]])));
    value = evaluator(book); hist.push(); build(); changed();
  }
  function sort(dir) {
    let g = range();
    if (g.r1 === g.r2) {
      // one cell picked: sort the whole used block under the header row
      const used = Object.keys(sheet().cells).map(parseAddr);
      g = { c1: Math.min(...used.map((p) => p.c)), c2: Math.max(...used.map((p) => p.c)), r1: Math.min(...used.map((p) => p.r)) + 1, r2: Math.max(...used.map((p) => p.r)) };
      // leave a totals row at the bottom where it is
      const isTotal = (r) => Array.from({ length: g.c2 - g.c1 + 1 }, (_, i) => cellAt(addr(g.c1 + i, r))?.v || "").some((v) => /^=(SUM|AVERAGE|COUNT|COUNTA|MIN|MAX)\(/i.test(v));
      while (g.r2 >= g.r1 && isTotal(g.r2)) g.r2--;
      if (!used.length || g.r2 < g.r1) return;
    }
    const key = Math.max(g.c1, Math.min(g.c2, cur.c));
    const list = [];
    for (let r = g.r1; r <= g.r2; r++) list.push({ r, key: cellAt(addr(key, r)) ? value(book.active, addr(key, r)) : null, cells: Array.from({ length: g.c2 - g.c1 + 1 }, (_, i) => cellAt(addr(g.c1 + i, r))) });
    list.sort((a, b) => (a.key == null) - (b.key == null) || dir * (typeof a.key === "number" && typeof b.key === "number" ? a.key - b.key : typeof a.key === "number" ? -1 : typeof b.key === "number" ? 1 : String(a.key).localeCompare(String(b.key))));
    list.forEach((row, i) => row.cells.forEach((cell, j) => {
      const a = addr(g.c1 + j, g.r1 + i);
      if (cell) sheet().cells[a] = { ...cell, v: shiftFormula(cell.v, 0, g.r1 + i - row.r) };
      else delete sheet().cells[a];
    }));
    commit();
  }

  /* charts */
  const NS = "http://www.w3.org/2000/svg";
  const svg = (tag, attrs, text) => { const n = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, v); if (text != null) n.textContent = text; return n; };
  const PALETTE = ["#2f9e5a", "#3b7ddd", "#f0a030", "#d9483b", "#8a5cc2", "#18a0a8", "#c2568f", "#7a8b2f"];
  function chartSvg(ch) {
    const a = parseAddr(ch.from), b = parseAddr(ch.to), W = 420, H = 250;
    const grid = [];
    for (let r = a.r; r <= b.r; r++) grid.push(Array.from({ length: b.c - a.c + 1 }, (_, i) => (cellAt(addr(a.c + i, r)) ? value(book.active, addr(a.c + i, r)) : null)));
    const hasLabels = grid[0].length > 1 && grid.some((r) => typeof r[0] === "string");
    const hasHead = grid.length > 1 && grid[0].slice(hasLabels ? 1 : 0).every((v) => typeof v !== "number");
    const data = grid.slice(hasHead ? 1 : 0);
    const labels = data.map((r, i) => (hasLabels ? String(r[0] ?? "") : String(i + 1)));
    const series = grid[0].map((_, i) => i).slice(hasLabels ? 1 : 0).map((i) => ({ name: hasHead ? String(grid[0][i] ?? "") : "", values: data.map((r) => (typeof r[i] === "number" ? r[i] : 0)) }));
    const out = svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": `${ch.type} chart of ${ch.from} to ${ch.to}` });
    const text = (x, y, s, anchorAt = "middle") => out.append(svg("text", { x, y, "text-anchor": anchorAt, "font-size": 10, fill: "#333" }, s.slice(0, 14)));
    if (ch.type === "pie") {
      const vals = (series[0]?.values || []).map((v) => Math.max(0, v)), total = vals.reduce((x, y) => x + y, 0) || 1;
      let angle = -Math.PI / 2;
      vals.forEach((v, i) => {
        const next = angle + (v / total) * Math.PI * 2, p = (t) => `${130 + 105 * Math.cos(t)} ${125 + 105 * Math.sin(t)}`;
        out.append(v / total > 0.999 ? svg("circle", { cx: 130, cy: 125, r: 105, fill: PALETTE[0] })
          : svg("path", { d: `M130 125 L${p(angle)} A105 105 0 ${next - angle > Math.PI ? 1 : 0} 1 ${p(next)}Z`, fill: PALETTE[i % PALETTE.length] }));
        if (i < 14) { out.append(svg("rect", { x: 260, y: 20 + i * 16, width: 9, height: 9, fill: PALETTE[i % PALETTE.length] })); text(274, 28 + i * 16, `${labels[i]} ${Math.round((v / total) * 100)}%`, "start"); }
        angle = next;
      });
      return out;
    }
    const flat = series.flatMap((s) => s.values), max = Math.max(0, ...flat), min = Math.min(0, ...flat), span = max - min || 1;
    const x0 = 44, y = (v) => 12 + ((max - v) / span) * (H - 50), step = (W - x0 - 8) / Math.max(1, labels.length);
    for (let i = 0; i <= 4; i++) { const v = min + (span * i) / 4; out.append(svg("line", { x1: x0, x2: W - 8, y1: y(v), y2: y(v), stroke: "#e4e4e4" })); text(x0 - 4, y(v) + 3, format(+v.toPrecision(3)), "end"); }
    series.forEach((s, si) => {
      const fillColor = PALETTE[si % PALETTE.length];
      if (ch.type === "line") out.append(svg("polyline", { points: s.values.map((v, i) => `${x0 + step * (i + 0.5)},${y(v)}`).join(" "), fill: "none", stroke: fillColor, "stroke-width": 2.5 }));
      else { const w = (step * 0.75) / series.length; s.values.forEach((v, i) => out.append(svg("rect", { x: x0 + step * i + step * 0.125 + w * si, y: Math.min(y(v), y(0)), width: w, height: Math.abs(y(v) - y(0)), fill: fillColor }))); }
      if (s.name) { out.append(svg("rect", { x: x0 + si * 90, y: H - 11, width: 9, height: 9, fill: fillColor })); text(x0 + si * 90 + 13, H - 3, s.name, "start"); }
    });
    labels.forEach((l, i) => { if (labels.length <= 14 || i % Math.ceil(labels.length / 14) === 0) text(x0 + step * (i + 0.5), H - 24, l); });
    return out;
  }
  const drawn = async (ch) => (await import("./premium-table.js")).drawPremium(ch, { cells: sheet().cells, value: (a) => value(book.active, a) });
  async function savePicture(ch) {
    const { url } = await (await import("./premium-charts.js")).svgToPng(await drawn(ch));
    download(`${ch.name}.png`, await (await fetch(url)).blob());
  }
  function drawCharts() {
    charts.replaceChildren(...(sheet().charts || []).map((ch) => {
      const body = el("div", { style: "height:100%" });
      const mine = ch.type === "premium";
      const head = el("header", {}, el("span", {}, mine ? ch.name : `${ch.type[0].toUpperCase() + ch.type.slice(1)} chart · ${ch.from}:${ch.to}`),
        mine ? el("button", { title: "Save as a picture", "aria-label": "Save as a picture", onclick: () => savePicture(ch).catch(() => show("Chart", "The picture could not be made.")) }, "⤓") : null,
        el("button", { title: "Remove chart", onclick: () => { sheet().charts.splice(sheet().charts.indexOf(ch), 1); hist.push(); drawCharts(); changed(); } }, "✕"));
      const box = el("div", { className: "chart" }, head, body);
      box.style.left = ch.x + "px"; box.style.top = ch.y + "px";
      head.addEventListener("pointerdown", (e) => {
        if (e.target.closest("button")) return;
        const dx = e.clientX - ch.x, dy = e.clientY - ch.y;
        head.setPointerCapture(e.pointerId);
        head.onpointermove = (m) => { ch.x = Math.max(0, m.clientX - dx); ch.y = Math.max(0, m.clientY - dy); box.style.left = ch.x + "px"; box.style.top = ch.y + "px"; };
        head.onpointerup = () => { head.onpointermove = null; hist.push(); changed(); };
      });
      box.draw = () => (mine ? drawn(ch).then((s) => { body.innerHTML = s || "<p>This chart has lost its data.</p>"; }) : body.replaceChildren(chartSvg(ch)));
      box.draw();
      return box;
    }));
  }
  function addChart(type) {
    const g = range();
    if (g.r1 === g.r2 && g.c1 === g.c2) return ask("Select your data first", [], "OK");
    (sheet().charts ||= []).push({ type, from: addr(g.c1, g.r1), to: addr(Math.min(g.c2, g.c1 + 20), Math.min(g.r2, g.r1 + 199)), x: Math.max(wrap.scrollLeft + 40, tds[0][g.c2].offsetLeft + tds[0][g.c2].offsetWidth + 24), y: wrap.scrollTop + 40 });
    hist.push(); drawCharts(); changed();
  }

  /* sheet tabs */
  const validName = (n, self) => n && n.length <= 31 && !/[\\/?*[\]:!']/.test(n) && !book.sheets.some((s) => s !== self && s.name.toLowerCase() === n.toLowerCase());
  const go = (i) => { finish(); book.active = i; cur = { c: 0, r: 0 }; anchor = { c: 0, r: 0 }; build(); };
  function drawTabs() {
    tabs.replaceChildren(...book.sheets.map((s, i) => el("button", { "aria-pressed": String(i === book.active), ondblclick: () => rename(i), onclick: () => i !== book.active && go(i) }, s.name)),
      btn("+", "Add sheet", () => { let n = book.sheets.length + 1; while (!validName("Sheet" + n)) n++; book.sheets.push({ name: "Sheet" + n, cells: {} }); go(book.sheets.length - 1); hist.push(); changed(); }),
      btn("Rename", "Rename sheet", () => rename(book.active)),
      btn("Delete", "Delete sheet", async () => {
        if (book.sheets.length < 2 || !(await ask(`Delete “${sheet().name}”?`, [], "Delete"))) return;
        book.sheets.splice(book.active, 1); value = evaluator(book); go(Math.max(0, book.active - 1)); hist.push(); changed();
      }), el("span", { className: "grow" }), sum);
  }
  async function rename(i) {
    const v = await ask("Rename sheet", [{ name: "name", label: "Name", value: book.sheets[i].name }]);
    if (!v || !validName(v.name.trim(), book.sheets[i])) return;
    const old = book.sheets[i].name, next = v.name.trim();
    const q = (n) => (/^[A-Za-z_]\w*$/.test(n) ? n : `'${n}'`) + "!";
    for (const s of book.sheets) for (const cell of Object.values(s.cells)) if (cell.v.startsWith("=")) cell.v = cell.v.split(q(old)).join(q(next));
    book.sheets[i].name = next; drawTabs(); commit();
  }

  /* files */
  async function exportAs(kind) {
    const name = doc.title || "Workbook";
    if (kind === "xlsx") return download(name + ".xlsx", toXlsx(book, value));
    const used = Object.keys(sheet().cells).map(parseAddr);
    const mr = Math.max(0, ...used.map((p) => p.r)), mc = Math.max(0, ...used.map((p) => p.c));
    const quote = (s) => { if (/^[=+\-@\t]/.test(s) && typeof literal(s) === "string") s = "'" + s; return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
    const out = Array.from({ length: mr + 1 }, (_, r) => Array.from({ length: mc + 1 }, (_, c) => { const cell = cellAt(addr(c, r)); return quote(cell ? format(value(book.active, addr(c, r)), cell.s?.fmt === "date" ? "date" : undefined) : ""); }).join(",")).join("\r\n");
    download(name + ".csv", new Blob(["﻿" + out], { type: "text/csv" }));
  }

  function merge() {
    const g = range();
    if (g.r1 === g.r2 && g.c1 === g.c2) return show("Merge cells", "Select two or more cells first.");
    unmerge(false);
    (sheet().merges ||= []).push(`${addr(g.c1, g.r1)}:${addr(g.c2, g.r2)}`);
    commit();
  }
  function unmerge(save = true) {
    const g = range();
    sheet().merges = (sheet().merges || []).filter((m) => { const [a, b] = m.split(":").map(parseAddr); return b.c < g.c1 || a.c > g.c2 || b.r < g.r1 || a.r > g.r2; });
    if (save) commit();
  }
  async function rule(op, label) {
    const g = range(), needs = { ">": 1, "<": 1, "=": 1, between: 2, contains: 1 }[op] || 0;
    const v = await ask(label, [...(needs ? [{ name: "a", label: needs > 1 ? "From" : "Value" }] : []), ...(needs > 1 ? [{ name: "b", label: "To" }] : []), ...(["scale", "bars"].includes(op) ? [] : [{ name: "color", label: "Highlight", type: "color", value: "#ffd966" }])]);
    if (!v) return;
    (sheet().rules ||= []).push({ range: `${addr(g.c1, g.r1)}:${addr(g.c2, g.r2)}`, op, ...v });
    commit();
  }
  async function makePivot() {
    const g = range();
    if (g.r2 - g.r1 < 1) return show("Pivot table", "Select your data, including the heading row, first.");
    const rows_ = Array.from({ length: g.r2 - g.r1 + 1 }, (_, r) => Array.from({ length: g.c2 - g.c1 + 1 }, (_, c) => (cellAt(addr(g.c1 + c, g.r1 + r)) ? value(book.active, addr(g.c1 + c, g.r1 + r)) : null)));
    const names = rows_[0].map((h, i) => [String(i), String(h ?? "Column " + (i + 1))]);
    const v = await ask("Pivot table", [{ name: "row", label: "Rows", options: names }, { name: "col", label: "Columns", options: [["", "None"], ...names] }, { name: "val", label: "Values", options: names, value: names.at(-1)[0] }, { name: "agg", label: "Summarise by", options: [["sum", "Sum"], ["count", "Count"], ["average", "Average"], ["min", "Min"], ["max", "Max"]] }], "Create");
    if (!v) return;
    const out = pivot(rows_.slice(1), +v.row, v.col === "" ? null : +v.col, +v.val, v.agg, names[+v.row][1]);
    const cells = {};
    out.forEach((line, r) => line.forEach((x, c) => { if (x !== "" && x != null) cells[addr(c, r)] = { v: String(x), ...(r ? {} : { s: { b: true } }) }; }));
    let n = 1;
    while (!validName("Pivot" + n)) n++;
    book.sheets.push({ name: "Pivot" + n, cells });
    value = evaluator(book); go(book.sheets.length - 1); hist.push(); changed();
  }
  async function macro() {
    const saved = (book.macros ||= []);
    const v = await ask("Macros", [{ name: "pick", label: "Run a saved macro", options: [["", "Write a new one"], ...saved.map((m, i) => [String(i), m.name])] }, { name: "name", label: "Name" }, { name: "script", label: "Commands, separated by ;  (SELECT A1:C3; SET hello; BOLD; FILL #ffee00; FORMAT currency; CLEAR; MERGE; SUM; SORT asc; DOWN)" }], "Run");
    if (!v) return;
    let script = v.script;
    if (v.pick !== "") script = saved[+v.pick].script;
    else if (v.name && script) saved.push({ name: v.name, script });
    const errors = runMacro(script, {
      SELECT: (x) => { const [a, b] = x.toUpperCase().split(":").map(parseAddr); if (!a) throw new Error("bad range"); anchor = a; cur = b || { ...a }; ensure(cur.r, cur.c); },
      SET: (x) => each((a) => set(a, x)), BOLD: () => styleRange({ b: true }), ITALIC: () => styleRange({ i: true }), COLOR: (x) => styleRange({ color: x }), FILL: (x) => styleRange({ bg: x }),
      FORMAT: (x) => styleRange({ fmt: x }), CLEAR: () => each((a) => set(a, "", null)), MERGE: merge, SUM: () => autoSum("SUM"), SORT: (x) => sort(/desc/i.test(x) ? -1 : 1), DOWN: () => fill("down"), RIGHT: () => fill("right"),
    });
    commit();
    if (errors.length) show("Macro finished with problems", errors.join("\n"));
  }
  const extras = sheetExtras({ getBook: () => book, range, current: () => addr(cur.c, cur.r), set, commit, getCells: () => tds, scroll: (td) => td.scrollIntoView({ block: "nearest", inline: "nearest" }) });
  const api = {
    type: "sheet",
    premium: () => {
      finish();
      const s = book.active;
      return {
        book, s, cells: sheet().cells, value: (a) => value(s, a), valueAt: (i, a) => value(i, a), range, at: { ...cur }, set, commit, build, validName, title: () => doc.title,
        before: () => hist.undo,
        // rows of plain values, or { v, s } cells; the first row is the heading
        newSheet(name, rows, { charts, widths, plain } = {}) {
          if (rows.length > MAX_R || (rows[0]?.length || 0) > MAX_C) throw new Error(`That needs ${rows.length.toLocaleString()} rows and ${rows[0].length} columns. A sheet holds ${MAX_R.toLocaleString()} by ${MAX_C}.`);
          const base = (name.replace(/[\\/?*[\]:!']/g, " ").replace(/\s+/g, " ").trim() || "Result").slice(0, 27).trim();
          let n = base;
          for (let i = 2; !validName(n); i++) n = `${base} ${i}`;
          const cells = {};
          rows.forEach((r, y) => r.forEach((v, x) => { if (v == null || v === "") return; const c = typeof v === "object" ? { ...v } : { v: typeof v === "string" ? (v.startsWith("=") || v.startsWith("'") || typeof literal(v) !== "string" ? "'" + v : v) : typeof v === "boolean" ? String(v).toUpperCase() : Number.isFinite(v) ? String(+v.toPrecision(12)) : "" }; if (!y && !plain) c.s = { ...c.s, b: true }; if (!c.s || !Object.keys(c.s).length) delete c.s; cells[addr(x, y)] = c; }));
          const wide = widths || Object.fromEntries((rows[0] || []).map((_, x) => [x, Math.min(260, Math.max(90, 20 + 7.5 * Math.max(...rows.slice(0, 200).map((r) => { const v = r[x]; return String(v && typeof v === "object" ? v.v : typeof v === "number" ? +v.toPrecision(12) : v ?? "").length; }))))]));
          book.sheets.push({ name: n, cells, widths: wide, ...(charts ? { charts } : {}) });
          return n;
        },
        show: (i = book.sheets.length - 1) => { value = evaluator(book); go(i); hist.push(); changed(); },
        addChart: (ch) => { const g = range(); (sheet().charts ||= []).push({ type: "premium", x: Math.max(wrap.scrollLeft + 40, tds[0][Math.min(g.c2, tds[0].length - 1)].offsetLeft + 120), y: wrap.scrollTop + 40, ...ch }); hist.push(); drawCharts(); changed(); },
      };
    },
    text: () => Object.values(sheet().cells).map((c) => c.v).join("\n"),
    selection: () => { const out = []; each((a) => cellAt(a) && out.push(cellAt(a).v)); return out.length > 1 || anchor.c !== cur.c || anchor.r !== cur.r ? out.join("\n") : ""; },
    insert: (t) => { if (t.includes("\n") && t.includes(",")) t.split("\n").forEach((line, r) => line.split(",").forEach((v, c) => set(addr(cur.c + c, cur.r + r), v.replace(/^"|"$/g, "")))); else set(addr(cur.c, cur.r), t); value = evaluator(book); hist.push(); build(); changed(); },
    replace: (t) => api.insert(t),
    insertHTML() {},
    transform: (fn) => {
      const g = range(), picked = g.r1 !== g.r2 || g.c1 !== g.c2;
      const keys = (picked ? [] : Object.keys(sheet().cells));
      if (picked) each((a) => cellAt(a) && keys.push(a));
      const list = keys.filter((a) => !sheet().cells[a].v.startsWith("="));
      const whole = fn(list.map((a) => sheet().cells[a].v).join("\n")).split("\n");
      list.forEach((a, i) => set(a, whole.length === list.length ? whole[i] : whole[i] ?? ""));
      commit();
    },
    tools: [
      ...extras.tools,
      ["Cells", "Merge cells", merge], ["Cells", "Unmerge cells", () => unmerge()],
      ["Conditional formatting", "Highlight: greater than", () => rule(">", "Greater than")], ["Conditional formatting", "Highlight: less than", () => rule("<", "Less than")], ["Conditional formatting", "Highlight: equal to", () => rule("=", "Equal to")], ["Conditional formatting", "Highlight: between", () => rule("between", "Between")], ["Conditional formatting", "Highlight: text contains", () => rule("contains", "Contains")], ["Conditional formatting", "Highlight: duplicates", () => rule("duplicate", "Duplicates")], ["Conditional formatting", "Highlight: above average", () => rule("above", "Above average")], ["Conditional formatting", "Colour scale", () => rule("scale", "Colour scale")], ["Conditional formatting", "Data bars", () => rule("bars", "Data bars")], ["Conditional formatting", "Clear all rules", () => { sheet().rules = []; commit(); }],
      ["Data", "Pivot table", makePivot], ["Data", "Macros", macro],
      ["Data", "Remove duplicate rows", () => { const g = range(), seen = new Set(); for (let r = g.r1; r <= g.r2; r++) { const key = []; for (let c = g.c1; c <= g.c2; c++) key.push(cellAt(addr(c, r))?.v ?? ""); const k = JSON.stringify(key); if (seen.has(k)) for (let c = g.c1; c <= g.c2; c++) delete sheet().cells[addr(c, r)]; seen.add(k); } commit(); }],
      ["Data", "Split text into columns", async () => { const v = await ask("Split", [{ name: "sep", label: "Separator", value: "," }]); if (!v?.sep) return; const g = range(); for (let r = g.r1; r <= g.r2; r++) (cellAt(addr(g.c1, r))?.v || "").split(v.sep).forEach((x, i) => set(addr(g.c1 + i, r), x.trim())); commit(); }],
      ["Data", "Transpose selection", () => { const g = range(), copy = []; each((a, c, r) => { copy.push([c - g.c1, r - g.r1, cellAt(a)]); delete sheet().cells[a]; }); for (const [c, r, cell] of copy) if (cell) sheet().cells[addr(g.c1 + r, g.r1 + c)] = cell; commit(); }],
      ["Data", "Number series down the selection", () => { const g = range(); for (let r = g.r1; r <= g.r2; r++) set(addr(g.c1, r), String(r - g.r1 + 1)); commit(); }],
    ],
  };
  ribbon.append(
    group(btn("↶", "Undo", hist.undo), btn("↷", "Redo", hist.redo)),
    group(btn(el("b", {}, "B"), "Bold", () => toggle("b")), btn(el("i", {}, "I"), "Italic", () => toggle("i")), btn(el("u", {}, "U"), "Underline", () => toggle("u")),
      color("Text colour", "#000000", (c) => styleRange({ color: c })), color("Fill colour", "#ffff00", (c) => styleRange({ bg: c })),
      btn("⯇", "Align left", () => styleRange({ align: "left" })), btn("≡", "Centre", () => styleRange({ align: "center" })), btn("⯈", "Align right", () => styleRange({ align: "right" })),
      pick("Number format", [["", "Format…"], ["general", "General"], ["number", "1,234.00"], ["currency", "$ Currency"], ["percent", "% Percent"], ["date", "Date"]], (v) => v && styleRange({ fmt: v === "general" ? null : v })),
      btn("Clear", "Clear formatting", () => { each((a) => cellAt(a) && set(a, cellAt(a).v, null)); commit(); })),
    group(pick("AutoSum", [["", "Σ Sum…"], ["SUM", "Sum"], ["AVERAGE", "Average"], ["COUNT", "Count"], ["MIN", "Min"], ["MAX", "Max"]], (v) => v && autoSum(v)),
      btn("Fill ↓", "Fill down (Ctrl+D)", () => fill("down")), btn("Fill →", "Fill right (Ctrl+R)", () => fill("right"))),
    group(pick("Rows and columns", [["", "Rows/Cols…"], ["ir", "Insert rows above"], ["ic", "Insert columns left"], ["dr", "Delete rows"], ["dc", "Delete columns"]], (v) => v && reshape(v[1], v[0] === "i" ? 1 : -1)),
      btn("A→Z", "Sort ascending", () => sort(1)), btn("Z→A", "Sort descending", () => sort(-1))),
    group(pick("Insert chart", [["", "Chart…"], ["bar", "Column chart"], ["line", "Line chart"], ["pie", "Pie chart"]], (v) => v && addChart(v)),
      pick("Extras", [["", "Extras…"], ...extras.menu.map(([k, name]) => [k, name])], (v) => extras.menu.find(([k]) => k === v)?.[2]()),
      pick("Download", [["", "Download…"], ["xlsx", "Excel (.xlsx)"], ["csv", "CSV (this sheet)"]], (v) => v && exportAs(v))),
  );
  view.append(el("div", { className: "fx" }, ref, bar), wrap, tabs, el("datalist", { id: "functions" }, FUNCTION_NAMES.map((n) => el("option", { value: `=${n}(` }))));
  build();
  wrap.focus();
  return { api, destroy: () => { extras.destroy(); finish(); }, refresh: () => { if (editing) return; book = doc.data; book.active = Math.min(book.active || 0, book.sheets.length - 1); value = evaluator(book); const keep = [{ ...cur }, { ...anchor }]; build(); [cur, anchor] = keep; paint(); } };
}
