/* Makes every slider in Studio behave like one in a professional editor, including sliders made later.
   - the picture is redrawn at most once a frame, so a fast drag stays even
   - grab the knob and it does not jump; press elsewhere and it glides there
   - Shift, or pulling the pointer away from the slider, drags finely
   - it catches gently on its starting value; double-click goes back to it
   - press the number to type an exact one
   The slider stays an ordinary range input, so keyboards and screen readers work as before. */
(() => {
  'use strict';
  const THUMB = 14;
  const isRange = (n) => n instanceof HTMLInputElement && n.type === 'range';
  const proto = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
  const num = (v, d) => (v === '' || v === null || v === undefined || !isFinite(+v) ? d : +v);
  const span = (i) => {
    const min = num(i.min, 0), max = num(i.max, 100), step = i.step === 'any' ? 0 : num(i.step, 1);
    return { min, max, step, size: max - min || 1 };
  };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function round(i, v) {
    const { min, max, step } = span(i);
    if (step) v = min + Math.round((v - min) / step) * step;
    return +clamp(v, min, max).toFixed(6);
  }
  // The filled part of the track runs from zero when a slider goes both ways, otherwise from its start
  function paint(i) {
    const { min, max, size } = span(i), at = (+proto.get.call(i) - min) / size, from = min < 0 && max > 0 ? -min / size : 0;
    i.style.setProperty('--a', (Math.min(at, from) * 100).toFixed(3) + '%');
    i.style.setProperty('--b', (Math.max(at, from) * 100).toFixed(3) + '%');
  }
  function adopt(i) {
    if (i.dataset.pro) return;
    i.dataset.pro = '1';
    i.classList.add('pro');
    const { min, max } = span(i);
    if (i.dataset.home === undefined) i.dataset.home = i.getAttribute('value') ?? proto.get.call(i);
    if (min < 0 && max > 0) i.classList.add('both');
    // Values set by the app move the fill too
    Object.defineProperty(i, 'value', { configurable: true, enumerable: true, get() { return proto.get.call(this); }, set(v) { proto.set.call(this, v); paint(this); } });
    paint(i);
  }
  const adoptAll = (root) => { if (isRange(root)) adopt(root); else if (root.querySelectorAll) root.querySelectorAll('input[type=range]').forEach(adopt); };
  adoptAll(document);
  new MutationObserver((list) => list.forEach(m => m.addedNodes.forEach(adoptAll))).observe(document.documentElement, { childList: true, subtree: true });

  /* ---------------------------------------------------------------- SENDING CHANGES */
  const due = new Set();
  let frame = 0;
  const flush = () => { frame = 0; const all = [...due]; due.clear(); all.forEach(i => i.dispatchEvent(new Event('input', { bubbles: true }))); };
  function set(i, v) {
    v = round(i, v);
    if (v === +proto.get.call(i)) return;
    i.value = v;
    due.add(i);
    if (!frame) frame = requestAnimationFrame(flush);
  }
  const done = (i) => { if (due.delete(i)) i.dispatchEvent(new Event('input', { bubbles: true })); i.dispatchEvent(new Event('change', { bubbles: true })); };
  const gliding = new Map();
  function halt(i) { const g = gliding.get(i); if (g) { cancelAnimationFrame(g); gliding.delete(i); } }
  function glide(i, to, then) {
    halt(i);
    const from = +proto.get.call(i), start = performance.now(), ms = matchMedia('(prefers-reduced-motion: reduce)').matches ? 1 : 140;
    const step = (now) => {
      const t = clamp((now - start) / ms, 0, 1);
      set(i, from + (to - from) * (1 - Math.pow(1 - t, 3)));
      if (t < 1) gliding.set(i, requestAnimationFrame(step));
      else { gliding.delete(i); if (then) then(); }
    };
    gliding.set(i, requestAnimationFrame(step));
  }

  /* ---------------------------------------------------------------- DRAGGING */
  let drag = null;
  const travel = (i) => { const r = i.getBoundingClientRect(); return { r, w: Math.max(1, r.width - THUMB) }; };
  document.addEventListener('pointerdown', (e) => {
    const i = e.target;
    if (!isRange(i) || i.disabled || e.button) return;
    adopt(i);
    halt(i);
    const { min, size } = span(i), { r, w } = travel(i), knob = r.left + THUMB / 2 + (+i.value - min) / size * w;
    const onKnob = Math.abs(e.clientX - knob) <= (e.pointerType === 'touch' ? 24 : 12);
    drag = { i, id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, raw: +i.value, moved: false, touch: e.pointerType === 'touch', onKnob, start: +i.value };
    // A finger may be starting to scroll the panel, so it only takes hold once it moves sideways
    if (drag.touch) return;
    e.preventDefault();
    i.focus({ preventScroll: true });
    i.setPointerCapture(e.pointerId);
    if (!onKnob) {
      drag.raw = min + clamp((e.clientX - r.left - THUMB / 2) / w, 0, 1) * size;
      glide(i, drag.raw);
    }
  }, true);
  document.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const { i } = drag, dx = e.clientX - drag.x;
    if (drag.touch && !drag.moved) {
      if (Math.abs(e.clientX - drag.x0) < 5 || Math.abs(e.clientX - drag.x0) < Math.abs(e.clientY - drag.y)) return;
      i.setPointerCapture(e.pointerId);
    }
    if (!dx && drag.moved) return;
    const { min, max, size } = span(i), { r, w } = travel(i);
    const away = Math.max(0, Math.abs(e.clientY - (r.top + r.height / 2)) - 40);
    const fine = (e.shiftKey ? 0.1 : 1) / (1 + away / 60);
    drag.moved = true;
    halt(i);
    drag.raw = clamp(drag.raw + dx / w * size * fine, min, max);
    drag.x = e.clientX;
    let v = drag.raw;
    const home = +i.dataset.home;
    if (!e.shiftKey && Math.abs(v - home) / size * w < 2.5) v = home;
    set(i, v);
  }, true);
  function release(e) {
    if (!drag || e.pointerId !== drag.id) return;
    const { i, moved, onKnob, touch, x, start } = drag;
    drag = null;
    if (touch && !moved) {
      if (e.type === 'pointercancel' || onKnob) return;
      const { min, size } = span(i), { r, w } = travel(i);
      glide(i, min + clamp((x - r.left - THUMB / 2) / w, 0, 1) * size, () => done(i));
      return;
    }
    const finish = () => { if (+i.value !== start) done(i); };
    if (gliding.has(i)) { const to = round(i, i.value); setTimeout(finish, 180); return to; }
    finish();
  }
  document.addEventListener('pointerup', release, true);
  document.addEventListener('pointercancel', release, true);
  // The browser's own jump-to-pointer must not run as well
  document.addEventListener('mousedown', (e) => { if (isRange(e.target)) e.preventDefault(); }, true);
  document.addEventListener('touchstart', () => {}, { passive: true });

  document.addEventListener('dblclick', (e) => {
    const i = e.target;
    if (!isRange(i) || i.disabled) return;
    halt(i);
    i.value = i.dataset.home;
    done(i);
    due.add(i); flush();
  }, true);
  document.addEventListener('keydown', (e) => {
    const i = e.target;
    if (!isRange(i) || !e.shiftKey) return;
    const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    const { step, size } = span(i);
    set(i, +i.value + d * Math.max(step * 10, size / 20));
    done(i);
  }, true);
  document.addEventListener('input', (e) => { if (isRange(e.target)) paint(e.target); }, true);

  /* ---------------------------------------------------------------- TYPING A NUMBER */
  document.addEventListener('click', (e) => {
    const label = e.target.closest && e.target.closest('.ctl-top .val');
    if (!label || label.querySelector('input')) return;
    const i = label.closest('.ctl').querySelector('input[type=range]');
    if (!i || i.disabled) return;
    e.preventDefault();
    const box = document.createElement('input'), old = [...label.childNodes], { min, max, step } = span(i);
    box.type = 'number'; box.className = 'val-type'; box.min = min; box.max = max; box.step = step || 'any'; box.value = i.value;
    box.setAttribute('aria-label', 'Type a value');
    label.textContent = '';
    label.append(box);
    box.select();
    let closed = false;
    const close = (keep) => {
      if (closed) return;
      closed = true;
      // The app writes the new number into its own element, which must be back first
      label.replaceChildren(...old);
      if (keep && box.value !== '') { i.value = round(i, +box.value); due.add(i); flush(); done(i); }
    };
    box.addEventListener('keydown', (ev) => { ev.stopPropagation(); if (ev.key === 'Enter') close(true); else if (ev.key === 'Escape') close(false); });
    box.addEventListener('blur', () => close(true));
  });
  window.ProSliders = { adopt: adoptAll, paint };
})();
