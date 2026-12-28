import { h } from "./dom";

export interface Command { group: string; label: string; run: () => void; /** other words people search for */ also?: string; key?: string; main?: boolean }

/** Every word typed must start a word of the command (label, group or synonyms); label hits come first. */
export function findCommands(list: readonly Command[], query: string): Command[] {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean); if (!words.length) return [...list];
  const score = (c: Command): number => {
    const label = c.label.toLowerCase(), all = `${label} ${c.group.toLowerCase()} ${(c.also ?? "").toLowerCase()}`.split(/[^a-z0-9]+/); let n = 0;
    for (const w of words) { if (!all.some(a => a.startsWith(w))) return -1; n += label.startsWith(w) ? 3 : label.split(/[^a-z0-9]+/).some(a => a.startsWith(w)) ? 2 : 1; }
    return n;
  };
  return list.map((c, i) => ({ c, i, s: score(c) })).filter(r => r.s >= 0).sort((a, b) => b.s - a.s || a.i - b.i).map(r => r.c);
}

const TOP = "Top"; // phones open on this tab: the main command of every section
/** The one game menu: a search box, what you used last, and every command in columns (tabs on a phone). */
export class GameMenu {
  readonly el: HTMLElement; readonly toggle: HTMLButtonElement;
  private search: HTMLInputElement; private body: HTMLElement; private tabs: HTMLElement; private tab: string; private groups: string[];
  constructor(private commands: Command[], private recent: () => string[], private used: (label: string) => void, private onOpen: () => void, private onClose: () => void) {
    this.groups = [...new Set(commands.map(c => c.group))]; this.tab = TOP;
    this.search = h("input.menu-search", { type: "search", placeholder: "Find anything", "aria-label": "Find a menu command", autocomplete: "off", spellcheck: "false", oninput: () => this.draw(), onkeydown: (e: KeyboardEvent) => {
      if (e.key === "Enter") { e.preventDefault(); this.body.querySelector<HTMLButtonElement>("button")?.click(); }
      if (e.key === "ArrowDown") { e.preventDefault(); this.body.querySelector<HTMLButtonElement>("button")?.focus(); }
      if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); this.show(false); }
    } }) as HTMLInputElement;
    this.tabs = h("div.menu-tabs", { role: "group", "aria-label": "Menu sections" }); this.body = h("div.menu-body");
    this.el = h("nav.game-menu", { "aria-label": "More game options" }, [h("div.menu-head", null, [this.search, h("button.btn.acid", { text: "Resume game", onclick: () => this.pick(this.commands.find(c => c.label === "Resume game")!) })]), this.tabs, this.body]);
    this.toggle = h("button.btn.menu-toggle", { text: "☰ Menu", "aria-label": "Menu", "aria-expanded": "false", onclick: () => this.show(!this.open) }) as HTMLButtonElement;
    document.addEventListener("pointerdown", e => { if (this.open && e.target instanceof Node && !this.el.contains(e.target) && !this.toggle.contains(e.target)) this.show(false); }, { capture: true });
  }
  get open(): boolean { return !!this.el.closest(".bar")?.classList.contains("open"); }
  show(on: boolean, find = false): void {
    const was = this.open; this.el.closest(".bar")?.classList.toggle("open", on); this.toggle.setAttribute("aria-expanded", String(on));
    if (on) { this.search.value = ""; this.draw(); this.onOpen(); if (find) this.search.focus(); } else if (was) { this.search.blur(); this.onClose(); }
  }
  private pick(c: Command): void { this.show(false); if (c.label !== "Resume game") this.used(c.label); c.run(); }
  private button(c: Command): HTMLElement { return h("button.btn.menu-item" + (c.main ? ".main" : ""), { onclick: () => this.pick(c), "aria-label": c.label }, [h("span", { text: c.label }), c.key ? h("kbd", { text: c.key, "aria-hidden": "true" }) : null]); }
  private draw(): void {
    const q = this.search.value.trim(), list = this.commands.filter(c => c.label !== "Resume game");
    this.el.classList.toggle("finding", !!q); this.tabs.hidden = !!q;
    if (q) { const hits = findCommands(list, q); this.body.replaceChildren(h("section.menu-col.on", null, hits.length ? hits.map(c => this.button(c)) : [h("p", { text: "Nothing matches. Try a shorter word." })])); return; }
    this.tabs.replaceChildren(...[TOP, ...this.groups].map(g => h("button.btn", { text: g, "aria-pressed": String(g === this.tab), onclick: () => { this.tab = g; this.draw(); } })));
    const recent = this.recent().map(l => list.find(c => c.label === l)).filter((c): c is Command => !!c);
    this.body.replaceChildren(...(recent.length ? [h("div.menu-recent", { role: "group", "aria-label": "Recently used" }, [h("b", { text: "Recent" }), ...recent.map(c => h("button.btn", { text: c.label, "aria-label": "Recent: " + c.label, onclick: () => this.pick(c) }))])] : []),
      h("section.menu-col.menu-top" + (this.tab === TOP ? ".on" : ""), { "aria-label": TOP }, list.filter(c => c.main).map(c => this.button(c))),
      ...this.groups.map(g => h("section.menu-col" + (g === this.tab ? ".on" : ""), { "aria-label": g }, [h("h3.menu-group", { text: g }), ...list.filter(c => c.group === g).map(c => this.button(c))])));
  }
}
