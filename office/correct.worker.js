// Runs auto-correct off the main thread, so typing never waits for it.
import { corrector } from "./correct.js";

let engine = null, queue = [];
onmessage = async ({ data }) => {
  if (data.type === "load") {
    const text = await (await fetch("lang/words.txt")).text();
    const common = await fetch("lang/common.txt").then((r) => (r.ok ? r.text() : "")).catch(() => "");
    engine = corrector(text.trim().split("\n").map((l) => l.split(" ")), data.learned, common.trim().split("\n"));
    queue.forEach((d) => onmessage({ data: d }));
    queue = [];
  } else if (data.type === "learn") engine?.learn(data);
  else if (!engine) queue.push(data);
  else postMessage({ id: data.id, fix: engine.fix(data.word, data.level) });
};
