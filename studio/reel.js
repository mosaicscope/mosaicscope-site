/* Reads a video straight through, frame by frame, without jumping about in it: many times faster than a <video> element,
   and it opens files a <video> element refuses. Hands back a canvas that always shows the frame last asked for. */
window.StudioReel = (() => {
  const LIB = 'https://cdn.jsdelivr.net/npm/mediabunny@1.66.8/+esm';
  /* Some phones label a plain 8-bit HEVC video as 10-bit. Graphics cards believe the label and give up. This corrects the
     label in the copy handed to the decoder; the file itself is never touched */
  function relabel(cfg) {
    if (!/^(hvc1|hev1)\.2\./.test(cfg.codec) || !cfg.description) return null;
    const src = cfg.description, d = new Uint8Array(src.buffer ? src.buffer.slice(src.byteOffset, src.byteOffset + src.byteLength) : src.slice(0)); if ((d[17] & 7) || (d[18] & 7)) return null;
    const plain = (i) => { d[i] = (d[i] & 0xe0) | 1; d[i + 1] |= 0x60; }; plain(1);
    for (let i = 23, n = d[22]; n-- && i + 3 <= d.length;) { const type = d[i] & 63; let k = (d[i + 1] << 8) | d[i + 2]; i += 3; while (k--) { const len = (d[i] << 8) | d[i + 1]; if (type === 32) plain(i + 2 + 6); if (type === 33) plain(i + 2 + 3); i += 2 + len; } }
    return Object.assign({}, cfg, { codec: cfg.codec.replace(/\.2\.[0-9a-f]+\./i, '.1.6.'), description: d });
  }
  async function open(file, most) {
    const M = await import(LIB), input = new M.Input({ source: new M.BlobSource(file), formats: M.ALL_FORMATS }), track = await input.getPrimaryVideoTrack(); if (!track) throw new Error('This file has no picture.');
    let sink = new M.VideoSampleSink(track); const first = await track.getFirstTimestamp(), try1 = async () => { const s = await sink.getSample(first); if (!s) throw new Error('No picture could be read.'); s.close(); };
    try { await try1(); } catch (e) { const cfg = relabel(await track.getDecoderConfig()); if (!cfg) throw e; track.getDecoderConfig = async () => cfg; sink = new M.VideoSampleSink(track); await try1(); }
    const W = track.displayWidth, H = track.displayHeight, k = Math.min(1, most / Math.max(W, H)), c = document.createElement('canvas'); c.width = Math.round(W * k / 2) * 2; c.height = Math.round(H * k / 2) * 2; const g = c.getContext('2d', { alpha: false }); g.imageSmoothingQuality = 'high';
    let it = null, now = null, next = null, shown = null; const shut = async () => { [now, next].forEach(s => s && s.close()); now = next = null; if (it) await it.return().catch(() => {}); it = null; }, pull = async () => { const r = await it.next(); return r.done ? null : r.value; };
    async function show(t) {
      t = Math.max(first, t); if (!it || !now || t < now.timestamp || t > now.timestamp + 1.5) { await shut(); it = sink.samples(t); now = await pull(); next = now && await pull(); shown = null; }
      while (next && next.timestamp <= t + 1e-4) { now.close(); now = next; next = await pull(); }
      if (now && now.timestamp !== shown) { now.draw(g, 0, 0, c.width, c.height); shown = now.timestamp; }
    }
    const duration = await track.computeDuration(); await show(first);
    return Object.assign(c, { videoWidth: c.width, videoHeight: c.height, duration, show, shut });
  }
  return { open };
})();
