// Every tool, in one searchable list. The ribbon stays small; press Ctrl+/ to find anything.
import { el, ask, download } from "./ui.js";
import * as W from "./writing.js";
import { polish } from "./human.js";
import { define, synonyms } from "./research.js";
import { askAI, controls } from "./ai.js";

export const show = (title, body) => {
  const d = document.getElementById("dialog");
  d.replaceChildren(el("h2", {}, title), ...(Array.isArray(body) ? body : [typeof body === "string" ? el("pre", { className: "out" }, body) : body]),
    el("div", { className: "row" }, el("button", { className: "primary", onclick: () => d.close() }, "Close")));
  d.oncancel = null;
  if (!d.open) d.showModal();
};
const one = async (title, label, value = "") => (await ask(title, [{ name: "v", label, value }]))?.v;
const lines = (t) => t.split("\n");
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
const SMALL = new Set("a an and as at but by for in nor of on or the to up via with".split(" "));
const titleCase = (t) => t.toLowerCase().replace(/[\p{L}'’]+/gu, (w, i) => (i && SMALL.has(w) ? w : cap(w)));
const roman = (n) => [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, "");
const words = (n) => { const a = "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(" "), t = ",,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety".split(",");
  if (n < 20) return a[n]; if (n < 100) return t[Math.floor(n / 10)] + (n % 10 ? "-" + a[n % 10] : ""); if (n < 1000) return a[Math.floor(n / 100)] + " hundred" + (n % 100 ? " and " + words(n % 100) : "");
  for (const [v, name] of [[1e9, "billion"], [1e6, "million"], [1000, "thousand"]]) if (n >= v) return words(Math.floor(n / v)) + " " + name + (n % v ? " " + words(n % v) : ""); };

// [name, fn] — each changes the selected text, or the whole file when nothing is selected.
const TEXT = {
  "Change case": [["UPPER CASE", (t) => t.toUpperCase()], ["lower case", (t) => t.toLowerCase()], ["Title Case", titleCase], ["Sentence case", (t) => t.toLowerCase().replace(/(^\s*|[.!?]\s+)(\p{L})/gu, (_, a, b) => a + b.toUpperCase()).replace(/\bi\b/g, "I")], ["Capitalise Each Word", (t) => t.replace(/\p{L}[\p{L}'’]*/gu, cap)], ["tOGGLE cASE", (t) => [...t].map((c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())).join("")]],
  "Clean up": [["Fix grammar and punctuation", (t) => W.fixAll(t)], ["Remove extra spaces", (t) => t.replace(/[^\S\n]{2,}/g, " ")], ["Trim line ends", (t) => t.replace(/[^\S\n]+$/gm, "")], ["Curly quotes", (t) => t.replace(/(^|[\s([{])"/g, "$1“").replace(/"/g, "”").replace(/(^|[\s([{])'/g, "$1‘").replace(/'/g, "’")], ["Straight quotes", (t) => t.replace(/[“”]/g, '"').replace(/[‘’]/g, "'")], ["Smart dashes and ellipses", (t) => t.replace(/ -- | - /g, " – ").replace(/--/g, "—").replace(/\.\.\./g, "…")], ["Remove emoji", (t) => t.replace(/\p{Extended_Pictographic}/gu, "")], ["Remove accents", (t) => t.normalize("NFD").replace(/\p{M}/gu, "")], ["Remove web addresses", (t) => t.replace(/https?:\/\/\S+/g, "")], ["Remove [1] citation marks", (t) => t.replace(/\[\d+(?:[,–-]\s*\d+)*\]/g, "")], ["Tabs to spaces", (t) => t.replace(/\t/g, "  ")]],
  "Rewrite (on this device)": [["Humanise: plain natural wording", (t) => polish(t)], ["Make it formal", W.formalize], ["Cut wordy phrases", W.concise], ["Use contractions", (t) => W.humanize(t)], ["British spelling", (t) => t.replace(/\b(\w+?)iz(e|ed|es|ing|ation|ations)\b/g, (m, a, b) => (W.known(a + "is" + b) && a.length > 2 ? a + "is" + b : m)).replace(/\b(col|fav|hon|hum|lab|neighb)or(s|ed|ing|ite|ites)?\b/gi, "$1our$2").replace(/\b(cent|met|theat|lit)er(s)?\b/gi, "$1re$2")], ["American spelling", (t) => t.replace(/\b(\w{3,}?)is(e|ed|es|ing|ation|ations)\b/g, (m, a, b) => (W.known(a + "iz" + b) ? a + "iz" + b : m)).replace(/\b(col|fav|hon|hum|lab|neighb)our/gi, "$1or").replace(/\b(cent|met|theat|lit)re(s)?\b/gi, "$1er$2")]],
  Convert: [["Numbers to words", (t) => t.replace(/(?<![\d.,])\d{1,9}(?![\d.,]*\d)/g, (n) => words(+n))], ["Numbers to Roman numerals", (t) => t.replace(/(?<![\d.])\d{1,4}(?![\d.]*\d)/g, (n) => (+n > 0 && +n < 4000 ? roman(+n) : n))], ["Add thousands separators", (t) => t.replace(/(?<![\d.,])\d{5,}/g, (n) => (+n).toLocaleString("en-US"))], ["Reverse text", (t) => [...t].reverse().join("")], ["Make an acronym", (t) => (t.match(/\b\p{L}/gu) || []).join("").toUpperCase()], ["URL slug", (t) => t.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")], ["camelCase", (t) => t.toLowerCase().replace(/[^a-z0-9]+(\w)/g, (_, c) => c.toUpperCase())], ["snake_case", (t) => t.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_")], ["ROT13", (t) => t.replace(/[a-z]/gi, (c) => String.fromCharCode(((c.charCodeAt(0) - (c < "a" ? 65 : 97) + 13) % 26) + (c < "a" ? 65 : 97)))]],
  Lines: [["Sort lines A to Z", (t) => lines(t).sort((a, b) => a.localeCompare(b)).join("\n")], ["Sort lines Z to A", (t) => lines(t).sort((a, b) => b.localeCompare(a)).join("\n")], ["Sort lines by length", (t) => lines(t).sort((a, b) => a.length - b.length).join("\n")], ["Reverse line order", (t) => lines(t).reverse().join("\n")], ["Shuffle lines", (t) => lines(t).map((l) => [Math.random(), l]).sort((a, b) => a[0] - b[0]).map((x) => x[1]).join("\n")], ["Remove duplicate lines", (t) => [...new Set(lines(t))].join("\n")], ["Remove blank lines", (t) => lines(t).filter((l) => l.trim()).join("\n")], ["Number the lines", (t) => lines(t).map((l, i) => `${i + 1}. ${l}`).join("\n")], ["Bullet the lines", (t) => lines(t).map((l) => "• " + l).join("\n")], ["Remove bullets and numbers", (t) => lines(t).map((l) => l.replace(/^\s*(?:[•*-]|\d+[.)])\s+/, "")).join("\n")], ["Join lines", (t) => lines(t).join(" ")], ["One sentence per line", (t) => W.sentencesOf(t).join("\n")]],
};
const SYMBOLS = { Currency: "$ € £ ¥ ₹ ₩ ¢ ₿", Maths: "± × ÷ ≈ ≠ ≤ ≥ ∞ √ ∑ π µ Δ ° ½ ¼ ¾", Arrows: "→ ← ↑ ↓ ↔ ⇒ ⇔ ➤", Marks: "© ® ™ § ¶ † ‡ • · … – — ✓ ✗ ★", Greek: "α β γ δ ε θ λ μ σ φ ω Ω", Māori: "ā ē ī ō ū Ā Ē Ī Ō Ū" };
const INSERTS = [["Today’s date", () => new Date().toLocaleDateString()], ["Long date", () => new Date().toLocaleDateString(undefined, { dateStyle: "full" })], ["Time now", () => new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })], ["ISO date", () => new Date().toISOString().slice(0, 10)], ["Random ID", () => crypto.randomUUID()], ["Placeholder paragraph", () => "Write the main idea of this paragraph here. Support it with one example. Then say why it matters to the reader."], ["Email sign-off", () => "Kind regards,\n[Your name]"], ["Signature line", () => "\n\n______________________\nName and date"], ["Checkbox", () => "☐ "], ["Ticked box", () => "☑ "]];
const AI = [["improve", "Improve writing"], ["humanize", "Humanise (make it sound natural)"], ["shorten", "Shorten"], ["expand", "Expand (make it bigger)"], ["formal", "Make formal"], ["casual", "Make casual"], ["grammar", "Proofread"], ["continue", "Continue writing"], ["summarize", "Summarise"], ["outline", "Outline this topic"], ["titles", "Suggest titles"], ["critique", "Critique my work"], ["factcheck", "Fact check with web search"], ["answer", "Answer this question"]];

export function allTools(env) {
  const list = [];
  const add = (group, name, run, app = "all") => list.push({ group, name, run, app });
  for (const [group, items] of Object.entries(TEXT)) for (const [name, fn] of items) add(group, name, (api) => api.transform(fn));
  add("Clean up", "Find and replace everywhere", async (api) => { const v = await ask("Find and replace", [{ name: "a", label: "Find" }, { name: "b", label: "Replace with" }]); if (v?.a) api.transform((t) => t.split(v.a).join(v.b)); });
  add("Lines", "Add text before and after each line", async (api) => { const v = await ask("Wrap lines", [{ name: "a", label: "Before" }, { name: "b", label: "After" }]); if (v) api.transform((t) => lines(t).map((l) => v.a + l + v.b).join("\n")); });

  for (const [name, fn] of INSERTS) add("Insert", name, (api) => api.insert(fn()));
  for (const [name, chars] of Object.entries(SYMBOLS)) add("Insert", `${name} symbols`, (api) => show(`${name} symbols`, el("div", { className: "chips" }, chars.split(" ").map((c) => el("button", { onclick: () => { document.getElementById("dialog").close(); api.insert(c); } }, c)))));
  add("Insert", "Auto typer: type text out", async (api) => {
    const v = await ask("Auto typer", [{ name: "t", label: "Text to type (\\n for a new line)" }, { name: "s", label: "Speed", options: [["25", "Fast"], ["70", "Human"], ["150", "Slow"]], value: "70" }], "Type it");
    if (v?.t) env.autotype(api, v.t.replace(/\\n/g, "\n"), +v.s);
  });
  add("Insert", "Text shortcuts (snippets)", async () => {
    const v = await ask("New shortcut", [{ name: "k", label: "Short word, for example ;addr" }, { name: "t", label: "Expands to" }], "Save");
    if (v?.k && v.t) { W.memory.snippets[v.k] = v.t.replace(/\\n/g, "\n"); W.remember(); show("Saved", Object.entries(W.memory.snippets).map(([k, t]) => `${k} → ${t}`).join("\n")); }
  });

  add("Check", "Writing report: readability and flow", (api) => { const a = W.analyse(api.text()); show("Writing report", [el("p", {}, `${a.words} words · ${a.sentences} sentences · ${a.paragraphs} paragraphs`), el("p", {}, `Reading ease ${a.ease}/100 (${a.level}), school grade ${a.grade}. Average sentence ${a.averageSentence} words.`), el("p", {}, `Read in ${a.readingMinutes} min, say aloud in ${a.speakingMinutes} min.`), el("ul", {}, (a.flow.length ? a.flow : ["The flow looks good."]).map((f) => el("li", {}, f)))]); });
  add("Check", "Every spelling and grammar problem", (api) => { const t = api.text(), p = W.check(t); show(`${p.length} things to look at`, el("ul", {}, p.slice(0, 80).map((x) => el("li", {}, el("b", {}, t.slice(x.at, x.at + Math.min(x.length, 60))), ` ${x.message} ${x.fix[0] ? "→ " + x.fix[0] : ""}`)))); });
  add("Check", "Word frequency", (api) => { const c = {}; for (const w of W.wordsOf(api.text().toLowerCase())) c[w] = (c[w] || 0) + 1; show("Most used words", Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([w, n]) => `${n}  ${w}`).join("\n")); });
  add("Check", "Repeated phrases", (api) => { const w = W.wordsOf(api.text().toLowerCase()), c = {}; for (let i = 0; i + 3 <= w.length; i++) { const k = w.slice(i, i + 3).join(" "); c[k] = (c[k] || 0) + 1; } show("Phrases used more than once", Object.entries(c).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([k, n]) => `${n}×  ${k}`).join("\n") || "None."); });
  add("Check", "Longest sentence", (api) => show("Longest sentence", W.analyse(api.text()).longest || "No sentences yet."));
  add("Check", "Words this file uses that are not in the dictionary", (api) => show("Unknown words", [...new Set(W.wordsOf(api.text()).filter((w) => !W.known(w)))].join("\n") || "None."));
  add("Check", "My learned dictionary", async () => { const v = await ask("Learned dictionary", [{ name: "add", label: "Add a word" }, { name: "remove", label: `Remove a word (${W.memory.words.join(", ") || "none yet"})` }], "Save"); if (v?.add) W.addWord(v.add.trim()); if (v?.remove) W.removeWord(v.remove.trim()); env.recheck(); });
  add("Check", "What it has learned about my style", () => { const s = W.styleProfile(); show("Your writing style", `Sentences learned: ${s.sentences}\nAverage sentence: ${s.averageSentenceWords} words\nWords you favour: ${s.favouriteWords.join(", ") || "not enough writing yet"}`); });
  add("Check", "Forget everything learned", async () => { if (await ask("Forget your learned words, style and shortcuts?", [], "Forget")) W.forgetAll(); });
  add("Check", "Define a word", async (api) => { const w = await one("Define", "Word", api.selection().trim()); if (w) show(w, (await define(w)).map((d) => `${d.part}: ${d.text}`).join("\n\n") || "No definition found."); });
  add("Check", "Synonyms (thesaurus)", async (api) => { const picked = api.selection().trim(), w = await one("Synonyms", "Word", picked); if (w) show(`Instead of “${w}”`, el("div", { className: "chips" }, (await synonyms(w)).map((s) => el("button", { onclick: () => { document.getElementById("dialog").close(); picked ? api.replace(s) : api.insert(s); } }, s)))); });

  add("Listen and speak", "Read aloud", (api) => { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance((api.selection() || api.text()).slice(0, 30000))); });
  add("Listen and speak", "Stop reading", () => speechSynthesis.cancel());
  add("Listen and speak", "Dictate by voice", (api) => env.dictate(api));

  add("View", "Focus mode", () => document.body.classList.toggle("focus"));
  add("View", "Light or dark screen", () => { document.body.classList.toggle("dark"); localStorage.setItem("mosaic-office-theme", document.body.classList.contains("dark") ? "dark" : "light"); });
  add("View", "Full screen", () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()));
  add("View", "Assistant panel", () => env.panel());
  add("View", "Open another file side by side", () => env.beside());
  add("View", "Writing timer (25 minutes)", () => env.timer(25));
  add("View", "Word goal", async (api) => { const n = +(await one("Word goal", "Words", "500")); if (n) env.goal(api, n); });
  add("View", "Word suggestions on or off", () => env.toggle("predict", "Suggestions while you type"));
  add("View", "Spelling and grammar underlines on or off", () => env.toggle("underline", "Underlines"));
  add("View", "Auto-correct on or off", () => env.toggle("autocorrect", "Auto-correct"));

  for (const [task, name] of AI) add(controls.name, name, (api) => env.ai(api, task));
  add(controls.name, "Translate", async (api) => { const to = await one("Translate", "Into which language?", "Te reo Māori"); if (to) env.ai(api, "translate", "Translate into " + to); });
  add(controls.name, "Tell the AI what to do", async (api) => { const v = await one("Ask " + controls.name, "Instruction"); if (v) env.ai(api, "custom", v); });
  add(controls.name, "Read text from a picture or PDF", (api) => env.ocr(api));
  add(controls.name, "Make a presentation about a topic", async () => { const v = await one("Make a presentation", "Topic"); if (v) env.aiDeck(v); });
  add(controls.name, "Make a table from a request", async () => { const v = await one("Make a table", "What should the table hold?"); if (v) env.aiSheet(v); });
  add(controls.name, "Write a formula from plain words", async (api) => { const v = await one("Formula from words", "What should it work out?"); if (v) api.insert((await askAI("formula", v, { context: api.text().slice(0, 3000) })).text); }, "sheet");

  add("Share and save", "Share a copy by link", () => env.share());
  add("Share and save", "Edit together, live", () => env.live());
  add("Share and save", "Version history", () => env.versions());
  add("Share and save", "Save a version now", () => env.snapshot());
  add("Share and save", "Download as plain text", (api) => download((env.doc().title || "file") + ".txt", new Blob([api.text()])));
  add("Share and save", "Send as email (opens your mail app)", (api) => { location.href = `mailto:?subject=${encodeURIComponent(env.doc().title)}&body=${encodeURIComponent((api.selection() || api.text()).slice(0, 1800))}`; });
  add("Share and save", "Download as email file (.eml)", (api) => download((env.doc().title || "mail") + ".eml", new Blob([`Subject: ${env.doc().title}\r\nX-Unsent: 1\r\nContent-Type: text/plain; charset=utf-8\r\n\r\n${api.text()}`], { type: "message/rfc822" })));
  add("Share and save", "Print or save as PDF", () => print());
  add("Share and save", "Copy all text", (api) => navigator.clipboard.writeText(api.text()));
  return list;
}

export function palette(tools, api) {
  const d = document.getElementById("dialog"), mine = tools.filter((t) => t.app === "all" || t.app === api.type).concat((api.tools || []).map(([group, name, run]) => ({ group, name, run })));
  const list = el("div", { className: "palette" });
  const fill = (q) => {
    const found = mine.filter((t) => (t.group + " " + t.name).toLowerCase().includes(q.toLowerCase()));
    let group = "";
    list.replaceChildren(...found.flatMap((t) => [t.group !== group && el("h3", {}, (group = t.group)), el("button", { onclick: async () => { d.close(); api.restore?.(); try { await t.run(api); } catch (e) { show("That did not work", e.message); } } }, t.name)]).filter(Boolean));
  };
  const search = el("input", { type: "search", placeholder: `Search ${mine.length} tools`, "aria-label": "Search tools", oninput: () => fill(search.value), onkeydown: (e) => { if (e.key === "Enter") { e.preventDefault(); list.querySelector("button")?.click(); } } });
  d.replaceChildren(search, list);
  d.oncancel = null;
  fill("");
  d.showModal();
  search.focus();
}
