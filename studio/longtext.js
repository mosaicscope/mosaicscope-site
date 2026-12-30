/* Long words without freezing the page: they are cut into short lines and parts, worked through a little
   at a time with the screen kept alive, and can be stopped. */
window.StudioLong = (function () {
  'use strict';
  const LINE = 200, PART_LINES = 40, PART_SECONDS = 180, PASTE = 200000, BOX = 6000;
  const el = (tag, cls, text) => { const q = document.createElement(tag); if (cls) q.className = cls; if (text !== undefined) q.textContent = text; return q; };

  // One piece no longer than max: cut at the end of a sentence, else at a comma, else between words
  function cut(text, max) {
    const out = [];
    let rest = String(text).replace(/\s+/g, ' ').trim();
    while (rest.length > max) {
      const head = rest.slice(0, max + 1);
      let at = -1;
      for (const re of [/[.!?…]["”')\]]?\s/g, /[,;:—]\s/g, /\s/g]) {
        let m;
        re.lastIndex = 0;
        while ((m = re.exec(head))) if (m.index + m[0].length <= max + 1) at = m.index + m[0].length;
        if (at > max * 0.3) break;
      }
      if (at <= 0) at = max;
      out.push(rest.slice(0, at).trim());
      rest = rest.slice(at).trim();
    }
    if (rest) out.push(rest);
    return out;
  }
  // A script as short spoken lines: one per written line, long ones cut up
  const lines = (text, max = LINE) => (Array.isArray(text) ? text : String(text).slice(0, PASTE).split('\n')).flatMap(l => cut(l, max));
  // Lines gathered into parts that each fit the timeline
  function parts(list, most = PART_LINES, seconds = PART_SECONDS) {
    const out = [];
    let part = [], time = 0;
    list.forEach(l => {
      const t = String(l).length * 0.075 + 0.5;
      if (part.length && (part.length >= most || time + t > seconds)) { out.push(part); part = []; time = 0; }
      part.push(l); time += t;
    });
    if (part.length) out.push(part);
    return out;
  }

  /* The bar at the bottom: what is happening, and the way to stop or carry on */
  let bar = null;
  function show(text, buttons) {
    if (!bar) { bar = el('div', 'long-bar'); bar.setAttribute('role', 'status'); document.body.append(bar); }
    bar.textContent = '';
    bar.append(el('span', '', text), ...(buttons || []).map(([label, fn]) => { const b = el('button', 'btn small', label); b.type = 'button'; b.addEventListener('click', fn); return b; }));
  }
  const hide = () => { if (bar) { bar.remove(); bar = null; } };

  // Lets the screen draw and clicks land. A hidden tab draws nothing, so a timer answers there
  const breathe = () => new Promise(r => { let done = false; const go = () => { if (!done) { done = true; r(); } }; if (document.hidden) setTimeout(go, 0); else { requestAnimationFrame(() => setTimeout(go, 0)); setTimeout(go, 80); } });
  // Does fn to each item, letting the screen redraw as it goes. Returns false if Stop was pressed.
  async function each(items, fn, name = 'Working') {
    let stop = false, last = performance.now(), shown = false;
    const began = last;
    for (let i = 0; i < items.length; i++) {
      if (stop) { hide(); return false; }
      if (items.length > 3 && (shown || performance.now() - began > 250)) { shown = true; show(name + ' ' + (i + 1) + ' of ' + items.length + '…', [['Stop', () => { stop = true; }]]); }
      await fn(items[i], i);
      if (performance.now() - last > 40) { await breathe(); last = performance.now(); }
    }
    if (shown) hide();
    return !stop;
  }
  // Runs a long script one part at a time: play(lines, index) makes one part
  async function inParts(list, play) {
    const all = parts(list);
    const go = async (i) => {
      hide();
      if (await play(all[i], i, all.length) === false) return;
      if (all.length < 2) return;
      const more = [];
      if (i > 0) more.push(['Back to part ' + i, () => go(i - 1)]);
      if (i + 1 < all.length) more.push(['Make part ' + (i + 2), () => go(i + 1)]);
      more.push(['Done', hide]);
      show('Your script is long, so it is in ' + all.length + ' parts. Part ' + (i + 1) + ' is ready: save it before making the next.', more);
    };
    await go(0);
    return all.length;
  }

  // A paste far too big to work with is cut down before it can freeze anything
  if (typeof document !== 'undefined') document.addEventListener('paste', (ev) => {
    const box = ev.target, text = ev.clipboardData && ev.clipboardData.getData('text');
    if (!text || text.length <= PASTE || !/^(TEXTAREA|INPUT)$/.test(box.tagName)) return;
    ev.preventDefault();
    box.setRangeText(text.slice(0, PASTE), box.selectionStart, box.selectionEnd, 'end');
    box.dispatchEvent(new Event('input', { bubbles: true }));
    show('That paste was very long, so only the first ' + PASTE.toLocaleString() + ' letters were kept.', [['OK', hide]]);
  }, true);

  return { LINE, BOX, PASTE, cut, lines, parts, each, inParts, show, hide, breathe };
})();
