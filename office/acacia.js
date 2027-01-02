// Acacia: the one chat box. It works out whether you want something made (slides, report, sheet, chart),
// something looked up, or something changed, and remembers what you were just talking about.
import { findTable, sheetRows, analyseTable } from "./data.js";
import { chartImage } from "./charts.js";
import { dataReport, dataDeck, dataSheet, textDeck, textReport, groceryDoc, chartParts } from "./compose.js";
import { looksLikeRecipe } from "./grocery.js";
import { describe } from "./understand.js";
import { plainly } from "./plain.js";
import { SOURCES, onTopic } from "./research.js";
import { check } from "./writing.js";
import { respond, docText, understand } from "./mind.js";
import { think } from "./brain.js";
import { askAI, controls } from "./ai.js";
import { evaluator } from "./formula.js";

const KINDS = [
  ["slides", /\b(power ?point|slides?|slide ?deck|deck|presentation|pptx)\b/i],
  ["report", /\b(report|write[- ]?up|word doc(?:ument)?|docx|document)\b/i],
  ["sheet", /\b(spread ?sheet|excel|xlsx|sheet)\b/i],
  ["chart", /\b(charts?|graphs?|plot)\b/i],
  ["observe", /\b(observ\w*|analy[sz]\w*|insights?|trends?|what stands out|findings)\b/i],
];
const MAKE = /\b(make|create|build|generate|produce|give me|turn|put|draft|prepare|do|need|want|write|show|analy[sz]e|observe)\b|(^|[,.;]\s*|\band )(please |now |can you |could you )?(chart|graph|plot)\b(?! twist| (is|looks|seems)\b)/i;
// "don't make slides" must not make slides
const NOT = /\b(don'?t|do not|no need to|without|instead of|not)\s+(?:\w+\s+){0,2}?(a |any |the )?(power ?point|slides?|deck|presentation|report|spread ?sheet|sheet|charts?|graphs?)\b/gi;

export function intent(request) {
  const t = plainly(request).trim().replace(NOT, " ").trim();
  const url = /\bhttps:\/\/\S+/.exec(t)?.[0];
  if (url && /^(open|import|pull|load|get|fetch|download)\b/i.test(t)) return { kind: "open", url: url.replace(/[).,]+$/, "") };
  // "how do I make a chart" is a question about the app, not an order
  if (/\b(what (am i|i('m| am)) (writing|working on)|what (is|'s) missing|what am i missing|what (should|do) i (add|write next)|(read|review|check) (my|this) (writing|document|draft|work)|feedback on (my|this)|how is my (writing|document|draft))\b/i.test(t)) return { kind: "read" };
  if (/\b(bring|find|get|show) me (some )?(stuff|sources|references|research|reading|information|info)\b(?! (from|in) (my|this))/i.test(t) && !/\b(on|about)\b/i.test(t)) return { kind: "bring" };
  if (/^(how|why|what is|what's a|can you explain)\b|\b(how (do|can|to)|is wrong|looks wrong)\b/i.test(t) && !/\b(stands out|in (this|my) data)\b/i.test(t)) return { kind: "ask" };
  if (/\b(grocery|groceries|shopping)\b/i.test(t) && /\b(list|make|need|get|from)\b/i.test(t)) return { kind: "grocery", deck: /\b(power ?point|slides?|deck|presentation)\b/i.test(t) };
  const wanted = KINDS.filter(([, re]) => re.test(t)).map(([k]) => k);
  if (wanted.length && (MAKE.test(t) || findTable(t) || bareOrder(t))) {
    const made = wanted.filter((k) => ["slides", "report", "sheet"].includes(k));
    return { kind: "make", outputs: made.length ? made : [wanted.includes("chart") ? "chart" : "observe"] };
  }
  if (findTable(t)) return { kind: "make", outputs: ["observe"] };
  if (/^(make (it|that) |now )?(shorter|longer|simpler|more formal|more casual|friendlier)\b|^(shorten|expand|simplify|formalise|formalize) (it|that)\b/i.test(t)) return { kind: "revise" };
  return { kind: "ask" };
}

// words that carry no subject: what is left over says what the request is about
const FILLER = /\b(please|now|also|too|again|instead|as well|can|could|would|you|i|we|me|us|my|the|a|an|and|or|of|from|with|for|in|on|to|as|this|that|these|those|it|them|same|data|figures|numbers|make|create|build|generate|produce|give|turn|put|draft|prepare|do|need|want|write|show|chart|graph|plot|analyse|analyze|observe|observations?|insights?|trends?|findings|power ?point|presentation|slides?|deck|report|document|docx|pptx|spread ?sheet|sheet|excel|xlsx|word|doc|pie|bar|line|column|some|quick|nice|short|fast|af)\b/gi;
export const bareOrder = (request) => !request.replace(FILLER, " ").replace(/[^a-z0-9]+/gi, "");
const refersBack = (request) => /\b(that|it|those|these|this|same|again|also|too|instead|as well)\b/i.test(request) || bareOrder(request);

const titleFrom = (request, fallback) => {
  const m = /\b(?:about|on|for|of|titled|called)\s+(?!(?:this|that|these|those|my|the data|it|them)\b)([^.:\n?!]{3,60})/i.exec(request);
  const t = (m?.[1] && !/\d|,|^(the )?(figures|data|numbers)\b/i.test(m[1]) ? m[1] : fallback || "Untitled").replace(/\b(from|using|with|data)\b.*$/i, "").trim() || fallback;
  return t[0].toUpperCase() + t.slice(1);
};

// Where the material comes from, nearest first: what you typed, what you selected, the open file,
// a file you named, then whatever we used last.
export async function findSource(request, { doc, selection = "", text = "", memory, files = async () => [] }, state) {
  const typed = findTable(request);
  if (typed) return { rows: typed, name: "the figures you typed" };
  const named = /\b(?:my|the) ([\w -]{2,40}?) (?:file|spreadsheet|sheet|document|doc|data|notes)\b/i.exec(request)?.[1];
  const fromDoc = (d, body) => {
    if (d.type === "sheet") { const s = d.data.sheets[d.data.active || 0], value = evaluator(d.data); const rows = sheetRows(s, (a) => { const v = value(d.data.active || 0, a); return v?.code ?? v; }); return rows.length > 1 ? { rows, name: d.title } : null; }
    const rows = findTable(body);
    return rows ? { rows, name: d.title } : body.trim().split(/\s+/).length > 15 ? { text: body, name: d.title } : null;
  };
  if (named && !/^(this|that|these)$/i.test(named)) {
    const all = await files();
    const hit = all.find((d) => d.title.toLowerCase().includes(named.toLowerCase()));
    if (hit) return fromDoc(hit, docText(hit));
  }
  if (selection.trim()) return findTable(selection) ? { rows: findTable(selection), name: "your selection" } : { text: selection, name: "your selection" };
  if (/\b(that|it|those|same)\b/i.test(request) && state.source) return state.source;
  // a list written into the request itself: "slides from Day 1: Tokyo, Day 2: Kyoto, Day 3: Osaka"
  const listed = /\b(?:from|with|covering|including|about)\b[^:\n]{0,60}?((?:[^,;\n]+[,;]\s*){2,}[^,;\n]+)$/i.exec(request.trim())?.[1];
  if (listed) return { text: listed.split(/[,;]\s*(?:and\s+)?/).map((x) => x.trim()).join(".\n") + ".", name: "your list" };
  const here = doc && fromDoc(doc, text || docText(doc));
  if (here) return here;
  const pasted = request.split("\n").slice(1).join("\n").trim();
  if (pasted.split(/\s+/).length > 15) return { text: pasted, name: "what you pasted" };
  // earlier material is only reused when you point back to it, never for a new subject
  return refersBack(request) ? state.source || null : null;
}

// Small models misread figures, so anything that restates a number or a trend is dropped:
// those are already calculated above. Only the model's ideas about causes and checks are kept.
const CLAIM = /\d|\b(highest|lowest|peak|maximum|minimum|most|least|average|total|increas\w*|decreas\w*|rose|risen|rising|fell|fall(?:ing|en)?|declin\w*|grew|grow(?:ing|th|n)?|drop\w*|doubl\w*|half)\b/i;
export const safeCommentary = (text) => text.split(/\n+/).map((p) => (p.match(/[^.!?]+[.!?]+/g) || []).filter((s) => !CLAIM.test(s)).join("").trim()).filter(Boolean).join("\n");

async function commentary(source) {
  if (controls.brain === "builtin") return "";
  try { return safeCommentary((await askAI("custom", analyseTable(source.rows).observations.join("\n"), { instruction: "In two short paragraphs, say what these observations could mean and what to check next. Do not add any number that is not listed.", signal: AbortSignal.timeout(controls.brain === "browser" ? 180000 : controls.brain === "free" ? 60000 : (+controls.budget || 10) * 1000) })).text); }
  catch { return ""; }
}

async function make(outputs, request, env, state) {
  const topic = /\b(?:about|on)\s+(?!(?:this|that|my|the data|it)\b)([^.\n?!]{3,60})/i.exec(request)?.[1];
  let source = topic && !findTable(request) ? null : await findSource(request, env, state);
  if (!source && topic) {
    env.onStep?.("Reading up on " + topic);
    const r = await think("slides", topic, env.search ? { search: env.search } : {});
    source = { text: JSON.parse(r.text).map((s) => s.title + "\n" + s.notes).join("\n"), name: topic, sources: r.sources };
  }
  if (!source) return { text: "Give me something to work from: paste your figures (like “Jan 40, Feb 55, Mar 70”), open a file, name one (“my sales sheet”), or say what it is about." };
  // ID and phone numbers are not quantities: say so instead of charting nonsense
  if (source.rows && !analyseTable(source.rows).series.length) return { text: "I found a table, but no amounts in it to chart or analyse. Columns such as ID or phone numbers are labels, not quantities.", understood: "make " + outputs.join(" and ") };
  state.source = source;
  const title = titleFrom(request, /^(the figures|your|what)/.test(source.name) ? (source.rows ? "Data" : "Notes") : source.name);
  const made = [], notes = [];
  for (const out of outputs) {
    env.onStep?.({ slides: "Building slides…", report: "Writing the report…", sheet: "Laying out the sheet…", chart: "Drawing…", observe: "Looking at the numbers…" }[out]);
    if (out === "chart" || out === "observe") {
      if (!source.rows) { notes.push("There are no figures to chart or analyse in that."); continue; }
      const a = analyseTable(source.rows);
      notes.push(a.observations.map((o) => "• " + o).join("\n"));
      const type = /\bpie\b/i.test(request) && a.series[0].values.every((v) => v >= 0) ? "pie" : /\bline\b/i.test(request) ? "line" : /\b(bar|column)\b/i.test(request) ? "bar" : a.chart, part = chartParts({ ...a, chart: type }, a.series.slice(0, 4));
      made.push({ image: await chartImage({ type, labels: part.labels, series: part.series, title: title + part.note }) });
      continue;
    }
    let built;
    if (source.rows) built = out === "slides" ? await dataDeck(source.rows, title) : out === "report" ? await dataReport(source.rows, title, await commentary(source)) : dataSheet(source.rows, title);
    else if (out === "sheet") { notes.push("I need rows of figures to make a sheet."); continue; }
    else built = out === "slides" ? textDeck(source.text, title) : textReport(source.text, title);
    const type = { slides: "slides", report: "write", sheet: "sheet" }[out];
    const id = await env.create(type, built.title, built.data);
    made.push({ id, type, title: built.title });
    if (built.observations && !notes.length) notes.push(built.observations.slice(0, 3).map((o) => "• " + o).join("\n"));
  }
  const files = made.filter((m) => m.id);
  return { text: [files.length && `Done. I made ${files.map((f) => `${{ slides: "a presentation", write: "a report", sheet: "a spreadsheet" }[f.type]} “${f.title}”`).join(" and ")} from ${source.name}.`, ...notes].filter(Boolean).join("\n\n"), made, sources: source.sources || [], understood: "make " + outputs.join(" and ") };
}

// what you are writing, what it still needs, and (if asked) sources for it
async function read(kind, env) {
  const text = env.selection || env.text || (env.doc ? docText(env.doc) : "");
  const d = describe(text);
  if (kind === "read") {
    const found = text ? check(text, { spelling: false }) : [];
    const notes = found.slice(0, 6).map((p) => `• “${text.slice(p.at, p.at + p.length)}”: ${p.message}${p.fix[0] ? ` Try “${p.fix[0]}”.` : ""}`);
    return { text: d.text + (notes.length ? `\n\nWording to look at (${found.length}):\n${notes.join("\n")}` : "") + (d.queries.length ? "\n\nSay “bring me sources” and I will look up reading for it." : ""), understood: "read my writing" };
  }
  if (!d.queries.length) return { text: d.text, understood: "find sources" };
  env.onStep?.("Looking things up…");
  const search = env.search || SOURCES, looked = [];
  for (const q of d.queries) {
    const hits = await Promise.all([search.encyclopedia, search.papers].map((f) => Promise.resolve(f?.(q)).then((r) => r || [], () => [])));
    looked.push(...onTopic(q, hits.flat()));
  }
  const sources = [...new Map(looked.filter((s) => s.url).map((s) => [s.url, { title: s.title, url: s.url }])).values()].slice(0, 6);
  if (!sources.length) return { text: `I searched for “${d.queries[0]}” and found nothing clearly about your subject, so I am not going to pad it with loose matches.`, understood: "find sources" };
  return { text: `Reading that matches what you are writing (searched “${d.queries[0]}”). Check each one before you rely on it.`, sources, understood: "find sources" };
}

// every recipe you have: typed, selected, open, and in your files
async function grocery(request, what, env) {
  env.onStep?.("Reading your recipes…");
  const found = [], seen = new Set();
  const add = (title, text) => { const key = text.trim(); if (!seen.has(key) && looksLikeRecipe(text)) { seen.add(key); found.push({ title, text }); } };
  const pasted = request.split("\n").slice(1).join("\n");
  add("what you pasted", pasted);
  // ingredients typed straight into the message: "from 2 eggs, 1 cup flour and milk"
  const typed = (/(?:\bfrom\b|\bfor\b|:)(.*)$/i.exec(request.split("\n")[0])?.[1] || "").split(/,|;|\band\b/i).map((x) => x.trim()).filter(Boolean);
  if (typed.filter((x) => /^(\d|[½¼¾⅓⅔])/.test(x)).length >= 2) add("what you typed", "Ingredients\n" + typed.join("\n"));
  if (env.selection) add("your selection", env.selection);
  if (!found.length) {
    let n = 0;
    for (const d of await (env.files?.() || [])) {
      if (++n % 20 === 0) await new Promise((ok) => setTimeout(ok));
      if (d.title !== "Grocery list" && d.type !== "mail") add(d.title, docText(d));
    }
    if (env.doc && env.doc.title !== "Grocery list") add(env.doc.title, env.text || docText(env.doc));
  }
  if (!found.length) return { text: "I could not find a recipe. Open or drop your recipe files (or paste them here); each needs its ingredients, ideally under an “Ingredients” heading.", understood: "grocery list" };
  const list = groceryDoc(found);
  const made = [{ id: await env.create("write", list.title, list.data), type: "write", title: list.title }];
  if (what.deck) { const deck = textDeck(list.text.replace(/☐ /g, ""), "Grocery list"); made.push({ id: await env.create("slides", deck.title, deck.data), type: "slides", title: deck.title }); }
  return { text: `${list.count} items from ${list.used.length} recipe${list.used.length === 1 ? "" : "s"}: ${list.used.join(", ")}.${list.skipped.length ? ` No ingredients found in: ${list.skipped.join(", ")}.` : ""}\n\n${list.text}`, made, understood: "grocery list" };
}

// a follow-up like "and when is it?" only makes sense with the question before it
const followUp = (request, history) => {
  const last = [...history].reverse().find((m) => m.role === "you");
  return last && /^(and|also|what about|how about)\b|\b(it|that|they|them|those|he|she)\b/i.test(request) && request.split(/\s+/).length < 9 ? `${request} (${last.text.slice(0, 160)})` : request;
};

export async function command(request, env, state) {
  if (!request.trim()) return { text: "Ask me something, or tell me what to make.", understood: "nothing asked" };
  const what = intent(request), history = state.history || [];
  request = plainly(request);
  if (what.kind === "open") { await env.openLink(what.url); return { text: "Opened it here.", understood: "open a link" }; }
  if (what.kind === "read" || what.kind === "bring") return read(what.kind, env);
  if (what.kind === "grocery") return grocery(request, what, env);
  if (what.kind === "make") return make(what.outputs, request, env, state);
  const last = [...history].reverse().find((m) => m.role === "acacia");
  if (what.kind === "revise" && last?.made?.length) return { text: "I cannot rewrite a file I made from here. Open it, select the words and ask me again.", understood: "change my last answer" };
  if (what.kind === "revise" && last) {
    const op = /short/i.test(request) ? "shorten" : /long|expand/i.test(request) ? "expand" : /formal/i.test(request) ? "formal" : "humanize";
    let r = null, note = "";
    if (controls.brain !== "builtin") try { r = await askAI("custom", last.text, { instruction: request, signal: AbortSignal.timeout(controls.brain === "browser" ? 180000 : controls.brain === "free" ? 60000 : (+controls.budget || 10) * 1000) }); } catch (e) { note = `(${e.message.split(".")[0]}. I used the built-in brain.)\n`; }
    r ||= await think(op, last.text);
    return { text: note + r.text, understood: "change my last answer" };
  }
  const u = understand(request);
  try { return await respond(u.kind === "question" || u.kind === "memory" ? followUp(request, history) : request, env); }
  catch (e) { return { text: e.message, failed: true, understood: "could not do that" }; }
}

/* ---------- the conversation, kept on this device ---------- */
const KEY = "mosaic-office-chat";
export function loadChat() {
  try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; }
}
export const saveChat = (history) => { try { localStorage.setItem(KEY, JSON.stringify(history.slice(-60).map(({ busy, made, ...m }) => ({ ...m, ...(busy ? { text: "This was interrupted before it finished. Ask me again.", failed: true } : {}), made: made?.filter((x) => x.id) })))); } catch { /* storage full */ } };
