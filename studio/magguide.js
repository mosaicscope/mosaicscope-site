/* Walks you through making a magazine, one step at a time. */
window.StudioMagazineGuide = function (api) {
  'use strict';
  const { el, btn, $, mag, box } = api;
  const open = (id) => { const s = $(id).closest('details') || $(id); s.open = true; s.scrollIntoView({ block: 'start' }); };
  const STEPS = [
    { title: 'Name it', text: 'A short name can be set very large, and the name is how people find you again. One or two words is plenty.', field: true },
    { title: 'Say what it is about', text: 'One clear subject makes every later choice easier. Write it in your own words, or pick a ready idea.', act: 'Tell me your subject', run: () => { const i = $('zineSay'); i.scrollIntoView({ block: 'center' }); i.focus(); } },
    { title: 'Choose a look', text: 'Themes set colours, fonts, photo finish, paper and frame together. The high fashion and through-the-years ones change the cover layout too. Pick one and stay with it for the whole issue.', act: 'Show the themes', run: () => open('magThemeSec') },
    { title: 'Put a picture on the cover', text: 'One strong picture beats several. Leave calm space around the face or object so the name and headline can breathe. A tight, surprising crop is often better than the whole scene.', act: 'Add a picture', run: () => $('magPictures').click() },
    { title: 'Write the cover lines', text: 'Rank them. One story is biggest; the others are clearly smaller. Keep each short, keep lines about the same story together, and make sure every word stands out from the picture behind it. Click any words on the page to change them.', act: 'Show me the cover', run: () => api.cover() },
    { title: 'Plan the pages', text: 'Lay the issue out as small pictures of every page. Follow a busy page with a calm one, and a page of words with a page of pictures, so it keeps its rhythm.', act: 'Make a whole magazine', run: () => $('magIssue').click() },
    { title: 'Contents and story openers', text: 'The contents page should be read in seconds. Open each story with a large picture or large headline, then settle into columns that line up from page to page.', act: 'Go to the contents page', run: () => api.find('contents') },
    { title: 'Check every page', text: 'Magazine cover judges look at the picture, the words, why the story matters now and whether it would stop someone at a newsstand. Look at your cover small: can you still read the name and the main line?', act: 'Check every page', check: true },
    { title: 'Save it', text: 'Save all the pages as a PDF to print or send, or save a web zine that opens in any browser.', act: 'Open saving', run: () => api.save() }
  ];
  let at = 0;
  function show() {
    const s = STEPS[at];
    box.textContent = '';
    const count = el('p', 'hint', 'Step ' + (at + 1) + ' of ' + STEPS.length), title = el('h4', '', s.title), text = el('p', 'hint', s.text), status = el('p', 'hint');
    status.setAttribute('role', 'status');
    box.append(count, title, text);
    if (s.field) {
      const l = el('label', 'fld', 'Magazine name'), i = el('input', 'field');
      i.id = 'magGuideName'; i.type = 'text'; i.maxLength = 40; i.value = mag() ? mag().words.masthead : '';
      i.addEventListener('input', () => { if (!i.value.trim()) return; mag().words.masthead = i.value; mag().named = true; api.paint(); });
      i.addEventListener('change', api.done);
      l.append(i); box.append(l);
    }
    if (s.act) box.append(btn(s.act, () => { if (s.check) status.textContent = api.check(); else s.run(); }, 'btn block'), status);
    const row = el('div', 'row'), back = btn('Back', () => { at--; show(); }), next = btn(at === STEPS.length - 1 ? 'Start again' : 'Next step', () => { at = at === STEPS.length - 1 ? 0 : at + 1; show(); }, 'btn small primary');
    back.disabled = !at;
    row.append(back, next);
    box.append(row);
  }
  return { show };
};
