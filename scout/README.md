# Scout

Live tech news from the BBC and other major outlets, merged, ranked to your taste and read out loud. Hands-free: turn the mic on and say "Scout, read the news".

It is its own website and shares nothing with the rest of this repository. No build step, no keys, no database.

## Put it online (Cloudflare Pages)
Create a new Pages project from this repository and set **Root directory** to `scout`. Leave the build command empty. The `functions/` folder becomes the `/api/news` address by itself.

## Files
- `functions/api/news.js` fetches the feeds. Add or remove an outlet in `SOURCES`.
- `engine.js` drops junk, merges the same story across outlets, tags topics and ranks.
- `voice.js` listens, understands commands and speaks.
- `app.js`, `app.css`, `index.html` are the page.

Tests: `node --test scout/test/news.test.mjs`
