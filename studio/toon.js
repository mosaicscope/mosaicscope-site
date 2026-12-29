/* The animated look: a small network trained to draw people as 3D cartoons (DCT-Net, Apache 2.0, see models/toon3d.LICENSE.txt).
   It runs on this computer. The whole picture is drawn once, then every head again, squared up on its eyes, where the
   network draws best. Colours are then put back to the filmed ones, so skin, clothes and eyes stay the person's own. */
window.StudioToon = (() => {
  const LIB = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.19.2/dist/', MODEL = 'models/toon3d.onnx', BOX = 288, SPAN = 67, EYE = 0.47;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), sheet = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  let ort = null, net = null, loading = null, on = '';
  const TUNE = { side: 480, ms: {} };

  async function start() {
    ort = await import(LIB + 'ort.webgpu.bundle.min.mjs'); ort.env.wasm.wasmPaths = LIB; ort.env.logLevel = 'error';
    const r = await fetch(MODEL); if (!r.ok) throw new Error('The animated look could not be loaded.');
    const data = new Uint8Array(await r.arrayBuffer());
    for (const kind of navigator.gpu ? ['webgpu', 'wasm'] : ['wasm']) {
      try { const s = await ort.InferenceSession.create(data, { executionProviders: [kind] }); await s.run({ 'input_image:0': new ort.Tensor('float32', new Float32Array(64 * 64 * 3), [64, 64, 3]) }); net = s; on = kind; return; }
      catch (e) { if (kind === 'wasm') throw e; console.warn('Animated look: no graphics card, using the processor.', e); }
    }
  }
  const load = () => net ? Promise.resolve() : loading || (loading = start().finally(() => { loading = null; }));

  // One pass of the network. In: pixels, sides a multiple of 16. Out: the drawn pixels, blue green red
  let line = Promise.resolve();
  const pass = (px, w, h) => { const p = line.then(() => run(px, w, h)); line = p.catch(() => {}); return p; };
  async function run(px, w, h) {
    const a = new Float32Array(w * h * 3); for (let i = 0, j = 0; i < px.length; i += 4, j += 3) { a[j] = px[i + 2]; a[j + 1] = px[i + 1]; a[j + 2] = px[i]; }
    const out = (await net.run({ 'input_image:0': new ort.Tensor('float32', a, [h, w, 3]) }))['output_image:0'], d = await out.getData(); out.dispose && out.dispose();
    return d;
  }

  // Broad colour and light go back to what was filmed; the drawing itself stays. Works on a coarse grid, read smoothly in
  // between. skip: ovals [x, y, rx, ry] left out of the sum, for eyes and brows are drawn bigger and must not tint the skin
  function tone(d, px, w, h, cell, skip = [], much = 1) {
    const gw = Math.ceil(w / cell) + 1, gh = Math.ceil(h / cell) + 1; let g = new Float32Array(gw * gh * 4);
    for (let y = 0; y < h; y++) { const Y = Math.floor(y / cell + 0.5) * gw, row = skip.filter(o => Math.abs(y - o[1]) < o[3]); for (let x = 0; x < w; x++) { if (row.length && row.some(o => ((x - o[0]) / o[2]) ** 2 + ((y - o[1]) / o[3]) ** 2 < 1)) continue; const q = (Y + Math.floor(x / cell + 0.5)) * 4, i = y * w + x; g[q] += px[i * 4] - d[i * 3 + 2]; g[q + 1] += px[i * 4 + 1] - d[i * 3 + 1]; g[q + 2] += px[i * 4 + 2] - d[i * 3]; g[q + 3]++; } }
    for (const [sx, sy] of [[1, 0], [0, 1]]) { const t = new Float32Array(g.length); for (let y = 0; y < gh; y++) for (let x = 0; x < gw; x++) { const a = (clamp(y - sy, 0, gh - 1) * gw + clamp(x - sx, 0, gw - 1)) * 4, b = (y * gw + x) * 4, c = (clamp(y + sy, 0, gh - 1) * gw + clamp(x + sx, 0, gw - 1)) * 4; for (let k = 0; k < 4; k++) t[b + k] = (g[a + k] + 2 * g[b + k] + g[c + k]) / 4; } g = t; }
    { const t = new Float32Array(gw * gh * 3); for (let i = 0; i < gw * gh; i++) for (let k = 0; k < 3; k++) t[i * 3 + k] = g[i * 4 + 3] > 0.5 ? g[i * 4 + k] / g[i * 4 + 3] * much : 0; g = t; }
    for (let y = 0, i = 0; y < h; y++) {
      const v = y / cell, y0 = Math.floor(v), fy = v - y0, A = y0 * gw, B = Math.min(gh - 1, y0 + 1) * gw;
      for (let x = 0; x < w; x++, i++) {
        const u = x / cell, x0 = Math.floor(u), fx = u - x0, x1 = Math.min(gw - 1, x0 + 1), p = (A + x0) * 3, q = (A + x1) * 3, r = (B + x0) * 3, s = (B + x1) * 3, m = (k) => (g[p + k] * (1 - fx) + g[q + k] * fx) * (1 - fy) + (g[r + k] * (1 - fx) + g[s + k] * fx) * fy;
        const R = m(0), G = m(1), L = m(2), l = (R * 0.299 + G * 0.587 + L * 0.114) * 0.04;
        d[i * 3 + 2] = clamp(d[i * 3 + 2] + R - l, 0, 255); d[i * 3 + 1] = clamp(d[i * 3 + 1] + G - l, 0, 255); d[i * 3] = clamp(d[i * 3] + L - l, 0, 255);
      }
    }
  }
  // The network likes green eyes; these get the person's own colour back
  function eyes(d, w, h, spots, rad, iris) {
    const c = [1, 3, 5].map(i => parseInt(iris.slice(i, i + 2), 16)); if (c[0] >= c[1] && c[0] >= c[2]) { c[1] = Math.max(c[1], c[0] * 0.6); c[2] = Math.min(c[2], c[1] * 0.62); } // brown eyes are never purple
    const l = c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114 || 1;
    spots.forEach(([ex, ey]) => { for (let y = Math.max(0, Math.floor(ey - rad)); y < Math.min(h, ey + rad); y++) for (let x = Math.max(0, Math.floor(ex - rad)); x < Math.min(w, ex + rad); x++) {
      const i = (y * w + x) * 3, edge = clamp((1 - Math.hypot(x - ex, (y - ey) * 1.15) / rad) * 4, 0, 1), l0 = d[i + 2] * 0.299 + d[i + 1] * 0.587 + d[i] * 0.114, t = clamp((Math.max(d[i], d[i + 1]) - d[i + 2] + 2) / 14, 0, 1) * edge; if (!t) continue;
      // the ring takes the eye colour, the white only loses its tint
      const ring = clamp((150 - l0) / 40, 0, 1), L = l0 * 0.95 / l; if (ring < 1) { const m = t * (1 - ring) * 0.8; for (let k = 0; k < 3; k++) d[i + k] += (l0 - d[i + k]) * m; if (!ring) continue; } for (let k = 0; k < 3; k++) d[i + 2 - k] += (clamp(c[k] * L, 0, 255) - d[i + 2 - k]) * t * ring;
    } });
  }

  // Closes or opens a drawn eye to match the filmed one: the eye is squeezed towards its lower lid and the lid above follows it down.
  // eye: { x, w, top, low } as drawn, in pixels; k: how open it should be, 1 is as drawn; shut: 0..1, how closed the filmed eye is
  function lid(d, w, h, eye, k, shut) {
    const tall = Math.max(2, eye.low - eye.top), line = eye.low - tall * 0.22, up = line - eye.top + tall * 0.16, dn = eye.low - line + tall * 0.16, rise = up + eye.w * 0.42, fall = dn + eye.w * 0.3, half = eye.w * 0.62, out = eye.w * 0.98, src = d.slice();
    for (let x = Math.max(0, Math.ceil(eye.x - out)); x < Math.min(w, eye.x + out); x++) {
      const f = Math.abs(x - eye.x), z = 1 - clamp((f - half) / (out - half), 0, 1), s = 1 + (k - 1) * z * z * (3 - 2 * z), bend = tall * 0.1 * (1 - (f / half) ** 2) * shut;
      for (let y = Math.max(0, Math.ceil(line - rise)); y < Math.min(h, line + fall); y++) {
        const v = y - line - Math.max(0, bend), a = Math.abs(v), E = v < 0 ? up : dn, M = v < 0 ? rise : fall; if (a >= M) continue;
        const u = a < s * E ? a / s : E + (a - s * E) * (M - E) / (M - s * E), Y = clamp(line + (v < 0 ? -u : u), 0, h - 1.001), y0 = Math.floor(Y), t = Y - y0, i = (y * w + x) * 3, p = (y0 * w + x) * 3, lash = f < half ? shut * clamp(1.6 - a / 1.6, 0, 1) * clamp((half - f) / (half * 0.25), 0, 1) * 0.75 : 0;
        for (let c = 0; c < 3; c++) { const q = src[p + c] * (1 - t) + src[p + w * 3 + c] * t; d[i + c] = q + ([20, 24, 34][c] - q) * lash; }
      }
    }
  }

  // The stretch and shift that takes points a onto points b, leaving out eyes and brows: they are drawn bigger on purpose
  function fit(a, b) {
    const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], R = [[0, 0], [0, 0], [0, 0]]; let n = 0, ax = 0, ay = 0; const use = []; a.forEach((p, i) => { if (p[1] > BOX * 0.33 && p[1] < BOX * 0.55) return; use.push(i); ax += p[0]; ay += p[1]; n++; }); if (n < 60) return null; ax /= n; ay /= n;
    use.forEach(i => { const v = [a[i][0] - ax, a[i][1] - ay, 1]; for (let r = 0; r < 3; r++) { for (let c = 0; c < 3; c++) M[r][c] += v[r] * v[c]; for (let k = 0; k < 2; k++) R[r][k] += v[r] * b[i][k]; } });
    const D = M[0][0] * M[1][1] - M[0][1] * M[1][0]; if (D < 1) return null; const o = [];
    for (let k = 0; k < 2; k++) { const p = (R[0][k] * M[1][1] - R[1][k] * M[0][1]) / D, q = (R[1][k] * M[0][0] - R[0][k] * M[1][0]) / D; o.push(p, q, R[2][k] / n - p * ax - q * ay); }
    return Math.abs(o[0] - 1) < 0.15 && Math.abs(o[4] - 1) < 0.15 && Math.abs(o[1]) < 0.15 && Math.abs(o[3]) < 0.15 ? o : null;
  }

  let soft = null;
  // Full in the middle of the head, fading out before the edge of its square
  function feather() { if (soft) return soft; const c = sheet(BOX, BOX), g = c.getContext('2d'); g.filter = 'blur(9px)'; g.beginPath(); g.ellipse(BOX / 2, BOX * 0.52, BOX * 0.41, BOX * 0.46, 0, 0, 7); g.fill(); const a = g.getImageData(0, 0, BOX, BOX).data; soft = new Float32Array(BOX * BOX); for (let i = 0; i < soft.length; i++) { const x = i % BOX, y = Math.floor(i / BOX); soft[i] = a[i * 4 + 3] / 255 * clamp(Math.min(x, y, BOX - 1 - x, BOX - 1 - y) / 8, 0, 1); } return soft; }

  /* The graphics card puts the picture together at full size. The room is the filmed frame plus what the drawing changed, so
     edges and lettering stay sharp while grain and fuzz are left out. Heads are laid over it, one soft-edged square each */
  let gl = null;
  function press() {
    const c = document.createElement('canvas'), g = c.getContext('webgl2', { alpha: false, preserveDrawingBuffer: true, premultipliedAlpha: false }); if (!g) throw new Error('This browser has no WebGL 2.');
    const make = (f) => { const p = g.createProgram(); [[g.VERTEX_SHADER, '#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1)*4.0-1.0;gl_Position=vec4(p,0,1);}'], [g.FRAGMENT_SHADER, '#version 300 es\nprecision highp float;precision highp sampler2D;uniform vec2 S;out vec4 o;float lum(vec3 c){return dot(c,vec3(0.299,0.587,0.114));}\n' + f]].forEach(([t, src]) => { const q = g.createShader(t); g.shaderSource(q, src); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(q)); g.attachShader(p, q); }); g.linkProgram(p); return p; };
    const room = make(`uniform sampler2D a,b,d;void main(){vec2 u=vec2(gl_FragCoord.x,S.y-gl_FragCoord.y)/S;vec3 f=texture(a,u).rgb,l=texture(b,u).rgb,e=f-l;
      e*=smoothstep(0.012,0.055,abs(lum(e)));o=vec4(clamp(l+e*1.15+texture(d,u).rgb,0.0,1.0),1);}`);
    const head = make(`uniform sampler2D a,b,d;uniform mat3 M;uniform vec3 T0,T1;uniform float part;const float B=288.0;void main(){vec2 p=vec2(gl_FragCoord.x,S.y-gl_FragCoord.y);vec2 u=(M*vec3(p,1)).xy;
      if(min(u.x,u.y)<1.0||max(u.x,u.y)>B-1.0)discard;vec4 h0=texture(d,u/B);vec2 w=u+(vec2(dot(T0,vec3(u,1)),dot(T1,vec3(u,1)))-u)*h0.a;vec3 h=texture(d,w/B).rgb,s=vec3(0),t=vec3(0);
      for(int i=0;i<8;i++){float r=float(i)*0.7854;vec2 q=vec2(cos(r),sin(r));s+=texture(d,(w+q*1.2)/B).rgb;t+=texture(d,(w+q*4.0)/B).rgb;}
      vec4 low=texture(b,u/B);vec3 e=texture(a,p/S).rgb-low.rgb;e*=smoothstep(0.015,0.07,abs(lum(e)))*0.85*low.a;
      vec3 c=h+(h-s/8.0)*0.9+(h-t/8.0)*0.22+e;o=vec4(clamp(c,0.0,1.0),h0.a*part);}`);
    const tex = [0, 1, 2, 3, 4].map(() => { const t = g.createTexture(); g.bindTexture(g.TEXTURE_2D, t); [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]].forEach(q => g.texParameteri(g.TEXTURE_2D, ...q)); return t; });
    gl = { c, g, room, head, tex, at: (p, n) => g.getUniformLocation(p, n) };
  }
  const bind = (unit, t) => { gl.g.activeTexture(gl.g.TEXTURE0 + unit); gl.g.bindTexture(gl.g.TEXTURE_2D, gl.tex[t]); };
  const use = (p, W, H) => { const { g } = gl; g.useProgram(p); g.uniform2f(gl.at(p, 'S'), W, H); ['a', 'b', 'd'].forEach((n, i) => g.uniform1i(gl.at(p, n), i)); };

  let wide = null, near = null, last = null; const heldHeads = new WeakMap();
  const fresh = () => { last = null; };
  // How much the drawing changed the picture, steadied against the frame before wherever the filmed picture kept still
  function steady(off, px, was, least) {
    if (was && was.off.length === off.length) for (let i = 0, q = 0; q < off.length; i += 4, q += 3) { const t = clamp((Math.abs(px[i] - was.px[i]) + Math.abs(px[i + 1] - was.px[i + 1]) + Math.abs(px[i + 2] - was.px[i + 2])) / 36, least, 1); if (t < 1) for (let c = 0; c < 3; c++) off[q + c] = was.off[q + c] + (off[q + c] - was.off[q + c]) * t; }
    return { off, px: px.slice() };
  }
  /* Draws one picture. heads: [{ eyes: [[x, y], [x, y]] in 0..1 of the picture, iris: '#rrggbb', part: 0..1,
       open: [0..1, 0..1] how open each filmed eye is, rest: a place kept for this person between frames, at: the filmed face's points in 0..1 }]
     live: this follows the frame drawn before it. look(canvas): finds the face, as { eyes: [{ x, w, top, low }, ...], at: [[x, y], ...] }, or null */
  async function draw(ctx, src, heads, live, look) {
    await load(); if (!gl) press(); const t0 = performance.now(), W = ctx.canvas.width, H = ctx.canvas.height, X = src.videoWidth || src.width, Y = src.videoHeight || src.height, k = Math.min(1, TUNE.side / Math.min(W, H)), w = Math.max(16, Math.round(W * k / 16) * 16), h = Math.max(16, Math.round(H * k / 16) * 16);
    if (!wide || wide.width !== w || wide.height !== h) { wide = sheet(w, h); last = null; } if (!live) last = null;
    const G = wide.getContext('2d', { willReadFrequently: true }); G.imageSmoothingQuality = 'high'; G.drawImage(src, 0, 0, w, h);
    const px = G.getImageData(0, 0, w, h).data, room = pass(px, w, h); near = near || sheet(BOX, BOX);
    const n = near.getContext('2d', { willReadFrequently: true }), A = feather(), ready = [];
    for (const o of heads) {
      const a = [o.eyes[0][0] * W, o.eyes[0][1] * H], b = [o.eyes[1][0] * W, o.eyes[1][1] * H], gap = Math.hypot(b[0] - a[0], b[1] - a[1]) * (o.widen || 1); if (gap < 7 || !(o.part > 0)) continue;
      const s = SPAN / gap, r = Math.atan2(b[1] - a[1], b[0] - a[0]), cs = Math.cos(r) * s, sn = Math.sin(r) * s, mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, tx = BOX / 2 - cs * mx - sn * my, ty = BOX * EYE + sn * mx - cs * my, to = (p) => [cs * p[0] + sn * p[1] + tx, -sn * p[0] + cs * p[1] + ty];
      // past the edge of the picture is its own mirror image, so a head at the edge is still drawn whole
      n.setTransform(1, 0, 0, 1, 0, 0); n.fillRect(0, 0, BOX, BOX); n.setTransform(cs, -sn, sn, cs, tx, ty); n.imageSmoothingQuality = 'high';
      const R = BOX * 0.8 / s; [[1, 1, 0, 0], [-1, 1, 0, 0], [-1, 1, 2 * W, 0], [1, -1, 0, 0], [1, -1, 0, 2 * H]].forEach(([fx, fy, ox, oy], i) => { if (i && !(i === 1 ? mx < R : i === 2 ? mx > W - R : i === 3 ? my < R : my > H - R)) return; n.save(); n.transform(fx, 0, 0, fy, ox, oy); n.drawImage(src, 0, 0, X, Y, 0, 0, W, H); n.restore(); });
      n.setTransform(1, 0, 0, 1, 0, 0);
      const real = o.at ? o.at.map(p => to([p[0] * W, p[1] * H])) : look && o.rest ? (look(near) || {}).at : null, hp = n.getImageData(0, 0, BOX, BOX).data;
      ready.push({ o, real, hp, eye: [to(a), to(b)], M: [cs, -sn, 0, sn, cs, 0, tx, ty, 1], drawn: pass(hp, BOX, BOX) });
    }
    const d = await room, t1 = performance.now(), spots = heads.flatMap(o => { const gap = Math.hypot((o.eyes[1][0] - o.eyes[0][0]) * w, (o.eyes[1][1] - o.eyes[0][1]) * h); return o.eyes.map(e => [e[0] * w, e[1] * h - gap * 0.1, gap * 0.4, gap * 0.36]); });
    tone(d, px, w, h, 11, spots); const off = new Float32Array(w * h * 3); for (let i = 0, q = 0; q < off.length; i += 4, q += 3) { off[q] = d[q + 2] - px[i]; off[q + 1] = d[q + 1] - px[i + 1]; off[q + 2] = d[q] - px[i + 2]; }
    last = steady(off, px, last, 0.4);
    const { g, c } = gl; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } g.viewport(0, 0, W, H); g.disable(g.BLEND);
    const half = new Float32Array(w * h * 4); for (let i = 0, q = 0; q < off.length; i += 4, q += 3) { half[i] = off[q] / 255; half[i + 1] = off[q + 1] / 255; half[i + 2] = off[q + 2] / 255; }
    bind(0, 0); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src); bind(1, 1); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(px.buffer)); bind(2, 2); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, w, h, 0, g.RGBA, g.FLOAT, half);
    use(gl.room, W, H); g.drawArrays(g.TRIANGLES, 0, 3); g.enable(g.BLEND); g.blendFuncSeparate(g.SRC_ALPHA, g.ONE_MINUS_SRC_ALPHA, g.ZERO, g.ONE);
    const im = n.createImageData(BOX, BOX), v = im.data, lowTex = new Uint8Array(BOX * BOX * 4);
    for (const { o, real, hp, eye, M, drawn } of ready) {
      const q = await drawn, ovals = eye.map(e => [e[0], e[1] - 7, 27, 25]); tone(q, hp, BOX, BOX, 11, ovals); tone(q, hp, BOX, BOX, 6, ovals.concat([[BOX / 2, BOX * 0.72, 34, 20]]), 0.5); if (o.iris) eyes(q, BOX, BOX, eye, 23, o.iris);
      if (o.rest) { const f = new Float32Array(q.length); for (let i = 0, j = 0; j < f.length; i += 4, j += 3) { f[j] = q[j + 2] - hp[i]; f[j + 1] = q[j + 1] - hp[i + 1]; f[j + 2] = q[j] - hp[i + 2]; } const s = steady(f, hp, live ? heldHeads.get(o.rest) : null, 0.55); heldHeads.set(o.rest, s); for (let i = 0, j = 0; j < f.length; i += 4, j += 3) { q[j + 2] = clamp(f[j] + hp[i], 0, 255); q[j + 1] = clamp(f[j + 1] + hp[i + 1], 0, 255); q[j] = clamp(f[j + 2] + hp[i + 2], 0, 255); } }
      let T = o.rest && o.rest.T;
      if (look && o.rest) {
        for (let i = 0, j = 0; j < q.length; i += 4, j += 3) { v[i] = q[j + 2]; v[i + 1] = q[j + 1]; v[i + 2] = q[j]; v[i + 3] = 255; } n.putImageData(im, 0, 0);
        const seen = look(near); if (seen && real) { const now = fit(real, seen.at); if (now) T = o.rest.T = T ? T.map((x, i) => x + (now[i] - x) * 0.3) : now; }
        if (seen && o.open) seen.eyes.forEach((e, i) => {
          const now = (e.low - e.top) / e.w, part = clamp(o.open[i], 0, 1.05); if (part > 0.88) o.rest[i] = o.rest[i] ? o.rest[i] + (now - o.rest[i]) * 0.15 : now;
          const rest = o.rest[i] || 0.45, ease = clamp((0.92 - part) / 0.14, 0, 1); if (!ease) return;
          lid(q, BOX, BOX, e, 1 + (clamp(rest * part / Math.max(0.08, now), 0.05, 1.3) - 1) * ease, clamp((0.45 - part) / 0.35, 0, 1));
        });
      }
      for (let i = 0, j = 0, p = 0; j < q.length; i += 4, j += 3, p++) { v[i] = q[j + 2]; v[i + 1] = q[j + 1]; v[i + 2] = q[j]; v[i + 3] = A[p] * 255; const x = p % BOX, y = (p / BOX) | 0; let m = 1; for (const e of eye) { const z = ((x - e[0]) / 34) ** 2 + ((y - e[1] + 9) / 30) ** 2; if (z < 1.4) m = Math.min(m, clamp((z - 0.9) / 0.5, 0, 1)); } lowTex[i] = hp[i]; lowTex[i + 1] = hp[i + 1]; lowTex[i + 2] = hp[i + 2]; lowTex[i + 3] = m * 255; }
      bind(1, 3); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, BOX, BOX, 0, g.RGBA, g.UNSIGNED_BYTE, lowTex); bind(2, 4); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, BOX, BOX, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(v.buffer));
      use(gl.head, W, H); g.uniformMatrix3fv(gl.at(gl.head, 'M'), false, M); const t = T || [1, 0, 0, 0, 1, 0]; g.uniform3f(gl.at(gl.head, 'T0'), t[0], t[1], t[2]); g.uniform3f(gl.at(gl.head, 'T1'), t[3], t[4], t[5]); g.uniform1f(gl.at(gl.head, 'part'), o.part); g.drawArrays(g.TRIANGLES, 0, 3);
    }
    ctx.drawImage(c, 0, 0); TUNE.ms = { room: Math.round(t1 - t0), all: Math.round(performance.now() - t0), on };
  }
  return { load, draw, fresh, TUNE, where: () => on };
})();
