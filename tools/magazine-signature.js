// Turns a page into layers on a grid, and says how alike two pages are (0 to 1). Used by the composer and the checker.
window.magSignature = (H) => {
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
  return { sign, alike };
};
