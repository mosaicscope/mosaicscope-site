import test from "node:test";
import assert from "node:assert/strict";
import { REDUNDANT, LONGWINDED, MISHEARD, CLICHES, UNSUPPORTED, IN_CONTEXT } from "../../office/phrases.js";
import { TYPES, SUBJECTS, typeOf, understandDocument, describe } from "../../office/understand.js";
import { check } from "../../office/writing.js";
import { command } from "../../office/acacia.js";

const flagged = (text) => check(text, { spelling: false }).map((p) => ({ said: text.slice(p.at, p.at + p.length).toLowerCase(), fix: (p.fix[0] || "").toLowerCase(), message: p.message }));

test("every phrase catch fires on its own phrase with its own fix", () => {
  const missed = [];
  for (const [said, meant] of [...REDUNDANT, ...LONGWINDED, ...MISHEARD]) {
    const hit = flagged(`We noted ${said} yesterday`).find((p) => said.toLowerCase().includes(p.said) || p.said.includes(said.toLowerCase()));
    if (!hit) missed.push(said);
    else if (hit.said === said.toLowerCase() && hit.fix !== meant.toLowerCase()) missed.push(`${said} -> ${hit.fix} not ${meant}`);
  }
  assert.deepEqual(missed, []);
  for (const phrase of [...CLICHES, ...UNSUPPORTED]) assert.ok(flagged(`We noted ${phrase} yesterday`).length, phrase);
});

test("no phrase is listed twice", () => {
  const all = [...REDUNDANT.map((x) => x[0]), ...LONGWINDED.map((x) => x[0]), ...MISHEARD.map((x) => x[0]), ...CLICHES, ...UNSUPPORTED];
  assert.deepEqual(all.filter((x, i) => all.indexOf(x) !== i), []);
});

const WRONG = ["This will effect the outcome", "It had no affect on sales", "Please advice us", "Thanks for your advise", "I advice caution", "We stand to loose money", "She has lead the team", "He has payed the bill", "They have went home", "I have ran the test", "He has wrote a book", "She has took it", "We have gave notice", "I have saw it", "It has began", "The pipe has broke", "He has chose well", "I seen the report", "Who's car is this", "Whose coming tonight", "They sold there house", "It is to much money", "There were less people today", "A large amount of people came", "Between you and I, it failed", "Me and my team were late", "The principle reason is cost", "I agree in principal", "The truck remained stationery", "We are pleased to except", "Everyone accept him left", "Than you for coming", "We was late", "He don't know", "I like these kind of things", "We have complimentary skills", "Make a discrete inquiry"];
test("the right word for the sentence", () => {
  for (const s of WRONG) assert.ok(check(s, { spelling: false }).some((p) => p.type !== "style" && p.fix.length), s);
  assert.ok(IN_CONTEXT.length >= 35);
});

const FINE = ["This will affect the outcome.", "The effect on sales was small.", "I have seen it and we have gone home.", "Let's go over there house by house.", "I looked up to many of them.", "He paid the bill and led the team.", "We were late, but it doesn't matter.", "The meeting is on Tuesday at noon.", "Studies show a 12% rise (Smith, 2024).", "She works in the office near the station and sends a report each week.", "Whose turn is it? Who's coming?", "The house has broken windows and the car has run out of fuel.", "I advise you to take my advice."];
test("ordinary good writing is left alone", () => {
  for (const s of FINE) assert.deepEqual(flagged(s), [], s);
});

const SAMPLES = {
  "cover letter": "Dear hiring manager,\nI am applying for the role of analyst. My experience and resume are attached and I would welcome an interview.",
  "meeting minutes": "Meeting minutes\nAttendees: Sam, Ana. Apologies received from Lee. Matters arising. Action items follow the agenda.",
  invoice: "Tax invoice\nInvoice number 204\nSubtotal $100\nGST $15\nPayment due date 3 May",
  recipe: "Pancakes\nIngredients\n1 cup flour\n1 tbsp sugar\nStir and bake.",
  "lesson plan": "Lesson plan for Year 9. Learning objectives: students will compare sources. Activity in class, then assessment.",
  "press release": "FOR IMMEDIATE RELEASE\nLocal trust today announced a new programme. Media contact below.",
  "bug report": "Bug report\nSteps to reproduce: open the app. Expected result: it loads. Actual: crash with an error in the browser.",
  "research paper": "Abstract: We investigate the effect of sleep. Methods: 40 participants. Results were significant, p < 0.05.",
  resignation: "Dear Kim,\nPlease accept my notice of resignation. My last working day is 4 June. Thank you for the opportunity.",
};
test("it knows what kind of document it is, and what is missing", () => {
  for (const [name, text] of Object.entries(SAMPLES)) assert.equal(typeOf(text)?.type.name, name === "resignation" ? "resignation letter" : name, name);
  const d = understandDocument(SAMPLES["cover letter"]);
  assert.ok(d.missing.includes("why this employer"));
  assert.ok(d.present.includes("greeting"));
  assert.match(describe(SAMPLES.invoice).text, /invoice[\s\S]*Still to add/);
});

test("it stays quiet when it cannot tell", () => {
  for (const s of ["I went for a walk and the weather was nice so we stayed out longer than planned.", "The quick brown fox jumps over the lazy dog near the river bank today."]) assert.equal(typeOf(s), null, s);
});

test("counts", () => {
  const phrases = REDUNDANT.length + LONGWINDED.length + MISHEARD.length + CLICHES.length + UNSUPPORTED.length + IN_CONTEXT.length;
  const parts = TYPES.reduce((n, t) => n + t.parts.length, 0);
  console.log(`# phrase checks ${phrases}, document types ${TYPES.length}, parts ${parts}, subjects ${Object.keys(SUBJECTS).length}`);
  assert.ok(phrases >= 400);
});

test("ask it what you are writing, or to bring sources", async () => {
  const env = { text: SAMPLES["cover letter"], search: { encyclopedia: async () => [{ title: "Cover letter examples for an analyst role", summary: "cover letter experience interview analyst hiring", url: "https://example.org/a" }, { title: "Volcanoes", summary: "lava", url: "https://example.org/b" }] } };
  const r = await command("what am I writing and what's missing?", env, { history: [] });
  assert.match(r.text, /cover letter/);
  assert.match(r.text, /why this employer/);
  const s = await command("bring me some sources", env, { history: [] });
  assert.deepEqual(s.sources.map((x) => x.url), ["https://example.org/a"]);
});
