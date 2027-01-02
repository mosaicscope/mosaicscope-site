// Keeps the office app quick to open. Run after changing anything in office/:  node evolve/office-shell.mjs
// It lists the modules the page needs (so the browser fetches them all at once) and stamps the
// offline copy with a version, so a changed file is never served stale.
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";

const at = (p) => fileURLToPath(new URL("../office/" + p, import.meta.url));
const read = (p) => readFileSync(at(p), "utf8");

export function shell() {
  const seen = new Set();
  const walk = (file) => {
    if (seen.has(file)) return;
    seen.add(file);
    for (const m of read(file).matchAll(/^(?:import|export)\s[^;]*?from\s+"\.\/([^"]+)"/gm)) walk(m[1]);
  };
  walk("main.js");
  const links = [...seen].filter((f) => f !== "main.js").sort().map((f) => `<link rel="modulepreload" href="${f}">`).join("\n");
  const index = read("index.html").replace(/(<!-- preload -->\n)[\s\S]*?(<!-- \/preload -->)/, (_, a, b) => a + links + "\n" + b);
  const files = ["index.html", "office.css", "app.webmanifest", "lang/words.txt", "lang/common.txt", "lang/pairs.txt", "lang/misspellings.txt", "lang/aisigns.txt", ...readdirSync(at(".")).filter((f) => f.endsWith(".js") && f !== "sw.js").sort()];
  const hash = createHash("sha256");
  for (const f of files) hash.update(f).update(f === "index.html" ? index : read(f));
  const list = JSON.stringify(["./", ...files.filter((f) => f !== "index.html")]);
  const sw = read("sw.js").replace(/^const VERSION = .*$/m, `const VERSION = "${hash.digest("hex").slice(0, 12)}";`).replace(/^const FILES = .*$/m, `const FILES = ${list};`);
  return { index, sw };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { index, sw } = shell();
  writeFileSync(at("index.html"), index);
  writeFileSync(at("sw.js"), sw);
}
