// The helper AI: an open model (Qwen2.5, Apache 2.0) running on this computer. Nothing you ask it is sent anywhere.
const LIB = "https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1/dist/transformers.min.js";
const MODELS = {
  quick: { id: "onnx-community/Qwen2.5-0.5B-Instruct", revision: "22942cb7d7ba4cc81bb4673549ca4d4614469b5e", dtype: "q8", device: "wasm" },
  strong: { id: "onnx-community/Qwen2.5-1.5B-Instruct", revision: "d54957e3af1be04546436e874a60fe386041b244", dtype: "q4f16", device: "webgpu" },
};
let ready = null, lib = null, halt = null;
onmessage = async ({ data: m }) => {
  try {
    if (m.type === "stop") return halt?.interrupt();
    if (m.type === "load") {
      lib = await import(LIB);
      const { id, ...how } = MODELS[m.model]; let last = 0;
      ready = await lib.pipeline("text-generation", id, { ...how, progress_callback: (p) => { if (p.status === "progress" && /onnx/.test(p.file) && p.total) { const part = p.loaded / p.total; if (part - last > .01) { last = part; postMessage({ type: "progress", part }); } } } });
      return postMessage({ type: "ready" });
    }
    halt = new lib.InterruptableStoppingCriteria();
    const streamer = new lib.TextStreamer(ready.tokenizer, { skip_prompt: true, skip_special_tokens: true, callback_function: (text) => postMessage({ type: "piece", id: m.id, text }) });
    const r = await ready(m.messages, { max_new_tokens: m.max || 110, do_sample: false, repetition_penalty: 1.05, stopping_criteria: halt, streamer });
    postMessage({ type: "done", id: m.id, text: r[0].generated_text.at(-1).content });
  } catch (e) { postMessage({ type: "failed", id: m.id, stage: m.type, error: String(e?.message || e) }); }
};
