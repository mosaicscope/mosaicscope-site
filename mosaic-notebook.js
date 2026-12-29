/* A red 2B notebook lying in the other corner of the black sign band from the CD player. Tap it and write; it stays on this device. */
(() => {
  'use strict';
  const band = document.getElementById('studio'); if (!band) return;
  const KEY = 'ms-notebook';
  const b = document.createElement('button'); b.type = 'button'; b.className = 'nbk'; b.setAttribute('aria-label', 'Notebook');
  b.innerHTML = '<svg viewBox="0 0 76 100" aria-hidden="true">' +
    '<rect x="6" y="5" width="66" height="92" rx="3" fill="#e9e4d6"/>' +
    '<rect x="3" y="2" width="66" height="92" rx="3" fill="#a8201f"/>' +
    '<rect x="3" y="2" width="13" height="92" rx="2" fill="#17171a"/>' +
    '<rect x="25" y="20" width="34" height="22" rx="1.5" fill="#f4f0e4"/>' +
    '<path d="M29 36h26" stroke="#9aa6b8" stroke-width="1"/>' +
    '<text x="42" y="33" text-anchor="middle" font-family="Georgia, serif" font-size="11" font-weight="700" fill="#22242a">2B</text></svg>';
  band.append(b);

  const d = document.createElement('dialog'); d.className = 'nbk-book'; d.setAttribute('aria-label', 'Notebook');
  d.innerHTML = '<div class="nbk-bar"><span>2B</span><span class="nbk-said" role="status"></span><button type="button">Close</button></div><textarea spellcheck="true" aria-label="Notebook page"></textarea>';
  document.body.append(d);
  const page = d.querySelector('textarea'), said = d.querySelector('.nbk-said');
  const save = () => { try { localStorage.setItem(KEY, page.value); said.textContent = 'Saved on this device'; } catch (e) { said.textContent = 'Could not save. Copy your writing somewhere safe.'; } };
  let later = 0;
  page.addEventListener('input', () => { said.textContent = ''; clearTimeout(later); later = setTimeout(save, 300); });
  const flush = () => { if (later) { clearTimeout(later); later = 0; save(); } };
  d.addEventListener('close', flush); addEventListener('pagehide', flush);
  // another tab wrote in it
  addEventListener('storage', (e) => { if (e.key === KEY && !later) page.value = e.newValue || ''; });
  d.querySelector('button').addEventListener('click', () => d.close());
  b.addEventListener('click', () => { try { page.value = localStorage.getItem(KEY) || ''; } catch (e) { /* storage blocked */ } said.textContent = ''; d.showModal(); page.focus(); });
})();
