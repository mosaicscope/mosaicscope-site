// Runs auto-correct off the main thread, so typing never waits for it.
import { corrector } from "./correct.js";

let engine = null, queue = [];
onmessage = async ({ data }) => {
  if (data.type === "load") {
    const text = await (await fetch("lang/words.txt")).text();
    const list = (file) => fetch("lang/" + file).then((r) => (r.ok ? r.text() : "")).catch(() => "").then((t) => (t.trim() ? t.trim().split("\n") : []));
    const [common, pairs, listed] = await Promise.all([list("common.txt"), list("pairs.txt"), list("misspellings.txt")]);
    engine = corrector(text.trim().split("\n").map((l) => l.split(" ")), data.learned, common, pairs, listed, data.tuning);
    queue.forEach((d) => onmessage({ data: d }));
    queue = [];
    // build the search tree now, so the first slip is not the one that waits for it
    setTimeout(() => engine.warm(), 50);
  } else if (data.type === "learn") engine?.learn(data);
  else if (data.type === "tune") engine?.tune(data.tuning);
  else if (!engine) queue.push(data);
  else if (data.type === "next") postMessage({ id: data.id, next: engine.next(data.word) });
  else if (data.type === "tidy") postMessage({ id: data.id, tidy: engine.tidy(data.text) });
  else {
    const fix = engine.fix(data.word, data.level, data.prev);
    // not sure enough to change it: offer the likeliest words instead (a capital is usually a name)
    const name = /^[A-Z]/.test(data.word) && !data.cap;
    postMessage({ id: data.id, fix, choices: fix || name ? [] : engine.suggest(data.word, data.prev, 3) });
  }
};
