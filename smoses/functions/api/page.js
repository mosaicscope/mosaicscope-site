// /api/page?url=…  Scans one web page and returns the article as plain text, with ads, trackers and pop-ups removed.
import { answer, getText, scanPage } from "../../lib/web.js";
export const onRequestGet = (ctx) => answer(ctx, async (url) => { const { text, url: at } = await getText(url); return scanPage(text, at); }, 600);
