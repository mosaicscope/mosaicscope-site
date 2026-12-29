// Auto-correct while you type: the word is checked in the background and swapped in without moving you.
const KEY = "mosaic-office-autocorrect";
const DEFAULTS = { level: "normal", smart: null, lines: true, online: false, bold: "balanced", pause: 1400, delay: 0, flash: true, socket: "", never: [], always: {} };
export const settings = typeof localStorage === "undefined" ? { ...DEFAULTS } : (() => { try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return { ...DEFAULTS }; } })();
// how readily the line reader changes what was typed: a lower cost per slip is bolder
export const BOLD = { careful: { slip: 8, common: 1.5 }, balanced: { slip: 6, common: 0.6 }, bold: { slip: 4.5, common: 0.4 } };
let changed = () => {};
export function setTyping(patch) { Object.assign(settings, patch); localStorage.setItem(KEY, JSON.stringify(settings)); changed(patch); }

// a new sentence starts with a capital; not after "e.g." or "Dr.", and not for words like iPhone
export const startsSentence = (before) => /(?:^|[.!?]["”)]?\s+)["“(]?$/.test(before) && !/\b(?:e\.g|i\.e|etc|vs|mr|mrs|ms|dr|st|approx|no)\.\s*["“(]?$/i.test(before);
export const capitalised = (word) => (/^[a-z][a-z'’]*( |$)/.test(word) ? word[0].toUpperCase() + word.slice(1) : word);

// ai(line, quick): a second reading from your AI model or the online checker, or null when both are off
export function autocorrect(learned = () => ({}), ai = () => null) {
  let worker = null, liner = null, socket = null, id = 0, page = null, last = null, raw = "", idle = 0;
  const waiting = new Map();
  // words and whole lines each get a processor core where there are cores to spare,
  // so a long line being re-read never holds up the word you have just typed
  const start = (hear) => {
    const w = new Worker(new URL("./correct.worker.js", import.meta.url), { type: "module" });
    w.onmessage = hear;
    w.postMessage({ type: "load", learned: { ...learned(), never: settings.never, always: settings.always }, tuning: BOLD[settings.bold] });
    return w;
  };
  const both = (message) => { worker?.postMessage(message); if (liner !== worker) liner?.postMessage(message); };
  const boot = () => {
    if (worker) return worker;
    const hear = ({ data }) => { const job = waiting.get(data.id); if (!job) return; if (data.next !== undefined) { waiting.delete(data.id); job.answer(data.next); return; } if (data.tidy !== undefined) { waiting.delete(data.id); askModel(job, data.tidy); return; } if (data.fix) { waiting.delete(data.id); setTimeout(() => apply(job, job.cap ? capitalised(data.fix) : data.fix), settings.delay); } else { if (job.cap) { apply(job, capitalised(job.word)); job.word = capitalised(job.word); } offer(job, data.choices || []); askServer(data.id, job); } };
    worker = start(hear);
    liner = (navigator.hardwareConcurrency || 2) >= 4 && (navigator.deviceMemory || 8) >= 4 ? start(hear) : worker;
    changed = (patch) => { if (patch.bold) both({ type: "tune", tuning: BOLD[patch.bold] }); };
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
  // the whole line, read again from the keys you actually pressed, so early guesses can be taken back
  function reread({ node, start, shown, typed }, better, final) {
    if (!page?.contains(node) || node.data.slice(start, start + shown.length) !== shown) return;
    if (better === typed) return;
    if (/^[A-Z]/.test(shown)) better = better[0].toUpperCase() + better.slice(1);
    if (better === shown) return;
    const words = (t) => t.toLowerCase().split(/\s+/);
    const differ = words(better).filter((w, i) => w !== words(shown)[i]).length;
    if (!differ && words(better).length === words(shown).length) return;
    const job = { node, start, word: shown };
    if (settings.level === "strong" && final) { dismiss(); apply(job, better); }
    else offer(job, [better], "line");
  }
  function askModel(job, quick) {
    const reading = ai(job.typed, quick);
    // with a model on the way, nothing is changed by itself until it has had its say
    reread(job, quick, !reading);
    reading?.then((better) => reread(job, better ?? quick, true), () => reread(job, quick, true));
  }
  function ask(node, end, typed) {
    if (!settings.lines) return;
    const before = node.data.slice(0, end).replace(/\s+$/, "");
    const from = before.slice(0, -1).search(/[.!?][^.!?]*$/) + 1;
    const start = from + (before.slice(from).length - before.slice(from).trimStart().length);
    const shown = before.slice(start), mine = typed.trim();
    // only when what was typed is clearly this same stretch of text
    if (mine.split(/\s+/).length < 3 || shown.length > 300 || Math.abs(shown.length - mine.length) > mine.length * 0.3) return;
    waiting.set(++id, { node, start, shown, typed: mine });
    boot();
    liner.postMessage({ type: "tidy", id, text: mine });
  }
  function follow(e) {
    clearTimeout(idle);
    if (e.inputType === "insertText") raw += e.data || "";
    else if (e.inputType === "deleteContentBackward") raw = raw.slice(0, -1);
    else if (e.inputType !== "insertParagraph") raw = "";
    const sel = getSelection(), node = sel.anchorNode, end = sel.anchorOffset;
    if (e.inputType === "insertText" && node?.nodeType === 3 && !node.parentElement.closest("pre,code,a")) {
      if (/[.!?]$/.test(e.data || "")) { const typed = raw; setTimeout(() => ask(node, node.data.length >= end ? end : node.data.length, typed)); raw = ""; }
      else if (raw.length > 8) idle = setTimeout(() => { const s = getSelection(); if (s.anchorNode === node) ask(node, s.anchorOffset, raw); }, settings.pause);
    } else if (e.inputType === "insertParagraph") {
      let block = node?.nodeType === 3 ? node.parentElement : node; block = block?.previousElementSibling;
      const above = block && document.createTreeWalker(block, NodeFilter.SHOW_TEXT).nextNode();
      const typed = raw; raw = "";
      if (above) setTimeout(() => ask(above, above.length, typed));
    }
  }
  const lost = () => { raw = ""; clearTimeout(idle); };
  // the choices sit under the word: tap one, or press Alt+1, 2 or 3
  let bar = null, barTimer = 0;
  function dismiss() { bar?.remove(); bar = null; clearTimeout(barTimer); }
  function offer(job, choices, kind = "word") {
    dismiss();
    if (!choices.length || !page?.contains(job.node) || job.node.data.slice(job.start, job.start + job.word.length) !== job.word) return;
    const range = document.createRange();
    range.setStart(job.node, job.start); range.setEnd(job.node, job.start + job.word.length);
    const at = range.getBoundingClientRect();
    bar = document.createElement("div");
    bar.className = kind === "line" ? "choices line" : "choices";
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", `Did you mean, for ${job.word}`);
    for (const choice of choices) {
      const word = /^[A-Z]/.test(job.word) ? capitalised(choice) : choice;
      const b = document.createElement("button");
      b.type = "button"; b.textContent = word;
      b.addEventListener("pointerdown", (e) => e.preventDefault()); // the caret stays where you are typing
      b.addEventListener("click", () => { dismiss(); apply(job, word); });
      bar.append(b);
    }
    document.body.append(bar);
    bar.style.left = `${Math.max(8, Math.min(at.left, innerWidth - bar.offsetWidth - 8))}px`;
    bar.style.top = `${at.bottom + 6}px`;
    barTimer = setTimeout(dismiss, kind === "line" ? 10000 : 6000);
  }
  function onKey(e) {
    if (!bar) return;
    const n = e.altKey && /^Digit[123]$/.test(e.code) ? +e.code.slice(5) - 1 : -1;
    if (n >= 0 && bar.children[n]) { e.preventDefault(); bar.children[n].click(); }
    else if (e.key === "Escape") dismiss();
  }
  const moved = (e) => { if (/^(Arrow|Home|End|Page)/.test(e.key)) lost(); };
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
    follow(e);
    if (e.inputType === "historyUndo" && last) {
      // undoing only a capital letter says nothing about the spelling
      if (last.fix.toLowerCase() !== last.word.toLowerCase()) {
        settings.never.push(last.word.toLowerCase()); setTyping({ never: [...new Set(settings.never)].slice(-500) });
        both({ type: "learn", reject: last.word });
      }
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
    const start = end - m[1].length;
    // the word before, within the same sentence, helps choose between close guesses
    const prev = /([A-Za-z'’]+) +$/.exec(node.data.slice(0, start))?.[1] || "";
    const job = { node, start, word: m[1], prev, cap: (start > 0 || !node.previousSibling) && startsSentence(node.data.slice(0, start)) };
    waiting.set(++id, job);
    if (waiting.size > 50) waiting.delete(waiting.keys().next().value);
    boot().postMessage({ id, word: job.word, level: settings.level, prev: job.prev, cap: job.cap });
  }
  return {
    // the next word, from how words usually follow each other
    next: (word) => new Promise((answer) => { if (settings.level === "off") return answer(""); waiting.set(++id, { answer }); boot().postMessage({ type: "next", id, word }); }),
    attach(el) { this.detach(); page = el; page.addEventListener("input", onInput); page.addEventListener("keydown", onKey); page.addEventListener("keydown", moved); page.addEventListener("pointerdown", lost); if (settings.level !== "off") boot(); },
    detach() { dismiss(); page?.removeEventListener("input", onInput); page?.removeEventListener("keydown", onKey); page?.removeEventListener("keydown", moved); page?.removeEventListener("pointerdown", lost); lost(); page = null; waiting.clear(); last = null; },
  };
}
