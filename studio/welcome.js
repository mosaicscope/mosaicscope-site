/* A short first-time walkthrough, starter templates, and installing the studio like an app. */
window.StudioWelcome = function (api) {
  'use strict';
  const { el, button, dialog } = window.StudioPresets, SEEN = 'mosaicWelcomed';
  const STEPS = [
    ['Make something', 'Press a template below, or open your own photo. Nothing you do can break anything: Undo brings it back.'],
    ['Change it', 'The strip on the left holds the tools. Press Ctrl+K, or Search at the top, to find any command by name.'],
    ['Make it move', 'Open Animate, pick a motion, then drag the blocks on the timeline to change when and how fast it happens.'],
    ['Keep it and share it', 'Projects (Ctrl+S) saves your work. Animate, then Save, exports for YouTube, TikTok or Instagram.']
  ];
  const actor = (kind, act, face) => ({ kind, act, body: '', face });
  const TEMPLATES = [
    ['Someone talking to camera', [actor('Woman', 'chat', 3)]],
    ['A walking shot', [actor('Man', 'walk', 1)]],
    ['Two people and a conversation', [actor('Man', 'chat', 5), actor('Woman', 'chat', 9)]]
  ];
  async function use(people) {
    if (!(await api.ready3D())) throw new Error('3D could not start in this browser.');
    const s = window.engine.scene(5);
    s.people = people;
    const bar = document.getElementById('restoreBar'); if (bar) bar.remove();
    await window.engine.movie(s, {});
  }
  let box, at = 0, head, text, next, back;
  function show() { const [h, t] = STEPS[at]; head.textContent = (at + 1) + ' of ' + STEPS.length + ': ' + h; text.textContent = t; back.disabled = !at; next.textContent = at === STEPS.length - 1 ? 'Done' : 'Next'; }
  function open() {
    if (!box) {
      box = dialog('welcomeDialog', 'Welcome to mosaicStudios');
      head = el('h3'); text = el('p');
      back = button('Back', () => { at--; show(); });
      next = button('Next', () => { if (at === STEPS.length - 1) box.d.close(); else { at++; show(); } }, 'btn primary');
      const nav = el('div', 'row'); nav.append(back, next);
      const list = el('div', 'stack'); list.setAttribute('data-keep', '');
      TEMPLATES.forEach(([name, people]) => list.append(button(name, async () => { box.d.close(); api.toast('Building your scene…'); try { await use(people); } catch (e) { api.toast(e.message); } }, 'btn block')));
      box.body.append(head, text, nav, el('h3', '', 'Start from a template'), list);
    }
    at = 0; show(); box.d.showModal();
  }
  let seen = true; try { seen = !!localStorage.getItem(SEEN); localStorage.setItem(SEEN, '1'); } catch (e) { /* private window: skip it */ }
  if (!seen) setTimeout(open, 1500);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  return { open, use };
};
