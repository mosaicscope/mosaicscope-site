/* Web zines for the magazine maker: one file that opens in any browser, with turning pages, games and secrets.
   A page keeps its extras in page.fun = { kind, ... } and page.move, plain data so undo covers them.
   Nothing here talks to a server. Votes, letters and found stars stay on the reader's own device. */
window.StudioZine = function (M) {
  'use strict';
  const { D, mag, page, el, btn, select, slider, done, api } = M, $ = (id) => document.getElementById(id);
  const oneLine = (s) => String(s || '').replace(/\s+/g, ' ').trim(), pick = (l) => l[Math.floor(Math.random() * l.length)];

  /* ================================================================ THE READER
     Written into the saved file as it is, so it can only use what is passed in. */
  function reader(Z) {
    const doc = document, body = doc.body, still = matchMedia('(prefers-reduced-motion: reduce)');
    const el = (t, c, s) => { const n = doc.createElement(t); if (c) n.className = c; if (s !== undefined) n.textContent = s; return n; };
    const btn = (s, f, c, label) => { const b = el('button', c || '', s); b.type = 'button'; if (label) b.setAttribute('aria-label', label); b.onclick = f; return b; };
    let store = {};
    try { store = JSON.parse(localStorage.getItem('zine-' + Z.id)) || {}; } catch (e) { /* private window: play without saving */ }
    store.votes = store.votes || {}; store.stars = store.stars || {};
    let kept = true;
    const keep = () => { try { localStorage.setItem('zine-' + Z.id, JSON.stringify(store)); } catch (e) { kept = false; } };
    let at = 0, moving = !still.matches, leaf = null, raf = 0, talking = false, inks = {}, solved = {};
    const P = Z.pages, stars = P.map((p, i) => p.fun && p.fun.kind === 'secret' ? i : -1).filter(i => i >= 0), found = () => stars.filter(i => store.stars[i]).length;

    /* Frame */
    const top = el('header'), name = el('h1', '', Z.title), tools = el('div', 'tools'), stage = el('main'), book = el('div', 'book'), words = el('div', 'sr'), foot = el('footer'), act = el('div', 'act'), nav = el('nav'), where = el('span', 'where'), say = el('p', 'sr'), tally = el('span', 'tally');
    say.setAttribute('role', 'status'); nav.setAttribute('aria-label', 'Pages');
    const tell = (s) => { say.textContent = ''; setTimeout(() => { say.textContent = s; }, 30); };
    const bContents = btn('Contents', () => contents()), bText = btn('Read as text', () => readText()), bListen = btn('Listen', () => listen()), bSound = btn('Sound', () => sound()), bMove = btn('Motion', () => { moving = !moving; bMove.setAttribute('aria-pressed', moving); effects(); });
    bSound.setAttribute('aria-pressed', false); bMove.setAttribute('aria-pressed', moving); bListen.setAttribute('aria-pressed', false);
    tools.append(tally, bContents, bText);
    if ('speechSynthesis' in window) tools.append(bListen);
    if (Z.sound) tools.append(bSound);
    if (P.some(p => p.move)) tools.append(bMove);
    if (navigator.share && /^http/.test(location.protocol)) tools.append(btn('Share', () => navigator.share({ title: Z.title, url: location.href }).catch(() => {})));
    top.append(name, tools);
    const bBack = btn('Back', () => go(at - 1), '', 'Page before'), bNext = btn('Next', () => go(at + 1), 'main', 'Next page');
    nav.append(bBack, where, bNext);
    foot.append(act, nav); stage.append(book, words); body.append(top, stage, foot, say);

    function size() {
      const w = stage.clientWidth - 24, h = stage.clientHeight - 20, k = Math.max(120, Math.min(w, h / Z.ratio));
      book.style.width = Math.floor(k) + 'px'; book.style.height = Math.floor(k * Z.ratio) + 'px';
      effects();
    }

    /* Sheet: one dialog used by every card */
    const sheet = el('dialog'), shut = btn('Close', () => sheet.close());
    body.append(sheet);
    sheet.addEventListener('click', (e) => { if (e.target === sheet) sheet.close(); });
    function open(title, ...kids) {
      const h = el('h2', '', title), box = el('div', 'card');
      h.id = 'sheetTitle'; sheet.setAttribute('aria-labelledby', 'sheetTitle');
      sheet.textContent = ''; box.append(h, ...kids, shut); sheet.append(box);
      if (!sheet.open) sheet.showModal();
      sheet.scrollTop = 0;
      return box;
    }
    const line = (s, c) => el('p', c || '', s);

    function contents() {
      const l = el('ol', 'list');
      P.forEach((p, i) => { const li = el('li'), b = btn((i + 1) + '.  ' + p.name, () => { sheet.close(); go(i); }); if (i === at) b.setAttribute('aria-current', 'page'); li.append(b); l.append(li); });
      open('Contents', l);
    }
    const fill = (box, p) => p.text.forEach(t => box.append(el(t.h ? 'h3' : 'p', '', t.t)));
    function readText() {
      const t = el('div', 'text'), r = el('div', 'row');
      fill(t, P[at]);
      if (!P[at].text.length) t.append(line('This page has no words.'));
      const mv = (d) => { go(at + d); readText(); };
      if (at) r.append(btn('Page before', () => mv(-1)));
      if (at < P.length - 1) r.append(btn('Next page', () => mv(1), 'main'));
      open('Page ' + (at + 1) + ' of ' + P.length, t, r);
    }
    /* Reads aloud and turns the pages by itself */
    function listen() {
      talking = !talking; bListen.setAttribute('aria-pressed', talking);
      if (talking) speak(); else speechSynthesis.cancel();
    }
    let turnSay = 0;
    function speak() {
      speechSynthesis.cancel();
      const mine = ++turnSay, bits = P[at].text.map(t => t.t).join('. ').match(/[^.!?]+[.!?]*/g) || ['Page ' + (at + 1)];
      const say1 = () => {
        if (!talking || mine !== turnSay) return;
        if (!bits.length) { if (at < P.length - 1) go(at + 1); else listen(); return; }
        const u = new SpeechSynthesisUtterance(bits.shift()); u.onend = say1; u.onerror = (e) => { if (mine === turnSay && e.error !== 'interrupted' && e.error !== 'canceled' && talking) listen(); };
        speechSynthesis.speak(u);
      };
      setTimeout(say1, 80);
    }
    /* A soft chord that changes with every page, made on the spot */
    let ac = null, tones = [], vol = null;
    const CH = [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [-5, -1, 2], [2, 5, 9], [0, 7, 11]];
    function chord() { if (ac && tones.length) tones.forEach((o, i) => o.frequency.setTargetAtTime(196 * Math.pow(2, CH[(at + Z.id.length) % CH.length][i] / 12) * (i ? 1 : 0.5), ac.currentTime, 0.6)); }
    function sound() {
      const on = bSound.getAttribute('aria-pressed') !== 'true';
      bSound.setAttribute('aria-pressed', on);
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        vol = ac.createGain(); vol.gain.value = 0;
        const f = ac.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; f.connect(vol); vol.connect(ac.destination);
        tones = [0, 1, 2].map(i => { const o = ac.createOscillator(); o.type = i ? 'triangle' : 'sine'; o.detune.value = i * 4; o.connect(f); o.start(); return o; });
      }
      if (ac.resume) ac.resume();
      chord(); vol.gain.setTargetAtTime(on ? 0.06 : 0, ac.currentTime, 0.5);
    }
    function swish() {
      if (!ac || bSound.getAttribute('aria-pressed') !== 'true') return;
      const n = ac.sampleRate * 0.28, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0), s = ac.createBufferSource(), g = ac.createGain();
      for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.sin(i / n * Math.PI) * 0.5;
      g.gain.value = 0.12; s.buffer = b; s.connect(g); g.connect(ac.destination); s.start();
    }

    /* Pages */
    function makeLeaf(i) {
      const p = P[i], d = el('div', 'leaf' + (p.move ? ' m-' + p.move : '')), im = el('img');
      im.src = p.img; im.draggable = false; im.alt = 'Page ' + (i + 1) + ': ' + p.name; d.append(im);
      p.links.forEach(([n, y, h]) => { if (!P[n]) return; const b = btn('', () => go(n), 'link', 'Go to page ' + (n + 1) + ', ' + P[n].name); b.style.top = y + '%'; b.style.height = h + '%'; b.style.left = p.linkX + '%'; b.style.width = p.linkW + '%'; d.append(b); });
      return d;
    }
    function go(i, first) {
      if (i < 0 || i >= P.length || i === at && !first) return;
      const back = i < at, old = leaf, p = P[i];
      at = i; leaf = makeLeaf(i);
      if (old) {
        old.inert = true; old.setAttribute('aria-hidden', 'true');
        if (still.matches || !moving) old.remove();
        else { const out = back ? leaf : old; book.classList.add('busy'); out.classList.add('t-' + Z.turn, back ? 'in' : 'out'); setTimeout(() => { old.remove(); out.classList.remove('t-' + Z.turn, 'in', 'out'); book.classList.remove('busy'); }, 620); swish(); }
      }
      book.append(leaf);
      if (old && old.isConnected && !back) book.append(old);
      words.textContent = ''; fill(words, p);
      where.textContent = (i + 1) + ' of ' + P.length;
      bBack.disabled = !i; bNext.disabled = i === P.length - 1;
      if (/^http|^file/.test(location.protocol)) try { history.replaceState(null, '', '#' + (i + 1)); } catch (e) { /* not allowed here */ }
      [i - 1, i + 1].forEach(n => { if (P[n]) new Image().src = P[n].img; });
      chord(); extras(); effects();
      if (!first) tell('Page ' + (i + 1) + ', ' + p.name);
      if (talking) speak();
    }

    /* Things that move */
    function effects() {
      cancelAnimationFrame(raf);
      const old = leaf && leaf.querySelector('.sky'); if (old) old.remove();
      book.style.transform = '';
      if (!leaf) return;
      leaf.classList.toggle('stopped', !moving);
      const kind = P[at].move;
      if (!moving || !kind || kind === 'drift' || kind === 'tilt') return;
      const c = el('canvas', 'sky'), x = c.getContext('2d'), W = c.width = book.clientWidth || 300, H = c.height = book.clientHeight || 400, k = W / 400, mine = leaf;
      const N = kind === 'stars' ? 70 : kind === 'rain' ? 90 : 55, bits = Array.from({ length: N }, () => ({ x: Math.random() * W, y: Math.random() * H, z: 0.4 + Math.random(), a: Math.random() * 6.3, c: Z.colors[2 + (Math.random() * 2 | 0)] }));
      leaf.append(c);
      let last = performance.now();
      const step = (t) => {
        if (leaf !== mine || !c.isConnected) return;
        const dt = Math.min(0.05, (t - last) / 1000); last = t;
        x.clearRect(0, 0, W, H);
        bits.forEach(b => {
          b.a += dt * 2 * b.z;
          const sp = { snow: 34, rain: 520, confetti: 90, sparks: -46, stars: 0 }[kind] * b.z * k;
          b.y += sp * dt; if (kind !== 'rain') b.x += Math.sin(b.a) * 14 * k * dt;
          if (b.y > H + 12) { b.y = -12; b.x = Math.random() * W; } if (b.y < -12) { b.y = H + 12; b.x = Math.random() * W; }
          x.globalAlpha = kind === 'stars' ? 0.15 + 0.75 * Math.abs(Math.sin(b.a / 2)) : kind === 'rain' ? 0.35 : kind === 'sparks' ? 0.9 * Math.max(0, b.y / H) : 0.9;
          x.fillStyle = kind === 'confetti' ? b.c : kind === 'sparks' ? '#ffc46b' : '#fff';
          if (kind === 'confetti') { x.save(); x.translate(b.x, b.y); x.rotate(b.a); x.fillRect(-4 * k * b.z, -2 * k, 8 * k * b.z, 4 * k * Math.cos(b.a)); x.restore(); }
          else if (kind === 'rain') x.fillRect(b.x, b.y, 1.2 * k, 14 * k * b.z);
          else { x.beginPath(); x.arc(b.x, b.y, (kind === 'snow' ? 2.4 : 1.5) * b.z * k, 0, 7); x.fill(); }
        });
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }
    book.addEventListener('pointermove', (e) => {
      if (!moving || P[at].move !== 'tilt' || e.pointerType === 'touch') return;
      const r = stage.getBoundingClientRect(), a = (e.clientX - r.left) / r.width - 0.5, b = (e.clientY - r.top) / r.height - 0.5;
      book.style.transform = 'rotateY(' + a * 16 + 'deg) rotateX(' + -b * 12 + 'deg)';
    });
    book.addEventListener('pointerleave', () => { book.style.transform = ''; });

    /* Games. Each one also works from the keyboard, and each can be skipped */
    const listOf = (a, f) => { const d = el('div', 'answers'); a.forEach((s, i) => d.append(f(s, i))); return d; };
    function count() { tally.textContent = stars.length ? 'Stars ' + found() + ' of ' + stars.length : ''; }
    function party() {
      if (still.matches || !moving || !leaf) return;
      for (let i = 0; i < 40; i++) { const s = el('i', 'bit'); s.style.cssText = 'left:' + Math.random() * 100 + '%;background:' + Z.colors[2 + i % 2] + ';animation-delay:' + Math.random() * 0.4 + 's'; leaf.append(s); setTimeout(() => s.remove(), 2400); }
    }
    const GAMES = {
      vote(f, n) {
        act.append(btn('Vote', () => show(), 'main'));
        const show = () => {
          const mine = store.votes[n], out = line(mine === undefined ? '' : 'You picked “' + f.a[mine] + '”.' + (kept ? ' It is remembered on this device.' : ''), 'soft');
          out.setAttribute('role', 'status');
          open(f.q, listOf(f.a, (s, i) => { const b = btn(s, () => { store.votes[n] = i; keep(); show(); }); b.setAttribute('aria-pressed', mine === i); return b; }), out);
        };
      },
      quiz(f) {
        act.append(btn('Quick quiz', () => {
          const out = line('', 'soft'); out.setAttribute('role', 'status');
          open(f.q, listOf(f.a, (s, i) => btn(s, (e) => { const ok = i === f.right; out.textContent = ok ? 'Yes, that is right.' : 'Not that one. Try again.'; e.currentTarget.setAttribute('data-r', ok ? 'yes' : 'no'); if (ok) party(); })), out);
        }, 'main'));
      },
      path(f) {
        act.append(btn('Choose what happens', () => open(f.q, listOf(f.a, (s, i) => btn(s, () => { sheet.close(); go(Math.min(P.length, Math.max(1, f.to[i])) - 1); }))), 'main'));
      },
      fortune(f) {
        act.append(btn('Tell my fortune', () => {
          const out = el('p', 'big'), roll = () => { let s = out.textContent; while (s === out.textContent && f.a.length > 1 || !s) s = f.a[Math.random() * f.a.length | 0]; out.textContent = s; };
          out.setAttribute('role', 'status'); roll();
          open('Your fortune', out, btn('Another one', roll, 'main'));
        }, 'main'));
      },
      secret(f, n) {
        const b = btn('★', () => { const isNew = !store.stars[n]; store.stars[n] = 1; keep(); count(); b.classList.add('got'); if (isNew) party(); open('You found a star', line(f.msg, 'big'), line(found() === stars.length ? 'That is all of them.' : (stars.length - found()) + ' still hidden.', 'soft')); }, 'star' + (store.stars[n] ? ' got' : ''), 'Hidden star');
        b.style.left = f.x + '%'; b.style.top = f.y + '%'; leaf.append(b);
      },
      scratch(f, n) {
        if (solved[n]) return;
        const c = el('canvas', 'foil'), x = c.getContext('2d', { willReadFrequently: true }), W = c.width = 300, H = c.height = Math.round(300 * Z.ratio), mine = leaf;
        x.fillStyle = Z.colors[2]; x.fillRect(0, 0, W, H);
        x.strokeStyle = Z.colors[3]; x.globalAlpha = 0.35; x.lineWidth = 5; for (let i = -H; i < W; i += 18) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + H, H); x.stroke(); } x.globalAlpha = 1;
        x.fillStyle = Z.light; x.fillRect(35, H / 2 - 24, W - 70, 48); x.fillStyle = Z.dark; x.font = '700 20px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('Scratch me', W / 2, H / 2);
        x.globalCompositeOperation = 'destination-out'; x.lineWidth = 44; x.lineCap = 'round';
        const end = () => { solved[n] = 1; c.remove(); if (leaf === mine) { act.textContent = ''; party(); } };
        let p = null;
        const spot = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H]; };
        c.onpointerdown = (e) => { e.stopPropagation(); try { c.setPointerCapture(e.pointerId); } catch (q) { /* fine without */ } p = spot(e); };
        c.onpointermove = (e) => { if (!p) return; const q = spot(e); x.beginPath(); x.moveTo(p[0], p[1]); x.lineTo(q[0] + 0.1, q[1]); x.stroke(); p = q; };
        c.onpointerup = c.onpointercancel = (e) => { e.stopPropagation(); p = null; const d = x.getImageData(0, 0, W, H).data; let k = 0; for (let i = 3; i < d.length; i += 160) if (!d[i]) k++; if (k / (d.length / 160) > 0.5) end(); };
        leaf.append(c); act.append(btn('Show the page', end));
      },
      puzzle(f, n) {
        if (solved[n]) return;
        const C = 3, R = Z.ratio > 1.2 ? 4 : 3, box = el('div', 'tiles'), order = Array.from({ length: C * R }, (_, i) => i), mine = leaf;
        do { for (let i = order.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [order[i], order[j]] = [order[j], order[i]]; } } while (order.every((v, i) => v === i));
        box.style.gridTemplateColumns = 'repeat(' + C + ',1fr)';
        let held = -1;
        const end = (won) => { solved[n] = 1; box.remove(); if (leaf === mine) { act.textContent = ''; if (won) { party(); tell('Puzzle solved'); } } };
        const tiles = order.map((_, i) => btn('', () => {
          if (held < 0) { held = i; paint(); return; }
          [order[i], order[held]] = [order[held], order[i]]; held = -1; paint();
          if (order.every((v, q) => v === q)) end(true);
        }));
        const paint = () => tiles.forEach((b, i) => { const v = order[i]; b.style.backgroundImage = 'url(' + P[n].img + ')'; b.style.backgroundSize = C * 100 + '% ' + R * 100 + '%'; b.style.backgroundPosition = (v % C) / (C - 1) * 100 + '% ' + Math.floor(v / C) / (R - 1) * 100 + '%'; b.setAttribute('aria-label', 'Place ' + (i + 1) + ', holds piece ' + (v + 1)); b.setAttribute('aria-pressed', held === i); });
        paint(); box.append(...tiles); leaf.append(box);
        act.append(el('span', '', 'Tap two pieces to swap them'), btn('Solve it for me', () => end(false)));
      },
      draw(f, n) {
        let c = inks[n], pen = Z.colors[2], p = null;
        if (!c) { c = inks[n] = el('canvas', 'ink'); c.width = 900; c.height = Math.round(900 * Z.ratio); }
        const x = c.getContext('2d'), spot = (e) => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * c.width, (e.clientY - r.top) / r.height * c.height]; };
        c.onpointerdown = (e) => { e.stopPropagation(); try { c.setPointerCapture(e.pointerId); } catch (q) { /* fine without */ } p = spot(e); dot(p, p); };
        const dot = (a, b) => { x.strokeStyle = pen; x.lineWidth = 11; x.lineCap = 'round'; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0] + 0.1, b[1]); x.stroke(); };
        c.onpointermove = (e) => { if (p) { const q = spot(e); dot(p, q); p = q; } };
        c.onpointerup = c.onpointercancel = (e) => { e.stopPropagation(); p = null; };
        const start = () => {
          leaf.append(c); act.textContent = '';
          [[Z.colors[2], 'Main colour'], [Z.colors[3], 'Second colour'], [Z.dark, 'Dark'], [Z.light, 'Light']].forEach(([v, s]) => { const b = btn('', () => { pen = v; act.querySelectorAll('.dot').forEach(q => q.setAttribute('aria-pressed', q === b)); }, 'dot', s + ' pen'); b.style.background = v; b.setAttribute('aria-pressed', v === pen); act.append(b); });
          act.append(btn('Wipe', () => x.clearRect(0, 0, c.width, c.height)), btn('Save picture', () => {
            const o = el('canvas'), y = o.getContext('2d'); o.width = c.width; o.height = c.height; y.drawImage(leaf.querySelector('img'), 0, 0, o.width, o.height); y.drawImage(c, 0, 0);
            o.toBlob(b => save(b, 'my-page.png'), 'image/png');
          }));
        };
        act.append(btn('Draw on this page', start, 'main'));
      },
      words(f, n) {
        const skip = 'that this with from they them your have what were will when then into only every about there their would could been than page words picture pictures'.split(' ');
        const W = [...new Set(P[n].text.map(t => t.t).join(' ').toUpperCase().split(/[^A-Z]+/))].filter(w => w.length > 3 && w.length < 9 && !skip.includes(w.toLowerCase())).slice(0, 40).sort(() => Math.random() - 0.5).slice(0, 6), S = 9;
        if (W.length < 3) return;
        const g = Array(S * S).fill(''), put = [];
        W.sort((a, b) => b.length - a.length).forEach(w => { for (let t = 0; t < 200; t++) { const [dx, dy] = [[1, 0], [0, 1], [1, 1]][Math.random() * 3 | 0], x = Math.random() * (S - dx * (w.length - 1)) | 0, y = Math.random() * (S - dy * (w.length - 1)) | 0, c = [...w].map((q, i) => (y + dy * i) * S + x + dx * i); if (c.every((q, i) => !g[q] || g[q] === w[i])) { c.forEach((q, i) => { g[q] = w[i]; }); put.push({ w, c }); return; } } });
        for (let i = 0; i < g.length; i++) if (!g[i]) g[i] = String.fromCharCode(65 + Math.random() * 26 | 0);
        act.append(btn('Word search', () => {
          const box = el('div', 'grid'), names = el('p', 'words'), out = line('Tap the first letter of a word, then the last.', 'soft'); out.setAttribute('role', 'status');
          let from = -1;
          const mark = (q) => { q.got = 1; q.c.forEach(i => cells[i].classList.add('got')); names.querySelectorAll('span')[put.indexOf(q)].className = 'got'; if (put.every(z => z.got)) { out.textContent = 'You found every word.'; } };
          const cells = g.map((s, i) => { const b = btn(s, () => {
            if (from < 0) { from = i; b.setAttribute('aria-pressed', true); return; }
            const hit = put.find(q => { const a = q.c[0], z = q.c[q.c.length - 1]; return a === from && z === i || a === i && z === from; });
            cells[from].setAttribute('aria-pressed', false); from = -1;
            if (hit) { out.textContent = 'Found ' + hit.w; mark(hit); } else out.textContent = 'Not a word from the list. Keep looking.';
          }, '', s + ', row ' + ((i / S | 0) + 1) + ', column ' + (i % S + 1)); b.setAttribute('aria-pressed', false); return b; });
          box.append(...cells); put.forEach(q => names.append(el('span', '', q.w), ' '));
          open('Word search', names, box, out, btn('Show me', () => put.forEach(mark)));
          put.filter(q => q.got).forEach(mark);
        }, 'main'));
      },
      letter() {
        const L = store.letter, due = L && Date.now() >= L.open, day = (t) => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' });
        act.append(btn(due ? 'Your letter has arrived' : 'Write to future you', () => {
          if (store.letter) {
            const l = store.letter, ready = Date.now() >= l.open;
            open(ready ? 'A letter from you' : 'Your letter is sealed', line(ready ? l.text : 'It opens on ' + day(l.open) + ', on this device.', ready ? 'big' : ''), btn(ready ? 'Write a new one' : 'Throw it away', () => { delete store.letter; keep(); sheet.close(); extras(); }));
            return;
          }
          const ta = el('textarea'), a = el('label', '', 'Dear future me'), s = el('select'), b = el('label', '', 'Open it in'), out = line('', 'soft'); out.setAttribute('role', 'status');
          ta.rows = 5; a.append(ta); [['1', 'One month'], ['12', 'One year'], ['60', 'Five years']].forEach(([v, t]) => { const o = el('option', '', t); o.value = v; s.append(o); }); s.value = '12'; b.append(s);
          const when = () => { const d = new Date(); d.setMonth(d.getMonth() + +s.value); return d; };
          open('Write to future you', a, b, line('A sealed letter waits in this browser, on this device. If the browser’s data is cleared, it is gone. A calendar file is safer.', 'soft'),
            btn('Seal it here', () => { if (!ta.value.trim()) { out.textContent = 'Write something first.'; return; } store.letter = { text: ta.value, open: +when() }; keep(); if (!kept) { out.textContent = 'This browser will not keep letters. Use the calendar file.'; return; } sheet.close(); extras(); tell('Letter sealed'); }, 'main'),
            btn('Save a calendar file', () => {
              if (!ta.value.trim()) { out.textContent = 'Write something first.'; return; }
              const d = when(), p2 = (v) => String(v).padStart(2, '0'), ymd = (q) => q.getFullYear() + p2(q.getMonth() + 1) + p2(q.getDate()), esc = (q) => q.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
              const fold = (q) => { let o = '', k = 0; for (const ch of q) { const z = new TextEncoder().encode(ch).length; if (k + z > 72) { o += '\r\n '; k = 1; } o += ch; k += z; } return o; };
              save(new Blob([['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//zine//EN', 'BEGIN:VEVENT', 'UID:' + Date.now() + '@zine', 'DTSTAMP:' + new Date().toISOString().replace(/[-:]|\.\d+/g, ''), 'DTSTART;VALUE=DATE:' + ymd(d), 'SUMMARY:A letter from past you', 'DESCRIPTION:' + esc(ta.value), 'END:VEVENT', 'END:VCALENDAR', ''].map(fold).join('\r\n')], { type: 'text/calendar' }), 'letter-to-me.ics');
              out.textContent = 'Saved. Open the file to add it to your calendar.';
            }), out);
        }, 'main'));
      }
    };
    function save(blob, file) { const a = el('a'); a.href = URL.createObjectURL(blob); a.download = file; body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
    function extras() { act.textContent = ''; count(); const f = P[at].fun; if (f && GAMES[f.kind]) GAMES[f.kind](f, at); }

    /* Swipe, tap the edges, keys */
    let down = null;
    book.addEventListener('pointerdown', (e) => { down = e.target.closest('button,canvas.foil,canvas.ink') ? null : [e.clientX, e.clientY]; });
    addEventListener('pointerup', (e) => {
      if (!down) return;
      const dx = e.clientX - down[0], dy = e.clientY - down[1], r = book.getBoundingClientRect(); down = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(at + (dx < 0 ? 1 : -1));
      else if (Math.abs(dx) + Math.abs(dy) < 8) { const q = (e.clientX - r.left) / r.width; if (q > 0.75) go(at + 1); else if (q < 0.25) go(at - 1); }
    });
    addEventListener('pointercancel', () => { down = null; });
    addEventListener('keydown', (e) => {
      if (sheet.open || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'ArrowRight' || e.key === 'PageDown') { go(at + 1); e.preventDefault(); } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { go(at - 1); e.preventDefault(); } else if (e.key === 'Home') go(0); else if (e.key === 'End') go(P.length - 1);
    });
    addEventListener('beforeprint', () => { const d = el('div', 'print'); P.forEach(p => { const i = el('img'); i.src = p.img; i.alt = ''; d.append(i); }); body.append(d); });
    addEventListener('afterprint', () => { doc.querySelectorAll('.print').forEach(d => d.remove()); });
    addEventListener('resize', size);
    addEventListener('hashchange', () => go((parseInt(location.hash.slice(1), 10) || 1) - 1));
    go(Math.min(P.length, Math.max(1, Z.start || parseInt(location.hash.slice(1), 10) || 1)) - 1, true);
    size();
    new ResizeObserver(size).observe(stage);
  }

  const CSS = `*{box-sizing:border-box;margin:0}html,body{height:100%}body{display:flex;flex-direction:column;height:100dvh;background:var(--d);color:var(--l);font:16px/1.45 system-ui,sans-serif;overflow:hidden}
header,footer{flex:none;padding:8px 12px}header{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;justify-content:space-between}h1{font-size:17px;min-width:0;overflow-wrap:anywhere}.tools,.act,nav,.row{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
button,select,textarea{font:inherit;color:inherit}button{min-height:44px;padding:6px 14px;border:1px solid currentColor;border-radius:8px;background:none;cursor:pointer}button:disabled{opacity:.4;cursor:default}button.main,button[aria-pressed=true],button[aria-current]{background:var(--l);color:var(--d);border-color:var(--l)}
:focus-visible{outline:3px solid #fff;outline-offset:1px;box-shadow:0 0 0 6px #000}
main{flex:1;min-height:0;display:grid;place-items:center;perspective:1800px;overflow:hidden}.book{position:relative;transition:transform .2s;touch-action:pan-y;user-select:none;-webkit-user-select:none}
.leaf{position:absolute;inset:0;overflow:hidden;background:var(--p);box-shadow:0 6px 30px #0008;transform-origin:0 50%}.leaf>img{display:block;width:100%;height:100%}
.busy{pointer-events:none}.leaf.out,.leaf.in{animation-duration:.6s;animation-timing-function:ease-in-out;animation-fill-mode:both;z-index:3}.leaf.in{animation-direction:reverse}
.t-turn{animation-name:turn}.t-slide{animation-name:slide}.t-melt{animation-name:melt}.t-throw{animation-name:throw}
@keyframes turn{to{transform:rotateY(-110deg)}}@keyframes slide{to{transform:translateX(-110%)}}@keyframes melt{to{opacity:0;filter:blur(14px);transform:scale(1.1)}}@keyframes throw{to{transform:translate(90%,-120%) rotate(70deg);opacity:0}}
.m-drift>img{animation:drift 16s ease-in-out infinite alternate}@keyframes drift{to{transform:scale(1.09)}}.stopped>img{animation:none}
.sky,.foil,.ink,.tiles{position:absolute;inset:0;width:100%;height:100%}.sky{pointer-events:none}.foil,.ink{touch-action:none;cursor:crosshair}
.link{position:absolute;border:0;border-radius:4px;min-height:0;padding:0}.link:hover{background:#8883}
.star{position:absolute;transform:translate(-50%,-50%);width:44px;padding:0;border:0;color:#fff;font-size:24px;line-height:1;opacity:.5;text-shadow:0 0 3px #000}.star:hover,.star:focus-visible,.star.got{opacity:1}.star.got{color:#ffd84a}
.tiles{display:grid;background:var(--d);gap:2px}.tiles button{border:0;border-radius:0;min-height:0;padding:0;background-color:var(--p)}.tiles button[aria-pressed=true]{outline:4px solid #fff;outline-offset:-6px;box-shadow:inset 0 0 0 10px #000}
.bit{position:absolute;top:-4%;width:9px;height:14px;animation:fall 1.9s ease-in both;pointer-events:none}@keyframes fall{to{transform:translateY(120vh) rotate(700deg)}}
footer{display:grid;gap:8px;justify-items:center;padding-bottom:max(10px,env(safe-area-inset-bottom))}.act{justify-content:center}.act:empty{display:none}.where{min-width:76px;text-align:center}.dot{width:44px;padding:0;border-radius:50%;border:2px solid var(--l)}.dot[aria-pressed=true]{outline:3px solid var(--l);outline-offset:2px}
dialog{margin:auto;width:min(480px,calc(100vw - 20px));max-height:calc(100dvh - 20px);overflow:auto;border:0;border-radius:14px;padding:0;background:var(--l);color:var(--d)}dialog::backdrop{background:#000a}.card{display:grid;gap:14px;padding:22px}dialog button.main,dialog button[aria-pressed=true],dialog button[aria-current]{background:var(--d);color:var(--l);border-color:var(--d)}h2{font-size:23px;line-height:1.2;overflow-wrap:anywhere}
.big{font-size:20px;white-space:pre-line;overflow-wrap:anywhere}.answers,.list,.text{display:grid;gap:8px;padding:0;list-style:none}.answers button,.list button{width:100%;text-align:left}.text{font-size:18px;line-height:1.6}.text h3{font-size:20px;line-height:1.3;margin-top:8px}.answers [data-r=yes]::after{content:" ✓"}.answers [data-r=no]{text-decoration:line-through}
label{display:grid;gap:4px}textarea,select{width:100%;min-height:44px;padding:8px;border:1px solid currentColor;border-radius:8px;background:none}option{color:#000;background:#fff}
.grid{display:grid;grid-template-columns:repeat(9,1fr);gap:2px}.grid button{padding:0;min-height:0;aspect-ratio:1;border-radius:4px;border-color:transparent;font-weight:600}.grid .got{text-decoration:underline;outline:2px solid currentColor;outline-offset:-2px}.words span{display:inline-block;margin-right:8px}.words .got{text-decoration:line-through}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:pre-line}.print{display:none}
@media(max-width:600px){header{padding:6px 8px}h1{width:100%;font-size:15px}.tools{gap:4px}.tools button{padding:4px 9px;font-size:14px}footer{gap:6px;padding-top:4px}}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
@media print{body{display:block;height:auto;overflow:visible;background:none}body>*{display:none!important}.print{display:block!important}.print img{display:block;max-width:100%;max-height:98vh;margin:auto;break-after:page}}`;

  /* ================================================================ MAKING THE FILE */
  const lum = (h) => [1, 3, 5].reduce((s, i, k) => s + parseInt(h.slice(i, i + 2), 16) * [0.3, 0.59, 0.11][k], 0);
  const nameOf = (p, i) => i === 0 ? 'Cover' : oneLine(p.words.headline).slice(0, 70) || M.nameOf(p.layout);
  async function makeFile(W, start) {
    const m = mag(), out = [], [a, b] = [m.colors[0], m.colors[1]].sort((x, y) => lum(y) - lum(x)), web = m.web || {};
    await M.renderPages(m.pages, 'image/jpeg', (bytes, i, c, links) => {
      let s = ''; for (let k = 0; k < bytes.length; k += 32768) s += String.fromCharCode.apply(null, bytes.subarray(k, k + 32768));
      const p = m.pages[i], H = M.height(), toc = p.items.find(t => t.type === 'toc');
      out.push({ img: 'data:image/jpeg;base64,' + btoa(s), name: nameOf(p, i), text: M.readable(p), fun: p.fun || null, move: p.move || '', links: links.map(([n, y, h]) => [n, y / H * 100, h / H * 100]), linkX: toc ? toc.x : 0, linkW: toc ? toc.w : 0 });
    }, W);
    m.webId = m.webId || Math.random().toString(36).slice(2, 10);
    const Z = { id: m.webId, title: oneLine(m.words.masthead) || 'My zine', colors: m.colors, light: a, dark: b, ratio: M.height() / 100, turn: web.turn || 'turn', sound: web.sound !== false, start, pages: out };
    const json = JSON.stringify(Z).replace(/</g, '\\u003c').replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029'), safe = (s) => s.replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
    return `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<title>${safe(Z.title)}</title>\n<style>:root{--l:${a};--d:${b};--p:${m.colors[0]}}\n${CSS}</style>\n</head>\n<body>\n<noscript>This zine needs JavaScript to turn its pages.</noscript>\n<script>(${reader.toString()})(${json})</script>\n</body>\n</html>`;
  }
  let busy = false;
  const working = async (fn) => {
    if (busy) return;
    busy = true; M.closeEditor();
    const bs = ['zineTry', 'zineSave', 'zineFold'].map($), out = $('zineStatus');
    bs.forEach(b => { b.disabled = true; }); out.textContent = 'Making your pages…';
    try { out.textContent = await fn(); } catch (err) { out.textContent = 'That did not work: ' + ((err && err.message) || err); }
    bs.forEach(b => { b.disabled = false; }); busy = false;
  };
  $('zineTry').addEventListener('click', () => working(async () => {
    const html = await makeFile(1000, mag().cur + 1), f = el('iframe'), dlg = $('zineDialog');
    // The preview is shut in its own box, so it cannot touch the studio
    f.setAttribute('sandbox', 'allow-scripts allow-downloads'); f.title = 'Your web zine'; f.srcdoc = html;
    $('zineFrame').textContent = ''; $('zineFrame').append(f); dlg.showModal(); f.addEventListener('load', () => f.focus());
    return '';
  }));
  $('zineClose').addEventListener('click', () => $('zineDialog').close());
  $('zineDialog').addEventListener('close', () => { $('zineFrame').textContent = ''; $('zineTry').focus(); });
  $('zineSave').addEventListener('click', () => working(async () => {
    const blob = new Blob([await makeFile(1400)], { type: 'text/html' });
    api.downloadBlob(blob, M.fileName() + '-web-zine.html');
    return 'Saved, ' + (blob.size / 1048576).toFixed(1) + ' MB. Open it, send it, or upload it to any website.';
  }));
  /* One sheet that folds into eight little pages. Going round the sheet, the leaves are 1-2, 3-4, 5-6 and 7-8. */
  $('zineFold').addEventListener('click', () => working(async () => {
    const all = mag().pages, list = all.length > 8 ? [...all.slice(0, 7), all[all.length - 1]] : all, S = el('canvas'), x = S.getContext('2d'), w = 877, h = 1240;
    S.width = w * 4; S.height = h * 2; x.fillStyle = '#fff'; x.fillRect(0, 0, S.width, S.height);
    const spot = [[3, 1], [3, 0], [2, 0], [1, 0], [0, 0], [0, 1], [1, 1], [2, 1]];
    await M.renderPages(list, 'image/jpeg', (b, i, c) => {
      const [cx, cy] = spot[i === list.length - 1 && list.length > 1 ? 7 : i], k = Math.min(w / c.width, h / c.height) * 0.95;
      x.save(); x.translate((cx + 0.5) * w, (cy + 0.5) * h); if (!cy) x.rotate(Math.PI); x.drawImage(c, -c.width * k / 2, -c.height * k / 2, c.width * k, c.height * k); x.restore();
    }, 1000);
    x.strokeStyle = '#666'; x.lineWidth = 3; x.setLineDash([22, 16]); x.beginPath(); x.moveTo(w, h); x.lineTo(w * 3, h); x.stroke();
    api.downloadBlob(M.pdf([await M.bytes(S, 'image/jpeg', 0.92)], S.width, S.height, [841.89, 595.28]), M.fileName() + '-pocket-zine.pdf');
    return 'Saved. Print it on one side of A4 at actual size, fold it into eight, cut the dashed line, then fold it into a booklet.';
  }));

  /* ================================================================ GAMES IN THE PANEL */
  const KINDS = [['', 'Nothing'], ['secret', 'Hidden star'], ['scratch', 'Scratch to reveal'], ['puzzle', 'Swap puzzle'], ['vote', 'Vote'], ['quiz', 'Quiz'], ['path', 'Choose what happens'], ['fortune', 'Fortune teller'], ['words', 'Word search'], ['draw', 'Draw on the page'], ['letter', 'Letter to future you']];
  const ABOUT = { secret: 'Readers hunt for a faint star. Tapping it shows your message.', scratch: 'The page starts covered. Readers rub it away.', puzzle: 'The page starts in pieces.', vote: 'The reader’s choice stays on their own device. You will not see results.', quiz: 'Readers can try until they get it.', path: 'Each answer jumps to a page you choose.', fortune: 'Shows one of your lines at random.', words: 'Made from the words on this page. It needs at least three longer words.', draw: 'Readers draw on the page and can save the picture.', letter: 'Readers write a letter that opens later, or save it to their calendar.' };
  const MOVES = [['', 'Still'], ['drift', 'Slow zoom'], ['tilt', 'Tilts with the mouse'], ['stars', 'Twinkling stars'], ['snow', 'Snow'], ['rain', 'Rain'], ['sparks', 'Sparks'], ['confetti', 'Confetti']];
  function starter(kind, n) {
    const m = mag(), t = D.TOPICS[m.topic], heads = t.feats.map(f => f[0]), others = Object.keys(D.TOPICS).filter(k => k !== m.topic).flatMap(k => D.TOPICS[k].feats.map(f => f[0]));
    if (kind === 'secret') return { kind, msg: oneLine(t.declare || t.quote), x: 12 + Math.round(Math.random() * 76), y: 14 + Math.round(Math.random() * 70) };
    if (kind === 'vote') return { kind, q: 'What should come first?', a: (t.promises || heads).slice(0, 3) };
    if (kind === 'quiz') {
      // Asks about a headline that really is in the zine
      const real = m.pages.filter((p, i) => i && oneLine(p.words.headline)).map(p => oneLine(p.words.headline)), yes = pick(real.length ? real : heads), a = others.filter(o => !real.includes(o)).sort(() => Math.random() - 0.5).slice(0, 2), right = Math.floor(Math.random() * 3);
      a.splice(right, 0, yes);
      return { kind, q: 'Which of these is a page in this zine?', a, right };
    }
    if (kind === 'path') return { kind, q: 'Where do you want to go?', a: ['Straight on', 'Somewhere else'], to: [Math.min(m.pages.length, n + 2), Math.max(1, m.pages.length - 1)] };
    if (kind === 'fortune') return { kind, a: [t.quote, t.declare, ...t.feats.map(f => f[1])].filter(Boolean).map(oneLine).slice(0, 6) };
    return { kind };
  }
  function panel() {
    const box = $('zineFun'), pg = page(), m = mag();
    if (box.contains(document.activeElement) && document.activeElement.matches('textarea,input')) return;
    const was = box.contains(document.activeElement) && document.activeElement.dataset.keep;
    box.textContent = '';
    const s = select('Game on this page', KINDS, () => pg.fun ? pg.fun.kind : '', v => { pg.fun = v ? starter(v, m.cur) : null; });
    s.querySelector('select').dataset.keep = 'g'; box.append(s);
    const f = pg.fun, text = (name, get, set, rows = 1) => { const l = el('label', 'fld', name), i = el(rows > 1 ? 'textarea' : 'input', 'field'); if (rows > 1) i.rows = rows; i.value = get(); i.addEventListener('input', () => set(i.value)); i.addEventListener('change', () => api.commitSoon()); l.append(i); box.append(l); };
    if (f) {
      box.append(el('p', 'hint', ABOUT[f.kind]));
      if (f.q !== undefined) text('Question', () => f.q, v => { f.q = v; });
      const lines = (v) => v.split('\n').map(q => q.trim()).filter(Boolean);
      if (f.kind === 'path') f.a.forEach((_, i) => { text('Answer ' + (i + 1), () => f.a[i], v => { f.a[i] = v; }); box.append(select('Answer ' + (i + 1) + ' goes to', m.pages.map((p, k) => [String(k + 1), 'Page ' + (k + 1) + ', ' + nameOf(p, k)]), () => String(Math.min(f.to[i], m.pages.length)), v => { f.to[i] = +v; })); });
      else if (f.a) text(f.kind === 'fortune' ? 'Fortunes, one on each line' : 'Answers, one on each line', () => f.a.join('\n'), v => { f.a = lines(v); }, 4);
      if (f.kind === 'quiz') box.append(select('Right answer', f.a.map((q, i) => [String(i), q]), () => String(Math.min(f.right, f.a.length - 1)), v => { f.right = +v; }));
      if (f.msg !== undefined) text('Message', () => f.msg, v => { f.msg = v; }, 2);
      if (f.kind === 'secret') box.append(slider('Star across', 4, 96, 1, () => f.x, v => { f.x = v; }), slider('Star down', 4, 96, 1, () => f.y, v => { f.y = v; }));
    }
    const mv = select('Movement', MOVES, () => pg.move || '', v => { pg.move = v; });
    mv.querySelector('select').dataset.keep = 'm'; box.append(mv);
    if (was) { const q = box.querySelector('[data-keep=' + was + ']'); if (q) q.focus(); }
    $('zineTurn').value = (m.web && m.web.turn) || 'turn';
    $('zineSound').checked = !(m.web && m.web.sound === false);
  }
  const web = (k, v) => { mag().web = { ...mag().web, [k]: v }; api.commitSoon(); };
  $('zineTurn').addEventListener('change', (e) => web('turn', e.target.value));
  $('zineSound').addEventListener('change', (e) => web('sound', e.target.checked));

  // Puts a game where it suits the page, and never the same one twice in a row
  const SUITS = { contents: ['secret'], declare: ['scratch', 'fortune'], opener: ['secret', 'draw'], nowthen: ['vote'], archway: ['words'], timeline: ['letter'], talk: ['quiz', 'vote'], promises: ['fortune', 'vote'], voices: ['secret'], pledge: ['draw'], goals: ['vote'], letter: ['secret'], side: ['words'], grid: ['puzzle'], columns: ['words', 'quiz'], quote: ['scratch', 'fortune'], steps: ['quiz'], full: ['puzzle'], back: ['secret'] };
  function playful() {
    const used = {};
    mag().pages.forEach((p, i) => {
      if (!i) { p.move = p.move || pick(['drift', 'tilt', 'stars']); return; }
      if (!p.fun) {
        const kind = (SUITS[p.layout] || ['secret']).slice().sort((a, b) => (used[a] || 0) - (used[b] || 0))[0];
        if (kind === 'secret' || !used[kind]) { p.fun = starter(kind, i); used[kind] = 1; }
      }
      if (!p.move && ['full', 'back', 'declare', 'quote'].includes(p.layout)) p.move = pick(['drift', 'stars', 'confetti', 'snow']);
    });
  }
  $('zineFill').addEventListener('click', () => { playful(); done(); const n = mag().pages.filter(p => p.fun).length; api.showToast(n ? n + (n === 1 ? ' page has a game now' : ' pages have games now') : 'Add more pages first. The cover has no game.'); });

  /* ================================================================ ONE SENTENCE START
     Looks for words it knows. It is a list, not an AI: the stories are still the example ones. */
  const KNOW = {
    Fashion: 'fashion clothes clothing outfit style dress sewing thrift vintage shoes sneakers', Food: 'food cook cooking recipe recipes dinner kitchen bake baking cake pizza ramen soup coffee eat eating', Travel: 'travel trip trips road holiday train journey abroad map backpacking', Music: 'music band bands song songs album punk rap jazz gig guitar dj vinyl concert', Sport: 'sport sports football soccer basketball running skate skateboarding surf cycling boxing team gym', Tech: 'tech computer computers code coding robot robots gadget gadgets internet ai app apps', Nature: 'nature bird birds animal animals garden gardening cat cats dog dogs pet pets insects mushrooms flowers', Games: 'game games gaming arcade chess console pixel', Home: 'home house room interior furniture plants decor flat', Cars: 'car cars motor motorbike engine drift garage truck',
    Utopia: 'utopia paradise community neighbours neighbors kindness better', 'New planet': 'space planet planets mars moon star stars alien aliens universe rocket galaxy', 'Solar age': 'solar sun energy power electricity', 'Wild Earth': 'wild forest forests river rivers climate rewilding wolves trees mountain mountains', 'Ocean reborn': 'ocean sea whale whales fish reef beach coral waves', 'Revolution of love': 'love revolution protest heart rights justice romance queer pride', 'City of the future': 'city cities street streets roof roofs rooftops building buildings architecture urban', Dreams: 'dream dreams sleep night surreal strange weird magic ghost ghosts', 'One world': 'world peace borders language languages culture cultures migration', Superhuman: 'body human strong mind health superhuman hero heroes', 'Immortal art': 'art artist artists paint painting drawing museum poetry poem poems photography', 'Free time': 'time work lazy rest slow boredom hobby hobbies weekend', 'Forever young': 'old age young grandma grandpa grandmother grandfather family childhood kids memories', 'After the storm': 'storm hope sad grief healing recovery rebuild'
  };
  const MOOD = [['dark night gothic moody goth', 'Night'], ['neon cyber cyberpunk electric glowing', 'Electric', 'Neon'], ['pink soft romantic sweet cute', 'Rose light'], ['gold golden luxury rich', 'Gold leaf'], ['minimal clean simple plain', 'Mono'], ['punk loud angry messy', 'Banner', 'Loud speech'], ['dreamy purple magical', 'Dream'], ['green fresh', 'Eden'], ['blue calm quiet', 'Open sky'], ['typewriter diy homemade', 'Chalk', 'Typed'], ['happy funny silly playful colourful colorful', 'Candy']];
  const small = 'a an the my our your his her their of and in on for to with about some'.split(' ');
  function understand(said) {
    const s = oneLine(said), has = s.toLowerCase().split(/[^a-z0-9']+/).filter(Boolean);
    const hits = (list) => list.split(' ').filter(w => has.includes(w)).length;
    // The first thing named is the subject, so it counts most. After that, more matching words win
    const lead = s.toLowerCase().replace(/^.*?zine\b/, '').split(/ (?:and|with|in|for|but) |[,;.]/)[0].split(/[^a-z0-9']+/);
    let topic = '', best = 0;
    Object.keys(KNOW).forEach(k => { const l = KNOW[k].split(' '), first = has.findIndex(w => l.includes(w)), n = D.TOPICS[k] && first >= 0 ? hits(KNOW[k]) + (lead.some(w => l.includes(w)) ? 3 : 0) + 1 - first / 100 : 0; if (n > best) { best = n; topic = k; } });
    let look = null; MOOD.forEach(q => { if (!look && hits(q[0])) look = q; });
    const count = s.match(/\b(\d{1,2})[ -]?pages?\b/i);
    let about = s.replace(/[,.]?\s*\b(with )?\d{1,2}[ -]?pages?\b/i, '').replace(/^.*?\b(maga)?zine\b\s*(that is |that's )?(about|on|for|of)?\s*/i, '').replace(/^(about|on)\s+/i, '').replace(/[.!?,\s]+$/, '') || s;
    const w = about.split(' '), first = about.split(/\s+(?:and|with|where|who|that|in|for|but)\s+|[,;:.]/i)[0].split(' ').slice(0, 4);
    while (first.length > 1 && small.includes(first[0].toLowerCase()) && first[0].toLowerCase() !== 'my') first.shift();
    while (first.length > 1 && small.includes(first[first.length - 1].toLowerCase())) first.pop();
    const cap = (q) => q.charAt(0).toUpperCase() + q.slice(1);
    let head = w.slice(0, 6); while (head.length > 1 && small.includes(head[head.length - 1].toLowerCase())) head.pop();
    return { topic, look, pages: count ? Math.max(2, Math.min(12, +count[1])) : 12, name: first.map(q => small.includes(q.toLowerCase()) && q.toLowerCase() !== 'my' ? q : cap(q)).join(' ').slice(0, 28).trim(), head: cap(head.join(' ')).slice(0, 48), about: cap(about) };
  }
  async function make() {
    const said = $('zineSay').value, out = $('zineHeard');
    if (!oneLine(said)) { out.textContent = 'Write what it is about first.'; $('zineSay').focus(); return; }
    const u = understand(said), topic = u.topic || pick(['Dreams', 'Utopia', 'Free time', 'Immortal art']);
    await M.loadFonts();
    M.start(topic, u.pages);
    const m = mag(), c = m.pages[0];
    m.words.masthead = u.name; m.named = true;
    c.words.headline = u.head === u.name ? D.TOPICS[topic].head : u.head;
    c.words.deck = u.about;
    if (u.look) { const p = D.PALETTES.find(q => q[0] === u.look[1]), f = u.look[2] && D.PAIRS.find(q => q[0].startsWith(u.look[2])); if (p) m.colors = p.slice(1); if (f) { m.head = f[1]; m.body = f[2]; } }
    M.rebuildAll(); playful(); M.go(0); done();
    out.textContent = (u.topic ? 'Used the ' + topic + ' idea' : 'No idea matched those words, so ' + topic + ' was picked') + (u.look ? ' in ' + u.look[1] + ' colours' : '') + '. The name and cover are yours. The stories are examples to write over.';
  }
  $('zineMake').addEventListener('click', make);
  $('zineSay').addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); make(); } });

  /* ================================================================ CHECK MY ZINE */
  function problems() {
    const m = mag(), out = [], C = M.contrast;
    m.pages.forEach((p, i) => {
      const at = 'Page ' + (i + 1) + ': ', f = p.fun;
      if (M.overflows(p)) out.push([at + 'some words do not fit.', i]);
      const mine = D.words(m.topic, p.layout, p.n || 0), body = p.items.find(t => t.key === 'body');
      if (body && p.words.body === mine.body) out.push([at + 'still has the example story.', i]);
      if (f && (f.kind === 'vote' || f.kind === 'quiz') && f.a.length < 2) out.push([at + 'the ' + f.kind + ' needs at least two answers.', i]);
      if (f && f.kind === 'fortune' && !f.a.length) out.push([at + 'the fortune teller has no fortunes.', i]);
      if (f && f.q !== undefined && !oneLine(f.q)) out.push([at + 'the game has no question.', i]);
      if (f && f.kind === 'path') { if (f.a.some(q => !oneLine(q))) out.push([at + 'an answer is empty.', i]); if (f.to.some(q => q > m.pages.length)) out.push([at + 'an answer goes to a page that is gone.', i]); if (f.to.some(q => q === i + 1)) out.push([at + 'an answer leads back to the same page.', i]); }
    });
    if (C(m.colors[0], m.colors[1]) < 4.5) out.push(['The text and paper colours are too alike to read easily.', -1]);
    if (m.pages.length > 3 && !m.pool.length) out.push(['Every page uses the same photo. Add more pictures for variety.', -1]);
    return out;
  }
  $('zineCheck').addEventListener('click', () => {
    const l = problems(), box = $('zineFound');
    box.textContent = '';
    box.append(el('p', 'hint', l.length ? l.length + (l.length === 1 ? ' thing to look at' : ' things to look at') : 'Nothing to fix. It is ready to share.'));
    if (l.length) { const u = el('ul', 'list'); l.forEach(([t, i]) => { const li = el('li', 'item'); li.append(i < 0 ? el('span', 'pick', t) : btn(t, () => M.go(i), 'pick')); u.append(li); }); box.append(u); }
  });

  // The star is drawn over the page while editing, so it can be placed
  function mark(c, W, H) {
    const f = page().fun; if (!f || f.kind !== 'secret') return;
    const x = f.x / 100 * W, y = f.y / 100 * H, r = W * 0.028;
    c.save(); c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 - Math.PI / 2, q = i % 2 ? r * 0.42 : r; c[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); c.fillStyle = '#ffd84a'; c.strokeStyle = '#000'; c.lineWidth = 2; c.fill(); c.stroke(); c.restore();
  }
  return { panel, mark };
};
