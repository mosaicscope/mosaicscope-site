// Slides extras: a pace line for timed talks, and a look at the slide from the back of the room.
import { el, ask } from "./ui.js";
import { show } from "./tools.js";

const count = (t) => (String(t || "").match(/\S+/g) || []).length;
// Shares the time out by how much there is to say: speaker notes if there are any, else the words on the slide.
export function budgets(slides, seconds) {
  const weight = slides.map((s) => 10 + 0.4 * (count(s.notes) || 1.5 * s.els.filter((e) => !e.number).reduce((n, e) => n + count(e.text), 0)));
  const all = weight.reduce((a, b) => a + b, 0) || 1;
  return weight.map((w) => (w / all) * seconds);
}
// where you are against the plan, in seconds; positive means running late
export function lateness(plan, spent, i) {
  const used = spent.reduce((a, b) => a + b, 0), begin = plan.slice(0, i).reduce((a, b) => a + b, 0);
  return used < begin ? used - begin : Math.max(0, used - begin - plan[i]);
}
const clock = (s) => { s = Math.round(Math.abs(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

export function pacer(deck, from) {
  const slides = deck.slides.slice(from), plan = budgets(slides, deck.pace * 60), spent = slides.map(() => 0);
  let at = 0, last = performance.now();
  const fill = el("i"), words = el("span", { hidden: true }), node = el("div", { className: "pace" }, fill, words);
  const tick = () => {
    const now = performance.now();
    spent[at] += (now - last) / 1000;
    last = now;
    const late = lateness(plan, spent, at);
    fill.style.width = Math.min(100, (spent[at] / plan[at]) * 100) + "%";
    node.classList.toggle("late", late > 0);
    const left = plan[at] - spent[at];
    words.textContent = `${left >= 0 ? clock(left) + " left on this slide" : "Time to move on"} · ${Math.abs(late) < 5 ? "on time" : clock(late) + (late > 0 ? " behind" : " ahead")}`;
  };
  const timer = setInterval(tick, 250);
  return {
    node, go(i) { tick(); at = Math.max(0, Math.min(slides.length - 1, i - from)); tick(); },
    toggle: () => (words.hidden = !words.hidden),
    stop() {
      tick();
      clearInterval(timer);
      const total = spent.reduce((a, b) => a + b, 0);
      if (total < 15) return;
      show("How the talk went", [el("p", {}, `${clock(total)} used of ${clock(deck.pace * 60)}.`),
        el("table", { className: "files" }, el("tbody", {}, el("tr", {}, ["Slide", "Planned", "Took"].map((h) => el("th", {}, h))),
          spent.map((s, i) => s && el("tr", {}, el("td", {}, String(from + i + 1)), el("td", {}, clock(plan[i])), el("td", { className: s > plan[i] * 1.25 ? "warn" : "" }, clock(s) + (s > plan[i] * 1.25 ? " (over)" : ""))))))]);
    },
  };
}

// Colour vision matrices: Machado, Oliveira and Fernandes, 2009.
const EYES = {
  deutan: "0.367 0.861 -0.228 0 0 0.280 0.673 0.047 0 0 -0.012 0.043 0.969 0 0 0 0 0 1 0",
  protan: "0.152 1.053 -0.205 0 0 0.115 0.786 0.099 0 0 -0.004 -0.048 1.052 0 0 0 0 0 1 0",
  tritan: "1.256 -0.077 -0.179 0 0 -0.078 0.931 0.148 0 0 0.005 0.691 0.304 0 0 0 0 0 1 0",
};
const VIEWS = [["Front row", ""], ["Back row", "blur(2.6px)"], ["Sunny room", "contrast(.45) brightness(1.35)"], ["Red-green (deutan)", "url(#eye-deutan)"], ["Red-green (protan)", "url(#eye-protan)"], ["Blue-yellow (tritan)", "url(#eye-tritan)"]];
// From six screen-widths away, letters much under this are hard work on a 540-high slide.
export const READABLE = 18;
export const tooSmall = (slides) => slides.flatMap((s, i) => s.els.filter((e) => e.type !== "image" && !e.number && e.text?.trim() && e.size < READABLE).map((e) => ({ slide: i, e })));

export function slideExtras({ deck, index, commit, slideNode, fit }) {
  async function pace() {
    const v = await ask("Pace line", [{ name: "m", label: "Minutes for the whole talk (0 turns it off). Your notes decide how long each slide gets. While presenting, press T for the clock.", type: "number", value: deck.pace || 10 }], "Set");
    if (!v) return;
    deck.pace = Math.min(600, Math.max(0, +v.m || 0));
    commit();
    show("Pace line", deck.pace ? "Set. A thin line along the bottom fills as each slide’s time runs out, and turns orange when you are late. Press Present to start." : "Off.");
  }
  function backRow() {
    let i = index(), view = 1;
    const host = el("div", { className: "squint" }), small = el("div"), where = el("span", { className: "dim" });
    const filters = el("span");
    filters.innerHTML = `<svg width="0" height="0" aria-hidden="true" style="position:absolute">${Object.entries(EYES).map(([k, m]) => `<filter id="eye-${k}"><feColorMatrix values="${m}"/></filter>`).join("")}</svg>`;
    const views = VIEWS.map(([name], k) => el("button", { onclick: () => { view = k; draw(); } }, name));
    const draw = () => {
      const n = slideNode(deck.slides[i]);
      n.style.filter = VIEWS[view][1];
      host.replaceChildren(n);
      fit(n, host);
      where.textContent = `Slide ${i + 1} of ${deck.slides.length}`;
      views.forEach((b, k) => b.setAttribute("aria-pressed", String(k === view)));
      const list = tooSmall(deck.slides);
      small.replaceChildren(...(list.length ? [el("p", {}, `${list.length} ${list.length > 1 ? "pieces of text are" : "piece of text is"} too small to read from the back:`),
        el("ul", {}, list.slice(0, 6).map(({ slide, e }) => el("li", {}, `Slide ${slide + 1}: “${e.text.trim().slice(0, 50)}”`))),
        el("button", { onclick: () => { for (const { e } of list) e.size = READABLE; commit(); draw(); } }, "Make them bigger")] : [el("p", { className: "dim" }, "All the text is big enough to read from the back of an ordinary room.")]));
    };
    const turn = (d) => () => { i = (i + d + deck.slides.length) % deck.slides.length; draw(); };
    show("From the back row", [host, el("div", { className: "chips" }, el("button", { onclick: turn(-1), "aria-label": "Previous slide" }, "←"), where, el("button", { onclick: turn(1), "aria-label": "Next slide" }, "→")), el("div", { className: "chips" }, views), small, filters]);
    draw();
  }
  const menu = [["pace", "Pace line", pace], ["back", "From the back row", backRow]];
  return { menu, tools: menu.map(([, name, run]) => ["Extras", name, run]) };
}
