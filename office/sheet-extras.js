// Sheets extras: odds for numbers you are unsure of, trying a number without changing it, and listening to a column.
import { el, ask } from "./ui.js";
import { show } from "./tools.js";
import { evaluator, format, addr, parseAddr, literal } from "./formula.js";
import { chartSVG } from "./charts.js";

// Runs the workbook many times. Each =ABOUT(low, high) lands somewhere different each time.
export function simulate(book, s, a, { trials = 4000, ms = 900, random = Math.random } = {}) {
  const trees = new Map(), values = [], draws = new Map(), until = Date.now() + ms;
  let tries = 0;
  const bell = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  while (tries < trials && (tries < 50 || Date.now() < until)) {
    tries++;
    const now = new Map();
    const v = evaluator(book, { trees, draw(lo, hi, key) {
      if (lo > hi) [lo, hi] = [hi, lo];
      const spread = (hi - lo) / 2 / 1.2816; // eight times in ten it lands between the two
      let x = (lo + hi) / 2 + bell() * spread;
      for (let i = 0; lo >= 0 && x < 0 && i < 50; i++) x = (lo + hi) / 2 + bell() * spread;
      if (lo >= 0) x = Math.max(0, x);
      now.set(key, (now.get(key) || 0) + x);
      return x;
    } })(s, a);
    if (typeof v !== "number") continue;
    for (const [k, x] of now) (draws.get(k) || draws.set(k, []).get(k)).push([x, v]);
    values.push(v);
  }
  const sorted = [...values].sort((x, y) => x - y), at = (p) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
  // how much of the movement goes with each guess
  const pull = [...draws].map(([key, list]) => {
    const n = list.length, mx = list.reduce((t, p) => t + p[0], 0) / n, my = list.reduce((t, p) => t + p[1], 0) / n;
    let xy = 0, xx = 0, yy = 0;
    for (const [x, y] of list) { xy += (x - mx) * (y - my); xx += (x - mx) ** 2; yy += (y - my) ** 2; }
    return { key, share: xx && yy ? (xy * xy) / (xx * yy) : 0 };
  });
  const all = pull.reduce((t, p) => t + p.share, 0) || 1;
  return {
    values: sorted, failed: tries - values.length, uncertain: draws.size > 0, low: at(0.1), high: at(0.9), middle: at(0.5),
    chance: (n) => sorted.filter((v) => v >= n).length / (sorted.length || 1),
    drivers: pull.map((p) => ({ key: p.key, share: p.share / all })).sort((x, y) => y.share - x.share),
  };
}

// Which results move when one cell holds something else. The workbook itself is not touched.
export function whatIf(book, s, a) {
  const copy = structuredClone({ sheets: book.sheets.map(({ name, cells }) => ({ name, cells })) }), trees = new Map(), watch = [];
  copy.sheets.forEach((sh, i) => { for (const [k, c] of Object.entries(sh.cells)) if (typeof c.v === "string" && c.v.startsWith("=") && watch.length < 3000) watch.push([i, k]); });
  const read = () => { const v = evaluator(copy, { trees }); return watch.map(([i, k]) => v(i, k)); };
  const before = read(), again = read(); // RAND() and friends move by themselves, so leave them out
  const steady = before.map((v, i) => String(v) === String(again[i]));
  return (raw) => {
    copy.sheets[s].cells[a].v = raw;
    return read().map((v, i) => ({ sheet: watch[i][0], a: watch[i][1], before: before[i], after: v, steady: steady[i] })).filter((x) => x.steady && String(x.before) !== String(x.after));
  };
}

// the words nearest a cell, to the left and then above
export function labelOf(cells, a) {
  const { c, r } = parseAddr(a), word = (x, y) => { const v = literal(cells[addr(x, y)]?.v); return typeof v === "string" && !v.startsWith("=") && v.trim() ? v.trim().slice(0, 40) : ""; };
  for (let x = c - 1; x >= 0; x--) if (word(x, r)) return word(x, r);
  for (let y = r - 1; y >= 0; y--) if (word(c, y)) return word(c, y);
  return "";
}

export function sheetExtras({ getBook, range, current, set, commit, getCells, scroll }) {
  const book = () => getBook(), here = () => book().sheets[book().active].cells;
  const title = (s, a) => { const name = labelOf(book().sheets[s].cells, a); return (s === book().active ? "" : book().sheets[s].name + " ") + a + (name ? ` (${name})` : ""); };
  const shown = (s, a, v) => format(typeof v === "number" ? +v.toPrecision(Math.abs(v) >= 1000 ? 6 : 4) : v, book().sheets[s].cells[a]?.s?.fmt);

  async function unsure() {
    const a = current(), v = literal(here()[a]?.v), now = typeof v === "number" ? v : null;
    if (here()[a]?.v?.startsWith("=") && !/^=ABOUT\(/i.test(here()[a].v)) return show("Not sure of a number", "This cell holds a formula. Pick a number that you typed in.");
    const g = await ask(`Not sure of ${title(book().active, a)}`, [{ name: "lo", label: "It is probably more than", value: now == null ? "" : +(now * 0.8).toPrecision(3) }, { name: "hi", label: "and less than", value: now == null ? "" : +(now * 1.2).toPrecision(3) }], "Use this guess");
    if (!g) return;
    const lo = literal(g.lo.trim()), hi = literal(g.hi.trim());
    if (typeof lo !== "number" || typeof hi !== "number") return show("Not sure of a number", "Both ends need to be numbers.");
    set(a, `=ABOUT(${Math.min(lo, hi)},${Math.max(lo, hi)})`);
    commit();
  }
  function odds() {
    const a = current(), s = book().active, r = simulate(book(), s, a);
    if (!r.values.length) return show("Odds", "Pick a cell that works out to a number first.");
    if (!r.uncertain || r.low === r.high) return show("Odds", "Nothing behind this cell is uncertain. Pick a number you are not sure of, choose “Not sure of a number”, then come back to the result.");
    const unit = 10 ** (Math.floor(Math.log10(r.high - r.low)) - 1); // guesses do not deserve decimals
    const say = (v) => shown(s, a, +(Math.round(v / unit) * unit).toPrecision(12)), from = r.values[Math.floor(r.values.length * 0.005)], to = r.values[Math.floor(r.values.length * 0.995)], n = 20, step = (to - from) / n || 1;
    const bins = Array(n).fill(0);
    for (const v of r.values) if (v >= from && v <= to) bins[Math.min(n - 1, Math.floor((v - from) / step))]++;
    const chart = el("div", { className: "demo-chart" });
    chart.innerHTML = chartSVG({ type: "bar", labels: bins.map((_, i) => String(say(from + step * (i + 0.5)))), series: [{ name: "Times", values: bins }] }, 640, 300);
    const answer = el("b", { role: "status" });
    const work = () => { const t = literal(target.value.trim()); answer.textContent = typeof t === "number" ? pc(r.chance(t)) : "type a number"; };
    const pc = (p) => (p > 0.995 ? "over 99%" : p < 0.005 ? "under 1%" : Math.round(p * 100) + "%");
    const target = el("input", { value: +r.middle.toPrecision(2), inputMode: "decimal", oninput: work });
    show(`Odds for ${title(s, a)}`, [
      el("p", {}, "Eight times in ten it lands between ", el("b", {}, say(r.low)), " and ", el("b", {}, say(r.high)), ". The middle is ", say(r.middle), "."),
      chart, el("label", {}, "Chance of reaching at least", target), el("p", {}, answer),
      r.drivers.length > 1 ? el("p", {}, "What moves it most: " + r.drivers.slice(0, 3).map((d) => { const [i, k] = d.key.split("!"); return `${title(+i, k)} ${Math.round(d.share * 100)}%`; }).join(", ") + ".") : null,
      r.failed ? el("p", { className: "warn" }, `${r.failed} tries gave an error and were left out.`) : null,
      el("p", { className: "dim" }, `From ${r.values.length.toLocaleString()} tries. The odds are only as good as your guesses.`)].filter(Boolean));
    work();
  }
  function tryIt() {
    const a = current(), s = book().active, raw = here()[a]?.v ?? "", was = literal(raw);
    if (raw.startsWith("=") || typeof was !== "number") return show("Try a number", "Pick a cell with a number that you typed in. You will see what it changes before you keep it.");
    const percent = /%$/.test(raw.trim()), write = (v) => (percent ? +(v * 100).toPrecision(12) + "%" : String(+v.toPrecision(12)));
    const run = whatIf(book(), s, a), size = Math.abs(was) || (percent ? 1 : 100), step = percent ? 0.001 : was % 1 ? 0.01 : Math.max(1, 10 ** (Math.floor(Math.log10(size)) - 2));
    const out = el("div", { role: "status" }), keep = el("button", { className: "primary", onclick: () => { document.getElementById("dialog").close(); set(a, write(now)); commit(); } }, "Keep it");
    let now = was;
    const draw = () => {
      const moved = now === was ? [] : run(write(now));
      keep.disabled = now === was;
      out.replaceChildren(...(moved.length ? [el("table", { className: "files" }, el("tbody", {}, moved.slice(0, 10).map((m) => el("tr", {}, el("td", {}, title(m.sheet, m.a)), el("td", {}, shown(m.sheet, m.a, m.before), " → ", el("b", {}, shown(m.sheet, m.a, m.after)))))))] : []),
        el("p", { className: "dim" }, now === was ? "Move the slider. Nothing in the sheet changes until you keep it." : moved.length ? (moved.length > 10 ? `And ${moved.length - 10} more.` : "") : "No formula uses this cell."));
    };
    const box = el("input", { value: write(was), inputMode: "decimal", oninput: () => { const v = literal(box.value.trim()); if (typeof v === "number") { now = v; slide.value = v; draw(); } } });
    const slide = el("input", { type: "range", min: was < 0 ? -2 * size : 0, max: was < 0 ? 0 : 2 * size, step, "aria-label": "Slide to try other numbers", oninput: () => { now = +slide.value; box.value = write(now); draw(); } });
    slide.value = was;
    show(`Try a number in ${title(s, a)}`, [el("label", {}, `Was ${write(was)}`, box), el("label", {}, slide), out, keep]);
    draw();
  }

  /* listening: high notes for big numbers, low for small */
  let stop = null;
  function listen() {
    if (stop) return stop();
    const g = range(), list = [], value = evaluator(book());
    for (let c = g.c1; c <= g.c2; c++) for (let r = g.r1; r <= g.r2; r++) { const v = here()[addr(c, r)] && value(book().active, addr(c, r)); if (typeof v === "number") list.push({ c, r, v }); }
    if (list.length < 2) return show("Listen to the numbers", "Select a row or column with two or more numbers. Big numbers play high and small ones play low, so a jump or a dip stands out.");
    const lo = Math.min(...list.map((x) => x.v)), hi = Math.max(...list.map((x) => x.v)), gap = Math.min(0.28, Math.max(0.05, 14 / list.length));
    const ctx = new AudioContext(), osc = ctx.createOscillator(), gain = ctx.createGain(), start = ctx.currentTime + 0.08;
    osc.type = "triangle";
    gain.gain.value = 0;
    osc.connect(gain).connect(ctx.destination);
    list.forEach((x, i) => {
      const t = start + i * gap;
      osc.frequency.setValueAtTime(196 * 2 ** (hi === lo ? 1 : ((x.v - lo) / (hi - lo)) * 2.5), t);
      gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(0.18, t + 0.01); gain.gain.linearRampToValueAtTime(0, t + gap * 0.9);
    });
    osc.start(start);
    let lit = null;
    const light = (x) => { lit?.classList.remove("heard"); lit = x ? getCells()[x.r]?.[x.c] : null; lit?.classList.add("heard"); if (lit) scroll(lit); };
    const timer = setInterval(() => { const i = Math.floor((ctx.currentTime - start) / gap); if (i >= list.length) stop(); else if (i >= 0) light(list[i]); }, 30);
    const key = (e) => { if (e.key === "Escape") stop(); };
    addEventListener("keydown", key);
    stop = () => { stop = null; clearInterval(timer); removeEventListener("keydown", key); light(null); ctx.close(); };
  }

  const menu = [["unsure", "Not sure of a number", unsure], ["odds", "Odds for this result", odds], ["try", "Try a number", tryIt], ["hear", "Listen to the numbers", listen]];
  return { menu, tools: menu.map(([, name, run]) => ["Extras", name, run]), destroy: () => stop?.() };
}
