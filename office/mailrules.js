// Small decisions about mail: who sent it, what kind it is, what is waiting. Pure, so the mail screen and the premium tools agree.
export const people = (s) => (String(s || "").match(/(?:"[^"]*"|[^,;"])+/g) || []).map((p) => p.trim()).filter(Boolean).map((p) => { const m = /^(.*?)\s*<([^>]+)>$/.exec(p), address = (m ? m[2] : p).trim(), name = m ? m[1].replace(/^"|"$/g, "").trim() : ""; return { name, address, key: address.toLowerCase(), full: p }; });
// “Smith, Ann” and ann.smith@x both give Ann
export function firstName({ name, address } = {}) {
  const clean = (name || "").replace(/\(.*?\)/g, "").trim(), n = clean.includes(",") ? clean.split(",")[1].trim() : clean, w = n.split(/\s+/).filter((q) => !/^(mr|mrs|ms|miss|mx|dr|prof)\.?$/i.test(q))[0];
  if (w && !w.includes("@")) return w;
  const first = String(address || "").split("@")[0].split(/[._+-]/)[0];
  return /^[a-z]{2,}$/i.test(first) && !/^(info|hello|hi|team|support|sales|admin|office|contact|help|noreply|no|accounts|billing|mail|news)$/i.test(first) ? first[0].toUpperCase() + first.slice(1).toLowerCase() : "";
}
export const fillIn = (text, who, m = {}) => text.replace(/\{first\}/gi, firstName(who) || "there").replace(/\{name\}/gi, who?.name || firstName(who) || "there").replace(/\{subject\}/gi, m.subject || "").replace(/\{date\}/gi, new Date().toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }));
export const PILES = ["People", "Newsletters", "Receipts", "Invitations", "Notices"];
export function pile(m) {
  const from = String(m.from || "").toLowerCase(), subject = String(m.subject || ""), body = String(m.body || "").slice(0, 20000);
  if (/\b(receipt|invoice|order (?:confirm|number|#|no)|your order|payment (?:received|confirm)|booking confirm|has (?:shipped|been dispatched)|your bill|statement is ready)\b/i.test(subject) || (/\b(order|invoice|receipt) (?:number|no\.?|#)/i.test(body) && /[$£€]\s?\d/.test(body))) return "Receipts";
  if (/^(?:updated )?invitation:|\binvited you to\b|BEGIN:VCALENDAR/i.test(subject + "\n" + body)) return "Invitations";
  const robot = /\b(no-?reply|do-?not-?reply|notifications?|mailer|automated|alerts?|postmaster)\b/.test(from);
  if (/\bunsubscribe\b|manage (?:your )?(?:email )?preferences|view (?:this email )?in (?:your )?browser/i.test(body) || /\b(newsletter|news|digest|marketing|updates|offers|deals)@/.test(from)) return "Newsletters";
  return robot ? "Notices" : "People";
}
// rules: [{ when, cc }]: when is an address, a domain, a word in the subject, or * for everything
export function extraCc(m, rules = []) {
  const to = people(m.to), have = new Set([...to, ...people(m.cc)].map((p) => p.key));
  return rules.flatMap((r) => { const w = r.when.trim().toLowerCase(), hit = w === "*" || (w.includes("@") ? to.some((p) => (w.startsWith("@") ? p.key.endsWith(w) : p.key === w)) : to.some((p) => p.key.endsWith("@" + w)) || String(m.subject || "").toLowerCase().includes(w)); return hit ? people(r.cc) : []; }).filter((p) => !have.has(p.key) && have.add(p.key)).map((p) => p.full);
}
export const withCc = (m, rules) => { const add = extraCc(m, rules); if (add.length) m.cc = [m.cc, ...add].filter((q) => q?.trim()).join(", "); return add; };
export const asleep = (m, now = Date.now()) => !!m.until && Date.parse(m.until) > now;
export const dueNow = (m, now = Date.now()) => m.folder === "drafts" && !!m.due && Date.parse(m.due) <= now;
const plain = (s) => String(s || "").toLowerCase().replace(/^((re|fwd?|aw):\s*)+/i, "").replace(/\s+/g, " ").trim();
export function repeats(messages, same = "all") {
  const seen = new Map(), out = [];
  for (const m of messages) { if (m.folder === "trash") continue; const minute = m.date ? Math.floor(Date.parse(m.date) / 6e4) : "", k = [m.folder, people(m.from)[0]?.key, people(m.to).map((p) => p.key).sort(), String(m.subject || "").trim().toLowerCase(), ...(same === "all" ? [minute] : []), plain(m.body)].join("\u0001"); if (seen.has(k)) out.push([m, seen.get(k)]); else seen.set(k, m); }
  return out;
}
export const once = (list, not = new Set()) => people(list).filter((p) => !not.has(p.key) && not.add(p.key));
export function unanswered(messages, now = Date.now(), days = 2) {
  const sent = messages.filter((m) => m.folder === "sent");
  return messages.filter((m) => m.folder === "inbox" && pile(m) === "People" && m.date && now - Date.parse(m.date) > days * 864e5 && /\?/.test(String(m.body || "").split("\n").filter((l) => !l.startsWith(">")).join("\n") + m.subject) && !sent.some((s) => people(s.to).some((p) => p.key === people(m.from)[0]?.key) && s.date >= m.date && plain(s.subject) === plain(m.subject))).sort((a, b) => (a.date < b.date ? -1 : 1));
}
