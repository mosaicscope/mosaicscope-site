// Open models that run inside the browser (WebLLM). The model is downloaded once from Hugging Face,
// then runs on this device: no key, no server, and your writing is not sent anywhere.
export const MODELS = [
  { id: "Qwen2.5-0.5B-Instruct-q4f16_1-MLC", name: "Small · Qwen 2.5 0.5B", size: "about 0.3 GB", note: "For older computers. Simple rewrites." },
  { id: "Qwen2.5-1.5B-Instruct-q4f16_1-MLC", name: "Recommended · Qwen 2.5 1.5B", size: "about 0.9 GB", note: "Good at proofreading and rewriting." },
  { id: "Qwen3-1.7B-q4f16_1-MLC", name: "Newer · Qwen 3 1.7B", size: "about 1 GB", note: "A newer model of a similar size." },
  { id: "Ministral-3-3B-Instruct-2512-BF16-q4f16_1-MLC", name: "Newer · Ministral 3 3B", size: "about 2 GB", note: "Needs a recent computer with 8 GB of memory or more." },
  { id: "Phi-4-mini-instruct-q4f16_1-MLC", name: "Careful · Phi 4 mini", size: "about 2.2 GB", note: "Needs a recent computer with 8 GB of memory or more." },
  { id: "Llama-3.2-3B-Instruct-q4f16_1-MLC", name: "Larger · Llama 3.2 3B", size: "about 1.8 GB", note: "Needs a recent computer with 8 GB of memory or more." },
];

// what stands in the way on this device, or "" when it can run
export async function blocker(nav = globalThis.navigator) {
  const adapter = await nav?.gpu?.requestAdapter().catch(() => null);
  if (!adapter) return "This browser cannot run models itself (no WebGPU). Try a recent Chrome or Edge, or use your own model server.";
  if (!adapter.features.has("shader-f16")) return "This graphics chip lacks a feature these models need. Use your own model server or Gemini instead.";
  return "";
}

let engine = null, loaded = "", loading = null;
export const ready = (id) => loaded === id;

export function load(id, onProgress = () => {}) {
  if (loaded === id) return Promise.resolve();
  return (loading ||= (async () => {
    const stop = await blocker();
    if (stop) throw new Error(stop);
    const { CreateWebWorkerMLCEngine } = await import("./vendor/web-llm.mjs");
    await engine?.unload();
    loaded = "";
    engine = await CreateWebWorkerMLCEngine(new Worker(new URL("./llm.worker.js", import.meta.url), { type: "module" }), id, { initProgressCallback: (p) => onProgress(p.progress, p.text) });
    loaded = id;
    // ask the browser not to throw the download away when space runs low
    navigator.storage?.persist?.().catch(() => {});
  })().finally(() => (loading = null)));
}

export async function chat(id, body, signal, run = engine) {
  if (!run || (run === engine && loaded !== id)) { await load(id); run = engine; }
  const stop = () => run.interruptGenerate();
  signal?.addEventListener("abort", stop, { once: true });
  try {
    // these small models read a limited amount at once
    const messages = body.messages.map((m) => ({ role: m.role, content: String(typeof m.content === "string" ? m.content : m.content[0].text).slice(0, 7000) }));
    const r = await run.chat.completions.create({ messages, temperature: body.temperature, max_tokens: Math.min(body.max_tokens, 1200), ...(/^Qwen3/.test(id) ? { extra_body: { enable_thinking: false } } : {}) });
    signal?.throwIfAborted();
    return r.choices?.[0]?.message?.content || "";
  } finally { signal?.removeEventListener("abort", stop); }
}
