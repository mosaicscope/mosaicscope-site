/* Runs the AI voices in the background, on this device. The words never leave the browser: only the voice
   files are downloaded, once, and kept in the browser's own storage.
   Kokoro 82M: Apache 2.0. Piper voices: see the credits in voice.js. */
const ORT = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.22.0/dist/';
const HUB = 'https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX-timestamped/resolve/main/';
const STORE = 'mosaic-voices';
let ort = null, kokoro = null, vocab = null, piper = null, piperKey = '';
const styles = {};

async function grab(url, tell) {
  const box = self.caches ? await caches.open(STORE).catch(() => null) : null, hit = box && await box.match(url);
  if (hit) return hit.arrayBuffer();
  const r = await fetch(url);
  if (!r.ok) throw new Error('the voice file could not be downloaded (' + r.status + ')');
  const total = +r.headers.get('content-length') || 0, parts = []; let got = 0;
  for (const rd = r.body.getReader(); ;) { const { done, value } = await rd.read(); if (done) break; parts.push(value); got += value.length; if (tell) tell(got, total); }
  if (total && got < total && !r.headers.get('content-encoding')) throw new Error('the download was cut short');
  const b = new Blob(parts);
  // A full disk only means it downloads again next time
  if (box) await box.put(url, new Response(b)).catch(() => {});
  return b.arrayBuffer();
}
async function engine() {
  if (ort) return;
  ort = await import(ORT + 'ort.wasm.min.mjs');
  ort.env.wasm.wasmPaths = ORT;
  ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
}
const open = (buf) => ort.InferenceSession.create(buf, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });

async function loadKokoro(tell) {
  if (kokoro) return;
  await engine();
  const [m, t] = await Promise.all([grab(HUB + 'onnx/model_quantized.onnx', tell), vocab ? null : grab(HUB + 'tokenizer.json')]);
  if (t) vocab = JSON.parse(new TextDecoder().decode(t)).model.vocab;
  kokoro = await open(m);
}
async function style(id) { return styles[id] || (styles[id] = new Float32Array(await grab(HUB + 'voices/' + id + '.bin'))); }

async function sayKokoro(q, tell) {
  await loadKokoro(tell);
  const ids = [0], from = [-1];
  q.chars.forEach((c, i) => { if (vocab[c] !== undefined && ids.length < 510) { ids.push(vocab[c]); from.push(i); } });
  ids.push(0); from.push(-1);
  const at = Math.min(ids.length - 2, 509) * 256, a = (await style(q.voice)).slice(at, at + 256);
  if (q.with && q.mix) { const b = await style(q.with); for (let i = 0; i < 256; i++) a[i] = a[i] * (1 - q.mix) + b[at + i] * q.mix; }
  const r = await kokoro.run({ input_ids: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]), style: new ort.Tensor('float32', a, [1, 256]), speed: new ort.Tensor('float32', [q.speed || 1], [1]) });
  const d = Array.from(r.durations.data, Number), sum = d.reduce((x, y) => x + y, 0), audio = r.waveform.data, unit = audio.length / 24000 / sum;
  // When each letter starts, in seconds
  const start = new Array(q.chars.length).fill(null); let t = 0;
  d.forEach((n, i) => { if (from[i] >= 0) start[from[i]] = t * unit; t += n; });
  return { audio: audio.slice(), rate: 24000, start };
}
async function sayPiper(q, tell) {
  if (piperKey !== q.key) {
    await engine();
    const model = q.file || await grab(q.url, tell), conf = q.config || JSON.parse(new TextDecoder().decode(await grab(q.url + '.json')));
    if (piper) { await piper.s.release(); piper = null; piperKey = ''; }
    piper = { s: await open(model), conf }; piperKey = q.key;
  }
  const c = piper.conf, M = c.phoneme_id_map;
  if (!M || !c.audio) { piperKey = ''; throw new Error('that settings file does not belong to a Piper voice'); }
  const ids = [...M['^'], ...M._];
  q.chars.forEach(k => { if (M[k]) ids.push(...M[k], ...M._); });
  ids.push(...M.$);
  const f = c.inference || {}, feeds = { input: new ort.Tensor('int64', BigInt64Array.from(ids, BigInt), [1, ids.length]), input_lengths: new ort.Tensor('int64', BigInt64Array.from([BigInt(ids.length)]), [1]), scales: new ort.Tensor('float32', [f.noise_scale ?? 0.667, (f.length_scale ?? 1) / (q.speed || 1), f.noise_w ?? 0.8], [3]) };
  if (c.num_speakers > 1) feeds.sid = new ort.Tensor('int64', BigInt64Array.from([BigInt(Math.max(0, Math.min(c.num_speakers - 1, q.speaker || 0)))]), [1]);
  const r = await piper.s.run(feeds), o = r[piper.s.outputNames[0]];
  return { audio: o.data.slice(), rate: c.audio.sample_rate, speakers: c.num_speakers };
}

let line = Promise.resolve();
self.onmessage = (ev) => {
  const q = ev.data;
  // One at a time: two models thinking at once would only slow each other down
  line = line.then(async () => {
    let last = 0;
    const tell = (got, total) => { const n = performance.now(); if (n - last > 200 || got === total) { last = n; self.postMessage({ id: q.id, got, total }); } };
    try { const r = await (q.kind === 'piper' ? sayPiper(q, tell) : sayKokoro(q, tell)); self.postMessage(Object.assign({ id: q.id, done: true }, r), [r.audio.buffer]); }
    catch (e) { self.postMessage({ id: q.id, error: String((e && e.message) || e) }); }
  });
};
