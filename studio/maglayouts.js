/* The layout library: 500 page designs in 25 design traditions, ten covers and ten inside pages each.
   Each one is an original composition written for MosaicScope, informed by how those magazines handled type,
   pictures and space. None copies a real cover, page, name or picture. Research notes: docs/magazine-research.md

   One line per layout: "Name: part; part; …". x and width are in page widths (0-100), y and height in percent
   of page height. Colours: p paper, i ink, a main, b second, w light, k dark, u whichever reads best.
     bg C                      page colour           p x y w h [flags]   picture (o circle, a arch, r rounded,
     s x y w h C [flags]       shape                                      m mono, d duo, f faded, b border, @deg)
     fd x y w h [down]         dark fade             M x y w h C [c|r]   magazine name, fills the width
     H x y w h size C [flags]  headline              D K Q Y O x y w h size C   summary, small heading, quote,
     L n x y w h size C        cover line n                               byline, caption
     I x y w h C               issue line            J x y w h cols      story text
     T x y w h                 contents list         S x y w h C         numbered steps
     N x y w h C text          big mark or number    Z page number       X x y   drawn barcode
   Text flags: c r line up, U capitals, v reads upwards, V reads downwards, bx=C strip behind, @deg turn. */
window.StudioMagazineLayouts = (function () {
  'use strict';
  const families = [];
  const family = (id, name, region, note, look, covers, inside) => families.push({ id, name, region, note, look, covers: covers.trim().split('\n'), inside: inside.trim().split('\n') });
  const COL = { p: 'paper', i: 'ink', a: 'accent', b: 'accent2', w: 'white', k: 'dark', u: 'auto' };
  // Shape words that stand for one of the drawn pictures rather than a traced shape
  const CLIPS = { moon: 'Crescent moon', leaf: 'Leaf', drop: 'Water drop', crown: 'Crown' };
  const num = (v) => { const n = parseFloat(v); if (!isFinite(n)) throw new Error('not a number: ' + v); return n; };

  // Turns one line of the library into page items, using the page's own maker L
  function build(line, L) {
    const u = (v) => v * L.H / 100, out = [];
    const colour = (v) => { if (!COL[v]) throw new Error('not a colour: ' + v); return COL[v]; };
    const flags = (list) => {
      const f = {};
      for (const q of list) {
        if (q === 'c') f.align = 'center'; else if (q === 'r') f.align = 'right'; else if (q === 'U') f.caps = true;
        else if (q === 'v') f.turn = -90; else if (q === 'V') f.turn = 90;
        else if (q.startsWith('bx=')) f.box = colour(q.slice(3));
        else if (q.startsWith('@')) f.rot = num(q.slice(1));
        else throw new Error('unknown flag ' + q);
      }
      return f;
    };
    // A box of words; turned boxes keep the same centre and swap their sides
    const words = (key, x, y, w, h, o) => {
      let X = x, Y = u(y), W = w, Hh = u(h);
      const { turn, ...rest } = o;
      if (turn) { const cx = X + W / 2, cy = Y + Hh / 2; [W, Hh] = [Hh, W]; X = cx - W / 2; Y = cy - Hh / 2; rest.rot = (rest.rot || 0) + turn; }
      const it = L.t(key, X, Y, W, { squeeze: true, ...rest });
      if (it.fit) it.size = Math.min(it.size || 99, Hh * 0.96);
      it.h = Hh;
      out.push(it);
    };
    for (const part of line.slice(line.indexOf(':') + 1).split(';')) {
      const a = part.trim().split(/\s+/), op = a.shift();
      if (!op) continue;
      if (op === 'bg') out.push(L.s('rect', 0, 0, 100, L.H, colour(a[0])));
      else if (op === 'p') {
        let [x, y, w, h] = a.slice(0, 4).map(num), Y = u(y), Hh = u(h);
        const o = {};
        for (const q of a.slice(4)) {
          if (q === 'o') o.shape = 'circle'; else if (q === 'a') o.shape = 'arch'; else if (q === 'r') o.radius = 24;
          else if (q === 'm') o.fx = 'mono'; else if (q === 'd') o.fx = 'duo'; else if (q === 'f') o.fx = 'faded'; else if (q === 'l') o.fx = 'light';
          else if (q === 'b') o.border = 1.4; else if (q.startsWith('@')) o.rot = num(q.slice(1)); else throw new Error('unknown picture flag ' + q);
        }
        if (o.shape === 'circle') { const d = Math.min(w, Hh); x += (w - d) / 2; Y += (Hh - d) / 2; w = Hh = d; }
        const n = out.filter(i => i.type === 'photo').length;
        out.push(L.p('p' + n, x, Y, w, Hh, o));
      } else if (op === 's') {
        let [x, y, w, h] = a.slice(0, 4).map(num), Y = u(y), Hh = u(h), kind = 'rect';
        const col = colour(a[4]), o = {};
        for (const q of a.slice(5)) {
          if (q.startsWith('@')) o.rot = num(q.slice(1)); else if (/^a\d+$/.test(q)) o.alpha = num(q.slice(1));
          else if (q === 'circ') kind = 'circle'; else if (q === 'down') { kind = 'tri'; o.rot = 180; }
          else if (CLIPS[q]) { kind = 'clip'; o.art = CLIPS[q]; } else kind = q;
        }
        if (kind === 'circle' || kind === 'ring') { const d = Math.min(w, Hh); x += (w - d) / 2; Y += (Hh - d) / 2; w = Hh = d; }
        out.push(L.s(kind, x, Y, w, Hh, col, o));
      } else if (op === 'fd') {
        const [x, y, w, h] = a.slice(0, 4).map(num);
        out.push(L.s('fade', x, u(y), w, u(h), 'ink', { dir: a[4] === 'down' ? 'down' : 'up', alpha: 72 }));
      } else if (op === 'M') {
        const [x, y, w, h] = a.slice(0, 4).map(num);
        words('masthead', x, y, w, h, { font: 'head', fit: true, size: 60, caps: true, lead: 0.95, color: colour(a[4]), ...flags(a.slice(5)) });
      } else if (op === 'H' || op === 'D' || op === 'K' || op === 'Q' || op === 'Y' || op === 'O') {
        const [x, y, w, h, size] = a.slice(0, 5).map(num), color = colour(a[5]);
        const key = { H: 'headline', D: 'deck', K: 'kicker', Q: 'quote', Y: 'byline', O: 'caption' }[op];
        const look = {
          H: { font: 'head', lead: 0.98 }, D: { lead: 1.32 }, K: { caps: true, track: 0.14, weight: 700, lead: 1.15 },
          Q: { font: 'head', lead: 1.12 }, Y: { weight: 700, lead: 1.25 }, O: { italic: true, lead: 1.35 }
        }[op];
        words(key, x, y, w, h, { ...look, size, color, ...flags(a.slice(6)) });
      } else if (op === 'L') {
        const [n, x, y, w, h, size] = a.slice(0, 6).map(num);
        words('l' + n, x, y, w, h, { font: 'head', sub: 0.6, lead: 1.04, size, color: colour(a[6]), ...flags(a.slice(7)) });
      } else if (op === 'I') {
        const [x, y, w, h] = a.slice(0, 4).map(num);
        words('issue', x, y, w, h, { size: 2, caps: true, track: 0.12, color: colour(a[4]), ...flags(a.slice(5)) });
      } else if (op === 'J') {
        const [x, y, w, h, cols] = a.slice(0, 5).map(num);
        words('body', x, y, w, h, { size: a[5] ? num(a[5]) : 2.3, cols, gap: 3, lead: 1.45, color: 'auto', squeeze: false });
      } else if (op === 'T') {
        const [x, y, w, h] = a.slice(0, 4).map(num);
        out.push({ ...L.t('toc', x, u(y), w, { size: 4, color: 'auto' }), type: 'toc', h: u(h) });
      } else if (op === 'S') {
        const [x, y, w, h] = a.slice(0, 4).map(num);
        words('steps', x, y, w, h, { size: 2.6, lead: 1.4, color: colour(a[4]) });
      } else if (op === 'N') {
        const [x, y, w, h] = a.slice(0, 4).map(num);
        words('mark', x, y, w, h, { font: 'head', fit: true, size: 80, lead: 1, color: colour(a[4]), align: 'center', text: a.slice(5).join(' ') });
      } else if (op === 'Z') out.push(...L.folio());
      else if (op === 'X') out.push(L.s('barcode', num(a[0]) - 6, u(num(a[1])), 15, 9, 'ink'));
      else throw new Error('unknown part ' + op);
    }
    return out;
  }

  // Adds every design to the magazine's own lists, keyed x_<family>_<c|i><number>
  function register(D) {
    const byKey = {};
    families.forEach(f => [['c', f.covers, D.COVERS], ['i', f.inside, D.INSIDE]].forEach(([k, lines, into]) => lines.forEach((line, n) => {
      // A dash holds the place of a layout that was taken out, so the numbers after it stay the same (magretired.js)
      if (line === '-') return;
      const key = `x_${f.id}_${k}${n}`, name = line.slice(0, line.indexOf(':'));
      into[key] = [name, (L) => build(line, L)];
      byKey[key] = { key, name, family: f.id, cover: k === 'c', line };
    })));
    D.LIBRARY = byKey;
    D.FAMILIES = families;
  }

  return { families, family, build, register };
})();
