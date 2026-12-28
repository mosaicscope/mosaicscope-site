import { h } from "./dom";
import { EMOTES } from "../sim/StreetGoals";

/** Eight emotes around the middle of the screen: click, tap, or press 1-8. */
export class EmoteWheel {
  readonly el: HTMLElement;
  constructor(private play: (id: string) => void) {
    this.el = h("div.emote-wheel.hidden", { role: "group", "aria-label": "Emotes", onpointerdown: (e: Event) => { e.stopPropagation(); if (e.target === this.el) this.show(false); } },
      [h("div.emote-ring", null, [...EMOTES.map((e, i) => { const a = i / EMOTES.length * Math.PI * 2 - Math.PI / 2; return h("button.emote", { "aria-label": e.label, style: { left: `${50 + Math.cos(a) * 38}%`, top: `${50 + Math.sin(a) * 38}%` }, onclick: () => this.pick(i) }, [h("span", { text: e.icon, "aria-hidden": "true" }), h("b", { text: e.label })]); }), h("button.emote-close", { "aria-label": "Close emotes", text: "×", onclick: () => this.show(false) })])]);
  }
  get open(): boolean { return !this.el.classList.contains("hidden"); }
  show(on = !this.open): void { this.el.classList.toggle("hidden", !on); }
  pick(i: number): void { const e = EMOTES[i]; if (!e) return; this.show(false); this.play(e.id); }
}
