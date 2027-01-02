// How much two magazine pages look alike, from 0 to 1, from the four layers made by magazine-look.js.
// A page may be slid a little or mirrored before it is compared, so "the same but flipped" still counts as the same.
// Two pages that are both one full picture are compared on everything else, or they would all be alike.
// Runs as a worker: { pages, from, step } in, pairs of [score, i, j] out.
import { parentPort, workerData } from 'node:worker_threads';
const GW = 25, GH = 35, W = 12, H = 17, N = W * H, WEIGHT = [1, 1.5, 1, 1];

export function soften(layers) {
  const out = new Float32Array(N * 4);
  layers.forEach((s, l) => {
    let g = Float32Array.from(s, c => +c / 9);
    for (const [dx, dy] of [[0, 1], [1, 0]]) {
      const b = new Float32Array(g.length);
      for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) {
        const at = (k) => g[Math.min(GH - 1, Math.max(0, y + dy * k)) * GW + Math.min(GW - 1, Math.max(0, x + dx * k))];
        b[y * GW + x] = (at(-1) + 2 * at(0) + at(1)) / 4;
      }
      g = b;
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const p = y * 2 * GW + x * 2;
      out[l * N + y * W + x] = (g[p] + g[p + 1] + g[p + GW] + g[p + GW + 1]) / 4 * WEIGHT[l];
    }
  });
  let pic = 0; for (let i = 0; i < N; i++) pic += out[i];
  return { v: out, full: pic / N > 0.8 };
}

// Every slide and mirror image of a page
export function turns(p) {
  const all = [];
  for (const mirror of [0, 1]) for (let dy = -2; dy <= 2; dy++) for (let dx = -1; dx <= 1; dx++) {
    const o = new Float32Array(N * 4);
    for (let l = 0; l < 4; l++) for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const sy = y - dy, sx = x - dx;
      if (sy >= 0 && sy < H && sx >= 0 && sx < W) o[l * N + y * W + x] = p.v[l * N + sy * W + (mirror ? W - 1 - sx : sx)];
    }
    all.push(o);
  }
  return all;
}

export function alike(a, b, slid) {
  const from = a.full && b.full ? N : 0;
  let best = 0;
  for (const o of slid) {
    let lo = 0, hi = 0;
    for (let i = from; i < N * 4; i++) { const p = a.v[i], q = o[i]; if (p < q) { lo += p; hi += q; } else { lo += q; hi += p; } }
    if (hi > 1e-6 && lo / hi > best) best = lo / hi;
  }
  return best;
}

if (parentPort && workerData && workerData.pages) {
  const { pages, from, step } = workerData, soft = pages.map(soften), out = [];
  for (let j = from; j < pages.length; j += step) {
    const slid = turns(soft[j]);
    for (let i = 0; i < j; i++) { const v = alike(soft[i], soft[j], slid); if (v > 0.6) out.push([+v.toFixed(3), i, j]); }
  }
  parentPort.postMessage(out);
}
