// Runs auto-correct off the main thread, so typing never waits for it.
import { corrector } from "./correct.js";

let engine = null, queue = [];
onmessage = async ({ data }) => {
  if (data.type === "load") {
    const text = await (await fetch("lang/words.txt")).text();
    const list = (file) => fetch("lang/" + file).then((r) => (r.ok ? r.text() : "")).catch(() => "").then((t) => (t.trim() ? t.trim().split("\n") : []));
    const [common, pairs] = await Promise.all([list("common.txt"), list("pairs.txt")]);
    engine = corrector(text.trim().split("\n").map((l) => l.split(" ")), data.learned, common, pairs);
    queue.forEach((d) => onmessage({ data: d }));
    queue = [];
  } else if (data.type === "learn") engine?.learn(data);
  else if (!engine) queue.push(data);
  else postMessage({ id: data.id, fix: engine.fix(data.word, data.level, data.prev) });
};
