/* Pictures a browser cannot open by itself: camera raw, HEIC, PSD and TIFF. Each is turned into an
   ordinary picture on this computer. A library is downloaded the first time it is needed; your file is not sent anywhere. */
window.StudioFormats = (function () {
  const RAW = /\.(cr2|cr3|crw|nef|nrw|arw|srf|sr2|dng|raf|orf|rw2|pef|srw|raw|rwl|iiq|3fr|fff|erf|mef|mos|mrw|x3f|kdc|dcr|gpr)$/i;
  const HEIC = /\.(heic|heif|hif)$/i, PSD = /\.(psd|psb)$/i, TIF = /\.tiff?$/i;
  const needs = (f) => RAW.test(f.name) || HEIC.test(f.name) || PSD.test(f.name) || TIF.test(f.name);
  const named = (f, blob) => new File([blob], f.name.replace(/\.[^.]+$/, '') + '.jpg', { type: 'image/jpeg' });
  const jpeg = (canvas) => new Promise((res, rej) => canvas.toBlob(b => b ? res(b) : rej(new Error('that picture is too big for this computer')), 'image/jpeg', 0.95));
  function sheet(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

  // which way up the camera was held, from the front of a TIFF-style file
  function orientation(d) {
    const le = d[0] === 0x49 && d[1] === 0x49; if (!le && !(d[0] === 0x4d && d[1] === 0x4d)) return 1;
    const v = new DataView(d.buffer, d.byteOffset, d.byteLength), at = v.getUint32(4, le);
    if (at + 2 > d.length) return 1;
    for (let i = 0, n = v.getUint16(at, le); i < n && at + 14 + i * 12 <= d.length; i++) { const e = at + 2 + i * 12; if (v.getUint16(e, le) === 0x0112) return v.getUint16(e + 8, le); }
    return 1;
  }
  // Develop the sensor data itself, with LibRaw running on this computer
  async function develop(file) {
    const url = 'https://cdn.jsdelivr.net/npm/libraw-wasm@1.6.0/dist/worker.js', mine = URL.createObjectURL(new Blob(['import "' + url + '";'], { type: 'text/javascript' }));
    const worker = new Worker(mine, { type: 'module' }), waiting = new Map(); let n = 0;
    const call = (fn, args, move) => new Promise((res, rej) => { const id = n++; waiting.set(id, { res, rej }); worker.postMessage({ id, fn, args }, move || []); });
    worker.onmessage = ({ data }) => { const w = waiting.get(data && data.id); if (!w) return; waiting.delete(data.id); data.error ? w.rej(new Error(data.error)) : w.res(data.out); };
    let timer;
    const slow = new Promise((res, rej) => { timer = setTimeout(() => rej(new Error('took too long')), 90000); worker.onerror = () => rej(new Error('the raw reader did not load')); });
    try {
      return await Promise.race([slow, (async () => {
        const bytes = new Uint8Array(await file.arrayBuffer());
        await call('open', [bytes, { useCameraWb: true, outputBps: 8, outputColor: 1 }], [bytes.buffer]);
        const img = await call('imageData', []);
        if (!img || !img.width || img.data.length < img.width * img.height * 3) throw new Error('nothing came out');
        const c = sheet(img.width, img.height), x = c.getContext('2d'), out = x.createImageData(img.width, img.height), step = img.colors || 3;
        for (let i = 0, j = 0; j < out.data.length; i += step, j += 4) { out.data[j] = img.data[i]; out.data[j + 1] = img.data[i + 1]; out.data[j + 2] = img.data[i + 2]; out.data[j + 3] = 255; }
        x.putImageData(out, 0, 0); return jpeg(c);
      })()]);
    } finally { clearTimeout(timer); worker.terminate(); URL.revokeObjectURL(mine); }
  }
  // the full read first; if this camera is one it cannot read, the camera's own picture inside the file
  async function raw(file, say) {
    try { return await develop(file); } catch (e) { if (say) say('Using the camera’s own picture from ' + file.name + '.'); return preview(file); }
  }
  // Raw files carry the camera's own finished picture inside. Take the biggest one that opens.
  async function preview(file) {
    const d = new Uint8Array(await file.arrayBuffer()), starts = [];
    for (let i = 0; i < d.length - 3; i++) if (d[i] === 0xff && d[i + 1] === 0xd8 && d[i + 2] === 0xff) starts.push(i);
    let best = null;
    for (let k = 0; k < Math.min(starts.length, 40); k++) {
      try {
        const bmp = await createImageBitmap(new Blob([d.subarray(starts[k])], { type: 'image/jpeg' }));
        if (!best || bmp.width * bmp.height > best.bmp.width * best.bmp.height) best = { bmp, at: starts[k] };
      } catch (e) { /* sensor data that only looks like a picture */ }
    }
    if (!best) throw new Error(file.name + ' has no picture inside that I can read. Export it as a JPG from the camera maker’s app.');
    // if the picture does not say which way up it is, use what the raw file says
    const own = String.fromCharCode(...d.subarray(best.at, best.at + 64)).includes('Exif'), turn = own ? 1 : orientation(d);
    const { width: w, height: h } = best.bmp, side = turn === 6 || turn === 8, c = sheet(side ? h : w, side ? w : h), x = c.getContext('2d');
    x.translate(c.width / 2, c.height / 2); x.rotate(turn === 6 ? Math.PI / 2 : turn === 8 ? -Math.PI / 2 : turn === 3 ? Math.PI : 0); x.drawImage(best.bmp, -w / 2, -h / 2);
    return jpeg(c);
  }
  async function heic(file) {
    try { await createImageBitmap(file); return file; } catch (e) { /* this browser cannot, so decode it */ }
    const { heicTo } = await import('https://cdn.jsdelivr.net/npm/heic-to@1.1.14/+esm');
    return heicTo({ blob: file, type: 'image/jpeg', quality: 0.95 });
  }
  async function psd(file) {
    const lib = await import('https://cdn.jsdelivr.net/npm/ag-psd@28/+esm');
    const doc = lib.readPsd(await file.arrayBuffer(), { skipLayerImageData: true, skipThumbnail: true });
    if (!doc.canvas) throw new Error(file.name + ' was saved without a flat picture. In Photoshop, turn on "Maximise compatibility" and save it again.');
    return jpeg(doc.canvas);
  }
  async function tiff(file) {
    try { await createImageBitmap(file); return file; } catch (e) { /* most browsers cannot */ }
    const m = await import('https://cdn.jsdelivr.net/npm/utif2@4.1.0/+esm'), U = m.default || m;
    const buf = await file.arrayBuffer(), pages = U.decode(buf), size = (p) => (p.t256 ? p.t256[0] * p.t257[0] : 0);
    const page = pages.sort((a, b) => size(b) - size(a))[0]; U.decodeImage(buf, page);
    const c = sheet(page.width, page.height); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(U.toRGBA8(page).buffer), page.width, page.height), 0, 0);
    return jpeg(c);
  }
  // any picture file in, one the browser can open out; other files pass straight through
  async function open(file, say) {
    if (!needs(file)) return file;
    if (say) say('Reading ' + file.name + '…');
    const out = await (RAW.test(file.name) ? raw : HEIC.test(file.name) ? heic : PSD.test(file.name) ? psd : tiff)(file, say);
    return out === file ? file : named(file, out);
  }
  const ACCEPT = '.heic,.heif,.hif,.psd,.psb,.tif,.tiff,.cr2,.cr3,.crw,.nef,.nrw,.arw,.srf,.sr2,.dng,.raf,.orf,.rw2,.pef,.srw,.raw,.rwl,.iiq,.3fr,.fff,.erf,.mef,.mos,.mrw,.x3f,.kdc,.dcr,.gpr';
  return { needs, open, ACCEPT };
})();
