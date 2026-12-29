// Research across many big books at once. Every page is indexed by its words, so a question
// over thousands of pages is answered in milliseconds, with the book and page for each passage.
import { rank, chunks, sentences, stem } from "./read.js";
import { onTopic } from "./research.js";

const STOP = new Set("the a an and or but of to in on for with is are was were be been it this that these those as at by from what who when where why how does do did can could should would will about into than then them they their there has have had not its his her our your you".split(" "));
const words = (t) => (String(t).match(/[\p{L}\p{N}]{2,}/gu) || []).filter((w) => !STOP.has(w.toLowerCase())).map((w) => stem(w.toLowerCase()));
const pause = () => new Promise((ok) => setTimeout(ok));

export function createLibrary() {
  const books = new Map(); // id -> { id, title, unit, pages }
  let passages = [], postings = new Map(), dirty = false;
  async function index() {
    if (!dirty) return;
    passages = []; postings = new Map(); dirty = false;
    let until = Date.now() + 25;
    for (const book of books.values()) {
      for (let p = 0; p < book.pages.length; p++) {
        for (const text of chunks(book.pages[p], 900)) {
          const terms = words(text), n = passages.length, counts = new Map();
          for (const t of terms) counts.set(t, (counts.get(t) || 0) + 1);
          passages.push({ book: book.id, page: p + 1, text, length: terms.length });
          for (const [t, f] of counts) { let list = postings.get(t); if (!list) postings.set(t, (list = [])); list.push(n, f); }
        }
        if (Date.now() > until) { await pause(); until = Date.now() + 25; } // never hold up typing
      }
    }
  }
  return {
    add(book) { books.set(book.id, book); dirty = true; },
    remove(id) { books.delete(id); dirty = true; },
    list: () => [...books.values()].map((b) => ({ id: b.id, title: b.title, unit: b.unit || "p.", pages: b.pages.length, words: b.pages.reduce((n, p) => n + (p.match(/\S+/g)?.length || 0), 0) })),
    index,
    // the best passages, taken from several books rather than all from one
    async search(question, { limit = 8, perBook = 3, only = null } = {}) {
      await index();
      const q = [...new Set(words(question))];
      if (!q.length || !passages.length) return [];
      const mean = passages.reduce((a, p) => a + p.length, 0) / passages.length;
      const score = new Map(), hit = new Map();
      for (const t of q) {
        const list = postings.get(t);
        if (!list) continue;
        const idf = Math.log(1 + (passages.length - list.length / 2 + 0.5) / (list.length / 2 + 0.5));
        for (let i = 0; i < list.length; i += 2) {
          const n = list[i], f = list[i + 1];
          score.set(n, (score.get(n) || 0) + (idf * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * passages[n].length) / mean)));
          hit.set(n, (hit.get(n) || 0) + 1);
        }
      }
      const need = Math.max(1, Math.ceil(q.length / 2)), used = new Map(), out = [];
      for (const [n, s] of [...score].filter(([n]) => hit.get(n) >= need).sort((a, b) => b[1] - a[1])) {
        const p = passages[n];
        if (only && !only.has(p.book)) continue;
        if ((used.get(p.book) || 0) >= perBook) continue;
        used.set(p.book, (used.get(p.book) || 0) + 1);
        const book = books.get(p.book);
        out.push({ title: book.title, page: p.page, where: `${book.title}, ${book.unit || "p."} ${p.page}`, text: p.text, score: s, cover: hit.get(n) / q.length });
        if (out.length >= limit) break;
      }
      return out;
    },
  };
}
// the one or two sentences of a passage that answer the question best
export function quote(question, text) {
  const list = sentences(text);
  const best = rank(question, list).slice(0, 2).sort((a, b) => a.i - b.i).map((x) => x.text).join(" ");
  return (best || list[0] || "").slice(0, 420);
}

// the questions a careful researcher would ask about a topic
export function questionsFor(topic) {
  const t = String(topic).trim().replace(/[?.!]+$/, "").replace(/^(please )?(research|look up|find out about|tell me about)\s+/i, "");
  if (!t) return [];
  if (/^(who|what|when|where|why|how|is|are|does|do|can|should)\b/i.test(t)) return [t + "?"];
  return [`What is ${t}?`, `How did ${t} develop over time?`, `What is the evidence about ${t}?`, `What are the problems or criticisms of ${t}?`, `What are the latest findings on ${t}?`];
}

// Ask every question of your books and the web, and keep track of where each line came from.
// search: research sources. ask: a connected model with web search (optional).
export async function research(topic, { library, search = null, ask = null, questions = questionsFor(topic), onStep = () => {} } = {}) {
  const sections = [], refs = new Map();
  const ref = (title, url = "") => { const key = url || title; if (!refs.has(key)) refs.set(key, { n: refs.size + 1, title, url }); return refs.get(key).n; };
  for (const [i, question] of questions.entries()) {
    onStep(`Question ${i + 1} of ${questions.length}: ${question}`);
    const found = [], subject = question.replace(/^(What is|How did|What is the evidence about|What are the problems or criticisms of|What are the latest findings on)\s+|\s+develop over time|\?$/g, "");
    for (const hit of library ? await library.search(question, { limit: 4, perBook: 2 }) : []) found.push({ from: "book", text: quote(question, hit.text), cite: ref(hit.where) });
    let answer = "", failed = "";
    if (ask) {
      try {
        const r = await ask(question);
        answer = r.text;
        for (const s of r.sources || []) found.push({ from: "web", text: "", cite: ref(s.title, s.url) });
      } catch (e) { failed = e.message; }
    }
    if (!answer && search) {
      const hits = await Promise.all([search.encyclopedia, search.papers].map((f) => Promise.resolve(f?.(subject)).then((r) => r || [], () => [])));
      for (const h of onTopic(subject, hits.flat()).filter((h) => h.summary).slice(0, 3)) found.push({ from: "web", text: quote(question, h.summary), cite: ref(h.title, h.url) });
    }
    sections.push({ question, answer, found, failed });
  }
  return { topic, sections, references: [...refs.values()] };
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
export function researchHtml(r) {
  const body = r.sections.map((s) => `<h2>${esc(s.question)}</h2>` +
    (s.answer ? s.answer.split(/\n+/).map((p) => `<p>${esc(p)}</p>`).join("") : "") +
    (s.found.some((f) => f.text) ? `<ul>${s.found.filter((f) => f.text).map((f) => `<li>${esc(f.text)} [${f.cite}]</li>`).join("")}</ul>` : "") +
    (s.found.some((f) => !f.text) ? `<p>Web pages used: ${s.found.filter((f) => !f.text).map((f) => `[${f.cite}]`).join(" ")}</p>` : "") +
    (!s.answer && !s.found.length ? "<p><i>Nothing on this was found in your books or online.</i></p>" : "")).join("");
  const refs = r.references.map((x) => `<li>${esc(x.title)}${x.url ? ` <a href="${esc(x.url)}">${esc(x.url)}</a>` : ""}</li>`).join("");
  return `<h1>${esc(r.topic)}</h1><p><i>Gathered automatically. Lines marked [number] come from that source; check them before relying on them.</i></p>${body}${refs ? `<h2>References</h2><ol>${refs}</ol>` : ""}`;
}
