/* A red 2B notebook lying in the other corner of the black sign band from the CD player. Tap it to open Mosaic Office. */
(() => {
  'use strict';
  const band = document.getElementById('studio'); if (!band) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'nbk'; b.setAttribute('aria-label', 'Open Mosaic Office');
  b.title = 'Mosaic Office';
  b.innerHTML = '<svg viewBox="0 0 76 100" aria-hidden="true">' +
    '<rect x="6" y="5" width="66" height="92" rx="3" fill="#e9e4d6"/>' +
    '<rect x="3" y="2" width="66" height="92" rx="3" fill="#a8201f"/>' +
    '<rect x="3" y="2" width="13" height="92" rx="2" fill="#17171a"/>' +
    '<rect x="25" y="20" width="34" height="22" rx="1.5" fill="#f4f0e4"/>' +
    '<path d="M29 36h26" stroke="#9aa6b8" stroke-width="1"/>' +
    '<text x="42" y="33" text-anchor="middle" font-family="Georgia, serif" font-size="11" font-weight="700" fill="#22242a">2B</text></svg>';
  band.append(b);

  b.addEventListener('click', () => { location.href = '/office/'; });
})();
