// What this computer can do: the facts a browser is allowed to see, a speed test for the processor and graphics chip,
// and big jobs shared across every processor core.
let share = 1;
/** How much of the processor Smoses may use: 1 is all of it, 0.5 is half. */
export const setShare = (n) => { share = n; };
export const cores = () => Math.max(1, Math.round((navigator.hardwareConcurrency || 1) * share));
const run = (messages) => Promise.all(messages.map((m) => new Promise((done, fail) => { const w = new Worker(new URL("bench-worker.js", import.meta.url), { type: "module" }); w.onmessage = ({ data }) => { w.terminate(); done(data.value); }; w.onerror = () => { w.terminate(); fail(new Error("worker")); }; w.postMessage(m); })));

export async function about() {
  const a = await navigator.gpu?.requestAdapter().catch(() => null), s = await navigator.storage?.estimate?.().catch(() => null), b = await navigator.getBattery?.().catch(() => null), i = a?.info || {};
  let gl = ""; try { const g = document.createElement("canvas").getContext("webgl"), x = g?.getExtension("WEBGL_debug_renderer_info"); gl = g ? String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)) : ""; g?.getExtension("WEBGL_lose_context")?.loseContext(); } catch { /* no graphics at all */ }
  const u = navigator.userAgent, os = /iPhone|iPad/.test(u) || (/Mac/.test(u) && navigator.maxTouchPoints > 1) ? "iPhone or iPad" : /Android/.test(u) ? "Android" : /Windows/.test(u) ? "Windows" : /Mac/.test(u) ? "Mac" : /CrOS/.test(u) ? "ChromeOS" : /Linux/.test(u) ? "Linux" : "Unknown";
  return [["System", os], ["Processor cores", String(navigator.hardwareConcurrency || 1)], ["Memory", navigator.deviceMemory ? `${navigator.deviceMemory >= 8 ? "8 GB or more" : `about ${navigator.deviceMemory} GB`}` : "Not shared by this browser"],
    ["Graphics", i.description || gl.replace(/^ANGLE \((.*)\)$/, "$1").slice(0, 90) || "Not shared by this browser"], ["Graphics computing", a ? "Yes" : "Not in this browser"],
    ["Touchscreen", navigator.maxTouchPoints ? "Yes" : "No"], ["Screen", `${Math.round(screen.width * devicePixelRatio)} × ${Math.round(screen.height * devicePixelRatio)}`],
    ...(b ? [["Battery", `${Math.round(b.level * 100)}%${b.charging ? ", charging" : ""}`]] : []), ...(s?.quota ? [["Space Smoses uses", `${(s.usage / 1e6).toFixed(0)} MB`]] : [])];
}
export async function testCpu() { const [one] = await run([{ type: "speed", ms: 700 }]), all = await run(Array.from({ length: cores() }, () => ({ type: "speed", ms: 1200 }))); return { one, all: all.reduce((a, b) => a + b, 0) }; }
/** Billions of sums a second on the graphics chip, or null if this browser can't. */
export async function testGpu() {
  const a = await navigator.gpu?.requestAdapter({ powerPreference: "high-performance" }).catch(() => null); if (!a) return null;
  const d = await a.requestDevice(), N = 65536, LOOPS = 2048;
  try {
    const module = d.createShaderModule({ code: `@group(0) @binding(0) var<storage, read_write> v: array<vec4f>; @compute @workgroup_size(64) fn main(@builtin(global_invocation_id) id: vec3u) { var x = v[id.x] + f32(id.x); for (var i = 0u; i < ${LOOPS}u; i++) { x = x * 0.999 + 0.5; } v[id.x] = x; }` });
    const pipe = await d.createComputePipelineAsync({ layout: "auto", compute: { module, entryPoint: "main" } }), buffer = d.createBuffer({ size: N * 16, usage: GPUBufferUsage.STORAGE });
    const bind = d.createBindGroup({ layout: pipe.getBindGroupLayout(0), entries: [{ binding: 0, resource: { buffer } }] });
    const go = async (n) => { const e = d.createCommandEncoder(), p = e.beginComputePass(); p.setPipeline(pipe); p.setBindGroup(0, bind); for (let i = 0; i < n; i++) p.dispatchWorkgroups(N / 64); p.end(); const t = performance.now(); d.queue.submit([e.finish()]); await d.queue.onSubmittedWorkDone(); return performance.now() - t; };
    let n = 1, ms = await go(1); while (ms < 250 && n < 4096) { n = Math.min(4096, Math.ceil(n * Math.max(2, Math.min(8, 300 / Math.max(ms, 1))))); ms = await go(n); }
    return (n * N * LOOPS * 8) / ms / 1e6;
  } finally { d.destroy(); }
}
/** How many primes there are below n, worked out on every core at once. */
export async function countPrimes(n) {
  n = Math.floor(n); if (!(n >= 0 && n <= 1e10)) throw new Error("Pick a number up to 10 billion.");
  const k = cores() * 4, step = Math.ceil(n / k) || 1, jobs = Array.from({ length: k }, (_, i) => ({ type: "primes", from: i * step, to: Math.min(n, (i + 1) * step) })).filter((j) => j.to > j.from);
  let total = 0; await Promise.all(Array.from({ length: cores() }, async () => { while (jobs.length) total += (await run([jobs.pop()]))[0]; }));
  return total;
}
// Rough company for the number above: the fastest computers of their day, in billions of sums a second.
const GIANTS = [[0.16, "the Cray-1 of 1976, the most famous supercomputer ever made"], [1.9, "the Cray-2, the world's fastest computer in 1985"], [59.7, "the CM-5, the world's fastest computer in 1993"], [1068, "ASCI Red, the world's fastest computer in 1997"], [4938, "ASCI White, the world's fastest computer in 2000"], [35860, "Earth Simulator, the world's fastest computer in 2002"]];
export const rival = (g) => { const x = [...GIANTS].reverse().find(([n]) => g >= n); return x ? `Roughly ${g / x[0] < 1.5 ? "level with" : `${Math.round(g / x[0]).toLocaleString("en")} times`} ${x[1]}.` : ""; };
