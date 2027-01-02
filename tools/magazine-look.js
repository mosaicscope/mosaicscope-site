// What a page looks like, as four soft layers on a 25 x 35 grid: picture, big type, small type, drawing.
// Every item is really drawn, so a cut-out picture counts as its cut-out and not as its box, and whatever
// is covered by something later no longer counts. Used in the browser; the comparing is done by alike.mjs.
window.magLook = (Lab) => {
  const W = 75, Hh = 105, GW = 25, GH = 35, c = document.createElement('canvas'), t = document.createElement('canvas');
  c.width = t.width = W; c.height = t.height = Hh;
  const x = t.getContext('2d', { willReadFrequently: true });
  return (key, style) => {
    const L = [0, 1, 2, 3].map(() => new Float32Array(GW * GH));
    Lab.shot(c, key, style, true, (pg) => {
      const k = W / 100;
      for (const it of pg.items) {
        if (it.key === 'folio' || it.kind === 'fade') continue;
        x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, W, Hh);
        x.save();
        if (it.rot) { const h = Lab.heightOf(it, pg), cx = (it.x + it.w / 2) * k, cy = (it.y + h / 2) * k; x.translate(cx, cy); x.rotate(it.rot * Math.PI / 180); x.translate(-cx, -cy); }
        Lab.drawItem(x, { ...it, cast: 0, shadow: false }, pg, k);
        x.restore();
        const d = x.getImageData(0, 0, W, Hh).data, text = it.type === 'text' || it.type === 'toc';
        const l = it.type === 'photo' || it.photo ? 0 : !text ? 3 : ['headline', 'masthead', 'mark', 'quote'].includes(it.key) || it.size > 8 ? 1 : 2;
        const solid = it.type === 'photo' || !text;
        // A flat colour over the whole page is the ground, not a drawing
        let sum = 0; const g = new Float32Array(GW * GH);
        for (let gy = 0; gy < GH; gy++) for (let gx = 0; gx < GW; gx++) {
          let a = 0; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) a += d[((gy * 3 + j) * W + gx * 3 + i) * 4 + 3];
          a = Math.min(1, a / 2295 * (text ? 2.2 : 1)); g[gy * GW + gx] = a; sum += a;
        }
        const ground = l === 3 && sum > GW * GH * 0.97;
        for (let n = 0; n < g.length; n++) { if (!g[n]) continue; if (solid) for (const q of L) q[n] *= 1 - g[n]; if (!ground) L[l][n] = Math.min(1, L[l][n] + g[n]); }
      }
    });
    return L.map(q => Array.from(q, v => Math.round(v * 9)).join(''));
  };
};
