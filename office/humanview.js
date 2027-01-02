// The "Humanise and AI check" window: reads the selection or the whole file, shows what gives it away,
// offers a rewrite to compare, and changes nothing until you say so.
import { el } from "./ui.js";
import { checkAI, loadSigns, rewrite, lost, tells, VOICES } from "./human.js";
import { askAI, controls } from "./ai.js";

const KEY = "mosaic-office-human";
const saved = () => { try { return { voice: "natural", strength: 2, tries: 2, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return { voice: "natural", strength: 2, tries: 2 }; } };
const BRAIN = { browser: "the open model in this browser", free: "your free online model", local: "the model on your computer", own: "your AI server", gemini: "Gemini" };
const BLOCKS = "p, li, h1, h2, h3, h4, blockquote, div, td, th";
const flat = (s) => s.replace(/\s+/g, " ").trim();

// paragraphs that hold only text; ones with links, footnotes or bold words are left alone so nothing is lost
export function paragraphs(page) {
  const all = [...page.querySelectorAll(BLOCKS)].filter((b) => !b.querySelector(BLOCKS) && flat(b.textContent));
  const plain = all.filter((b) => ![...b.querySelectorAll("*")].some((n) => n.tagName !== "BR" && !(n.tagName === "SPAN" && !n.attributes.length)));
  return { plain, styled: all.length - plain.length };
}

export async function openHuman(api, { before = () => {}, say = () => {} } = {}) {
  const dialog = document.getElementById("dialog"), picked = api.selection?.().trim() || "", page = api.type === "write" ? api.page : null;
  const whole = !picked && page ? paragraphs(page) : null;
  const text = picked || (whole ? whole.plain.map((b) => flat(b.textContent)).join("\n") : api.text().trim());
  const set = saved(), connected = controls.brain !== "builtin";
  const keep = (patch) => { Object.assign(set, patch); localStorage.setItem(KEY, JSON.stringify(set)); };
  const out = el("div", { className: "human-out", "aria-live": "polite" }, el("p", { className: "dim" }, "Reading…"));
  const result = el("div", { className: "human-out", "aria-live": "polite" });
  let stop = null;
  const close = () => { stop?.abort(); dialog.close(); };

  const meter = (r) => r.level === "short" ? null : el("div", { className: "scale", role: "img", "aria-label": r.title }, el("i", { style: `left:${r.mark}%` }), el("span", {}, "Reads like a person"), el("span", {}, "Reads like AI"));
  const habits = (r) => {
    const by = new Map();
    for (const t of r.tells) by.set(t.why, [...(by.get(t.why) || []), t.text]);
    return by.size ? el("ul", { className: "habits" }, [...by].map(([why, list]) => el("li", {}, el("b", {}, why), ` (${list.length}): `, el("span", { className: "dim" }, list.slice(0, 3).map((x) => `“${x.length > 46 ? x.slice(0, 45) + "…" : x}”`).join(", "))))) : el("p", { className: "dim" }, "None of the usual AI habits found.");
  };

  const choose = (label, options, value, onpick) => { const s = el("select", { onchange: () => onpick(s.value) }, options.map(([v, t]) => el("option", { value: v, selected: String(v) === String(value) }, t))); return el("label", {}, label, s); };
  const go = el("button", { className: "primary", type: "button", onclick: run }, "Humanise");
  dialog.replaceChildren(el("h2", {}, "Humanise and AI check"),
    el("p", { className: "dim" }, picked ? "Reading your selection." : whole?.styled ? `Reading the whole document. ${whole.styled} paragraph${whole.styled > 1 ? "s" : ""} with links or styled words will be left as ${whole.styled > 1 ? "they are" : "it is"}.` : "Reading the whole file."),
    out,
    el("div", { className: "human-set" },
      choose("Voice", Object.entries(VOICES).map(([k, v]) => [k, v.name]), set.voice, (v) => keep({ voice: v })),
      choose("How much to change", [[1, "Light: words only"], [2, "Medium: sentences too"], [3, "Strong: recast freely"]], set.strength, (v) => keep({ strength: +v })),
      connected ? choose("Versions to try", [[1, "1: fastest"], [2, "2"], [4, "4: best"]], set.tries, (v) => keep({ tries: +v })) : null),
    el("p", { className: "dim" }, connected ? `Rewritten by ${BRAIN[controls.brain]}. Each version is checked, and any that loses a name, figure or quote is thrown away.` : "Without an AI model I can remove AI habits but not truly rewrite. To connect a free one, open Controls in the Acacia panel and choose a Brain."),
    result,
    el("div", { className: "row" }, el("button", { type: "button", onclick: close }, "Close"), go));
  dialog.oncancel = () => stop?.abort();
  dialog.showModal();

  let model, first;
  try { model = await loadSigns(); } catch (e) { out.replaceChildren(el("p", { className: "warn" }, e.message)); go.disabled = true; return; }
  first = checkAI(text, model);
  out.replaceChildren(el("h3", {}, first.title), ...[meter(first)].filter(Boolean), el("p", {}, first.detail), habits(first),
    ...(first.lines?.length ? [el("details", {}, el("summary", {}, "Sentences that read most like AI"), el("ul", {}, first.lines.map((l) => el("li", {}, l.text))))] : []),
    el("p", { className: "dim" }, "This is a guess from word patterns, never proof. Do not use it to accuse anyone."));
  if (!text) { go.disabled = true; return; }

  async function run() {
    stop?.abort();
    const mine = (stop = new AbortController());
    go.disabled = true;
    result.replaceChildren(el("p", { className: "dim" }, "Rewriting…"));
    const wait = { browser: 180000, local: 120000 }[controls.brain] || 60000;
    const ask = connected && ((part, instruction) => askAI("custom", part, { instruction, maxTokens: 1000, signal: AbortSignal.any([mine.signal, AbortSignal.timeout(wait)]) }).then((r) => r.text));
    try {
      const r = await rewrite(text, { ask, model, voice: set.voice, strength: set.strength, tries: set.tries, signal: mine.signal, onStep: (n, all) => { if (ask) result.replaceChildren(el("p", { className: "dim" }, `Rewriting paragraph ${n} of ${all}…`)); } });
      if (mine.signal.aborted) return;
      show(r);
    } catch (e) { if (!mine.signal.aborted) result.replaceChildren(el("p", { className: "warn" }, e.message)); }
    go.disabled = false; go.textContent = "Try again";
  }
  function show(r) {
    if (r.text === text) return result.replaceChildren(el("p", {}, "Nothing to change. " + (connected ? "" : "A connected model could still rework it.")));
    const now = checkAI(r.text, model), gone = lost(text, r.text), missing = gone.missing;
    const notes = [
      r.problem && `The model stopped: ${r.problem} The rest was edited by rules.`,
      r.byModel && `${r.byModel} paragraph${r.byModel > 1 ? "s" : ""} rewritten by the model${r.byRules ? `, ${r.byRules} by rules` : ""}.`,
      r.refused && `${r.refused} version${r.refused > 1 ? "s" : ""} thrown away for losing or inventing details.`,
      missing.length && `Check these are still right: ${missing.slice(0, 5).join(", ")}.`].filter(Boolean);
    result.replaceChildren(...[
      el("h3", {}, "New version"), meter(now),
      el("p", {}, first.level === "short" || now.level === "short" ? `${first.tells.length} AI habits before, ${now.tells.length} now.` : `${first.title} → ${now.title.toLowerCase()}. ${first.tells.length} AI habits before, ${now.tells.length} now.`),
      el("div", { className: "human-new", tabIndex: 0 }, r.text.split(/\n+/).map((p) => el("p", {}, p))),
      ...notes.map((n) => el("p", { className: "dim" }, n)),
      el("p", { className: "dim" }, "Read it through before you use it. No tool can promise what another AI checker will say."),
      el("div", { className: "chips" }, el("button", { type: "button", onclick: async () => { await navigator.clipboard.writeText(r.text); say("Copied"); } }, "Copy"),
        picked || whole ? el("button", { type: "button", className: "primary", onclick: () => use(r.text) }, picked ? "Replace selection" : "Use in document") : null)].filter(Boolean));
  }
  function use(next) {
    close();
    before();
    if (picked) { api.restore?.(); api.replace(next); return say("Replaced. Undo brings it back."); }
    const parts = next.split("\n"), s = getSelection();
    let n = 0;
    page.focus();
    whole.plain.forEach((b, i) => {
      if (!b.isConnected || parts[i] == null || parts[i] === flat(b.textContent)) return;
      const r = document.createRange(); r.selectNodeContents(b); s.removeAllRanges(); s.addRange(r);
      document.execCommand("insertText", false, parts[i]); n++;
    });
    say(`${n} paragraph${n === 1 ? "" : "s"} changed. Undo or Version history brings them back.`);
  }
}
