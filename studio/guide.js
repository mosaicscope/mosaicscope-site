/* Hand-holding. "Where is X" finds any control in the studio, opens the right place and lights it up.
   "Walk me through it" goes one step at a time, in plain words. */
window.StudioGuide = function () {
  const { el, button } = window.StudioPresets;
  const PANELS = { panelAdjust: 'adjust', panelFiltersTool: 'filters', panelMasks: 'masks', panelGlow: 'glow', panelText: 'text', panel3D: 'three', panelMagazine: 'magazine', panelAnimate: 'animate' };
  const NAMES = { adjust: 'Adjust', filters: 'Filters', masks: 'Masks', glow: 'Glow', text: 'Text', three: '3D', magazine: 'Magazine', animate: 'Animate' };
  const clean = (t) => String(t || '').replace(/\s+/g, ' ').trim();
  const label = (n) => clean(n.getAttribute('aria-label') || (n.matches('input,select,textarea') ? (n.labels && n.labels[0] && [...n.labels[0].childNodes].filter(c => c !== n && !(c.matches && c.matches('select,input,textarea'))).map(c => c.textContent).join(' ')) || n.placeholder : n.textContent) || n.title);
  // every button, slider and heading there is right now, with where it lives
  function all() {
    return [...document.querySelectorAll('button, summary, input:not([type=file]):not([type=hidden]), select, textarea')].map(n => {
      const panel = n.closest(Object.keys(PANELS).map(k => '#' + k).join(',')), dlg = n.closest('dialog');
      return { node: n, name: label(n), tool: panel ? PANELS[panel.id] : null, dialog: dlg };
    }).filter(q => q.name && q.name.length < 70 && !q.node.closest('#guideBar, [role=log], .chips'));
  }
  const STOP = /^(where|is|the|how|do|i|can|to|a|an|my|me|show|find|use|tool|button|for|of|on|in|it|add|make|get)$/;
  function find(text) {
    const exact = all().filter(q => q.name.toLowerCase() === text.toLowerCase().trim()); if (exact.length) return exact;
    const words = text.toLowerCase().split(/[^a-z0-9]+/).filter(w => w && !STOP.test(w)).map(w => w.replace(/s$/, '')); if (!words.length) return [];
    const score = (q) => { const n = q.name.toLowerCase(), hit = words.filter(w => n.includes(w)).length; return hit ? hit / words.length * 10 + (n.split(' ').length < 5 ? 2 : 0) - n.length / 80 + (q.node.matches('button,summary') ? 0.5 : 0) : 0; };
    return all().map(q => [score(q), q]).filter(x => x[0] > 4).sort((a, b) => b[0] - a[0]).map(x => x[1]);
  }
  let lit = null;
  const unlight = () => { if (lit) { lit.style.outline = lit.dataset.was || ''; lit.style.outlineOffset = ''; lit = null; } };
  function light(q) {
    unlight();
    document.querySelectorAll('dialog[open]').forEach(d => { if (d !== q.dialog) d.close(); });
    if (q.dialog && !q.dialog.open) q.dialog.showModal();
    if (q.tool) { const tab = document.querySelector('.tool[data-tool="' + q.tool + '"]'); if (tab && tab.getAttribute('aria-expanded') !== 'true') tab.click(); }
    for (let p = q.node.parentElement; p; p = p.parentElement) { if (p.tagName === 'DETAILS') p.open = true; if (p.classList.contains('hidden') && !PANELS[p.id]) p.classList.remove('hidden'); }
    lit = q.node; lit.dataset.was = lit.style.outline; lit.style.outline = '4px solid #ffd21e'; lit.style.outlineOffset = '3px';
    lit.scrollIntoView({ block: 'center' }); try { lit.focus({ preventScroll: true }); } catch (e) { /* not focusable */ }
  }
  function show(text) {
    const q = find(text)[0]; if (!q) return null;
    light(q); setTimeout(unlight, 9000);
    return '"' + q.name + '" is ' + (q.tool ? 'in the ' + NAMES[q.tool] + ' tool on the side' : q.dialog ? 'in the window I just opened' : 'at the top of the screen') + '. I have lit it up in yellow. ' + (q.node.matches('input[type=range]') ? 'Drag it left or right.' : q.node.matches('select') ? 'Tap it and pick one.' : q.node.matches('input,textarea') ? 'Type in it.' : 'Press it.');
  }

  // step by step: [what to say, what to light up]
  const GUIDES = {
    'Make a video': [['Press this to add your videos or photos.', 'Add videos or photos'], ['Add music if you want some. You can skip this.', 'Add music (any format)'], ['Choose the shape: Tall for phones, Wide for YouTube.', 'Shape'], ['Press here and the AI cuts it for you.', 'Make my film'], ['Watch it back.', 'Watch'], ['Happy? Choose where it is going and press this.', 'Make it and post']],
    'Fix a photo': [['Open your photo.', 'Open photo'], ['Move this to make it brighter or darker. Or type "fix my photo" and I will do it all.', 'Exposure'], ['Hold this to compare with the original.', 'Hold for original'], ['Save it.', 'Save photo']],
    'Make a character': [['Pick who to add, for example Woman.', 'Woman'], ['Change their face here.', 'Characters and faces'], ['Keep them for your show.', 'Add the character on screen to the cast']],
    'Start a show': [['Add someone first, for example Woman.', 'Woman'], ['Open My show.', 'My show'], ['Add them to the cast.', 'Add the character on screen to the cast'], ['Press this and an episode is made with your cast.', 'Make the next episode']],
    'Make a magazine': [['Press this and a whole magazine is laid out.', 'Make a whole magazine'], ['Put your own pictures in.', 'Add pictures']],
    'Make a 3D movie': [['One press writes, builds and films it.', 'One-click movie'], ['Or type what you want to see.', 'Type a scene']]
  };
  const bar = el('div'); bar.id = 'guideBar'; bar.setAttribute('role', 'status'); bar.style.cssText = 'position:fixed;left:50%;bottom:12px;transform:translateX(-50%);width:min(440px,94vw);background:#1c1d21;color:#fff;border:2px solid #ffd21e;border-radius:12px;padding:12px;z-index:2147483000;display:none';
  const words = el('p'), row = el('div', 'grid2'); words.style.margin = '0 0 8px';
  let steps = null, at = 0, title = '', inside = null;
  function stop() { unlight(); steps = null; bar.style.display = 'none'; if (bar.matches(':popover-open')) bar.hidePopover(); }
  function step() {
    const [say, what] = steps[at], hits = all().filter(x => x.name === what), q = hits.find(x => x.dialog === inside) || hits[0] || find(what)[0];
    if (q && q.dialog) inside = q.dialog;
    if (q) light(q); else unlight();
    words.textContent = title + ', step ' + (at + 1) + ' of ' + steps.length + ': ' + say + (q ? '' : ' (That button shows up once the step before is done.)');
    bar.style.display = 'block';
    // the top layer, so an open window cannot cover the instructions
    if (bar.showPopover) { bar.popover = 'manual'; if (bar.matches(':popover-open')) bar.hidePopover(); if (q && q.dialog) q.dialog.append(bar); else document.body.append(bar); bar.showPopover(); }
  }
  function walk(name) { if (!GUIDES[name]) return null; steps = GUIDES[name]; title = name; at = 0; inside = null; step(); return 'I will take you through it. Use Next and Back on the yellow box.'; }
  row.append(button('Back', () => { if (at) at--; step(); }, 'btn block'), button('Next', () => { if (!steps) return; if (++at >= steps.length) return stop(); step(); }, 'btn primary block'));
  bar.append(words, row, button('Stop helping', stop, 'btn block'));
  document.body.append(bar);
  return { show, find, walk, stop, names: Object.keys(GUIDES), count: () => all().length };
};
