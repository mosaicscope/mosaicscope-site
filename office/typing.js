// Auto-correct while you type: the word is checked in the background and swapped in without moving you.
const KEY = "mosaic-office-autocorrect";
const DEFAULTS = { level: "off", delay: 0, flash: true, socket: "", never: [], always: {} };
export const settings = typeof localStorage === "undefined" ? { ...DEFAULTS } : (() => { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return { ...DEFAULTS }; } })();
export function setTyping(patch) { Object.assign(settings, patch); localStorage.setItem(KEY, JSON.stringify(settings)); }

export function autocorrect(learned = () => ({})) {
  let worker = null, socket = null, id = 0, page = null, last = null;
  const waiting = new Map();
  const boot = () => {
    if (worker) return worker;
    worker = new Worker(new URL("./correct.worker.js", import.meta.url), { type: "module" });
    worker.onmessage = ({ data }) => { const job = waiting.get(data.id); if (!job) return; if (data.fix) { waiting.delete(data.id); setTimeout(() => apply(job, data.fix), settings.delay); } else askServer(data.id, job); };
    worker.postMessage({ type: "load", learned: { ...learned(), never: settings.never, always: settings.always } });
    return worker;
  };
  // Your own spell server, if you set one: asked only when the on-device check has no answer.
  function askServer(jobId, job) {
    if (!settings.socket) return waiting.delete(jobId);
    if (!socket || socket.readyState > 1) {
      try { socket = new WebSocket(settings.socket); } catch { return waiting.delete(jobId); }
      socket.onmessage = (e) => { try { const r = JSON.parse(e.data), j = waiting.get(r.id); waiting.delete(r.id); if (j && typeof r.fix === "string" && r.fix.length < 60) apply(j, r.fix); } catch { /* ignore a bad reply */ } };
    }
    const send = () => socket.send(JSON.stringify({ id: jobId, word: job.word }));
    if (socket.readyState === 1) send(); else socket.addEventListener("open", send, { once: true });
  }
  function apply({ node, start, word }, fix) {
    if (!page?.contains(node) || node.data.slice(start, start + word.length) !== word || fix === word) return;
    const sel = getSelection();
    const here = sel.anchorNode === node ? sel.anchorOffset : null, elsewhere = here === null && sel.rangeCount ? sel.getRangeAt(0).cloneRange() : null;
    const range = document.createRange();
    range.setStart(node, start); range.setEnd(node, start + word.length);
    sel.removeAllRanges(); sel.addRange(range);
    applying = true;
    document.execCommand("insertText", false, fix); // so Ctrl+Z brings your word back
    applying = false;
    const landed = sel.anchorNode;
    if (here !== null && landed?.nodeType === 3) sel.collapse(landed, Math.min(landed.length, here >= start + word.length ? here + fix.length - word.length : here));
    else if (elsewhere) { sel.removeAllRanges(); sel.addRange(elsewhere); }
    last = { word, fix, node: landed, start };
    if (settings.flash && window.Highlight) { const r = document.createRange(); try { r.setStart(landed, start); r.setEnd(landed, start + fix.length); CSS.highlights.set("fixed", new Highlight(r)); setTimeout(() => CSS.highlights.delete("fixed"), 700); } catch { /* the text moved */ } }
  }
  let applying = false;
  function onInput(e) {
    if (applying || settings.level === "off") return;
    if (e.inputType === "historyUndo" && last) {
      settings.never.push(last.word.toLowerCase()); setTyping({ never: [...new Set(settings.never)].slice(-500) });
      worker?.postMessage({ type: "learn", reject: last.word });
      last = null;
      return;
    }
    if (e.inputType !== "insertText" && e.inputType !== "insertParagraph") return;
    if (e.inputType === "insertText" && !/^[\s.,;:!?)]$/.test(e.data || "")) return;
    const sel = getSelection();
    let node = sel.anchorNode, end = sel.anchorOffset - 1;
    if (e.inputType === "insertParagraph") { let block = node.nodeType === 3 ? node.parentElement : node; block = block.previousElementSibling; node = block && document.createTreeWalker(block, NodeFilter.SHOW_TEXT).nextNode(); if (!node) return; end = node.length; }
    if (node?.nodeType !== 3 || node.parentElement.closest("pre,code,a")) return;
    const m = /(?:^|[\s("“])([A-Za-z'’]+)$/.exec(node.data.slice(0, end));
    if (!m) return;
    const job = { node, start: end - m[1].length, word: m[1] };
    waiting.set(++id, job);
    if (waiting.size > 50) waiting.delete(waiting.keys().next().value);
    boot().postMessage({ id, word: job.word, level: settings.level });
  }
  return {
    attach(el) { this.detach(); page = el; page.addEventListener("input", onInput); if (settings.level !== "off") boot(); },
    detach() { page?.removeEventListener("input", onInput); page = null; waiting.clear(); last = null; },
  };
}
