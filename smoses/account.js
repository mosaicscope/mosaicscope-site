// Sign in, and keep your choices in step across devices. Everything is scrambled here before it's sent (see functions/api/account.js).
const SYNC = ["sites", "off", "rank", "topics", "learned", "words", "watchFor", "watchWeb", "watchTell", "heard", "voices", "muted", "names", "saved", "junk", "freeOnly", "scan", "pics", "full", "rate", "pitch", "setUp", "how", "every", "clock", "quietFrom", "quietTo", "expressive", "cast", "face", "restAfter", "h24", "font", "size", "voice", "cohost"];
const b64 = (bytes) => { let s = ""; for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b); return btoa(s); };
const raw = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export async function keysFor(user, password) {
  const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(password.normalize("NFKC")), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: new TextEncoder().encode(`smoses:${user}`), iterations: 600000 }, base, 512);
  return { key: b64(bits.slice(0, 32)), lock: b64(bits.slice(32)) };
}
const aes = (lock) => crypto.subtle.importKey("raw", raw(lock), "AES-GCM", false, ["encrypt", "decrypt"]);
export async function seal(lock, data) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return `${b64(iv)}.${b64(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await aes(lock), new TextEncoder().encode(JSON.stringify(data))))}`;
}
export async function unseal(lock, box) {
  const [iv, body] = box.split(".").map(raw);
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv }, await aes(lock), body)));
}
export const pickSync = (prefs) => { const o = Object.fromEntries(SYNC.map((k) => [k, prefs[k]])); const ai = (v) => (/^ai:/.test(v || "") ? v : ""); return { ...o, saved: o.saved.slice(0, 100), voice: ai(o.voice), cohost: ai(o.cohost) }; };
/** Two devices changed things at once: this device's choices win, but websites and saved stories from both are kept. */
export function combine(theirs, mine) {
  const both = (k) => [...new Map([...(theirs[k] || []), ...(mine[k] || [])].map((x) => [x.id, x])).values()];
  return { ...theirs, ...mine, sites: both("sites").slice(0, 20), saved: both("saved").slice(0, 100) };
}

export class Account {
  /** get() returns the prefs, apply(changes) takes them back, onChange() redraws. */
  constructor({ get, apply, onChange, memory }) { Object.assign(this, { get, apply, onChange, memory }); this.me = memory.read(); this.last = this.me ? this.me.last || "" : ""; this.trouble = ""; }
  get user() { return this.me?.user || ""; }
  async call(action, extra = {}, me = this.me) {
    const r = await fetch("api/account", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action, user: me.user, key: me.key, ...extra }), signal: AbortSignal.timeout(15000) }).catch(() => null);
    const body = await r?.json().catch(() => null);
    if (!r?.ok) throw Object.assign(new Error(body?.error || "Couldn't reach your account. Try again."), { status: r?.status || 0, body });
    return body;
  }
  keep(at, data) { this.last = JSON.stringify(data); this.me = { ...this.me, at, last: this.last }; this.memory.write(this.me); this.trouble = ""; this.onChange(); }
  async enter(user, password, isNew) {
    user = user.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9_.-]{2,29}$/.test(user)) throw new Error("Usernames are 3 to 30 letters, numbers, dots or dashes.");
    if (isNew && password.length < 10) throw new Error("Use a password of at least 10 characters.");
    const me = { user, ...(await keysFor(user, password)) }, mine = pickSync(this.get());
    if (isNew) { const { at } = await this.call("create", { box: await seal(me.lock, mine) }, me); this.me = me; return this.keep(at, mine); }
    const got = await this.call("open", {}, me), theirs = await unseal(me.lock, got.box);
    const all = { ...combine(mine, theirs) };                    // signing in: the account wins, this device's own extras are kept
    this.me = me; this.apply(all); this.keep(got.at, theirs); this.touch();
  }
  /** Called whenever a choice changes. Saves a few seconds later, and only if something that syncs is different. */
  touch() { if (!this.me) return; clearTimeout(this.timer); this.timer = setTimeout(() => this.push(), 3000); }
  async push() {
    if (!this.me || this.busy) return;
    const mine = pickSync(this.get()); if (JSON.stringify(mine) === this.last) return;
    this.busy = true;
    try { const { at } = await this.call("save", { box: await seal(this.me.lock, mine), base: this.me.at }); this.keep(at, mine); }
    catch (e) { if (e.status === 409 && e.body?.box) await this.take(e.body); else this.fail(e); }
    this.busy = false;
    if (this.me && JSON.stringify(pickSync(this.get())) !== this.last && !this.trouble) this.touch();
  }
  async take({ box, at }) {
    const theirs = await unseal(this.me.lock, box), mine = pickSync(this.get()), changed = JSON.stringify(mine) !== this.last;
    this.apply(changed ? combine(theirs, mine) : theirs); this.keep(at, theirs);
  }
  async pull() {
    if (!this.me || this.busy) return;
    this.busy = true;
    try { const got = await this.call("open"); if (got.at !== this.me?.at) await this.take(got); this.trouble = ""; } catch (e) { this.fail(e); }
    this.busy = false; this.touch();
  }
  fail(e) { this.trouble = e.message; if (e.status === 401) this.leave(e.message); else this.onChange(); }
  leave(why = "") { clearTimeout(this.timer); this.me = null; this.last = ""; this.memory.clear(); this.trouble = why; this.onChange(); }
  async remove() { await this.call("delete"); this.leave("Account deleted."); }
}
