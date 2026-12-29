// Turns a rushed, misspelled request into plain words before working out what is being asked.
// Only the instruction is touched: anything after a colon or on later lines is your material.
import { distance, known, ready } from "./writing.js";

const SHORT = { whats: "what is", u: "you", ur: "your", r: "are", pls: "please", plz: "please", gimme: "give me", wanna: "want", gonna: "going to", abt: "about", bout: "about", ppt: "power point", pptx: "power point", pp: "power point", pwr: "power", mke: "make", mak: "make", maek: "make", amke: "make", ot: "to", teh: "the", adn: "and", fo: "for", frm: "from", waht: "what", wat: "what", hwo: "how", soem: "some", thsi: "this", wreport: "report", rpt: "report", pres: "presentation", sprdsheet: "spreadsheet", ss: "spreadsheet", info: "information", recpies: "recipes" };
// the words that decide what gets done
const WORDS = "make create build give show want need please presentation slides slide report document spreadsheet sheet chart graph power point grocery shopping list recipes recipe from data budget sales sources source references research reading missing writing working what bring find stuff shorter longer simpler formal casual friendlier about summary analyse observations insights trends feedback review check draft expand shorten".split(" ");
const exact = new Set(WORDS);
// real words that sit one letter away from the ones above
const LEAVE = new Set("made male mate mane lake take wake bake cake sake maker list last lost lift girl gift soil salt point paint print chat cart char plan plot shot short shore show slow snow stiff staff buff puff fine fund find mind kind wind bind ring king wing sing word work form farm firm date gate late rate side site bride tide ride wide slide glide hive dive live five power tower lower poker rope drive tart port sort part post past".split(" "));

function fix(word) {
  const w = word.toLowerCase();
  if (Object.hasOwn(SHORT, w)) return SHORT[w];
  if (w.length < 4 || exact.has(w) || LEAVE.has(w) || /[^a-z]/.test(w) || (ready() && known(w))) return word;
  let best = null, top = 9;
  for (const target of WORDS) {
    if (Math.abs(target.length - w.length) > 2 || target.length < 4) continue;
    const d = distance(w, target) + (target[0] === w[0] ? 0 : 0.5);
    if (d < top) { top = d; best = target; }
  }
  // one slip for short words, two for long ones; without the dictionary be stricter still
  return best && top <= (w.length >= 7 && ready() ? 2 : 1) ? best : word;
}

export function plainly(request) {
  const text = String(request || "");
  const cut = text.search(/:(?!\/\/)|\n/);
  const head = cut < 0 ? text : text.slice(0, cut), rest = cut < 0 ? "" : text.slice(cut);
  if (head.length > 200) return text;
  const clean = head.replace(/https?:\/\/\S+|[A-Za-z’']+/g, (m) => (/^http/.test(m) ? m : fix(m)))
    .replace(/\bform (my|this|the|these|that|all)\b/gi, "from $1").replace(/\bwant (a|an) (?=\w)/gi, "want a ").replace(/\bi wanna\b/gi, "i want").replace(/\bwant (spreadsheet|report|presentation|chart)\b/gi, "want a $1");
  return clean + rest;
}
