// Acacia's built-in brain: rules, statistics and open sources. No server, no API key, no model.
// It rearranges, checks and looks things up; it does not invent new writing the way a large model does.
import { onTopic } from "./research.js";
import * as W from "./writing.js";
import { SOURCES } from "./research.js";
import { answerFrom, digest } from "./read.js";
import { polish } from "./human.js";

const STOP = new Set("the a an and or but of to in on for with is are was were be been it this that these those as at by from what who when where why how does do did can could would should".split(" "));
export const terms = (t) => W.wordsOf(t.toLowerCase()).filter((w) => w.length > 2 && !STOP.has(w));

// The sentences that carry most of the text's recurring words, kept in their original order.
export function summarise(text, count = 4) {
  const sents = W.sentencesOf(text), freq = {};
  for (const w of terms(text)) freq[w] = (freq[w] || 0) + 1;
  return sents.map((s, i) => { const t = terms(s); return [t.reduce((a, w) => a + freq[w], 0) / Math.sqrt(t.length || 1) + (i === 0 ? 1 : 0), i, s]; })
    .sort((a, b) => b[0] - a[0]).slice(0, count).sort((a, b) => a[1] - b[1]).map((x) => x[2]);
}
export function bestSentences(question, passages, count = 3) {
  const q = new Set(terms(question));
  return passages.flatMap((p) => W.sentencesOf(p.summary || "").map((s) => ({ s, p, score: new Set(terms(s).filter((w) => q.has(w))).size / Math.sqrt(terms(s).length || 1) })))
    .filter((x) => x.score > 0).sort((a, b) => b.score - a.score).slice(0, count);
}
// "add up column b" -> =SUM(B2:B100)
export function formulaFrom(request) {
  const t = request.toLowerCase();
  const range = /\b([a-z]{1,2}\d+)\s*(?::|to|-)\s*([a-z]{1,2}\d+)\b/.exec(t), col = /\bcolumn ([a-z])\b/.exec(t)?.[1];
  const r = range ? `${range[1]}:${range[2]}`.toUpperCase() : col ? `${col}2:${col}100`.toUpperCase() : null;
  const cells = t.match(/\b[a-z]{1,2}\d+\b/g)?.map((c) => c.toUpperCase()) || [];
  if (/percent|%/.test(t) && cells.length >= 2) return `=ROUND(${cells[0]}/${cells[1]}*100,1)`;
  if (/today/.test(t)) return "=TODAY()";
  if (/difference|subtract|minus/.test(t) && cells.length >= 2) return `=${cells[0]}-${cells[1]}`;
  if (/multiply|times|product/.test(t) && cells.length >= 2 && !range) return `=${cells[0]}*${cells[1]}`;
  if (/divide/.test(t) && cells.length >= 2) return `=IFERROR(${cells[0]}/${cells[1]},0)`;
  if (!r) return null;
  const fn = [[/average|mean/, "AVERAGE"], [/median/, "MEDIAN"], [/highest|largest|max|biggest/, "MAX"], [/lowest|smallest|min/, "MIN"], [/how many|count/, "COUNTA"], [/sum|total|add/, "SUM"]].find(([re]) => re.test(t))?.[1];
  return fn ? `=${fn}(${r})` : null;
}
const titleWords = (w) => w.map((x) => x[0].toUpperCase() + x.slice(1));
export function slidesFrom(topic, source) {
  const sents = W.sentencesOf(source);
  const groups = [];
  for (let i = 0; i < sents.length && groups.length < 8; i += 3) groups.push(sents.slice(i, i + 3));
  return groups.map((g, i) => ({ title: i === 0 ? topic : titleWords(W.keywords(g.join(" "), 2)).join(" and ") || `Part ${i + 1}`, points: g.map((s) => (s.length > 120 ? s.slice(0, s.lastIndexOf(" ", 117)) + "…" : s)), notes: g.join(" ") }));
}

const shorten = (text) => W.concise(summarise(text, Math.max(1, Math.ceil(W.sentencesOf(text).length * 0.6))).join(" "));

export async function think(task, text, { instruction = "", search = SOURCES, context = "" } = {}) {
  const out = (t, sources = []) => ({ text: t, sources });
  const link = (list) => [...new Map(list.map((p) => [p.url, { title: p.title, url: p.url }])).values()];
  if (task === "custom") {
    const t = instruction.toLowerCase();
    const found = [[/explain|understand|what is this|read this/, "explain"], [/summar/, "summarize"], [/short|trim|cut/, "shorten"], [/formal|professional/, "formal"], [/casual|friendly|relax/, "casual"], [/human|natural/, "humanize"], [/gramm|spell|proof|correct/, "grammar"], [/title|headline/, "titles"], [/outline|plan/, "outline"], [/feedback|critique|review/, "critique"], [/longer|expand|bigger/, "expand"], [/continue/, "continue"], [/fact|source|check/, "factcheck"], [/improve|better|clear/, "improve"]].find(([re]) => re.test(t));
    return found ? think(found[1], text, { search }) : think("answer", instruction || text, { search, context: context || text });
  }
  if (task === "explain") {
    const d = digest(text), part = (name, list) => list.length && `${name}:\n${list.map((x) => "• " + x).join("\n")}`;
    return out([part("Main points", summarise(text, 4)), part("About", W.keywords(text, 6)), part("To do", d.actions), part("Dates", d.dates), part("Figures", d.figures), part("Names", d.names), part("Open questions", d.questions)].filter(Boolean).join("\n\n"));
  }
  if (task === "grammar") return out(W.fixAll(text));
  if (task === "improve") return out(W.concise(W.fixAll(text)));
  if (task === "humanize") return out(polish(text));
  if (task === "formal") return out(W.formalize(text));
  if (task === "casual") return out(W.humanize(text));
  if (task === "shorten") return out(shorten(text));
  if (task === "summarize") return out(summarise(text).map((s) => "• " + s).join("\n"));
  if (task === "continue") {
    const next = W.predict(text);
    if (!next) throw new Error("I have not seen you write enough yet to guess what comes next. Keep writing and I will learn.");
    return out(next);
  }
  if (task === "titles") {
    const [a = "Your topic", b = "what comes next"] = titleWords(W.keywords(text, 3));
    return out([`${a} and ${b}`, `Understanding ${a}`, `Why ${a} matters`, `${a}: a practical guide`, `The case for ${a}`, `${a} in focus: ${b}`, `What we learned about ${a}`, `Rethinking ${a}`].join("\n"));
  }
  if (task === "outline") {
    const topic = titleWords(W.keywords(text, 2)).join(" ") || text.trim().slice(0, 60);
    return out([`1. Introduction to ${topic}`, "   What it is, and why it matters now", "2. Background", "   How we got here", "3. Main points", "   First point, with evidence", "   Second point, with evidence", "   Third point, with evidence", "4. The other side", "   Objections, and your answer", "5. Conclusion", "   What the reader should think or do"].join("\n"));
  }
  if (task === "critique") {
    const a = W.analyse(text), p = W.check(text), n = (type) => p.filter((x) => x.type === type).length;
    return out([`${a.words} words in ${a.paragraphs} paragraphs. Reading ease ${a.ease}/100 (${a.level}).`, `${n("spelling")} spelling, ${n("grammar")} grammar and ${n("style")} style points to look at.`, ...(a.flow.length ? a.flow : ["The sentences flow well."]), a.longest && `Longest sentence: “${a.longest.slice(0, 200)}”`].filter(Boolean).map((x) => "• " + x).join("\n"));
  }
  if (task === "expand") {
    return out(text + "\n\n" + W.keywords(text, 3).map((k) => `[Say more about ${k}: what is it, give one example, and explain why it matters.]`).join("\n"));
  }
  if (task === "answer") {
    // look in what you wrote before looking anywhere else
    const mine = context && context.trim() !== text.trim() ? answerFrom(text, context) : null;
    if (mine) return out("In your document:\n\n" + mine.map((s) => "• " + s).join("\n"));
    const q = terms(text).slice(-8).join(" ");
    if (!q) throw new Error("Ask me a question first.");
    const found = onTopic(q, (await Promise.all([search.encyclopedia(q).catch(() => []), search.papers(q).catch(() => [])])).flat());
    const best = bestSentences(text, found);
    if (!best.length) return out("I could not find a clear answer. Try the Research tab with different words.", link(found.slice(0, 5)));
    return out("From what I found:\n\n" + best.map((b) => "• " + b.s).join("\n"), link(best.map((b) => b.p)));
  }
  if (task === "factcheck") {
    const claims = W.sentencesOf(text).filter((s) => /\d|\b(all|never|always|most|first|largest|proves?|causes?)\b/i.test(s)).slice(0, 4);
    if (!claims.length) return out("I found no statements with figures or sweeping words to check.");
    const results = await Promise.all(claims.map((c) => search.encyclopedia(terms(c).slice(0, 6).join(" ")).catch(() => [])));
    return out("I can find sources, but I cannot judge truth. Check these yourself:\n\n" + claims.map((c, i) => `• ${c}\n   Related: ${results[i].slice(0, 2).map((r) => r.title).join("; ") || "nothing found"}`).join("\n"), link(results.flatMap((r) => r.slice(0, 2))));
  }
  if (task === "slides") {
    const found = onTopic(text, await search.encyclopedia(text));
    const source = found.slice(0, 3).map((f) => f.summary).join(" ");
    if (!source) throw new Error("I found nothing on that subject to build slides from. Check the spelling, or paste your own notes or figures.");
    return out(JSON.stringify(slidesFrom(text, source)), link(found.slice(0, 3)));
  }
  if (task === "formula") {
    const f = formulaFrom(text);
    if (!f) throw new Error("Try something like “average of B2 to B10” or “total of column C”.");
    return out(f);
  }
  if (task === "table") return out("Item,Detail,Notes\n" + terms(text).slice(0, 5).map((w) => `${w},,`).join("\n"));
  throw new Error("My built-in brain cannot do that yet. Connect your own AI or Gemini in my controls.");
}
