# Smoses

Live tech news from the websites you choose, with the ads taken out, read to you. Hands-free: turn the mic on and say "Smoses, read the news".

It is its own website and shares nothing with the rest of this repository. No build step, no keys, no database.

## Put it online (Cloudflare Pages)
Create a new Pages project from this repository and set **Root directory** to `smoses`. Leave the build command empty. The `functions/` folder becomes the `/api/` addresses by itself.

## Files
- `functions/api/news.js` fetches the built-in websites. Add or remove one in `SOURCES`.
- `functions/api/site.js` fetches a website you added in Settings: its feed, or the headlines on its page.
- `functions/api/page.js` scans one page and returns the article without ads, trackers or pop-ups.
- `lib/` holds the feed reader, the ad blocker and the safety checks those share.
- `engine.js` drops junk, merges the same story across websites, tags topics and ranks.
- `voice.js` listens, understands commands and speaks.
- `app.js`, `app.css`, `index.html` are the page.

Tests: `node --test smoses/test/news.test.mjs`
