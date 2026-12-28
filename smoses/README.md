# Smoses

Live tech, world, whistleblower and official emergency news from the websites you choose, with the ads taken out, read to you by an open-source AI voice. Hands-free: turn the mic on and say "Smoses, brief me".

It is its own website and shares nothing with the rest of this repository. No build step, no keys.

## Put it online (Cloudflare Pages)
1. Create a new Pages project from this repository and set **Root directory** to `smoses`. Leave the build command empty. The `functions/` folder becomes the `/api/` addresses by itself.
2. For accounts: create a KV namespace, then in the project's settings add a KV binding named `SMOSES` that points to it, and redeploy. Without it everything else works and the Account tab says accounts aren't switched on.

## The parts
| File | What it does |
| --- | --- |
| `functions/api/news.js` | Fetches the built-in websites, one desk at a time: tech, world, watch, alert. Add or remove one in `SOURCES`. |
| `functions/api/site.js`, `page.js` | A website you added; one page without ads, trackers or pop-ups. |
| `functions/api/research.js`, `wiki.js` | The research companion: studies, legal books, world news, discussion, Wikipedia. |
| `functions/api/account.js`, `account.js` | Sign-in and sync. Settings are encrypted in the browser; the server can't read them. |
| `lib/` | Feed reader, official alerts, ad blocker, and the safety checks they share. |
| `engine.js` | Drops junk, merges the same story across websites, tags topics, ranks, builds the briefing. |
| `digest.js` | Just the facts: what several websites agree on, and who said it. |
| `voice.js`, `ai-voice.js`, `ai-worker.js` | Listening, commands, and speech. |
| `camera.js` | Reads print from the camera or a photo, on the device. |
| `app.js`, `app.css`, `index.html`, `textures/` | The page. |
| `_headers` | Security rules. A new outside script or service has to be allowed here. |

Locked stories: Smoses never breaks a paywall. It leads with free websites, looks for the same story free elsewhere, and its bookmark can read a page you are logged in to.

## Open-source pieces, loaded when first used
- Voices: [Piper](https://huggingface.co/rhasspy/piper-voices) (MIT; its phonemizer includes espeak-ng, GPL-3.0). Cori: CC BY 4.0, Hi-Fi TTS dataset, NVIDIA. Alba: CC BY 4.0, University of Edinburgh. Northern: CC BY-SA 4.0, OpenSLR 83. Kristin, Norman, Bryce: public domain. Joe: CC0.
- Studio voices: [Kokoro](https://github.com/hexgrad/kokoro), Apache 2.0. Need a browser with WebGPU.
- Camera text: [Tesseract.js](https://github.com/naptha/tesseract.js), Apache 2.0.

Tests: `node --test smoses/test/news.test.mjs`

## Hosting

Smoses is hosted on Cloudflare Pages at https://smoses.pages.dev. The project connects to this repository and builds from the `smoses/` folder with no build step. Every push to `claude/epic-keller-n0ol6q` publishes a new version. Accounts need a KV namespace named `SMOSES` bound to the project under Settings → Bindings.
