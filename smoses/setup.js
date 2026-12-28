// The one-time setup, shown on first opening. Signing in to an account that's already set up skips the lot.
import { TOPICS } from "./engine.js";
const NEED = ["alert"];
export function setup({ box, el, key, choices, prefs, save, faces, clocks, signIn, rest, setMic, done }) {
  let at = 0; const chips = (list, on, flip) => el("div", { className: "chips-row" }, ...list.map(([id, name]) => { const b = key(name, () => { flip(id); b.setAttribute("aria-pressed", String(on(id))); }, on(id)); return b; }));
  const row = (name, control) => el("div", { className: "taste" }, el("span", { textContent: name }), control), tick = (name, on, set) => { const i = el("input", { type: "checkbox", checked: on, onchange: () => set(i.checked) }); return el("label", { className: "switch" }, i, el("span", { textContent: name })); };
  const time = (label, k) => { const i = el("input", { type: "time", value: prefs[k], onchange() { prefs[k] = i.value; save(); } }); i.setAttribute("aria-label", label); return i; };
  const steps = [
    () => ["Welcome to Smoses", "Set it up once and it runs by itself from then on. Sign in, and any other phone, tablet or old laptop you add is ready the moment you sign in there too.", signIn(() => (prefs.setUp ? finish() : go(1))), "Skip the account"],
    () => ["What do you want to hear about?", "Pick as many as you like. Everything else is still there, just lower down.", chips(TOPICS.map((t) => [t.id, t.name]), (id) => prefs.topics[id] > 0, (id) => { prefs.topics[id] = prefs.topics[id] > 0 ? 0 : 2; save(); })],
    () => ["When should it speak up?", "You can always press play or ask. This is what it says without being asked.", el("div", { className: "rows" },
      row("Tell me about", choices("Tell me about", [["Nothing", "none"], ["Emergencies", "alerts"], ["Big stories", "big"], ["Everything", "all"]], prefs.how, (v) => { prefs.how = v; save(); })),
      row("How often", choices("How often", [["Right away", 0], ["15 min", 15], ["30 min", 30], ["Hourly", 60]], prefs.every, (v) => { prefs.every = v; save(); })),
      row("Say the time", choices("Say the time", [["Never", 0], ["15 min", 15], ["30 min", 30], ["Hourly", 60]], prefs.clock, (v) => { prefs.clock = v; save(); })),
      row("Quiet hours", el("div", { className: "times" }, time("Quiet from", "quietFrom"), "to", time("Quiet until", "quietTo")))), null, "Emergencies you asked for still come through in quiet hours."],
    () => ["Who should read to you?", "Tap a face to hear them. AI voices download once, then work on this device.", faces(true)],
    () => ["Pick a clock", "This is what the screen rests on. Tap it, press a key or speak, and it asks what you'd like.", clocks()],
    () => ["How will you use this device?", "", el("div", { className: "rows" },
      tick("Always on: this device just runs Smoses, resting on the clock", prefs.kiosk, (v) => { prefs.kiosk = v; prefs.restAfter = v ? 2 : prefs.restAfter; save(); }),
      tick("Listen for “Smoses” when I speak", prefs.mic, (v) => setMic(v)),
      tick("Show the weather on the clock", !!prefs.place, (v) => { if (v) rest.place().catch(() => {}); else prefs.place = null; save(); }),
      row("Clock comes on after", choices("Clock comes on after", [["Never", 0], ["2 min", 2], ["10 min", 10], ["30 min", 30]], prefs.restAfter, (v) => { prefs.restAfter = v; save(); })))],
  ];
  const finish = () => { prefs.setUp = true; save(); box.close(); done(); };
  function go(n) {
    if (n >= steps.length) return finish(); at = n;
    const [title, text, body, skip, small] = steps[n](), h = el("h2", { textContent: title, tabIndex: -1 });
    const next = key(n === steps.length - 1 ? "Start" : skip || "Next", () => go(n + 1)); if (!skip) next.classList.add("key--live");
    box.replaceChildren(el("div", { className: "setup__in" }, el("p", { className: "who", textContent: `Step ${n + 1} of ${steps.length}` }), h, text ? el("p", { className: "soft", textContent: text }) : null, body, small ? el("p", { className: "who", textContent: small }) : null), el("div", { className: "setup__foot" }, n ? key("Back", () => go(n - 1)) : null, next));
    h.focus({ preventScroll: true }); box.firstChild.scrollTop = 0;
  }
  return { open() { for (const id of NEED) prefs.topics[id] ??= 2; go(0); if (!box.open) box.showModal(); }, redraw: () => box.open && at === 3 && go(3), get at() { return at; } };
}
