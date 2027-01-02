// The quiet companion: underlines, next-word suggestions, and a side panel for checks, research and AI.
import { deepCheck, LIMIT as DEEP_LIMIT } from "./languagetool.js";
import { MODELS, load, ready } from "./model.js";
import { claimOf, factCheck } from "./factcheck.js";
import { el } from "./ui.js";
import * as W from "./writing.js";
import { SOURCES, STYLES, cite, inText } from "./research.js";
import { askAI, controls, setControls, listModels, detectContext, FREE, listFree } from "./ai.js";
import { feedback } from "./mind.js";
import { command, loadChat, saveChat } from "./acacia.js";
import { settings as typing, setTyping } from "./typing.js";
import { smartOn } from "./smart.js";
import { coach, relevantTo } from "./coach.js";
import { understandDocument } from "./understand.js";
import { esc } from "./ooxml.js";

const pref = (k, d) => (localStorage.getItem("mosaic-office-" + k) ?? d) === "1";
export const prefs = { predict: pref("predict", "1"), underline: pref("underline", "1"), autocorrect: pref("autocorrect", "0"), suggest: pref("suggest", "0"), busyOnly: pref("busyOnly", "0"), coach: pref("coach", "1"), facts: pref("facts", "1") };
export const setPref = (k, v) => { prefs[k] = v; localStorage.setItem("mosaic-office-" + k, v ? "1" : "0"); };
const TYPOS = { teh: "the", adn: "and", recieve: "receive", seperate: "separate", definately: "definitely", occured: "occurred", wich: "which", thier: "their", becuase: "because", wiht: "with", taht: "that", untill: "until", enviroment: "environment", goverment: "government", i: "I" };

const BLOCKS = "p,li,h1,h2,h3,h4,h5,h6,td,th,blockquote,pre,div";
// Text of each innermost block, with a map back to its text nodes.
function blocks(page) {
  const out = [];
  for (const b of page.querySelectorAll(BLOCKS)) {
    if (b.querySelector(BLOCKS) || b.closest("pre,nav")) continue;
    const walker = document.createTreeWalker(b, NodeFilter.SHOW_TEXT), nodes = [];
    let text = "";
    for (let n = walker.nextNode(); n; n = walker.nextNode()) { nodes.push([text.length, n]); text += n.data; }
    if (text.trim()) out.push({ text, nodes, el: b });
  }
  return out;
}
function rangeOf(block, at, length) {
  const point = (i) => { const [start, node] = block.nodes.findLast(([s, n]) => s <= i && i <= s + n.length) || block.nodes[0]; return [node, Math.min(node.length, i - start)]; };
  const r = document.createRange();
  r.setStart(...point(at)); r.setEnd(...point(at + length));
  return r;
}

export function assistant({ panel, getApi, getDoc, memory = null, tools = () => [], files, create, openLink, openFile, downloadFile, nextWord = async () => "", humanise = null }) {
  let page = null, problems = [], checkTimer = 0, idle = 0, chip = null, offer = "", tab = "ai", lastKey = "", results = [], answer = null, settings = false, history = loadChat(), busy = "", chat = { source: null }, styleName = "APA", badge = null, ghostTimer = 0, draft = "", runId = 0;
  // only paragraphs that changed are checked again, so long documents do not slow typing
  let checked = new Map();
  // A browser updates every live underline on every keystroke, so only those on screen are drawn.
  const make = (p) => (p.block.el.isConnected && p.block.nodes.every(([, n]) => n.isConnected && p.block.el.contains(n)) ? rangeOf(p.block, Math.min(p.at, p.block.nodes.at(-1)[0] + p.block.nodes.at(-1)[1].length), p.length) : null);
  const paint = () => {
    if (!CSS.highlights) return;
    const seen = new Map(), edge = innerHeight + 400;
    const onScreen = (el) => { if (!seen.has(el)) { const r = el.getBoundingClientRect(); seen.set(el, r.bottom > -400 && r.top < edge); } return seen.get(el); };
    const ranges = { spelling: [], grammar: [], style: [] };
    // problems are in page order, so stop once we are past the bottom of the screen
    if (prefs.underline) for (const p of problems) {
      if (onScreen(p.block.el)) { try { const r = make(p); if (r) ranges[p.type]?.push(r); } catch { /* the text changed; the next check will catch up */ } }
      else if (p.block.el.getBoundingClientRect().top >= edge) break;
    }
    for (const [type, list] of Object.entries(ranges)) if (list.length) CSS.highlights.set(type, new Highlight(...list)); else CSS.highlights.delete(type);
  };
  let painting = 0;
  const repaint = () => (painting ||= requestAnimationFrame(() => { painting = 0; paint(); }));
  // checks in short slices, so a very long document never holds up a keypress
  const run = () => {
    const mine = ++runId, list = page && W.ready() ? blocks(page) : [], found = [], kept = new Map();
    let i = 0;
    const slice = () => {
      if (mine !== runId) return;
      const until = performance.now() + 12;
      while (i < list.length && performance.now() < until) {
        const b = list[i++], hits = checked.get(b.text) || W.check(b.text);
        kept.set(b.text, hits);
        for (const p of hits) found.push({ ...p, word: b.text.slice(p.at, p.at + p.length), block: b });
      }
      if (i < list.length) return setTimeout(slice);
      problems = found; checked = kept;
      paint();
      if (!panel.hidden && tab === "check") draw();
    };
    slice();
  };
  const recheck = () => { clearTimeout(checkTimer); checkTimer = setTimeout(run, 500); };
  const apply = (p, text) => {
    page.focus();
    const s = getSelection();
    const range = make(p);
    if (!range) return hidePop();
    s.removeAllRanges(); s.addRange(range);
    document.execCommand(text ? "insertText" : "delete", false, text);
    page.dispatchEvent(new Event("input"));
    hidePop(); run();
  };

  /* popup on an underlined word */
  const pop = el("div", { className: "pop", hidden: true });
  document.body.append(pop);
  const hidePop = () => (pop.hidden = true);
  function onClick(e) {
    const s = getSelection();
    if (!prefs.underline || !s.isCollapsed) return hidePop();
    const p = problems.find((x) => x.block.el.contains(s.anchorNode) && make(x)?.isPointInRange(s.anchorNode, s.anchorOffset));
    if (!p) return hidePop();
    const fixes = p.fix.length ? p.fix : p.type === "spelling" ? W.suggest(p.word) : [];
    const b = (label, fn, cls) => el("button", { className: cls, onmousedown: (ev) => ev.preventDefault(), onclick: fn }, label);
    pop.replaceChildren(el("p", {}, p.message), ...fixes.map((f) => b(f || "Delete it", () => apply(p, f), "primary")),
      ...(p.type === "spelling" ? [b("Add to my dictionary", () => { W.addWord(p.word); checked = new Map(); hidePop(); run(); }), b("Ignore", () => { W.ignoreWord(p.word); checked = new Map(); hidePop(); run(); })] : []));
    pop.hidden = false;
    pop.style.left = Math.min(e.clientX, innerWidth - 260) + "px";
    pop.style.top = Math.min(e.clientY + 14, innerHeight - pop.offsetHeight - 8) + "px";
  }

  /* next word */
  const hideChip = () => { clearTimeout(ghostTimer); chip?.remove(); chip = null; offer = ""; };
  const before = () => {
    const s = getSelection();
    if (!s.isCollapsed || !page?.contains(s.anchorNode) || s.anchorNode.nodeType !== 3) return null;
    const after = s.anchorNode.data.slice(s.anchorOffset);
    return /^[\p{L}]/u.test(after) ? null : s.anchorNode.data.slice(0, s.anchorOffset);
  };
  function predict() {
    hideChip();
    const text = before();
    if (!prefs.predict || text == null) return;
    const part = /[\p{L}'’]+$/u.exec(text)?.[0];
    if (part) { const w = part.length > 2 && W.complete(part, 1)[0]; if (w) offer = w.slice(part.length); }
    else if (/\s$/.test(text)) offer = W.predict(text);
    if (offer) return showGhost();
    const last = /([\p{L}'’]+)\s$/u.exec(text)?.[1];
    if (last) nextWord(last).then((w) => { if (w && before() === text && !offer) { offer = w; showGhost(); } });
    if (controls.brain === "local" && controls.ghost && /[.!?,]?\s$/.test(text)) ghostTimer = setTimeout(async () => {
      try {
        const { text: more } = await askAI("continue", text.slice(-1500), { maxTokens: 32 });
        if (before() !== text) return;
        offer = more.split("\n")[0].trim();
        if (offer) showGhost();
      } catch { /* stay quiet: suggestions are a bonus */ }
    }, 900);
  }
  function showGhost() {
    const rect = getSelection().getRangeAt(0).getBoundingClientRect();
    if (!rect.height) return (offer = "");
    chip = el("span", { className: "ghost" }, offer, el("kbd", {}, "Tab"));
    document.body.append(chip);
    chip.style.left = Math.min(rect.right + 2, innerWidth - chip.offsetWidth - 8) + "px";
    chip.style.top = rect.bottom + 2 + "px";
  }
  function onKeydown(e) {
    if (e.key === "Tab" && offer) { e.preventDefault(); e.stopImmediatePropagation(); document.execCommand("insertText", false, offer + " "); hideChip(); }
    else if (e.key === "Escape") { hideChip(); hidePop(); }
    else if (e.key === " " || e.key === "Enter") {
      const text = before(), word = text && /\S+$/.exec(text)?.[0];
      if (!word) return;
      const swap = W.memory.snippets[word] ?? (prefs.autocorrect && Object.hasOwn(TYPOS, word.toLowerCase()) ? TYPOS[word.toLowerCase()] : null);
      if (swap == null || swap === word) return;
      const s = getSelection(), r = document.createRange();
      r.setStart(s.anchorNode, s.anchorOffset - word.length); r.setEnd(s.anchorNode, s.anchorOffset);
      s.removeAllRanges(); s.addRange(r);
      document.execCommand("insertText", false, word[0] === word[0].toUpperCase() && !W.memory.snippets[word] ? swap[0].toUpperCase() + swap.slice(1) : swap);
    }
  }
  function onInput(e) {
    hidePop(); recheck(); hideChip(); setTimeout(predict); // after auto-correct has put the cursor back
    if (e) sentenceTip(e);
    W.memory.hours[new Date().getHours()]++;
    clearTimeout(idle);
    idle = setTimeout(() => { if (page && controls.learn) W.learn(lastLine()); autoResearch(); }, 8000);
  }
  // only the paragraph being written, so the same text is not learned again and again
  const lastLine = () => getSelection().anchorNode?.parentElement?.closest(BLOCKS)?.textContent || "";

  /* one quiet line under the page: what is wrong in the sentence just finished, a better way to say it, or a figure to check */
  const hint = el("button", { className: "hint", hidden: true, onmousedown: (e) => e.preventDefault() });
  // grammar first, because a mistake matters more than style
  function proofread(said) {
    const found = prefs.underline ? W.check(said, { spelling: false, style: false }).filter((p) => p.fix[0] != null) : [];
    if (!found.length) return prefs.coach ? coach(said) : null;
    let rewrite = said, taken = said.length;
    for (const p of [...found].sort((a, b) => b.at - a.at)) if (p.at + p.length <= taken) { rewrite = rewrite.slice(0, p.at) + p.fix[0] + rewrite.slice(p.at + p.length); taken = p.at; }
    return { why: found[0].message, rewrite };
  }
  function sentenceTip(e) {
    if (e.inputType !== "insertText" || !/^[.!?]$/.test(e.data || "")) return;
    const s = getSelection(), node = s.anchorNode, foot = page.closest("main")?.querySelector(".foot");
    if (!foot || node?.nodeType !== 3) return;
    const end = s.anchorOffset, start = Math.max(0, ...[...node.data.slice(0, end - 1).matchAll(/[.!?]\s+/g)].map((m) => m.index + m[0].length));
    const said = node.data.slice(start, end), tip = proofread(said), here = page;
    hint.hidden = !tip;
    const offer = (label, body, rewrite, use) => {
      if (hint.parentElement !== foot) foot.append(hint);
      hint.hidden = false;
      hint.textContent = label;
      hint.onclick = () => {
        const at = node.isConnected ? node.data.indexOf(said) : -1;
        if (at < 0) return (hint.hidden = true);
        const swap = () => { const r = document.createRange(); r.setStart(node, at); r.setEnd(node, at + said.length); page.focus(); s.removeAllRanges(); s.addRange(r); document.execCommand("insertText", false, rewrite); hidePop(); hint.hidden = true; };
        pop.replaceChildren(...body, ...(rewrite ? [el("button", { className: "primary", onmousedown: (ev) => ev.preventDefault(), onclick: swap }, use)] : []), el("button", { onclick: () => { hidePop(); hint.hidden = true; } }, "Keep mine"));
        pop.hidden = false;
        const box = hint.getBoundingClientRect();
        pop.style.left = Math.max(8, Math.min(box.left, innerWidth - 260)) + "px";
        pop.style.top = Math.max(8, box.top - pop.offsetHeight - 8) + "px";
      };
    };
    if (tip) offer("✦ " + tip.why + " See it", [el("p", {}, tip.why), el("div", {}, tip.rewrite)], tip.rewrite, "Use it");
    // the fact check answers a moment later, and only speaks up when a figure differs
    if (prefs.facts) factCheck(said).then((f) => {
      if (f?.state !== "differs" || page !== here || !node.isConnected || !node.data.includes(said)) return;
      offer(`✦ Check ${f.number.text}: Wikipedia gives ${f.found.text}. See it`, factBody(f), said.replace(f.number.text, f.found.text), "Use " + f.found.text);
    }).catch(() => {});
  }
  const factBody = (f) => [el("p", {}, f.quote ? `“${f.quote}”` : "Wikipedia has nothing that settles this figure."), f.url ? el("p", {}, el("a", { href: f.url, target: "_blank", rel: "noopener" }, f.source + " · Wikipedia")) : null].filter(Boolean);

  async function checkFacts(out) {
    const claims = (getApi()?.text() || "").split(/(?<=[.!?])\s+|\n+/).filter(claimOf).slice(0, 12);
    out.replaceChildren(el("p", { className: "dim" }, claims.length ? "Looking up the names…" : "No sentences with a name and a figure to check."));
    const lines = [];
    for (const c of claims) {
      try {
        const f = await factCheck(c);
        const mark = f.state === "agrees" ? "✓ Matches Wikipedia" : f.state === "differs" ? `✗ Check ${f.number.text}: Wikipedia gives ${f.found.text}` : "? Could not confirm";
        lines.push(el("div", { className: "tip" }, el("b", {}, mark), el("p", {}, f.sentence), ...(f.state === "differs" ? factBody(f) : [])));
      } catch { lines.push(el("p", { className: "dim" }, "Wikipedia could not be reached.")); break; }
      out.replaceChildren(...lines);
    }
  }

  /* research */
  const busyHour = () => { const top = [...W.memory.hours].sort((a, b) => b - a)[5]; return W.memory.hours[new Date().getHours()] >= Math.max(1, top); };
  async function search(q, source = "papers") {
    results = [{ kind: "note", title: "Searching…" }]; draw();
    try { results = await SOURCES[source](q); if (!results.length) results = [{ kind: "note", title: "Nothing found." }]; }
    catch (e) { results = [{ kind: "note", title: e.message }]; }
    draw();
  }
  async function autoResearch() {
    const api = getApi();
    if (!prefs.suggest || !api || (prefs.busyOnly && !busyHour())) return;
    const keys = W.keywords(api.text().slice(-1500), 4).join(" ");
    if (!keys || keys === lastKey || W.wordsOf(api.text()).length < 30) return;
    lastKey = keys;
    let found;
    try { found = relevantTo(keys.split(" "), await SOURCES.papers(keys)); } catch { return; }
    if (!found.length) return; // nothing on your subject: stay quiet
    results = found;
    if (panel.hidden) badge?.classList.add("new"); else draw();
  }
  const addSource = (s) => {
    if (!getApi()) return;
    const doc = getDoc(), api = getApi();
    (doc.data.sources ||= []).some((x) => x.url === s.url) || doc.data.sources.push(s);
    api.insert(inText(s));
  };
  function bibliography() {
    if (!getApi()) return;
    const list = [...(getDoc().data.sources || [])].sort((a, b) => cite(a).localeCompare(cite(b)));
    if (list.length) getApi().insertHTML(`<h2>References</h2>${list.map((s) => `<p>${esc(cite(s, styleName))}</p>`).join("")}`);
  }
  const card = (s) => s.kind === "note" ? el("p", { className: "dim" }, s.title) : el("article", {},
    el("a", { href: s.url, target: "_blank", rel: "noopener noreferrer" }, s.title),
    el("p", { className: "dim" }, [s.authors.slice(0, 3).map((a) => a[0]).join(", "), s.year, s.venue, s.cited != null && `cited ${s.cited}`].filter(Boolean).join(" · ")),
    s.summary && el("p", {}, s.summary),
    el("button", { onclick: () => addSource(s) }, "Cite here"), " ", el("button", { onclick: () => navigator.clipboard.writeText(cite(s, styleName)) }, "Copy reference"));

  /* AI */
  // the chat: every question and order goes through here
  const say = (message) => { history.push(message); history = history.slice(-60); saveChat(history); };
  // every order is its own background job, so you can keep typing and ask for the next thing
  let queue = Promise.resolve();
  function converse(request) {
    open("ai");
    request = request.trim();
    if (!request) return;
    const api = getApi(), picked = api?.selection() || "", doc = getDoc(), text = api?.text() || "";
    const before = history.filter((m) => !m.busy);
    say({ role: "you", text: request });
    const job = { role: "acacia", busy: "Waiting its turn…", text: "" };
    say(job); draft = ""; draw();
    const run = async () => {
      const onStep = (s) => { job.busy = s; draw(); };
      onStep("Working…");
      await new Promise((ok) => setTimeout(ok));
      let result;
      try {
        chat.history = before;
        const r = await command(request, { doc, text, selection: picked, tools: [...(api?.tools || []).map(([group, name]) => ({ group, name })), ...tools()], memory, files, create, openLink, onStep }, chat);
        result = { ...r, picked: r.replaces ? picked : "" };
      } catch (e) { result = { text: e.message, failed: true }; }
      delete job.busy; Object.assign(job, result); saveChat(history); draw();
      if (panel.hidden) badge?.classList.add("new");
    };
    // jobs run in order, so "now put that in slides" always has its "that"
    return (queue = queue.then(run));
  }
  // the quick buttons work on the selection, or the whole file
  async function ai(api, task, instruction = "") {
    open("ai");
    const picked = api.selection();
    const text = picked || (task === "continue" ? api.text().slice(-3000) : task === "answer" ? W.sentencesOf(api.text()).filter((s) => s.endsWith("?")).at(-1) || api.text().slice(-500) : api.text());
    if (!text.trim()) return (say({ role: "acacia", text: "Write or select something first." }), draw());
    if (busy) return;
    busy = "Thinking…"; draw();
    const started = Date.now();
    try { say({ role: "acacia", ...(await askAI(task, text, { instruction, context: api.text(), search: ["answer", "factcheck"].includes(task), signal: AbortSignal.timeout(controls.brain === "browser" ? 180000 : controls.brain === "free" ? 60000 : Math.max(10, +controls.budget || 10) * 1000) })), understood: task, looked: [picked ? "your selection" : "your document"], picked, ms: Date.now() - started }); }
    catch (e) { say({ role: "acacia", text: e.name === "TimeoutError" ? "That took too long. Try a smaller piece." : e.message, failed: true }); }
    busy = ""; draw();
  }

  function controlsView() {
    const field = (label, node) => el("label", {}, label, node);
    const choose = (key, options) => { const n = el("select", { onchange: () => { setControls({ [key]: n.value, ...(key === "brain" ? { key: "" } : {}) }); draw(); } }, options.map(([v, t]) => el("option", { value: v, selected: controls[key] === v }, t))); return n; };
    const text = (key, type, placeholder) => { const n = el("input", { type, placeholder, value: controls[key], onchange: () => { setControls({ [key]: n.value.trim() }); } }); return n; };
    const box = (checked, label, onchange) => el("label", { className: "check" }, el("input", { type: "checkbox", checked, onchange: (e) => onchange(e.target.checked) }), label);
    return [el("h3", {}, "Controls"),
      field("Name", text("name", "text", "Acacia")),
      field("Brain", choose("brain", [["builtin", "Built in (private, no key)"], ["browser", "Open model, runs in this browser"], ["free", "Free online models (your own free key)"], ["local", "My local model (GGUF)"], ["own", "My own AI server"], ["gemini", "Gemini (this site's key)"]])),
      ...(controls.brain === "browser" ? browserControls(field) : []),
      ...(controls.brain === "free" ? freeControls(field) : []),
      ...(controls.brain === "local" ? localControls(field, text, box) : []),
      controls.brain === "own" && field("Server address", text("url", "url", "https://…")),
      (controls.brain === "own" || controls.brain === "gemini") && field(controls.brain === "own" ? "Server key (optional)" : "Access code", text("key", "password", "")),
      el("p", { className: "dim" }, controls.brain === "free" ? "What you ask about is sent to the service you choose, and to the next one you have a key for if it is busy. Free plans may keep or learn from it, so do not use them for anything private." : controls.brain === "browser" ? "The model runs on this device and your text is not sent to it over the internet. Research searches still send a few key words to Wikipedia and Crossref." : controls.brain === "local" ? "Your text goes only to the model on your computer. Research searches send a few key words to Wikipedia and Crossref." : controls.brain === "builtin" ? "I run on this device. I can check, tidy, summarise, search and build from what you give me, but I cannot write brand new prose." : "Your text is sent there only when you ask me for something."),
      field("Tone", choose("tone", ["natural", "formal", "friendly", "academic", "persuasive"].map((t) => [t, t]))),
      box(controls.learn, "Learn how I write (stays on this device)", (v) => setControls({ learn: v })),
      ...typingControls(field, box),
      ...memoryControls(field, box),
      box(prefs.predict, "Suggest words and phrases as I type", (v) => setPref("predict", v)),
      box(prefs.coach, "Offer a better way to build a sentence (one quiet line under the page)", (v) => { setPref("coach", v); hint.hidden = true; }),
      box(prefs.facts, "Check names and figures against Wikipedia as I write (only the name is sent)", (v) => { setPref("facts", v); hint.hidden = true; }),
      box(prefs.underline, "Underline spelling, grammar and style", (v) => { setPref("underline", v); run(); }),
      box(prefs.autocorrect, "Fix common typos automatically", (v) => setPref("autocorrect", v)),
      box(prefs.suggest, "Look up sources while I write", (v) => setPref("suggest", v)),
      el("button", { onclick: () => { W.forgetAll(); checked = new Map(); run(); draw(); } }, "Forget what you have learned"), " ",
      el("button", { className: "primary", onclick: () => { settings = false; draw(); } }, "Done")];
  }
  function freeControls(field) {
    const id = FREE[controls.free] ? controls.free : "openrouter", s = FREE[id];
    const which = el("select", { onchange: () => { setControls({ free: which.value }); draw(); } }, Object.entries(FREE).map(([k, v]) => el("option", { value: k, selected: k === id }, `${v.name}: ${v.about}${controls.freeKeys[k] ? " ✓" : ""}`)));
    const model = controls.freeModels[id] || s.model;
    const picker = el("select", { onchange: () => setControls({ freeModels: { ...controls.freeModels, [id]: picker.value } }) }, el("option", { value: model }, model));
    const note = el("p", { className: "dim", role: "status" }, controls.freeKeys[id] ? "Key saved in this browser." : "Free to get, no card needed.");
    const key = el("input", { type: "password", autocomplete: "off", value: controls.freeKeys[id] || "", placeholder: "Paste your free key", onchange: () => setControls({ freeKeys: { ...controls.freeKeys, [id]: key.value.trim() } }) });
    const go = el("button", { className: "primary", onclick: async () => {
      setControls({ freeKeys: { ...controls.freeKeys, [id]: key.value.trim() } });
      if (!key.value.trim()) return (note.textContent = "Paste a key first.");
      go.disabled = true; note.textContent = "Connecting…";
      try { const ids = await listFree(id); picker.replaceChildren(...[...new Set([model, ...ids])].map((m) => el("option", { value: m, selected: m === model }, m))); note.textContent = `Connected. ${ids.length} models to choose from.`; }
      catch (e) { note.textContent = e.message; }
      go.disabled = false;
    } }, "Connect");
    return [field("Service", which), field("Key", key), el("p", {}, el("a", { href: s.keys, target: "_blank", rel: "noopener noreferrer" }, `Get a free ${s.name} key ↗`)), go, note, field("Model", picker)];
  }
  function localControls(field, text, box) {
    const picker = el("select", { "aria-label": "Model", onchange: () => setControls({ model: picker.value }) }, el("option", { value: controls.model }, controls.model || "Whatever is loaded"));
    const note = el("p", { className: "dim" }, "Start a server, for example: llama-server -m yourmodel.gguf --port 8080");
    const load = async () => {
      try { const ids = await listModels(); const n = await detectContext(); picker.replaceChildren(...["", ...ids].map((m) => el("option", { value: m, selected: m === controls.model }, m || "Whatever is loaded"))); note.textContent = `Connected. ${ids.length} model${ids.length === 1 ? "" : "s"} available.` + (n ? ` It can read ${n} tokens at once, and I have set my limit to match.` : ""); }
      catch (e) { note.textContent = e.message; }
    };
    const preset = el("select", { "aria-label": "Server type", onchange: () => { if (preset.value) { setControls({ local: preset.value, model: "" }); draw(); } } }, [["", "Choose…"], ["http://localhost:8080/v1", "llama.cpp (llama-server)"], ["http://localhost:1234/v1", "LM Studio"], ["http://localhost:11434/v1", "Ollama"], ["http://localhost:5001/v1", "KoboldCpp"]].map(([v, t]) => el("option", { value: v }, t)));
    const number = (key, min, max, step) => { const n = el("input", { type: "number", min, max, step, value: controls[key], onchange: () => setControls({ [key]: Math.min(max, Math.max(min, +n.value || min)) }) }); return n; };
    return [field("Server type", preset), field("Address", text("local", "url", "http://localhost:8080/v1")), el("button", { onclick: load }, "Connect and list models"), note, field("Model", picker),
      field("Creativity (temperature)", number("temperature", 0, 2, 0.1)), field("Longest answer (tokens)", number("maxTokens", 16, 8000, 16)), field("Text sent to the model (characters)", number("contextChars", 1000, 200000, 1000)),
      box(controls.ghost, "Let my model suggest the next sentence when I pause", (v) => setControls({ ghost: v }))];
  }
  function typingControls(field, box) {
    const level = el("select", { "aria-label": "Auto-correct", onchange: () => setTyping({ level: level.value }) }, [["off", "Off"], ["gentle", "Gentle: only clear typos"], ["normal", "Normal"], ["strong", "Strong: for fast, messy typing"]].map(([v, t]) => el("option", { value: v, selected: typing.level === v }, t)));
    const delay = el("input", { type: "number", min: 0, max: 2000, step: 50, value: typing.delay, onchange: () => setTyping({ delay: Math.min(2000, Math.max(0, +delay.value || 0)) }) });
    const socket = el("input", { type: "url", placeholder: "wss://… (optional)", value: typing.socket, onchange: () => setTyping({ socket: /^wss:\/\/|^ws:\/\/(localhost|127\.)/.test(socket.value.trim()) ? socket.value.trim() : "" }) });
    const reader = controls.brain === "builtin"
      ? el("p", { className: "dim" }, "For very messy typing, choose an AI under Brain above: it can then read each line in context.")
      : box(smartOn(controls.brain, typing.smart), ["gemini", "own", "free"].includes(controls.brain) ? "Let my AI read messy lines (sends each line to it as you type)" : "Let my model read messy lines in context", (v) => setTyping({ smart: v }));
    const bold = el("select", { "aria-label": "How boldly to re-read", onchange: () => setTyping({ bold: bold.value }) }, [["careful", "Careful"], ["balanced", "Balanced"], ["bold", "Bold"]].map(([v, t]) => el("option", { value: v, selected: typing.bold === v }, t)));
    const pause = el("input", { type: "number", min: 400, max: 5000, step: 100, value: typing.pause, onchange: () => setTyping({ pause: Math.min(5000, Math.max(400, +pause.value || 1400)) }) });
    return [el("h3", {}, "Auto-correct"), field("Strength", level), reader,
      box(typing.lines, "Re-read whole lines", (v) => setTyping({ lines: v })), box(typing.online === true, "Check lines online too, with LanguageTool (sends each line to languagetool.org)", (v) => setTyping({ online: v })), field("How boldly to re-read", bold), field("Re-read after a pause of (milliseconds)", pause), field("Wait before correcting (milliseconds)", delay),
      box(typing.flash, "Flash the word that changed", (v) => setTyping({ flash: v })), field("My own spell server (WebSocket)", socket),
      el("p", { className: "dim" }, "Ctrl+Z undoes a correction, and I will not make that one again."),
      el("button", { onclick: () => { setTyping({ never: [], always: {} }); draw(); } }, `Forget undone corrections (${typing.never.length})`)];
  }
  function memoryControls(field, box) {
    const note = el("p", { className: "dim" }, "Counting…");
    if (memory) memory.stats().then((s) => (note.textContent = `${s.document} files, ${s.note} notes, ${s.answer} liked answers, ${s.web} saved pages · ${(s.bytes / 1e6).toFixed(1)} MB`)).catch(() => (note.textContent = "Memory is not available in this browser."));
    const number = (key, min, max) => { const n = el("input", { type: "number", min, max, value: controls[key], onchange: () => setControls({ [key]: Math.min(max, Math.max(min, +n.value || min)) }) }); return n; };
    const searx = el("input", { type: "url", placeholder: "https://… (optional)", value: controls.searx, onchange: () => setControls({ searx: searx.value.trim() }) });
    return [el("h3", {}, "Memory and research"),
      box(controls.memory, "Remember my files and notes on this device", (v) => { setControls({ memory: v }); if (!v) memory?.clear(); }), note,
      field("Memory size limit (MB)", number("cacheMB", 10, 2000)),
      el("button", { onclick: async () => { await memory?.clear(); setControls({ memory: false }); draw(); } }, "Erase memory and switch it off"),
      box(controls.research, "Search the web when my files do not have the answer", (v) => setControls({ research: v })),
      field("My SearXNG search server", searx),
      field("Longest wait for an answer (seconds)", number("budget", 2, 120)),
      box(controls.verify, "Double-check model answers (slower)", (v) => setControls({ verify: v })),
      ["gemini", "own", "free"].includes(controls.brain) ? box(controls.shareMemory, "Let this remote AI see text from my other files and notes", (v) => setControls({ shareMemory: v })) : null];
  }
  function message(m) {
    if (m.role === "you") return el("div", { className: "mine" }, m.text);
    if (m.busy) return el("div", { className: "bot" }, el("p", { className: "dim busy" }, m.busy));
    const rate = (good) => async (e) => { const box = e.target.parentElement; await feedback(memory, m, good); box.replaceChildren(el("span", { className: "dim" }, good ? "Saved. I will remember this answer." : "Noted. I will trust those sources less.")); };
    const api = getApi();
    return el("div", { className: "bot" },
      m.understood ? el("p", { className: "dim meta" }, [`Understood as: ${m.understood}`, m.looked?.length && "looked in " + m.looked.join(", "), m.confidence && `confidence ${m.confidence}`, m.ms != null && `${(m.ms / 1000).toFixed(1)}s`].filter(Boolean).join(" · ")) : null,
      el("div", { className: m.failed ? "answer warn" : "answer" }, m.text),
      (m.made || []).map((f) => f.image ? el("div", {}, el("img", { className: "figure", src: f.image, alt: "Chart" }), el("div", { className: "chips" }, api?.type === "write" ? el("button", { onclick: () => api.insertHTML(`<p><img src="${f.image}" alt="Chart"></p>`) }, "Put in document") : null, el("a", { href: f.image, download: "chart.png" }, "Download picture")))
        : el("div", { className: "file" }, el("b", {}, f.title), el("button", { className: "primary", onclick: () => openFile(f.id) }, "Open"), el("button", { onclick: () => downloadFile(f.id) }, f.type === "slides" ? "Download .pptx" : f.type === "write" ? "Download .docx" : "Download .xlsx"))),
      m.sources?.length ? el("ul", {}, m.sources.map((s) => el("li", {}, el("a", { href: s.url, target: "_blank", rel: "noopener noreferrer" }, s.title)))) : null,
      el("div", { className: "chips" },
        api && !m.made && !m.failed ? el("button", { onclick: () => (m.picked ? api.replace(m.text) : api.insert(m.text)) }, m.picked ? "Replace selection" : "Insert") : null,
        el("button", { onclick: () => navigator.clipboard.writeText(m.text) }, "Copy"),
        m.question ? [el("button", { onclick: rate(true) }, "👍 Good answer"), el("button", { onclick: rate(false) }, "👎 Wrong"), el("button", { onclick: () => open_("https://www.google.com/search?q=" + encodeURIComponent(m.question)) }, "Search Google ↗")] : null));
  }
  function aiView() {
    if (settings) return controlsView();
    const q = el("textarea", { rows: 2, placeholder: `Ask ${controls.name}: “slides from Jan 40, Feb 55, Mar 70”`, "aria-label": "Ask " + controls.name, oninput: () => (draft = q.value), onkeydown: (e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); converse(q.value); } } });
    q.value = draft;
    if (document.activeElement?.getAttribute("aria-label") === "Ask " + controls.name) queueMicrotask(() => { q.focus(); q.setSelectionRange(draft.length, draft.length); });
    const go = (task) => () => (getApi() ? ai(getApi(), task, q.value) : converse(q.value || task));
    const log = el("div", { className: "log", "aria-live": "polite" }, history.length ? history.map(message) : el("p", { className: "dim" }, `Hello. I can answer questions about your files and the web, and build slides, reports, sheets and charts from your figures.`), busy ? el("p", { className: "dim busy" }, busy) : null);
    queueMicrotask(() => (log.scrollTop = log.scrollHeight));
    return [el("div", { className: "who" }, el("b", {}, controls.name), el("span", { className: "dim" }, { builtin: "built-in brain", browser: "open model in this browser", free: FREE[controls.free]?.name || "free model", local: controls.model || "your model", own: "your AI", gemini: "Gemini" }[controls.brain]), history.length ? el("button", { onclick: () => { history = []; chat.source = null; saveChat(history); draw(); } }, "New chat") : null, el("button", { onclick: () => { settings = true; draw(); } }, "Controls")),
      log,
      el("div", { className: "composer" }, el("div", { className: "chips" }, ...[["improve", "Improve"], ["humanize", "Humanise and AI check"], ["shorten", "Shorten"], ["summarize", "Summarise"], ["explain", "Explain this"], ["expand", "Expand"], ["continue", "Continue"], ["critique", "Critique"], ["factcheck", "Find sources"]].map(([t, n]) => el("button", { onclick: t === "humanize" && humanise && getApi() ? humanise : go(t) }, n))),
        q, el("button", { className: "primary", onclick: () => converse(q.value) }, "Ask"))];
  }

  /* panel */
  const factsOut = el("div", { className: "facts" });
  // pick an open model; nothing is downloaded until the button is pressed
  function browserControls(field) {
    const n = el("select", { onchange: () => { setControls({ browserModel: n.value }); draw(); } }, MODELS.map((m) => el("option", { value: m.id }, `${m.name} (${m.size})`)));
    n.value = controls.browserModel;
    const m = MODELS.find((x) => x.id === controls.browserModel) || MODELS[1];
    const state = el("p", { className: "dim", role: "status" }, ready(m.id) ? "Loaded and ready." : `${m.note} Downloads once, ${m.size}, from Hugging Face.`);
    const go = el("button", { className: "primary", disabled: ready(m.id), onclick: async () => {
      go.disabled = true; state.textContent = "Starting…";
      try { await load(m.id, (part) => (state.textContent = `Getting the model: ${Math.round(part * 100)}%`)); setControls({ browserReady: m.id }); state.textContent = "Loaded and ready."; }
      catch (e) { state.textContent = e.message; go.disabled = false; }
    } }, ready(m.id) ? "Ready" : "Download and switch on");
    return [field("Model", n), go, state];
  }
  const deepOut = el("div", { className: "facts" });
  async function secondOpinion(button) {
    const text = getApi()?.text() || "";
    if (!text.trim()) return;
    button.disabled = true;
    deepOut.replaceChildren(el("p", { className: "dim" }, "Asking LanguageTool…"));
    try {
      const found = await deepCheck(text, /\b(color|organize|center|favorite)\w*/i.test(text) ? "en-US" : "en-GB");
      deepOut.replaceChildren(el("p", {}, el("b", {}, found.length ? `${found.length} from LanguageTool` : "LanguageTool found nothing.")),
        ...found.slice(0, 40).map((f) => el("div", { className: "tip" }, el("p", {}, f.message), el("p", { className: "dim" }, f.fix != null ? `“${f.wrong}” → “${f.fix}”` : `“${f.wrong}”`))),
        ...(text.length > DEEP_LIMIT ? [el("p", { className: "dim" }, "Only the first part of a long file is sent.")] : []));
    } catch (e) { deepOut.replaceChildren(el("p", { className: "dim" }, e.message)); }
    button.disabled = false;
  }
  function checkView() {
    const api = getApi(), a = W.analyse(api?.text() || "");
    const u = understandDocument(api.text());
    const about = u.type && el("div", { className: "reading" },
      el("p", {}, el("b", {}, `${u.confidence === "sure" ? "" : "Looks like: "}${u.type[0].toUpperCase() + u.type.slice(1)}`), u.subjects.length ? ` · ${u.subjects.join(", ")}` : ""),
      u.missing.length ? el("p", { className: "dim" }, "Still to add: " + u.missing.join(", ") + ".") : el("p", { className: "dim" }, "All the usual parts are there."),
      el("button", { onclick: () => { tab = "research"; lastKey = u.queries[0] || ""; draw(); if (lastKey) search(lastKey, "papers"); } }, "Find sources for this"));
    return [about, el("button", { onclick: () => checkFacts(factsOut) }, "Check the facts"), " ", el("button", { title: "Sends this text to languagetool.org", onclick: (e) => secondOpinion(e.currentTarget) }, "Second opinion (sends text to LanguageTool)"), factsOut, deepOut, el("p", {}, el("b", {}, `${a.words} words`), ` · ease ${a.ease} (${a.level}) · grade ${a.grade}`), ...a.flow.map((f) => el("p", { className: "tip" }, f)),
      !page ? el("p", { className: "dim" }, "Underlines appear in documents. Use Tools for checks in sheets and slides.") : problems.length ? null : el("p", { className: "dim" }, "No spelling or grammar problems."),
      ...problems.slice(0, 60).map((p) => el("button", { className: "issue " + p.type, onclick: () => { p.block.el.scrollIntoView({ block: "center" }); const r = make(p); if (r) { getSelection().removeAllRanges(); getSelection().addRange(r); } paint(); } }, el("b", {}, p.word.slice(0, 40)), " " + p.message))];
  }
  function researchView() {
    const api = getApi();
    const q = el("input", { type: "search", "aria-label": "Search research", placeholder: "Search", value: lastKey || W.keywords(api?.text() || "", 4).join(" ") });
    const src = el("select", { "aria-label": "Where to search" }, [["papers", "Research papers"], ["medicine", "Health and life science"], ["encyclopedia", "Encyclopedia"]].map(([v, t]) => el("option", { value: v }, t)));
    const sty = el("select", { "aria-label": "Reference style", onchange: () => (styleName = sty.value) }, STYLES.map((s) => el("option", { value: s, selected: s === styleName }, s)));
    const box = (k, label) => el("label", { className: "check" }, el("input", { type: "checkbox", checked: prefs[k], onchange: (e) => setPref(k, e.target.checked) }), label);
    return [el("form", { onsubmit: (e) => { e.preventDefault(); lastKey = q.value; search(q.value, src.value); } }, q, src, el("button", { className: "primary" }, "Search")),
      el("div", { className: "chips" }, ["https://scholar.google.com/scholar?q=|Google Scholar", "https://www.google.com/search?q=|Google", "https://arxiv.org/abs/?query=|arXiv", "https://www.semanticscholar.org/search?q=|Semantic Scholar", "https://pubmed.ncbi.nlm.nih.gov/?term=|PubMed"].map((x) => { const [url, name] = x.split("|"); return el("button", { onclick: () => open_(url + encodeURIComponent(q.value)) }, name + " ↗"); })),
      box("suggest", "Suggest sources as I write (sends a few key words to Crossref)"), box("busyOnly", "Only in the hours I write most"),
      el("div", {}, sty, " ", el("button", { onclick: bibliography }, "Insert reference list")), ...results.map(card)];
  }
  const open_ = (url) => window.open(url, "_blank", "noopener");
  function draw() {
    if (panel.hidden) return;
    const tabs = el("div", { className: "panel-tabs" }, [["ai", controls.name], ["check", "Check"], ["research", "Research"]].map(([id, name]) => el("button", { "aria-pressed": String(tab === id), onclick: () => { tab = id; draw(); } }, name)), el("button", { "aria-label": "Close assistant", onclick: () => toggle(false) }, "✕"));
    panel.replaceChildren(tabs, el("div", { className: "panel-body" + (tab === "ai" && !settings ? " chat" : "") }, tab === "check" ? checkView() : tab === "research" ? researchView() : aiView()));
  }
  function open(which) { if (which) tab = which; panel.hidden = false; badge?.classList.remove("new"); draw(); }
  function toggle(on = panel.hidden) { panel.hidden = !on; if (on) open(); }

  return {
    converse, ai, open, toggle, recheck: run,
    badge: (b) => (badge = b),
    attach(node) {
      this.detach();
      page = node || null;
      if (!page) return draw();
      page.spellcheck = false; // ours replaces the browser's
      page.addEventListener("keydown", onKeydown, true);
      page.addEventListener("input", onInput);
      page.addEventListener("click", onClick);
      page.parentElement.addEventListener("scroll", hideChip);
      page.parentElement.addEventListener("scroll", repaint, { passive: true });
      W.fetchWords().then(run).catch(() => {});
    },
    detach() {
      page?.removeEventListener("keydown", onKeydown, true);
      page?.removeEventListener("input", onInput);
      page?.removeEventListener("click", onClick);
      clearTimeout(idle); clearTimeout(checkTimer);
      hint.hidden = true; hint.remove(); runId++; page = null; problems = []; results = []; lastKey = "";
      hideChip(); hidePop(); paint();
      draw();
    },
  };
}
