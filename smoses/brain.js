// The page's side of the helper AI, and the instructions it's given.
const RULES = "You are Smoses, a calm news helper. Answer in one to three short, plain sentences. Use only the numbered sources, and reuse their own words and numbers. Never add anything that isn't in them. If they don't answer the question, reply exactly: The sources don't say.";
export const promptFor = (question, sources) => [{ role: "system", content: RULES }, { role: "user", content: `Sources:\n${sources.map((s, i) => `[${i + 1}] ${s.text}`).join("\n").slice(0, 3500)}\n\nQuestion: ${question}` }];

export class Brain {
  constructor(onChange) { this.onChange = onChange; this.is = "none"; this.part = 0; this.why = ""; this.jobs = new Map(); this.n = 0; }
  set(is, part = 0, why = "") { Object.assign(this, { is, part, why }); this.onChange(this); }
  load(model) {
    if (this.is === "ready") return Promise.resolve(true);
    if (this.is === "loading") return this.waiting;
    this.set("loading");
    this.w = new Worker(new URL("brain-worker.js", import.meta.url), { type: "module" });
    this.waiting = new Promise((done) => {
      const fail = () => { this.w?.terminate(); this.w = null; for (const j of this.jobs.values()) j(""); this.jobs.clear(); this.set("failed", 0, model === "strong" ? "The strong helper couldn't start on this graphics chip. Try the quick one." : "The helper couldn't start. It needs about 1 GB of free memory."); done(false); };
      this.w.onerror = fail;
      this.w.onmessage = ({ data: m }) => {
        if (m.type === "progress") this.set("loading", m.part);
        else if (m.type === "ready") { this.set("ready", 1); done(true); }
        else if (m.type === "failed" && m.stage === "load") fail();
        else if (m.type === "done" || m.type === "failed") { this.jobs.get(m.id)?.(m.text || ""); this.jobs.delete(m.id); }
      };
      this.w.postMessage({ type: "load", model });
    });
    return this.waiting;
  }
  /** Resolves with the raw text, or "" if it couldn't. Always run it through grounded() before showing it. */
  ask(question, sources) {
    if (this.is !== "ready") return Promise.resolve("");
    const id = ++this.n;
    return new Promise((done) => { this.jobs.set(id, done); this.w.postMessage({ type: "ask", id, messages: promptFor(question, sources) }); setTimeout(() => this.jobs.has(id) && this.w?.postMessage({ type: "stop" }), 45000); });
  }
  stop() { this.w?.postMessage({ type: "stop" }); }
  off() { this.w?.terminate(); this.w = null; for (const j of this.jobs.values()) j(""); this.jobs.clear(); this.set("none"); }
}
