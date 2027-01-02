// The front page: what the suite does, shown working rather than described.
import { el } from "./ui.js";
import * as W from "./writing.js";
import { findTable } from "./data.js";
import { chartSVG } from "./charts.js";
import { startsSentence, capitalised } from "./typing.js";

const MESSY = "teh meeting was definately good. she go hme early becuase it was wet, and i has alot to do tommorow.";
const FIGURES = "Jan 40, Feb 55, Mar 70, Apr 62";

// the same auto-correct the editor uses, on its own thread
let worker = null, asked = 0;
const jobs = new Map();
function fixWord(word, prev) {
  if (!worker) {
    worker = new Worker(new URL("./correct.worker.js", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }) => { jobs.get(data.id)?.(data.fix); jobs.delete(data.id); };
    worker.postMessage({ type: "load", learned: {} });
  }
  return new Promise((done) => { jobs.set(++asked, done); worker.postMessage({ id: asked, word, level: "normal", prev }); });
}

async function tidy(text) {
  await W.fetchWords();
  const parts = text.split(/([A-Za-z’']+)/);
  const words = await Promise.all(parts.map((p, i) => (i % 2 ? fixWord(p, /^ +$/.test(parts[i - 1]) ? parts[i - 2] : "") : null)));
  const spelled = parts.map((p, i) => {
    let out = words[i] || p;
    if (i % 2 && startsSentence(parts.slice(0, i).join(""))) out = capitalised(out);
    return { text: out, was: out !== p ? p : null };
  });
  // then grammar, on the corrected words
  const joined = spelled.map((s) => s.text).join("");
  const found = W.check(joined, { spelling: false, style: false }).filter((p) => p.fix[0] != null).sort((a, b) => a.at - b.at);
  const marks = [];
  let at = 0;
  for (const s of spelled) { if (s.was !== null) marks.push({ at, length: s.text.length, fix: s.text }); at += s.text.length; }
  for (const g of found) {
    for (let i = marks.length - 1; i >= 0; i--) if (marks[i].at < g.at + g.length && g.at < marks[i].at + marks[i].length) marks.splice(i, 1);
    marks.push({ at: g.at, length: g.length, fix: g.fix[0] });
  }
  const out = [];
  let end = 0;
  for (const m of marks.sort((a, b) => a.at - b.at)) {
    if (m.at < end) continue;
    out.push(joined.slice(end, m.at), el("mark", {}, m.fix));
    end = m.at + m.length;
  }
  out.push(joined.slice(end));
  return { out, count: out.filter((n) => typeof n !== "string").length };
}

function fixDemo() {
  const result = el("p", { className: "demo-out", "aria-live": "polite" }), tally = el("span", { className: "dim" });
  let later = 0, turn = 0;
  const run = async (text) => {
    const mine = ++turn, r = await tidy(text);
    if (mine !== turn) return;
    result.replaceChildren(...r.out);
    tally.textContent = r.count ? `${r.count} ${r.count === 1 ? "fix" : "fixes"}` : "Nothing to fix";
  };
  const input = el("textarea", { "aria-label": "Try typing something messy", rows: 3, spellcheck: false, oninput: () => { clearTimeout(later); later = setTimeout(() => run(input.value).catch(() => {}), 180); } });
  input.value = MESSY;
  // starts when you scroll to it, so opening the page costs nothing
  const box = el("div", { className: "demo" }, el("h3", {}, "Type it messy"), input, el("div", { className: "demo-arrow" }, "↓ ", tally), result);
  if ("IntersectionObserver" in window) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); run(input.value).catch(() => {}); } }).observe(box);
  else run(input.value).catch(() => {});
  return box;
}

function chartDemo(makeSlides) {
  const picture = el("div", { className: "demo-chart" }), note = el("p", { className: "dim" });
  const draw = () => {
    const rows = findTable("data: " + input.value);
    if (!rows || rows.length < 3) { note.textContent = "Write a few names with numbers, like “Jan 40, Feb 55”."; return; }
    const values = rows.slice(1).map((r) => Number(String(r[1]).replace(/[^\d.-]/g, "")) || 0).slice(0, 12);
    picture.innerHTML = chartSVG({ type: "bar", labels: rows.slice(1, 13).map((r) => r[0]), series: [{ name: "Value", values }] }, 640, 300);
    note.textContent = "";
  };
  const input = el("input", { type: "text", "aria-label": "Your figures", oninput: draw, value: FIGURES });
  const go = el("button", { className: "primary", onclick: async () => { go.disabled = true; try { await makeSlides("make slides from " + input.value); } finally { go.disabled = false; } } }, "Turn into slides");
  draw();
  return el("div", { className: "demo" }, el("h3", {}, "Give it numbers"), input, picture, note, go);
}

export function hero(start) {
  return el("header", { className: "hero" },
    el("h1", {}, "Write it messy. ", el("span", {}, "Hand it in clean.")),
    el("p", {}, "Documents, spreadsheets and slides in your browser, with a writing companion that fixes your typing, checks your grammar and figures, and builds from your notes."),
    el("div", { className: "hero-go" }, el("button", { className: "primary", onclick: () => start("write") }, "Start writing"), el("button", { onclick: () => start("sheet") }, "Open a spreadsheet"), el("button", { onclick: () => start("slides") }, "Make slides")),
    el("p", { className: "dim" }, "No account needed. Your files stay on this device unless you switch on cloud sync."));
}

export function showcase(makeSlides, templates) {
  const points = [
    ["Opens your files", "Word, Excel and PowerPoint formats, PDF, and more. Keep the original of anything complex."],
    ["Works without a connection", "Once you have visited, it opens from this device."],
    [`${templates} templates`, "Decks, documents and sheets to start from."],
    ["Bring your own AI", "Run an open model in this browser, connect your own, or use the built-in rules."],
    ["Numbers that think", "Drag a figure in a sentence and the rest follow. Give a guess as a range and see the odds."],
    ["Room to change your mind", "Keep two wordings of a sentence in place, and get back the parts you cut."],
    ["Humanise and AI check", "See what makes writing sound like a machine, then fix it in your own voice. A guide, not proof."],
    ["PDF tools", "Merge, split, sign, redact and convert, all on this device."],
    ["On your phone too", "Scan a code to carry a file across."],
  ];
  return el("section", { className: "showcase" },
    el("h2", {}, "Try it here"),
    el("div", { className: "demos" }, fixDemo(), chartDemo(makeSlides)),
    el("div", { className: "points" }, points.map(([t, d]) => el("div", {}, el("h3", {}, t), el("p", {}, d)))),
    el("p", { className: "dim" }, "Spelling and grammar rules can be wrong, so read what matters before you send it."));
}
