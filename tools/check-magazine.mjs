// Design checks for the magazine layout library.
//   python3 -m http.server 8765      (from the repository root)
//   node tools/check-magazine.mjs    [--sheets=DIR]
// Fails on: a wrong count, two designs that look alike, words that do not fit, words on top of words, words off the page.
import { createRequire } from 'node:module';
import fs from 'node:fs';
import { Worker } from 'node:worker_threads';
const { chromium } = createRequire(import.meta.url)('playwright');
const URL_ = process.env.STUDIO_URL || 'http://127.0.0.1:8765/studio/';
const sheets = (process.argv.find(a => a.startsWith('--sheets=')) || '').slice(9);
const ALIKE = 0.80;

const browser = await chromium.launch();
const errors = [];
const open = async () => {
  const p = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  p.on('pageerror', e => errors.push(e.stack.slice(0, 600)));
  // The example name and words are picked at random; the same ones every time keep the scores the same
  await p.addInitScript(() => { let s = 7; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
  await p.goto(URL_);
  await p.waitForFunction(() => window.StudioMagazineLab, null, { timeout: 20000 });
  await p.waitForTimeout(1500);
  await p.evaluate(() => { document.querySelectorAll('dialog[open]').forEach(d => d.close()); document.querySelector('[data-tool="magazine"]').click(); });
  await p.waitForTimeout(2000);
  return p;
};
const page = await open();

// Four pages share the layouts between them
const PAGES = 4, others = [page];
while (others.length < PAGES) others.push(await open());
const parts = await Promise.all(others.map(async (p, n) => {
  await p.addScriptTag({ path: new globalThis.URL('./magazine-look.js', import.meta.url).pathname });
  return p.evaluate(check, { n, of: PAGES });
}));
const result = { count: parts[0].count, covers: parts[0].covers, problems: [...new Set(parts.flatMap(p => p.problems).concat(parts[0].names))], pages: parts.flatMap(p => p.pages).sort((a, b) => a.at - b.at) };

async function check({ n: part, of }) {
  const Lab = window.StudioMagazineLab, { D, shot, loadFonts } = Lab;
  await loadFonts(Object.keys(D.FONTS));
  const lib = Object.values(D.LIBRARY), famOf = Object.fromEntries(D.FAMILIES.map(f => [f.id, f]));
  const style = (d) => { const l = d.look || famOf[d.family].look; return { colors: l.pal, head: l.head, body: l.body }; };
  const c = document.createElement('canvas');
  c.width = 100; c.height = 141;
  const H = 141.42, problems = [], topics = Object.keys(D.TOPICS), mine = lib.filter((_, i) => i % of === part);

  // 1. every design with every topic's words: nothing but story text may be cut off
  for (const d of mine) for (const topic of topics) {
    const r = shot(c, d.key, { ...style(d), topic }, true);
    r.empty.forEach(k => problems.push(`${d.key} "${d.name}" [${topic}]: ${k} box has no words`));
    r.lost.filter(i => !['body', 'steps', 'toc'].includes(i.key)).forEach(i => problems.push(`${d.key} "${d.name}" [${topic}]: ${i.key} does not fit`));
    r.sizes.filter(([k, z]) => (k === 'headline' && z < 3.4) || z < 1.25).forEach(([k, z]) => problems.push(`${d.key} "${d.name}" [${topic}]: ${k} too small (${z.toFixed(1)})`));
  }

  // 2. the words' boxes: on the page, not on each other. Words that run round a ring are all edge, so their box is left out
  const boxes = (items) => items.filter(i => (i.type === 'text' || i.type === 'toc') && !i.ring && i.key !== 'mark').map(i => {
    let x = i.x, y = i.y, w = i.w, h = i.h || i.tall;
    if (i.rot) { const cx = x + w / 2, cy = y + h / 2, a = i.rot * Math.PI / 180, c = Math.abs(Math.cos(a)), s = Math.abs(Math.sin(a)); [w, h] = [w * c + h * s, w * s + h * c]; x = cx - w / 2; y = cy - h / 2; }
    return { key: i.key, x, y, w, h, rot: i.rot || 0 };
  });
  for (const d of mine) {
    const b = boxes(shot(c, d.key, style(d), true).items);
    b.forEach(q => { if (q.x < -6.5 || q.y < -2 || q.x + q.w > 106.5 || q.y + q.h > H + 1.5) problems.push(`${d.key} "${d.name}": ${q.key} runs off the page (${q.x.toFixed(0)},${q.y.toFixed(0)} ${q.w.toFixed(0)}x${q.h.toFixed(0)})`); });
    for (let a = 0; a < b.length; a++) for (let e = a + 1; e < b.length; e++) {
      const p = b[a], q = b[e];
      if (p.key === 'folio' || q.key === 'folio') { if (p.key === 'masthead' || q.key === 'masthead') continue; }
      const ox = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x), oy = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y);
      if (ox > 1 && oy > 1 && !(p.rot % 90) && !(q.rot % 90)) problems.push(`${d.key} "${d.name}": ${p.key} sits on ${q.key} (${ox.toFixed(0)}x${oy.toFixed(0)})`);
    }
  }

  // 3. what every page looks like, for the likeness check
  const look = window.magLook(Lab), pages = [];
  [...Object.keys(D.COVERS), ...Object.keys(D.INSIDE)].forEach((k, at) => {
    if (at % of !== part || k === 'blank') return;
    const d = D.LIBRARY[k];
    pages.push({ at, k, cover: !!D.COVERS[k], name: (D.COVERS[k] || D.INSIDE[k])[0], mine: !!d, L: look(k, d ? { ...style(d), topic: 'Fashion' } : { topic: 'Fashion' }) });
  });
  const called = {};
  lib.forEach(d => { (called[d.name.toLowerCase()] ||= []).push(d.key); });
  const names = Object.values(called).filter(v => v.length > 1).map(v => 'same name: ' + v.join(', '));
  return { count: lib.length, covers: lib.filter(d => d.cover).length, problems, names, pages };
}

// Do any two look alike? Covers against covers, inside pages against inside pages.
// Above 0.80 a pair has to have been looked at: it goes in magazine-seen.json once someone agrees it is two ideas.
const seen = new Set(JSON.parse(fs.readFileSync(new globalThis.URL('./magazine-seen.json', import.meta.url))).pairs);
const close = [];
await Promise.all([true, false].flatMap(cover => {
  const set = result.pages.filter(p => p.cover === cover), step = cover ? 3 : 1;
  return Array.from({ length: step }, (_, from) => new Promise((ok, no) => {
    const w = new Worker(new globalThis.URL('./magazine-alike.mjs', import.meta.url), { workerData: { pages: set.map(p => p.L), from, step } });
    w.on('message', l => { l.forEach(([v, i, j]) => { if (set[i].mine || set[j].mine) close.push([v, set[i], set[j]]); }); ok(); });
    w.on('error', no);
  }));
}));
close.sort((a, b) => b[0] - a[0]);
result.top = close.slice(0, 5).map(p => p[0]);
result.pairs = close.filter(([v, a, b]) => v > ALIKE && !seen.has([a.k, b.k].sort().join(' '))).map(([v, a, b]) => `ALIKE ${v.toFixed(2)}  ${a.k} "${a.name}"  ~  ${b.k} "${b.name}"`);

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
        const l = d.look || f.look;
        shot(c, d.key, { colors: l.pal, head: l.head, body: l.body, topic: ['Fashion', 'Travel', 'Nature', 'Home', 'Food'][n % 5] }, true);
        const x = 8 + (n % 10) * (W + 8), y = 8 + Math.floor(n / 10) * (Hh + 22);
        o.drawImage(c, x, y); o.fillStyle = '#fff'; o.fillText(d.name, x, y + Hh + 15);
      });
      return out.toDataURL('image/png');
    }, id);
    fs.writeFileSync(`${sheets}/${id}.png`, Buffer.from(url.split(',')[1], 'base64'));
  }
}
await browser.close();

console.log(`designs: ${result.count} (${result.covers} covers, ${result.count - result.covers} inside), compared with ${result.pages.length} layouts in all`);
console.log('closest pair scores:', result.top.map(v => v.toFixed(2)).join(' '));
result.pairs.forEach(p => console.log(p));
result.problems.forEach(p => console.log(p));
console.log(`effects: ${fx.count} (${fx.names} different names), closest two differ by ${fx.least.toFixed(1)} of 255 on average, slowest ${Math.round(fx.slowest)} ms at 300x400`);
fx.pairs.concat(fx.failed).forEach(p => console.log(p));
errors.forEach(e => console.log('page error: ' + e));
const bad = result.pairs.length + result.problems.length + errors.length + (result.count === 1189 && result.covers === 758 ? 0 : 1) + fx.pairs.length + fx.failed.length + (fx.count === 200 && fx.names === 200 ? 0 : 1);
console.log(bad ? `FAILED: ${result.pairs.length} alike pairs, ${result.problems.length} layout problems` : 'PASSED');
process.exit(bad ? 1 : 0);
