// The working parts behind the premium Sheets tools. Plain functions, no page needed.
export const sum = (a) => a.reduce((t, v) => t + v, 0);
export const mean = (a) => sum(a) / a.length;
export const variance = (a) => { const m = mean(a); return sum(a.map((v) => (v - m) ** 2)) / (a.length - 1); };
export const sd = (a) => Math.sqrt(variance(a));
export const quantile = (a, p) => { const s = [...a].sort((x, y) => x - y), i = (s.length - 1) * p, k = Math.floor(i); return s[k] + (i - k) * ((s[k + 1] ?? s[k]) - s[k]); };
export const median = (a) => quantile(a, 0.5);
export function seeded(seed = 1) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* distributions */
function lgamma(x) {
  if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
  const g = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  x -= 1;
  let a = g[0];
  for (let i = 1; i < 9; i++) a += g[i] / (x + i);
  const t = x + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
}
function betaFraction(a, b, x) {
  let c = 1, d = 1 - ((a + b) * x) / (a + 1);
  d = 1 / (Math.abs(d) < 1e-300 ? 1e-300 : d);
  let h = d;
  for (let m = 1; m < 400; m++) {
    for (const n of [(m * (b - m) * x) / ((a + 2 * m - 1) * (a + 2 * m)), (-(a + m) * (a + b + m) * x) / ((a + 2 * m) * (a + 2 * m + 1))]) {
      d = 1 + n * d; d = 1 / (Math.abs(d) < 1e-300 ? 1e-300 : d);
      c = 1 + n / c; if (Math.abs(c) < 1e-300) c = 1e-300;
      h *= d * c;
      if (n && Math.abs(d * c - 1) < 1e-14) return h;
    }
  }
  return h;
}
export function betaInc(x, a, b) {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  const f = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? (f * betaFraction(a, b, x)) / a : 1 - (f * betaFraction(b, a, 1 - x)) / b;
}
function gammaP(a, x) {
  if (x <= 0) return 0;
  const k = Math.exp(-x + a * Math.log(x) - lgamma(a));
  if (x < a + 1) { let t = 1 / a, s = t; for (let n = 1; n < 1000; n++) { t *= x / (a + n); s += t; if (t < s * 1e-15) break; } return s * k; }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
  for (let i = 1; i < 1000; i++) { const an = -i * (i - a); b += 2; d = 1 / (an * d + b); c = b + an / c; h *= d * c; if (Math.abs(d * c - 1) < 1e-15) break; }
  return 1 - k * h;
}
export const chi2P = (x, df) => 1 - gammaP(df / 2, x / 2); // chance of a value this large or larger
export const fP = (f, a, b) => (f <= 0 ? 1 : betaInc(b / (b + a * f), b / 2, a / 2));
export const tP = (t, df) => betaInc(df / (df + t * t), df / 2, 0.5); // two-sided
export const normCdf = (z) => (z < 0 ? 0.5 * (1 - gammaP(0.5, (z * z) / 2)) : 0.5 * (1 + gammaP(0.5, (z * z) / 2)));
export const zP = (z) => 1 - gammaP(0.5, (z * z) / 2); // two-sided
export function normInv(p) { let lo = -40, hi = 40; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; normCdf(m) < p ? (lo = m) : (hi = m); } return (lo + hi) / 2; }
export function tInv(p, df) { let lo = 0, hi = 1e3; for (let i = 0; i < 100; i++) { const m = (lo + hi) / 2; tP(m, df) > p ? (lo = m) : (hi = m); } return (lo + hi) / 2; } // two-sided

export function ranks(a) {
  const order = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), out = Array(a.length);
  let ties = 0;
  for (let i = 0; i < order.length; ) { let j = i; while (j < order.length && order[j][0] === order[i][0]) j++; for (let k = i; k < j; k++) out[order[k][1]] = (i + j + 1) / 2; ties += (j - i) ** 3 - (j - i); i = j; }
  return { ranks: out, ties };
}
export function pearson(x, y) { const mx = mean(x), my = mean(y); let a = 0, b = 0, c = 0; x.forEach((v, i) => { a += (v - mx) * (y[i] - my); b += (v - mx) ** 2; c += (y[i] - my) ** 2; }); return b && c ? a / Math.sqrt(b * c) : 0; }

/* tests */
export function normality(a) {
  const n = a.length, m = mean(a), s = sd(a), z = [...a].sort((x, y) => x - y).map((v) => Math.min(1 - 1e-15, Math.max(1e-15, normCdf((v - m) / s))));
  let t = 0;
  z.forEach((p, i) => (t += (2 * i + 1) * (Math.log(p) + Math.log(1 - z[n - 1 - i]))));
  const A = (-n - t / n) * (1 + 0.75 / n + 2.25 / n / n);
  const p = A >= 0.6 ? Math.exp(1.2937 - 5.709 * A + 0.0186 * A * A) : A >= 0.34 ? Math.exp(0.9177 - 4.279 * A - 1.38 * A * A) : A >= 0.2 ? 1 - Math.exp(-8.318 + 42.796 * A - 59.938 * A * A) : 1 - Math.exp(-13.436 + 101.14 * A - 223.73 * A * A);
  const mom = (k) => sum(a.map((v) => (v - m) ** k)) / n, skew = mom(3) / mom(2) ** 1.5, kurt = mom(4) / mom(2) ** 2 - 3, jb = (n / 6) * (skew ** 2 + kurt ** 2 / 4);
  return { A, p: Math.min(1, Math.max(0, p)), skew, kurt, jb, jbP: chi2P(jb, 2) };
}
const oneWay = (groups) => { const all = groups.flat(), g = mean(all), k = groups.length, n = all.length, between = sum(groups.map((x) => x.length * (mean(x) - g) ** 2)) / (k - 1), within = sum(groups.map((x) => sum(x.map((v) => (v - mean(x)) ** 2)))) / (n - k), F = within ? between / within : Infinity; return { F, df1: k - 1, df2: n - k, p: within ? fP(F, k - 1, n - k) : between ? 0 : 1 }; };
export const brownForsythe = (groups) => oneWay(groups.map((g) => { const m = median(g); return g.map((v) => Math.abs(v - m)); }));
export function kruskal(groups) {
  const all = groups.flat(), n = all.length, r = ranks(all);
  let at = 0;
  const means = groups.map((g) => { const x = mean(r.ranks.slice(at, at + g.length)); at += g.length; return x; });
  const H = ((12 / (n * (n + 1))) * sum(groups.map((g, i) => g.length * (means[i] - (n + 1) / 2) ** 2))) / (1 - r.ties / (n ** 3 - n) || 1);
  return { H, df: groups.length - 1, p: chi2P(H, groups.length - 1), means };
}
export function friedman(rows) {
  const n = rows.length, k = rows[0].length, rr = rows.map((r) => ranks(r)), totals = rows[0].map((_, j) => sum(rr.map((r) => r.ranks[j])));
  const ties = sum(rr.map((r) => r.ties));
  const Q = ((12 / (n * k * (k + 1))) * sum(totals.map((t) => t * t)) - 3 * n * (k + 1)) / (1 - ties / (n * (k ** 3 - k)) || 1);
  return { Q, df: k - 1, p: chi2P(Q, k - 1), means: totals.map((t) => t / n) };
}
export function welch(a, b) { const va = variance(a) / a.length, vb = variance(b) / b.length, t = (mean(a) - mean(b)) / Math.sqrt(va + vb), df = (va + vb) ** 2 / (va ** 2 / (a.length - 1) + vb ** 2 / (b.length - 1)); return { t, df, p: va + vb ? tP(t, df) : mean(a) === mean(b) ? 1 : 0, diff: mean(a) - mean(b) }; }
export function pairwise(names, groups) {
  const out = [];
  for (let i = 0; i < groups.length; i++) for (let j = i + 1; j < groups.length; j++) out.push({ a: names[i], b: names[j], ...welch(groups[i], groups[j]) });
  let top = 0;
  [...out].sort((x, y) => x.p - y.p).forEach((r, i) => { top = Math.max(top, Math.min(1, r.p * (out.length - i))); r.adjusted = top; }); // Holm
  return out;
}
export function contingency(a, b) {
  const rows = [...new Set(a)], cols = [...new Set(b)], n = a.length, counts = rows.map((r) => cols.map((c) => a.filter((v, i) => v === r && b[i] === c).length));
  const rt = counts.map(sum), ct = cols.map((_, j) => sum(counts.map((r) => r[j]))), expected = counts.map((r, i) => r.map((_, j) => (rt[i] * ct[j]) / n));
  const x2 = sum(counts.flatMap((r, i) => r.map((v, j) => (v - expected[i][j]) ** 2 / expected[i][j]))), df = (rows.length - 1) * (cols.length - 1);
  return { rows, cols, counts, expected, x2, df, p: chi2P(x2, df), v: Math.sqrt(x2 / (n * Math.min(rows.length - 1, cols.length - 1))), thin: expected.flat().filter((e) => e < 5).length / expected.flat().length > 0.2 };
}
export function proportions(x1, n1, x2, n2) { const a = x1 / n1, b = x2 / n2, pool = (x1 + x2) / (n1 + n2), z = (a - b) / Math.sqrt(pool * (1 - pool) * (1 / n1 + 1 / n2)), se = Math.sqrt((a * (1 - a)) / n1 + (b * (1 - b)) / n2); return { a, b, diff: a - b, z, p: Number.isFinite(z) ? zP(z) : 1, low: a - b - 1.96 * se, high: a - b + 1.96 * se }; }
export function spearman(x, y) { const r = pearson(ranks(x).ranks, ranks(y).ranks), n = x.length; return { r, p: Math.abs(r) >= 1 ? 0 : tP(r * Math.sqrt((n - 2) / (1 - r * r)), n - 2) }; }

export function invert(m) {
  const n = m.length, a = m.map((r, i) => [...r, ...r.map((_, j) => +(i === j))]);
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(a[r][i]) > Math.abs(a[p][i])) p = r;
    if (Math.abs(a[p][i]) < 1e-12) throw new Error("Two of those columns say the same thing. Leave one out.");
    [a[i], a[p]] = [a[p], a[i]];
    const d = a[i][i];
    a[i] = a[i].map((v) => v / d);
    for (let r = 0; r < n; r++) if (r !== i) { const f = a[r][i]; if (f) a[r] = a[r].map((v, j) => v - f * a[i][j]); }
  }
  return a.map((r) => r.slice(n));
}
// y is 0 or 1
export function logistic(X, y) {
  const p = X[0].length, mu = Array.from({ length: p }, (_, j) => mean(X.map((r) => r[j]))), s = mu.map((_, j) => sd(X.map((r) => r[j])) || 1);
  const Z = X.map((r) => [1, ...r.map((v, j) => (v - mu[j]) / s[j])]);
  let b = Array(p + 1).fill(0), cov;
  const chance = (r) => 1 / (1 + Math.exp(-Math.max(-35, Math.min(35, sum(r.map((v, j) => v * b[j]))))));
  let separated = false;
  for (let step = 0; step < 60; step++) {
    const P = Z.map(chance), H = b.map((_, i) => b.map((_, j) => sum(Z.map((r, k) => r[i] * r[j] * P[k] * (1 - P[k]))) + (i === j ? 1e-6 : 0)));
    cov = invert(H);
    const g = b.map((_, i) => sum(Z.map((r, k) => r[i] * (y[k] - P[k])))), d = cov.map((r) => sum(r.map((v, j) => v * g[j])));
    b = b.map((v, i) => v + Math.max(-3, Math.min(3, d[i])));
    if (Math.max(...b.map(Math.abs)) > 12) { separated = true; break; }
    if (Math.max(...d.map(Math.abs)) < 1e-9) break;
  }
  const P = Z.map(chance), beta = b.slice(1).map((v, j) => v / s[j]), se = b.slice(1).map((_, j) => Math.sqrt(cov[j + 1][j + 1]) / s[j]);
  return { intercept: b[0] - sum(beta.map((v, j) => v * mu[j])), beta, se, odds: beta.map(Math.exp), p: beta.map((v, j) => zP(v / se[j])), fitted: P, accuracy: P.filter((v, i) => (v >= 0.5) === (y[i] === 1)).length / y.length, separated };
}
// eigenvectors of a symmetric matrix by Jacobi rotations, largest first
export function eigen(m) {
  const n = m.length, a = m.map((r) => [...r]), v = m.map((_, i) => m.map((_, j) => +(i === j)));
  for (let sweep = 0; sweep < 100; sweep++) {
    let off = 0;
    for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
      off += a[i][j] ** 2;
      if (Math.abs(a[i][j]) < 1e-15) continue;
      const th = (a[j][j] - a[i][i]) / (2 * a[i][j]), t = (Math.sign(th) || 1) / (Math.abs(th) + Math.sqrt(th * th + 1)), c = 1 / Math.sqrt(t * t + 1), s = t * c;
      for (let k = 0; k < n; k++) { const x = a[k][i], y = a[k][j]; a[k][i] = c * x - s * y; a[k][j] = s * x + c * y; }
      for (let k = 0; k < n; k++) { const x = a[i][k], y = a[j][k]; a[i][k] = c * x - s * y; a[j][k] = s * x + c * y; }
      for (let k = 0; k < n; k++) { const x = v[k][i], y = v[k][j]; v[k][i] = c * x - s * y; v[k][j] = s * x + c * y; }
    }
    if (off < 1e-20) break;
  }
  return a.map((_, i) => ({ value: a[i][i], vector: v.map((r) => r[i]) })).sort((x, y) => y.value - x.value);
}
export const standardise = (X) => { const k = X[0].map((_, j) => { const c = X.map((r) => r[j]); return [mean(c), sd(c) || 1]; }); return X.map((r) => r.map((v, j) => (v - k[j][0]) / k[j][1])); };
export function pca(X) {
  const Z = standardise(X), C = X[0].map((_, i) => X[0].map((_, j) => pearson(Z.map((r) => r[i]), Z.map((r) => r[j]))));
  const e = eigen(C).map((x) => (sum(x.vector) < 0 ? { ...x, vector: x.vector.map((v) => -v) } : x)), total = sum(e.map((x) => Math.max(0, x.value)));
  return { share: e.map((x) => Math.max(0, x.value) / total), loadings: e.map((x) => x.vector), scores: Z.map((r) => e.map((x) => sum(r.map((v, j) => v * x.vector[j])))) };
}
const far = (a, b) => sum(a.map((v, i) => (v - b[i]) ** 2));
export function kmeans(Z, k, random = seeded(7)) {
  let best = null;
  for (let go = 0; go < 8; go++) {
    const c = [Z[Math.floor(random() * Z.length)]];
    while (c.length < k) { const d = Z.map((r) => Math.min(...c.map((x) => far(r, x)))), t = sum(d); let u = random() * t, i = 0; while (i < d.length - 1 && (u -= d[i]) > 0) i++; c.push(Z[i]); }
    let own = [];
    for (let s = 0; s < 100; s++) {
      const next = Z.map((r) => { let b = 0; c.forEach((x, i) => far(r, x) < far(r, c[b]) && (b = i)); return b; });
      if (String(next) === String(own)) break;
      own = next;
      c.forEach((x, i) => { const mine = Z.filter((_, j) => own[j] === i); if (mine.length) c[i] = x.map((_, j) => mean(mine.map((r) => r[j]))); });
    }
    const loss = sum(Z.map((r, i) => far(r, c[own[i]])));
    if (!best || loss < best.loss - 1e-9) best = { own, loss, centres: c.map((x) => [...x]) };
  }
  return best;
}
export function silhouette(Z, own) {
  const ids = [...new Set(own)];
  if (ids.length < 2) return 0;
  return mean(Z.map((r, i) => { const d = ids.map((k) => { const m = Z.filter((_, j) => own[j] === k && j !== i); return [k, m.length ? mean(m.map((x) => Math.sqrt(far(r, x)))) : null]; }), a = d.find(([k]) => k === own[i])[1]; if (a == null) return 0; const b = Math.min(...d.filter(([k, v]) => k !== own[i] && v != null).map(([, v]) => v)); return (b - a) / Math.max(a, b) || 0; }));
}
export function bestK(Z, max = 8) { let best = null; for (let k = 2; k <= Math.min(max, Z.length - 1); k++) { const r = kmeans(Z, k), s = silhouette(Z, r.own); if (!best || s > best.score + 1e-9) best = { k, score: s, ...r }; } return best; }
// Ward's method. Returns the joins in order; leaves are 0..n-1, each join makes the next number.
export function hclust(Z) {
  const nodes = Z.map((r, i) => ({ id: i, n: 1, c: r })), joins = [];
  let next = Z.length;
  while (nodes.length > 1) {
    let best = [0, 1, Infinity];
    for (let i = 0; i < nodes.length; i++) for (let j = i + 1; j < nodes.length; j++) { const a = nodes[i], b = nodes[j], d = ((a.n * b.n) / (a.n + b.n)) * far(a.c, b.c); if (d < best[2]) best = [i, j, d]; }
    const [i, j, d] = best, a = nodes[i], b = nodes[j];
    joins.push({ a: a.id, b: b.id, height: Math.sqrt(2 * d), id: next });
    nodes.splice(j, 1); nodes.splice(i, 1);
    nodes.push({ id: next++, n: a.n + b.n, c: a.c.map((v, k) => (v * a.n + b.c[k] * b.n) / (a.n + b.n)) });
  }
  return joins;
}
export function kaplanMeier(times, events) {
  const at = [...new Set(times)].sort((a, b) => a - b), steps = [{ t: 0, s: 1, risk: times.length, died: 0, low: 1, high: 1 }];
  let s = 1, v = 0;
  for (const t of at) {
    const risk = times.filter((x) => x >= t).length, died = times.filter((x, i) => x === t && events[i]).length;
    if (!died) continue;
    s *= 1 - died / risk; v += risk > died ? died / (risk * (risk - died)) : 0;
    const e = 1.96 * s * Math.sqrt(v);
    steps.push({ t, s, risk, died, low: Math.max(0, s - e), high: Math.min(1, s + e) });
  }
  return { steps, median: steps.find((x) => x.s <= 0.5)?.t ?? null, end: at.at(-1) };
}
export function grubbs(values, alpha = 0.05) {
  const left = values.map((v, i) => ({ v, i })), out = [];
  while (left.length > 2) {
    const a = left.map((x) => x.v), m = mean(a), s = sd(a), n = a.length;
    if (!s) break;
    const w = left.reduce((b, x) => (Math.abs(x.v - m) > Math.abs(b.v - m) ? x : b)), G = Math.abs(w.v - m) / s, t = tInv(alpha / n, n - 2), limit = ((n - 1) / Math.sqrt(n)) * Math.sqrt((t * t) / (n - 2 + t * t));
    if (G <= limit) break;
    out.push({ ...w, G, limit });
    left.splice(left.indexOf(w), 1);
  }
  return out;
}
export function bootstrap(a, stat = mean, times = 4000, random = seeded(11)) { const r = Array.from({ length: times }, () => stat(a.map(() => a[Math.floor(random() * a.length)]))).sort((x, y) => x - y); return { value: stat(a), low: quantile(r, 0.025), high: quantile(r, 0.975), all: r }; }
// people needed in each of two groups
export const sizeMeans = (diff, spread, power = 0.8, alpha = 0.05) => { const z = normInv(1 - alpha / 2) + normInv(power), d = diff / spread; return Math.ceil((2 * z * z) / (d * d) + normInv(1 - alpha / 2) ** 2 / 4); };
export const sizeRates = (a, b, power = 0.8, alpha = 0.05) => { const za = normInv(1 - alpha / 2), zb = normInv(power), m = (a + b) / 2; return Math.ceil((za * Math.sqrt(2 * m * (1 - m)) + zb * Math.sqrt(a * (1 - a) + b * (1 - b))) ** 2 / (a - b) ** 2); };
export function blandAltman(a, b) { const d = a.map((v, i) => v - b[i]), bias = mean(d), s = sd(d); return { points: a.map((v, i) => [(v + b[i]) / 2, d[i]]), bias, low: bias - 1.96 * s, high: bias + 1.96 * s }; }
export function kappa(a, b) { const n = a.length, same = a.filter((v, i) => v === b[i]).length / n, by = [...new Set([...a, ...b])], luck = sum(by.map((k) => (a.filter((v) => v === k).length / n) * (b.filter((v) => v === k).length / n))); return { same, luck, k: luck === 1 ? 1 : (same - luck) / (1 - luck) }; }
export function cronbach(rows) { const one = (R) => { const k = R[0].length; return (k / (k - 1)) * (1 - sum(R[0].map((_, j) => variance(R.map((r) => r[j])))) / variance(R.map(sum))); }; return { alpha: one(rows), without: rows[0].length > 2 ? rows[0].map((_, j) => one(rows.map((r) => r.filter((_, i) => i !== j)))) : [] }; }
export function mannKendall(a) {
  const n = a.length, slopes = [];
  let S = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) { S += Math.sign(a[j] - a[i]); slopes.push((a[j] - a[i]) / (j - i)); }
  const counts = {}; a.forEach((v) => (counts[v] = (counts[v] || 0) + 1));
  const v = (n * (n - 1) * (2 * n + 5) - sum(Object.values(counts).map((t) => t * (t - 1) * (2 * t + 5)))) / 18, z = S > 0 ? (S - 1) / Math.sqrt(v) : S < 0 ? (S + 1) / Math.sqrt(v) : 0;
  return { S, z, p: zP(z), slope: median(slopes) };
}
export function roc(score, y) {
  const P = y.filter(Boolean).length, N = y.length - P, cuts = [...new Set(score)].sort((a, b) => b - a), pts = [{ cut: Infinity, tpr: 0, fpr: 0 }, ...cuts.map((c) => ({ cut: c, tpr: score.filter((s, i) => s >= c && y[i]).length / P, fpr: score.filter((s, i) => s >= c && !y[i]).length / N }))];
  let auc = 0;
  for (let i = 1; i < pts.length; i++) auc += ((pts[i].fpr - pts[i - 1].fpr) * (pts[i].tpr + pts[i - 1].tpr)) / 2;
  return { pts, auc, best: pts.reduce((b, p) => (p.tpr - p.fpr > b.tpr - b.fpr ? p : b)) };
}

/* customers and prices */
export function abcClasses(items, a = 0.8, b = 0.95) { const list = [...items].sort((x, y) => y.value - x.value), all = sum(list.map((x) => x.value)); let run = 0; return list.map((x) => { const before = run / all; run += x.value; return { ...x, share: x.value / all, running: run / all, group: before < a ? "A" : before < b ? "B" : "C" }; }); }
export function rfm(orders, today) {
  const by = new Map();
  for (const o of orders) { const c = by.get(o.who) || { who: o.who, last: -Infinity, count: 0, spent: 0 }; c.last = Math.max(c.last, o.day); c.count++; c.spent += o.amount; by.set(o.who, c); }
  const all = [...by.values()], score = (key) => { const r = ranks(all.map((c) => c[key])).ranks; all.forEach((c, i) => (c[key + "Score"] = Math.min(5, Math.ceil((r[i] / all.length) * 5)))); };
  ["last", "count", "spent"].forEach(score);
  for (const c of all) { const r = c.lastScore, f = (c.countScore + c.spentScore) / 2; c.ago = today - c.last; c.kind = r >= 4 && f >= 4 ? "Best customers" : r >= 4 && f < 2.5 ? "New or trying you" : r >= 3 && f >= 2.5 ? "Loyal" : r <= 2 && f >= 3.5 ? "Slipping away: call them" : r <= 2 && f < 2.5 ? "Gone quiet" : "Could go either way"; }
  return all.sort((a, b) => b.lastScore + b.countScore + b.spentScore - a.lastScore - a.countScore - a.spentScore || b.spent - a.spent);
}
export function basketRules(baskets, minTimes = 2) {
  const n = baskets.length, one = new Map(), two = new Map();
  for (const b of baskets) { const items = [...new Set(b)].sort(); items.forEach((a, i) => { one.set(a, (one.get(a) || 0) + 1); for (const c of items.slice(i + 1)) { const k = JSON.stringify([a, c]); two.set(k, (two.get(k) || 0) + 1); } }); }
  const out = [];
  for (const [k, t] of two) if (t >= minTimes) { const [a, b] = JSON.parse(k); for (const [x, y] of [[a, b], [b, a]]) out.push({ if: x, then: y, times: t, confidence: t / one.get(x), lift: (t * n) / (one.get(x) * one.get(y)) }); }
  return out.filter((r) => r.lift > 1).sort((a, b) => b.lift * Math.log(1 + b.times) - a.lift * Math.log(1 + a.times));
}
// each row: too cheap, cheap, expensive, too expensive
export function priceMeter(rows) {
  const ok = rows.filter((r) => r[0] <= r[1] && r[1] <= r[2] && r[2] <= r[3]), lo = Math.min(...ok.flat()), hi = Math.max(...ok.flat()), n = ok.length, pts = [];
  for (let i = 0; i <= 400; i++) { const p = lo + ((hi - lo) * i) / 400; pts.push({ p, tooCheap: ok.filter((r) => r[0] >= p).length / n, notCheap: ok.filter((r) => r[1] < p).length / n, notDear: ok.filter((r) => r[2] > p).length / n, tooDear: ok.filter((r) => r[3] <= p).length / n }); }
  const cross = (up, down) => { const a = pts.find((q) => q[up] >= q[down])?.p ?? hi, b = pts.findLast((q) => q[down] >= q[up])?.p ?? lo; return (a + b) / 2; }; // the middle, when the lines lie on top of each other
  return { used: n, dropped: rows.length - n, pts, low: cross("notCheap", "tooCheap"), high: cross("tooDear", "notDear"), best: cross("tooDear", "tooCheap") };
}
export function turf(rows, size) {
  const m = rows[0].length, reach = (set) => rows.filter((r) => set.some((j) => r[j])).length;
  let combos = 1;
  for (let i = 0; i < size; i++) combos = (combos * (m - i)) / (i + 1);
  if (combos * rows.length > 3e7) { const set = []; while (set.length < size) set.push([...Array(m).keys()].filter((j) => !set.includes(j)).reduce((b, j) => (reach([...set, j]) > reach([...set, b]) ? j : b))); return { exact: false, top: [{ set, reach: reach(set) / rows.length }] }; }
  let top = [];
  const walk = (from, set) => { if (set.length === size) { top.push({ set, reach: reach(set) / rows.length }); if (top.length > 400) top = top.sort((a, b) => b.reach - a.reach).slice(0, 5); return; } for (let j = from; j < m; j++) walk(j + 1, [...set, j]); };
  walk(0, []);
  return { exact: true, top: top.sort((a, b) => b.reach - a.reach).slice(0, 5) };
}

/* quality */
const D = { 2: [1.88, 0, 3.267, 1.128], 3: [1.023, 0, 2.574, 1.693], 4: [0.729, 0, 2.282, 2.059], 5: [0.577, 0, 2.114, 2.326], 6: [0.483, 0, 2.004, 2.534], 7: [0.419, 0.076, 1.924, 2.704], 8: [0.373, 0.136, 1.864, 2.847], 9: [0.337, 0.184, 1.816, 2.97], 10: [0.308, 0.223, 1.777, 3.078] };
// points outside the limits, and eight in a row on one side
export function signals(v, centre, low, high) {
  const at = (x, i) => (Array.isArray(x) ? x[i] : x), bad = new Map();
  let run = 0, side = 0;
  v.forEach((x, i) => { if (x > at(high, i) + 1e-12 || x < at(low, i) - 1e-12) bad.set(i, "outside the limits"); const s = Math.sign(x - at(centre, i)); run = s && s === side ? run + 1 : s ? 1 : 0; side = s; if (run >= 8) for (let k = i - 7; k <= i; k++) if (!bad.has(k)) bad.set(k, "eight or more in a row on one side"); });
  return [...bad].sort((a, b) => a[0] - b[0]).map(([i, why]) => ({ i, why }));
}
const ranges = (v) => v.slice(1).map((x, i) => Math.abs(x - v[i]));
export function individuals(v) { const m = mean(v), s = mean(ranges(v)) / 1.128, low = m - 3 * s, high = m + 3 * s; return { v, centre: m, low, high, sigma: s, signals: signals(v, m, low, high) }; }
export function xbar(rows) { const n = rows[0].length, k = D[n], X = rows.map(mean), R = rows.map((r) => Math.max(...r) - Math.min(...r)), m = mean(X), r = mean(R), low = m - k[0] * r, high = m + k[0] * r; return { mean: { v: X, centre: m, low, high, signals: signals(X, m, low, high) }, range: { v: R, centre: r, low: k[1] * r, high: k[2] * r, signals: signals(R, r, k[1] * r, k[2] * r) }, sigma: r / k[3] }; }
export function pChart(bad, size) { const p = sum(bad) / sum(size), e = size.map((n) => 3 * Math.sqrt((p * (1 - p)) / n)), v = bad.map((b, i) => b / size[i]), low = e.map((x) => Math.max(0, p - x)), high = e.map((x) => Math.min(1, p + x)); return { v, centre: p, low, high, signals: signals(v, p, low, high) }; }
export function cChart(v) { const c = mean(v), low = Math.max(0, c - 3 * Math.sqrt(c)), high = c + 3 * Math.sqrt(c); return { v, centre: c, low, high, signals: signals(v, c, low, high) }; }
export function capability(v, lsl, usl) {
  const m = mean(v), within = mean(ranges(v)) / 1.128, all = sd(v), side = (s) => Math.min(usl == null ? Infinity : (usl - m) / (3 * s), lsl == null ? Infinity : (m - lsl) / (3 * s)), both = lsl != null && usl != null;
  const out = (usl == null ? 0 : 1 - normCdf((usl - m) / all)) + (lsl == null ? 0 : normCdf((lsl - m) / all));
  return { mean: m, within, all, cp: both ? (usl - lsl) / (6 * within) : null, cpk: side(within), pp: both ? (usl - lsl) / (6 * all) : null, ppk: side(all), ppm: out * 1e6, seen: v.filter((x) => (usl != null && x > usl) || (lsl != null && x < lsl)).length };
}
// crossed study, worked out by analysis of variance; every person measures every part the same number of times
export function gageRR(data) {
  const parts = [...new Set(data.map((d) => d.part))], people = [...new Set(data.map((d) => d.who))], cell = (p, w) => data.filter((d) => d.part === p && d.who === w).map((d) => d.v), r = cell(parts[0], people[0]).length, a = parts.length, b = people.length;
  if (a < 2 || b < 2 || r < 2 || parts.some((p) => people.some((w) => cell(p, w).length !== r))) return null;
  const G = mean(data.map((d) => d.v)), by = (key, k) => mean(data.filter((d) => d[key] === k).map((d) => d.v));
  const ssP = b * r * sum(parts.map((p) => (by("part", p) - G) ** 2)), ssO = a * r * sum(people.map((w) => (by("who", w) - G) ** 2)), ssE = sum(parts.flatMap((p) => people.map((w) => { const c = cell(p, w), m = mean(c); return sum(c.map((v) => (v - m) ** 2)); }))), ssT = sum(data.map((d) => (d.v - G) ** 2)), ssI = Math.max(0, ssT - ssP - ssO - ssE);
  const msP = ssP / (a - 1), msO = ssO / (b - 1), msI = ssI / ((a - 1) * (b - 1)), msE = ssE / (a * b * (r - 1)), pI = msE ? fP(msI / msE, (a - 1) * (b - 1), a * b * (r - 1)) : 1;
  const pooled = pI > 0.25, e = pooled ? (ssI + ssE) / ((a - 1) * (b - 1) + a * b * (r - 1)) : msE, other = pooled ? e : msI;
  const repeat = e, inter = pooled ? 0 : Math.max(0, (msI - msE) / r), who = Math.max(0, (msO - other) / (a * r)), part = Math.max(0, (msP - other) / (b * r)), gage = repeat + inter + who, total = gage + part;
  return { repeat, reproduce: who + inter, gage, part, total, percent: Math.sqrt(gage / total), categories: Math.max(1, Math.floor(1.41 * Math.sqrt(part / gage))) };
}

/* fitting a curve to past numbers */
export function fitCurves(a) {
  const n = a.length, m = mean(a), s = Math.sqrt(sum(a.map((v) => (v - m) ** 2)) / n), lo = Math.min(...a), hi = Math.max(...a), out = [];
  const add = (name, k, ll, q) => Number.isFinite(ll) && out.push({ name, aic: 2 * k - 2 * ll, q });
  add("Normal (bell curve)", 2, -n * Math.log(s * Math.sqrt(2 * Math.PI)) - n / 2, (p) => m + s * normInv(p));
  add("Uniform (anything in the range)", 2, -n * Math.log(hi - lo), (p) => lo + p * (hi - lo));
  if (lo > 0) {
    const L = a.map(Math.log), lm = mean(L), ls = Math.sqrt(sum(L.map((v) => (v - lm) ** 2)) / n);
    add("Lognormal (a long tail of big ones)", 2, -n * Math.log(ls * Math.sqrt(2 * Math.PI)) - n / 2 - sum(L), (p) => Math.exp(lm + ls * normInv(p)));
    add("Exponential (many small, few large)", 1, -n * Math.log(m) - n, (p) => -m * Math.log(1 - p));
    let k = 1.2 / (ls || 1);
    for (let i = 0; i < 200; i++) { const w = a.map((v) => (v / hi) ** k), f = sum(w.map((x, j) => x * L[j])) / sum(w) - 1 / k - lm, w2 = sum(w.map((x, j) => x * L[j] ** 2)) / sum(w) - (sum(w.map((x, j) => x * L[j])) / sum(w)) ** 2 + 1 / k / k, d = f / w2; k = Math.max(k / 3, k - d); if (Math.abs(d) < 1e-10) break; }
    const c = hi * (sum(a.map((v) => (v / hi) ** k)) / n) ** (1 / k);
    add("Weibull (lifetimes and wear)", 2, n * Math.log(k) - n * k * Math.log(c) + (k - 1) * sum(L) - sum(a.map((v) => (v / c) ** k)), (p) => c * (-Math.log(1 - p)) ** (1 / k));
  }
  return out.sort((x, y) => x.aic - y.aic);
}

/* projects: days are whole working days counted from 0 */
export function criticalPath(tasks) {
  const by = new Map(tasks.map((t) => [t.name.toLowerCase(), t])), state = new Map();
  const start = (t) => {
    if (state.get(t) === 1) throw new Error(`“${t.name}” waits for itself. Check what it comes after.`);
    if (state.get(t) === 2) return t;
    state.set(t, 1);
    t.before = t.after.map((n) => { const p = by.get(n.toLowerCase()); if (!p) throw new Error(`“${t.name}” comes after “${n}”, which is not in the list.`); return start(p); });
    t.start = Math.max(0, ...t.before.map((p) => p.end)); t.end = t.start + t.days;
    state.set(t, 2);
    return t;
  };
  tasks.forEach(start);
  const end = Math.max(...tasks.map((t) => t.end));
  const order = [...tasks].sort((a, b) => b.end - a.end || b.start - a.start);
  for (const t of order) { const next = tasks.filter((n) => n.before.includes(t)); t.late = Math.min(end, ...next.map((n) => n.late - n.days)); }
  for (const t of order) { const next = tasks.filter((n) => n.before.includes(t)); t.late = Math.min(end, ...next.map((n) => n.late - n.days)); t.slack = t.late - t.end; t.critical = t.slack === 0; }
  return { end, tasks };
}
export const workday = (serial, add) => { let d = serial; const day = (x) => ((Math.round(x) + 6) % 7); while (day(d) === 0 || day(d) === 6) d++; while (add > 0) { d++; if (day(d) !== 0 && day(d) !== 6) add--; } return d; }; // serial 1 was a Sunday

/* matching */
export const plain = (s) => String(s ?? "").toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
const pairs = (s) => { const out = new Map(); for (const w of s.split(" ")) for (const g of w.length < 2 ? [w] : Array.from({ length: w.length - 1 }, (_, i) => w.slice(i, i + 2))) out.set(g, (out.get(g) || 0) + 1); return out; };
// 0 to 1: letter pairs in common, or edits needed, whichever is kinder
export function alike(a, b) {
  a = plain(a); b = plain(b);
  if (!a || !b) return 0;
  if (a === b) return 1;
  const x = pairs(a), y = pairs(b);
  let same = 0;
  for (const [g, n] of x) same += Math.min(n, y.get(g) || 0);
  const dice = (2 * same) / (sum([...x.values()]) + sum([...y.values()]));
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const next = [i]; for (let j = 1; j <= b.length; j++) next.push(Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]))); row = next; }
  return Math.min(0.999, Math.max(dice, 1 - row[b.length] / Math.max(a.length, b.length)));
}
export function nearGroups(list, level = 0.8) {
  const names = [...new Set(list.map((v) => String(v)))], own = names.map((_, i) => i), root = (i) => (own[i] === i ? i : (own[i] = root(own[i])));
  for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) if (root(i) !== root(j) && Math.abs(names[i].length - names[j].length) <= Math.max(3, names[i].length * 0.6) && alike(names[i], names[j]) >= level) own[root(j)] = root(i);
  const out = new Map();
  names.forEach((n, i) => (out.get(root(i)) || out.set(root(i), []).get(root(i))).push(n));
  const count = (n) => list.filter((v) => String(v) === n).length;
  return [...out.values()].filter((g) => g.length > 1).map((g) => g.sort((a, b) => count(b) - count(a)));
}
// which amounts make the total exactly; works in cents, gives up after a while
export function makeUp(values, target, { limit = 5, ms = 1200 } = {}) {
  const c = values.map((v, i) => ({ v: Math.round(v * 100), i })).filter((x) => x.v).sort((a, b) => Math.abs(b.v) - Math.abs(a.v)), T = Math.round(target * 100), found = [], stop = Date.now() + ms;
  const up = Array(c.length + 1).fill(0), down = Array(c.length + 1).fill(0);
  for (let i = c.length - 1; i >= 0; i--) { up[i] = up[i + 1] + Math.max(0, c[i].v); down[i] = down[i + 1] + Math.min(0, c[i].v); }
  let steps = 0, out = false;
  const walk = (i, left, set) => {
    if (out || found.length >= limit) return;
    if (left === 0 && set.length) { found.push([...set].sort((a, b) => a - b)); return; }
    if (i >= c.length || left > up[i] || left < down[i]) return;
    if (++steps % 5000 === 0 && Date.now() > stop) { out = true; return; }
    walk(i + 1, left - c[i].v, [...set, c[i].i]);
    walk(i + 1, left, set);
  };
  walk(0, T, []);
  return { found, gaveUp: out };
}

/* dates in cells: numbers, 2026-03-05, 5/3/2026, 5 March 2026 */
const MONTHS = "jan feb mar apr may jun jul aug sep oct nov dec".split(" ");
export const toSerial = (y, m, d) => { if (m < 1 || m > 12 || d < 1 || d > 31) return null; const t = Date.UTC(y, m - 1, d); return new Date(t).getUTCDate() === d ? Math.round((t - Date.UTC(1899, 11, 30)) / 864e5) : null; };
export function readDate(v, dayFirst = true) {
  if (typeof v === "number") return v > 1000 && v < 200000 ? Math.floor(v) : null;
  const s = String(v ?? "").trim(), year = (y) => (y.length === 2 ? (+y < 50 ? 2000 : 1900) + +y : +y);
  let m = /^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})(?:[T ].*)?$/.exec(s);
  if (m) return toSerial(+m[1], +m[2], +m[3]);
  if ((m = /^(\d{1,2})[-\/. ](\d{1,2})[-\/. ](\d{4}|\d{2})$/.exec(s))) { const [a, b] = [+m[1], +m[2]], first = a > 12 ? true : b > 12 ? false : dayFirst; return toSerial(year(m[3]), first ? b : a, first ? a : b); }
  if ((m = /^(?:[a-z]+,?\s+)?(\d{1,2})(?:st|nd|rd|th)?[-\s]+(?:of\s+)?([a-z]{3,9})\.?,?[-\s]+(\d{4}|\d{2})$/i.exec(s))) { const k = MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()); return k < 0 ? null : toSerial(year(m[3]), k + 1, +m[1]); }
  if ((m = /^(?:[a-z]+,\s+)?([a-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4}|\d{2})$/i.exec(s))) { const k = MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()); return k < 0 ? null : toSerial(year(m[3]), k + 1, +m[2]); }
  return null;
}
export const showDate = (n) => new Date(Date.UTC(1899, 11, 30) + Math.round(n) * 864e5).toISOString().slice(0, 10);

const SUFFIX = /^(jr|sr|ii|iii|iv|phd|md|esq|obe|mbe)\.?$/i, TITLES = /^(mr|mrs|ms|miss|mx|dr|prof|sir|dame|rev|lord|lady)\.?$/i, JOIN = /^(van|von|de|da|di|del|della|der|den|la|le|bin|ibn|al|ter|dos|du|st\.?)$/i;
export function splitName(full) {
  let s = String(full ?? "").trim().replace(/\s+/g, " "), suffix = "";
  const comma = s.split(/\s*,\s*/);
  if (comma.length > 1) { if (SUFFIX.test(comma.at(-1))) suffix = comma.pop(); s = comma.length > 1 ? comma.slice(1).join(" ") + " " + "\u0001" + comma[0].replace(/ /g, "\u0002") : comma[0]; }
  let w = s.split(" ").filter(Boolean), title = "";
  if (w.length > 1 && TITLES.test(w[0])) title = w.shift();
  if (w.length > 1 && SUFFIX.test(w.at(-1))) suffix ||= w.pop();
  let last = w.length > 1 || title ? w.pop() || "" : "";
  if (last && last[0] !== "\u0001") while (w.length > 1 && JOIN.test(w.at(-1))) last = w.pop() + " " + last;
  return { title, first: w.shift() || "", middle: w.join(" "), last: last.replace(/\u0001/g, "").replace(/\u0002/g, " "), suffix };
}
