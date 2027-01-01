// Design checks for the magazine layout library.
//   python3 -m http.server 8765      (from the repository root)
//   node tools/check-magazine.mjs    [--sheets=DIR]
// Fails on: a wrong count, two designs that look alike, words that do not fit, words on top of words, words off the page.
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const URL_ = process.env.STUDIO_URL || 'http://127.0.0.1:8765/studio/';
const sheets = (process.argv.find(a => a.startsWith('--sheets=')) || '').slice(9);
const ALIKE = 0.70;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
const errors = [];
page.on('pageerror', e => errors.push(e.stack.slice(0, 600)));
await page.goto(URL_);
await page.waitForTimeout(1500);
await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
await page.waitForFunction(() => window.StudioMagazineLab, null, { timeout: 20000 });
await page.click('[data-tool="magazine"]');
await page.waitForTimeout(3000);

const result = await page.evaluate(async ({ ALIKE }) => {
  const { D, shot, loadFonts } = window.StudioMagazineLab;
  await loadFonts(Object.keys(D.FONTS));
  const lib = Object.values(D.LIBRARY), famOf = Object.fromEntries(D.FAMILIES.map(f => [f.id, f]));
  const style = (d) => { const f = famOf[d.family]; return { colors: f.look.pal, head: f.look.head, body: f.look.body }; };
  const c = document.createElement('canvas');
  c.width = 100; c.height = 141;
  const H = 141.42, problems = [], topics = Object.keys(D.TOPICS);

  // 1. every design with every topic's words: nothing but story text may be cut off
  for (let n = 0; n < lib.length; n++) {
    const d = lib[n];
    for (let t = 0; t < topics.length; t++) {
      const r = shot(c, d.key, { ...style(d), topic: topics[t] }, true);
      r.empty.forEach(k => problems.push(`${d.key} "${d.name}" [${topics[t]}]: ${k} box has no words`));
      r.lost.filter(i => !['body', 'steps', 'toc'].includes(i.key)).forEach(i => problems.push(`${d.key} "${d.name}" [${topics[t]}]: ${i.key} does not fit`));
      r.sizes.filter(([k, z]) => (k === 'headline' && z < 3.4) || z < 1.25).forEach(([k, z]) => problems.push(`${d.key} "${d.name}" [${topics[t]}]: ${k} too small (${z.toFixed(1)})`));
    }
  }

  // 2. the words' boxes: on the page, not on each other
  const boxes = (items) => items.filter(i => i.type === 'text' || i.type === 'toc').map(i => {
    let x = i.x, y = i.y, w = i.w, h = i.h || i.tall;
    if (Math.abs(i.rot) === 90) { const cx = x + w / 2, cy = y + h / 2; [w, h] = [h, w]; x = cx - w / 2; y = cy - h / 2; }
    return { key: i.key, x, y, w, h, rot: i.rot || 0 };
  });
  for (const d of lib) {
    const b = boxes(shot(c, d.key, style(d), true).items);
    b.forEach(q => { if (q.x < -6.5 || q.y < -2 || q.x + q.w > 106.5 || q.y + q.h > H + 1.5) problems.push(`${d.key} "${d.name}": ${q.key} runs off the page (${q.x.toFixed(0)},${q.y.toFixed(0)} ${q.w.toFixed(0)}x${q.h.toFixed(0)})`); });
    for (let a = 0; a < b.length; a++) for (let e = a + 1; e < b.length; e++) {
      const p = b[a], q = b[e];
      if (p.key === 'folio' || q.key === 'folio') { if (p.key === 'masthead' || q.key === 'masthead') continue; }
      const ox = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x), oy = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y);
      if (ox > 1 && oy > 1 && !(p.rot % 90) && !(q.rot % 90)) problems.push(`${d.key} "${d.name}": ${p.key} sits on ${q.key} (${ox.toFixed(0)}x${oy.toFixed(0)})`);
    }
  }

  // 3. do any two look alike? Each page becomes layers on a 25 x 35 grid: picture, big type, small type, shapes, ground
  const GW = 25, GH = 35, N = GW * GH;
  const sign = (items) => {
    const L = [0, 1, 2, 3].map(() => new Uint8Array(N));
    let ground = 'paper';
    for (const i of items) {
      let { x, y, w } = i, h = i.h || i.tall || 0;
      if (w >= 99 && h >= H * 0.97 && x <= 0.5 && (i.type === 'shape' || i.type === 'photo')) { if (i.type === 'photo') ground = 'picture'; else if (i.kind === 'rect') ground = i.color; if (i.type === 'photo' || i.kind === 'rect') continue; }
      if (i.key === 'folio' || (i.key === 'masthead' && i.size < 2)) continue;
      if (Math.abs(i.rot) === 90) { const cx = x + w / 2, cy = y + h / 2; [w, h] = [h, w]; x = cx - w / 2; y = cy - h / 2; }
      const l = i.type === 'photo' ? 0 : i.type === 'shape' ? 3 : ['headline', 'masthead', 'mark', 'quote'].includes(i.key) ? 1 : 2;
      const round = i.shape === 'circle' || i.kind === 'circle' || i.kind === 'ring';
      const a = -(i.type === 'text' ? 0 : (Math.abs(i.rot || 0) === 90 ? 0 : i.rot || 0)) * Math.PI / 180, cx = x + w / 2, cy = y + h / 2;
      for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
        let px = (gx + 0.5) * 100 / GW - cx, py = (gy + 0.5) * H / GH - cy;
        if (a) [px, py] = [px * Math.cos(a) - py * Math.sin(a), px * Math.sin(a) + py * Math.cos(a)];
        if (Math.abs(px) > w / 2 || Math.abs(py) > h / 2) continue;
        if (round && (px / (w / 2)) ** 2 + (py / (h / 2)) ** 2 > 1) continue;
        if (i.kind === 'ring' && (px / (w / 2)) ** 2 + (py / (h / 2)) ** 2 < 0.6) continue;
        L[l][gy * GW + gx] = 1;
      }
    }
    // A picture hidden under later words still reads as a picture; a shape under a picture does not
    for (let k = 0; k < N; k++) if (L[0][k]) L[3][k] = 0;
    return { L, ground };
  };
  const alike = (a, b) => {
    let both = 0, either = 0;
    const weight = [1, 1.6, 1.2, 0.8];
    for (let l = 0; l < 4; l++) for (let k = 0; k < N; k++) { const p = a.L[l][k], q = b.L[l][k]; both += (p & q) * weight[l]; either += (p | q) * weight[l]; }
    const tone = a.ground === b.ground ? 1 : a.ground === 'picture' || b.ground === 'picture' ? 0.75 : 0.9;
    return either ? both / either * tone : 0;
  };
  const all = [];
  for (const k of [...Object.keys(D.COVERS), ...Object.keys(D.INSIDE)]) {
    const d = D.LIBRARY[k];
    if (k === 'blank') continue;
    all.push({ k, name: (D.COVERS[k] || D.INSIDE[k])[0], s: sign(shot(c, k, d ? style(d) : { topic: 'Fashion' }, true).items), mine: !!d });
  }
  const pairs = [];
  let closest = [];
  for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
    if (!all[i].mine && !all[j].mine) continue;
    const v = alike(all[i].s, all[j].s);
    if (v > ALIKE) pairs.push(`ALIKE ${v.toFixed(2)}  ${all[i].k} "${all[i].name}"  ~  ${all[j].k} "${all[j].name}"`);
    closest.push(v);
  }
  closest.sort((a, b) => b - a);
  const names = {};
  lib.forEach(d => { (names[d.name.toLowerCase()] ||= []).push(d.key); });
  Object.values(names).filter(v => v.length > 1).forEach(v => problems.push('same name: ' + v.join(', ')));
  return { count: lib.length, covers: lib.filter(d => d.cover).length, compared: all.length, pairs, problems: [...new Set(problems)], top: closest.slice(0, 5) };
}, { ALIKE });

// The effects: each must run, change the picture, and differ from every other one on the same test picture
const fx = await page.evaluate(() => {
  const FX = window.StudioMagazineEffects, W = 300, H = 400, base = document.createElement('canvas');
  base.width = W; base.height = H;
  const c = base.getContext('2d', { willReadFrequently: true });
  const g = c.createLinearGradient(0, 0, W, H);
  ['#0b1c3a', '#2d6fb0', '#f2c36b', '#f6efe2', '#b23a2e', '#241008'].forEach((q, i) => g.addColorStop(i / 5, q));
  c.fillStyle = g; c.fillRect(0, 0, W, H);
  [['#d98a63', 110, 150, 55], ['#3f7a4a', 225, 300, 60], ['#ffffff', 235, 75, 26], ['#101010', 70, 320, 45], ['#8d3fb0', 160, 250, 24]].forEach(([q, x, y, r]) => { c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); });
  c.fillStyle = '#111'; c.font = 'bold 54px serif'; c.fillText('Type 123', 30, 60);
  for (let i = 0; i < 14; i++) { c.fillStyle = i % 2 ? '#fff' : '#222'; c.fillRect(20 + i * 9, 355, 9, 30); }
  const plain = c.getImageData(0, 0, W, H).data, out = [], failed = [];
  const t = document.createElement('canvas'); t.width = W; t.height = H;
  const x = t.getContext('2d', { willReadFrequently: true });
  const far = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return s / (W * H * 3); };
  let slowest = 0;
  for (const e of FX.ALL) {
    x.drawImage(base, 0, 0);
    const t0 = performance.now();
    try { FX.apply(t, e.id, 1, W); } catch (err) { failed.push(e.name + ': ' + err.message); continue; }
    slowest = Math.max(slowest, performance.now() - t0);
    const d = x.getImageData(0, 0, W, H).data;
    if (far(d, plain) < 3) failed.push(e.name + ': hardly changes the picture');
    out.push({ name: e.name, d });
  }
  const pairs = [];
  let least = 999;
  for (let i = 0; i < out.length; i++) for (let j = i + 1; j < out.length; j++) { const v = far(out[i].d, out[j].d); least = Math.min(least, v); if (v < 7) pairs.push(`EFFECTS ALIKE ${v.toFixed(1)}  ${out[i].name}  ~  ${out[j].name}`); }
  return { count: FX.ALL.length, names: new Set(FX.ALL.map(e => e.name)).size, pairs, failed, least, slowest };
});

if (sheets) {
  fs.mkdirSync(sheets, { recursive: true });
  const ids = await page.evaluate(() => window.StudioMagazineLab.D.FAMILIES.map(f => f.id));
  for (const id of ids) {
    const url = await page.evaluate((id) => {
      const { D, shot } = window.StudioMagazineLab, f = D.FAMILIES.find(q => q.id === id);
      const W = 200, Hh = 283, out = document.createElement('canvas'), c = document.createElement('canvas');
      out.width = 10 * (W + 8) + 8; out.height = 2 * (Hh + 22) + 8; c.width = W; c.height = Hh;
      const o = out.getContext('2d'); o.fillStyle = '#444'; o.fillRect(0, 0, out.width, out.height); o.font = '12px sans-serif';
      Object.values(D.LIBRARY).filter(d => d.family === id).forEach((d, n) => {
        shot(c, d.key, { colors: f.look.pal, head: f.look.head, body: f.look.body, topic: ['Fashion', 'Travel', 'Nature', 'Home', 'Food'][n % 5] }, true);
        const x = 8 + (n % 10) * (W + 8), y = 8 + Math.floor(n / 10) * (Hh + 22);
        o.drawImage(c, x, y); o.fillStyle = '#fff'; o.fillText(d.name, x, y + Hh + 15);
      });
      return out.toDataURL('image/png');
    }, id);
    fs.writeFileSync(`${sheets}/${id}.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
}
await browser.close();

console.log(`designs: ${result.count} (${result.covers} covers, ${result.count - result.covers} inside), compared with ${result.compared} layouts in all`);
console.log('closest pair scores:', result.top.map(v => v.toFixed(2)).join(' '));
result.pairs.forEach(p => console.log(p));
result.problems.forEach(p => console.log(p));
console.log(`effects: ${fx.count} (${fx.names} different names), closest two differ by ${fx.least.toFixed(1)} of 255 on average, slowest ${Math.round(fx.slowest)} ms at 300x400`);
fx.pairs.concat(fx.failed).forEach(p => console.log(p));
errors.forEach(e => console.log('page error: ' + e));
const bad = result.pairs.length + result.problems.length + errors.length + (result.count === 500 && result.covers === 250 ? 0 : 1) + fx.pairs.length + fx.failed.length + (fx.count === 200 && fx.names === 200 ? 0 : 1);
console.log(bad ? `FAILED: ${result.pairs.length} alike pairs, ${result.problems.length} layout problems` : 'PASSED');
process.exit(bad ? 1 : 0);
