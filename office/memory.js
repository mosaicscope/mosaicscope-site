// Acacia's long-term memory: your documents, notes you ask it to keep, answers you liked and pages it has
// looked up, cut into chunks and searched by the words in them. Everything stays on this device.
import { chunks, stem } from "./read.js";

const SKIP = new Set("the a an and or but of to in on for with is are was were be been it this that these those as at by from what who when where why how does do did can could would should will my our your their his her its about have has had not you i we they he she".split(" "));
export const termsOf = (text) => (text.match(/[\p{L}\p{N}]+/gu) || []).filter((w) => w.length > 1 && !SKIP.has(w.toLowerCase())).map(stem);
const pause = () => new Promise((ok) => (typeof requestIdleCallback === "function" ? requestIdleCallback(ok, { timeout: 200 }) : setTimeout(ok)));
const bytesOf = (c) => (c.text.length + c.title.length) * 2 + c.terms.length * 16 + 100;

// Where chunks are kept. The same five calls work in memory (tests) and in the browser database.
export function mapBackend() {
  const all = new Map();
  const list = () => [...all.values()];
  return {
    async put(items) { for (const c of items) all.set(c.id, c); },
    async remove(ids) { for (const id of ids) all.delete(id); },
    async bySource(source) { return list().filter((c) => c.source === source); },
    async byTerm(term, limit) { return list().filter((c) => c.terms.includes(term)).slice(-limit); },
    async count(term) { return term ? list().filter((c) => c.terms.includes(term)).length : all.size; },
    async each(fn) { list().forEach(fn); },
    async clear() { all.clear(); },
  };
}
export function idbBackend(name = "mosaic-tui") {
  let db;
  const open = () => (db ||= new Promise((ok, no) => {
    const r = indexedDB.open(name, 1);
    r.onupgradeneeded = () => { const s = r.result.createObjectStore("chunks", { keyPath: "id" }); s.createIndex("source", "source"); s.createIndex("terms", "terms", { multiEntry: true }); };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => no(r.error);
  }));
  const run = async (mode, fn) => {
    const d = await open();
    return new Promise((ok, no) => {
      const tx = d.transaction("chunks", mode), req = fn(tx.objectStore("chunks"));
      tx.oncomplete = () => ok(req?.result);
      tx.onerror = tx.onabort = () => no(tx.error);
    });
  };
  return {
    put: (items) => run("readwrite", (s) => { for (const c of items) s.put(c); }),
    remove: (ids) => run("readwrite", (s) => { for (const id of ids) s.delete(id); }),
    bySource: (source) => run("readonly", (s) => s.index("source").getAll(source)),
    byTerm: (term, limit) => run("readonly", (s) => s.index("terms").getAll(term, limit)),
    count: (term) => run("readonly", (s) => (term ? s.index("terms").count(term) : s.count())),
    each: (fn) => run("readonly", (s) => { s.openCursor().onsuccess = (e) => { const c = e.target.result; if (c) { fn(c.value); c.continue(); } }; }),
    clear: () => run("readwrite", (s) => s.clear()),
  };
}

export function memoryStore(backend, { capBytes = () => 200e6 } = {}) {
  let bytes = null;
  const size = async () => { if (bytes === null) { let n = 0; await backend.each((c) => (n += bytesOf(c))); bytes = n; } return bytes; };
  const forget = async (source) => {
    const old = await backend.bySource(source);
    if (!old.length) return 0;
    await backend.remove(old.map((c) => c.id));
    if (bytes !== null) bytes -= old.reduce((a, c) => a + bytesOf(c), 0);
    return old.length;
  };
  // Over the limit: looked-up pages go first, then old answers. Your documents and notes are never dropped.
  async function trim() {
    if ((await size()) <= capBytes()) return 0;
    const spare = [];
    await backend.each((c) => (c.kind === "web" || c.kind === "answer") && spare.push({ id: c.id, at: c.at, kind: c.kind, n: bytesOf(c) }));
    spare.sort((a, b) => (a.kind === "web" ? 0 : 1) - (b.kind === "web" ? 0 : 1) || a.at - b.at);
    const gone = [];
    for (const c of spare) { if (bytes <= capBytes() * 0.9) break; gone.push(c.id); bytes -= c.n; }
    await backend.remove(gone);
    return gone.length;
  }
  async function add(source, kind, title, text, extra = {}) {
    await size();
    await forget(source);
    const parts = chunks(text, 700);
    for (let i = 0; i < parts.length; i += 40) {
      // long files go in bit by bit, so typing is never held up
      const batch = parts.slice(i, i + 40).map((t, k) => ({ id: `${source}#${i + k}`, source, kind, title, text: t, terms: [...new Set(termsOf(title + " " + t))].slice(0, 200), at: Date.now(), weight: 0, ...extra }));
      await backend.put(batch);
      bytes += batch.reduce((a, c) => a + bytesOf(c), 0);
      if (i + 40 < parts.length) await pause();
    }
    await trim();
    return parts.length;
  }
  // Best chunks for a question. Rare words count for more; liked chunks rise, disliked ones sink.
  async function recall(query, { limit = 5, kinds = null, exclude = "" } = {}) {
    const total = await backend.count();
    if (!total) return [];
    const wanted = [...new Set(termsOf(query))];
    const counted = (await Promise.all(wanted.map(async (t) => ({ t, n: await backend.count(t) })))).filter((x) => x.n).sort((a, b) => a.n - b.n).slice(0, 8);
    const scores = new Map();
    for (const { t, n } of counted) {
      const idf = Math.log(1 + (total - n + 0.5) / (n + 0.5));
      for (const c of await backend.byTerm(t, 300)) {
        if (c.source === exclude || (kinds && !kinds.includes(c.kind))) continue;
        const f = termsOf(c.title + " " + c.text).filter((x) => x === t).length || 1;
        const s = scores.get(c.id) || { chunk: c, score: 0, hit: 0 };
        s.score += (idf * f * 2.2) / (f + 1.2 * (0.25 + (0.75 * c.text.length) / 500));
        s.hit++;
        scores.set(c.id, s);
      }
    }
    return [...scores.values()].map((s) => ({ ...s.chunk, cover: s.hit / (wanted.length || 1), score: s.score * Math.max(0.2, 1 + 0.25 * s.chunk.weight) })).sort((a, b) => b.score - a.score || b.at - a.at).slice(0, limit);
  }
  async function rate(ids, by) {
    const found = [];
    await backend.each((c) => ids.includes(c.id) && found.push({ ...c, weight: Math.max(-3, Math.min(4, c.weight + by)) }));
    await backend.put(found);
  }
  async function stats() {
    const out = { chunks: 0, bytes: 0, document: 0, note: 0, answer: 0, web: 0 }, sources = new Set();
    await backend.each((c) => { out.chunks++; out.bytes += bytesOf(c); if (!sources.has(c.source)) { sources.add(c.source); out[c.kind]++; } });
    return out;
  }
  const sources = async () => { const s = new Map(); await backend.each((c) => s.set(c.source, c.at)); return s; };
  return { add, forget, recall, rate, stats, sources, trim, clear: async () => { await backend.clear(); bytes = 0; } };
}
