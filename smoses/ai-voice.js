// The page's side of the AI voices: the list to choose from, downloads, and handing text to ai-worker.js.
// Only voices with an open licence are listed; several popular Piper voices are non-commercial and were left out.
const P = (path, name, about, licence) => ({ id: `ai:piper:${path}`, name, about, licence, mb: 63 });
const K = (key, name, about) => ({ id: `ai:kokoro:${key}`, name, about, licence: "Apache 2.0", mb: 325, studio: true });
export const AI_VOICES = [
  P("en_GB/cori/medium", "Cori", "British woman", "CC BY 4.0"),
  P("en_GB/northern_english_male/medium", "Northern", "Northern English man", "CC BY-SA 4.0"),
  P("en_GB/alba/medium", "Alba", "Scottish woman", "CC BY 4.0"),
  P("en_US/kristin/medium", "Kristin", "American woman", "public domain"),
  P("en_US/norman/medium", "Norman", "American man", "public domain"),
  P("en_US/bryce/medium", "Bryce", "American man", "public domain"),
  P("en_US/joe/medium", "Joe", "American man", "CC0"),
  K("af_heart", "Heart", "American woman"), K("af_bella", "Bella", "American woman"), K("am_michael", "Michael", "American man"),
  K("am_fenrir", "Fenrir", "American man"), K("bf_emma", "Emma", "British woman"), K("bm_george", "George", "British man"),
];
export const isAi = (id) => /^ai:/.test(id || "");
/** What gets downloaded: each Piper voice on its own, or the studio set in one go. */
export const unitOf = (id) => (id.startsWith("ai:kokoro:") ? "ai:kokoro" : id);
const WHY = { nogpu: "This browser can't use a graphics chip, which studio voices need.", slow: "This device is too slow for studio voices. The quick ones will run well.", silent: "Studio voices don't work with this graphics chip." };

export class AiVoices {
  constructor(onChange) { this.onChange = onChange; this.state = new Map(); this.jobs = new Map(); this.waiting = new Map(); this.count = 0; }
  get supported() { return typeof Worker !== "undefined" && typeof WebAssembly !== "undefined" && !!(globalThis.AudioContext || globalThis.webkitAudioContext); }
  of(id) { return this.state.get(unitOf(id)) || { is: "none", part: 0, why: "" }; }
  worker() {
    if (this.w) return this.w;
    this.w = new Worker(new URL("ai-worker.js", import.meta.url), { type: "module" });
    this.w.onmessage = ({ data: m }) => {
      if (m.type === "made") { const j = this.jobs.get(m.id); this.jobs.delete(m.id); return m.error ? j?.fail(new Error(m.error)) : j?.done(m); }
      if (m.type === "progress") this.set(m.unit, { is: "loading", part: m.part, why: "" });
      if (m.type === "ready") this.set(m.unit, { is: "ready", part: 1, why: "" });
      if (m.type === "failed") this.set(m.unit, { is: "failed", part: 0, why: WHY[m.error] || "The download didn't finish. Try again." });
    };
    this.w.onerror = () => {                    // the worker itself died: fail everything so the device voice can step in
      this.w.terminate(); this.w = null;
      for (const j of this.jobs.values()) j.fail(new Error("worker")); this.jobs.clear();
      for (const [unit] of this.state) this.set(unit, { is: "failed", part: 0, why: "The voice engine stopped. Try again." });
    };
    return this.w;
  }
  set(unit, s) {
    this.state.set(unit, s);
    if (s.is !== "loading") { for (const f of this.waiting.get(unit) || []) f(s.is === "ready"); this.waiting.delete(unit); }
    this.onChange(unit, s);
  }
  /** Resolves true once the voice can speak. */
  load(id) {
    const unit = unitOf(id), now = this.of(id).is;
    if (now === "ready") return Promise.resolve(true);
    const wait = new Promise((done) => this.waiting.set(unit, [...(this.waiting.get(unit) || []), done]));
    if (now !== "loading") { this.set(unit, { is: "loading", part: 0, why: "" }); this.worker().postMessage({ type: "load", voice: id, unit }); }
    return wait;
  }
  make(id, text, speed) {
    const n = ++this.count;
    return new Promise((done, fail) => { this.jobs.set(n, { done, fail }); this.worker().postMessage({ type: "make", id: n, voice: id, text, speed }); });
  }
  clear() { this.w?.postMessage({ type: "clear" }); }
  async forget() {
    this.w?.terminate(); this.w = null; this.state.clear(); this.jobs.clear(); this.waiting.clear();
    await Promise.all(["voices-v1", "transformers-cache", "kokoro-voices"].map((k) => caches.delete(k).catch(() => {})));
  }
}
