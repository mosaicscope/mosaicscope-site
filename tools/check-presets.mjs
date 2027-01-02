// Draws all 500 photo presets on the same photo and fails if any two look the same.
//   python3 -m http.server 8765   then   node tools/check-presets.mjs [--sheet=file.png]
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1300, height: 900 } }), errors = [];
page.on('pageerror', e => errors.push(e.message));
await page.goto(process.env.STUDIO_URL || 'http://127.0.0.1:8765/studio/');
await page.waitForTimeout(1500);
await page.evaluate(() => document.querySelectorAll('dialog[open]').forEach(d => d.close()));
await page.waitForFunction(() => window.studioPresetShot);
const res = await page.evaluate(async () => {
  // A test picture with skin, sky, leaves, greys and deep shadow, so every slider has something to act on
  const t = document.createElement('canvas'); t.width = 600; t.height = 400;
  const x = t.getContext('2d'), sky = x.createLinearGradient(0, 0, 0, 220);
  sky.addColorStop(0, '#2f6db5'); sky.addColorStop(1, '#f3d9b0'); x.fillStyle = sky; x.fillRect(0, 0, 600, 220);
  x.fillStyle = '#3d6b35'; x.fillRect(0, 220, 300, 110); x.fillStyle = '#b8874f'; x.fillRect(300, 220, 300, 110);
  for (let i = 0; i < 12; i++) { const v = Math.round(i * 255 / 11); x.fillStyle = `rgb(${v},${v},${v})`; x.fillRect(i * 50, 330, 50, 35); }
  ['#d23b3b', '#f0c330', '#37a24a', '#2bb3c0', '#3757c9', '#a744b5', '#f2b79a', '#c58a68', '#8a5a40', '#1b1b22', '#f7f6f2', '#6d7a86'].forEach((c, i) => { x.fillStyle = c; x.fillRect(i * 50, 365, 50, 35); });
  x.fillStyle = '#d9a184'; x.beginPath(); x.ellipse(200, 170, 55, 72, 0, 0, 7); x.fill();
  x.fillStyle = '#ffffff'; x.beginPath(); x.arc(470, 80, 34, 0, 7); x.fill();
  await window.studioPresetShot.load(t);
  const ids = window.StudioPhotoPresets.ALL.map(p => p.id), shots = ids.map(id => window.studioPresetShot(id));
  const names = window.StudioPhotoPresets.ALL.map(p => p.group + ' / ' + p.name);
  let closest = 999, pair = '', same = [];
  for (let i = 0; i < shots.length; i++) for (let j = i + 1; j < shots.length; j++) {
    const a = shots[i].data, b = shots[j].data;
    let d = 0;
    for (let k = 0; k < a.length; k += 4) d += Math.abs(a[k] - b[k]) + Math.abs(a[k + 1] - b[k + 1]) + Math.abs(a[k + 2] - b[k + 2]);
    d /= a.length / 4 * 3;
    if (d < closest) { closest = d; pair = names[i] + '  ~  ' + names[j]; }
    if (d < 3) same.push(names[i] + '  ~  ' + names[j] + '  ' + d.toFixed(2));
  }
  const sheet = document.createElement('canvas'); sheet.width = 20 * 90; sheet.height = 25 * 60;
  const y = sheet.getContext('2d'), one = document.createElement('canvas');
  shots.forEach((s, i) => { one.width = s.width; one.height = s.height; one.getContext('2d').putImageData(s, 0, 0); y.drawImage(one, (i % 20) * 90, Math.floor(i / 20) * 60, 88, 58); });
  return { count: ids.length, names: new Set(names).size, closest, pair, same, png: sheet.toDataURL() };
});
const sheet = (process.argv.find(a => a.startsWith('--sheet=')) || '').slice(8);
if (sheet) fs.writeFileSync(sheet, Buffer.from(res.png.split(',')[1], 'base64'));
console.log(`presets: ${res.count} (${res.names} different names), closest two differ by ${res.closest.toFixed(2)} of 255 on average: ${res.pair}`);
res.same.slice(0, 40).forEach(s => console.log('SAME  ' + s));
const ok = res.count === 500 && res.names === 500 && !res.same.length && !errors.length;
console.log(ok ? 'PASSED' : `FAILED: ${res.same.length} alike pairs ${errors.join(' | ')}`);
await browser.close();
process.exit(ok ? 0 : 1);
