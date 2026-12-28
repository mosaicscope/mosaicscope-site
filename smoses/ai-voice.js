// The page's side of the AI voices: the list to choose from, downloads, and handing text to ai-worker.js.
// Only voices with an open licence are listed; several popular Piper voices are non-commercial and were left out.
// Each has: who they sound like (woman or man), where from, and its place in pictures/voices.png.
const P = (path, name, who, from, licence, mb = 63) => ({ id: `ai:piper:${path}`, name, who, from, licence, mb });
const PACK = "ai:piper:en_GB/vctk/medium";
const W = (n, name, who, from) => ({ id: `${PACK}:${n}`, name, who, from, licence: "CC BY 4.0", mb: 77, pack: true });
const K = (key, name, who, from) => ({ id: `ai:kokoro:${key}`, name, who, from, licence: "Apache 2.0", mb: 325, studio: true });
export const AI_VOICES = [
  P("en_GB/cori/high", "Cora", "woman", "England", "public domain", 114),
  P("en_US/ljspeech/high", "Linda", "woman", "USA", "public domain", 114),
  P("en_GB/cori/medium", "Cori", "woman", "England", "CC BY 4.0"),
  P("en_GB/northern_english_male/medium", "Northern", "man", "Northern England", "CC BY-SA 4.0"),
  P("en_GB/alba/medium", "Alba", "woman", "Scotland", "CC BY 4.0"),
  P("en_US/kristin/medium", "Kristin", "woman", "USA", "public domain"),
  P("en_US/norman/medium", "Norman", "man", "USA", "public domain"),
  P("en_US/bryce/medium", "Bryce", "man", "USA", "public domain"),
  P("en_US/joe/medium", "Joe", "man", "USA", "CC0"),
  // the world pack: one download, all of these (VCTK corpus, University of Edinburgh). The names are made up; the speakers are anonymous volunteers.
  W(107, "Amelia", "woman", "Southern England"),
  W(95, "Oliver", "man", "Surrey"),
  W(81, "Harry", "man", "London"),
  W(60, "Theo", "man", "Southern England"),
  W(18, "Grace", "woman", "Southern England"),
  W(1, "Poppy", "woman", "Manchester"),
  W(104, "Callum", "man", "Birmingham"),
  W(74, "Ellie", "woman", "Teesside"),
  W(4, "Jack", "man", "Nottingham"),
  W(102, "Fraser", "man", "Fife, Scotland"),
  W(80, "Isla", "woman", "Edinburgh, Scotland"),
  W(2, "Eilidh", "woman", "West Lothian, Scotland"),
  W(88, "Carys", "woman", "Cardiff, Wales"),
  W(17, "Orla", "woman", "Belfast, Northern Ireland"),
  W(28, "Conor", "man", "Belfast, Northern Ireland"),
  W(97, "Cian", "man", "Dublin, Ireland"),
  W(41, "Niamh", "woman", "Athlone, Ireland"),
  W(8, "Aoife", "woman", "Cork, Ireland"),
  W(87, "Priya", "woman", "India"),
  W(26, "Arjun", "man", "India"),
  W(92, "Rohan", "man", "India"),
  W(39, "Sofia", "woman", "San Francisco, USA"),
  W(72, "Ava", "woman", "California, USA"),
  W(24, "Mason", "man", "New Jersey, USA"),
  W(38, "Wyatt", "man", "Iowa, USA"),
  W(99, "Chloe", "woman", "Toronto, Canada"),
  W(47, "Liam", "man", "Alberta, Canada"),
  W(35, "Naledi", "woman", "Cape Town, South Africa"),
  W(32, "Pieter", "man", "South Africa"),
  W(71, "Lachlan", "man", "Sydney, Australia"),
  W(25, "Cooper", "man", "Australia"),
  W(42, "Aroha", "woman", "New Zealand"),
  K("af_heart", "Heart", "woman", "USA"), K("af_bella", "Bella", "woman", "USA"), K("af_nicole", "Nicole", "woman", "USA"), K("am_michael", "Michael", "man", "USA"),
  K("am_fenrir", "Fenrir", "man", "USA"), K("am_puck", "Puck", "man", "USA"), K("bf_emma", "Emma", "woman", "England"), K("bm_george", "George", "man", "England"),
];
AI_VOICES.forEach((v, i) => { v.face = i; v.about = `${v.who === "man" ? "Man" : "Woman"}, ${v.from}`; });
export const PACK_UNIT = PACK, STUDIO_UNIT = "ai:kokoro";
/** Which voice suits which kind of story when "a different voice for each kind" is on. Needs the world pack. */
export const CAST = { alert: 95, world: 88, watch: 102, security: 97, business: 39, ai: 107, policy: 28, space: 71 };
export const castFor = (topics) => { const t = topics.find((x) => CAST[x] !== undefined); return t ? `${PACK}:${CAST[t]}` : ""; };
export const isAi = (id) => /^ai:/.test(id || "");
/** What gets downloaded: a voice on its own, or the world pack or studio set in one go. */
export const unitOf = (id) => (id.startsWith("ai:kokoro:") ? STUDIO_UNIT : id.startsWith(PACK) ? PACK : id);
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
  make(id, text, speed, lively = 1) {
    const n = ++this.count;
    return new Promise((done, fail) => { this.jobs.set(n, { done, fail }); this.worker().postMessage({ type: "make", id: n, voice: id, text, speed, lively }); });
  }
  clear() { this.w?.postMessage({ type: "clear" }); }
  async forget() {
    this.w?.terminate(); this.w = null; this.state.clear(); this.jobs.clear(); this.waiting.clear();
    await Promise.all(["voices-v1", "transformers-cache", "kokoro-voices"].map((k) => caches.delete(k).catch(() => {})));
  }
}
