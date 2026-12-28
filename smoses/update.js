// Keeps an open Smoses on the newest version: when the published files change, it reloads itself, but never while you're using it.
(() => {
  const files = [...new Set([location.pathname, ...[...document.querySelectorAll('script[src], link[rel="stylesheet"]')].map((n) => n.src || n.href).filter((u) => new URL(u, location.href).origin === location.origin)])];
  const version = async () => (await Promise.all(files.map((f) => fetch(f, { method: "HEAD", cache: "no-store" }).then((r) => (r.ok ? r.headers.get("etag") : ""))))).join();
  let first = "", waiting = false, touched = Date.now();
  for (const e of ["pointerdown", "keydown", "scroll", "touchstart"]) addEventListener(e, () => { touched = Date.now(); }, { passive: true, capture: true });
  const busy = () => !document.hidden && (Date.now() - touched < 60e3 || globalThis.speechSynthesis?.speaking || document.querySelector("dialog[open]") || /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName) || document.querySelector('#read[aria-label^="Pause"]'));
  async function check() {
    try {
      const now = await version();
      if (!first) first = now;
      else if (now !== first) waiting = true;
    } catch { /* offline: try again later */ }
  }
  check();
  setInterval(check, 5 * 60e3);
  setInterval(() => { if (waiting && !busy()) location.reload(); }, 15e3);
})();
