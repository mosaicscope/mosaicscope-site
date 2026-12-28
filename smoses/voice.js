// Ears and mouth for Smoses, using the speech features built into the browser (no keys, no downloads).
// Listener: keeps the microphone open and restarts itself. It only acts on a sentence with the wake word "Smoses" in it, or on
// one said within a few seconds of the last command, so it ignores the room and its own voice.
// Speaker: reads text out one sentence at a time, because browsers cut off long passages.

const NUM = { one: 1, first: 1, two: 2, second: 2, three: 3, third: 3, four: 4, fourth: 4, five: 5, fifth: 5, six: 6, sixth: 6, seven: 7, seventh: 7, eight: 8, eighth: 8, nine: 9, ninth: 9, ten: 10, tenth: 10 };
const number = (t) => { const m = t.match(/\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\b/); return m ? NUM[m[1]] || Number(m[1]) : 0; };

const TOPIC_WORDS = [
  ["ai", /\b(a\.? ?i\.?|artificial intelligence)\b/], ["security", /\b(security|hack(s|ing|ers)?|cyber)\b/], ["policy", /\b(law|legal|policy|politics|regulation)\b/],
  ["business", /\b(business|money|markets?|startups?)\b/], ["gadgets", /\b(gadgets?|phones?|devices)\b/], ["chips", /\b(chips?|computing|hardware)\b/],
  ["software", /\b(software|web|coding|programming)\b/], ["social", /\bsocial( media)?\b/], ["space", /\b(space|science|robots?)\b/],
  ["cars", /\b(cars?|energy|electric)\b/], ["gaming", /\b(gaming|games?)\b/],
];
const topicIn = (t) => TOPIC_WORDS.find(([, re]) => re.test(t))?.[0] || "";

// "Smoses" isn't in any dictionary, so this also accepts what browsers tend to write down instead
const HEARD = "smos+[aeiou]s|smoses|smozes|smosses|smosis|osmosis|(?:it'?s |s |'s )?moses|s ?mosis|small moses|some moses";
let wake = null;
/** Extra spellings the user has added in Settings, for accents and microphones that hear it differently. */
export function setNicknames(list = []) {
  const extra = list.map((w) => w.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).filter((w) => w.length > 2);
  wake = new RegExp(`\\b(?:hey |ok |okay )?(?:${[HEARD, ...extra].join("|")})\\b[\\s,.!?]*`, "i");
}
setNicknames();

/** What was said, to what to do. Returns null when it wasn't meant for the app or made no sense. */
export function parseCommand(said, awake = false) {
  const text = String(said || "").trim(), hit = text.match(wake);
  if (!hit && !awake) return null;
  const t = (hit ? text.slice(hit.index + hit[0].length) : text).toLowerCase().replace(/[.,!?]+/g, " ").replace(/\s+/g, " ").trim().replace(/^(please|can you|could you|would you) /, "").replace(/ please$/, "");
  const is = (re) => re.test(t), out = (cmd, extra = {}) => ({ cmd, ...extra });
  if (!t) return hit ? out("wake") : null;
  if (is(/^(stop listening|go to sleep|mic(rophone)? off|turn off the mic(rophone)?)\b/)) return out("sleep");
  if (is(/^(stop|quiet|shut up|shush|enough|cancel|be quiet)\b/)) return out("stop");
  if (is(/^(pause|hold on|wait)\b/)) return out("pause");
  if (is(/^(resume|continue|carry on|keep going|unpause)\b/)) return out("resume");
  if (is(/^(next|skip)\b/)) return out("next");
  if (is(/^(previous|back|go back|last one)\b/)) return out("previous");
  if (is(/^(repeat|again|say that again|what was that)\b/)) return out("repeat");
  if (is(/^(faster|speed up)\b/)) return out("faster");
  if (is(/^(slower|slow down)\b/)) return out("slower");
  if (is(/^(more like this|i like this|like this)\b/)) return out("like");
  if (is(/^(less like this|not interested|hide (this|it)|don'?t like this|boring)\b/)) return out("dislike");
  if (is(/^(read|scan|open|show|give)( me)?( the| this| that)?( whole| full| entire)( story| article| page| thing| text)?\b/) || is(/^(scan|read) (this|that|it|the page|this page|the article|the story)$/)) return out("full", { n: number(t) });
  if (is(/^(tell me more|more( detail| about (this|that|it))?|go deeper|who else)\b/)) return out("more", { n: number(t) });
  if (is(/^(show|open|read|play)( me)?( my)? saved\b/) || t === "saved") return out("filter", { arg: "saved", read: is(/^(read|play)/) });
  if (is(/^(save|bookmark|keep)\b/)) return out("save", { n: number(t) });
  if (is(/^open\b/) && !topicIn(t)) return out("open", { n: number(t) });
  if (is(/^(refresh|update|check again|reload)\b/)) return out("refresh");
  if (is(/^(help|what can (you|i) (do|say)|commands)\b/)) return out("help");
  const find = t.match(/^(?:search|look|find|show me stories|any news|what'?s happening|what about|news)(?: for| about| on| with)*\s+(.+)$/);
  if (find && !/^(new|the latest)$/.test(find[1])) return out("search", { arg: find[1].replace(/^(anything|stories|news) (about|on) /, ""), read: !is(/^(search|show)/) });
  if (is(/\b(what'?s new|anything new|new stories|latest)\b/)) return out("filter", { arg: "new", read: !is(/^show/) });
  const topic = topicIn(t), read = is(/^(read|play|tell|give|brief)\b/);
  if (topic && (read || is(/^(show|open|go to|switch to|filter)\b/) || t.split(" ").length <= 3)) return out("filter", { arg: topic, read });
  if (is(/^(show|go to)\b.*\b(everything|all|top|home)\b/)) return out("filter", { arg: "top", read: false });
  if (is(/^(read|play)\b.*\b(number|story|the (first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth))\b/) && number(t) && !is(/\btop\b/)) return out("read", { from: number(t) });
  if (read || is(/\b(headlines|the news|brief me|briefing|catch me up)\b/) || is(/^(start|go)\b/)) return out("read", { from: 1, count: is(/\btop\b/) ? number(t) : 0, headlines: is(/\bheadlines\b/) });
  return hit ? out("unknown", { arg: t }) : null;       // just someone talking
}

export class Listener {
  constructor({ onSpeech, onState }) {
    this.Rec = globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition;
    this.onSpeech = onSpeech; this.onState = onState;
    this.on = false; this.fails = 0;
  }
  get supported() { return !!this.Rec; }
  async start() {
    if (!this.supported || this.on) return;
    this.on = true; this.fails = 0;
    this.lang = /^en/i.test(navigator.language) ? navigator.language : "en-US";
    // newer Chrome can recognise speech on the device; use that when the language pack is already there
    this.local = false;
    try { this.local = (await this.Rec.available?.({ langs: [this.lang], processLocally: true })) === "available"; } catch { /* older browser */ }
    if (this.on) this.open();
  }
  open() {
    const r = (this.rec = new this.Rec());
    r.continuous = true; r.interimResults = false; r.lang = this.lang;
    if (this.local) r.processLocally = true;
    const began = Date.now();
    r.onstart = () => this.onState("listening");
    r.onresult = (e) => {
      this.fails = 0;
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) this.onSpeech(e.results[i][0].transcript.trim());
    };
    r.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") { this.on = false; this.onState("blocked"); }
      else if (e.error === "audio-capture") { this.on = false; this.onState("nomic"); }
      else if (e.error === "network") { this.fails++; this.onState("retrying"); }
    };
    // browsers end a session after a silence; always listening means opening the next one
    r.onend = () => {
      if (!this.on || this.rec !== r) return;
      if (Date.now() - began < 1000) this.fails++;
      this.timer = setTimeout(() => this.on && this.open(), Math.min(30000, 250 * 2 ** Math.min(this.fails, 7)));
    };
    try { r.start(); } catch { this.fails++; r.onend(); }
  }
  stop() {
    if (!this.on) return;
    this.on = false; clearTimeout(this.timer);
    const r = this.rec; this.rec = null;
    try { r?.abort(); } catch { /* already closed */ }
    this.onState("off");
  }
}

export function sentences(text, max = 220) {
  const out = [];
  for (const s of String(text || "").split(/(?<=[.!?…])\s+/)) {
    let rest = s.trim();
    while (rest.length > max) {
      let cut = Math.max(rest.lastIndexOf(", ", max), rest.lastIndexOf("; ", max));
      if (cut < max * 0.4) cut = rest.lastIndexOf(" ", max);
      if (cut < 1) cut = max;
      out.push(rest.slice(0, cut + 1).trim()); rest = rest.slice(cut + 1).trim();
    }
    if (rest) out.push(rest);
  }
  return out;
}

export class Speaker {
  constructor({ onBlocked, onPart }) { this.onPart = onPart; this.synth = globalThis.speechSynthesis; this.onBlocked = onBlocked; this.rate = 1; this.pitch = 1; this.voice = ""; this.run = 0; this.speaking = false; }
  get supported() { return !!this.synth && typeof SpeechSynthesisUtterance !== "undefined"; }
  /** English voices on this device, the most natural-sounding first. */
  voices() {
    if (!this.supported) return [];
    const good = (v) => (/natural|neural|premium|enhanced|siri/i.test(v.name) ? 3 : /google|online/i.test(v.name) ? 2 : /compact|espeak/i.test(v.name) ? 0 : 1);
    return this.synth.getVoices().filter((v) => /^en/i.test(v.lang)).sort((a, b) => good(b) - good(a) || a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name));
  }
  /** Resolves true when everything was said, false when it was cut short. */
  say(text, voice = this.voice) {
    if (!this.supported) return Promise.resolve(false);
    this.stop();
    const run = this.run, parts = [text].flat().flatMap((t) => sentences(t));
    this.speaking = true;
    return new Promise((done) => {
      const finish = (ok) => { if (run === this.run) this.speaking = false; done(ok); };
      this.finish = finish;
      const step = (i) => {
        if (run !== this.run) return finish(false);
        if (i >= parts.length) return finish(true);
        const u = (this.now = new SpeechSynthesisUtterance(parts[i]));   // kept on "this" so it isn't collected mid-sentence
        const v = this.voices().find((x) => x.voiceURI === voice);
        if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-GB";
        u.rate = this.rate; u.pitch = this.pitch;
        u.onend = () => step(i + 1);
        u.onerror = (e) => {
          if (run === this.run && e.error === "not-allowed") this.onBlocked();
          finish(false);
        };
        this.onPart?.(parts[i]);
        this.synth.speak(u);
      };
      step(0);
    });
  }
  stop() {
    this.run++; this.speaking = false;
    if (this.supported) this.synth.cancel();
    const f = this.finish; this.finish = null; f?.(false);
  }
}
