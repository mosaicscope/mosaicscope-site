import { calculate } from "./calc.js";
import { moodOf, polish } from "./mood.js";
// Ears and mouth for Smoses. Listening uses the browser's own speech features; speaking uses those or the AI voices in ai-voice.js.
// Listener: keeps the microphone open and restarts itself. It only acts on a sentence with the wake word "Smoses" in it, or on
// one said within a few seconds of the last command, so it ignores the room and its own voice.
// Speaker: reads text out one sentence at a time, because browsers cut off long passages.

const NUM = { one: 1, first: 1, two: 2, second: 2, three: 3, third: 3, four: 4, fourth: 4, five: 5, fifth: 5, six: 6, sixth: 6, seven: 7, seventh: 7, eight: 8, eighth: 8, nine: 9, ninth: 9, ten: 10, tenth: 10 };
const number = (t) => { const m = t.match(/\b(\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\b/); return m ? NUM[m[1]] || Number(m[1]) : 0; };

const TOPIC_WORDS = [
  ["alert", /\b(emergenc(y|ies)|alerts?|disasters?|earthquakes?|warnings?)\b/],  ["watch", /\b(whistle ?-?blow\w*|leaks?|investigations?|corruption)\b/], ["world", /\b(world|current (events|affairs)|international|global)\b/],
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
  // web addresses, before their dots are lost: "scan bbc.com", "add techcrunch dot com"
  const spoken = (hit ? text.slice(hit.index + hit[0].length) : text).toLowerCase().trim().replace(/[.!?]+$/, "").match(/^(?:please )?(add|scan|read|open|go to)(?: the| my)?(?: website| site| page)?\s+((?:[a-z0-9-]+(?:\s?dot\s?|\.))+[a-z]{2,}(?:\/\S*)?)$/);
  if (spoken) return out(spoken[1] === "add" ? "addsite" : "address", { arg: spoken[2].replace(/\s?dot\s?/g, ".") });
  const raw = (hit ? text.slice(hit.index + hit[0].length) : text).trim().replace(/^(please|can you|could you) /i, "");
  if (is(/^(go to sleep|sleep( mode| now)?|good ?night|(show|open)( me)?( the)? clock|clock|sleep screen)$/)) return out("rest");
  if (is(/^(wake up|good morning|hello|hey|hi)$/)) return out("wake");
  if (is(/^((go |make it )?full ?screen|(exit|leave|close) full ?screen)$/)) return out("fullscreen");
  if (is(/^(what('?s| is| are you)( happening| going on| doing)( in the background| right now)?|what are you (up to|doing)|activity( log)?|show( me)?( the)? (activity|log))$/)) return out("log");
  if (is(/^(what'?s|what is|how'?s) the (weather|temperature)\b/)) return out("weather");
  if (is(/^(how fast is|test|show( me)?|check) (my|this|the) (computer|pc|laptop|phone|device|machine)\b/) || is(/^(computer|system) (stats|info|speed)$/)) return out("computer");
  if (is(/^(open |start |show )?(the |a |my |new )*(writer|document|word|spreadsheet|sheet|excel|studio)s?$/)) return out("studio", { arg: /sheet|excel/.test(t) ? "sheet" : "doc" });
  if (is(/^(fact ?check|check) (this|that|it|the (story|headline))$/)) return out("check");
  if (calculate(raw) || /\bprimes? .*(below|under|up to|less than)\b/.test(t) || is(/^(define|definition of|meaning of|what does .+ mean$|fact[- ]?check|is it true|ask )/)) return out("ask", { arg: raw.replace(/^ask (me |you |about )?/i, "") });
  if (is(/^(close|turn off|stop)( the| my)? (web ?)?cam(era)?\b/)) return out("close");
  if (is(/^((open|turn on|use|start|show)( me)? )?(the |my )?(web ?)?cam(era)?$/) || is(/^(scan|read)( this| that| it)? (with|using|on|from) (the |my )?(web ?)?cam(era)?\b/)) return out("camera");
  if (is(/^(snap|capture|take (a |the )?(picture|photo|shot))\b/)) return out("snap");
  if (is(/^(next|another|different|change( the| your)?) voice$/)) return out("voice", { arg: "" });
  const use = t.match(/^(?:use|(?:change|switch|set)(?: the| your)?(?: voice)?(?: to)?) (?:the )?(.+?)(?:'s)?( voice)?$/);
  if (use && !/^(on|off|websites?|everything|top|all)\b/.test(use[1]) && !/ (on|off)$/.test(use[1]) && !topicIn(use[1])) return out("voice", { arg: use[1].replace(/ voice$/, "") });
  if (is(/^(open |show |go to )?(the |my )?(\w+ )?settings$/)) return out("settings", { arg: /voice/.test(t) ? "voices" : /topic/.test(t) ? "topics" : /\bads?\b|page/.test(t) ? "ads" : /mic/.test(t) ? "mic" : "sites" });
  if (is(/^close\b/)) return out("close");
  if (is(/^(scroll|page) (up|down)\b/) || is(/^(go to |back to )(the )?(top|bottom)( of the page)?$/)) return out("scroll", { arg: t.match(/up|down|top|bottom/)[0] });
  if (is(/^(read |use )?(full stories|summaries|short versions?)$/)) return out("depth", { arg: /full/.test(t) });
  if (is(/^(louder|turn (it|that) up|volume up)\b/)) return out("volume", { arg: 0.2 });
  if (is(/^(quieter|softer|turn (it|that) down|volume down)\b/)) return out("volume", { arg: -0.2 });
  if (is(/^what('?s| is) the time|^what time\b/)) return out("time");
  const flip = t.match(/^(?:turn|switch) (on|off) (.+)$/) || t.match(/^(?:turn|switch) (.+) (on|off)$/)?.map((x, i, m) => m[[0, 2, 1][i]]);
  if (flip && !/\bmic(rophone)?\b/.test(flip[2])) return out("site", { arg: flip[2].replace(/^the /, ""), on: flip[1] === "on" });
  const taste = t.match(/^(follow|unfollow|mute|unmute) (.+)$/);
  if (taste && topicIn(taste[2])) return out("taste", { arg: topicIn(taste[2]), value: { follow: 2, mute: -3 }[taste[1]] || 0 });
  if (is(/^(stop listening|mic(rophone)? off|turn off the mic(rophone)?)\b/)) return out("sleep");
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
  if (is(/^(give me |tell me |read me |read )?(just |only )?the facts\b/) || is(/^(what'?s|what is|what do we|what we) (known?|really happen\w*|actually happen\w*|the truth)\b/) || is(/^(why|why did (this|that|it) happen|cut the (crap|bull\w*|fluff))$/)) return out("facts", { n: number(t) });
  if (is(/^(read|scan|open|show|give)( me)?( the| this| that)?( whole| full| entire)( story| article| page| thing| text)?\b/) || is(/^(scan|read) (this|that|it|the page|this page|the article|the story)$/)) return out("full", { n: number(t) });
  if (is(/^(tell me more|more( detail| about (this|that|it))?|go deeper|who else)\b/)) return out("more", { n: number(t) });
  if (is(/^(show|open|read|play)( me)?( my)? saved\b/) || t === "saved") return out("filter", { arg: "saved", read: is(/^(read|play)/) });
  if (is(/^(save|bookmark|keep)\b/)) return out("save", { n: number(t) });
  if (is(/^open\b/) && !topicIn(t)) return out("open", { n: number(t) });
  if (is(/^(refresh|update|check again|reload)\b/)) return out("refresh");
  if (is(/^(help|what can (you|i) (do|say)|commands)\b/)) return out("help");
  if (is(/^(brief me|(give me |play )?(my |the |a )?(briefing|round ?up)|catch me up)\b/)) return out("brief");
  const book = t.match(/^(?:find|search for|get|look for|look up)(?: me)?(?: the| a)? books? (?:called |about |on |by )?(.+)$/);
  if (book) return out("research", { arg: book[1], books: true });
  const dig = t.match(/^(?:research|look into|dig into|investigate|find out(?: about)?|learn about|look up) (.+)$/);
  if (dig) return out("research", { arg: dig[1] });
  const find = t.match(/^(?:search|look|find|show me stories|any news|what'?s happening|what about|news)(?: for| about| on| with)*\s+(.+)$/);
  if (find && !/^(new|the latest)$/.test(find[1])) return out("search", { arg: find[1].replace(/^(anything|stories|news) (about|on) /, ""), read: !is(/^(search|show)/) });
  if (is(/\b(what'?s new|anything new|new stories|latest)\b/)) return out("filter", { arg: "new", read: !is(/^show/) });
  if (is(/^(who|what|why|when|where|which|how|is|are|was|were|does|do|did|will|should)\b.* .+/)) return out("ask", { arg: raw });
  const topic = topicIn(t), read = is(/^(read|play|tell|give|brief)\b/);
  if (topic && (read || is(/^(show|open|go to|switch to|filter)\b/) || t.split(" ").length <= 3)) return out("filter", { arg: topic, read });
  if (is(/^(show|go to)\b.*\b(everything|all|top|home)\b/)) return out("filter", { arg: "top", read: false });
  if (is(/^(read|play)\b.*\b(number|story|the (first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth))\b/) && number(t) && !is(/\btop\b/)) return out("read", { from: number(t) });
  if (read || is(/\b(headlines|the news)\b/) || is(/^(start|go)\b/)) return out("read", { from: 1, count: is(/\btop\b/) ? number(t) : 0, headlines: is(/\bheadlines\b/) });
  return hit ? out("unknown", { arg: t, guess: closest(t) }) : null;       // just someone talking
}

// When nothing above matched exactly, find the command it's talking about anyway. Each entry's "words" are
// the words real people use for it; the overlap with what was said picks the closest one, never an exact rule.
const EXAMPLES = [
  { words: "brief me catch up quick briefing roundup summary everything happening", cmd: { cmd: "brief" }, describe: "give you a quick briefing" },
  { words: "read news headlines play story stories start go aloud listen", cmd: { cmd: "read", from: 1, count: 0, headlines: false }, describe: "read you the news" },
  { words: "facts truth really happened happening cut fluff bull crap why plain", cmd: { cmd: "facts", n: 0 }, describe: "give you just the facts on this story" },
  { words: "more detail deeper else else else tell about this explain", cmd: { cmd: "more", n: 0 }, describe: "tell you more about this" },
  { words: "save bookmark keep remember this story later", cmd: { cmd: "save", n: 0 }, describe: "save this story" },
  { words: "camera webcam scan picture look point show", cmd: { cmd: "camera" }, describe: "open the camera" },
  { words: "next skip another different change story", cmd: { cmd: "next" }, describe: "skip to the next story" },
  { words: "pause hold wait second moment", cmd: { cmd: "pause" }, describe: "pause" },
  { words: "stop quiet shush enough silence talking", cmd: { cmd: "stop" }, describe: "stop talking" },
  { words: "resume continue carry keep going unpause again", cmd: { cmd: "resume" }, describe: "keep going" },
  { words: "new anything latest fresh happening stories updates", cmd: { cmd: "filter", arg: "new", read: false }, describe: "show what's new" },
  { words: "settings preferences options setup configure customise customize", cmd: { cmd: "settings", arg: "sites" }, describe: "open settings" },
  { words: "full whole entire story article read page thing text", cmd: { cmd: "full", n: 0 }, describe: "read the whole story" },
  { words: "faster speed quicker quick fast hurry", cmd: { cmd: "faster" }, describe: "read faster" },
  { words: "slower slow down calm relax", cmd: { cmd: "slower" }, describe: "read slower" },
  { words: "refresh check update reload again new", cmd: { cmd: "refresh" }, describe: "check for new stories" },
  { words: "weather temperature forecast outside hot cold rain", cmd: { cmd: "weather" }, describe: "tell you the weather" },
  { words: "time clock what hour now", cmd: { cmd: "time" }, describe: "tell you the time" },
  { words: "voice change different sound sounds like speaker", cmd: { cmd: "voice", arg: "" }, describe: "change my voice" },
  { words: "saved bookmarks kept stories mine my list", cmd: { cmd: "filter", arg: "saved", read: false }, describe: "show your saved stories" },
  { words: "sleep clock screen goodnight rest quiet relax bedtime", cmd: { cmd: "rest" }, describe: "go to the sleep screen" },
  { words: "like this more similar interesting good", cmd: { cmd: "like" }, describe: "show more stories like this" },
  { words: "not interested hide boring dont like bad skip", cmd: { cmd: "dislike" }, describe: "hide stories like this" },
  { words: "help commands what can say options", cmd: { cmd: "help" }, describe: "tell you what you can say" },
];
export function closest(t) {
  const said = new Set(t.split(/\s+/).filter((w) => w.length > 2));
  if (!said.size) return null;
  let best = null, top = 0;
  for (const ex of EXAMPLES) {
    const have = new Set(ex.words.split(" "));
    const hit = [...said].filter((w) => have.has(w)).length;
    const score = hit ? (2 * hit) / (said.size + have.size) : 0;
    if (score > top) { top = score; best = ex; }
  }
  return top >= 0.16 && best ? { ...best.cmd, describe: best.describe } : null;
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
  for (const s of String(text || "").split(/(?<=[.!?…][”"’)]?)(?<!\b(?:Mr|Mrs|Ms|Dr|St|Prof|Gen|Sen|Rep|Gov|Lt|Col|No|vs|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec|U\.S|U\.K|U\.N|[A-Z])\.)\s+/)) {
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

/** Written money and symbols to the words a newsreader would say: "$1.2bn" is "1.2 billion dollars". */
export function speakable(text) {
  const SIZE = { k: "thousand", m: "million", mn: "million", bn: "billion", b: "billion", tn: "trillion", t: "trillion" }, COIN = { $: "dollars", "£": "pounds", "€": "euros" };
  return text.replace(/(?:US|A|C)?([$£€])(\d[\d,]*(?:\.\d+)?)(?:\s?(k|mn?|bn?|tn?|thousand|million|billion|trillion)\b)?/gi, (_, c, n, size) => `${n.replace(/,$/, "")}${size ? ` ${SIZE[size.toLowerCase()] || size}` : ""} ${COIN[c]}${/,$/.test(n) ? "," : ""}`)
    .replace(/\s*[|•·]\s*/g, ", ").replace(/&/g, " and ").replace(/\s+/g, " ");
}

export class Speaker {
  constructor({ onBlocked, onPart, ai = null }) { this.onPart = onPart; this.ai = ai; this.synth = globalThis.speechSynthesis; this.onBlocked = onBlocked; this.rate = 1; this.pitch = 1; this.volume = 1; this.voice = ""; this.run = 0; this.speaking = false; }
  get device() { return !!this.synth && typeof SpeechSynthesisUtterance !== "undefined"; }
  get supported() { return this.device || !!this.ai?.supported; }
  /** English voices on this device, the most natural-sounding first. */
  voices() {
    if (!this.device) return [];
    const good = (v) => (/natural|neural|premium|enhanced|siri/i.test(v.name) ? 3 : /google|online/i.test(v.name) ? 2 : /compact|espeak/i.test(v.name) ? 0 : 1);
    return this.synth.getVoices().filter((v) => /^en/i.test(v.lang)).sort((a, b) => good(b) - good(a) || a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name));
  }
  /** Browsers only let a page make sound after a tap, so the app calls this on the first one. */
  unlock() {
    const Ctx = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!this.audio && Ctx) this.audio = new Ctx();
    if (this.audio?.state === "suspended") this.audio.resume().catch(() => {});
  }
  /** Resolves true when everything was said, false when it was cut short. */
  say(text, voice = this.voice, tone = "calm") {
    if (!this.supported) return Promise.resolve(false);
    this.stop(); this.tone = tone;
    const run = this.run, parts = [text].flat().flatMap((t) => sentences(t));
    this.speaking = true;
    return new Promise((done) => {
      const finish = (ok) => { if (run === this.run) this.speaking = false; done(ok); };
      this.finish = finish;
      if (this.ai && /^ai:/.test(voice)) this.sayAi(parts, voice, run, finish); else this.sayDevice(parts, voice, run, finish);
    });
  }
  mood(line, at = 0) { return this.expressive === false ? { speed: 1, pitch: 1, lively: 1, rest: 0.26 } : moodOf(line, this.tone, at); }
  sayDevice(parts, voice, run, finish) {
    if (!this.device) return finish(false);
    const step = (i) => {
      if (run !== this.run) return finish(false);
      if (i >= parts.length) return finish(true);
      const u = (this.now = new SpeechSynthesisUtterance(speakable(parts[i])));   // kept on "this" so it isn't collected mid-sentence
      const v = this.voices().find((x) => x.voiceURI === voice);
      if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "en-GB";
      const m = this.mood(parts[i], i); u.rate = Math.min(2, this.rate * m.speed); u.pitch = Math.min(2, this.pitch * m.pitch ** 2); u.volume = this.volume;
      u.onend = () => step(i + 1);
      u.onerror = (e) => {
        if (run === this.run && e.error === "not-allowed") this.onBlocked();
        finish(false);
      };
      this.onPart?.(parts[i]);
      this.synth.speak(u);
    };
    step(0);
  }
  /** Makes each sentence a little ahead of the one playing. If the AI voice isn't ready or breaks, the device's voice carries on. */
  async sayAi(parts, voice, run, finish) {
    const ready = await Promise.race([this.ai.load(voice), new Promise((r) => setTimeout(r, 15000, false))]);
    if (run !== this.run) return finish(false);
    if (!ready) return this.sayDevice(parts, "", run, finish);
    this.unlock();
    if (this.audio.state !== "running") await Promise.race([this.audio.resume().catch(() => {}), new Promise((r) => setTimeout(r, 500))]);
    if (run !== this.run) return finish(false);
    if (this.audio.state !== "running") { this.onBlocked(); return finish(false); }
    const base = 1 + (this.pitch - 1) * 0.35, clips = [], moods = parts.map((p, i) => this.mood(p, i)), pitch = (i) => base * moods[i].pitch;       // pitch is a playback shift, with the speed corrected for it
    const ask = (i) => { if (i < parts.length && !clips[i]) { clips[i] = this.ai.make(voice, speakable(parts[i]), (this.rate * moods[i].speed) / pitch(i), moods[i].lively); clips[i].catch(() => {}); } };
    for (let i = 0; i < parts.length; i++) {
      ask(i); ask(i + 1); ask(i + 2);
      let clip; try { clip = await clips[i]; } catch { return run === this.run ? this.sayDevice(parts.slice(i), "", run, finish) : finish(false); }
      if (run !== this.run) return finish(false);
      this.onPart?.(parts[i]);
      await this.playClip(clip, pitch(i));
      if (run === this.run && i < parts.length - 1) await new Promise((r) => setTimeout(r, (moods[i].rest * 1000) / this.rate));
      if (run !== this.run) return finish(false);
    }
    finish(true);
  }
  /** A little studio: takes out rumble, adds clarity, and keeps loud and quiet words close together. */
  desk() {
    if (this.gain) return; const a = this.audio, low = new BiquadFilterNode(a, { type: "highpass", frequency: 75 }), air = new BiquadFilterNode(a, { type: "highshelf", frequency: 5200, gain: 2 });
    this.gain = new GainNode(a); this.input = low; low.connect(air).connect(new DynamicsCompressorNode(a, { threshold: -20, ratio: 2.6, attack: 0.004, release: 0.16, knee: 10 })).connect(this.gain).connect(a.destination);
  }
  playClip({ pcm: rough, rate }, pitch) {
    const pcm = polish(rough, rate); this.desk();
    return new Promise((done) => {
      const buffer = this.audio.createBuffer(1, Math.max(1, pcm.length), rate), node = (this.node = this.audio.createBufferSource());
      buffer.copyToChannel(pcm, 0);
      node.buffer = buffer; node.playbackRate.value = pitch; this.gain.gain.value = this.volume; node.connect(this.input);
      node.onended = done; node.start();
    });
  }
  stop() {
    this.run++; this.speaking = false;
    if (this.device) this.synth.cancel();
    this.ai?.clear();
    try { this.node?.stop(); } catch { /* not started */ }
    this.node = null;
    const f = this.finish; this.finish = null; f?.(false);
  }
}
