/* Safety net for every MosaicScope page, with a quiet background helper.
   - catches errors nothing else caught, says so in plain words, and keeps the last 30 on this device
   - says when you go offline or come back, when storage is nearly full, and when the graphics card resets
   - while the page is idle, saves its own files for offline use (only where a service worker is running)
   Nothing is sent anywhere. */
(() => {
  if (window.Guard) return;
  const KEY = 'mosaic-errors', log = [];
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  // Noise that is not a fault: the browser cancelling work, blocking sound before a click, and the like
  const HARMLESS = /ResizeObserver loop|^Script error\.?$|AbortError|NotAllowedError|aborted|play\(\) request|user gesture/i;

  let box = null, hide = 0, lastShown = 0;
  function say(text, action, label) {
    if (!document.body) return;
    if (box) box.remove();
    box = document.createElement('div');
    box.setAttribute('role', 'status');
    box.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:2147483000;max-width:min(360px,calc(100vw - 24px));padding:10px 12px;border-radius:10px;background:#1c1d22;color:#f4f4f5;border:1px solid #3f3f46;font:14px/1.4 system-ui,sans-serif;box-shadow:0 6px 24px #0008;display:flex;gap:10px;align-items:center';
    const words = document.createElement('span');
    words.textContent = text;
    box.append(words);
    const button = (name, fn) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = name; b.style.cssText = 'font:inherit;color:inherit;background:#3f3f46;border:0;border-radius:6px;padding:6px 10px;cursor:pointer'; b.onclick = fn; box.append(b); };
    if (action) button(label, action);
    button('Close', () => box.remove());
    document.body.append(box);
    clearTimeout(hide);
    hide = setTimeout(() => box && box.remove(), 9000);
  }

  function note(what, where) {
    const text = String(what || 'Unknown error').slice(0, 300);
    if (HARMLESS.test(text)) return;
    const item = { at: new Date().toISOString(), page: location.pathname, what: text, where: String(where || '').slice(0, 200) };
    log.push(item);
    try { localStorage.setItem(KEY, JSON.stringify(read().concat(item).slice(-30))); } catch (e) { /* storage full or blocked: the live list still has it */ }
    // At most one message every 20 seconds, so a repeating fault cannot bury the page
    if (Date.now() - lastShown > 20000) { lastShown = Date.now(); say('Something went wrong. Your work is still here. If a button stops responding, reload the page.', () => location.reload(), 'Reload'); }
  }

  addEventListener('error', (ev) => {
    const t = ev.target;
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

  window.Guard = { errors: () => read(), recent: () => log.slice(), say, clear: () => { log.length = 0; try { localStorage.removeItem(KEY); } catch (e) { /* nothing to clear */ } } };
})();
