# Mosaic Office

Documents, spreadsheets, presentations and a calendar at `/office/`, with a writing companion called Acacia. Plain ES modules, no build step.

## Acacia's brains
Choose under Acacia -> Controls. You can rename it there.

| Brain | What it needs | What it does |
|---|---|---|
| Built in (default) | nothing | Spelling, grammar, style, summaries, tidying, formulas, research look-ups. Rules and statistics, not a language model, so it cannot write new prose. |
| Free online models | your own free key from OpenRouter, Groq or Google AI Studio | Full writing help from open models. Your text goes to that service, and to the next one you have a key for when it is busy. |
| My local model | a GGUF model served on your computer | Full writing help, on your own hardware. |
| My own AI server | an https address | Receives `{task,text,instruction,context,search,image,name,style}` by POST and returns `{"text":"…","sources":[{"title":"…","url":"https://…"}]}`. |
| Gemini | `GEMINI_API_KEY` and `AI_ACCESS_CODE` secrets on the Pages project | Uses `/api/office-ai`. `GEMINI_MODEL` changes the model. |

### Running a GGUF model
Start any OpenAI-compatible server, then pick it in Controls and press "Connect and list models".

    llama-server -m your-model.gguf --port 8080      # llama.cpp, http://localhost:8080/v1
    LM Studio: start the local server and turn CORS on  # http://localhost:1234/v1
    OLLAMA_ORIGINS=https://your-site ollama serve       # http://localhost:11434/v1

Your browser may ask permission for the site to reach your computer; allow it. Some browsers (Safari) block https pages from calling `http://localhost`.
Reading pictures needs a vision model. Models under about 3B parameters will struggle with the slide and table tasks, which need exact formats.

## Moving to a phone, iPad or another computer
Press "Phone" (or "Send" on a small screen) and scan the code.
- **Send just this file:** the file travels inside the code. No server; small files only; it becomes a separate copy.
- **Keep both in step:** needs the cloud. The code holds your sync code, which opens all your files, so show it only to your own devices.

## Catches and rescues
`rules.js` is the list of slips (misspellings, doubled meanings, stock phrases, misheard sayings). `nudge.js` holds the pop-ups for things like a wrong weekday, a total that does not add up, hidden characters, a large accidental delete, or slide text too faint to see. Nothing shows until something is wrong; turn them off from Tools.

"Humanise and AI check" (Tools, or the Acacia panel) scores writing with a small trained model (`lang/aisigns.txt`, licence in `lang/LICENSE-aisigns.txt`) and lists the habits that give AI writing away. It runs on the device. On held-out text, 1% of human passages reach "strong signs" (about 5% in news) and half of AI passages do. On a 2026 public benchmark its AUC was 0.75, and it caught none of the passages from the newest models, so "few signs" proves nothing. Humanise edits the habits out by rule; with a model connected it writes several versions, refuses any that lose a name or figure, add a figure or drift from the meaning, and keeps the best.

"Scrub" deletes hidden characters, chat-window leftovers, markdown symbols and typographic tells. It does not promise any result from an AI detector.

## The chat box
"Acacia" (top bar, or the bottom bar on a phone) answers questions and builds files:
`make slides and a report from Jan 40, Feb 55, Mar 70` · `chart this` · `make a report from my sales file` · `open https://…` · `now give me that as a spreadsheet`.
Figures, observations and charts are calculated from your data. Commentary from a connected model is labelled as such.

It looks in the open file, then its memory of your files (chunked, in this browser, size limit in Controls), then the web. Google's whole-web search API is closed, so web results come from Wikipedia, Crossref, your own SearXNG server, or Gemini's Google grounding.

Orders run as background jobs, one after another, while you keep typing. `grocery list from all my recipes` reads every file with an ingredients list, adds up the amounts and groups them by aisle.

## Extras
In the "Extras…" menu of each ribbon, and under Extras in Tools.

- **Live numbers** (Write): figures in a sentence that work each other out, using the Sheets formula engine. Drag one sideways, or click to edit. Downloads get the plain figure.
- **Another wording** (Write): up to eight versions of the same words in one place. Downloads, copied text and "Share a copy" carry only the one showing; sync, live editing and "Send just this file" carry them all.
- **Cuttings** (Write): selections of 20 characters or more that you delete or type over, newest 40. Kept on this device beside the version history, never synced or shared. "Destroy old versions too" in Scrub clears them.
- **Rhythm** (Write): a bar for each sentence, and a warning about runs of the same length.
- **Odds** (Sheets): `=ABOUT(low, high)` is a guess that lands between the two eight times in ten. It counts as the midpoint until you ask for the odds, which run the sheet up to 4,000 times. Excel files get `AVERAGE(low, high)`, the same midpoint.
- **Try a number** (Sheets): see what a change would do before keeping it.
- **Listen to the numbers** (Sheets): high notes for big numbers, low for small.
- **Pace line** (Slides): shares your minutes across the slides by the length of the notes, shows a thin line while presenting (T for the clock), then planned against actual.
- **From the back row** (Slides): blur, glare and colour-blind views, and text under size 18. An approximation, not an eye test.

## Premium
200 tools that other products charge for, behind one ★ Premium button: search in plain words, see the result first, press one button, Undo. Sheets 100, Write 45, Slides 22, PDF 13, Mail 10, Calendar 10. They all run on the device. The list, who charges for each, and which of those claims are confirmed: `docs/office-premium-plan.md`.

- To add one: a line in `premium-list.js` and a function of the same id in that app's `premium-*.js`. It returns `{ fields, make(values) }`; `make` returns `{ view, apply }` and must not change anything until `apply`.
- Mail cannot send by itself. "Send later" and "Hide until later" are reminders, and need the page open to notify.
- Redaction replaces the marked pages with pictures, so the words are gone from the file. Always look through the result.

## Mail
Opens `.eml` and `.mbox`, shows messages as plain text, and writes replies with spell check and auto-correct. "Send with my mail app" hands the draft to your own mail program; long ones download as `.eml`. It does not connect to a mail server, so new mail does not arrive by itself.

## Models tried
Qwen2.5 0.5B and 1.5B Instruct (Q4) through `llama_cpp.server` on 4 CPU cores: rewrites and document questions answered in 1 to 3 s. The 0.5B model misstated figures, so sentences in model commentary that restate numbers or trends are dropped. The 1.5B model's report commentary did not finish inside the 10 s limit on that machine.

## While you write
When a sentence you have just finished could be built better, one quiet line appears under the page; click it to compare and accept. Controls can turn it off. Source suggestions are off until you turn them on, and only show results that share words with your subject.

## Speed
Underlines are drawn only for text on screen, checks run in short slices, and word counts wait for a pause. With the processor slowed six times, a 17,000-word document full of mistakes took about 43 ms a keystroke.

## Staying sensible
- Web results are only used when they share the subject words of your request.
- Earlier figures are only reused when you point back to them ("that", "now a report too").
- IDs, phone and row numbers are not analysed as amounts; percentages, prices and ages are never added into a "share of the total".
- Repeated names (sales by region) are grouped first, and the report says so.
- `node --test evolve/test/office*.test.mjs` includes a junk-input test.

## Reading what you write
Acacia names the kind of document (49 kinds), says which usual parts are missing, and finds sources on request
("what am I writing?", "what's missing?", "bring me sources"). Around 500 wording checks live in `phrases.js`,
on top of the older catch list in `rules.js`. These are rules, so they can be wrong.

## Research, PDF tools and Convert
- **Research** (`#research`): add several books (PDF, EPUB, Word and more); answers cite the book and page.
  "Research it" writes a referenced report from your books and Wikipedia/research papers, or from Google
  search through Gemini when a Gemini access code is set. Scanned books with no text layer cannot be read.
- **PDF tools** (`#pdf`): merge, reorder, delete, turn, split, sign, text, highlight, redact, forms, watermark,
  page numbers, clear details, shrink, pictures. All on the device (`vendor/pdf-lib.mjs`, MIT).
  Redacting or shrinking turns pages into pictures. No password protection and no OCR.
- **Convert** (`#convert`): documents, sheets and slides into other formats, and downloading a linked file.

## Auto-correct
Off until you turn it on in Controls. Runs in a background worker on this device; Ctrl+Z undoes a correction and it is not repeated. An optional spell server receives `{id, word}` over WebSocket and replies `{id, fix}`.

## Opening web links
Links that block browsers are fetched by `/api/office-fetch`, which needs cloud sign-in (the `OFFICE` binding) and only reaches public https addresses, up to 8 MB.

## Cloud
Create a KV namespace, bind it to the Pages project as `OFFICE`, and redeploy. This turns on sync, accounts and share links. Without it files stay in the browser.

- Files are encrypted in the browser. An account is a name and password turned into a key on your device: there is no reset.
- Anyone can create a workspace on your site. Limits are 4 MB per file and 300 files per workspace; the number of workspaces is not limited and writes count against your KV quota.

## Live co-editing (extra step, not yet tried on Cloudflare)
Deploy the room worker, then bind its Durable Object to the Pages project as `ROOMS` (class `Room`).

    npx wrangler deploy -c office/collab-worker/wrangler.toml

The last change to a paragraph, cell or slide wins.

## Test
    node --test evolve/test/office*.test.mjs

## Limits
- Microsoft files keep text, basic formatting, lists, tables, pictures, formulas and simple shapes. Keep the original.
- Old binary `.doc/.xls/.ppt` files give up their text only. Scanned PDFs need a connected AI to read them.
- No mail inbox. No VBA: macros are a small command list.
- The 500 slide templates are 25 outlines in 20 designs.

## Third-party
`vendor/` is pdf.js (Apache 2.0). `lang/words.txt` is from `wordlist-english` (MIT).

## Proofreading and fact check

While you write, the line under the page points out a grammar slip or a better way to build the sentence, with a one-tap fix. It also compares names and figures with the Wikipedia article on that name and speaks up when a figure differs. Only the name is sent; turn it off in the assistant's controls. It cannot prove a sentence true, and rules can be wrong.

After changing any file in `office/`, run `node evolve/office-shell.mjs`. It updates the preload list and the offline copy's version; a test fails if you forget.

## Models and checkers you can plug in

- **Open model in this browser** (assistant controls, Brain): WebLLM runs Qwen or Llama on your device after one download from Hugging Face. Needs WebGPU.
- **Your own server**: any OpenAI-compatible address (llama.cpp, LM Studio, Ollama).
- **Second opinion**: the Check tab can send the text to LanguageTool's public server when you press the button.
- **Auto-correct** ranks guesses by how often each word is used (`lang/common.txt`, from SUBTLEX-US). Known misspellings come from Wikipedia (CC BY-SA 4.0, `lang/LICENSE-misspellings.txt`). When unsure it shows choices: tap one, or Alt+1 to 3. At the end of a sentence, or after a pause, it re-reads the whole line and offers the likeliest reading (on the strong setting it applies it). The assistant controls set how boldly lines are re-read and how long a pause counts. Ticking "Check lines online too" also sends each line to LanguageTool and lays its fixes over the built-in reading; it is off until you tick it. With an AI chosen under Brain, that AI reads the line too and its reading replaces the built-in one; a remote AI only after you tick the box.
