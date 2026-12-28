// One processor core's share of the work.
onmessage = ({ data: m }) => {
  if (m.type === "speed") {
    const a = new Float64Array(256).map((_, i) => 1 + i / 1e6), end = performance.now() + m.ms; let ops = 0;
    const began = performance.now();
    while (performance.now() < end) { for (let r = 0; r < 400; r++) for (let i = 0; i < 256; i += 4) { a[i] = a[i] * 0.999999 + 1e-6; a[i + 1] = a[i + 1] * 0.999999 + 1e-6; a[i + 2] = a[i + 2] * 0.999999 + 1e-6; a[i + 3] = a[i + 3] * 0.999999 + 1e-6; } ops += 400 * 256 * 2; }
    return postMessage({ value: ops / (performance.now() - began) / 1e6, keep: a[7] });
  }
  // count primes in [from, to) with a sieve that stays inside the processor's fast memory
  const root = Math.floor(Math.sqrt(m.to)) + 1, small = new Uint8Array(root + 1), primes = [];
  for (let i = 2; i <= root; i++) if (!small[i]) { primes.push(i); for (let j = i * i; j <= root; j += i) small[j] = 1; }
  const SIZE = 1 << 18, box = new Uint8Array(SIZE); let n = 0;
  for (let lo = m.from; lo < m.to; lo += SIZE) {
    const hi = Math.min(lo + SIZE, m.to); box.fill(0);
    for (const p of primes) { if (p * p >= hi) break; for (let j = Math.max(p * p, Math.ceil(lo / p) * p) - lo; j < hi - lo; j += p) box[j] = 1; }
    for (let i = 0; i < hi - lo; i++) if (!box[i] && lo + i > 1) n++;
  }
  postMessage({ value: n });
};
