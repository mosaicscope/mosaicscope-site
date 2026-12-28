// Runs the open-source AI voices, off to the side so the page never freezes. Everything happens on this device: the
// voice files are downloaded once and kept, and the text being read is never sent anywhere.
//   Piper  (MIT, rhasspy/piper-voices): quick on any computer or recent phone.
//   Kokoro (Apache 2.0, hexgrad/Kokoro-82M): fuller sound, wants a graphics chip.
// Versions are pinned so an update elsewhere can't change what runs here.
const ORT = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.18.0/dist/";
const PHONES = "https://cdn.jsdelivr.net/npm/@mintplex-labs/piper-tts-web@1.0.5/dist/piper-o91UDS6e.js";
const PHONE_DATA = "https://cdn.jsdelivr.net/npm/@diffusionstudio/piper-wasm@1.0.0/build/piper_phonemize";
const VOICES = "https://huggingface.co/rhasspy/piper-voices/resolve/6992629d6fdfcf57cbf19cae34e747a532a390f6/en/";
const KOKORO = "https://cdn.jsdelivr.net/npm/kokoro-js@1.2.1/dist/kokoro.web.js";
const STORE = "voices-v1";

let piper = null, kokoro = null, epoch = 0, line = Promise.resolve();
const loaded = new Map();                 // Piper voices in memory; two at most (main and co-host)

async function keep(url, progress) {
  const box = await caches.open(STORE).catch(() => null), had = await box?.match(url);
  if (had) return had.arrayBuffer();
  const r = await fetch(url);
  if (!r.ok) throw new Error(`download ${r.status}`);
  const total = Number(r.headers.get("content-length")) || 0, reader = r.body.getReader(), parts = [];
  let size = 0;
  for (;;) { const { done, value } = await reader.read(); if (done) break; parts.push(value); size += value.length; if (total) progress?.(size / total); }
  const blob = new Blob(parts);
  await box?.put(url, new Response(blob)).catch(() => {});       // no room to keep it: it still works this time
  return blob.arrayBuffer();
}

async function loadPiper(path, progress) {
  if (loaded.has(path)) { const v = loaded.get(path); loaded.delete(path); loaded.set(path, v); return v; }
  piper ??= Promise.all([import(ORT + "esm/ort.wasm.min.js"), import(PHONES)]).then(([ort, p]) => {
    ort.env.wasm.wasmPaths = ORT;
    ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
    return { ort, phonemize: p.createPiperPhonemize };
  });
  let kit; try { kit = await piper; } catch (e) { piper = null; throw e; }
  const url = `${VOICES}${path}/${path.replaceAll("/", "-")}.onnx`;
  const config = JSON.parse(new TextDecoder().decode(await keep(url + ".json")));
  const session = await kit.ort.InferenceSession.create(new Uint8Array(await keep(url, progress)), { executionProviders: ["wasm"] });
  const v = { ...kit, config, session };
  loaded.set(path, v);
  while (loaded.size > 2) { const [old, gone] = loaded.entries().next().value; loaded.delete(old); await gone.session.release?.(); }
  return v;
}
async function sayPiper(path, text, speed, lively, speaker) {
  const { ort, phonemize, config, session } = await loadPiper(path);
  const said = await new Promise((done, fail) => {
    phonemize({ print: (d) => { try { done(JSON.parse(d)); } catch (e) { fail(e); } }, printErr: (e) => fail(new Error(e)), locateFile: (f) => (f.endsWith(".wasm") ? PHONE_DATA + ".wasm" : f.endsWith(".data") ? PHONE_DATA + ".data" : f) })
      .then((m) => m.callMain(["-l", config.espeak.voice, "--input", JSON.stringify([{ text }]), "--espeak_data", "/espeak-ng-data"])).catch(fail);
  });
  // newer voices learned sounds like the "i" in "rise" as one piece, not two, so join those before looking them up
  const sounds = (said.phonemes || []).reduce((all, p) => { const pair = all.length && all.at(-1) + p; if (pair && config.vowel_clusters?.some((c) => c.join("") === pair) && config.phoneme_id_map[pair]) all[all.length - 1] = pair; else all.push(p); return all; }, []);
  const map = config.phoneme_id_map, pad = map._ || [0], ids = sounds.length ? [...map["^"], ...pad, ...sounds.flatMap((p) => (map[p] ? [...map[p], ...pad] : [])), ...map.$] : said.phoneme_ids;
  const { noise_scale, length_scale, noise_w } = config.inference;
  const feeds = {
    input: new ort.Tensor("int64", ids, [1, ids.length]), input_lengths: new ort.Tensor("int64", [ids.length]),
    scales: new ort.Tensor("float32", [Math.min(0.9, noise_scale * lively), length_scale / speed, Math.min(1, noise_w * lively)]),
  };
  if (config.num_speakers > 1) feeds.sid = new ort.Tensor("int64", [Number(speaker) || 0]);
  const { output } = await session.run(feeds);
  return { pcm: new Float32Array(output.data), rate: config.audio.sample_rate };
}

async function loadKokoro(progress) {
  kokoro ??= (async () => {
    if (!(await navigator.gpu?.requestAdapter().catch(() => null))) throw new Error("nogpu");
    const { KokoroTTS } = await import(KOKORO);
    const tts = await KokoroTTS.from_pretrained("onnx-community/Kokoro-82M-v1.0-ONNX", { dtype: "fp32", device: "webgpu", progress_callback: (p) => { if (p.status === "progress" && /onnx$/.test(p.file)) progress?.(p.loaded / p.total); } });
    await tts.generate("Ready.", { voice: "af_heart" });          // the first run is slow while the graphics chip warms up
    const began = performance.now(), a = await tts.generate("Good evening, and here is the latest news.", { voice: "af_heart" });
    if (!a.audio.some((x) => Math.abs(x) > 0.01)) throw new Error("silent");
    if (performance.now() - began > (a.audio.length / a.sampling_rate) * 900) throw new Error("slow");
    return tts;
  })();
  try { return await kokoro; } catch (e) { kokoro = null; throw e; }
}

const engines = {
  piper: { load: loadPiper, say: sayPiper },
  kokoro: { load: (_, progress) => loadKokoro(progress), async say(name, text, speed) { const a = await (await loadKokoro()).generate(text, { voice: name, speed }); return { pcm: a.audio, rate: a.sampling_rate }; } },
};

onmessage = ({ data: m }) => {
  if (m.type === "clear") { epoch++; return; }
  const [, engine, name, speaker] = m.voice.split(":"), mine = epoch;
  // one job at a time: the engines share the processor, and order matters when reading
  line = line.then(async () => {
    try {
      if (m.type === "load") {
        let last = 0;
        await engines[engine].load(name, (p) => { if (p - last > 0.01 || p === 1) { last = p; postMessage({ type: "progress", unit: m.unit, part: p }); } });
        return postMessage({ type: "ready", unit: m.unit });
      }
      if (mine !== epoch) return postMessage({ type: "made", id: m.id, error: "cancelled" });
      const { pcm, rate } = await engines[engine].say(name, m.text, m.speed, m.lively, speaker);
      postMessage({ type: "made", id: m.id, pcm, rate }, [pcm.buffer]);
    } catch (e) {
      postMessage({ type: m.type === "load" ? "failed" : "made", unit: m.unit, id: m.id, error: String(e?.message || e) });
    }
  });
};
