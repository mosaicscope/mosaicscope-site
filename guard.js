/* Safety net for every MosaicScope page, with a quiet background helper.
   - catches errors nothing else caught, says what happened in plain words, and keeps the last 30 on this device
   - notices when the page froze or crashed last time, says during what, and offers Light mode
   - offers Light mode when the page keeps stalling
   - says when you go offline or come back, when storage is nearly full, and when the graphics card resets
   - while the page is idle, saves its own files for offline use (only where a service worker is running)
   Nothing is sent anywhere. */
(() => {
  if (window.Guard) return;
  const KEY = 'mosaic-errors', log = [];
  // Light mode and saved work only mean something in the studio
  const STUDIO = /\/studio(\/|$)/.test(location.pathname);
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  // Noise that is not a fault: the browser cancelling work, blocking sound before a click, and the like
  const HARMLESS = /ResizeObserver loop|^Script error\.?$|AbortError|NotAllowedError|aborted|play\(\) request|user gesture/i;

  // What a fault means, and what to do about it
  const PLAIN = [
    [/quota|QuotaExceeded/i, 'This browser is out of room for saved work. Save a copy to your computer, then delete old projects.'],
    [/allocation failed|out of memory|Invalid array length|Invalid string length|Array buffer allocation/i, 'That was too big for this device. Try a smaller photo or fewer things, or turn on Light mode.'],
    [/Maximum call stack/i, 'That step went round in circles and was stopped. Undo it and try a smaller change.'],
    [/Failed to fetch|NetworkError|Load failed/i, 'Something could not be downloaded. Check your internet, then try again.'],
    [/WebGL|context lost|shader/i, 'The graphics card had trouble. Reload the page to get the picture back.'],
    [/A file did not load/i, 'Part of the page did not load. Reload to get it.'],
    [/NotReadableError|SecurityError/i, 'The browser would not open that. Try choosing the file again.'],
    [/decode|EncodingError|Unable to decode/i, 'That file could not be read. It may be damaged or a kind this browser does not open.']
  ];
  const plain = (text) => (PLAIN.find(p => p[0].test(text)) || [0, 'Something went wrong. Your work is still here.'])[1];
  const store = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* blocked: go without */ } return null; };
  // Light mode: smaller previews, for slower computers and very large work
  const light = () => store('mosaic-light') === '1';
  function setLight(on) {
    store('mosaic-light', on ? '1' : null);
    dispatchEvent(new CustomEvent('mosaic-light', { detail: on }));
    dispatchEvent(new Event('resize'));
    say(on ? 'Light mode is on: previews are smaller and quicker. Saved files stay full size.' : 'Light mode is off.');
  }

  let box = null, hide = 0, lastShown = 0;
  function say(text, action, label, more) {
    if (!document.body) return;
    if (box) box.remove();
    box = document.createElement('div');
    box.setAttribute('role', 'status');
    box.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483000;max-width:min(360px,calc(100vw - 24px));padding:10px 12px;border-radius:10px;background:#1c1d22;color:#f4f4f5;border:1px solid #3f3f46;font:14px/1.4 system-ui,sans-serif;box-shadow:0 6px 24px #0008;display:flex;gap:10px;align-items:center';
    const words = document.createElement('span');
    words.textContent = text;
    box.append(words);
    const button = (name, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.style.cssText = 'font:inherit;color:inherit;background:#3f3f46;border:0;border-radius:6px;padding:6px 10px;cursor:pointer'; b.onclick = fn; box.append(b); };
    box.style.flexWrap = 'wrap';
    if (action) button(label, action);
    (more || []).forEach(([name, fn]) => button(name, fn));
    button('Close', () => box.remove());
    document.body.append(box);
    clearTimeout(hide);
    hide = setTimeout(() => box && box.remove(), action || more ? 20000 : 9000);
  }

  function note(what, where, quiet) {
    const text = String(what || 'Unknown error').slice(0, 300);
    if (HARMLESS.test(text)) return;
    const item = { at: new Date().toISOString(), page: location.pathname, what: text, where: String(where || '').slice(0, 200) };
    log.push(item);
    try { localStorage.setItem(KEY, JSON.stringify(read().concat(item).slice(-30))); } catch (e) { /* storage full or blocked: the live list still has it */ }
    if (quiet) return;
    // At most one message every 20 seconds, so a repeating fault cannot bury the page
    if (Date.now() - lastShown > 20000) {
      lastShown = Date.now();
      const undo = document.getElementById('btnUndo'), more = [['Details', panel]];
      if (undo && !undo.disabled) more.unshift(['Undo last step', () => { undo.click(); box && box.remove(); }]);
      say(plain(text), () => location.reload(), 'Reload', more);
    }
  }

  // Everything that has gone wrong lately, with the switch for Light mode
  let sheet = null;
  function panel() {
    if (sheet) sheet.remove();
    const make = (tag, css, text) => { const q = document.createElement(tag); if (css) q.style.cssText = css; if (text) q.textContent = text; return q; };
    sheet = make('div', 'position:fixed;inset:0;z-index:2147483001;background:#0009;display:grid;place-items:center;padding:12px');
    const card = make('div', 'background:#1c1d22;color:#f4f4f5;border:1px solid #3f3f46;border-radius:12px;padding:16px;width:min(520px,100%);max-height:80vh;overflow:auto;font:14px/1.45 system-ui,sans-serif');
    card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', 'Speed and problems');
    const button = (name, fn) => { const b = make('button', 'font:inherit;color:inherit;background:#3f3f46;border:0;border-radius:6px;padding:7px 11px;cursor:pointer;margin:0 8px 8px 0', name); b.type = 'button'; b.onclick = fn; return b; };
    const list = read().slice().reverse();
    card.append(make('h2', 'margin:0 0 10px;font-size:17px', 'Speed and problems'),
      button(light() ? 'Turn Light mode off' : 'Turn Light mode on', () => { setLight(!light()); panel(); }),
      button('Copy report', () => navigator.clipboard.writeText(list.map(q => q.at + '  ' + q.page + '  ' + q.what + '  ' + q.where).join('\n') || 'No problems recorded.').then(() => say('Report copied.'), () => say('The browser would not copy it.'))),
      button('Clear list', () => { clear(); panel(); }),
      button('Close', () => sheet.remove()),
      make('p', 'color:#a1a1aa;margin:4px 0 8px', list.length ? 'Newest first. This list stays on this device.' : 'No problems recorded.'));
    list.forEach(q => card.append(make('p', 'margin:0 0 8px;border-top:1px solid #3f3f46;padding-top:8px', new Date(q.at).toLocaleString() + ' · ' + plain(q.what) + ' (' + q.what.slice(0, 120) + ')')));
    sheet.append(card);
    sheet.addEventListener('pointerdown', (e) => { if (e.target === sheet) sheet.remove(); });
    sheet.addEventListener('keydown', (e) => { if (e.key === 'Escape') sheet.remove(); });
    document.body.append(sheet);
    card.querySelector('button').focus();
  }
  const clear = () => { log.length = 0; store(KEY, null); };

  /* Freeze and crash detector. A note is left when something is pressed and taken away a moment later.
     A frozen or crashed page never gets to take it away, so the next visit knows what did it. */
  const DOING = 'mosaic-doing';
  let done = 0;
  const finished = () => { clearTimeout(done); store(DOING, null); };
  function doing(label) {
    store(DOING, JSON.stringify({ label: String(label || 'something').slice(0, 60), at: Date.now(), page: location.pathname }));
    clearTimeout(done);
    done = setTimeout(finished, 2500);
  }
  const pressed = (ev) => {
    const t = ev.target && ev.target.closest && ev.target.closest('button, select, input, [role=button]');
    if (t) doing(t.getAttribute('aria-label') || (t.closest('label') || t).textContent.trim() || t.type);
  };
  addEventListener('click', pressed, true);
  addEventListener('change', pressed, true);
  addEventListener('pagehide', finished);
  document.addEventListener('visibilitychange', () => { if (document.hidden) finished(); });
  addEventListener('load', () => setTimeout(() => {
    let q = null; try { q = JSON.parse(store(DOING)); } catch (e) { /* nothing left behind */ }
    if (!q || Date.now() - q.at < 4000 || Date.now() - q.at > 864e5 || q.page !== location.pathname) return;
    store(DOING, null);
    note('The page stopped during: ' + q.label, q.page, true);
    if (STUDIO) say('Last time the page stopped during “' + q.label + '”. Your saved work can be brought back.', light() ? null : () => setLight(true), 'Turn on Light mode', [['Details', panel]]);
    else say('Last time this page stopped during “' + q.label + '”.', panel, 'Details');
  }, 900));

  // Repeated long stalls: offer the lighter setting once
  let stalls = [], offered = false;
  try {
    new PerformanceObserver((list) => {
      const now = performance.now();
      list.getEntries().forEach(e => { if (e.duration > 500) stalls.push([now, e.duration]); });
      stalls = stalls.filter(s => now - s[0] < 30000);
      if (STUDIO && !offered && !light() && now > 15000 && stalls.length >= 4 && stalls.reduce((a, s) => a + s[1], 0) > 6000) { offered = true; say('This is running slowly on this device.', () => setLight(true), 'Turn on Light mode'); }
    }).observe({ entryTypes: ['longtask'] });
  } catch (e) { /* this browser does not report stalls */ }

  addEventListener('error', (ev) => {
    const t = ev.target;
    // Cloudflare adds its visitor counter to every page; ad blockers and our own rules stop it, and nothing on the page needs it
    if (t && t !== window && /^https:\/\/static\.cloudflareinsights\.com\//.test(t.src || '')) return;
    if (t && t !== window && (t.tagName === 'SCRIPT' || t.tagName === 'LINK')) return note('A file did not load', t.src || t.href);
    if (ev.message && (!ev.filename || ev.filename.startsWith(location.origin))) note(ev.message, ev.filename + ':' + ev.lineno);
  }, true);
  addEventListener('unhandledrejection', (ev) => {
    const r = ev.reason;
    note(r && (r.name && r.message ? r.name + ': ' + r.message : r.message) || r, r && r.stack);
  });
  addEventListener('offline', () => say('You are offline. Anything already loaded keeps working.'));
  addEventListener('online', () => say('You are back online.'));
  // A reset graphics card leaves a black picture; only a reload brings it back for certain
  document.addEventListener('webglcontextlost', (ev) => { note('The graphics card was reset', ev.target.id); say('The graphics card was reset. Reload to get the picture back.', () => location.reload(), 'Reload'); }, true);

  const idle = window.requestIdleCallback ? (fn) => requestIdleCallback(fn, { timeout: 8000 }) : (fn) => setTimeout(fn, 4000);
  addEventListener('load', () => idle(async () => {
    try {
      if (navigator.storage && navigator.storage.estimate) {
        const e = await navigator.storage.estimate();
        if (e.quota && e.usage / e.quota > 0.9) say('This browser is nearly out of space for saved work. Save a copy of anything you want to keep.');
      }
      if (!(navigator.serviceWorker && navigator.serviceWorker.controller) || sessionStorage.getItem('mosaic-warm')) return;
      sessionStorage.setItem('mosaic-warm', '1');
      const files = [...document.querySelectorAll('script[src], link[rel=stylesheet][href]')].map(n => n.src || n.href).filter(u => u.startsWith(location.origin));
      for (const u of files) await fetch(u).catch(() => null); // one at a time, so it never competes with you
    } catch (e) { /* the helper is a bonus: never let it become the problem */ }
  }));

  window.Guard = { errors: () => read(), recent: () => log.slice(), say, clear, panel, doing, finished, light, setLight };
})();
