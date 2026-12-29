// Mosaic Office: mail files, and grocery lists from recipes.
import test from "node:test";
import assert from "node:assert/strict";
import { parseEml, parseMbox, toEml, toMbox, mailto, reply } from "../../office/mime.js";
import { parseLine, groceryList, looksLikeRecipe } from "../../office/grocery.js";
import { intent, command } from "../../office/acacia.js";

const eml = ["From: =?utf-8?B?" + Buffer.from("Zoë Park").toString("base64") + "?= <zoe@example.org>", "To: me@example.org", "Subject: =?utf-8?Q?Caf=C3=A9_plans?=", "Date: Tue, 01 Dec 2026 10:00:00 +0000", 'Content-Type: multipart/mixed; boundary="B"', "", "--B", "Content-Type: text/plain; charset=utf-8", "Content-Transfer-Encoding: quoted-printable", "", "See you at the caf=C3=A9.", "--B", 'Content-Type: application/pdf; name="menu.pdf"', "Content-Disposition: attachment", "Content-Transfer-Encoding: base64", "", "AAAA", "--B--", ""].join("\r\n");

test("reads encoded mail and round-trips drafts", () => {
  const m = parseEml(Buffer.from(eml).toString("latin1"));
  assert.equal(m.from, "Zoë Park <zoe@example.org>");
  assert.equal(m.subject, "Café plans");
  assert.equal(m.body, "See you at the café.");
  assert.deepEqual(m.files, ["menu.pdf"]);
  const html = parseEml("Subject: x\nContent-Type: text/html\n\n<style>p{}</style><p>Hi <b>there</b></p><script>bad()</script>");
  assert.equal(html.body, "Hi there");
  const two = [{ from: "a@b.co", to: "c@d.co", subject: "One", body: "From here on\nok" }, { from: "a@b.co", to: "c@d.co", subject: "Deux é", body: "2" }];
  const back = parseMbox(Buffer.from(toMbox(two)).toString("latin1"));
  assert.deepEqual(back.map((x) => [x.subject, x.body]), [["One", "From here on\nok"], ["Deux é", "2"]]);
  assert.doesNotMatch(toEml({ to: "a@b.co", subject: "x\r\nBcc: evil@x.co", body: "" }), /^Bcc:/m);
  assert.match(mailto({ to: "a@b.co", subject: "Hi & bye", body: "x" }), /^mailto:a@b\.co\?subject=Hi%20%26%20bye&body=x$/);
  assert.equal(reply(m).subject, "Re: Café plans");
});

const pancakes = "Pancakes\nIngredients\n1 1/2 cups flour\n2 eggs\n250 ml milk\n1 tbsp sugar\nMethod\nWhisk 2 eggs.";
const carbonara = "Carbonara\nIngredients\n• 3 large eggs, beaten\n• 200 g spaghetti\n• 100g pancetta, diced\n• 1/2 cup parmesan\n• 2 cloves garlic\n• 1 tbsp milk";

test("adds up amounts across recipes and groups them", () => {
  assert.deepEqual(parseLine("½ cup of chopped fresh parsley"), { n: 0.5, unit: "cup", name: "parsley" });
  assert.deepEqual(parseLine("2-3 tomatoes"), { n: 3, unit: "", name: "tomato" });
  assert.ok(looksLikeRecipe(pancakes) && !looksLikeRecipe("We met on 3 May.\nSales were 40 units."));
  const g = groceryList([{ title: "Pancakes", text: pancakes }, { title: "Carbonara", text: carbonara }]);
  const all = Object.fromEntries(g.aisles.flatMap((a) => a.items.map((i) => [i.name, [a.aisle, i.amount]])));
  assert.deepEqual(all.egg, ["Dairy and eggs", "5"]);
  assert.deepEqual(all.milk, ["Dairy and eggs", "265 ml"]);
  assert.deepEqual(all.garlic, ["Fruit and vegetables", "2 cloves"]);
  assert.equal(all.flour[1], "1½ cups");
  assert.equal(all.pancetta[0], "Meat and fish");
});

test("the chat box makes the list and a deck from every recipe file", async () => {
  assert.equal(intent("hey I want a grocery list made from all these recipes").kind, "grocery");
  const made = [], files = async () => [pancakes, carbonara].map((t, i) => ({ type: "write", title: t.split("\n")[0], data: { html: t.split("\n").map((l) => `<p>${l}</p>`).join("") } }));
  const r = await command("make a grocery list from all my recipes and a powerpoint", { files, create: async (type, title, data) => (made.push({ type, data }), "n" + made.length) }, { history: [] });
  assert.deepEqual(made.map((m) => m.type), ["write", "slides"]);
  assert.match(r.text, /from 2 recipes: Pancakes, Carbonara/);
  assert.match(made[0].data.html, /☐ 5 egg/);
  assert.match((await command("grocery list please", { files: async () => [], create: async () => "x" }, { history: [] })).text, /could not find a recipe/);
});

test("sentence coach only speaks when it has a better sentence", async () => {
  const { coach, relevantTo } = await import("../../office/coach.js");
  assert.equal(coach("The reason we left early is that it was raining.").rewrite, "We left early because it was raining.");
  assert.equal(coach("There are many people who want a longer lunch.").rewrite, "Many people want a longer lunch.");
  assert.equal(coach("In order to finish on time we need more help.").rewrite, "To finish on time we need more help.");
  assert.match(coach("We planned the whole event over several long weeks with help from the local school, but the weather turned against us on the morning and we had to move everything indoors at very short notice.").rewrite, /school\. But the weather/);
  assert.equal(coach("The cat sat on the warm mat."), null);
  assert.equal(relevantTo(["solar", "battery"], [{ title: "Solar battery storage" }, { title: "Medieval farming" }]).length, 1);
});
