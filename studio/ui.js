/* A calmer interface: long runs of buttons fold into one dropdown, and every control answers to the
   pointer and keyboard. Nothing is removed; the dropdown presses the original button. */
(function () {
  'use strict';
  const css = document.createElement('style');
  css.textContent = `
  .btn, button.btn, select.field { transition: background-color .15s, border-color .15s, transform .12s, box-shadow .15s; }
  .btn:not(:disabled) { cursor: pointer; }
  .btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 4px 12px rgba(0,0,0,.35); border-color: rgba(255,255,255,.14); }
  .btn:active:not(:disabled) { transform: translateY(0) scale(.97); box-shadow: none; }
  .btn:focus-visible, select.field:focus-visible, summary:focus-visible { outline: 2px solid #7db4ff; outline-offset: 2px; }
  select.field { cursor: pointer; border-radius: 8px; }
  select.field:hover { border-color: rgba(255,255,255,.3); }
  select.dd { margin: 4px 0; }
  .dd-src { display: none !important; }
  dialog[open] { border-radius: 12px; animation: ui-in .16s ease-out; }
  @keyframes ui-in { from { opacity: 0; transform: translateY(8px); } }
  @media (prefers-reduced-motion: reduce) { .btn, select.field { transition: none; } .btn:hover:not(:disabled), .btn:active:not(:disabled) { transform: none; } dialog[open] { animation: none; } }`;
  document.head.append(css);
  const SKIP = 'nav, header, .bar, .rail, .mag-strip, .bigbox-grid, [role=tablist], select, [data-keep]';
  const made = new WeakMap();
  const on = (b) => b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on');
  const label = (b) => b.textContent.trim() || b.getAttribute('aria-label') || '';
  function fold(box) {
    const kids = [...box.children], fits = kids.length >= 6 && !box.closest(SKIP) && kids.every(b => b.tagName === 'BUTTON' && !b.dataset.group && !b.querySelector('img, canvas, svg') && label(b));
    let was = made.get(box);
    if (!fits) { if (was) { was.sel.remove(); box.classList.remove('dd-src'); made.delete(box); } return; }
    const sig = kids.map(b => label(b) + (on(b) ? '*' : '') + (b.disabled ? '-' : '')).join('|');
    if (was && was.sig === sig && was.sel.isConnected) { was.kids = kids; return; }
    if (!was) { was = { sel: document.createElement('select') }; was.sel.className = 'field dd'; was.sel.addEventListener('change', () => { const b = was.kids[+was.sel.value]; if (b) b.click(); if (!was.kids.some(on)) was.sel.value = ''; }); made.set(box, was); }
    was.sig = sig; was.kids = kids;
    let near = box.previousElementSibling; while (near && near.tagName === 'SELECT') near = near.previousElementSibling;
    const title = box.getAttribute('aria-label') || (near && /^H\d$|LEGEND|LABEL/.test(near.tagName) ? near.textContent.trim() : '');
    was.sel.setAttribute('aria-label', title || 'Choose from ' + kids.length + ' options');
    const first = new Option(title ? title + '…' : 'Choose: ' + label(kids[0]) + ', ' + label(kids[1]) + '…', '');
    was.sel.replaceChildren(first, ...kids.map((b, i) => { const o = new Option(label(b), i); o.disabled = b.disabled; o.selected = on(b); return o; }));
    box.classList.add('dd-src'); box.after(was.sel);
  }
  // a tall stack of full-width buttons folds too; the buttons stay where they are, only hidden
  function stacks(panel) {
    const runs = [];
    // wrapper "stacks" are looked through, so buttons added by different parts still count as one run
    let open = null;
    const walk = (box) => [...box.children].forEach(c => {
      if (c.matches('select.dd-stack, input[type=file], .hidden')) return;
      if (c.matches('button.btn.block')) { if (!open) runs.push(open = []); open.push(c); }
      else if (c.matches('.stack')) walk(c);
      else open = null;
    });
    [panel, ...panel.querySelectorAll('.tool-body, details.sec')].forEach(box => { open = null; walk(box); });
    runs.forEach(run => {
      const head = run[0], fits = run.length >= 4 && !head.closest(SKIP);
      let was = made.get(head);
      if (!fits) return;
      const sig = run.map(label).join('|'), tail = run[run.length - 1];
      if (!was) { was = { sel: document.createElement('select') }; was.sel.className = 'field dd dd-stack'; was.sel.setAttribute('aria-label', 'More things to add or make'); was.sel.addEventListener('change', () => { const b = was.kids[+was.sel.value]; was.sel.value = ''; if (b) b.click(); }); made.set(head, was); }
      was.kids = run;
      if (was.sig !== sig || !was.sel.isConnected) { was.sig = sig; was.sel.replaceChildren(new Option('More to add or make (' + run.length + ')…', ''), ...run.map((b, i) => new Option(label(b), i))); }
      run.forEach(b => b.classList.add('dd-src'));
      if (tail.nextElementSibling !== was.sel) tail.after(was.sel);
    });
  }
  let due = 0;
  const sweep = () => { due = 0; document.querySelectorAll('.row, [class*="grid"], .chips').forEach(fold); const panel = document.getElementById('toolPanel'); if (panel) stacks(panel); };
  const soon = () => { if (!due) due = setTimeout(sweep, 30); };
  new MutationObserver(soon).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'disabled'] });
  soon();
})();
