// Chooses which drawings of studio/magoverlays.js are kept: twenty a family, none alike, then writes KEEP.
//   python3 -m http.server 8765   then   node tools/pick-overlays.mjs [--sheet=file.png]
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = (f) => new globalThis.URL(f, import.meta.url).pathname;
const browser = await chromium.launch(), page = await browser.newPage(), errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.setContent('<!doctype html><body>');
await page.addScriptTag({ path: here('../studio/magart.js') });
await page.addScriptTag({ path: here('../studio/magoverlays.js') });
const res = await page.evaluate(() => {
  const ART = window.StudioMagazineArt, O = window.StudioMagazineOverlays, S = 48;
  const c = document.createElement('canvas'); c.width = c.height = S;
  const x = c.getContext('2d', { willReadFrequently: true });
  const mask = (name) => { x.clearRect(0, 0, S, S); ART.drawClip(x, name, 0, 0, S, S, '#000000'); const d = x.getImageData(0, 0, S, S).data, m = new Uint8Array(S * S); for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3]; return m; };
  // How much of their ink two drawings share, strength of each pixel counted
  const alike = (a, b) => { let lo = 0, hi = 0; for (let i = 0; i < a.length; i++) { lo += Math.min(a[i], b[i]); hi += Math.max(a[i], b[i]); } return hi ? lo / hi : 1; };
  const kept = Object.keys(ART.CLIP).map(mask), keep = [], short = [];
  let closest = 0;
  O.FAMILIES.forEach(([group, , make], f) => {
    const list = [];
    for (let i = 0; i < 400 && list.length < 20; i++) {
      const d = make(i);
      ART.CLIP.__try = { fill: d.fill || '', line: d.line || '', width: d.width || 4, grad: d.grad };
      const m = mask('__try');
      let ink = 0; for (const v of m) ink += v;
      if (ink < S * S * 255 * 0.025 || ink > S * S * 255 * 0.93) continue;
      let worst = 0;
      for (const k of kept) { worst = Math.max(worst, alike(m, k)); if (worst > 0.8) break; }
      if (worst > 0.8) continue;
      closest = Math.max(closest, worst); kept.push(m); list.push(i);
    }
    if (list.length < 20) short.push(group + ': ' + list.length);
    keep.push(list);
  });
  delete ART.CLIP.__try;
  // A sheet of everything kept, a family to a row
  const sheet = document.createElement('canvas'); sheet.width = 20 * 70; sheet.height = 20 * 70;
  const y = sheet.getContext('2d'); y.fillStyle = '#222'; y.fillRect(0, 0, sheet.width, sheet.height);
  keep.forEach((list, f) => list.forEach((i, n) => { const d = O.FAMILIES[f][2](i); ART.CLIP.__try = { fill: d.fill || '', line: d.line || '', width: d.width || 4, grad: d.grad }; ART.drawClip(y, '__try', n * 70 + 7, f * 70 + 7, 56, 56, '#f4f1ea'); }));
  return { keep, short, closest, total: keep.flat().length, png: sheet.toDataURL() };
});
const file = here('../studio/magoverlays.js');
fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace(/\/\*KEEP\*\/.*\/\*END\*\//s, '/*KEEP*/' + JSON.stringify(res.keep) + '/*END*/'));
const sheet = (process.argv.find(a => a.startsWith('--sheet=')) || '').slice(8);
if (sheet) fs.writeFileSync(sheet, Buffer.from(res.png.split(',')[1], 'base64'));
console.log('overlays kept', res.total, 'closest pair', res.closest.toFixed(2), res.short.join('; ') || 'every family full', errors.join(' | '));
await browser.close();
process.exit(res.total === 400 && !errors.length ? 0 : 1);
