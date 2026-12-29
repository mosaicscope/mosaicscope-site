/* Search every command (Ctrl+K) and one set of keyboard shortcuts, with their list. */
window.StudioCommands = function (api) {
  'use strict';
  const { el, button, dialog } = window.StudioPresets;
  const text = (n) => (n.getAttribute('aria-label') || n.textContent || n.title || '').replace(/\s+/g, ' ').trim();
  const TOOLS = () => [...document.querySelectorAll('[data-tool]')];
  const KEYS = [
    ['Ctrl + K', 'Search every command'], ['Ctrl + S', 'Save the project'], ['Ctrl + O', 'Open a project'], ['Ctrl + Z', 'Undo'], ['Ctrl + Shift + Z', 'Redo'],
    ['Alt + 1 to 8', 'Switch tool'], ['K', 'Play or stop (Animate)'], [', and .', 'One frame back or forward'], ['M', 'Add a marker'], ['Home', 'Back to the start'],
    ['Space + drag', 'Move around the picture'], ['?', 'This list']
  ];
  function commands() {
    const out = [], seen = new Set();
    const add = (name, where, run) => { const key = where + '>' + name; if (name && name.length < 80 && !seen.has(key)) { seen.add(key); out.push({ name, where, run }); } };
    TOOLS().forEach(t => add(text(t), 'Tool', () => t.click()));
    add('Save project', 'Project', () => api.save()); add('Open a project', 'Project', () => api.open());
    add('Keyboard shortcuts', 'Help', help);
    add('Walkthrough and starter templates', 'Help', () => window.welcome.open());
    const scan = (root, where, show) => {
      root.querySelectorAll('button').forEach(b => { if (!b.closest('#commandDialog') && !b.hasAttribute('data-tool') && b.textContent.trim().length > 1) add(text(b), where, () => { show(); b.click(); }); });
      root.querySelectorAll('select').forEach(s => { if (s.classList.contains('dd') || s.closest('#commandDialog') || s.options.length > 80) return; [...s.options].forEach(o => { if (o.value !== '') add(o.text, text(s) || where, () => { show(); s.value = o.value; s.dispatchEvent(new Event('change', { bubbles: true })); }); }); });
    };
    const panel = document.getElementById('toolPanel');
    [...panel.querySelectorAll(':scope .tool-body, :scope > [id^="panel"]')].forEach(p => {
      const name = (p.id || '').replace(/^panel/, ''), tool = TOOLS().find(t => t.dataset.tool.toLowerCase() === name.toLowerCase() || text(t).toLowerCase() === name.toLowerCase());
      scan(p, tool ? text(tool) : name || 'Panel', () => { if (tool && tool.getAttribute('aria-pressed') !== 'true' && tool.getAttribute('aria-selected') !== 'true') tool.click(); });
    });
    const head = document.querySelector('header'); if (head) scan(head, 'Top bar', () => {});
    return out;
  }
  let box, input, list, found = [], at = 0, pool = [];
  function search() {
    const words = input.value.toLowerCase().split(/\s+/).filter(Boolean);
    found = pool.filter(c => { const s = (c.name + ' ' + c.where).toLowerCase(); return words.every(w => s.includes(w)); }).sort((a, b) => (b.name.toLowerCase().startsWith(words[0] || '') ? 1 : 0) - (a.name.toLowerCase().startsWith(words[0] || '') ? 1 : 0)).slice(0, 12);
    at = 0; draw();
  }
  function draw() {
    list.replaceChildren(...(found.length ? found.map((c, i) => { const b = button(c.name, () => go(i), i === at ? 'btn primary block' : 'btn block'); b.setAttribute('data-keep', ''); b.append(el('span', 'hint', '  ' + c.where)); return b; }) : [el('p', 'hint', 'Nothing matches. Try one word.')]));
  }
  const go = (i) => { const c = found[i]; if (!c) return; box.d.close(); setTimeout(() => c.run(), 30); };
  function open() {
    if (!box) {
      box = dialog('commandDialog', 'Find a command');
      input = el('input', 'field'); input.placeholder = 'Type what you want: marker, beard, save, walk…'; input.setAttribute('aria-label', 'Find a command');
      list = el('div', 'stack'); list.setAttribute('data-keep', '');
      input.addEventListener('input', search);
      input.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : found.length - 1)) % Math.max(1, found.length); draw(); } else if (e.key === 'Enter') { e.preventDefault(); go(at); } });
      box.body.append(input, list);
    }
    pool = commands(); input.value = ''; search(); box.d.showModal(); input.focus();
  }
  let keys;
  function help() {
    if (!keys) { keys = dialog('keysDialog', 'Keyboard shortcuts'); KEYS.forEach(([k, w]) => { const r = el('div', 'row'); r.append(el('kbd', '', k), el('span', '', w)); keys.body.append(r); }); }
    keys.d.showModal();
  }
  window.addEventListener('keydown', (e) => {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || '') || (document.activeElement || {}).isContentEditable;
    const mod = e.ctrlKey || e.metaKey, k = e.key.toLowerCase(), modal = document.querySelector('dialog[open]');
    const take = (fn) => { e.preventDefault(); e.stopPropagation(); fn(); };
    if (mod && k === 'k') return take(() => { if (modal) modal.close(); open(); });
    if (mod && k === 's') return take(api.save);
    if (mod && k === 'o') return take(api.open);
    if (typing || modal || mod) return;
    if (e.altKey && /^[1-8]$/.test(e.key)) return take(() => { const t = TOOLS()[+e.key - 1]; if (t) t.click(); });
    if (e.altKey) return;
    if (e.key === '?') return take(help);
    if (api.animating()) {
      if (k === 'k') return take(api.play);
      if (e.key === ',') return take(() => api.step(-1));
      if (e.key === '.') return take(() => api.step(1));
      if (k === 'm') return take(api.marker);
      if (e.key === 'Home') return take(() => api.step(-1e9));
    }
  }, true);
  const top = button('Search', open); top.title = 'Search every command (Ctrl+K)';
  (document.querySelector('header') || document.body).append(top);
  return { open, help, commands };
};
